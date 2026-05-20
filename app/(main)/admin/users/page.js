'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Plus } from 'lucide-react';
import DataTable from '../../../../components/admin/DataTable';
import UserRow from '../../../../components/admin/UserRow';
import UserFormModal from '../../../../components/admin/UserFormModal';
import UserDetailsModal from '../../../../components/admin/UserDetailsModal';
import ConfirmModal from '../../../../components/admin/ConfirmModal';
import api from '../../../../lib/api';
import messageService from '../../../../lib/services/messageService';
import { useToast } from '../../../../context/ToastContext';
import Button from '../../../../components/ui/Button';

export default function AdminUsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const toast = useToast();

  // Modal States
  const [modals, setModals] = useState({
    form: false,
    details: false,
    confirm: false
  });
  const [selectedUser, setSelectedUser] = useState(null);
  const [confirmConfig, setConfirmConfig] = useState({
    type: '', // 'suspend', 'activate', 'delete'
    title: '',
    message: ''
  });

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/users?limit=100');
      setUsers(res.data.data || []);
    } catch (err) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleAction = async (actionType, user) => {
    setSelectedUser(user);
    
    if (actionType === 'view') {
      setModals(prev => ({ ...prev, details: true }));
    } else if (actionType === 'edit') {
      setModals(prev => ({ ...prev, form: true }));
    } else if (actionType === 'message') {
      try {
        const res = await messageService.createConversation(user._id);
        router.push(`/messages?id=${res.data._id}`);
      } catch (err) {
        toast.error('Failed to initiate message');
      }
    } else if (actionType === 'suspend' || actionType === 'activate') {
      setConfirmConfig({
        type: actionType,
        title: actionType === 'suspend' ? 'Suspend User?' : 'Reactivate User?',
        message: `Are you sure you want to ${actionType} ${user.name}'s account? This takes effect immediately.`
      });
      setModals(prev => ({ ...prev, confirm: true }));
    }
  };

  const handleCreateUser = () => {
    setSelectedUser(null);
    setModals(prev => ({ ...prev, form: true }));
  };

  const handleSaveUser = async (formData) => {
    setActionLoading(true);
    try {
      if (selectedUser) {
        // Update
        await api.patch(`/admin/users/${selectedUser._id}`, formData);
        toast.success('User updated successfully');
      } else {
        // Create
        await api.post('/admin/users', formData);
        toast.success('User created successfully');
      }
      setModals(prev => ({ ...prev, form: false }));
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save user');
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirmAction = async () => {
    setActionLoading(true);
    try {
      if (confirmConfig.type === 'suspend' || confirmConfig.type === 'activate') {
        await api.patch(`/admin/users/${selectedUser._id}/status`, {
          isActive: confirmConfig.type === 'activate'
        });
        toast.success(`User ${confirmConfig.type}d`);
      }
      setModals(prev => ({ ...prev, confirm: false }));
      fetchUsers();
    } catch (err) {
      toast.error('Action failed');
    } finally {
      setActionLoading(false);
    }
  };

  const columns = [
    { key: 'name', label: 'User Details', sortable: true },
    { key: 'role', label: 'Role', sortable: true },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'createdAt', label: 'Joined', sortable: true },
    { key: 'actions', label: '', sortable: false },
  ];

  const filterOptions = [
    { value: 'traveler', label: 'Travelers' },
    { value: 'guide', label: 'Guides' },
    { value: 'admin', label: 'Admins' }
  ];

  return (
    <div className="space-y-6 pb-12">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">User Directory</h1>
          <p className="text-gray-500 mt-1 dark:text-gray-400">Manage platform participants, enforce bans, or view deep metrics.</p>
        </div>
        <Button onClick={handleCreateUser} className="flex items-center space-x-2">
          <Plus className="h-4 w-4" />
          <span>Add User</span>
        </Button>
      </div>

      {!loading && (
        <DataTable
          columns={columns}
          data={users}
          searchPlaceholder="Search by name or email..."
          filterOptions={filterOptions}
          onFilterChange={(val) => {
             console.log("Filtering role:", val);
          }}
          renderRow={(user, idx) => (
            <UserRow key={user._id || idx} user={user} onAction={handleAction} />
          )}
        />
      )}

      {/* Modals */}
      <UserFormModal 
        isOpen={modals.form}
        onClose={() => setModals(prev => ({ ...prev, form: false }))}
        onSave={handleSaveUser}
        user={selectedUser}
        loading={actionLoading}
      />

      <UserDetailsModal 
        isOpen={modals.details}
        onClose={() => setModals(prev => ({ ...prev, details: false }))}
        user={selectedUser}
      />

      <ConfirmModal 
        isOpen={modals.confirm}
        onClose={() => setModals(prev => ({ ...prev, confirm: false }))}
        onConfirm={handleConfirmAction}
        title={confirmConfig.title}
        message={confirmConfig.message}
        loading={actionLoading}
        variant={confirmConfig.type === 'suspend' ? 'danger' : 'info'}
      />
    </div>
  );
}


'use client';
import { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import { Users, Search, Loader2, MapPin, Calendar, CheckCircle } from 'lucide-react';
import api from '../../lib/api';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../lib/utils';

export default function GroupAssignmentModal({ isOpen, onClose, user, onAssignSuccess }) {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGroupId, setSelectedGroupId] = useState(null);
  const toast = useToast();

  const fetchGroups = async () => {
    setLoading(true);
    try {
      // Get all travel groups - filtering for open ones
      const res = await api.get('/travel-groups');
      const allGroups = res.data.data || [];
      // Only show groups where the user is NOT already a member and group is not full
      const availableGroups = allGroups.filter(g => 
        !g.members.includes(user?._id) && 
        g.members.length < g.maxParticipants &&
        g.status !== 'completed' &&
        g.status !== 'cancelled'
      );
      setGroups(availableGroups);
    } catch (err) {
      toast.error('Failed to load travel groups');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && user) {
      fetchGroups();
      setSelectedGroupId(null);
    }
  }, [isOpen, user]);

  const handleAssign = async () => {
    if (!selectedGroupId) return;
    
    setSubmitting(true);
    try {
      await api.post(`/travel-groups/${selectedGroupId}/add-member`, {
        userId: user._id
      });
      toast.success(`User successfully assigned to the group!`);
      onAssignSuccess && onAssignSuccess();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to assign user to group');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredGroups = groups.filter(g => 
    g.destination.toLowerCase().includes(searchTerm.toLowerCase()) ||
    g.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Assign ${user?.name} to Travel Group`}
      size="md"
    >
      <div className="space-y-4">
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by destination..."
            className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-transparent focus:ring-2 focus:ring-primary-500 outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Group List */}
        <div className="max-h-[400px] overflow-y-auto space-y-2 pr-1 custom-scrollbar">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 text-gray-400">
              <Loader2 className="h-8 w-8 animate-spin mb-2" />
              <p>Fetching active groups...</p>
            </div>
          ) : filteredGroups.length === 0 ? (
            <div className="text-center py-12 text-gray-400 border-2 border-dashed border-gray-100 dark:border-gray-800 rounded-xl">
              <Users className="h-12 w-12 mx-auto mb-2 opacity-20" />
              <p>No available groups found to join.</p>
            </div>
          ) : (
            filteredGroups.map(group => (
              <div 
                key={group._id}
                onClick={() => setSelectedGroupId(group._id)}
                className={`p-4 border rounded-xl cursor-pointer transition-all ${
                  selectedGroupId === group._id 
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/10 shadow-sm ring-1 ring-primary-500' 
                    : 'border-gray-100 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-600'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-gray-900 dark:text-white flex items-center">
                      {group.destination}
                      {selectedGroupId === group._id && <CheckCircle className="h-4 w-4 ml-2 text-primary-500" />}
                    </h4>
                    <div className="flex items-center text-xs text-gray-500 mt-1 space-x-3">
                      <span className="flex items-center"><Calendar className="h-3 w-3 mr-1" /> {formatDate(group.startDate)}</span>
                      <span className="flex items-center"><Users className="h-3 w-3 mr-1" /> {group.members.length}/{group.maxParticipants}</span>
                      <Badge className="text-[10px] py-0">{group.status}</Badge>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-semibold text-primary-600 dark:text-primary-400">
                       {group.budgetLevel}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-end space-x-3 pt-4 border-t dark:border-gray-800">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button 
            onClick={handleAssign} 
            disabled={!selectedGroupId || submitting}
            className="min-w-[120px]"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Assign User'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

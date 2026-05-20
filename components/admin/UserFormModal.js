'use client';
import { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import Button from '../ui/Button';
import Input from '../ui/Input';

export default function UserFormModal({ 
  isOpen, 
  onClose, 
  onSave, 
  user = null, 
  loading = false 
}) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'traveler',
    password: ''
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        role: user.role || 'traveler',
        password: '' // Don't pre-fill password for editing
      });
    } else {
      setFormData({
        name: '',
        email: '',
        role: 'traveler',
        password: ''
      });
    }
  }, [user, isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title={user ? 'Edit User' : 'Create New User'}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Full Name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="John Doe"
          required
        />
        <Input
          label="Email Address"
          type="email"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          placeholder="john@example.com"
          required
        />
        
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            User Role
          </label>
          <select
            value={formData.role}
            onChange={(e) => setFormData({ ...formData, role: e.target.value })}
            className="block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm py-2 px-3"
          >
            <option value="traveler">Traveler</option>
            <option value="guide">Guide</option>
            <option value="admin">Administrator</option>
          </select>
        </div>

        {/* Password is required for new users, optional for editing if we allow it here */}
        <Input
          label={user ? "New Password (leave blank to keep current)" : "Initial Password"}
          type="password"
          value={formData.password}
          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          placeholder={user ? "••••••••" : "Minimum 6 characters"}
          required={!user}
          showPasswordToggle={true}
        />

        <div className="flex justify-end space-x-3 pt-4 border-t border-gray-100 dark:border-gray-700 mt-6">
          <Button variant="outline" type="button" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" isLoading={loading}>
            {user ? 'Update User' : 'Create Account'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

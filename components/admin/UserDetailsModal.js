'use client';
import { useState } from 'react';
import { Modal } from '../ui/Modal';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { Mail, Calendar, Shield, MapPin, MessageSquare, Info, UserPlus } from 'lucide-react';
import { formatDate } from '../../lib/utils';
import GroupAssignmentModal from './GroupAssignmentModal';

export default function UserDetailsModal({ isOpen, onClose, user }) {
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);

  if (!user) return null;

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title="User Profile Details"
      size="lg"
    >
      <div className="space-y-6">
        {/* Profile Header */}
        <div className="flex items-center space-x-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
          <div className="h-20 w-20 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-3xl font-bold text-primary-600">
            {user.avatar ? <img src={user.avatar} className="h-20 w-20 rounded-full object-cover" /> : user.name.charAt(0)}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{user.name}</h2>
            <p className="text-gray-500 dark:text-gray-400 flex items-center">
              <Mail className="h-4 w-4 mr-1" /> {user.email}
            </p>
            <div className="flex space-x-2 mt-2">
              <Badge className="bg-indigo-100 text-indigo-700">{user.role}</Badge>
              <Badge className={user.isActive !== false ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}>
                {user.isActive !== false ? 'Active Account' : 'Suspended'}
              </Badge>
            </div>
          </div>
        </div>

        {/* Detailed Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 border border-gray-100 dark:border-gray-700 rounded-xl">
            <h3 className="text-sm font-semibold text-gray-500 mb-4 flex items-center uppercase tracking-wider">
              <Info className="h-4 w-4 mr-2" /> Account Information
            </h3>
            <ul className="space-y-3">
              <li className="flex justify-between text-sm">
                <span className="text-gray-500">User ID</span>
                <span className="font-mono text-gray-900 dark:text-gray-300">{user._id}</span>
              </li>
              <li className="flex justify-between text-sm">
                <span className="text-gray-500">Joined Date</span>
                <span className="text-gray-900 dark:text-gray-300">{formatDate(user.createdAt)}</span>
              </li>
              <li className="flex justify-between text-sm">
                <span className="text-gray-500">Last Active</span>
                <span className="text-gray-900 dark:text-gray-300">{user.updatedAt ? formatDate(user.updatedAt) : 'Never'}</span>
              </li>
            </ul>
          </div>

          <div className="p-4 border border-gray-100 dark:border-gray-700 rounded-xl">
            <h3 className="text-sm font-semibold text-gray-500 mb-4 flex items-center uppercase tracking-wider">
              <Shield className="h-4 w-4 mr-2" /> Security & Verification
            </h3>
            <ul className="space-y-3">
              <li className="flex justify-between text-sm">
                <span className="text-gray-500">Email Verified</span>
                <span className={user.isVerified ? 'text-green-600 font-medium' : 'text-yellow-600 font-medium'}>
                  {user.isVerified ? 'Yes' : 'Pending'}
                </span>
              </li>
              <li className="flex justify-between text-sm">
                <span className="text-gray-500">Admin Privileges</span>
                <span className="text-gray-900 dark:text-gray-300">{user.role === 'admin' ? 'Full' : 'None'}</span>
              </li>
              <li className="flex justify-between text-sm">
                <span className="text-gray-500">Suspension Status</span>
                <span className="text-gray-900 dark:text-gray-300">{user.isActive === false ? 'Banned' : 'Clean'}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Action History Mockup */}
        <div className="p-4 border border-gray-100 dark:border-gray-700 rounded-xl">
           <h3 className="text-sm font-semibold text-gray-500 mb-4 flex items-center uppercase tracking-wider">
              <Calendar className="h-4 w-4 mr-2" /> Recent Platform Activity
            </h3>
            <div className="text-sm text-gray-400 italic text-center py-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
              Detailed activity logs and platform metrics for this user are currently being aggregated...
            </div>
        </div>

        <div className="flex justify-between items-center pt-4 border-t dark:border-gray-800">
           {user.role === 'traveler' && (
             <Button 
               variant="primary" 
               className="flex items-center"
               onClick={() => setIsAssignModalOpen(true)}
             >
               <UserPlus className="h-4 w-4 mr-2" /> Assign to Travel Group
             </Button>
           )}
           <div className="flex-1"></div>
           <Button variant="outline" onClick={onClose}>Close View</Button>
        </div>
      </div>

      <GroupAssignmentModal 
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        user={user}
      />
    </Modal>
  );
}

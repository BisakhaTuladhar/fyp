'use client';
import { Eye, Edit, ShieldAlert, ShieldCheck } from 'lucide-react';
import Badge from '../ui/Badge';
import { formatDate } from '../../lib/utils';

export default function UserRow({ user, onAction }) {
  const roleColors = {
    traveler: 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-800 dark:text-indigo-300',
    guide: 'bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-300',
    admin: 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300'
  };

  const statusColors = {
    active: 'bg-green-100 text-green-800',
    suspended: 'bg-gray-100 text-gray-800 line-through',
    pending: 'bg-yellow-100 text-yellow-800'
  };

  // Safe fallback mock status since native user object may not carry it
  const dummyStatus = user.status || (user.isActive === false ? 'suspended' : 'active');

  return (
    <tr className="hover:bg-gray-50/50 dark:hover:bg-gray-700/30 transition-colors group">
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="flex items-center">
          <div className="flex-shrink-0 h-10 w-10 relative">
            {user.avatar ? (
              <img className="h-10 w-10 rounded-full object-cover shadow-sm" src={user.avatar} alt="" />
            ) : (
              <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-primary-200 dark:from-primary-800 to-indigo-100 dark:to-indigo-900 flex items-center justify-center font-bold text-primary-700 dark:text-primary-300 shadow-sm border border-white/20">
                {user.name.charAt(0)}
              </div>
            )}
            {user.isOnline && <span className="absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full bg-green-500 ring-2 ring-white dark:ring-gray-800"></span>}
          </div>
          <div className="ml-4">
            <div 
              onClick={() => onAction('view', user)}
              className="text-sm font-bold text-gray-900 dark:text-white hover:text-primary-600 transition-colors cursor-pointer"
            >
              {user.name}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">{user.email}</div>
          </div>
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <Badge className={roleColors[user.role] || roleColors.traveler}>{user.role}</Badge>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[dummyStatus]}`}>
          {dummyStatus === 'active' && <ShieldCheck className="w-3.5 h-3.5 mr-1" />}
          {dummyStatus === 'suspended' && <ShieldAlert className="w-3.5 h-3.5 mr-1" />}
          {dummyStatus.charAt(0).toUpperCase() + dummyStatus.slice(1)}
        </span>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400 font-medium">
        {formatDate(user.createdAt)}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
        <div className="flex items-center justify-end space-x-2">
          <button 
            onClick={() => onAction('view', user)}
            title="View Details"
            className="p-1.5 rounded-lg text-gray-500 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-all border border-transparent hover:border-primary-100"
          >
            <Eye className="w-4.5 h-4.5" />
          </button>
          <button 
            onClick={() => onAction('edit', user)}
            title="Edit User"
            className="p-1.5 rounded-lg text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-all border border-transparent hover:border-indigo-100"
          >
            <Edit className="w-4.5 h-4.5" />
          </button>
          <button 
            onClick={() => onAction(dummyStatus === 'active' ? 'suspend' : 'activate', user)}
            title={dummyStatus === 'active' ? 'Suspend Account' : 'Reactivate Account'}
            className={`p-1.5 rounded-lg transition-all border border-transparent ${
              dummyStatus === 'active' 
                ? 'text-red-400 hover:text-red-600 hover:bg-red-50 hover:border-red-100' 
                : 'text-green-400 hover:text-green-600 hover:bg-green-50 hover:border-green-100'
            }`}
          >
            {dummyStatus === 'active' ? <ShieldAlert className="w-4.5 h-4.5" /> : <ShieldCheck className="w-4.5 h-4.5" />}
          </button>
        </div>
      </td>
    </tr>
  );
}


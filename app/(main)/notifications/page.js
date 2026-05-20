'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Bell, 
  User, 
  Calendar, 
  MessageSquare, 
  Trash2, 
  CheckCircle2, 
  Clock 
} from 'lucide-react';
import api from '../../../lib/api';
import { formatDate } from '../../../lib/utils';
import { Loader } from '../../../components/ui/Loader';
import { toast } from 'react-hot-toast';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.data);
    } catch (err) {
      toast.error('Failed to load notifications');
    } finally {
      setIsLoading(false);
    }
  };

  const markRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications(notifications.map(n => n._id === id ? { ...n, isRead: true } : n));
    } catch (err) {
      toast.error('Failed to update notification');
    }
  };

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotifications(notifications.map(n => ({ ...n, isRead: true })));
      toast.success('All marked as read');
    } catch (err) {
      toast.error('Failed to update notifications');
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'follow': return <User className="w-5 h-5 text-blue-500" />;
      case 'booking': return <Calendar className="w-5 h-5 text-green-500" />;
      case 'message': return <MessageSquare className="w-5 h-5 text-primary-500" />;
      default: return <Bell className="w-5 h-5 text-gray-400" />;
    }
  };

  if (isLoading) return <Loader fullscreen />;

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-3">
            <Bell className="w-8 h-8 text-primary-600" />
            Your Notifications
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Stay updated with your community activities</p>
        </div>
        
        {notifications.some(n => !n.isRead) && (
          <button
            onClick={markAllRead}
            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-primary-600 hover:text-primary-700 bg-primary-50 hover:bg-primary-100 rounded-lg transition-colors"
          >
            <CheckCircle2 className="w-4 h-4" />
            Mark all read
          </button>
        )}
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        {notifications.length > 0 ? (
          <div className="divide-y divide-gray-50 dark:divide-gray-700/50">
            {notifications.map((notification) => (
              <div 
                key={notification._id}
                className={`p-6 transition-colors hover:bg-gray-50/50 dark:hover:bg-gray-700/20 ${!notification.isRead ? 'bg-primary-50/20 dark:bg-primary-900/5 border-l-4 border-l-primary-500' : 'border-l-4 border-l-transparent'}`}
              >
                <div className="flex gap-4">
                  <div className="mt-1 flex-shrink-0">
                    <div className="w-12 h-12 rounded-xl bg-white dark:bg-gray-900 flex items-center justify-center shadow-sm border border-gray-100 dark:border-gray-700">
                      {getIcon(notification.type)}
                    </div>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start mb-1">
                      <Link 
                        href={notification.link || '#'}
                        onClick={() => !notification.isRead && markRead(notification._id)}
                        className="text-gray-900 dark:text-white font-medium hover:text-primary-600 transition-colors"
                      >
                        {notification.message}
                      </Link>
                      {!notification.isRead && (
                        <button 
                          onClick={() => markRead(notification._id)}
                          className="text-[10px] uppercase tracking-wider font-bold text-primary-600 bg-primary-50 px-2 py-0.5 rounded shadow-sm hover:bg-primary-100"
                        >
                          Mark Read
                        </button>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatDate(notification.createdAt)}
                      </span>
                      <span className="capitalize px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-gray-600 dark:text-gray-400">
                        {notification.type}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-20 text-center">
            <div className="w-20 h-20 bg-gray-50 dark:bg-gray-700/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <Bell className="w-10 h-10 text-gray-300 dark:text-gray-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No notifications yet</h2>
            <p className="text-gray-500 dark:text-gray-400 mb-8">When you have updates, they will appear here!</p>
            <Link 
              href="/dashboard"
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 text-white font-bold rounded-xl hover:bg-primary-700 transition-all shadow-md hover:shadow-lg"
            >
              Back to Dashboard
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

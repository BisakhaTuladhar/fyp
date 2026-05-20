'use client';
import { useState } from 'react';
import { FileText, Star, CalendarDays, Ticket } from 'lucide-react';
import PostCard from '../content/PostCard';
import StoryCapsule from '../content/StoryCapsule';
import EventCard from '../content/EventCard';
import { classNames } from '../../lib/utils';
// Note: Assuming a ReviewList components exists, we render a placeholder if missing

export default function ProfileTabs({ user, feed, isOwnProfile }) {
  const [activeTab, setActiveTab] = useState('posts');
  const isGuide = user?.role === 'guide';

  const tabs = [
    { id: 'posts', label: 'Posts & Stories', icon: FileText, count: user?.stats?.postsCount || 0 },
    { id: 'reviews', label: 'Reviews', icon: Star, count: user?.stats?.reviewsCount || 0 },
    { id: 'events', label: 'Events', icon: CalendarDays, count: user?.stats?.eventsCount || 0 },
  ];

  if (isOwnProfile) {
    tabs.push({ id: 'bookings', label: 'Bookings', icon: Ticket, count: user?.stats?.bookingsCount || 0 });
  }

  // Very basic local rendering logic mimicking server feeds
  const renderContent = () => {
    switch (activeTab) {
      case 'posts':
        if (!feed || feed.length === 0) {
          return (
            <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm dark:shadow-none">
              <FileText className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
              <h3 className="text-gray-900 dark:text-white font-medium font-bold">No posts yet</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">When {isOwnProfile ? 'you' : (user?.name ? user.name.split(' ')[0] : 'this user')} shares a post, it will appear here.</p>
            </div>
          );
        }
        return (
          <div className="space-y-6">
            {feed.map(post => post.type === 'story_capsule' ? <StoryCapsule key={post._id} post={post} /> : <PostCard key={post._id} post={post} />)}
          </div>
        );
      
      case 'events':
         return (
           <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm dark:shadow-none">
             <CalendarDays className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
             <h3 className="text-gray-900 dark:text-white font-medium font-bold">No public events</h3>
           </div>
         );

      case 'reviews':
        return (
           <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm dark:shadow-none">
             <Star className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
             <h3 className="text-gray-900 dark:text-white font-medium font-bold">No reviews yet</h3>
           </div>
        );

      case 'bookings':
        return (
          <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm dark:shadow-none">
             <Ticket className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
             <h3 className="text-gray-900 dark:text-white font-medium font-bold">View your bookings</h3>
             <p className="text-primary-600 dark:text-primary-400 font-medium hover:underline cursor-pointer mt-2">Go to complete Bookings Dashboard</p>
           </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="mt-8">
      <div className="border-b border-gray-200 dark:border-gray-700 mb-6">
        <nav className="-mb-px flex space-x-8 overflow-x-auto hide-scrollbar">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={classNames(
                  isActive
                    ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600',
                  'group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap transition-colors'
                )}
              >
                <Icon
                  className={classNames(
                    isActive ? 'text-primary-500 dark:text-primary-400' : 'text-gray-400 dark:text-gray-500 group-hover:text-gray-500 dark:group-hover:text-gray-400',
                    '-ml-0.5 mr-2 h-5 w-5'
                  )}
                  aria-hidden="true"
                />
                {tab.label}
                <span className={classNames(
                  isActive ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400' : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-300',
                  'hidden sm:inline-block ml-3 py-0.5 px-2.5 rounded-full text-xs font-medium'
                )}>
                  {tab.count}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      <div>
        {renderContent()}
      </div>
    </div>
  );
}

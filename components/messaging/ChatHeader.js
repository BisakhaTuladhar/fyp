'use client';
import Link from 'next/link';
import { ArrowLeft, MoreVertical, Phone, Video } from 'lucide-react';
import { classNames } from '../../lib/utils';

export default function ChatHeader({ otherUser, onBack, isMobile = false }) {
  if (!otherUser) return null;

  return (
    <div className="px-4 py-3 flex items-center justify-between bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 h-[72px] transition-colors">
      <div className="flex items-center">
        {isMobile && (
          <button 
            onClick={onBack}
            className="mr-2 p-2 -ml-2 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}
        
        <div className="relative flex-shrink-0 cursor-pointer">
          <Link href={`/profile/${otherUser._id}`}>
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary-200 dark:from-primary-800 to-indigo-100 dark:to-indigo-900 flex items-center justify-center font-bold text-primary-700 dark:text-primary-300">
              {otherUser.name?.charAt(0) || 'U'}
            </div>
            {otherUser.isOnline && (
              <span className="absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full bg-green-500 ring-2 ring-white dark:ring-gray-800" />
            )}
          </Link>
        </div>

        <div className="ml-3">
          <Link href={`/profile/${otherUser._id}`}>
            <h3 className="text-sm font-bold text-gray-900 dark:text-white hover:underline">
              {otherUser.name || 'Unknown User'}
            </h3>
          </Link>
          <p className="text-xs text-green-500 font-medium h-4">
             {otherUser.isOnline ? 'Online' : <span className="text-gray-500 dark:text-gray-400">Offline</span>}
          </p>
        </div>
      </div>

      <div className="flex items-center space-x-1">
        <button className="p-2 text-gray-400 dark:text-gray-500 hover:text-primary-600 dark:hover:text-primary-400 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
          <Phone className="w-5 h-5" />
        </button>
        <button className="p-2 text-gray-400 dark:text-gray-500 hover:text-primary-600 dark:hover:text-primary-400 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors hidden sm:block">
          <Video className="w-5 h-5" />
        </button>
        <button className="p-2 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
          <MoreVertical className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

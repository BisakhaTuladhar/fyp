'use client';
import { useState, useEffect } from 'react';
import useBookings from '../../../hooks/useBookings';
import useAuth from '../../../hooks/useAuth';
import { useToast } from '../../../context/ToastContext';
import BookingCard from '../../../components/bookings/BookingCard';
import { Loader } from '../../../components/ui/Loader';
import { Compass, Calendar, Clock, MessageSquare } from 'lucide-react';

export default function GuideToursPage() {
  const { user } = useAuth();
  const toast = useToast();
  
  const [activeTab, setActiveTab] = useState('upcoming'); // upcoming, completed, cancelled
  
  // Custom fetching params if backend supports it, otherwise manual filter
  const { data: bookings, loading, refetch } = useBookings();

  useEffect(() => {
    refetch();
  }, [refetch]);

  // Derived filter logic for GUIDES
  const now = new Date();
  
  const guideBookings = bookings.filter(b => {
    // Ensure we only show bookings where the current user is the guide
    const isOwner = b.guideId?._id === user?._id || b.guideId === user?._id;
    if (!isOwner) return false;

    const tourDate = new Date(b.date);
    
    if (activeTab === 'cancelled') {
      return b.status === 'cancelled' || b.status === 'disputed';
    }
    if (activeTab === 'completed') {
      return b.status === 'completed' || (tourDate < now && b.status !== 'cancelled' && b.status !== 'pending');
    }
    // upcoming
    return (b.status === 'pending' || b.status === 'confirmed' || b.status === 'in_progress');
  });

  return (
    <div className="max-w-6xl mx-auto pb-12">
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400 text-xs font-bold uppercase tracking-widest mb-3">
             <Compass className="w-3.5 h-3.5 mr-2" />
             Professional Guide Hub
          </div>
          <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white">My Tours & Sessions</h1>
          <p className="mt-2 text-lg text-gray-500 dark:text-gray-400">Manage your upcoming cultural exchanges and communicate with travelers.</p>
        </div>
        
        <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-xl border border-gray-200 dark:border-gray-700">
           {['upcoming', 'completed', 'cancelled'].map((tab) => (
             <button
               key={tab}
               onClick={() => setActiveTab(tab)}
               className={`px-6 py-2 rounded-lg text-sm font-bold transition-all capitalize ${
                 activeTab === tab
                   ? 'bg-white dark:bg-gray-700 text-primary-600 dark:text-primary-400 shadow-sm outline-none ring-1 ring-gray-200 dark:ring-gray-600'
                   : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
               }`}
             >
               {tab}
             </button>
           ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Statistics or Quick Info (Sidebar) */}
        <div className="lg:col-span-1 space-y-6">
           <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6 shadow-subtle transition-colors">
              <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">Quick Insights</h3>
              <div className="space-y-4">
                 <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Total Bookings</span>
                    <span className="font-bold text-gray-900 dark:text-white">{bookings.length}</span>
                 </div>
                 <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Upcoming Tours</span>
                    <span className="font-bold text-primary-600">{bookings.filter(b => b.status === 'confirmed').length}</span>
                 </div>
              </div>
           </div>
           
           <div className="p-5 bg-primary-600 rounded-2xl text-white shadow-lg shadow-primary-500/30">
              <h4 className="font-bold mb-2 flex items-center">
                 <MessageSquare className="w-4 h-4 mr-2" /> Real-time Support
              </h4>
              <p className="text-sm text-primary-100 leading-relaxed">
                 Coordinate with your travelers through the integrated chat system before the session starts.
              </p>
           </div>
        </div>

        {/* Main Tours List */}
        <div className="lg:col-span-2 space-y-6">
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center space-y-4">
               <Loader size="lg" />
               <p className="text-gray-400 animate-pulse">Syncing your schedule...</p>
            </div>
          ) : guideBookings.length > 0 ? (
            guideBookings.map(b => (
              <BookingCard 
                key={b._id} 
                booking={b} 
                isGuideView={true} 
              />
            ))
          ) : (
            <div className="text-center py-24 bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 border-dashed animate-appear transition-colors">
              <div className="w-16 h-16 bg-gray-50 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                 <Calendar className="w-8 h-8 text-gray-300" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No {activeTab} tours found</h3>
              <p className="text-gray-500 dark:text-gray-400 max-w-sm mx-auto">
                {activeTab === 'upcoming' 
                  ? "Your schedule is currently clear. Ensure your Guide Profile is active to attract more travelers!" 
                  : `You have no ${activeTab} tour records in this category.`}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

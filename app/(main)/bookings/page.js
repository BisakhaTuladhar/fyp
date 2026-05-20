'use client';
import { useState, useEffect } from 'react';
import useBookings from '../../../hooks/useBookings';
import useAuth from '../../../hooks/useAuth';
import { useToast } from '../../../context/ToastContext';
import BookingCard from '../../../components/bookings/BookingCard';
import { Loader } from '../../../components/ui/Loader';

export default function BookingsListPage() {
  const { user } = useAuth();
  const toast = useToast();
  
  const [activeTab, setActiveTab] = useState('upcoming'); // upcoming, past, cancelled
  
  const { data: bookings, loading, refetch } = useBookings();

  useEffect(() => {
    refetch();
  }, [refetch]);

  // Derived filter logic
  const now = new Date();
  
  const filteredBookings = bookings.filter(b => {
    const tripDate = new Date(b.date);
    // Combine date and time for absolute comparison if needed, keeping simple here
    
    if (activeTab === 'cancelled') {
      return b.status === 'cancelled' || b.status === 'disputed';
    }
    if (activeTab === 'past') {
      return b.status === 'completed' || (tripDate < now && b.status !== 'cancelled');
    }
    // upcoming
    return (b.status === 'pending' || b.status === 'confirmed' || b.status === 'in_progress') && tripDate >= new Date(new Date().setHours(0,0,0,0));
  });

  const isGuideView = user?.role === 'guide';

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Your Bookings</h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">Track and manage your cultural exchange schedules.</p>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-subtle dark:shadow-none border border-gray-100 dark:border-gray-700 overflow-hidden mb-8 transition-colors">
        <div className="border-b border-gray-100 dark:border-gray-700">
          <nav className="flex -mb-px" aria-label="Tabs">
            {['upcoming', 'past', 'cancelled'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`w-1/3 py-4 px-1 text-center border-b-2 font-medium text-sm transition-colors capitalize ${
                  activeTab === tab
                    ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:border-gray-300 dark:hover:border-gray-600'
                }`}
              >
                {tab}
              </button>
            ))}
          </nav>
        </div>
      </div>

      <div className="space-y-6">
        {loading ? (
          <div className="py-20 flex justify-center"><Loader size="lg" /></div>
        ) : filteredBookings.length > 0 ? (
          filteredBookings.map(b => (
            <BookingCard key={b._id} booking={b} isGuideView={isGuideView} />
          ))
        ) : (
          <div className="text-center py-24 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 border-dashed transition-colors">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No {activeTab} bookings</h3>
            <p className="text-gray-500 dark:text-gray-400 max-w-sm mx-auto">
              {activeTab === 'upcoming' 
                ? "You don't have any scheduled trips right now. Time to start exploring!" 
                : `You have no ${activeTab} records in your history.`}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

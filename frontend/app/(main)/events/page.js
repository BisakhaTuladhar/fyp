'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, CalendarDays } from 'lucide-react';
import EventCard from '../../../components/content/EventCard';
import { Loader } from '../../../components/ui/Loader';
import api from '../../../lib/api';
import { useToast } from '../../../context/ToastContext';
import Button from '../../../components/ui/Button';

export default function EventsListingPage() {
  const toast = useToast();
  
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [filters, setFilters] = useState({
    type: '',
    isVirtual: '',
    isFree: ''
  });

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.type) params.append('type', filters.type);
      if (filters.isVirtual === 'true') params.append('location.type', 'virtual');
      if (filters.isVirtual === 'false') params.append('location.type', 'physical');
      // Additional precise cost filters would require custom backend logic, keeping to baseline type handling
      
      const res = await api.get(`/events?${params.toString()}`);
      
      // Secondary client-side filters acting on array if backend isn't mapped
      let results = res.data.data;
      if (filters.isFree === 'true') {
        results = results.filter(e => e.price === 0);
      } else if (filters.isFree === 'false') {
        results = results.filter(e => e.price > 0);
      }
      
      setEvents(results);
    } catch (err) {
      toast.error('Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [filters, toast]);

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-8 border-b border-gray-100 dark:border-gray-700">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-2">Cultural Events</h1>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl">Connect with communities globally through workshops, meetups, and virtual tours.</p>
        </div>
        
        <div className="mt-4 md:mt-0">
          <Link href="/events/create">
            <Button size="lg" leftIcon={<CalendarDays className="w-5 h-5" />}>
              Host an Event
            </Button>
          </Link>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Filters Sidebar */}
        <div className="w-full md:w-64 flex-shrink-0 space-y-6">
          <div className="bg-white dark:bg-gray-800 p-5 rounded-xl border border-gray-100 dark:border-gray-700 shadow-subtle dark:shadow-none transition-colors">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-gray-700 mb-4">
              <h3 className="font-bold text-gray-900 dark:text-white">Filters</h3>
              <button 
                className="text-xs text-primary-600 hover:text-primary-700 font-medium"
                onClick={() => setFilters({ type: '', isVirtual: '', isFree: '' })}
              >
                Clear All
              </button>
            </div>

            <div className="space-y-6">
              <div>
                 <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Event Type</h4>
                 <select 
                   className="w-full text-sm border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-md shadow-sm focus:border-primary-500 focus:ring-primary-500"
                   value={filters.type}
                   onChange={(e) => setFilters({...filters, type: e.target.value})}
                 >
                   <option value="">All Types</option>
                   <option value="workshop">Workshop</option>
                   <option value="meetup">Meetup</option>
                   <option value="performance">Performance</option>
                   <option value="virtual_tour">Virtual Tour</option>
                 </select>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Format</h4>
                <div className="space-y-2">
                  <label className="flex items-center">
                    <input 
                      type="radio" 
                      name="format" 
                      checked={filters.isVirtual === ''}
                      onChange={() => setFilters({...filters, isVirtual: ''})}
                      className="text-primary-600 focus:ring-primary-500 mr-2 dark:bg-gray-700 dark:border-gray-600" 
                    /> <span className="text-sm text-gray-700 dark:text-gray-300">Any</span>
                  </label>
                  <label className="flex items-center">
                    <input 
                      type="radio" 
                      name="format" 
                      checked={filters.isVirtual === 'false'}
                      onChange={() => setFilters({...filters, isVirtual: 'false'})}
                      className="text-primary-600 focus:ring-primary-500 mr-2 dark:bg-gray-700 dark:border-gray-600" 
                    /> <span className="text-sm text-gray-700 dark:text-gray-300">In-person</span>
                  </label>
                  <label className="flex items-center">
                    <input 
                      type="radio" 
                      name="format" 
                      checked={filters.isVirtual === 'true'}
                      onChange={() => setFilters({...filters, isVirtual: 'true'})}
                      className="text-primary-600 focus:ring-primary-500 mr-2 dark:bg-gray-700 dark:border-gray-600" 
                    /> <span className="text-sm text-gray-700 dark:text-gray-300">Virtual</span>
                  </label>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Price</h4>
                <div className="space-y-2">
                  <label className="flex items-center">
                    <input type="radio" name="price" checked={filters.isFree === ''} onChange={() => setFilters({...filters, isFree: ''})} className="text-primary-600 focus:ring-primary-500 mr-2 dark:bg-gray-700 dark:border-gray-600" /> 
                    <span className="text-sm text-gray-700 dark:text-gray-300">Any Price</span>
                  </label>
                  <label className="flex items-center">
                    <input type="radio" name="price" checked={filters.isFree === 'true'} onChange={() => setFilters({...filters, isFree: 'true'})} className="text-primary-600 focus:ring-primary-500 mr-2 dark:bg-gray-700 dark:border-gray-600" /> 
                    <span className="text-sm text-gray-700 dark:text-gray-300">Free Events</span>
                  </label>
                  <label className="flex items-center">
                    <input type="radio" name="price" checked={filters.isFree === 'false'} onChange={() => setFilters({...filters, isFree: 'false'})} className="text-primary-600 focus:ring-primary-500 mr-2 dark:bg-gray-700 dark:border-gray-600" /> 
                    <span className="text-sm text-gray-700 dark:text-gray-300">Paid Events</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="flex-1">
          {loading ? (
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
               {[1, 2, 3, 4, 5, 6].map((skel) => (
                 <div key={skel} className="h-80 w-full animate-pulse bg-gray-200 dark:bg-gray-700 rounded-xl" />
               ))}
             </div>
          ) : events.length > 0 ? (
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
               {events.map((event) => (
                 <EventCard key={event._id} event={event} />
               ))}
             </div>
          ) : (
            <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-xl shadow-subtle dark:shadow-none border border-gray-100 dark:border-gray-700 transition-colors">
              <CalendarDays className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500" />
              <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">No events found</h3>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Try adjusting your filters or check back later.
              </p>
              <div className="mt-6">
                 <Button onClick={() => setFilters({ type: '', isVirtual: '', isFree: '' })}>
                   Clear All Filters
                 </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

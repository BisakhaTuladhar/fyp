'use client';
import { useState, useEffect } from 'react';
import { Plus, LayoutGrid, List as ListIcon, Calendar as CalendarIcon, ChevronLeft, ChevronRight, Info } from 'lucide-react';
import DataTable from '../../../../components/admin/DataTable';
import BookingRow from '../../../../components/admin/BookingRow';
import BookingDetailsModal from '../../../../components/admin/BookingDetailsModal';
import BookingFormModal from '../../../../components/admin/BookingFormModal';
import ConfirmModal from '../../../../components/admin/ConfirmModal';
import Button from '../../../../components/ui/Button';
import api from '../../../../lib/api';
import { useToast } from '../../../../context/ToastContext';
import { formatDate } from '../../../../lib/utils';
import Badge from '../../../../components/ui/Badge';

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'timeline'
  const [timelineDate, setTimelineDate] = useState(new Date().toISOString().split('T')[0]);
  const toast = useToast();

  const [modals, setModals] = useState({
    form: false,
    details: false,
    confirm: false
  });
  const [selectedBooking, setSelectedBooking] = useState(null);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/bookings?limit=100');
      setBookings(res.data.data || []);
    } catch (err) {
      toast.error('Failed to load global bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleAction = (actionType, booking) => {
    setSelectedBooking(booking);
    if (actionType === 'view') setModals(m => ({ ...m, details: true }));
    if (actionType === 'edit') setModals(m => ({ ...m, form: true }));
    if (actionType === 'delete') setModals(m => ({ ...m, confirm: true }));
  };

  const handleSaveBooking = async (formData) => {
    setActionLoading(true);
    try {
      if (selectedBooking) {
        await api.patch(`/admin/bookings/${selectedBooking._id}`, formData);
        toast.success('Booking adjusted successfully');
      } else {
        await api.post('/admin/bookings', formData);
        toast.success('Manual booking created');
      }
      setModals(m => ({ ...m, form: false }));
      fetchBookings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save booking');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteBooking = async () => {
    setActionLoading(true);
    try {
      await api.delete(`/admin/bookings/${selectedBooking._id}`);
      toast.success('Booking log removed');
      setModals(m => ({ ...m, confirm: false }));
      fetchBookings();
    } catch (err) {
      toast.error('Deletion failed');
    } finally {
      setActionLoading(false);
    }
  };

  const columns = [
    { key: 'traveler', label: 'Participants', sortable: false },
    { key: 'date', label: 'Schedule', sortable: true },
    { key: 'totalPrice', label: 'Financials', sortable: true },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'actions', label: '', sortable: false }
  ];

  const filterOptions = [
    { value: 'pending', label: 'Pending' },
    { value: 'confirmed', label: 'Confirmed' },
    { value: 'completed', label: 'Completed' },
    { value: 'cancelled', label: 'Cancelled' }
  ];

  // Timeline Helper Logic
  const timelineBookings = bookings.filter(b => 
    new Date(b.date).toISOString().split('T')[0] === timelineDate
  );

  return (
    <div className="space-y-6 pb-20">
      {/* Header Area */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Booking Command Center</h1>
          <p className="text-gray-500 mt-1 dark:text-gray-400">Global schedule oversight, conflict monitoring, and administrative overrides.</p>
        </div>
        
        <div className="flex bg-white dark:bg-gray-800 p-1 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
           <button 
             onClick={() => setViewMode('list')}
             className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${viewMode === 'list' ? 'bg-primary-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
           >
             <ListIcon className="w-4 h-4" />
             <span>List View</span>
           </button>
           <button 
             onClick={() => setViewMode('timeline')}
             className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${viewMode === 'timeline' ? 'bg-primary-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
           >
             <LayoutGrid className="w-4 h-4" />
             <span>Timeline</span>
           </button>
        </div>

        <Button onClick={() => { setSelectedBooking(null); setModals(m => ({ ...m, form: true })); }} className="flex items-center space-x-2 shadow-lg shadow-primary-500/20">
          <Plus className="h-5 w-5" />
          <span>New Manual Booking</span>
        </Button>
      </div>

      {/* Main View Area */}
      {viewMode === 'list' ? (
        <DataTable
          columns={columns}
          data={bookings}
          searchPlaceholder="Search by participant name..."
          filterOptions={filterOptions}
          renderRow={(booking, idx) => (
            <BookingRow key={booking._id || idx} booking={booking} onAction={handleAction} />
          )}
        />
      ) : (
        <div className="space-y-4">
           {/* Timeline Controls */}
           <div className="flex items-center justify-between bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 shadow-subtle">
              <div className="flex items-center space-x-4">
                 <button 
                   onClick={() => {
                     const d = new Date(timelineDate);
                     d.setDate(d.getDate() - 1);
                     setTimelineDate(d.toISOString().split('T')[0]);
                   }}
                   className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                 >
                   <ChevronLeft className="w-5 h-5" />
                 </button>
                 <div className="flex flex-col items-center">
                    <span className="text-xs font-bold text-primary-600 uppercase tracking-widest">Active Schedule</span>
                    <span className="text-lg font-bold text-gray-900 dark:text-white">{formatDate(timelineDate)}</span>
                 </div>
                 <button 
                   onClick={() => {
                     const d = new Date(timelineDate);
                     d.setDate(d.getDate() + 1);
                     setTimelineDate(d.toISOString().split('T')[0]);
                   }}
                   className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                 >
                   <ChevronRight className="w-5 h-5" />
                 </button>
              </div>
              
              <div className="text-sm text-gray-500 hidden sm:block">
                 Showing <span className="font-bold text-gray-900 dark:text-white">{timelineBookings.length}</span> bookings for this date
              </div>
           </div>

           {/* Timeline Grid Visualization */}
           <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-xl overflow-hidden min-h-[500px] flex flex-col transition-all">
              {/* Horizontal Scroll Wrapper */}
              <div className="flex-1 overflow-x-auto custom-scrollbar">
                 <div className="min-w-[1440px] relative h-full flex flex-col">
                    
                    {/* Time Indicators Header */}
                    <div className="sticky top-0 z-20 flex bg-gray-50/90 dark:bg-gray-900/90 backdrop-blur-md border-b border-gray-100 dark:border-gray-700 h-12">
                       {Array.from({ length: 24 }).map((_, i) => (
                         <div key={i} className="flex-1 flex items-center justify-center text-[11px] font-bold text-gray-500 dark:text-gray-400 border-r border-gray-100 dark:border-gray-800/50 uppercase tracking-tighter">
                           {i}:00
                         </div>
                       ))}
                    </div>

                    {/* Timeline Body with Grid Background */}
                    <div className="flex-1 relative min-h-[400px] p-6">
                       {/* Vertical Grid Lines */}
                       <div className="absolute inset-0 flex pointer-events-none">
                          {Array.from({ length: 24 }).map((_, i) => (
                            <div key={i} className="flex-1 border-r border-gray-50 dark:border-gray-700/30" />
                          ))}
                       </div>

                       {/* Booking Slots */}
                       <div className="relative z-10 space-y-3">
                          {timelineBookings.length > 0 ? (
                            timelineBookings.map((b) => {
                              const [startH, startM] = b.startTime.split(':').map(Number);
                              const [endH, endM] = b.endTime.split(':').map(Number);
                              const startTotalMinutes = startH * 60 + startM;
                              const endTotalMinutes = endH * 60 + endM;
                              const widthPercent = ((endTotalMinutes - startTotalMinutes) / 1440) * 100;
                              const leftPercent = (startTotalMinutes / 1440) * 100;

                              const statusStyles = {
                                pending: 'bg-yellow-50 border-yellow-200 text-yellow-700 dark:bg-yellow-900/20 dark:border-yellow-800 dark:text-yellow-400',
                                confirmed: 'bg-green-50 border-green-200 text-green-700 dark:bg-green-900/20 dark:border-green-800 dark:text-green-400',
                                in_progress: 'bg-primary-50 border-primary-200 text-primary-700 dark:bg-primary-900/20 dark:border-primary-800 dark:text-primary-400',
                                completed: 'bg-indigo-50 border-indigo-200 text-indigo-700 dark:bg-indigo-900/20 dark:border-indigo-800 dark:text-indigo-400',
                                cancelled: 'bg-red-50 border-red-200 text-red-700 dark:bg-red-900/20 dark:border-red-800 dark:text-red-400'
                              };

                              return (
                                <div key={b._id} className="h-16 relative">
                                   <div 
                                     style={{ left: `${leftPercent}%`, width: `${widthPercent}%` }}
                                     onClick={() => handleAction('view', b)}
                                     className={`absolute h-full rounded-xl border-2 p-3 cursor-pointer shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all z-10 flex flex-col justify-between overflow-hidden ${statusStyles[b.status] || statusStyles.pending}`}
                                   >
                                      <div className="flex justify-between items-start gap-2">
                                         <p className="text-xs font-bold truncate leading-tight">{b.guideId?.name || 'Assigned Guide'}</p>
                                         <Badge size="sm" className="scale-75 origin-top-right shrink-0 opacity-80">{b.status}</Badge>
                                      </div>
                                      <div className="flex items-center justify-between text-[10px] font-mono font-bold opacity-70">
                                         <span>{b.startTime} - {b.endTime}</span>
                                         <span className="truncate max-w-[50%]">{b.travelerId?.name}</span>
                                      </div>
                                   </div>
                                </div>
                              );
                            })
                          ) : (
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400 space-y-3 opacity-40">
                               <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-full">
                                 <CalendarIcon className="w-12 h-12" />
                               </div>
                               <p className="text-lg font-medium italic">No schedule data for this date</p>
                            </div>
                          )}
                       </div>
                    </div>
                 </div>
              </div>
              
              <div className="p-4 bg-gray-50/50 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-700 text-[11px] text-gray-500 flex items-center italic">
                 <Info className="w-4 h-4 mr-2 text-primary-500" />
                 Global View: Scroll horizontally to see the full 24-hour cycle. Click any event block for administrative audit tools.
              </div>
           </div>

        </div>
      )}

      {/* Modals */}
      <BookingDetailsModal 
        isOpen={modals.details}
        onClose={() => setModals(m => ({ ...m, details: false }))}
        booking={selectedBooking}
      />

      <BookingFormModal 
        isOpen={modals.form}
        onClose={() => setModals(m => ({ ...m, form: false }))}
        onSave={handleSaveBooking}
        booking={selectedBooking}
        loading={actionLoading}
      />

      <ConfirmModal 
        isOpen={modals.confirm}
        onClose={() => setModals(m => ({ ...m, confirm: false }))}
        onConfirm={handleDeleteBooking}
        title="Delete Booking Record?"
        message="This action permanently removes the booking log. This should only be used for cleanup of erroneous entries."
        loading={actionLoading}
      />
    </div>
  );
}

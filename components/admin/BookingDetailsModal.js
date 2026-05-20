'use client';
import { Modal } from '../ui/Modal';
import Badge from '../ui/Badge';
import { Calendar, Clock, MapPin, User, MessageSquare, CreditCard, Tag, AlertCircle } from 'lucide-react';
import { formatDate } from '../../lib/utils';

export default function BookingDetailsModal({ isOpen, onClose, booking }) {
  if (!booking) return null;

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title="Booking Audit Details" 
      size="lg"
    >
      <div className="space-y-6">
        {/* Status Header */}
        <div className="flex justify-between items-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-2xl border border-gray-100 dark:border-gray-700">
          <div className="flex items-center space-x-3">
             <div className="p-2 bg-primary-100 dark:bg-primary-900/30 rounded-lg text-primary-600">
               <Tag className="w-5 h-5" />
             </div>
             <div>
                <p className="text-xs text-gray-500 uppercase font-bold tracking-widest">Booking ID</p>
                <p className="text-sm font-mono text-gray-900 dark:text-white">{booking._id}</p>
             </div>
          </div>
          <Badge size="lg" variant={booking.status === 'cancelled' ? 'danger' : 'success'}>
            {booking.status.toUpperCase()}
          </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
           {/* Participants */}
           <div className="space-y-4">
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider flex items-center">
                <User className="w-4 h-4 mr-2" /> Participants
              </h3>
              
              <div className="p-4 border border-gray-100 dark:border-gray-700 rounded-xl space-y-4">
                 <div className="flex items-center justify-between">
                    <div className="flex items-center">
                       <img src={booking.travelerId?.avatar || '/api/placeholder/40/40'} className="w-10 h-10 rounded-full mr-3" />
                       <div>
                          <p className="text-sm font-bold text-gray-900 dark:text-white">{booking.travelerId?.name}</p>
                          <p className="text-xs text-gray-500">Traveler</p>
                       </div>
                    </div>
                    <p className="text-xs text-gray-400 font-mono">{booking.travelerId?.phone}</p>
                 </div>
                 
                 <div className="border-t border-gray-50 dark:border-gray-800 pt-4 flex items-center justify-between">
                    <div className="flex items-center">
                       <img src={booking.guideId?.avatar || '/api/placeholder/40/40'} className="w-10 h-10 rounded-full mr-3" />
                       <div>
                          <p className="text-sm font-bold text-primary-600">{booking.guideId?.name}</p>
                          <p className="text-xs text-gray-500">Professional Guide</p>
                       </div>
                    </div>
                    <p className="text-xs text-gray-400 font-mono">{booking.guideId?.phone}</p>
                 </div>
              </div>
           </div>

           {/* Schedule & Location */}
           <div className="space-y-4">
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider flex items-center">
                <Calendar className="w-4 h-4 mr-2" /> Schedule & Logistics
              </h3>
              <div className="p-4 border border-gray-100 dark:border-gray-700 rounded-xl space-y-4">
                 <div className="flex items-start">
                    <Clock className="w-4 h-4 mr-3 text-gray-400 mt-0.5" />
                    <div>
                       <p className="text-sm font-semibold text-gray-900 dark:text-white">
                         {formatDate(booking.date)}
                       </p>
                       <p className="text-xs text-gray-500">
                         {booking.startTime} - {booking.endTime} ({booking.duration} hours)
                       </p>
                    </div>
                 </div>
                 <div className="flex items-start">
                    <MapPin className="w-4 h-4 mr-3 text-gray-400 mt-0.5" />
                    <div>
                       <p className="text-sm font-semibold text-gray-900 dark:text-white">Meeting Point</p>
                       <p className="text-xs text-gray-500 leading-relaxed">
                         {booking.meetingPoint?.address}
                       </p>
                    </div>
                 </div>
              </div>
           </div>
        </div>

        {/* Financials & Requests */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
           <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-100 dark:border-gray-700">
              <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-4 flex items-center">
                <CreditCard className="w-4 h-4 mr-2" /> Financial Status
              </h3>
              <div className="space-y-2">
                 <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Total Price</span>
                    <span className="font-bold text-gray-900 dark:text-white">{booking.totalPrice} {booking.currency}</span>
                 </div>
                 <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Payment Status</span>
                    <Badge variant={booking.paymentStatus === 'paid' ? 'success' : 'warning'}>
                      {booking.paymentStatus.toUpperCase()}
                    </Badge>
                 </div>
                 {booking.paymentId && (
                   <div className="flex justify-between text-xs pt-1 border-t border-gray-200 dark:border-gray-700">
                      <span className="text-gray-400 italic">TXN ID</span>
                      <span className="font-mono text-gray-500">{booking.paymentId}</span>
                   </div>
                 )}
              </div>
           </div>

           <div className="p-4 bg-orange-50/30 dark:bg-orange-900/10 rounded-xl border border-orange-100/50 dark:border-orange-800/50">
              <h3 className="text-sm font-bold text-orange-900 dark:text-orange-300 mb-2 flex items-center">
                <MessageSquare className="w-4 h-4 mr-2" /> Special Requests
              </h3>
              <p className="text-sm text-orange-800/70 dark:text-orange-400 italic leading-relaxed">
                {booking.specialRequests || 'No special requirements noted for this session.'}
              </p>
           </div>
        </div>

        {/* Cancellation Info (Conditional) */}
        {booking.status === 'cancelled' && (
           <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-100 dark:border-red-900/50 flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
              <div>
                 <p className="text-sm font-bold text-red-900 dark:text-red-400">Cancellation Reason</p>
                 <p className="text-sm text-red-800 dark:text-red-500/80 leading-relaxed">
                   {booking.cancellation?.reason || 'Reason not recorded.'}
                 </p>
                 <p className="text-xs text-red-600 mt-2">
                   Cancelled on {formatDate(booking.cancellation?.cancelledAt)}
                 </p>
              </div>
           </div>
        )}

        {/* Footer Actions */}
        <div className="flex justify-end pt-4 space-x-3">
           <button 
             onClick={onClose}
             className="px-6 py-2 rounded-xl text-sm font-semibold text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
           >
             Close View
           </button>
        </div>
      </div>
    </Modal>
  );
}

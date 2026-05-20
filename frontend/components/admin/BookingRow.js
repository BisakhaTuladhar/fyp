'use client';
import { Eye, Edit, Trash2, Calendar, Clock, MapPin } from 'lucide-react';
import Badge from '../ui/Badge';
import { formatDate } from '../../lib/utils';

export default function BookingRow({ booking, onAction }) {
  const statusColors = {
    pending: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300',
    confirmed: 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300',
    in_progress: 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300',
    completed: 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-800 dark:text-indigo-300',
    cancelled: 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300',
    disputed: 'bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-300'
  };

  const paymentColors = {
    unpaid: 'text-gray-400',
    paid: 'text-green-500 font-bold',
    refunded: 'text-orange-500',
    partial_refund: 'text-yellow-600'
  };

  return (
    <tr className="hover:bg-gray-50/50 dark:hover:bg-gray-700/30 transition-colors group">
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="flex flex-col space-y-1">
          <div className="text-sm font-bold text-gray-900 dark:text-white flex items-center">
             <span className="text-gray-400 font-normal mr-1 italic">T:</span> {booking.travelerId?.name || 'Unknown'}
          </div>
          <div className="text-sm text-primary-600 dark:text-primary-400 flex items-center">
             <span className="text-gray-400 font-normal mr-1 italic">G:</span> {booking.guideId?.name || 'Unknown'}
          </div>
        </div>
      </td>
      
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="flex flex-col text-sm">
          <div className="font-medium text-gray-900 dark:text-gray-100 flex items-center">
            <Calendar className="w-3.5 h-3.5 mr-1.5 text-gray-400" />
            {formatDate(booking.date)}
          </div>
          <div className="text-gray-500 dark:text-gray-400 flex items-center mt-0.5">
            <Clock className="w-3.5 h-3.5 mr-1.5 text-gray-400" />
            {booking.startTime} - {booking.endTime}
          </div>
        </div>
      </td>

      <td className="px-6 py-4 whitespace-nowrap text-sm">
        <div className="text-gray-900 dark:text-gray-100 font-bold">
          {booking.totalPrice} {booking.currency}
        </div>
        <div className={`text-[10px] uppercase tracking-wider ${paymentColors[booking.paymentStatus]}`}>
          {booking.paymentStatus}
        </div>
      </td>

      <td className="px-6 py-4 whitespace-nowrap">
        <Badge className={statusColors[booking.status]}>
          {booking.status.replace('_', ' ')}
        </Badge>
      </td>

      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
        <div className="flex items-center justify-end space-x-2">
          <button 
            onClick={() => onAction('view', booking)}
            title="Overview Details"
            className="p-1.5 rounded-lg text-gray-500 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-all border border-transparent hover:border-primary-100"
          >
            <Eye className="w-4.5 h-4.5" />
          </button>
          <button 
            onClick={() => onAction('edit', booking)}
            title="Adjust Schedule"
            className="p-1.5 rounded-lg text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-all border border-transparent hover:border-indigo-100"
          >
            <Edit className="w-4.5 h-4.5" />
          </button>
          <button 
            onClick={() => onAction('delete', booking)}
            title="Delete Log"
            className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all border border-transparent hover:border-red-100"
          >
            <Trash2 className="w-4.5 h-4.5" />
          </button>
        </div>
      </td>
    </tr>
  );
}

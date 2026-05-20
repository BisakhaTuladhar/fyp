'use client';
import { CreditCard, ArrowRight, Calendar, User, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';
import Badge from '../ui/Badge';
import { formatDate } from '../../lib/utils';

export default function TransactionRow({ transaction, onAction }) {
  const isKhalti = transaction.paymentId?.length > 10; // Simple heuristic or we could store provider in schema
  
  const statusStyles = {
    paid: 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300',
    refunded: 'bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-300',
    unpaid: 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'
  };

  return (
    <tr className="hover:bg-gray-50/50 dark:hover:bg-gray-700/30 transition-colors">
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="flex items-center">
          <div className="p-2 bg-primary-50 dark:bg-primary-900/20 rounded-lg text-primary-600 mr-3">
             <CreditCard className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold text-gray-900 dark:text-white truncate max-w-[150px]">
              {transaction.paymentId || 'N/A'}
            </span>
            <span className="text-[10px] text-gray-500 uppercase tracking-tighter">Ref ID</span>
          </div>
        </div>
      </td>
      
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="flex items-center space-x-2 text-sm">
          <div className="flex flex-col">
            <span className="font-medium text-gray-900 dark:text-gray-100">{transaction.travelerId?.name}</span>
            <span className="text-[10px] text-gray-400">Payer</span>
          </div>
          <ArrowRight className="w-4 h-4 text-gray-300" />
          <div className="flex flex-col">
             <span className="font-medium text-gray-900 dark:text-gray-100">{transaction.guideId?.name}</span>
             <span className="text-[10px] text-gray-400">Recipient</span>
          </div>
        </div>
      </td>

      <td className="px-6 py-4 whitespace-nowrap">
        <div className="flex flex-col">
           <span className="text-lg font-extrabold text-primary-600">
             {transaction.totalPrice} {transaction.currency}
           </span>
           <span className="text-[10px] text-gray-500 uppercase tracking-widest">Gross Amount</span>
        </div>
      </td>

      <td className="px-6 py-4 whitespace-nowrap">
        <div className="flex flex-col">
          <span className="text-xs font-medium text-gray-600 dark:text-gray-400">{formatDate(transaction.updatedAt)}</span>
          <span className="text-[10px] text-gray-400 uppercase tracking-tighter">Processed At</span>
        </div>
      </td>

      <td className="px-6 py-4 whitespace-nowrap">
        <Badge className={statusStyles[transaction.paymentStatus]}>
          {transaction.paymentStatus}
        </Badge>
      </td>

      <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
        <button 
          onClick={() => onAction('view', transaction)}
          className="text-primary-600 hover:text-primary-700 font-bold hover:underline"
        >
          View Audit
        </button>
      </td>
    </tr>
  );
}

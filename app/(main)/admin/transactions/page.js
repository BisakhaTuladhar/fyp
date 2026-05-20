'use client';
import { useState, useEffect } from 'react';
import { CreditCard, Filter, Download, ArrowLeft, Search, RefreshCw } from 'lucide-react';
import { useRouter } from 'next/navigation';
import DataTable from '../../../../components/admin/DataTable';
import TransactionRow from '../../../../components/admin/TransactionRow';
import BookingDetailsModal from '../../../../components/admin/BookingDetailsModal';
import Button from '../../../../components/ui/Button';
import api from '../../../../lib/api';
import { useToast } from '../../../../context/ToastContext';
import { Loader } from '../../../../components/ui/Loader';

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('paid');
  const router = useRouter();
  const toast = useToast();

  const [modals, setModals] = useState({
    details: false
  });
  const [selectedTransaction, setSelectedTransaction] = useState(null);

  const fetchTransactions = async (filter = statusFilter) => {
    setLoading(true);
    try {
      // Fetch bookings filtered by paymentStatus
      const res = await api.get(`/admin/bookings?paymentStatus=${filter}&limit=100&sort=-updatedAt`);
      setTransactions(res.data.data || []);
    } catch (err) {
      toast.error('Failed to load transaction ledger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [statusFilter]);

  const handleAction = (action, transaction) => {
    if (action === 'view') {
      setSelectedTransaction(transaction);
      setModals({ details: true });
    }
  };

  const columns = [
    { key: 'paymentId', label: 'Transaction ID', sortable: true },
    { key: 'participants', label: 'Parties', sortable: false },
    { key: 'amount', label: 'Financials', sortable: true },
    { key: 'date', label: 'Timestamp', sortable: true },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'actions', label: '', sortable: false }
  ];

  const filterOptions = [
    { value: 'paid', label: 'Verified Paid' },
    { value: 'refunded', label: 'Refunded' },
    { value: 'unpaid', label: 'Pending Unpaid' }
  ];

  if (loading && transactions.length === 0) return <Loader fullscreen title="Accessing financial ledger..." />;

  return (
    <div className="space-y-6 pb-20">
      {/* Header Area */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
           <button 
             onClick={() => router.back()}
             className="p-2 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
           >
             <ArrowLeft className="w-5 h-5" />
           </button>
           <div>
              <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Transaction Oversight</h1>
              <p className="text-gray-500 mt-1 dark:text-gray-400">Auditing global platform revenue and payment verification logs.</p>
           </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <Button variant="outline" leftIcon={<Download className="w-4 h-4" />}>
             Export Ledger
          </Button>
          <button 
            onClick={() => fetchTransactions()}
            className="p-2 bg-primary-600 text-white rounded-xl shadow-lg shadow-primary-500/20 hover:scale-105 active:scale-95 transition-all"
          >
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main Table View */}
      <DataTable
        columns={columns}
        data={transactions}
        searchPlaceholder="Search by Payer, Recipient or Ref ID..."
        filterOptions={filterOptions}
        activeFilter={statusFilter}
        onFilterChange={setStatusFilter}
        renderRow={(transaction, idx) => (
          <TransactionRow key={transaction._id || idx} transaction={transaction} onAction={handleAction} />
        )}
      />

      <div className="bg-primary-50 dark:bg-primary-900/10 p-6 rounded-2xl border border-primary-100 dark:border-primary-800/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
           <div className="p-3 bg-primary-600 text-white rounded-xl">
              <CreditCard className="w-6 h-6" />
           </div>
           <div>
              <h4 className="text-lg font-bold text-primary-900 dark:text-primary-100">Financial Integrity Audit</h4>
              <p className="text-sm text-primary-700 dark:text-primary-400">All transactions listed are verified via Khalti / eSewa production-grade webhooks and verify callbacks.</p>
           </div>
        </div>
        <div className="text-right">
           <span className="text-xs text-gray-400 uppercase tracking-widest block mb-1">Total Ledger Value</span>
           <span className="text-2xl font-black text-gray-900 dark:text-white">
             {transactions.reduce((sum, t) => sum + (t.totalPrice || 0), 0).toFixed(2)} USD
           </span>
        </div>
      </div>

      {/* Details Audit Modal */}
      <BookingDetailsModal 
        isOpen={modals.details}
        onClose={() => setModals({ details: false })}
        booking={selectedTransaction}
      />
    </div>
  );
}

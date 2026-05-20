'use client';
import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import useAuth from '../../../../hooks/useAuth';
import useBookings from '../../../../hooks/useBookings';
import { Card, CardContent, CardHeader, CardTitle } from '../../../../components/ui/Card';
import { Button } from '../../../../components/ui/Button';
import Badge from '../../../../components/ui/Badge';
import { Loader } from '../../../../components/ui/Loader';
import { Modal } from '../../../../components/ui/Modal';
import { CreditCard, History, Wallet, CheckCircle, XCircle, AlertCircle, IndianRupee } from 'lucide-react';
import { loadKhaltiScript, initiateEsewaPayment } from '../../../../lib/payments';
import PaymentChoiceModal from '../../../../components/dashboard/PaymentChoiceModal';
import paymentService from '../../../../lib/services/paymentService';
import { useToast } from '../../../../context/ToastContext';

export default function PaymentsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const { data: bookings, loading, refetch } = useBookings();
  const toast = useToast();

  const [activeTab, setActiveTab] = useState('pending');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  // Check for success/failure in URL params (from eSewa callback)
  useEffect(() => {
    const status = searchParams.get('status');
    const bookingId = searchParams.get('bookingId');
    
    if (status === 'success') {
      toast.success('Payment completed successfully!');
      router.replace('/dashboard/payments');
      refetch();
    } else if (status === 'failed') {
      toast.error('Payment failed. Please try again.');
      router.replace('/dashboard/payments');
    }
  }, [searchParams, toast, router, refetch]);

  if (!user || loading) return <Loader fullscreen title="Loading Payments..." />;

  const unpaidBookings = bookings.filter(b => b.paymentStatus === 'unpaid' && b.status !== 'cancelled' && b.travelerId._id === user._id);
  const paidBookings = bookings.filter(b => b.paymentStatus === 'paid' || b.paymentStatus === 'refunded');

  const totalSpent = paidBookings
    .filter(b => b.travelerId._id === user._id && b.paymentStatus === 'paid')
    .reduce((sum, b) => sum + (b.totalPrice || 0), 0);

  const pendingAmount = unpaidBookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0);

  const handlePayNow = (booking) => {
    setSelectedBooking(booking);
    setIsPaymentModalOpen(true);
  };

  const handleKhaltiPayment = async () => {
    if (!selectedBooking) return;
    
    setIsProcessing(true);
    const scriptLoaded = await loadKhaltiScript();
    
    if (!scriptLoaded) {
      toast.error('Failed to load Khalti SDK. Please check your internet.');
      setIsProcessing(false);
      return;
    }

    const config = {
      publicKey: process.env.NEXT_PUBLIC_KHALTI_PUBLIC_KEY,
      productIdentity: selectedBooking._id,
      productName: `Guide Session with ${selectedBooking.guideId.name}`,
      productUrl: window.location.origin,
      eventHandler: {
        onSuccess: async (payload) => {
          try {
            await paymentService.verifyKhalti(payload.token, payload.amount, selectedBooking._id);
            toast.success('Payment Verified!');
            setIsPaymentModalOpen(false);
            refetch();
          } catch (err) {
            toast.error('Verification failed. Contact support.');
          } finally {
            setIsProcessing(false);
          }
        },
        onError: (error) => {
          console.error(error);
          toast.error('Payment failed or cancelled');
          setIsProcessing(false);
        },
        onClose: () => {
          setIsProcessing(false);
        }
      },
      paymentPreference: ["KHALTI", "EBANKING", "MOBILE_BANKING", "CONNECT_IPS", "SCT"],
    };

    const checkout = new window.KhaltiCheckout(config);
    checkout.show({ amount: selectedBooking.totalPrice * 100 }); // Khalti takes paisa
  };

  const handleEsewaPayment = () => {
    if (!selectedBooking) return;
    setIsProcessing(true);
    initiateEsewaPayment(selectedBooking);
  };

  const renderEmptyState = (message) => (
    <div className="flex flex-col items-center justify-center py-12 text-gray-500">
      <AlertCircle className="w-12 h-12 mb-4 opacity-20" />
      <p className="text-lg font-medium">{message}</p>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-primary-400">
            Payment Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage your bookings, payments, and transaction records.
          </p>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-white/40 dark:bg-gray-900/40 backdrop-blur-xl border-white/20">
          <CardContent className="p-6 flex items-center space-x-4">
            <div className="p-3 bg-blue-500/10 text-blue-600 rounded-2xl">
              <Wallet className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Total Spent</p>
              <h4 className="text-2xl font-bold">${totalSpent.toFixed(2)}</h4>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-white/40 dark:bg-gray-900/40 backdrop-blur-xl border-white/20">
          <CardContent className="p-6 flex items-center space-x-4">
            <div className="p-3 bg-amber-500/10 text-amber-600 rounded-2xl">
              <CreditCard className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Pending Amount</p>
              <h4 className="text-2xl font-bold">${pendingAmount.toFixed(2)}</h4>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/40 dark:bg-gray-900/40 backdrop-blur-xl border-white/20">
          <CardContent className="p-6 flex items-center space-x-4">
            <div className="p-3 bg-green-500/10 text-green-600 rounded-2xl">
              <CheckCircle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Successful Transactions</p>
              <h4 className="text-2xl font-bold">{paidBookings.length}</h4>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <div className="bg-white/50 dark:bg-gray-900/50 p-1.5 rounded-2xl flex w-full md:w-fit backdrop-blur-md border border-white/20 shadow-lg">
        <button
          onClick={() => setActiveTab('pending')}
          className={`px-6 py-2.5 rounded-xl transition-all duration-300 flex items-center space-x-2 ${
            activeTab === 'pending' 
              ? 'bg-primary-600 text-white shadow-lg' 
              : 'text-gray-600 dark:text-gray-400 hover:bg-white/50'
          }`}
        >
          <AlertCircle className="w-4 h-4" />
          <span className="font-medium">Pending Payments</span>
          {unpaidBookings.length > 0 && (
            <span className="ml-2 px-2 py-0.5 bg-white/20 rounded-full text-xs">
              {unpaidBookings.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`px-6 py-2.5 rounded-xl transition-all duration-300 flex items-center space-x-2 ${
            activeTab === 'history' 
              ? 'bg-primary-600 text-white shadow-lg' 
              : 'text-gray-600 dark:text-gray-400 hover:bg-white/50'
          }`}
        >
          <History className="w-4 h-4" />
          <span className="font-medium">Recent History</span>
        </button>
      </div>

      {/* Content Area */}
      <div className="space-y-4">
        {activeTab === 'pending' ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {unpaidBookings.length > 0 ? (
              unpaidBookings.map((booking) => (
                <Card key={booking._id} className="group hover:shadow-2xl transition-all duration-500 border-white/30 backdrop-blur-md overflow-hidden relative">
                  <div className="absolute top-0 right-0 p-4">
                    <Badge variant="warning">Unpaid</Badge>
                  </div>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-4">
                      <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-primary-500">
                        <img src={booking.guideId.avatar || '/default-avatar.png'} alt={booking.guideId.name} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <div className="text-lg font-bold">{booking.guideId.name}</div>
                        <div className="text-sm font-normal text-gray-500">
                          {new Date(booking.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </div>
                      </div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-end justify-between">
                      <div className="space-y-1">
                        <div className="text-sm text-gray-500 lowercase first-letter:uppercase">
                          {booking.startTime} - {booking.endTime} ({booking.duration} hours)
                        </div>
                        <div className="text-3xl font-extrabold text-primary-600">
                           {booking.totalPrice} <span className="text-sm font-normal text-gray-400 uppercase">{booking.currency}</span>
                        </div>
                      </div>
                      <Button 
                        onClick={() => handlePayNow(booking)}
                        className="px-8 bg-gradient-to-r from-primary-600 to-primary-400 hover:scale-105 transition-transform"
                      >
                        Pay Now
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : renderEmptyState("No pending payments found.")}
          </div>
        ) : (
          <Card className="border-white/30 backdrop-blur-md">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-gray-800">
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Recipient/Sender</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Amount</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">ID</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {paidBookings.length > 0 ? (
                    paidBookings.map((booking) => (
                      <tr key={booking._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {new Date(booking.updatedAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="h-8 w-8 rounded-full overflow-hidden mr-3">
                              <img src={(user?._id === booking.travelerId._id ? booking.guideId.avatar : booking.travelerId.avatar) || '/default-avatar.png'} alt="user" className="h-full w-full object-cover" />
                            </div>
                            <div className="text-sm font-medium">{user?._id === booking.travelerId._id ? booking.guideId.name : booking.travelerId.name}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900 dark:text-white">
                          ${booking.totalPrice.toFixed(2)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <Badge variant={booking.paymentStatus === 'paid' ? 'success' : 'danger'}>
                            {booking.paymentStatus}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400 font-mono">
                          {booking.paymentId?.substring(0, 10) || 'N/A'}...
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                        No transaction history available.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>

      {/* Payment Choice Modal */}
      <PaymentChoiceModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        booking={selectedBooking}
        onKhalti={handleKhaltiPayment}
        onEsewa={handleEsewaPayment}
        isProcessing={isProcessing}
      />
    </div>
  );
}

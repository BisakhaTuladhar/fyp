'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '../../../../lib/api';
import useAuth from '../../../../hooks/useAuth';
import { useToast } from '../../../../context/ToastContext';
import { Loader } from '../../../../components/ui/Loader';
import { Card, CardContent } from '../../../../components/ui/Card';
import Button from '../../../../components/ui/Button';

import BookingTimeline from '../../../../components/bookings/BookingTimeline';
import BookingStatus from '../../../../components/bookings/BookingStatus';
import ReviewForm from '../../../../components/reviews/ReviewForm';
import { formatDate, formatCurrency } from '../../../../lib/utils';
import { MessageSquare, MapPin } from 'lucide-react';

export default function BookingDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const router = useRouter();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    const fetchBooking = async () => {
      try {
        const res = await api.get(`/bookings/${id}`);
        setBooking(res.data.data);
      } catch (err) {
        toast.error('Failed to load booking details');
        router.push('/bookings');
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchBooking();
  }, [id, router, toast]);

  if (loading || !booking) return <Loader fullscreen title="Loading Booking Data" />;

  const isGuide = user?._id === booking.guideId._id;
  const targetUser = isGuide ? booking.travelerId : booking.guideId;

  const handleStatusUpdate = async (newStatus) => {
    setActionLoading(true);
    try {
      // Map frontend status strings to specific backend semantic endpoints
      const statusEndpoints = {
        'confirmed': 'confirm',
        'cancelled': 'cancel',
        'in_progress': 'start',
        'completed': 'complete'
      };
      
      const endpoint = statusEndpoints[newStatus];
      if (!endpoint) throw new Error('Invalid status transition');

      const res = await api.patch(`/bookings/${id}/${endpoint}`);
      setBooking(res.data.data);
      toast.success(`Booking ${newStatus} successfully`);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to update status');
    } finally {
      setActionLoading(false);
    }
  };

  const handlePayment = async () => {
    setActionLoading(true);
    try {
      const res = await api.post(`/bookings/${id}/payment`, { successful: true });
      setBooking(res.data.data);
      toast.success('Payment completed successfully!');
    } catch (err) {
      toast.error('Payment failed. Please try again.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReviewSubmit = async (reviewData) => {
    setActionLoading(true);
    try {
      // POST /api/reviews integration mapping here
      toast.success('Review submitted successfully!');
    } catch (err) {
      toast.error('Failed to submit review');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      
      {/* Header Info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Booking with {targetUser?.name || 'User'}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Booking ID: {booking._id}</p>
        </div>
        <div className="flex items-center space-x-4">
          <BookingStatus status={booking.status} />
          <Button variant="outline" leftIcon={<MessageSquare className="w-4 h-4" />}>
            Message
          </Button>
        </div>
      </div>

      {/* Visual Timeline */}
      <Card>
        <CardContent className="p-8">
          <BookingTimeline currentStatus={booking.status} />
        </CardContent>
      </Card>

      {/* Booking Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card className="h-full">
          <CardContent className="p-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-700 pb-4 mb-4">Trip Details</h3>
            
            <dl className="space-y-4">
              <div className="flex justify-between">
                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Date</dt>
                <dd className="text-sm font-semibold text-gray-900 dark:text-white">{formatDate(booking.date)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Time</dt>
                <dd className="text-sm font-semibold text-gray-900 dark:text-white">{booking.startTime} - {booking.endTime}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Duration</dt>
                <dd className="text-sm font-semibold text-gray-900 dark:text-white">{booking.duration} Hours</dd>
              </div>
              {booking.specialRequirements && (
                <div className="pt-2 border-t border-gray-100 dark:border-gray-700 mt-2">
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Special Requirements</dt>
                  <dd className="text-sm text-gray-800 dark:text-gray-200 bg-gray-50 dark:bg-gray-700/50 p-3 rounded-md">{booking.specialRequirements}</dd>
                </div>
              )}
            </dl>
          </CardContent>
        </Card>

        <Card className="h-full">
          <CardContent className="p-6">
            <div className="flex justify-between items-center border-b border-gray-100 dark:border-gray-700 pb-4 mb-4">
               <h3 className="text-lg font-bold text-gray-900 dark:text-white">Payment Summary</h3>
               <span className={`text-xs font-bold uppercase px-2 py-1 rounded ${
                 booking.paymentStatus === 'paid' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
               }`}>
                 {booking.paymentStatus}
               </span>
            </div>
            
            <dl className="space-y-4">
              <div className="flex justify-between text-sm">
                <dt className="text-gray-500 dark:text-gray-400">Hourly Rate</dt>
                <dd className="font-medium text-gray-900 dark:text-white">{formatCurrency(booking.totalPrice / booking.duration)}</dd>
              </div>
              <div className="flex justify-between text-sm">
                <dt className="text-gray-500 dark:text-gray-400">Duration Multiplier</dt>
                <dd className="font-medium text-gray-900 dark:text-white">x{booking.duration}</dd>
              </div>
              <div className="flex justify-between text-lg font-bold border-t border-gray-100 dark:border-gray-700 pt-4 mt-2">
                <dt className="text-gray-900 dark:text-white">Total Charged</dt>
                <dd className="text-primary-700 dark:text-primary-400">{formatCurrency(booking.totalPrice, booking.currency)}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </div>

      {/* Action Centers */}
      {booking.status === 'pending' && (
        <Card className="border-warning-200 dark:border-warning-800 bg-warning-50/10 dark:bg-warning-900/10">
          <CardContent className="p-6 flex flex-col md:flex-row items-center justify-between">
            <div>
              <h4 className="font-bold text-gray-900 dark:text-white mb-1">Action Required</h4>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                {isGuide ? 'Please confirm or decline this booking request.' : 'Waiting for host approval.'}
              </p>
            </div>
            <div className="flex mt-4 md:mt-0 space-x-3">
              {isGuide ? (
                <>
                  <Button variant="danger" disabled={actionLoading} onClick={() => handleStatusUpdate('cancelled')}>Decline</Button>
                  <Button variant="primary" isLoading={actionLoading} onClick={() => handleStatusUpdate('confirmed')}>Confirm Booking</Button>
                </>
              ) : (
                <Button variant="danger" isLoading={actionLoading} onClick={() => handleStatusUpdate('cancelled')}>Cancel Request</Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {booking.status === 'confirmed' && booking.paymentStatus === 'unpaid' && !isGuide && (
        <Card className="border-primary-200 dark:border-primary-800 bg-primary-50/10 dark:bg-primary-900/10">
          <CardContent className="p-6 flex flex-col md:flex-row items-center justify-between font-outfit">
            <div>
              <h4 className="font-bold text-gray-900 dark:text-white mb-1 italic">Payment Required</h4>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                The guide has confirmed! Please complete your payment to finalize the booking.
              </p>
            </div>
            <div className="mt-4 md:mt-0">
               <Button 
                 variant="primary" 
                 isLoading={actionLoading} 
                 onClick={handlePayment}
                 className="bg-gradient-to-r from-primary-600 to-indigo-600"
               >
                 Pay {formatCurrency(booking.totalPrice, booking.currency)}
               </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {booking.status === 'completed' && !isGuide && (
         <ReviewForm 
            onSubmit={handleReviewSubmit} 
            loading={actionLoading} 
         />
      )}
    </div>
  );
}

import Link from 'next/link';
import { Card, CardContent } from '../ui/Card';
import Button from '../ui/Button';
import BookingStatus from './BookingStatus';
import { formatDate, formatCurrency } from '../../lib/utils';
import { MapPin, Clock, Calendar, MessageSquare } from 'lucide-react';
import api from '../../lib/api';
import { useRouter } from 'next/navigation';
import { useToast } from '../../context/ToastContext';
import { useState } from 'react';

export default function BookingCard({ booking, isGuideView = false }) {
  const router = useRouter();
  const toast = useToast();
  const [messagingLoading, setMessagingLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  if (!booking) return null;

  const targetUser = isGuideView ? booking.travelerId : booking.guideId;
  const targetId = targetUser?._id || targetUser;
  const targetName = targetUser?.name || 'Unknown User';

  const handleStartChat = async (e) => {
    e.preventDefault();
    setMessagingLoading(true);
    try {
      const res = await api.post('/messages/conversations', { recipientId: targetId });
      router.push(`/messages`); // Simple redirect for now, could pass ID as query to auto-select
    } catch (err) {
      toast.error('Failed to initiate chat');
    } finally {
      setMessagingLoading(false);
    }
  };

  const handleStatusUpdate = async (e, type) => {
    e.preventDefault();
    e.stopPropagation();
    setActionLoading(true);
    try {
      const endpoint = type === 'confirm' ? 'confirm' : 'cancel';
      await api.patch(`/bookings/${booking._id}/${endpoint}`);
      toast.success(`Booking ${type === 'confirm' ? 'confirmed' : 'declined'} successfully`);
      router.refresh();
    } catch (err) {
      toast.error(err.response?.data?.message || `Failed to ${type} booking`);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <Card className="hover:border-primary-300 dark:hover:border-primary-700 transition-colors overflow-hidden">
      <Link href={`/bookings/${booking._id}`}>
        <CardContent className="p-0">
          <div className="flex flex-col md:flex-row">
            <div className="p-6 flex-1">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">
                    Tour {isGuideView ? 'for' : 'with'} {targetName}
                  </h3>
                  <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                    <MapPin className="w-4 h-4 mr-1 text-primary-500" />
                    {booking.guideProfileId?.location?.city || 'Virtual / Unknown'}, {booking.guideProfileId?.location?.country || ''}
                  </div>
                </div>
                <BookingStatus status={booking.status} />
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="flex items-center text-sm text-gray-700 dark:text-gray-300">
                  <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                  {formatDate(booking.date)}
                </div>
                <div className="flex items-center text-sm text-gray-700 dark:text-gray-300">
                  <Clock className="w-4 h-4 mr-2 text-gray-400" />
                  {booking.startTime} - {booking.endTime} ({booking.duration} hrs)
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 dark:border-gray-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="text-lg font-bold text-gray-900 dark:text-white">
                  {formatCurrency(booking.totalPrice, booking.currency || 'USD')}
                </div>
                <div className="flex items-center space-x-2">
                  {isGuideView && booking.status === 'pending' ? (
                    <>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10"
                        onClick={(e) => handleStatusUpdate(e, 'cancel')}
                        disabled={actionLoading}
                      >
                        Decline
                      </Button>
                      <Button 
                        variant="primary" 
                        size="sm" 
                        className="font-bold"
                        onClick={(e) => handleStatusUpdate(e, 'confirm')}
                        isLoading={actionLoading}
                      >
                        Confirm
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/10"
                        onClick={handleStartChat}
                        isLoading={messagingLoading}
                        disabled={actionLoading}
                      >
                        <MessageSquare className="w-4 h-4 mr-2" />
                        Message
                      </Button>
                      <Button variant="outline" size="sm">View Details</Button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Link>
    </Card>
  );
}

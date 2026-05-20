'use client';
import { useState } from 'react';
import { formatDate, formatCurrency } from '../../lib/utils';
import { MapPin, Calendar, Clock, Video, Users, Tag as TagIcon, Share2, CheckCircle } from 'lucide-react';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import LikeButton from './LikeButton';
import useAuth from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';
import api from '../../lib/api';

export default function EventDetail({ event, onUpdateEvent }) {
  const { user } = useAuth();
  const toast = useToast();
  const [registering, setRegistering] = useState(false);

  if (!event) return null;

  const isVirtual = event.location?.type === 'virtual';
  const isOrganizer = user?._id === event.organizer?._id;
  const isRegistered = event.attendees?.some(a => a._id === user?._id || a === user?._id);
  const spotsRemaining = Math.max(0, event.capacity - (event.attendees?.length || 0));
  const isFull = spotsRemaining === 0;
  
  // Basic URL for sharing
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  const handleRegister = async () => {
    if (!user) {
      toast.error('Please sign in to register for events.');
      return;
    }

    setRegistering(true);
    try {
      const endpoint = isRegistered 
        ? `/events/${event._id}/unregister`
        : `/events/${event._id}/register`;
        
      const res = await api.post(endpoint);
      toast.success(isRegistered ? 'Registration cancelled' : 'Successfully registered!');
      
      if (onUpdateEvent) onUpdateEvent(res.data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    } finally {
      setRegistering(false);
    }
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: event.title,
          text: `Check out ${event.title} on TreTies!`,
          url: shareUrl,
        });
      } else {
        await navigator.clipboard.writeText(shareUrl);
        toast.success('Link copied to clipboard!');
      }
    } catch (e) {
      // Intentional catch for share cancellation
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-subtle dark:shadow-none border border-gray-100 dark:border-gray-700 overflow-hidden transition-colors">
      {/* Banner */}
      <div className="relative h-64 md:h-96 bg-gray-900 w-full overflow-hidden">
        {event.media?.length > 0 ? (
          <img 
            src={event.media[0].url} 
            alt="Event banner" 
            className="w-full h-full object-cover opacity-80"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-tr from-indigo-900 to-primary-900 opacity-80"></div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900 to-transparent"></div>
        
        <div className="absolute top-4 left-4 flex gap-2">
          <Badge className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white capitalize font-bold shadow-md">
            {event.type.replace('_', ' ')}
          </Badge>
          {event.price === 0 && (
            <Badge className="bg-green-500 text-white border-transparent font-bold shadow-md">Free</Badge>
          )}
        </div>
      </div>

      <div className="px-6 py-8 md:p-10 -mt-16 relative z-10">
        <div className="bg-white dark:bg-gray-800 p-6 md:p-8 rounded-2xl shadow-floating border border-gray-100 dark:border-gray-700 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6 transition-colors">
          <div className="flex-1">
            <div className="text-primary-600 font-bold uppercase tracking-wider text-sm mb-2 flex items-center">
              <Calendar className="w-4 h-4 mr-2" />
              {formatDate(event.date)}
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white leading-tight mb-4">
              {event.title}
            </h1>
            <div className="flex items-center text-sm font-medium text-gray-600 dark:text-gray-400 space-x-6">
              <div className="flex items-center">
                <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center font-bold text-indigo-700 dark:text-indigo-300 mr-2">
                  {event.organizer?.name?.charAt(0) || 'U'}
                </div>
                Hosted by <span className="text-gray-900 dark:text-white font-bold ml-1">{event.organizer?.name}</span>
              </div>
            </div>
          </div>

          {/* Action Center - Ticket Box */}
          <div className="w-full md:w-72 bg-gray-50 dark:bg-gray-700/50 p-6 rounded-xl border border-gray-200 dark:border-gray-600 flex flex-col items-center flex-shrink-0 text-center transition-colors">
            {event.price > 0 ? (
              <div className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-orange-500 mb-4">
                {formatCurrency(event.price)}
              </div>
            ) : (
              <div className="text-3xl font-bold text-green-500 mb-4">Free</div>
            )}
            
            {isOrganizer ? (
              <Button fullWidth variant="outline">Manage Event</Button>
            ) : isRegistered ? (
               <div className="w-full">
                 <div className="flex items-center justify-center text-green-600 font-bold mb-3">
                   <CheckCircle className="w-5 h-5 mr-2" /> You're registered!
                 </div>
                 <Button fullWidth variant="danger" isLoading={registering} onClick={handleRegister}>Cancel Registration</Button>
               </div>
            ) : (
              <Button 
                fullWidth 
                size="lg" 
                onClick={handleRegister} 
                disabled={isFull || registering}
                isLoading={registering}
              >
                {isFull ? 'Sold Out' : 'Register Now'}
              </Button>
            )}

            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mt-4">
              {spotsRemaining} spots remaining of {event.capacity}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          <div className="md:col-span-2 space-y-8">
            <section>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center">
                 About this event
              </h2>
              <div className="prose prose-primary max-w-none text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                {event.description}
              </div>
            </section>
            
            <section>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center">
                 <TagIcon className="w-5 h-5 mr-2 text-gray-400" /> Topic Tags
              </h2>
              <div className="flex flex-wrap gap-2">
                {event.tags?.map(tag => (
                  <Badge key={tag} variant="secondary" className="capitalize text-sm font-normal">#{tag}</Badge>
                ))}
              </div>
            </section>
          </div>

          <div className="md:col-span-1 space-y-6">
            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-6 border border-gray-100 dark:border-gray-700 transition-colors">
              <h3 className="font-bold text-gray-900 dark:text-white mb-4 uppercase tracking-wider text-xs">When & Where</h3>
              
              <ul className="space-y-4">
                <li className="flex items-start">
                  <Clock className="w-5 h-5 text-primary-500 mr-3 mt-0.5" />
                  <div>
                    <span className="block font-medium text-gray-900 dark:text-white">{formatDate(event.date)}</span>
                    <span className="block text-sm text-gray-500 dark:text-gray-400">{event.startTime} - {event.endTime}</span>
                  </div>
                </li>
                <li className="flex items-start">
                  {isVirtual ? (
                    <Video className="w-5 h-5 text-indigo-500 mr-3 mt-0.5" />
                  ) : (
                    <MapPin className="w-5 h-5 text-orange-500 mr-3 mt-0.5" />
                  )}
                  <div>
                    <span className="block font-medium text-gray-900 dark:text-white">{isVirtual ? 'Virtual Event' : event.location?.city}</span>
                    <span className="block text-sm text-gray-500 dark:text-gray-400">
                      {isVirtual ? 'Link provided upon registration' : event.location?.address}
                    </span>
                  </div>
                </li>
              </ul>
            </div>

            <div className="flex items-center justify-between px-2">
              <LikeButton targetId={event._id} targetType="event" initialLikes={event.likesCount} initialHasLiked={event.hasLiked} />
              <button 
                onClick={handleShare}
                className="flex items-center text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
              >
                <Share2 className="w-4 h-4 mr-2" /> Share Event
              </button>
            </div>
            
          </div>
        </div>
      </div>
    </div>
  );
}

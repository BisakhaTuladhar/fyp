import Link from 'next/link';
import { Card, CardContent } from '../ui/Card';
import Badge from '../ui/Badge';
import { Calendar, MapPin, Users, Video } from 'lucide-react';
import { formatDate, formatCurrency } from '../../lib/utils'; // Make sure utils export these

export default function EventCard({ event }) {
  if (!event) return null;

  const spotsRemaining = Math.max(0, event.capacity - (event.attendees?.length || 0));
  const isVirtual = event.location?.type === 'virtual';

  return (
    <Card className="hover:shadow-md transition-shadow h-full flex flex-col cursor-pointer border-gray-200">
      <Link href={`/events/${event._id}`} className="flex flex-col h-full">
        <div className="relative h-48 bg-gray-200 w-full overflow-hidden">
          {event.media?.length > 0 ? (
            <img 
              src={event.media[0].url} 
              alt={event.media[0].caption || event.title} 
              className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
            />
          ) : (
             <div className="w-full h-full bg-gradient-to-tr from-indigo-100 dark:from-indigo-900 to-primary-100 dark:to-primary-900 flex items-center justify-center">
              <Calendar className="w-16 h-16 text-indigo-300" />
            </div>
          )}
          
          <div className="absolute top-3 left-3 flex gap-2">
            <Badge variant="primary" className="shadow-sm capitalize">
              {event.type.replace('_', ' ')}
            </Badge>
            {event.price === 0 ? (
              <Badge variant="success" className="shadow-sm bg-green-500 text-white border-none">
                Free
              </Badge>
            ) : (
              <Badge variant="secondary" className="shadow-sm bg-white/90 backdrop-blur text-gray-900 border-none font-bold">
                {formatCurrency(event.price)}
              </Badge>
            )}
          </div>
        </div>

        <CardContent className="p-5 flex-1 flex flex-col">
          <div className="text-sm font-semibold text-primary-600 dark:text-primary-400 mb-2 uppercase tracking-wide">
            {formatDate(event.date)} at {event.startTime}
          </div>
          
          <h3 className="text-xl font-bold text-gray-900 dark:text-white leading-tight mb-2 line-clamp-2">
            {event.title}
          </h3>

          <div className="space-y-2 mt-auto pt-4">
            <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
              {isVirtual ? (
                <>
                  <Video className="w-4 h-4 mr-2 text-indigo-500" />
                  <span>Virtual Event</span>
                </>
              ) : (
                <>
                  <MapPin className="w-4 h-4 mr-2 text-orange-500" />
                  <span className="truncate">{event.location?.city}, {event.location?.country}</span>
                </>
              )}
            </div>
            
            <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
              <Users className="w-4 h-4 mr-2 text-blue-500" />
              <div className="flex-1 flex items-center justify-between">
                <span>{spotsRemaining} spots left</span>
                <span className="text-xs text-gray-400 dark:text-gray-500">({event.capacity} total)</span>
              </div>
            </div>
            
            {/* Embedded progress bar for quick visual capacity */}
            {event.capacity > 0 && (
              <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-1.5 mt-2">
                <div 
                  className={`h-1.5 rounded-full ${spotsRemaining === 0 ? 'bg-red-500' : 'bg-primary-500'}`} 
                  style={{ width: `${Math.min(100, ((event.attendees?.length || 0) / event.capacity) * 100)}%` }}
                ></div>
              </div>
            )}
          </div>
        </CardContent>
      </Link>
    </Card>
  );
}

'use client';
import { ShieldAlert, MapPin, Clock, Phone, CheckCircle } from 'lucide-react';
import { formatDate } from '../../lib/utils';
import Button from '../ui/Button';

export default function AlertCard({ alert, onAcknowledge, onResolve }) {
  const { user = {}, location, createdAt, status } = alert;
  
  const isResolved = status === 'resolved';

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-2xl border ${isResolved ? 'border-gray-200 dark:border-gray-700' : 'border-red-500 shadow-md ring-1 ring-red-500/20'} overflow-hidden relative transition-colors`}>
      
      {/* Background Pulse if active */}
      {!isResolved && (
        <div className="absolute inset-0 bg-red-50 dark:bg-red-900/20 opacity-50 pointer-events-none animate-pulse"></div>
      )}

      <div className="p-5 flex flex-col sm:flex-row justify-between relative z-10">
        <div className="flex items-start">
          <div className={`mt-1 p-2 rounded-full ${isResolved ? 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400' : 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'} mr-4 shrink-0`}>
            {isResolved ? <CheckCircle className="w-6 h-6" /> : <ShieldAlert className="w-6 h-6" />}
          </div>
          
          <div>
            <div className="flex items-center space-x-2 mb-1">
               <h4 className="text-lg font-bold text-gray-900 dark:text-white">{user.name || 'Unknown User'}</h4>
               <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${isResolved ? 'bg-gray-100 text-gray-600' : 'bg-red-600 text-white animate-pulse'}`}>
                 {status}
               </span>
            </div>
            
            <div className="space-y-1 font-medium text-sm text-gray-600 dark:text-gray-400">
              <div className="flex items-center">
                 <Clock className="w-4 h-4 mr-2 text-gray-400 shrink-0" />
                 {formatDate(createdAt)} - {new Date(createdAt).toLocaleTimeString()}
              </div>
              <div className="flex items-center">
                 <Phone className="w-4 h-4 mr-2 text-gray-400 shrink-0" />
                 {user.phone || '+X-XXX-XXX-XXXX'}
              </div>
              <div className="flex items-center text-red-700 font-bold bg-white/50 py-0.5 px-0 rounded">
                 <MapPin className="w-4 h-4 mr-2 text-red-500 shrink-0" />
                 {location?.coordinates 
                    ? `Lat: ${location.coordinates[1].toFixed(4)}, Lng: ${location.coordinates[0].toFixed(4)}`
                    : 'Location Unknown / Acquiring...'}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 sm:mt-0 sm:ml-6 flex flex-col justify-center space-y-2 shrink-0">
          {!isResolved && (
             <>
               <Button 
                 className="w-full bg-red-600 hover:bg-red-700 border-none font-bold" 
                 onClick={() => onAcknowledge(alert._id)}
                 disabled={status === 'acknowledged'}
               >
                 {status === 'acknowledged' ? 'Acknowledged' : 'Acknowledge'}
               </Button>
               <Button 
                 variant="outline" 
                 className="w-full border-red-200 text-red-700 hover:bg-red-50 font-bold"
                 onClick={() => onResolve(alert._id)}
               >
                 Mark Resolved
               </Button>
             </>
          )}
          {isResolved && (
             <button className="w-full py-2 px-4 bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-600 rounded-lg text-sm font-bold shadow-sm" disabled>
               Archive History
             </button>
          )}
        </div>
      </div>
      
      {/* Mocking a tiny static map preview if location exists */}
      {location?.coordinates && !isResolved && (
        <div className="h-16 w-full bg-gray-200 dark:bg-gray-700 relative opacity-80 border-t border-red-100 dark:border-red-900 flex items-center justify-center">
           <span className="text-xs font-bold text-gray-500 dark:text-gray-400">[ Map Integration Placeholder ]</span>
           <div className="absolute inset-0 bg-[url('https://maps.googleapis.com/maps/api/staticmap?center=40.714%2c-73.998&zoom=12&size=400x400')] bg-cover bg-center mix-blend-multiply opacity-20"></div>
        </div>
      )}
    </div>
  );
}

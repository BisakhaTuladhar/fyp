'use client';
import { useState, useEffect } from 'react';
import { ShieldAlert, MapPin, XCircle, PhoneCall } from 'lucide-react';
import useAuth from '../../../../hooks/useAuth';
import api from '../../../../lib/api';

/**
 * SOS Page - Minimal, ultra-fast loading page
 * Designed to bypass complex navigation/layout for instantaneous emergency access
 */
export default function SOSPage() {
  const { user } = useAuth();
  
  const [triggered, setTriggered] = useState(false);
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [alertId, setAlertId] = useState(null);

  useEffect(() => {
    // Attempt to grab location immediately upon load preemptively
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        pos => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        err => console.warn('SOS Geolocation failed', err), // Fail silently on initial, panic mode
        { enableHighAccuracy: true, timeout: 5000 }
      );
    }
  }, []);

  const handleTriggerSOS = async () => {
    setLoading(true);
    let coords = location;
    
    // Attempt fallback fetch if initial failed
    if (!coords && 'geolocation' in navigator) {
      try {
        const pos = await new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 3000 });
        });
        coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setLocation(coords);
      } catch (err) {
         // Even if we fail, proceed with SOS creation (missing location is better than missing dispatch)
      }
    }

    try {
      const payload = {
         lat: coords?.lat,
         lng: coords?.lng,
         location: coords ? { type: 'Point', coordinates: [coords.lng, coords.lat] } : null,
         // We might pull implicit context like recent active booking on backend
      };
      
      const res = await api.post('/safety/sos', payload);
      setAlertId(res.data.data._id);
      setTriggered(true);
      setError(null);
      
      // Native vibe/haptics supported on some mobile browsers
      if ('vibrate' in navigator) {
        navigator.vibrate([200, 100, 200, 100, 500]);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to dispatch SOS to server. Please try again or Call 911.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelSOS = async () => {
    if (!alertId) return;
    try {
      await api.patch(`/safety/sos/${alertId}/resolve`, { resolutionNote: 'False alarm triggered by user directly' });
      setTriggered(false);
      setAlertId(null);
    } catch (err) {
      // Keep state true if cancellation failed
      alert('Failed to cancel alert. Contacts may still be notified.');
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex flex-col items-center justify-center p-4 bg-gray-900 border-none relative overflow-hidden -mx-4 sm:-mx-8 lg:-mx-8 -mt-6">
      
      {/* Intense pulsing background if triggered */}
      {triggered && (
        <>
          <div className="absolute inset-0 bg-red-900/40 animate-pulse z-0 mix-blend-multiply"></div>
          <div className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-red-600/50 to-transparent z-0"></div>
        </>
      )}

      <div className="relative z-10 w-full max-w-lg text-center space-y-8">
        
        {!triggered ? (
           <>
             <div className="space-y-4">
               <ShieldAlert className="w-16 h-16 mx-auto text-red-500 mb-2" />
               <h1 className="text-4xl font-black text-white">EMERGENCY</h1>
               <p className="text-gray-300 font-medium text-lg px-4">
                 Tap the button below to instantly alert authorities and your emergency contacts with your live location.
               </p>
             </div>

             <div className="py-10 flex justify-center">
                <button 
                  onClick={handleTriggerSOS}
                  disabled={loading}
                  className={`
                    w-64 h-64 rounded-full bg-red-600 text-white font-black text-4xl uppercase tracking-widest shadow-2xl transition-all
                    ${loading ? 'opacity-80 scale-95' : 'hover:scale-105 hover:bg-red-500 active:scale-95 shadow-[0_0_100px_rgba(220,38,38,0.6)]'}
                    border-8 border-red-800 disabled:cursor-not-allowed flex items-center justify-center flex-col
                  `}
                >
                  {loading ? (
                    <span className="animate-pulse">Sending</span>
                  ) : (
                    <>
                      SOS
                      <span className="text-sm font-medium mt-2 tracking-normal opacity-80 decoration-none normal-case">Hold to trigger</span>
                    </>
                  )}
                </button>
             </div>

             {error && (
               <div className="bg-red-500/20 border border-red-500 text-red-100 p-4 rounded-xl text-sm font-bold animate-pulse">
                 {error}
               </div>
             )}

             <div className="text-gray-500 text-sm flex items-center justify-center">
               <MapPin className="w-4 h-4 mr-1" />
               {location ? 'Location acquired' : 'Acquiring location...'}
             </div>
           </>
        ) : (
           <>
             <div className="space-y-6">
               <div className="w-24 h-24 bg-red-600 rounded-full flex items-center justify-center mx-auto mb-4 ring-8 ring-red-600/30 animate-pulse">
                 <ShieldAlert className="w-12 h-12 text-white" />
               </div>
               
               <h1 className="text-3xl font-black text-white px-2">
                 ALERT SENT
               </h1>
               
               <div className="bg-black/40 backdrop-blur-md rounded-2xl p-6 border border-red-900/50 space-y-4">
                 <p className="text-red-300 font-medium text-lg">
                   Help is on the way. Your emergency contacts have been notified with your current location.
                 </p>
                 
                 <div className="bg-gray-800 rounded-lg p-4 flex items-center justify-between text-left">
                   <div>
                     <p className="text-gray-400 text-sm font-medium uppercase">Nearby Safe Point</p>
                     <p className="text-white font-bold text-lg">Central Police Station</p>
                     <p className="text-gray-400">0.4 miles away</p>
                   </div>
                 </div>
               </div>
             </div>

             <div className="space-y-4 pt-8">
               <a 
                 href="tel:100" 
                 className="block w-full bg-white text-red-600 hover:bg-gray-100 font-black text-lg py-4 rounded-xl shadow-lg transition-colors flex items-center justify-center"
               >
                 <PhoneCall className="w-6 h-6 mr-2" /> Call Emergency Services (100)
               </a>
               
               <button 
                 onClick={handleCancelSOS}
                 className="w-full text-gray-400 hover:text-white font-bold py-3 text-sm flex items-center justify-center transition-colors"
               >
                 <XCircle className="w-4 h-4 mr-1" /> False Alarm - Cancel Alert
               </button>
             </div>
           </>
        )}

      </div>
    </div>
  );
}

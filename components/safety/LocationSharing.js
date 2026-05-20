'use client';
import { useState, useEffect } from 'react';
import { MapPin, ToggleLeft, ToggleRight, RadioReceiver } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export default function LocationSharing() {
  const [isSharing, setIsSharing] = useState(false);
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const handleToggle = () => {
    if (!isSharing) {
      setLoading(true);
      // Simulate geolocation auth and initial broadcast
      if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            // Success
            setIsSharing(true);
            setLoading(false);
            toast.success("Location sharing activated. Your active bookings and emergency contacts can now view your status.");
          },
          (err) => {
            setLoading(false);
            toast.error("Location access denied. Please enable browser permissions.");
          }
        );
      } else {
        setLoading(false);
        toast.error("Geolocation is not supported by your browser");
      }
    } else {
      setIsSharing(false);
      toast.info("Location sharing disabled.");
    }
  };

  return (
    <div className={`rounded-xl border p-5 transition-colors ${isSharing ? 'bg-indigo-50 border-indigo-200' : 'bg-white border-gray-100 shadow-subtle'}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-gray-900 flex items-center">
          <MapPin className={`w-5 h-5 mr-2 ${isSharing ? 'text-indigo-600' : 'text-gray-400'}`} />
          Live Location Sharing
        </h3>
        
        <button 
          onClick={handleToggle}
          disabled={loading}
          className={`focus:outline-none transition-colors ${loading ? 'opacity-50' : ''}`}
        >
          {isSharing ? (
             <ToggleRight className="w-10 h-10 text-indigo-600" />
          ) : (
             <ToggleLeft className="w-10 h-10 text-gray-300 hover:text-gray-400" />
          )}
        </button>
      </div>
      
      <p className="text-sm text-gray-600 mb-4">
         Allow your emergency contacts and verified guides to track your real-time location during active bookings for added security.
      </p>

      {isSharing && (
        <div className="bg-white rounded-lg p-3 text-sm border border-indigo-100 flex items-center shadow-sm">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse mr-3" />
          <span className="font-medium text-indigo-900">Actively broadcasting location securely...</span>
          <RadioReceiver className="w-4 h-4 ml-auto text-indigo-400 animate-pulse" />
        </div>
      )}
    </div>
  );
}

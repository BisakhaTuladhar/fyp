'use client';
import { useEffect, useState } from 'react';
import { ShieldCheck, Download } from 'lucide-react';
import useAuth from '../../../hooks/useAuth';
import { Loader } from '../../../components/ui/Loader';
import EmergencyContactList from '../../../components/safety/EmergencyContactList';
import TravelAdvisory from '../../../components/safety/TravelAdvisory';
import SOSButton from '../../../components/safety/SOSButton';
import LocationSharing from '../../../components/safety/LocationSharing';
import api from '../../../lib/api';
import { useToast } from '../../../context/ToastContext';

export default function SafetyCenterPage() {
  const { user } = useAuth();
  const toast = useToast();
  
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchContacts = async () => {
      try {
        const res = await api.get('/safety/emergency-contacts');
        setContacts(res.data.data);
      } catch (err) {
        toast.error('Failed to load emergency contacts');
      } finally {
        setLoading(false);
      }
    };
    
    if (user) fetchContacts();
  }, [user, toast]);

  if (!user || loading) return <Loader fullscreen title="Loading Safety Center..." />;

  return (
    <div className="max-w-6xl mx-auto pb-12 pt-4">
      
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white flex items-center">
            <ShieldCheck className="w-8 h-8 mr-3 text-green-600" /> 
            TreTies Safety Center
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2 text-lg">Your security is our top priority. Manage emergencies and travel confidently.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Quick Actions & Contacts */}
        <div className="lg:col-span-2 space-y-8">
          
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-subtle dark:shadow-none border border-gray-100 dark:border-gray-700 transition-colors">
            <EmergencyContactList initialContacts={contacts} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <LocationSharing />
            <div className="rounded-xl border p-5 bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700 shadow-subtle dark:shadow-none flex flex-col justify-between hover:border-gray-300 dark:hover:border-gray-500 transition-colors cursor-pointer">
               <div>
                  <h3 className="font-bold text-gray-900 dark:text-white flex items-center mb-2">
                    <Download className="w-5 h-5 mr-2 text-gray-500 dark:text-gray-400" />
                    Offline Safety Guide
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Download essential offline maps and survival tips for remote areas.</p>
               </div>
               <button className="mt-4 text-sm font-bold text-primary-600 dark:text-primary-400 hover:text-primary-800 dark:hover:text-primary-300 text-left">
                  Download PDF (2.4MB)
               </button>
            </div>
          </div>
          
        </div>

        {/* Right Column: Active Alert Systems */}
        <div className="lg:col-span-1 space-y-8">
          <SOSButton />
          <TravelAdvisory />
        </div>
        
      </div>
    </div>
  );
}

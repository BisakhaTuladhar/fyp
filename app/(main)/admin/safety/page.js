'use client';
import { useState, useEffect } from 'react';
import AlertCard from '../../../../components/admin/AlertCard';
import { useToast } from '../../../../context/ToastContext';
import DataTable from '../../../../components/admin/DataTable';
import Badge from '../../../../components/ui/Badge';
import { formatDate } from '../../../../lib/utils';

export default function AdminSafetyPage() {
  const [alerts, setAlerts] = useState([]);
  const toast = useToast();

  useEffect(() => {
    // Mock Active Alerts Queue
    setTimeout(() => {
      setAlerts([
        {
          _id: 'sos_149', user: { name: 'Jane Doe', phone: '+977 9845551294' },
          location: { type: 'Point', coordinates: [-73.998, 40.714] },
          createdAt: new Date().toISOString(), status: 'active', resolutionNote: ''
        },
        {
          _id: 'sos_150', user: { name: 'Miguel Rossi', phone: '+977 9801555492' },
          location: { type: 'Point', coordinates: [12.496, 41.902] },
          createdAt: new Date(Date.now() - 3600000).toISOString(), status: 'acknowledged', resolutionNote: ''
        },
        {
          _id: 'sos_148', user: { name: 'Sammy Field', phone: '+977 985551991' },
          location: { type: 'Point', coordinates: [-122.419, 37.774] },
          createdAt: new Date(Date.now() - 86400000 * 2).toISOString(), status: 'resolved', resolutionNote: 'False alarm. Phone locked.'
        }
      ]);
    }, 400);
  }, []);

  const handleAcknowledge = (id) => {
    setAlerts(prev => prev.map(a => a._id === id ? { ...a, status: 'acknowledged' } : a));
    toast.success('Alert marked as acknowledged.');
  };

  const handleResolve = (id) => {
    const reason = prompt("Enter resolution context (Mandatory for compliance records):");
    if (!reason) return;
    setAlerts(prev => prev.map(a => a._id === id ? { ...a, status: 'resolved', resolutionNote: reason } : a));
    toast.success('SOS Alert archived natively securely.');
  };

  const activeAlerts = alerts.filter(a => a.status !== 'resolved');
  const pastAlerts = alerts.filter(a => a.status === 'resolved');

  const historyColumns = [
    { key: '_id', label: 'Alert ID', sortable: true },
    { key: 'user', label: 'User', sortable: true },
    { key: 'createdAt', label: 'Timestamp', sortable: true },
    { key: 'resolutionNote', label: 'Resolution Context', sortable: false },
  ];

  const renderHistoryRow = (al, idx) => (
    <tr key={al._id || idx} className="hover:bg-gray-50/50">
      <td className="px-6 py-4 whitespace-nowrap text-xs font-bold text-gray-900 dark:text-white">{al._id.toUpperCase()}</td>
      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{al.user.name}</td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatDate(al.createdAt)}</td>
      <td className="px-6 py-4 text-sm text-gray-600 line-clamp-2 max-w-sm">{al.resolutionNote || 'Resolved Systematically'}</td>
    </tr>
  );

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Safety & Emergency Systems</h1>
        <p className="text-gray-500 mt-1 dark:text-gray-400">Monitor live SOS broadcasts and coordinate emergency dispatches implicitly.</p>
      </div>

      <div className="relative p-6 rounded-2xl border-2 border-red-500 bg-red-50/50 shadow-lg">
        <div className="flex items-center justify-between mb-6">
           <h2 className="text-xl font-black text-red-800 flex items-center">
             <span className="w-3 h-3 rounded-full bg-red-600 animate-pulse mr-3"></span>
             Active SOS Console
           </h2>
           <span className="bg-red-600 text-white font-bold px-3 py-1 rounded-full text-sm">
             {activeAlerts.length} Active
           </span>
        </div>

        {activeAlerts.length === 0 ? (
           <div className="text-center py-10">
             <p className="text-green-700 font-bold text-lg">Clear. No active emergencies currently.</p>
           </div>
        ) : (
           <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
             {activeAlerts.map(alert => (
               <AlertCard 
                 key={alert._id} 
                 alert={alert} 
                 onAcknowledge={handleAcknowledge} 
                 onResolve={handleResolve} 
               />
             ))}
           </div>
        )}
      </div>

      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-4 dark:text-white">Incident History</h2>
        <DataTable 
          data={pastAlerts}
          columns={historyColumns}
          renderRow={renderHistoryRow}
          searchPlaceholder="Search past incidents..."
        />
      </div>
    </div>
  );
}

'use client';
import { useEffect } from 'react';
import { Users, BookOpen, DollarSign, ShieldAlert, AlertTriangle } from 'lucide-react';
import StatsCard from '../../../components/admin/StatsCard';
import AnalyticsChart from '../../../components/admin/AnalyticsChart';
import useAdmin from '../../../hooks/useAdmin';
import Link from 'next/link';

export default function AdminOverviewPage() {
  const { data: stats, loading, fetchDashboardStats } = useAdmin();

  useEffect(() => {
    fetchDashboardStats();
  }, [fetchDashboardStats]);

  const activeAlerts = stats?.activeAlertsCount || 0;

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Platform Overview</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Real-time metrics and system health indicators.</p>
      </div>

      {activeAlerts > 0 && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 flex items-center justify-between shadow-sm animate-pulse-slow">
          <div className="flex items-center text-red-800 dark:text-red-300 font-bold">
            <AlertTriangle className="w-6 h-6 mr-3 text-red-600" />
            <div>
              <span className="block text-lg">Active SOS Alerts ({activeAlerts})</span>
              <span className="text-sm font-medium text-red-600 dark:text-red-400">Immediate attention required. Users may be in danger.</span>
            </div>
          </div>
          <Link href="/admin/safety" className="px-4 py-2 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition">
            View Alerts
          </Link>
        </div>
      )}

      {/* Top Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard 
          title="Total Users" value={stats?.totalUsers || '...'} 
          icon={Users} trend="up" trendValue="+12%" 
          colorClass="text-blue-600" bgClass="bg-blue-50"
        />
        <StatsCard 
          title="Active Bookings" value={stats?.activeBookings || '...'} 
          icon={BookOpen} trend="up" trendValue="+8%" 
          colorClass="text-green-600" bgClass="bg-green-50"
        />
        <StatsCard 
          title="Revenue (Month)" value={stats?.revenue || '...'} 
          icon={DollarSign} trend="up" trendValue="+24%" 
          colorClass="text-indigo-600" bgClass="bg-indigo-50"
        />
        <StatsCard 
          title="Pending Guides" value={stats?.pendingGuides || '...'} 
          icon={ShieldAlert} trend="down" trendValue="-2%" 
          colorClass="text-orange-600" bgClass="bg-orange-50"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AnalyticsChart 
           type="line"
           title="Bookings Trend (Last 7 Days)"
           data={stats?.bookingsTrend || []}
           colors={['#10b981']}
        />
        <AnalyticsChart 
           type="bar"
           title="User Registrations (Last 4 Weeks)"
           data={stats?.registrations || []}
           colors={['#6366f1']}
        />
      </div>
      
      {/* Recent Activity Feed Mock */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-subtle dark:shadow-none border border-gray-100 dark:border-gray-700 p-6 transition-colors">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Recent Activity Monitor</h3>
        <div className="space-y-4">
           {[
             { id: 1, text: 'New guide registration pending review: "Sarah Jenkins"', time: '10 mins ago', type: 'guide' },
             { id: 2, text: 'Booking #1294 completed successfully.', time: '45 mins ago', type: 'booking' },
             { id: 3, text: 'Content flagged by multiple users (ID: #8821).', time: '2 hours ago', type: 'content' }
           ].map(act => (
             <div key={act.id} className="flex items-center text-sm border-b border-gray-50 dark:border-gray-700 pb-4 last:border-0 last:pb-0">
               <span className={`w-2 h-2 rounded-full mr-3 ${act.type === 'guide' ? 'bg-orange-500' : act.type === 'booking' ? 'bg-green-500' : 'bg-red-500'}`} />
               <span className="font-medium text-gray-800 dark:text-gray-200 flex-1">{act.text}</span>
               <span className="text-gray-400 dark:text-gray-500 text-xs">{act.time}</span>
             </div>
           ))}
        </div>
      </div>
    </div>
  );
}

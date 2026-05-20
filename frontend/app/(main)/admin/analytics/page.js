'use client';
import { useState, useEffect } from 'react';
import AnalyticsChart from '../../../../components/admin/AnalyticsChart';
import { Download } from 'lucide-react';
import Button from '../../../../components/ui/Button';
import adminService from '../../../../lib/services/adminService';
import { Loader } from '../../../../components/ui/Loader';
import { useToast } from '../../../../context/ToastContext';

export default function AdminAnalyticsPage() {
  const [dateRange, setDateRange] = useState('30d');
  const [loading, setLoading] = useState(true);
  const toast = useToast();
  
  const [data, setData] = useState({
    bookings: [],
    userRoles: [],
    topGuides: [],
    bookingStatus: []
  });

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);
      try {
        const [bookingsRes, usersRes] = await Promise.all([
          adminService.getChartsData('bookings'),
          adminService.getChartsData('users')
        ]);

        setData({
          bookings: bookingsRes.data.bookings || [],
          userRoles: usersRes.data.userRoles || [],
          topGuides: bookingsRes.data.topGuides || [],
          bookingStatus: bookingsRes.data.bookingStatus || []
        });
      } catch (err) {
        toast.error('Failed to fetch analytics data');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [toast]);

  if (loading) return <Loader fullscreen title="Crunching platform data..." />;

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">Platform Analytics</h1>
          <p className="text-gray-500 mt-1">Deep dive into financial vectors and user growth topologies natively.</p>
        </div>
        
        <div className="mt-4 sm:mt-0 flex items-center space-x-3">
          <select 
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="text-sm font-medium border-gray-300 rounded-lg shadow-sm focus:border-primary-500 focus:ring-primary-500 py-2 pl-3 pr-8"
          >
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Quarterly</option>
            <option value="1y">Year to Date</option>
          </select>
          <Button variant="outline" leftIcon={<Download className="w-4 h-4" />}>
            Export CSV
          </Button>
        </div>
      </div>

      {/* Row 1: Line & Multi-Line */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AnalyticsChart 
          type="line"
          title="Daily Bookings Activity"
          data={data.bookings}
          dataKey="Bookings"
          colors={['#f59e0b']}
        />
        <AnalyticsChart 
          type="multi-line"
          title="Revenue vs Bookings Velocity"
          data={data.bookings}
          colors={['#10b981', '#6366f1']}
        />
      </div>

      {/* Row 2: Pie & Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         <AnalyticsChart 
          type="pie"
          title="User Demographics (Roles)"
          data={data.userRoles}
          colors={['#6366f1', '#f59e0b', '#ef4444']}
        />
        <AnalyticsChart 
          type="donut"
          title="Booking Resolution Paths"
          data={data.bookingStatus}
          colors={['#10b981', '#f59e0b', '#ef4444']}
        />
      </div>

      {/* Row 3: Bar Chart Top Leaders */}
      <div className="grid grid-cols-1 gap-6">
        <AnalyticsChart 
          type="bar"
          title="Top 5 Performing Guides"
          data={data.topGuides}
          colors={['#8b5cf6']}
        />
      </div>
    </div>
  );
}

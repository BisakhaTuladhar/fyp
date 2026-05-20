'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import useAuth from '../../../hooks/useAuth';
import useBookings from '../../../hooks/useBookings';
import usePosts from '../../../hooks/usePosts';
import useGuides from '../../../hooks/useGuides';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/Card';
import Badge from '../../../components/ui/Badge';
import { Compass, Users, DollarSign, Activity, MessageSquare, Plus } from 'lucide-react';
import { Loader } from '../../../components/ui/Loader';
import GuideCard from '../../../components/guides/GuideCard';
import PostCard from '../../../components/content/PostCard';
import GroupCreationModal from '../../../components/guides/GroupCreationModal';

export default function DashboardPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const { data: bookings, loading: loadingBookings } = useBookings();
  const { data: posts, loading: loadingPosts } = usePosts();
  const { data: guides, loading: loadingGuides } = useGuides();

  useEffect(() => {
    if (user?.role === 'admin') {
      router.replace('/admin');
    }
  }, [user, router]);

  if (!user || loadingBookings || loadingPosts || loadingGuides || user.role === 'admin') {
    return <Loader fullscreen title="Loading dashboard..." />;
  }

  const upcomingBookingsCount = bookings.filter(b => b.status === 'confirmed').length;
  const activeRequestsCount = bookings.filter(b => b.status === 'pending').length;
  const totalEarnings = bookings
    .filter(b => b.status === 'completed')
    .reduce((sum, b) => sum + (b.totalPrice || 0), 0);

  const upcomingBookings = bookings.filter(b => b.status === 'confirmed');
  const recentPosts = posts.slice(0, 2);
  const recommendedGuides = guides.slice(0, 2);

  const renderTravelerDashboard = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link href="/bookings">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="p-6 flex items-center space-x-4">
              <div className="p-3 bg-primary-50 text-primary-600 rounded-lg">
                <Compass className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Upcoming Trips</p>
                <h4 className="text-2xl font-bold text-gray-900 dark:text-white">{upcomingBookingsCount}</h4>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>
      
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mt-8">
        <Card className="min-h-[300px]">
          <CardHeader>
            <CardTitle>Recommended Guides</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {recommendedGuides.length > 0 ? (
              recommendedGuides.map(guide => (
                <GuideCard key={guide.profile._id || guide.user._id} guide={guide} />
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="w-24 h-24 mb-6 bg-primary-50 rounded-full flex items-center justify-center">
                  < Compass className="w-12 h-12 text-primary-300" />
                </div>
                <p className="text-gray-500 font-medium">Looking for a companion?</p>
                <p className="text-sm text-gray-400 max-w-[200px] mx-auto mt-1">Start adding preferences to see guides perfectly matched for you.</p>
              </div>
            )}
             <div className="mt-4 text-center">
              <Link href="/guides" className="text-primary-600 hover:text-primary-700 text-sm font-medium">View all guides &rarr;</Link>
            </div>
          </CardContent>
        </Card>

        <Card className="min-h-[300px]">
          <CardHeader>
            <CardTitle>Recent Cultural Posts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {recentPosts.length > 0 ? (
              recentPosts.map(post => (
                <PostCard key={post._id} post={post} currentUser={user} />
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                 <div className="w-24 h-24 mb-6 bg-secondary-50 rounded-full flex items-center justify-center">
                  < MessageSquare className="w-12 h-12 text-secondary-300" />
                </div>
                <p className="text-gray-500 font-medium">Feed is quiet today</p>
                <p className="text-sm text-gray-400 max-w-[200px] mx-auto mt-1">Explore the cultural feed to find native stories and treasures.</p>
              </div>
            )}
            <div className="mt-4 text-center">
              <Link href="/feed" className="text-primary-600 hover:text-primary-700 text-sm font-medium">Explore more &rarr;</Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderGuideDashboard = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link href="/bookings">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="p-6 flex items-center space-x-4">
              <div className="p-3 bg-secondary-100 text-secondary-700 rounded-lg">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Active Requests</p>
                <h4 className="text-2xl font-bold text-gray-900 dark:text-white">{activeRequestsCount}</h4>
              </div>
            </CardContent>
          </Card>
        </Link>
        <Card>
          <CardContent className="p-6 flex items-center space-x-4">
            <div className="p-3 bg-green-50 text-green-600 rounded-lg">
              <DollarSign className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Est. Earnings</p>
              <h4 className="text-2xl font-bold text-gray-900 dark:text-white">${totalEarnings.toFixed(2)}</h4>
            </div>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow cursor-pointer border-dashed border-2 border-primary-200" onClick={() => setIsGroupModalOpen(true)}>
          <CardContent className="p-6 flex flex-col items-center justify-center space-y-2 h-full min-h-[100px]">
            <Plus className="w-8 h-8 text-primary-500" />
            <p className="text-sm font-bold text-primary-600">Create Travel Group</p>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Your Upcoming Sessions</CardTitle>
        </CardHeader>
        <CardContent>
          {upcomingBookings.length > 0 ? (
             <div className="space-y-4">
               {upcomingBookings.slice(0, 3).map((booking) => (
                 <div key={booking._id} className="p-4 border rounded-lg flex justify-between items-center bg-secondary-50 dark:bg-gray-800 border-secondary-200 dark:border-gray-700">
                   <div>
                     <p className="font-medium text-gray-900 dark:text-white">Session with {booking.traveler?.name || 'Traveler'}</p>
                     <p className="text-sm text-gray-500">{new Date(booking.date).toLocaleDateString()} at {booking.startTime}</p>
                   </div>
                   <Badge variant="primary">Confirmed</Badge>
                 </div>
               ))}
             </div>
          ) : (
            <div className="text-center py-8 text-secondary-600 dark:text-gray-400">No upcoming sessions mapped yet.</div>
          )}
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div>
      <div className="mb-0 overflow-hidden rounded-3xl relative h-48 md:h-64 mb-8 group">
        <img 
          src="/images/dashboard_hero.png" 
          alt="Travel Hero" 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-primary-900/60 to-transparent"></div>
        <div className="absolute inset-0 p-8 flex flex-col justify-center">
           <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
            Welcome, {user.name.split(' ')[0]}!
          </h1>
          <p className="text-primary-50 text-lg max-w-md hidden sm:block">
            Your next adventure is waiting. Discover local secrets and cultural treasures with TreTies.
          </p>
        </div>
        <div className="absolute top-8 right-8">
          <Badge variant={user.role === 'admin' ? 'danger' : user.role === 'guide' ? 'primary' : 'default'} size="lg" className="capitalize backdrop-blur-md bg-white/20 border-white/30 text-white">
            {user.role} Account
          </Badge>
        </div>
      </div>

      {user.role === 'traveler' && renderTravelerDashboard()}
      {user.role === 'guide' && renderGuideDashboard()}

      <GroupCreationModal 
        isOpen={isGroupModalOpen} 
        onClose={() => setIsGroupModalOpen(false)} 
      />
    </div>
  );
}

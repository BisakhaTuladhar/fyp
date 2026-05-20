'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Loader } from '../../../../components/ui/Loader';
import ProfileHeader from '../../../../components/profile/ProfileHeader';
import ProfileInfo from '../../../../components/profile/ProfileInfo';
import ProfileTabs from '../../../../components/profile/ProfileTabs';
import api from '../../../../lib/api';
import { useToast } from '../../../../context/ToastContext';
import useAuth from '../../../../hooks/useAuth';

export default function PublicProfilePage() {
  const { id } = useParams();
  const { user: currentUser } = useAuth();
  const router = useRouter();
  const toast = useToast();

  const [profileUser, setProfileUser] = useState(null);
  const [feed, setFeed] = useState([]);
  const [loading, setLoading] = useState(true);

  // If viewing own profile by ID randomly, redirect to clean private path optionally
  useEffect(() => {
    if (currentUser && currentUser._id === id) {
      router.replace('/profile');
    }
  }, [id, currentUser, router]);

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        const [profileRes, feedRes] = await Promise.all([
          api.get(`/profiles/${id}`),
          api.get(`/posts?author=${id}&limit=10`) // Basic feed mock structure natively
        ]);
        
        const profileData = profileRes.data.data;
        const flattenedUser = {
          ...profileData,
          ...profileData.user,
          _id: profileData.user._id // Ensure we use the User's ID
        };
        
        setProfileUser(flattenedUser);
        setFeed(feedRes.data.data || []);
      } catch (err) {
        toast.error('Profile not found.');
        router.push('/guides');
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchProfileData();
  }, [id, router, toast]);

  const handleMessageClick = async () => {
    if (!currentUser) {
      toast.error('Sign in to send messages.');
      return;
    }
    try {
      // POST logic creates or returns existing conversation intelligently backend side
      const res = await api.post('/messages/conversations', { recipientId: profileUser._id });
      // The API returns conversation object, just redirect to messages which auto-loads it or handles generic state
      router.push(`/messages`);
    } catch (err) {
      toast.error('Failed to initiate message thread.');
    }
  };

  if (loading || !profileUser) return <Loader fullscreen title="Loading profile..." />;

  return (
    <div className="max-w-6xl mx-auto pb-12">
      <div className="mb-8 relative z-20">
        <ProfileHeader 
          user={profileUser} 
          isOwnProfile={false} 
          onMessageClick={handleMessageClick}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 relative z-10">
        <div className="lg:col-span-1 space-y-8">
           <ProfileInfo user={profileUser} />
        </div>
        
        <div className="lg:col-span-2">
           <div className="bg-white rounded-2xl shadow-subtle border border-gray-100 p-6 md:p-8 min-h-[500px]">
              <ProfileTabs user={profileUser} feed={feed} isOwnProfile={false} />
           </div>
        </div>
      </div>
    </div>
  );
}

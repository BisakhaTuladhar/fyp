'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import useAuth from '../../../hooks/useAuth';
import { Loader } from '../../../components/ui/Loader';
import ProfileHeader from '../../../components/profile/ProfileHeader';
import ProfileInfo from '../../../components/profile/ProfileInfo';
import ProfileTabs from '../../../components/profile/ProfileTabs';
import GuideRegistration from '../../../components/profile/GuideRegistration';
import usePosts from '../../../hooks/usePosts';
import { useToast } from '../../../context/ToastContext';

export default function OwnProfilePage() {
  const { user } = useAuth();
  const router = useRouter();
  const toast = useToast();

  const [showApplyGuide, setShowApplyGuide] = useState(false);

  const { data: feed, loading: loadingFeed, refetch } = usePosts({
    author: user?._id
  });

  useEffect(() => {
    if (user) refetch();
  }, [user, refetch]);

  if (!user) return <Loader fullscreen title="Loading profile..." />;

  // Guide registration view overlay
  if (showApplyGuide && user.role === 'traveler') {
    return (
      <div className="max-w-4xl mx-auto py-8">
        <button 
          onClick={() => setShowApplyGuide(false)}
          className="text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-6 flex items-center"
        >
           ← Back to Profile
        </button>
        <GuideRegistration />
      </div>
    );
  }

  // Intercept Guide click exclusively via overriding component logic natively locally
  const handleEditClick = () => router.push('/profile/edit');

  return (
    <div className="max-w-6xl mx-auto pb-12">
      <div className="mb-8 relative z-20">
        <ProfileHeader 
          user={user} 
          isOwnProfile={true} 
          onEditClick={handleEditClick} 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 relative z-10">
        <div className="lg:col-span-1 space-y-8">
           <ProfileInfo user={user} />
           
           {user.role === 'traveler' && (
             <div className="bg-gradient-to-br from-orange-50 dark:from-orange-950/40 to-amber-50 dark:to-amber-950/40 p-6 rounded-2xl border border-orange-100 dark:border-orange-900/50 shadow-sm text-center transition-colors">
               <h3 className="font-bold text-orange-900 dark:text-orange-100 mb-2">Become a local guide</h3>
               <p className="text-sm text-orange-800 dark:text-orange-200 mb-4">Share your culture and earn money leading authentic tours.</p>
               <button 
                 onClick={() => setShowApplyGuide(true)}
                 className="w-full bg-orange-600 hover:bg-orange-700 text-white font-medium py-2 px-4 rounded-lg transition-colors shadow-sm"
               >
                 Apply Now
               </button>
             </div>
           )}
        </div>
        
        <div className="lg:col-span-2">
           <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-subtle dark:shadow-none border border-gray-100 dark:border-gray-700 p-6 md:p-8 min-h-[500px] transition-colors">
             {loadingFeed ? (
               <div className="flex justify-center items-center h-64"><Loader size="md" /></div>
             ) : (
               <ProfileTabs user={user} feed={feed} isOwnProfile={true} />
             )}
           </div>
        </div>
      </div>
    </div>
  );
}

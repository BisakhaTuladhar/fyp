import { useState, useEffect } from 'react';
import { classNames, formatDate } from '../../lib/utils';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import api from '../../lib/api';
import useAuth from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';
import { MapPin, Calendar, Star, Compass, Edit3, MessageCircle, UserPlus, UserMinus } from 'lucide-react';

export default function ProfileHeader({ user, isOwnProfile, onEditClick, onMessageClick }) {
  const { user: currentUser } = useAuth();
  const toast = useToast();
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user && currentUser) {
      // Logic relies on backend returning the list or a flag; for now we use the followers array if available
      setIsFollowing(user.user?.followers?.includes(currentUser._id) || false);
    }
  }, [user, currentUser]);

  if (!user) return null;

  const handleFollow = async () => {
    if (!currentUser) {
      toast.error('Please sign in to follow.');
      return;
    }
    setLoading(true);
    try {
      const endpoint = isFollowing ? 'unfollow' : 'follow';
      await api.post(`/profiles/${user.user._id}/${endpoint}`);
      setIsFollowing(!isFollowing);
      toast.success(isFollowing ? `Unfollowed ${user.name}` : `Following ${user.name}`);
    } catch (err) {
      toast.error('Failed to update follow status.');
    } finally {
      setLoading(false);
    }
  };
  
  const isGuide = user.role === 'guide';
  const roleColors = {
    traveler: 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 font-bold',
    guide: 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 font-bold border-none shadow-sm',
    admin: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 font-bold'
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-subtle dark:shadow-none border border-gray-100 dark:border-gray-700 p-6 md:p-8 relative overflow-hidden transition-colors duration-300">
      
      {/* Background decoration */}
      <div className="absolute top-0 right-0 p-12 bg-gradient-to-bl from-primary-50 dark:from-primary-900/20 to-transparent w-64 h-64 rounded-bl-full pointer-events-none opacity-60"></div>

      <div className="flex flex-col md:flex-row items-center md:items-start space-y-6 md:space-y-0 md:space-x-8 relative z-10">
        
        {/* Avatar */}
        <div className="w-32 h-32 rounded-full border-4 border-white dark:border-gray-700 shadow-floating bg-gradient-to-tr from-primary-200 dark:from-primary-800 to-indigo-100 dark:to-indigo-900 flex items-center justify-center font-bold text-primary-700 dark:text-primary-300 text-5xl flex-shrink-0 flex-col overflow-hidden relative group">
          {user.avatar ? (
            <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
          ) : (
             <span>{user.name?.charAt(0) || 'U'}</span>
          )}
          {isOwnProfile && (
             <button 
               onClick={onEditClick}
               className="absolute inset-0 bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-sm"
             >
               <Edit3 className="w-6 h-6 mb-1" />
               Change
             </button>
          )}
        </div>

        {/* Info Array */}
        <div className="flex-1 text-center md:text-left">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
            <div>
              <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white leading-tight">
                {user.name || 'Anonymous User'}
              </h1>
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mt-2 text-sm text-gray-500 dark:text-gray-400 font-medium">
                <Badge className={roleColors[user.role] || roleColors.traveler}>
                  {user.role}
                </Badge>
                {user.location?.city && (
                  <span className="flex items-center text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-700 px-2 py-1 rounded-md">
                    <MapPin className="w-4 h-4 mr-1 text-gray-400 dark:text-gray-500" />
                    {user.location.city}, {user.location.country}
                  </span>
                )}
                <span className="flex items-center">
                  <Calendar className="w-4 h-4 mr-1 text-gray-400 dark:text-gray-500" />
                  Joined {formatDate(user.createdAt)}
                </span>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 min-w-[200px]">
              {isOwnProfile ? (
                 <>
                   <Button variant="outline" onClick={onEditClick} className="w-full">
                     Edit Profile
                   </Button>
                   {user.role === 'traveler' && (
                     <Button className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 border-none">
                       Become a Guide
                     </Button>
                   )}
                 </>
              ) : (
                 <>
                   <Button onClick={onMessageClick} variant="outline" leftIcon={<MessageCircle className="w-4 h-4" />} className="w-full">
                     Message
                   </Button>
                   <Button 
                      onClick={handleFollow} 
                      variant={isFollowing ? "outline" : "primary"} 
                      isLoading={loading}
                      leftIcon={isFollowing ? <UserMinus className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />} 
                      className="w-full"
                    >
                      {isFollowing ? 'Unfollow' : 'Follow'}
                    </Button>
                   {isGuide && (
                     <Button variant="ghost" leftIcon={<Compass className="w-4 h-4" />} className="w-full">
                       Book Guide
                     </Button>
                   )}
                 </>
              )}
            </div>
          </div>

          {/* Stats Bar */}
          <div className="mt-8 flex flex-wrap justify-center md:justify-start gap-y-4 gap-x-8 md:gap-x-12 px-6 py-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl border border-gray-100 dark:border-gray-700 inline-flex">
            <div className="text-center">
              <span className="block text-2xl font-black text-gray-900 dark:text-white">{user.stats?.postsCount || 0}</span>
              <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Posts</span>
            </div>
            <div className="border-l border-gray-200 dark:border-gray-600 pl-8 md:pl-12 text-center">
              <span className="block text-2xl font-black text-gray-900 dark:text-white">{user.followersCount || 0}</span>
              <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Followers</span>
            </div>
            <div className="border-l border-gray-200 dark:border-gray-600 pl-8 md:pl-12 text-center">
              <span className="block text-2xl font-black text-gray-900 dark:text-white">{user.followingCount || 0}</span>
              <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Following</span>
            </div>
            {!isGuide && (
               <div className="border-l border-gray-200 dark:border-gray-600 pl-8 md:pl-12 text-center">
                 <span className="block text-2xl font-black text-gray-900 dark:text-white">{user.stats?.eventsCount || 0}</span>
                 <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Events</span>
               </div>
            )}
          </div>
          
        </div>
      </div>
    </div>
  );
}

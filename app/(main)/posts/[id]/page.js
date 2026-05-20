'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '../../../../lib/api';
import { useToast } from '../../../../context/ToastContext';
import { Loader } from '../../../../components/ui/Loader';
import Badge from '../../../../components/ui/Badge';
import Button from '../../../../components/ui/Button';
import LikeButton from '../../../../components/content/LikeButton';
import CommentSection from '../../../../components/content/CommentSection';
import GuideGallery from '../../../../components/guides/GuideGallery';
import { formatDate } from '../../../../lib/utils';
import { MapPin, ChevronLeft, Layers, Play } from 'lucide-react';

export default function PostDetailPage() {
  const { id } = useParams();
  const toast = useToast();
  const router = useRouter();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const res = await api.get(`/posts/${id}`);
        setPost(res.data.data);
      } catch (err) {
        toast.error('Failed to load post');
        router.push('/feed');
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchPost();
  }, [id, router, toast]);

  if (loading || !post) return <Loader fullscreen title="Loading post..." />;

  const isCapsule = post.type === 'story_capsule';

  return (
    <div className="max-w-4xl mx-auto pb-12">
      <button 
        onClick={() => router.back()}
        className="flex items-center text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors mb-6"
      >
        <ChevronLeft className="w-4 h-4 mr-1" /> Back
      </button>

      {/* Author Bar */}
      <div className="flex items-center justify-between bg-white dark:bg-gray-800 p-4 sm:p-6 rounded-2xl shadow-subtle dark:shadow-none border border-gray-100 dark:border-gray-700 mb-8 transition-colors">
         <div className="flex items-center space-x-4">
           <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-primary-200 dark:from-primary-800 to-orange-100 dark:to-orange-900 flex items-center justify-center font-bold text-primary-700 dark:text-primary-300 text-lg">
             {post.author?.name?.charAt(0) || 'U'}
           </div>
           <div>
             <h2 className="font-bold text-gray-900 dark:text-white leading-tight">{post.author?.name || 'Local User'}</h2>
             <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center mt-0.5">
               {formatDate(post.createdAt)}
               {post.location?.city && (
                  <span className="flex items-center ml-2 border-l border-gray-200 dark:border-gray-700 pl-2">
                    <MapPin className="w-3 h-3 mr-1" /> {post.location.city}, {post.location.country}
                  </span>
               )}
             </p>
           </div>
         </div>
         <Button variant="outline" size="sm">Follow</Button>
      </div>

      {/* Main Content Area */}
      <article className="bg-white dark:bg-gray-800 rounded-2xl shadow-subtle dark:shadow-none border border-gray-100 dark:border-gray-700 overflow-hidden mb-8 transition-colors">
        
        {/* Banner for Story Capsule */}
        {isCapsule && post.media?.length > 0 && (
           <div className="relative font-bold bg-black w-full">
             {/* Using the GuideGallery component to act as media viewer since it supports lightboxes natively */}
             <GuideGallery media={post.media} />
             <div className="absolute top-4 left-4 z-10 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center border border-white/20">
                <Layers className="w-3 h-3 text-white mr-1.5" />
                <span className="text-xs font-bold text-white uppercase tracking-wider">Story Capsule</span>
             </div>
           </div>
        )}

        <div className="p-6 sm:p-10">
          {!isCapsule && post.media?.length > 0 && (
            <div className="mb-8 rounded-xl overflow-hidden border border-gray-100 dark:border-gray-700">
              <GuideGallery media={post.media} />
            </div>
          )}

          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white leading-tight mb-6">
            {post.title}
          </h1>

          <div className="prose prose-primary prose-lg max-w-none text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap mb-8">
            {post.content}
          </div>

          <div className="flex flex-wrap gap-2 pt-6 border-t border-gray-100 dark:border-gray-700">
            {post.tags?.map(tag => (
               <Badge key={tag} variant="secondary" className="font-normal lowercase px-3 py-1.5">
                 #{tag}
               </Badge>
            ))}
          </div>
        </div>

        <div className="bg-gray-50 dark:bg-gray-700/50 px-6 sm:px-10 py-5 border-t border-gray-100 dark:border-gray-700 flex items-center">
            <LikeButton 
              targetId={post._id} 
              targetType="post" 
              initialLikes={post.likesCount || 0}
              initialHasLiked={post.hasLiked || false}
              className="text-lg"
            />
        </div>
      </article>

      {/* Comment Section */}
      <CommentSection targetId={post._id} targetType="post" />
    </div>
  );
}

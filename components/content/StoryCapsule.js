'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MapPin, Play, Heart, Layers } from 'lucide-react';

export default function StoryCapsule({ post }) {
  const router = useRouter();

  if (!post || post.type !== 'story_capsule' || !post.media || post.media.length === 0) return null;

  // Use the first media item for the cover
  const coverMedia = post.media[0];
  const isVideo = coverMedia.type === 'video';

  const handleClick = () => {
    // Route to the detail page which acts as the immersive viewer for now
    router.push(`/posts/${post._id}`);
  };

  return (
    <div 
      onClick={handleClick}
      className="relative w-full h-[450px] sm:h-[500px] rounded-2xl overflow-hidden cursor-pointer group shadow-subtle hover:shadow-floating transition-all duration-300 transform hover:-translate-y-1"
    >
      <div className="absolute inset-0 bg-black">
        {isVideo ? (
          <video 
            src={coverMedia.url} 
            className="w-full h-full object-cover opacity-80"
            muted 
            loop 
            playsInline
            onMouseOver={e => e.target.play()}
            onMouseOut={e => {e.target.pause(); e.target.currentTime = 0;}}
          />
        ) : (
          <img 
            src={coverMedia.url} 
            alt="Story cover" 
            className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-700"
          />
        )}
      </div>

      {/* Gradient overlay for text legibility */}
      <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/40 to-transparent"></div>

      {/* Badges */}
      <div className="absolute top-4 left-4 right-4 flex justify-between">
        <div className="bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center border border-white/20">
          <Layers className="w-3 h-3 text-white mr-1.5" />
          <span className="text-xs font-bold text-white uppercase tracking-wider">Story Capsule</span>
        </div>
        {isVideo && (
          <div className="w-8 h-8 rounded-full bg-black/50 backdrop-blur-md flex items-center justify-center border border-white/20">
            <Play className="w-3 h-3 text-white ml-0.5" />
          </div>
        )}
      </div>

      {/* Metadata content */}
      <div className="absolute bottom-0 left-0 right-0 p-6">
        <div className="flex items-center text-white/80 text-xs font-medium mb-3">
          {post.location?.city && (
            <span className="flex items-center">
              <MapPin className="w-3 h-3 mr-1" />
              {post.location.city}, {post.location.country}
            </span>
          )}
          {post.media.length > 1 && (
             <span className="mx-2 px-1.5 py-0.5 bg-white/20 rounded text-[10px]">+{post.media.length - 1} clips</span>
          )}
        </div>

        <h3 className="text-2xl font-bold text-white leading-tight mb-2 drop-shadow-md line-clamp-2">
          {post.title}
        </h3>
        
        <div className="flex items-center justify-between mt-4">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-full bg-primary-500 border border-white flex items-center justify-center font-bold text-white text-xs">
              {post.author?.name?.charAt(0) || 'U'}
            </div>
            <span className="text-sm font-medium text-white shadow-sm">
              {post.author?.name || 'Local Guide'}
            </span>
          </div>

          <div className="flex items-center text-white">
            <Heart className="w-4 h-4 mr-1 text-white/80" />
            <span className="text-sm font-bold">{post.likesCount || 0}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

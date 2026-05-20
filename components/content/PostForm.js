'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent } from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';
import MediaUploader from './MediaUploader';
import TagInput from './TagInput';
import usePosts from '../../hooks/usePosts';
import { useToast } from '../../context/ToastContext';

export default function PostForm() {
  const router = useRouter();
  const toast = useToast();
  const { createPost, loading } = usePosts();

  const [type, setType] = useState('cultural_post');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [location, setLocation] = useState({ city: '', country: '' });
  const [tags, setTags] = useState([]);
  const [media, setMedia] = useState([]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!title || !content) {
      toast.error('Title and content are required.');
      return;
    }

    if (type === 'story_capsule' && media.length === 0) {
      toast.error('Story capsules require at least one piece of media.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        type,
        title,
        content,
        location,
        tags,
        media
      };

      const data = await createPost(payload);
      router.push(`/posts/${data._id}`);
    } catch (err) {
      // Toast error is handled inside the hook
    }
  };

  return (
    <Card className="border-gray-100 shadow-subtle">
      <CardContent className="p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-8">
          
          {/* Post Type Selector */}
          <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-lg w-full max-w-sm transition-colors">
            <button
              type="button"
              className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-all ${type === 'cultural_post' ? 'bg-white dark:bg-gray-700 shadow-sm text-gray-900 dark:text-white border border-gray-200 dark:border-gray-600' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'}`}
              onClick={() => setType('cultural_post')}
            >
              Cultural Post
            </button>
            <button
              type="button"
              className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-all ${type === 'story_capsule' ? 'bg-indigo-600 dark:bg-indigo-700 hover:bg-indigo-700 dark:hover:bg-indigo-600 text-white shadow-sm border border-indigo-700 dark:border-indigo-600' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'}`}
              onClick={() => setType('story_capsule')}
            >
              Story Capsule
            </button>
          </div>

          <div className="space-y-4">
            <Input
              id="title"
              label="Post Title"
              placeholder={type === 'story_capsule' ? "Give your visual story a compelling title..." : "What cultural insight do you want to share?"}
              value={title}
              onChange={e => setTitle(e.target.value)}
              required
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Content Details
              </label>
              <textarea
                rows={6}
                className="block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm p-3 transition-colors"
                placeholder={type === 'story_capsule' ? "Describe the journey behind these visuals..." : "Share traditions, history, recipes, or personal experiences..."}
                value={content}
                onChange={e => setContent(e.target.value)}
                required
              />
              <p className="mt-1 flex justify-end text-xs text-gray-400 dark:text-gray-500">
                {content.length} characters
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              id="city"
              label="City"
              placeholder="e.g. Kathmandu"
              value={location.city}
              onChange={e => setLocation({...location, city: e.target.value})}
            />
            <Input
              id="country"
              label="Country"
              placeholder="e.g. Nepal"
              value={location.country}
              onChange={e => setLocation({...location, country: e.target.value})}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Topic Tags
            </label>
            <TagInput tags={tags} onChange={setTags} />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Upload Media {type === 'story_capsule' ? '(Required)' : '(Optional)'}
            </label>
            <MediaUploader 
              onUploadSuccess={(urls) => setMedia(urls)} 
              maxFiles={type === 'story_capsule' ? 10 : 4} 
            />
          </div>

          <div className="pt-4 border-t border-gray-100 dark:border-gray-700 flex justify-end space-x-4">
            <Button type="button" variant="ghost" onClick={() => router.back()} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" size="lg" isLoading={loading}>
              Publish {type === 'story_capsule' ? 'Capsule' : 'Post'}
            </Button>
          </div>

        </form>
      </CardContent>
    </Card>
  );
}

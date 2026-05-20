import PostForm from '../../../components/content/PostForm';

export default function CreatePostPage() {
  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Create Content</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">Share your cultural insights, stories, or immersive visual capsules with the world.</p>
      </div>

      <PostForm />
    </div>
  );
}

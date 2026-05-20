'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import useAuth from '../../../../hooks/useAuth';
import EditProfileForm from '../../../../components/profile/EditProfileForm';
import { Loader } from '../../../../components/ui/Loader';
import { ArrowLeft } from 'lucide-react';

export default function EditProfilePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading || !user) return <Loader fullscreen title="Loading security context..." />;

  return (
    <div className="max-w-3xl mx-auto pb-12">
      <div className="mb-8">
        <button 
          onClick={() => router.back()}
          className="flex items-center text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Profile
        </button>

        <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Edit Profile</h1>
        <p className="text-gray-600">Update your identity boundaries modifying explicitly what travelers see globally.</p>
      </div>

      <EditProfileForm />
    </div>
  );
}

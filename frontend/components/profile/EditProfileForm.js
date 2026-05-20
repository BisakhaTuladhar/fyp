'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Input from '../ui/Input';
import Button from '../ui/Button';
import AvatarUpload from './AvatarUpload';
import TagInput from '../content/TagInput';
import { useToast } from '../../context/ToastContext';
import api from '../../lib/api';
import useAuth from '../../hooks/useAuth';

export default function EditProfileForm() {
  const { user, setUser } = useAuth();
  const router = useRouter();
  const toast = useToast();

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    avatar: user?.avatar || '',
    location: {
      city: user?.location?.city || '',
      country: user?.location?.country || ''
    },
    languages: user?.languages || [],
    interests: user?.interests || [],
    socialLinks: {
      instagram: user?.socialLinks?.instagram || '',
      twitter: user?.socialLinks?.twitter || '',
      website: user?.socialLinks?.website || ''
    }
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
       const [parent, child] = name.split('.');
       setFormData(prev => ({ ...prev, [parent]: { ...prev[parent], [child]: value } }));
    } else {
       setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await api.put('/profiles/me', formData);
      const profileData = res.data.data;
      const userData = profileData.user;
      setUser({ ...userData, ...profileData }); // Update global auth context securely
      toast.success('Profile updated successfully');
      router.push('/profile');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-3xl">
      <div className="bg-white dark:bg-gray-800 p-6 md:p-8 rounded-2xl shadow-subtle dark:shadow-none border border-gray-100 dark:border-gray-700 transition-colors">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Basic Information</h3>
        
        <div className="mb-8 flex justify-center sm:justify-start">
          <AvatarUpload 
            currentUrl={formData.avatar} 
            userName={formData.name}
            onUploadSuccess={(url) => setFormData(prev => ({ ...prev, avatar: url }))} 
          />
        </div>

        <div className="grid grid-cols-1 gap-6 mb-6">
          <Input 
            label="Full Name" 
            name="name" 
            value={formData.name} 
            onChange={handleChange} 
            required 
          />
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Bio</label>
            <textarea
              name="bio"
              rows={4}
              className="block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm p-3"
              placeholder="Tell us a little bit about yourself..."
              value={formData.bio}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <Input label="City" name="location.city" value={formData.location.city} onChange={handleChange} />
          <Input label="Country" name="location.country" value={formData.location.country} onChange={handleChange} />
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 p-6 md:p-8 rounded-2xl shadow-subtle dark:shadow-none border border-gray-100 dark:border-gray-700 transition-colors">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Preferences & Details</h3>
        
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Languages you speak</label>
            <TagInput 
              tags={formData.languages} 
              onChange={(tags) => setFormData(prev => ({ ...prev, languages: tags }))} 
              placeholder="Type language and press Enter..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Interests</label>
            <TagInput 
              tags={formData.interests} 
              onChange={(tags) => setFormData(prev => ({ ...prev, interests: tags }))} 
              placeholder="e.g. History, Food, Hiking..."
            />
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 p-6 md:p-8 rounded-2xl shadow-subtle dark:shadow-none border border-gray-100 dark:border-gray-700 transition-colors">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Social Links</h3>
        <div className="space-y-4">
          <Input label="Instagram" name="socialLinks.instagram" placeholder="https://instagram.com/..." value={formData.socialLinks.instagram} onChange={handleChange} />
          <Input label="Twitter" name="socialLinks.twitter" placeholder="https://twitter.com/..." value={formData.socialLinks.twitter} onChange={handleChange} />
          <Input label="Personal Website" name="socialLinks.website" placeholder="https://..." value={formData.socialLinks.website} onChange={handleChange} />
        </div>
      </div>

      <div className="flex justify-end space-x-4 pt-4">
        <Button variant="ghost" type="button" onClick={() => router.back()} disabled={loading}>
          Cancel
        </Button>
        <Button size="lg" type="submit" isLoading={loading}>
          Save Changes
        </Button>
      </div>
    </form>
  );
}

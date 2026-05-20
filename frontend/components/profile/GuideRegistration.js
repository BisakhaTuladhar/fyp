'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Input from '../ui/Input';
import Button from '../ui/Button';
import TagInput from '../content/TagInput';
import { useToast } from '../../context/ToastContext';
import api from '../../lib/api';
import useAuth from '../../hooks/useAuth';

export default function GuideRegistration() {
  const { user, setUser } = useAuth();
  const router = useRouter();
  const toast = useToast();

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    expertise: [],
    pricing: {
      hourlyRate: 20,
      currency: 'USD'
    },
    certifications: []
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.expertise.length === 0) {
      toast.error('Please add at least one area of expertise');
      return;
    }

    setLoading(true);
    try {
      // Typically this hits an application endpoint or toggles role directly
      const res = await api.post('/guides/register', formData);
      
      setUser(res.data.data); // Should return updated user w/ guide role
      toast.success('Congratulations! You are now a TreTies Guide 🎉');
      router.push('/profile');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to register as guide');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-subtle dark:shadow-none border border-gray-100 dark:border-gray-700 transition-colors">
      
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 mb-4">
           {/* SVG Compass Icon placeholder */}
           <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
           </svg>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Become a Local Guide</h2>
        <p className="text-gray-500 dark:text-gray-400 mt-2">Share your culture, host unforgettable experiences, and earn money.</p>
      </div>

      <div className="space-y-6 text-left">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">What is your expertise?</label>
          <TagInput 
            tags={formData.expertise} 
            onChange={(tags) => setFormData(prev => ({ ...prev, expertise: tags }))} 
            placeholder="e.g. Historical Tours, Street Food, Nightlife..."
          />
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Add specific topics you are knowledgeable and passionate about.</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input 
            type="number" 
            min="5" 
            label="Hourly Rate" 
            value={formData.pricing.hourlyRate} 
            onChange={e => setFormData(prev => ({ ...prev, pricing: { ...prev.pricing, hourlyRate: Number(e.target.value) } }))} 
            required 
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Currency</label>
            <select 
              className="block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm p-2"
              value={formData.pricing.currency}
              onChange={e => setFormData(prev => ({ ...prev, pricing: { ...prev.pricing, currency: e.target.value } }))}
            >
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Certifications / Licenses (Optional)</label>
          <TagInput 
            tags={formData.certifications} 
            onChange={(tags) => setFormData(prev => ({ ...prev, certifications: tags }))} 
            placeholder="e.g. National Tour Guide License..."
          />
        </div>
        
        <div className="pt-4 border-t border-gray-100 dark:border-gray-700 flex justify-end space-x-4">
          <Button variant="ghost" type="button" onClick={() => router.back()} disabled={loading}>
            Cancel
          </Button>
          <Button size="lg" type="submit" isLoading={loading} className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 border-none text-white shadow-md">
            Complete Registration
          </Button>
        </div>
      </div>
    </form>
  );
}

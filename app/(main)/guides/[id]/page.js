'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import guideService from '../../../../lib/services/guideService';
import { useToast } from '../../../../context/ToastContext';
import { Loader } from '../../../../components/ui/Loader';
import { Modal } from '../../../../components/ui/Modal';
import Button from '../../../../components/ui/Button';
import { MessageSquare } from 'lucide-react';
import api from "../../../../lib/api";

import GuideProfile from '../../../../components/guides/GuideProfile';
import GuideGallery from '../../../../components/guides/GuideGallery';
import GuideAvailability from '../../../../components/guides/GuideAvailability';
import BookingForm from '../../../../components/bookings/BookingForm';
import ReviewList from '../../../../components/reviews/ReviewList';

export default function GuideDetailPage() {
  const { id } = useParams();
  const toast = useToast();
  const router = useRouter();

  const [guideData, setGuideData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);

  useEffect(() => {
    const fetchDetailedProfile = async () => {
      try {
        const data = await guideService.getGuide(id);
        setGuideData(data.data);
      } catch (err) {
        toast.error('Failed to load guide details');
        router.push('/guides');
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchDetailedProfile();
  }, [id, router, toast]);

  if (loading || !guideData) {
    return <Loader fullscreen title="Loading Guide Profile" />;
  }

  const user = guideData.userId;
  const profile = guideData;

  if (!user || !profile) {
    return <Loader fullscreen title="Synchronizing Profile Data" />;
  }

  // Transform flat gallery strings into object format expected by component
  const galleryMedia = (profile?.gallery || []).map(url => ({
    url,
    type: 'image',
    caption: 'Gallery Image'
  }));

  // Placeholder reviews for now (will integrate /api/reviews deeply later)
  const mockReviews = []; 

  return (
    <div className="max-w-7xl mx-auto relative pb-20">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-8">
          <GuideProfile guide={user} profile={profile} />
          
          <section id="gallery">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Gallery</h2>
            <GuideGallery media={galleryMedia} />
          </section>

          <section id="availability">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Availability</h2>
            <GuideAvailability availability={profile.availability || []} />
          </section>

          <section id="reviews">
            <ReviewList 
                reviews={mockReviews} 
                averageRating={profile.averageRating || 0} 
                totalReviews={profile.totalReviews || 0} 
            />
          </section>
        </div>

        {/* Right Sidebar - Sticky Pricing Context */}
        <div className="lg:col-span-1">
          <div className="sticky top-24">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-floating dark:shadow-none border border-gray-100 dark:border-gray-700 overflow-hidden transition-colors">
              <div className="p-6 border-b border-gray-100 dark:border-gray-700">
                <div className="flex justify-between items-end mb-4">
                  <div>
                    <span className="text-3xl font-extrabold text-gray-900 dark:text-white">
                      ${profile.pricing?.hourlyRate || '0.00'}
                    </span>
                    <span className="text-gray-500 dark:text-gray-400 font-medium ml-1">/ hour</span>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                    <span>Minimum Sessions</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                        {profile.pricing?.minimumHours || 1} {profile.pricing?.minimumHours === 1 ? 'hour' : 'hours'}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                    <span>Response Rate</span>
                    <span className="font-medium text-gray-900 dark:text-white">100% (within 1 hr)</span>
                  </div>
                </div>
              </div>

              <div className="p-6 bg-gray-50 dark:bg-gray-700/50 space-y-3">
                <Button 
                  fullWidth 
                  size="lg" 
                  onClick={() => setBookingModalOpen(true)}
                  className="text-lg py-4 shadow-md bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-700 hover:to-indigo-700 border-none"
                >
                  Book Experience
                </Button>
                
                <Button 
                  fullWidth 
                  variant="outline" 
                  size="lg"
                  onClick={async () => {
                    if (!user?._id) return;
                    try {
                      await api.post('/messages/conversations', { recipientId: user._id });
                      router.push('/messages');
                    } catch (err) {
                      toast.error('Failed to start conversation');
                    }
                  }}
                  className="py-4 font-bold"
                >
                  <MessageSquare className="w-5 h-5 mr-2" />
                  Message Guide
                </Button>

                <div className="text-center mt-4">
                  <span className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider font-bold">Coordination made easy</span>
                </div>
              </div>
            </div>
            
            <div className="mt-6 text-center">
              <button className="text-sm font-medium text-gray-500 dark:text-gray-400 flex items-center justify-center w-full hover:text-gray-900 dark:hover:text-white transition-colors">
                <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9" /></svg>
                Report this guide
              </button>
            </div>
          </div>
        </div>
      </div>

      <Modal 
        isOpen={bookingModalOpen} 
        onClose={() => setBookingModalOpen(false)}
        size="md"
      >
        <BookingForm 
          guide={user} 
          profile={profile} 
          onClose={() => setBookingModalOpen(false)} 
        />
      </Modal>
    </div>
  );
}

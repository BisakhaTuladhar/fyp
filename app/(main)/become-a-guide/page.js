'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Globe2, Sparkles, CheckCircle2 } from 'lucide-react';
import Button from '../../../components/ui/Button';

export default function BecomeAGuide() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleApply = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    // Simulate API call to backend
    setTimeout(() => {
      setIsSubmitting(false);
      alert('Application submitted successfully! We will review your profile.');
      router.push('/dashboard');
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 transition-colors">
      <div className="container-custom max-w-4xl mx-auto flex flex-col items-center">
        
        <div className="w-full bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden mb-8 transition-colors">
          {/* Header */}
          <div className="bg-primary-600 text-white p-12 text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 -mt-10 -mr-10 text-primary-500 opacity-20 transform rotate-12">
              <Globe2 size={250} />
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold mb-6 relative z-10 tracking-tight">Become a TreTies Host</h1>
            <p className="text-xl text-primary-100 max-w-2xl mx-auto relative z-10 leading-relaxed">
              Share your culture, meet amazing travelers, and earn money by doing what you love. Join our global community today.
            </p>
          </div>

          <div className="p-8 md:p-12">
            <div className="grid md:grid-cols-2 gap-16">
              
              {/* Info section */}
              <div className="flex flex-col justify-center">
                <h3 className="text-3xl font-bold mb-8 text-gray-900 dark:text-white">Why Host?</h3>
                <ul className="space-y-8">
                  <li className="flex items-start">
                    <div className="bg-green-100 dark:bg-green-900/40 p-2 rounded-full mr-4 shrink-0">
                      <CheckCircle2 className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Set your own schedule</h4>
                      <p className="text-gray-600 dark:text-gray-400 leading-relaxed">You have full control. Decide when you want to host and tailor experiences around your life.</p>
                    </div>
                  </li>
                  <li className="flex items-start">
                    <div className="bg-green-100 dark:bg-green-900/40 p-2 rounded-full mr-4 shrink-0">
                      <CheckCircle2 className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Get paid securely</h4>
                      <p className="text-gray-600 dark:text-gray-400 leading-relaxed">Enjoy peace of mind with our secure payment system. Earnings are sent directly to your account.</p>
                    </div>
                  </li>
                  <li className="flex items-start">
                    <div className="bg-green-100 dark:bg-green-900/40 p-2 rounded-full mr-4 shrink-0">
                      <CheckCircle2 className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Global connections</h4>
                      <p className="text-gray-600 dark:text-gray-400 leading-relaxed">Meet travelers from all over the world, share stories, and create meaningful, lifelong friendships.</p>
                    </div>
                  </li>
                </ul>
              </div>

              {/* Form section */}
              <div className="bg-blue-50/50 dark:bg-blue-900/20 p-8 rounded-2xl border border-blue-100 dark:border-blue-800 shadow-sm relative">
                <div className="absolute top-0 right-0 -mt-4 -mr-4 bg-white dark:bg-gray-900 p-3 rounded-full shadow-lg text-blue-500 dark:text-blue-400">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-bold mb-6 text-blue-900 dark:text-blue-300">Apply in Minutes</h3>
                
                <form onSubmit={handleApply} className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Primary Expertise</label>
                    <div className="relative">
                      <select className="appearance-none w-full rounded-lg border-gray-300 dark:border-gray-600 shadow-sm focus:border-primary-500 focus:ring-primary-500 p-3 bg-white dark:bg-gray-800 dark:text-white border cursor-pointer hover:border-gray-400 dark:hover:border-gray-500 transition" required>
                        <option value="" disabled selected>Select an area of expertise</option>
                        <option>Culture & History</option>
                        <option>Food & Culinary</option>
                        <option>Nature & Outdoors</option>
                        <option>Art & Photography</option>
                        <option>Nightlife & Events</option>
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Tell us why you'd be a great host</label>
                    <textarea 
                      rows={5} 
                      className="w-full rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 p-3 border hover:border-gray-400 dark:hover:border-gray-500 transition" 
                      placeholder="I love showing people around my city because..."
                      required
                    ></textarea>
                  </div>
                  
                  <div className="pt-2">
                    <Button type="submit" className="w-full py-4 text-lg font-bold rounded-xl shadow-md transform hover:-translate-y-0.5 transition-all" disabled={isSubmitting}>
                      {isSubmitting ? 'Submitting Application...' : 'Submit Application'}
                    </Button>
                  </div>
                  
                  <p className="text-xs text-gray-500 dark:text-gray-400 text-center pt-3 border-t border-gray-200 dark:border-gray-700 mt-4">
                    By submitting, you agree to our <a href="#" className="text-primary-600 dark:text-primary-400 hover:underline">Terms of Service for Hosts</a>.
                  </p>
                </form>
              </div>
              
            </div>
          </div>
        </div>
        
      </div>
    </div>
  );
}

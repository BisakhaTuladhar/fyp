import { classNames, getAvatarUrl } from '../../lib/utils';
import { MapPin, Globe, ShieldCheck, Mail, MessageSquare } from 'lucide-react';
import Badge from '../ui/Badge';
import StarRating from '../reviews/StarRating';

export default function GuideProfile({ guide, profile }) {
  if (!guide || !profile) return null;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-subtle dark:shadow-none border border-gray-100 dark:border-gray-700 overflow-hidden mb-8 transition-colors">
      {/* Cover / Profile Layout */}
      <div className="relative h-48 sm:h-64 bg-primary-900 dark:bg-primary-950 w-full overflow-hidden transition-colors">
         <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] mix-blend-overlay"></div>
      </div>

      <div className="px-6 sm:px-10 pb-10 relative">
        <div className="flex flex-col sm:flex-row sm:items-end -mt-16 sm:-mt-20 mb-6 relative z-10">
          <div className="h-32 w-32 sm:h-40 sm:w-40 rounded-full border-4 border-white dark:border-gray-800 bg-white dark:bg-gray-800 shadow-md overflow-hidden flex-shrink-0 transition-colors">
            <img 
               src={getAvatarUrl(guide)} 
               alt={guide?.name} 
               className="w-full h-full object-cover"
            />
          </div>
          
          <div className="mt-4 sm:mt-0 sm:ml-6 flex-1">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between">
              <div>
                <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white flex items-center">
                  {guide?.name}
                  {guide?.isVerified && (
                    <ShieldCheck className="w-6 h-6 text-blue-500 ml-2" />
                  )}
                </h1>
                <div className="flex flex-wrap items-center text-sm text-gray-600 dark:text-gray-400 font-medium mt-1 gap-4">
                  <div className="flex items-center">
                    <MapPin className="w-4 h-4 mr-1 text-primary-500" />
                    {profile.location?.city || 'Virtual'}, {profile.location?.country}
                  </div>
                  <div className="flex items-center">
                    <Globe className="w-4 h-4 mr-1 text-primary-500" />
                    {profile.languages?.map(l => l.language).join(', ') || 'English'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-6 border-t border-b border-gray-100 dark:border-gray-700 mb-8 transition-colors">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">4.8</div>
            <div className="text-sm text-gray-500 dark:text-gray-400 flex items-center justify-center">
              <StarRating rating={4.8} size="sm" />
            </div>
          </div>
          <div className="text-center border-l border-gray-100 dark:border-gray-700">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">124</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Reviews</div>
          </div>
          <div className="text-center border-l border-gray-100 dark:border-gray-700">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">340+</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Tours Completed</div>
          </div>
          <div className="text-center border-l border-gray-100 dark:border-gray-700">
            <div className="text-lg font-bold text-gray-900 dark:text-white mt-1">
              {guide?.createdAt ? new Date(guide.createdAt).getFullYear() : '2024'}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Member Since</div>
          </div>
        </div>

        {/* Bio & Expertise */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          <div className="md:col-span-2 space-y-8">
            <section>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">About Me</h2>
              <div className="prose prose-primary max-w-none text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                {profile.bio || 'No biography uploaded yet.'}
              </div>
            </section>
          </div>

          <div className="md:col-span-1 space-y-8">
            <section>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Expertise</h2>
              <div className="flex flex-wrap gap-2">
                {profile.expertise?.map(exp => (
                  <Badge key={exp} variant="secondary" className="capitalize text-sm py-1.5 px-3">
                    {exp}
                  </Badge>
                ))}
              </div>
            </section>

            <section>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Languages</h2>
              <ul className="space-y-3">
                {profile.languages?.map((lang, idx) => (
                  <li key={idx} className="flex justify-between items-center text-sm">
                    <span className="font-medium text-gray-800 dark:text-gray-200 capitalize">{lang.language}</span>
                    <span className="text-gray-500 dark:text-gray-400 capitalize">{lang.proficiency}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

'use client';
import { Globe, Heart, Link as LinkIcon, Info } from 'lucide-react';
import Badge from '../ui/Badge';

export default function ProfileInfo({ user }) {
  if (!user) return null;

  const { bio, languages, interests, socialLinks, role, guideProfile } = user;
  const isGuide = role === 'guide' && guideProfile;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-subtle dark:shadow-none border border-gray-100 dark:border-gray-700 p-6 md:p-8 h-full transition-colors duration-300">
      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6 flex items-center">
        <Info className="w-5 h-5 mr-2 text-primary-500" />
        About {user.name ? user.name.split(' ')[0] : 'User'}
      </h3>

      <div className="space-y-8">
        {/* Bio */}
        <div>
          <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
            {bio || "This user hasn't added a bio yet."}
          </p>
        </div>

        {/* Languages */}
        {languages && languages.length > 0 && (
          <div>
            <h4 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider mb-3 flex items-center">
              <Globe className="w-4 h-4 mr-1.5 text-gray-400 dark:text-gray-500" /> Languages
            </h4>
            <div className="flex flex-wrap gap-2">
              {languages.map(lang => (
                <Badge key={lang} variant="secondary" className="font-normal">{lang}</Badge>
              ))}
            </div>
          </div>
        )}

        {/* Interests / Expertise */}
        {interests && interests.length > 0 && (
          <div>
            <h4 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider mb-3 flex items-center">
              <Heart className="w-4 h-4 mr-1.5 text-gray-400 dark:text-gray-500" /> {isGuide ? 'Expertise' : 'Interests'}
            </h4>
            <div className="flex flex-wrap gap-2">
              {interests.map(interest => (
                <Badge key={interest} className="bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 border-none font-medium capitalize">
                  {interest}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Guide specific extra info (Optional schema) */}
        {isGuide && guideProfile.certifications?.length > 0 && (
           <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-xl border border-orange-100 dark:border-orange-800">
             <h4 className="text-sm font-bold text-orange-900 dark:text-orange-300 mb-2">Certifications</h4>
             <ul className="list-disc list-inside text-sm text-orange-800 dark:text-orange-300 space-y-1">
               {guideProfile.certifications.map((cert, i) => (
                 <li key={i}>{cert}</li>
               ))}
             </ul>
           </div>
        )}

        {/* Social Links */}
        {socialLinks && Object.values(socialLinks).some(link => link) && (
          <div className="pt-6 border-t border-gray-100 dark:border-gray-700">
            <h4 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider mb-4 flex items-center">
              <LinkIcon className="w-4 h-4 mr-1.5 text-gray-400 dark:text-gray-500" /> Social Links
            </h4>
            <div className="flex flex-col space-y-3">
              {Object.entries(socialLinks).map(([platform, url]) => {
                if (!url) return null;
                return (
                  <a 
                    key={platform} 
                    href={url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-primary-600 dark:text-primary-400 hover:text-primary-800 dark:hover:text-primary-300 text-sm font-medium transition-colors flex items-center"
                  >
                    <span className="capitalize w-24 text-gray-500 dark:text-gray-400">{platform}</span>
                    <span className="truncate flex-1 hover:underline">{url.replace('https://', '')}</span>
                  </a>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

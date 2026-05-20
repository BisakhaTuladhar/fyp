import Link from 'next/link';
import { Card, CardContent } from '../ui/Card';
import Badge from '../ui/Badge';
import StarRating from '../reviews/StarRating';
import { MapPin, Globe, ShieldCheck } from 'lucide-react';
import { formatCurrency, getAvatarUrl } from '../../lib/utils';

export default function GuideCard({ guide, profile }) {
  if (!guide || !profile) return null;

  return (
    <Card className="hover:shadow-md transition-shadow h-full flex flex-col cursor-pointer border-gray-200 dark:border-gray-700">
      <Link href={`/guides/${profile._id}`} className="flex flex-col h-full">
        {/* Header Photo Area */}
        <div className="relative h-48 bg-gray-200 dark:bg-gray-800 w-full overflow-hidden">
          {profile.profileVideo ? (
            <video 
              src={profile.profileVideo} 
              className="w-full h-full object-cover"
              muted 
              loop 
              playsInline
              onMouseOver={e => e.target.play()}
              onMouseOut={e => {e.target.pause(); e.target.currentTime = 0;}}
            />
          ) : (
            <div className="w-full h-full relative">
              <img 
                src={getAvatarUrl(guide)} 
                alt={guide.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
            </div>
          )}
          
          {guide.isVerified && (
            <div className="absolute top-3 right-3 bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm px-2 py-1 rounded-full flex items-center shadow-sm">
              <ShieldCheck className="w-3 h-3 text-blue-500 mr-1" />
              <span className="text-xs font-medium text-gray-700 dark:text-gray-300">Verified</span>
            </div>
          )}
        </div>

        {/* Content Area */}
        <CardContent className="p-5 flex-1 flex flex-col">
          <div className="flex justify-between items-start mb-2">
            <div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white leading-tight mb-1 truncate">{guide.name}</h3>
              <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                <MapPin className="w-3.5 h-3.5 mr-1 text-gray-400" />
                <span className="truncate">{profile.location?.city || 'Virtual'}, {profile.location?.country}</span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-lg font-bold text-primary-700 dark:text-primary-300">
                {formatCurrency(profile.pricing?.hourlyRate)}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400">per hour</div>
            </div>
          </div>

          <div className="flex items-center mb-4">
            <StarRating rating={4.8} size="sm" showNumber /> {/* Static 4.8 for mapping currently */}
            <span className="text-xs text-gray-500 dark:text-gray-400 ml-1">(120)</span>
          </div>

          <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2 mb-4 flex-1">
            {profile.bio || "No summary provided."}
          </p>

          {/* Tags */}
          <div className="flex flex-wrap gap-1.5 mt-auto">
            {profile.expertise?.slice(0, 3).map(tag => (
              <Badge key={tag} variant="secondary" size="sm" className="font-normal text-xs capitalize">
                {tag}
              </Badge>
            ))}
            {profile.expertise?.length > 3 && (
              <Badge variant="default" size="sm" className="font-normal text-xs">
                +{profile.expertise.length - 3}
              </Badge>
            )}
          </div>
        </CardContent>
      </Link>
    </Card>
  );
}

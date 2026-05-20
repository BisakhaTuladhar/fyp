'use client';
import Link from 'next/link';
import { MapPin, Star, Users, ArrowRight, Search, Compass } from 'lucide-react';
import Button from '../../../components/ui/Button';

// Dummy data highlighting beautiful destinations in Nepal
const destinations = [
  { id: 1, name: 'Kathmandu', tagline: 'The City of Temples', image: 'https://images.unsplash.com/photo-1542458428-64cce5dff87f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', description: 'Explore ancient heritage, vibrant markets, and mesmerizing stupas in the historic capital.', guides: 120, rating: 4.8 },
  { id: 2, name: 'Pokhara', tagline: 'The Lakeside Paradise', image: 'https://images.unsplash.com/photo-1628042456578-83b6fa37cc0b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', description: 'Breathtaking lake views, extreme sports, and the premier gateway to the Annapurna mountain range.', guides: 85, rating: 4.9 },
  { id: 3, name: 'Bhaktapur', tagline: 'The City of Devotees', image: 'https://images.unsplash.com/photo-1601053155891-b3b0ca2387a2?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', description: 'Wander through perfectly preserved medieval streets and exquisite handmade wood carvings.', guides: 40, rating: 4.7 },
  { id: 4, name: 'Lalitpur (Patan)', tagline: 'The City of Fine Arts', image: 'https://images.unsplash.com/photo-1616880093671-5b7efafefbb6?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', description: 'A magnificent collection of religious art, temples, and bustling authentic artisan workshops.', guides: 65, rating: 4.8 },
  { id: 5, name: 'Chitwan', tagline: 'The Heart of the Jungle', image: 'https://images.unsplash.com/photo-1621287955503-4556ecbcc88b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', description: 'Experience thrilling wildlife safaris, jungle walks, and rich local Tharu culture.', guides: 32, rating: 4.6 },
  { id: 6, name: 'Lumbini', tagline: 'The Birthplace of Buddha', image: 'https://images.unsplash.com/photo-1636224168051-7ef154b23267?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', description: 'A serene sanctuary of peace and spirituality for travelers worldwide.', guides: 20, rating: 4.7 },
];

export default function DestinationsPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20 transition-colors">
      {/* Hero Section */}
      <div className="bg-primary-900 border-b border-primary-800 text-white pb-20 pt-16 relative overflow-hidden">
        {/* Subtle background decoration */}
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
          <div className="absolute -left-32 -top-32 w-96 h-96 rounded-full bg-white blur-3xl"></div>
          <div className="absolute right-0 bottom-0 w-96 h-96 rounded-full bg-primary-300 blur-3xl"></div>
        </div>
        
        <div className="container-custom relative z-10 text-center">
          <Compass className="w-16 h-16 text-primary-300 mx-auto mb-6" />
          <h1 className="text-5xl font-extrabold tracking-tight mb-6">Explore Top Destinations</h1>
          <p className="text-xl text-primary-100 max-w-3xl mx-auto mb-10 leading-relaxed">
            Find the perfect local guide in the world's most incredible cultural hotspots. Hand-picked locations waiting for you to uncover their hidden gems.
          </p>
          
          <div className="max-w-2xl mx-auto relative shadow-2xl rounded-full">
            <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none">
              <Search className="h-6 w-6 text-gray-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-14 pr-6 py-5 border-none rounded-full text-gray-900 dark:text-white dark:bg-gray-800 placeholder-gray-400 dark:placeholder-gray-500 focus:ring-4 focus:ring-primary-500/30 text-lg transition-all"
              placeholder="Search a city, region, or attraction..."
            />
          </div>
        </div>
      </div>

      {/* Grid Section */}
      <div className="container-custom -mt-8 relative z-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {destinations.map((dest) => (
            <div key={dest.id} className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-md hover:shadow-2xl dark:shadow-none transition-all duration-300 group flex flex-col h-full transform hover:-translate-y-1">
              
              {/* Image Container */}
              <div className="relative h-64 overflow-hidden">
                <img 
                  src={dest.image} 
                  alt={dest.name} 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-in-out" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 via-transparent to-transparent opacity-80" />
                <div className="absolute top-4 left-4 bg-white/95 dark:bg-gray-900/95 backdrop-blur px-3 py-1.5 rounded-full text-sm font-bold text-gray-900 dark:text-white flex items-center shadow-sm">
                  <Star className="w-4 h-4 text-yellow-500 fill-current mr-1" />
                  {dest.rating}
                </div>
                <div className="absolute bottom-4 left-6 text-white text-left">
                  <h3 className="text-2xl font-bold flex items-center drop-shadow-md">
                    <MapPin className="w-5 h-5 mr-2" /> {dest.name}
                  </h3>
                  <p className="text-gray-200 text-sm font-medium pt-1 drop-shadow-sm">{dest.tagline}</p>
                </div>
              </div>

              {/* Content */}
              <div className="p-6 flex flex-col flex-grow">
                <p className="text-gray-600 dark:text-gray-300 mb-6 flex-grow leading-relaxed">
                  {dest.description}
                </p>
                
                <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-100 dark:border-gray-700">
                  <div className="flex items-center text-sm font-semibold text-primary-700 dark:text-primary-300 bg-primary-50 dark:bg-primary-900/30 px-3 py-1.5 rounded-lg">
                    <Users className="w-4 h-4 mr-2" />
                    {dest.guides} Hosts
                  </div>
                  
                  <Link href={`/guides?city=${encodeURIComponent(dest.name)}`} className="inline-flex">
                    <Button variant="outline" className="px-5 py-2 group-hover:bg-primary-600 group-hover:text-white group-hover:border-primary-600 transition-colors">
                      View Guides <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                </div>
              </div>

            </div>
          ))}
        </div>
      </div>
      
      {/* Footer Banner */}
      <div className="container-custom mt-24 text-center">
        <div className="bg-gradient-to-r from-blue-50 dark:from-gray-800 to-primary-50 dark:to-gray-800 rounded-3xl p-12 border border-blue-100/50 dark:border-gray-700">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Can't find your destination?</h2>
          <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 max-w-2xl mx-auto">
            We are expanding rapidly and adding new cultural hubs every week. Start an open search to find guides anywhere!
          </p>
          <Link href="/guides">
            <Button size="lg" className="px-10 py-4 text-lg">
              Explore All Guides
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

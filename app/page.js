'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import useAuth from '../hooks/useAuth';
import Button from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';
import { Globe2, Camera, MessageSquare, ShieldCheck, Search, Calendar, Star, MapPin } from 'lucide-react';

export default function LandingPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && isAuthenticated && user) {
      if (user.role === 'admin') {
        router.replace('/admin');
      } else {
        router.replace('/dashboard');
      }
    }
  }, [isAuthenticated, isLoading, user, router]);

  // Prevent flash of landing content for auth users
  if (isLoading || isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background transition-colors">
        <div className="flex flex-col items-center">
           <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mb-4"></div>
           <p className="text-secondary-600 font-medium">Preparing your experience...</p>
        </div>
      </div>
    );
  }

  const destinations = [
    { name: 'Santorini, Greece', sub: 'Sunsets & Sea Views', price: 'From $899', image: 'https://picsum.photos/seed/santorin1/1000/600' },
    { name: 'Paris, France', sub: 'City of Love & Lights', price: 'From $699', image: 'https://picsum.photos/seed/paris1/1000/600' },
    { name: 'Bali, Indonesia', sub: 'Nature & Serenity', price: 'From $799', image: 'https://picsum.photos/seed/balit2/1000/600' }
  ];

  return (
    <div className="flex flex-col min-h-screen bg-background text-textMain">
      {/* Hero Section */}
      <section className="relative pt-32 pb-48 overflow-hidden border-b border-secondary-100">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/90 to-transparent z-10" />
          <img 
            src="/images/hero.png" 
            alt="European Coast" 
            className="w-full h-full object-cover object-right opacity-80"
          />
        </div>
        <div className="container-custom relative z-10">
          <div className="max-w-2xl text-left">
            <p className="text-secondary-700 font-bold uppercase tracking-widest text-sm mb-4">
              Explore. Experience. Enjoy.
            </p>
            <h1 className="text-5xl md:text-7xl font-extrabold text-textMain tracking-tight mb-8 leading-tight">
              Your Journey, <br />
              Beautifully Planned.
            </h1>
            <p className="text-xl text-textMuted mb-10 max-w-lg leading-relaxed">
              Discover amazing destinations and unforgettable experiences with TreTies. Let's make your travel dreams come true!
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-4 text-left">
              <Link href="/guides">
                <Button size="lg" className="w-full sm:w-auto text-lg px-8 py-4 bg-primary-600 hover:bg-primary-700 text-textMain shadow-md">
                  Explore Destinations
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-background">
        <div className="container-custom">
          <div className="text-center mb-12">
            <p className="text-secondary-600 font-bold uppercase tracking-widest text-xs mb-3">Why Travel With Us?</p>
            <h2 className="text-4xl font-bold text-textMain mb-4">Designed Around You</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              { title: 'Carefully Planned Trips', desc: 'Handpicked destinations and well-crafted itineraries just for you.', icon: MapPin },
              { title: 'Memorable Experiences', desc: 'Unique activities that give you stories to cherish forever.', icon: Star },
              { title: 'Support You Can Trust', desc: 'We\'re here to help you before, during, and after your trip.', icon: MessageSquare }
            ].map((feature, i) => (
              <Card key={i} className="border-none shadow-subtle hover:shadow-floating transition-shadow duration-300 bg-surface rounded-2xl">
                <CardContent className="p-10 text-center flex flex-col items-center">
                  <div className={`w-16 h-16 rounded-full border border-secondary-200 flex items-center justify-center mb-6`}>
                    <feature.icon className={`w-6 h-6 text-textMain`} strokeWidth={1.5} />
                  </div>
                  <h3 className="text-xl font-bold text-textMain mb-3">{feature.title}</h3>
                  <p className="text-textMuted text-sm leading-relaxed">{feature.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Destinations Section */}
      <section className="pb-24 bg-background">
        <div className="container-custom">
          <div className="flex flex-col md:flex-row md:justify-between md:items-end mb-10">
            <div>
              <p className="text-secondary-600 font-bold uppercase tracking-widest text-xs mb-3">Popular Destinations</p>
              <h2 className="text-4xl font-bold text-textMain">Where Will You Go Next?</h2>
            </div>
            <Link href="/guides" className="text-secondary-700 hover:text-textMain font-medium flex items-center mt-4 md:mt-0">
               View All Destinations →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {destinations.map((dest, i) => (
              <div key={i} className="bg-surface rounded-2xl overflow-hidden shadow-subtle group border border-secondary-100 flex flex-col">
                <div className="h-56 overflow-hidden w-full relative">
                  <img 
                    src={dest.image} 
                    alt={dest.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                  />
                </div>
                <div className="p-6 flex justify-between items-start">
                  <div>
                    <h3 className="text-xl font-bold text-textMain mb-1">{dest.name}</h3>
                    <p className="text-sm text-textMuted">{dest.sub}</p>
                  </div>
                  <div className="bg-primary-600/30 text-textMain px-4 py-2 text-sm font-bold rounded-lg whitespace-nowrap">
                    {dest.price}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-16 bg-background">
         <div className="container-custom max-w-5xl">
            <div className="bg-surface rounded-2xl p-10 flex flex-col md:flex-row items-center justify-between border border-secondary-100 shadow-sm gap-8 relative overflow-hidden">
               <div className="flex items-center z-10">
                  <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center mr-6 shrink-0">
                     <span className="text-3xl">✈️</span>
                  </div>
                  <div>
                     <p className="text-secondary-600 font-bold uppercase tracking-widest text-xs mb-2">Stay Inspired</p>
                     <h2 className="text-2xl font-bold text-textMain mb-2">Get Travel Ideas & Exclusive Deals</h2>
                     <p className="text-textMuted text-sm">Subscribe to our newsletter and never miss an update!</p>
                  </div>
               </div>
               
               <form className="flex w-full md:w-auto gap-3 z-10" onSubmit={(e) => e.preventDefault()}>
                  <input 
                     type="email" 
                     placeholder="Enter your email" 
                     className="px-6 py-3 rounded-lg border border-secondary-200 bg-background flex-1 w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                  <Button className="bg-primary-600 hover:bg-primary-700 text-textMain px-8 whitespace-nowrap">
                     Subscribe
                  </Button>
               </form>
            </div>
         </div>
      </section>
    </div>
  );
}

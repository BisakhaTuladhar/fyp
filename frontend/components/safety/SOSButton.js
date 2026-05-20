'use client';
import Link from 'next/link';
import { AlertTriangle, ShieldAlert } from 'lucide-react';

export default function SOSButton() {
  return (
    <div className="bg-red-50 border border-red-100 rounded-2xl p-6 shadow-sm overflow-hidden relative group transition-all hover:shadow-md">
      <div className="absolute -right-6 -top-6 text-red-100/50 group-hover:scale-110 transition-transform duration-500">
        <ShieldAlert className="w-32 h-32" />
      </div>
      
      <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start md:justify-between text-center md:text-left gap-6">
        <div>
          <h3 className="text-xl font-bold text-red-800 mb-2 flex items-center justify-center md:justify-start">
            <AlertTriangle className="w-6 h-6 mr-2 text-red-600" />
            Emergency SOS
          </h3>
          <p className="text-red-700 max-w-md text-sm leading-relaxed">
            In immediate danger or medical emergency? Trigger an SOS alert to instantly notify your emergency contacts with your live location.
          </p>
        </div>
        
        <Link href="/safety/sos" className="shrink-0">
          <button className="bg-red-600 hover:bg-red-700 text-white font-black text-xl px-10 py-4 rounded-full shadow-lg shadow-red-600/30 transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-red-600/40 focus:ring-4 focus:ring-red-400 active:translate-y-0">
             SOS
          </button>
        </Link>
      </div>
    </div>
  );
}

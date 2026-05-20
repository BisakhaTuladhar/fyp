'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  BarChart3, Users, ShieldCheck, FileText, 
  Map, AlertTriangle, Settings, LogOut, CreditCard
} from 'lucide-react';
import useAuth from '../../hooks/useAuth';

export default function AdminSidebar() {
  const pathname = usePathname();
  const { logout } = useAuth();
  
  const navItems = [
    { label: 'Overview', href: '/admin', icon: BarChart3 },
    { label: 'User Directory', href: '/admin/users', icon: Users },
    { label: 'Guide Verification', href: '/admin/guides', icon: ShieldCheck },
    { label: 'Booking Oversight', href: '/admin/bookings', icon: Map },
    { label: 'Content Moderation', href: '/admin/content', icon: FileText },
    { label: 'Safety Systems', href: '/admin/safety', icon: AlertTriangle },
    { label: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
    { label: 'Transactions', href: '/admin/transactions', icon: CreditCard }
  ];

  return (
    <aside className="w-64 bg-gray-900 text-white hidden md:flex flex-col h-screen fixed left-0 top-0 z-30 transition-colors duration-300">
      
      <div className="p-6">
        <h2 className="text-xl font-bold tracking-tight text-white/90">Command Center</h2>
        <p className="text-xs text-gray-400 mt-1 uppercase tracking-widest">TreTies Admin</p>
      </div>

      <nav className="flex-1 px-4 space-y-1 overflow-y-auto hide-scrollbar">
        {navItems.map((item) => {
          const Icon = item.icon;
          // Exact match for overview, startsWith for others
          const isActive = item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href);

          return (
            <Link 
              key={item.href} 
              href={item.href}
              className={`
                flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all
                ${isActive 
                  ? 'bg-primary-600 text-white shadow-lg shadow-primary-900/50' 
                  : 'text-gray-400 hover:bg-gray-800 hover:text-white'}
              `}
            >
              <Icon className={`w-5 h-5 mr-3 ${isActive ? 'text-primary-200' : 'text-gray-500'}`} />
              {item.label}
              
              {/* Optional Badges (Mocking active alerts statically for structural purposes) */}
              {item.label === 'Safety Systems' && (
                <span className="ml-auto bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full animate-pulse">2</span>
              )}
              {item.label === 'Guide Verification' && (
                <span className="ml-auto bg-orange-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">14</span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-800">
         <Link 
           href="/admin/settings"
           className={`
             flex items-center w-full px-4 py-3 text-sm font-medium rounded-xl transition-colors
             ${pathname === '/admin/settings' ? 'bg-gray-800 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}
           `}
         >
            <Settings className="w-5 h-5 mr-3 text-gray-500" /> Settings
         </Link>
         <button 
           onClick={logout}
           className="flex items-center w-full mt-1 px-4 py-3 text-sm font-medium text-red-400 rounded-xl hover:bg-gray-800 hover:text-red-300 transition-colors"
         >
            <LogOut className="w-5 h-5 mr-3 text-red-500/70" /> Sign out
         </button>
      </div>
    </aside>
  );
}

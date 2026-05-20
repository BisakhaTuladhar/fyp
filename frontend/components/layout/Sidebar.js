'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Compass, MessageSquare, Calendar, User as UserIcon, Settings, BarChart, ShieldCheck, CreditCard, ShieldAlert } from 'lucide-react';
import useAuth from '../../hooks/useAuth';

export default function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuth();

  const getNavigationByRole = () => {
    const baseNav = [
      { name: 'Dashboard', href: '/dashboard', icon: Home },
      { name: 'Messages', href: '/messages', icon: MessageSquare },
      { name: 'Bookings', href: '/bookings', icon: Calendar },
      { name: 'Payments', href: '/dashboard/payments', icon: CreditCard },
      { name: 'Profile', href: '/profile', icon: UserIcon },
      { name: 'Safety Center', href: '/safety', icon: ShieldCheck },
      { name: 'Emergency SOS', href: '/safety/sos', icon: ShieldAlert },
    ];

    if (!user) return baseNav;

    if (user.role === 'guide') {
      baseNav.splice(1, 0, { name: 'My Tours', href: '/tours', icon: Compass });
    }

    if (user.role === 'admin') {
      baseNav.push({ name: 'Admin Dashboard', href: '/admin', icon: ShieldCheck });
    }

    return baseNav;
  };

  const navigation = getNavigationByRole();

  return (
    <div className="flex flex-col w-64 bg-surface dark:bg-gray-900 border-r border-secondary-200 dark:border-gray-800 h-full min-h-[calc(100vh-4rem)] transition-colors duration-300">
      <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
        <nav className="mt-5 flex-1 px-4 space-y-1">
          {navigation.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`group flex items-center px-3 py-3 text-sm font-medium rounded-lg transition-colors ${
                  isActive
                    ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400'
                    : 'text-textMain dark:text-gray-300 hover:bg-secondary-50 dark:hover:bg-gray-800 hover:text-secondary-900 dark:hover:text-white'
                }`}
              >
                <item.icon
                  className={`flex-shrink-0 -ml-1 mr-3 h-5 w-5 ${
                    isActive ? 'text-primary-600 dark:text-primary-400' : 'text-textMuted dark:text-gray-500 group-hover:text-secondary-600 dark:group-hover:text-gray-400'
                  }`}
                  aria-hidden="true"
                />
                <span className="truncate">{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>
      
      {/* Settings / Extras fixed at bottom */}
      <div className="flex-shrink-0 flex border-t border-secondary-200 dark:border-gray-800 p-4">
        <Link
          href="/settings"
          className="flex-shrink-0 w-full group block rounded-lg hover:bg-secondary-50 transition-colors p-2"
        >
          <div className="flex items-center">
            <Settings className="inline-block h-5 w-5 text-textMuted dark:text-gray-500 group-hover:text-secondary-600 dark:group-hover:text-gray-300 mr-3" />
            <div className="ml-3">
              <p className="text-sm font-medium text-textMain dark:text-gray-300 group-hover:text-secondary-900 dark:group-hover:text-white">
                Settings
              </p>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}

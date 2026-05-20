'use client';
import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Sidebar from '../../components/layout/Sidebar';
import useAuth from '../../hooks/useAuth';
import { Loader } from '../../components/ui/Loader';

export default function MainLayout({ children }) {
  const pathname = usePathname();
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  // Determine if we should show the standard sidebar
  const isAdminRoute = pathname.startsWith('/admin');
  const showSidebar = isAuthenticated && user?.role !== 'admin' && !isAdminRoute;

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading) {
    return <Loader fullscreen title="Verifying Session" description="Connecting to TreTies secure environment..." />;
  }

  if (!isAuthenticated) {
    return null; // Will redirect shortly via useEffect
  }

  return (
    <div className="flex flex-1 w-full bg-background dark:bg-gray-950 overflow-hidden transition-colors">
      {/* Desktop Sidebar - Hidden for Admins/Admin routes */}
      {showSidebar && (
        <div className="hidden md:flex md:flex-shrink-0">
          <Sidebar />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex flex-col w-0 flex-1 overflow-auto">
        <main className="flex-1 relative focus:outline-none">
          <div className={`${isAdminRoute ? 'py-0 px-0' : 'py-6 px-4 sm:px-6 md:px-8'}`}>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

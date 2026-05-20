'use client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import useAuth from '../../../hooks/useAuth';
import { Loader } from '../../../components/ui/Loader';
import AdminSidebar from '../../../components/admin/AdminSidebar';

export default function AdminLayout({ children }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && (!user || user.role !== 'admin')) {
      router.replace('/'); // Hard redirect preventing unauthorized DOM construction natively
    }
  }, [user, loading, router]);

  if (loading || !user || user.role !== 'admin') {
     return <Loader fullscreen title="Verifying Access Credentials..." />;
  }

  return (
    <div className="flex bg-gray-50 dark:bg-gray-950 min-h-screen transition-colors duration-300">
      <AdminSidebar />
      <div className="flex-1 md:ml-64 relative">
         <main className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
            {children}
         </main>
      </div>
    </div>
  );
}

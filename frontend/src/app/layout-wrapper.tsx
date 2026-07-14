'use client';

import { useAuth } from './context/auth-context';
import Sidebar from './components/sidebar';
import BottomNav from './components/bottom-nav';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect } from 'react';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const isPublicPage = pathname === '/login' || pathname === '/forgot-password' || pathname === '/';

  useEffect(() => {
    if (!user && !isPublicPage) {
      router.push('/login');
    }
  }, [user, pathname]);

  if (isPublicPage) {
    return <>{children}</>;
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#F8F9FB]">
      <Sidebar />
      <div className="md:pl-64 pb-20 md:pb-0">
        {/* Centered container: max-w-[1600px] with responsive margins (desktop:32px, tablet:24px, mobile:16px) */}
        <main className="min-h-screen max-w-[1600px] mx-auto px-4 py-6 md:px-6 md:py-8 lg:px-8">
          {children}
        </main>
      </div>
      <BottomNav />
    </div>
  );
}

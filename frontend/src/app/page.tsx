'use client';

import { useAuth } from './context/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function Home() {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      router.push('/dashboard');
    } else {
      router.push('/login');
    }
  }, [user]);

  return (
    <div className="flex h-screen items-center justify-center bg-[#F8FAFC]">
      <div className="flex flex-col items-center gap-4">
        <img src="/logo.png" alt="PlyStory Logo" className="h-16 w-auto animate-pulse" />
        <p className="text-sm text-gray-500 font-semibold">Redirecting to PSIMS Portal...</p>
      </div>
    </div>
  );
}

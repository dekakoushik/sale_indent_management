'use client';

import { useEffect } from 'react';
import { AuthProvider } from './context/auth-context';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.ts').catch((err) => {
        console.log('SW registration failed', err);
      });
    }
  }, []);

  return <AuthProvider>{children}</AuthProvider>;
}

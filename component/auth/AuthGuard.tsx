'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

import { useAuth } from '@/lib/auth/useAuth';

interface Props {
  children: React.ReactNode;
}

export default function AuthGuard({
  children,
}: Props) {
  const router = useRouter();

  const {
    isAuthenticated,
  } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace('/login');
    }
  }, [
    isAuthenticated,
    router,
  ]);

  if (!isAuthenticated) {
    return null;
  }

  return <>{children}</>;
}
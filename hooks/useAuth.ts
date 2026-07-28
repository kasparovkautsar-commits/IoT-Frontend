'use client';

import { useAuthContext } from '@/lib/auth/AuthProvider';

export const useAuth = () => {
  return useAuthContext();
};
'use client';

import { useEffect } from 'react';
import { useAuth } from '@clerk/nextjs';
import { trainingApiFetch } from '@/lib/network/trainingApiClient';

export default function NetworkIdentitySync() {
  const { getToken, isSignedIn } = useAuth();
  useEffect(() => {
    if (!isSignedIn) return;
    const controller = new AbortController();
    trainingApiFetch('/api/network/profile', getToken, { signal: controller.signal }).catch(() => {});
    return () => controller.abort();
  }, [getToken, isSignedIn]);

  return null;
}

'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { ApiError, apiRequest } from '@/app/lib/api';

export default function SiteActivityTracker() {
  const pathname = usePathname();

  useEffect(() => {
    let cancelled = false;
    let heartbeat: number | undefined;
    let startingHeartbeat = false;

    const clearHeartbeat = () => {
      if (heartbeat !== undefined) {
        window.clearInterval(heartbeat);
        heartbeat = undefined;
      }
    };

    const sendPresence = async (): Promise<boolean> => {
      try {
        await apiRequest('/api/auth/presence', { method: 'POST' });
        return true;
      } catch (error: unknown) {
        if (error instanceof ApiError && error.status === 401) {
          clearHeartbeat();
          return false;
        }
        if (!cancelled) console.error('Unable to update account presence.', error);
        return true;
      }
    };

    const startHeartbeat = async () => {
      if (
        cancelled ||
        startingHeartbeat ||
        heartbeat !== undefined ||
        document.visibilityState !== 'visible'
      ) {
        return;
      }

      startingHeartbeat = true;
      const active = await sendPresence();
      startingHeartbeat = false;
      if (active && !cancelled && document.visibilityState === 'visible' && heartbeat === undefined) {
        heartbeat = window.setInterval(() => {
          void sendPresence();
        }, 60_000);
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void startHeartbeat();
      } else {
        clearHeartbeat();
      }
    };

    const initialize = async () => {
      let authenticated = false;
      try {
        await apiRequest('/api/auth/me');
        authenticated = true;
      } catch (error: unknown) {
        if (!(error instanceof ApiError && error.status === 401) && !cancelled) {
          console.error('Unable to verify the current account session.', error);
        }
      }

      if (cancelled) return;

      if (pathname !== '/admin' && !pathname.startsWith('/admin/')) {
        try {
          await apiRequest('/api/metrics/visitors', { method: 'POST' });
        } catch (error: unknown) {
          if (!cancelled) console.error('Unable to record visitor metrics.', error);
        }
      }

      if (!cancelled && authenticated) {
        document.addEventListener('visibilitychange', handleVisibilityChange);
        if (document.visibilityState === 'visible') void startHeartbeat();
      }
    };

    void initialize();

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      clearHeartbeat();
    };
  }, [pathname]);

  return null;
}

'use client';
import { RealtimeProvider } from '@neon/realtime-react';
import { createRealtimeClient } from '@neon/realtime/client';
import { useMemo } from 'react';
export function Providers({ children }: { children: React.ReactNode }) {
  const client = useMemo(() => process.env.NEXT_PUBLIC_NEON_REALTIME_URL ? createRealtimeClient({ url: process.env.NEXT_PUBLIC_NEON_REALTIME_URL }) : null, []);
  return client ? <RealtimeProvider client={client}>{children}</RealtimeProvider> : <>{children}</>;
}

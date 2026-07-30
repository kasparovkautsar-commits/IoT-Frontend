import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { DeviceProvider } from '@/lib/deviceContext';
import { AuthProvider } from '@/lib/auth/AuthProvider';
import { RealtimeStreamProvider } from '@/lib/realtime/RealtimeStreamProvider';

import './globals.css';

export const metadata: Metadata = {
  title: 'IoT Monitoring and Control System',
  description: 'IoT monitoring and control dashboard',
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({
  children,
}: RootLayoutProps) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <RealtimeStreamProvider>
            <DeviceProvider>
              {children}
            </DeviceProvider>
          </RealtimeStreamProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
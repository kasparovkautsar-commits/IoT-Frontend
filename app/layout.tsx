import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { DeviceProvider } from '@/lib/deviceContext';
import { AuthProvider } from '@/lib/auth/AuthProvider';
import { RealtimeStreamProvider } from '@/lib/realtime/RealtimeStreamProvider';

import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://io-t-frontend-iotsavana.vercel.app'),
  title: 'IoT Monitoring and Control System',
  description:
    'Industrial IoT dashboard for real-time energy monitoring, RFID access control, and relay management.',
  openGraph: {
    title: 'IoT Monitoring and Control System',
    description:
      'Industrial IoT dashboard for real-time energy monitoring, RFID access control, and relay management.',
    url: 'https://io-t-frontend-iotsavana.vercel.app',
    siteName: 'IoT Control Center',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
      },
    ],
    locale: 'id_ID',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'IoT Monitoring and Control System',
    description:
      'Industrial IoT dashboard for real-time energy monitoring, RFID access control, and relay management.',
    images: ['/og-image.png'],
  },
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
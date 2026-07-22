import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { DeviceProvider } from '@/lib/deviceContext';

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
        <DeviceProvider>{children}</DeviceProvider>
      </body>
    </html>
  );
}
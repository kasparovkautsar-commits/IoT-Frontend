import type { ReactNode } from 'react';

import Sidebar from './Sidebar';
import TopbarNote from './TopbarNote';

interface DashboardLayoutProps {
  children: ReactNode;
  title?: string;
}

export default function DashboardLayout({
  children,
  title = 'IoT Monitoring and Control System',
}: DashboardLayoutProps) {
  return (
    <div className="flex min-h-screen bg-[#091225] text-slate-100">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopbarNote title={title} />

        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

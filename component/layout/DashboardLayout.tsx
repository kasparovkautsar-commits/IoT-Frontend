import type { ReactNode } from 'react';

import Sidebar from './Sidebar';
import Topbar from './Topbar';

interface DashboardLayoutProps {
  children: ReactNode;
  title?: string;
  topbar?: ReactNode;
}

export default function DashboardLayout({
  children,
  title = 'IoT Monitoring and Control System',
  topbar,
}: DashboardLayoutProps) {
  return (
    <div className="flex min-h-screen bg-[#091225] text-slate-100">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        {topbar ?? <Topbar title={title} />}

        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
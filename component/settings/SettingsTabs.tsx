'use client';

import type { LucideIcon } from 'lucide-react';
import {
  Gauge,
  Network,
  Settings2,
  Users,
} from 'lucide-react';

import { cn } from '@/lib/utils';
import type { SettingsTab } from '@/type/settings';

interface SettingsTabsProps {
  activeTab: SettingsTab;
  onTabChange: (tab: SettingsTab) => void;
}

interface TabItem {
  id: SettingsTab;
  label: string;
  icon: LucideIcon;
}

const tabs: TabItem[] = [
  {
    id: 'general',
    label: 'General',
    icon: Settings2,
  },
  {
    id: 'network',
    label: 'Network',
    icon: Network,
  },
  {
    id: 'thresholds',
    label: 'Thresholds',
    icon: Gauge,
  },
  {
    id: 'users',
    label: 'User Mgmt',
    icon: Users,
  },
];

export default function SettingsTabs({
  activeTab,
  onTabChange,
}: SettingsTabsProps) {
  return (
    <nav
      className="overflow-x-auto rounded-xl border border-slate-800 bg-[#0d1729] p-1.5"
      aria-label="Settings sections"
    >
      <div className="flex min-w-max gap-1">
        {tabs.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;

          return (
            <button
              key={id}
              type="button"
              onClick={() => onTabChange(id)}
              className={cn(
                'flex min-w-36 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold uppercase tracking-wider transition-colors',
                isActive
                  ? 'bg-cyan-500/10 text-cyan-400'
                  : 'text-slate-500 hover:bg-slate-800/60 hover:text-slate-300'
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
'use client';

import {
  Bell,
  CheckCheck,
  CircleAlert,
  CircleCheck,
  Info,
  TriangleAlert,
} from 'lucide-react';

import { cn } from '@/lib/utils';
import type {
  NotificationLevel,
  TopbarNotification,
} from '@/type/topbarNote';

interface NotificationPopoverProps {
  notifications: TopbarNotification[];
  onSelect: (
    id: string,
    href?: string
  ) => void;
  onMarkAllRead: () => void;
}

const levelConfig: Record<
  NotificationLevel,
  {
    icon: typeof Info;
    container: string;
    iconColor: string;
  }
> = {
  info: {
    icon: Info,
    container: 'bg-blue-500/10',
    iconColor: 'text-blue-400',
  },
  success: {
    icon: CircleCheck,
    container: 'bg-emerald-500/10',
    iconColor: 'text-emerald-400',
  },
  warning: {
    icon: TriangleAlert,
    container: 'bg-amber-500/10',
    iconColor: 'text-amber-400',
  },
  error: {
    icon: CircleAlert,
    container: 'bg-red-500/10',
    iconColor: 'text-red-400',
  },
};

export default function NotificationPopover({
  notifications,
  onSelect,
  onMarkAllRead,
}: NotificationPopoverProps) {
  const unreadCount =
    notifications.filter(
      (notification) => !notification.read
    ).length;

  return (
    <section className="absolute right-0 top-12 z-50 w-80 overflow-hidden rounded-xl border border-slate-700 bg-[#0d1729] shadow-2xl">
      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-cyan-400" />

          <h2 className="text-sm font-semibold text-slate-200">
            Notifications
          </h2>

          {unreadCount > 0 && (
            <span className="rounded-full bg-cyan-500/10 px-2 py-0.5 text-[10px] font-semibold text-cyan-400">
              {unreadCount} new
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onMarkAllRead}
          className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500 hover:text-cyan-400"
        >
          <CheckCheck className="h-3.5 w-3.5" />
          Read all
        </button>
      </div>

      <div className="max-h-96 overflow-y-auto">
        {notifications.map((notification) => {
          const config =
            levelConfig[notification.level];

          const Icon = config.icon;

          return (
            <button
              key={notification.id}
              type="button"
              onClick={() =>
                onSelect(
                  notification.id,
                  notification.href
                )
              }
              className={cn(
                'flex w-full items-start gap-3 border-b border-slate-800/70 px-4 py-3 text-left transition-colors last:border-b-0 hover:bg-slate-800/40',
                !notification.read &&
                  'bg-cyan-500/3'
              )}
            >
              <div
                className={cn(
                  'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
                  config.container
                )}
              >
                <Icon
                  className={cn(
                    'h-4 w-4',
                    config.iconColor
                  )}
                />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-xs font-semibold text-slate-200">
                    {notification.title}
                  </p>

                  {!notification.read && (
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                  )}
                </div>

                <p className="mt-1 wrap-anywhere text-[11px] leading-5 text-slate-500">
                  {notification.description}
                </p>

                <p className="mt-1 text-[10px] text-slate-600">
                  {notification.time}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
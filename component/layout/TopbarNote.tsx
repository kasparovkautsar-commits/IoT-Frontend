'use client';

import { useAuth } from '@/lib/auth/useAuth';
import {
  Bell,
  Clock,
  Menu,
  LogOut,
} from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  TOPBAR_ACTIVITIES,
  TOPBAR_NOTIFICATIONS,
  TOPBAR_SEARCH_ITEMS,
} from '@/data/topbarNoteData';
import { useDeviceContext } from '@/lib/deviceContext';

import ActivityPopover from './ActivityPopover';
import GlobalSearch from './GlobalSearch';
import NotificationPopover from './NotificationPopover';
import ConfirmDialog from '@/component/ui/ConfirmDialog';

interface TopbarNoteProps {
  title?: string;
  onMenuClick: () => void;
}

function DeviceSelector() {
  const {
    devices,
    selectedDeviceId,
    setSelectedDeviceId,
    isLoading,
  } = useDeviceContext();

  if (isLoading && devices.length === 0) {
    return (
      <span className="hidden text-xs text-slate-500 md:inline">
        Loading devices…
      </span>
    );
  }

  if (devices.length === 0) {
    return (
      <span className="hidden text-xs text-slate-500 md:inline">
        No devices registered
      </span>
    );
  }

  if (devices.length === 1) {
    const device = devices[0];

    return (
      <div className="hidden items-center gap-1.5 rounded-full border border-slate-700 bg-slate-800/60 px-2.5 py-1 md:flex">
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            device.status === 'online'
              ? 'bg-emerald-400'
              : device.status === 'offline'
                ? 'bg-red-400'
                : 'bg-slate-500'
          }`}
        />

        <span className="text-xs font-medium text-slate-300">
          {device.name ?? device.deviceId}
        </span>
      </div>
    );
  }

  return (
    <select
      value={selectedDeviceId ?? ''}
      onChange={(event) =>
        setSelectedDeviceId(event.target.value)
      }
      className="hidden rounded-full border border-slate-700 bg-slate-800/60 px-3 py-1 text-xs font-medium text-slate-300 outline-none focus:border-cyan-400 md:block"
      aria-label="Select device"
    >
      {devices.map((device) => (
        <option key={device.deviceId} value={device.deviceId}>
          {device.name ?? device.deviceId}
        </option>
      ))}
    </select>
  );
}

export default function TopbarNote({
  title = 'IoT Monitoring and Control System',
  onMenuClick,
}: TopbarNoteProps) {
  const router = useRouter();
  const { logout } = useAuth();
  const pathname = usePathname();

  const isMonitoringPage =
    pathname === '/monitoring' ||
    pathname.startsWith('/monitoring/');

  const actionsRef = useRef<HTMLDivElement>(null);

  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isActivityOpen, setIsActivityOpen] = useState(false);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState('');

  const [notifications, setNotifications] = useState(() =>
    TOPBAR_NOTIFICATIONS.map((notification) => ({ ...notification }))
  );

  const unreadCount = useMemo(
    () =>
      notifications.filter((notification) => !notification.read)
        .length,
    [notifications]
  );

  useEffect(() => {
    function updateTime() {
      setCurrentTime(
        new Intl.DateTimeFormat('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        }).format(new Date())
      );
    }

    updateTime();
    const intervalId = window.setInterval(updateTime, 1000);
    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    function handleMouseDown(event: MouseEvent) {
      if (
        actionsRef.current &&
        !actionsRef.current.contains(event.target as Node)
      ) {
        setIsNotificationOpen(false);
        setIsActivityOpen(false);
      }
    }

    window.addEventListener('mousedown', handleMouseDown);
    return () =>
      window.removeEventListener('mousedown', handleMouseDown);
  }, []);

  function handleNotificationSelect(id: string, href?: string) {
    setNotifications((current) =>
      current.map((notification) =>
        notification.id === id
          ? { ...notification, read: true }
          : notification
      )
    );

    setIsNotificationOpen(false);

    if (href) {
      router.push(href);
    }
  }

  function handleMarkAllRead() {
    setNotifications((current) =>
      current.map((notification) => ({ ...notification, read: true }))
    );
  }

  function handleLogoutClick() {
    setIsLogoutConfirmOpen(true);
  }

  function handleConfirmLogout() {
    setIsLogoutConfirmOpen(false);
    logout();
    router.push('/login');
  }

  function handleCancelLogout() {
    setIsLogoutConfirmOpen(false);
  }

  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-slate-800 bg-[#0a0e17] px-3 sm:px-6">
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        {/* Hamburger, mobile/tablet only */}
        <button
          type="button"
          onClick={onMenuClick}
          className="shrink-0 rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-800/60 hover:text-slate-200 lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <h1 className="truncate text-sm font-semibold text-cyan-400 sm:text-base lg:text-lg">
          {title}
        </h1>

        {isMonitoringPage && (
          <div className="hidden shrink-0 items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 sm:flex">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
            <span className="text-[10px] font-semibold tracking-widest text-emerald-400">
              LIVE
            </span>
          </div>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        <DeviceSelector />

        <div className="hidden sm:block">
          <GlobalSearch items={TOPBAR_SEARCH_ITEMS} />
        </div>

        <div ref={actionsRef} className="flex items-center gap-1">
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setIsNotificationOpen((current) => !current);
                setIsActivityOpen(false);
              }}
              className="relative rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-800/60 hover:text-slate-200"
              aria-label="Open notifications"
            >
              <Bell className="h-5 w-5" />

              {unreadCount > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {isNotificationOpen && (
              <NotificationPopover
                notifications={notifications}
                onSelect={handleNotificationSelect}
                onMarkAllRead={handleMarkAllRead}
              />
            )}
          </div>

          <div className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => {
                setIsActivityOpen((current) => !current);
                setIsNotificationOpen(false);
              }}
              className="rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-800/60 hover:text-slate-200"
              aria-label="Open recent activity"
            >
              <Clock className="h-5 w-5" />
            </button>

            {isActivityOpen && (
              <ActivityPopover
                activities={TOPBAR_ACTIVITIES}
                currentTime={currentTime}
              />
            )}
          </div>
        </div>

        <button
          onClick={handleLogoutClick}
          className="flex items-center gap-1.5 rounded-lg bg-red-600 px-2.5 py-2 text-sm font-medium text-white hover:bg-red-700 sm:px-3"
          aria-label="Logout"
        >
          <LogOut className="h-4 w-4 sm:hidden" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>

      <ConfirmDialog
        isOpen={isLogoutConfirmOpen}
        title="Logout from the system?"
        description="You will be logged out of this system and will need to log in again to access the dashboard."
        confirmLabel="Logout"
        cancelLabel="Back"
        onConfirm={handleConfirmLogout}
        onCancel={handleCancelLogout}
      />
    </header>
  );
}
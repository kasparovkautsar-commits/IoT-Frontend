'use client';

import {
  Bell,
  Clock,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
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

import ActivityPopover from './ActivityPopover';
import GlobalSearch from './GlobalSearch';
import NotificationPopover from './NotificationPopover';

interface TopbarNoteProps {
  title?: string;
}

export default function TopbarNote({
  title = 'MIOTA Dashboard',
}: TopbarNoteProps) {
  const router = useRouter();

  const actionsRef =
    useRef<HTMLDivElement>(null);

  const [
    isNotificationOpen,
    setIsNotificationOpen,
  ] = useState(false);

  const [
    isActivityOpen,
    setIsActivityOpen,
  ] = useState(false);

  const [currentTime, setCurrentTime] =
    useState('');

  const [
    notifications,
    setNotifications,
  ] = useState(() =>
    TOPBAR_NOTIFICATIONS.map(
      (notification) => ({
        ...notification,
      })
    )
  );

  const unreadCount = useMemo(
    () =>
      notifications.filter(
        (notification) =>
          !notification.read
      ).length,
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

    const intervalId =
      window.setInterval(updateTime, 1000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    function handleMouseDown(
      event: MouseEvent
    ) {
      if (
        actionsRef.current &&
        !actionsRef.current.contains(
          event.target as Node
        )
      ) {
        setIsNotificationOpen(false);
        setIsActivityOpen(false);
      }
    }

    window.addEventListener(
      'mousedown',
      handleMouseDown
    );

    return () => {
      window.removeEventListener(
        'mousedown',
        handleMouseDown
      );
    };
  }, []);

  function handleNotificationSelect(
    id: string,
    href?: string
  ) {
    setNotifications((current) =>
      current.map((notification) =>
        notification.id === id
          ? {
              ...notification,
              read: true,
            }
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
      current.map((notification) => ({
        ...notification,
        read: true,
      }))
    );
  }

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-800 bg-[#0a0e17] px-4 sm:px-6">
      <h1 className="truncate text-base font-semibold text-cyan-400 sm:text-lg">
        {title}
      </h1>

      <div className="flex items-center gap-2">
        <GlobalSearch
          items={TOPBAR_SEARCH_ITEMS}
        />

        <div
          ref={actionsRef}
          className="flex items-center gap-1"
        >
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setIsNotificationOpen(
                  (current) => !current
                );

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
                onSelect={
                  handleNotificationSelect
                }
                onMarkAllRead={
                  handleMarkAllRead
                }
              />
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setIsActivityOpen(
                  (current) => !current
                );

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
      </div>
    </header>
  );
}
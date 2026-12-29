'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import useSWR from 'swr';

import { getDevices } from '@/lib/api/devices';
import { useAuthContext } from '@/lib/auth/AuthProvider';
import type { DeviceSummary } from '@/type/api';

const SELECTED_DEVICE_STORAGE_KEY = 'miota:selectedDeviceId';

interface DeviceContextValue {
  devices: DeviceSummary[];
  selectedDeviceId: string | null;
  setSelectedDeviceId: (deviceId: string) => void;
  isLoading: boolean;
  error: Error | null;
  refresh: () => Promise<DeviceSummary[] | undefined>;
}

const DeviceContext = createContext<DeviceContextValue | null>(null);

export function DeviceProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuthContext();

  const { data, error, isLoading, mutate } = useSWR<
    DeviceSummary[]
  >(
    isAuthenticated ? '/api/devices' : null,
    getDevices,
    { refreshInterval: 60_000 },
  );

  const devices = data ?? [];

  const [selectedDeviceId, setSelectedDeviceIdState] = useState<
    string | null
  >(null);

  useEffect(() => {
    // Reading localStorage must stay in an effect (not a lazy useState initializer): this
    // component also renders on the server during static generation, where `window` doesn't
    // exist, so the read has to be deferred to the browser-only effect pass.
    const stored = window.localStorage.getItem(
      SELECTED_DEVICE_STORAGE_KEY,
    );

    if (stored) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSelectedDeviceIdState(stored);
    }
  }, []);

  // Default to the first device once the (async, SWR-fetched) list arrives, or if the
  // currently-selected device drops out of the list. Guarded so it only fires when the device
  // id set actually changes, per
  // https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes
  const deviceIdsKey = devices.map((device) => device.deviceId).join(',');
  const [syncedDeviceIdsKey, setSyncedDeviceIdsKey] = useState('');

  if (devices.length > 0 && deviceIdsKey !== syncedDeviceIdsKey) {
    setSyncedDeviceIdsKey(deviceIdsKey);

    const stillExists = devices.some(
      (device) => device.deviceId === selectedDeviceId,
    );

    if (!selectedDeviceId || !stillExists) {
      setSelectedDeviceIdState(devices[0].deviceId);
    }
  }

  function setSelectedDeviceId(deviceId: string) {
    setSelectedDeviceIdState(deviceId);
    window.localStorage.setItem(
      SELECTED_DEVICE_STORAGE_KEY,
      deviceId,
    );
  }

  return (
    <DeviceContext.Provider
      value={{
        devices,
        selectedDeviceId,
        setSelectedDeviceId,
        isLoading,
        error: error ?? null,
        refresh: mutate,
      }}
    >
      {children}
    </DeviceContext.Provider>
  );
}

export function useDeviceContext() {
  const context = useContext(DeviceContext);

  if (!context) {
    throw new Error(
      'useDeviceContext must be used within a DeviceProvider',
    );
  }

  return context;
}

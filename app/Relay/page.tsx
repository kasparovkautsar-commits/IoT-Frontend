'use client';

import { useState } from 'react';
import {
  Activity,
  Clock,
  Plug,
  ShieldCheck,
  Wifi,
} from 'lucide-react';

import DashboardLayout from '@/component/layout/DashboardLayout';
import MainRelayPanel from '@/component/relay/MainRelayPanel';
import ManualOverridePanel from '@/component/relay/ManualOverridePanel';
import OverrideConfirmationModal from '@/component/relay/OverrideConfirmationModal';
import RelayMetricCard from '@/component/relay/RelayMetricCard';
import RelayPageHeader from '@/component/relay/RelayPageHeader';
import UpcomingEventsPanel from '@/component/relay/UpcomingEventsPanel';
import { RELAY_DEVICE, RELAY_EVENTS } from '@/data/relayData';
import { useDeviceContext } from '@/lib/deviceContext';
import { useDeviceState } from '@/hooks/useDeviceState';
import { useRelayControl } from '@/hooks/useRelayControl';

function formatLastSeen(iso: string | null) {
  if (!iso) return RELAY_DEVICE.lastActivation;

  return new Date(iso).toLocaleString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

export default function RelayPage() {
  const { selectedDeviceId, devices } = useDeviceContext();
  const selectedDevice = devices.find(
    (device) => device.deviceId === selectedDeviceId,
  );

  const { state, mutate: mutateState } = useDeviceState(
    selectedDeviceId,
  );

  const {
    isPending: isRelayPending,
    error: relayError,
    setRelay,
    dismissError,
  } = useRelayControl(selectedDeviceId, mutateState);

  const [
    isOverrideModalOpen,
    setIsOverrideModalOpen,
  ] = useState(false);

  const [scheduleMessage, setScheduleMessage] =
    useState<string | null>(null);

  const isRelayOn = state?.relayState ?? false;
  const isOnline = state?.status === 'online';

  const connectionState = isRelayOn
    ? 'connected'
    : 'disconnected';

  // relayError (from the hook) takes priority over the local schedule-edit notice.
  const feedback = relayError ?? scheduleMessage;

  function handleDismissFeedback() {
    if (relayError) {
      dismissError();
    } else {
      setScheduleMessage(null);
    }
  }

  function handleRelayToggle() {
    setScheduleMessage(null);
    setRelay(!isRelayOn);
  }

  function handleConfirmOverride() {
    setIsOverrideModalOpen(false);
    setScheduleMessage(null);
    setRelay(!isRelayOn);
  }

  function handleEditSchedule() {
    setScheduleMessage(
      'Schedule edit selected. The scheduling form is not included in this frontend page.'
    );
  }

  return (
    <DashboardLayout title="IoT Monitoring and Control System">
      <div className="space-y-5 p-4 sm:p-6">
        <RelayPageHeader
          nodeId={selectedDeviceId ?? RELAY_DEVICE.nodeId}
          location={
            selectedDevice?.location ?? RELAY_DEVICE.location
          }
          systemState={isOnline ? 'online' : 'offline'}
        />

        {feedback && (
          <div
            role="status"
            className={`flex items-start justify-between gap-4 rounded-lg border px-4 py-3 ${
              relayError
                ? 'border-red-500/20 bg-red-500/10'
                : 'border-cyan-500/20 bg-cyan-500/10'
            }`}
          >
            <div className="flex items-start gap-3">
              <Activity
                className={`mt-0.5 h-4 w-4 shrink-0 ${
                  relayError ? 'text-red-400' : 'text-cyan-400'
                }`}
              />

              <p
                className={`text-sm ${
                  relayError ? 'text-red-200' : 'text-cyan-200'
                }`}
              >
                {feedback}
              </p>
            </div>

            <button
              type="button"
              onClick={handleDismissFeedback}
              className={`shrink-0 text-xs font-semibold ${
                relayError
                  ? 'text-red-400 hover:text-red-200'
                  : 'text-cyan-400 hover:text-cyan-200'
              }`}
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="grid gap-5 xl:grid-cols-12">
          <div className="xl:col-span-7">
            <MainRelayPanel
              isRelayOn={isRelayOn}
              interlockEngaged={
                RELAY_DEVICE.interlockEngaged
              }
              onToggle={handleRelayToggle}
              isPending={isRelayPending}
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2 xl:col-span-5">
            <RelayMetricCard
              label="Last Update"
              value={formatLastSeen(state?.lastSeen ?? null)}
              description="Last time the device reported in"
              icon={Clock}
              tone="cyan"
            />

            <RelayMetricCard
              label="Current State"
              value={
                isRelayOn
                  ? 'Connected'
                  : 'Disconnected'
              }
              description={
                isRelayOn
                  ? 'Load circuit is energized'
                  : 'Load circuit is isolated'
              }
              icon={Plug}
              tone={
                isRelayOn ? 'green' : 'red'
              }
              status={connectionState}
            />

            <RelayMetricCard
              label="System"
              value={isOnline ? 'Online' : 'Offline'}
              description="Relay node connectivity"
              icon={Wifi}
              tone={isOnline ? 'green' : 'red'}
              status={isOnline ? 'online' : 'offline'}
            />

            <RelayMetricCard
              label="Load Protection"
              value="Armed"
              description="Protection rules are active (simulated — not reported by backend)"
              icon={ShieldCheck}
              tone="amber"
              status={
                RELAY_DEVICE.protectionState
              }
            />
          </div>
        </div>

        <div className="grid gap-5 xl:grid-cols-12">
          <div className="xl:col-span-7">
            <UpcomingEventsPanel
              events={RELAY_EVENTS}
              onEdit={handleEditSchedule}
            />
          </div>

          <div className="xl:col-span-5">
            <ManualOverridePanel
              isRelayOn={isRelayOn}
              interlockEngaged={
                RELAY_DEVICE.interlockEngaged
              }
              onInitiate={() =>
                setIsOverrideModalOpen(true)
              }
            />
          </div>
        </div>
      </div>

      <OverrideConfirmationModal
        open={isOverrideModalOpen}
        isRelayOn={isRelayOn}
        onClose={() =>
          setIsOverrideModalOpen(false)
        }
        onConfirm={handleConfirmOverride}
      />
    </DashboardLayout>
  );
}
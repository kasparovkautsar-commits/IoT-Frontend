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
import {
  RELAY_DEVICE,
  RELAY_EVENTS,
} from '@/data/relayData';

export default function RelayPage() {
  const [isRelayOn, setIsRelayOn] =
    useState(
      RELAY_DEVICE.relayState === 'on'
    );

  const [
    isOverrideModalOpen,
    setIsOverrideModalOpen,
  ] = useState(false);

  const [feedback, setFeedback] =
    useState<string | null>(null);

  const connectionState = isRelayOn
    ? 'connected'
    : 'disconnected';

  function handleRelayToggle() {
    const nextState = !isRelayOn;

    setIsRelayOn(nextState);

    setFeedback(
      `Main relay switched ${
        nextState ? 'ON' : 'OFF'
      } using the standard control.`
    );
  }

  function handleConfirmOverride() {
    const nextState = !isRelayOn;

    setIsRelayOn(nextState);
    setIsOverrideModalOpen(false);

    setFeedback(
      `Manual override completed. Relay forced ${
        nextState ? 'ON' : 'OFF'
      }.`
    );
  }

  function handleEditSchedule() {
    setFeedback(
      'Schedule edit selected. The scheduling form is not included in this frontend page.'
    );
  }

  return (
    <DashboardLayout title="IoT Monitoring and Control System">
      <div className="space-y-5 p-4 sm:p-6">
        <RelayPageHeader
          nodeId={RELAY_DEVICE.nodeId}
          location={RELAY_DEVICE.location}
          systemState={
            RELAY_DEVICE.systemState
          }
        />

        {feedback && (
          <div
            role="status"
            className="flex items-start justify-between gap-4 rounded-lg border border-cyan-500/20 bg-cyan-500/10 px-4 py-3"
          >
            <div className="flex items-start gap-3">
              <Activity className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />

              <p className="text-sm text-cyan-200">
                {feedback}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="shrink-0 text-xs font-semibold text-cyan-400 hover:text-cyan-200"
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
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2 xl:col-span-5">
            <RelayMetricCard
              label="Last Activation"
              value={
                RELAY_DEVICE.lastActivation
              }
              description={`Duration: ${RELAY_DEVICE.activationDuration}`}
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
              value="Online"
              description="Relay node is operational"
              icon={Wifi}
              tone="green"
              status="online"
            />

            <RelayMetricCard
              label="Load Protection"
              value="Armed"
              description="Protection rules are active"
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
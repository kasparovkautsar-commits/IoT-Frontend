'use client';

import { useMemo, useState } from 'react';
import * as XLSX from 'xlsx';

import DashboardLayout from '@/component/layout/DashboardLayout';
import RFIDFilters from '@/component/rfid/RFIDFilters';
import RFIDLiveFeed from '@/component/rfid/RFIDLiveFeed';
import RFIDPageHeader from '@/component/rfid/RFIDPageHeader';
import AddUidModal, {
  type NewUidPayload,
} from '@/component/rfid/AddUidModal';
import WhitelistPanel from '@/component/rfid/WhitelistPanel';
import RFIDLogTable from '@/component/tables/RFIDLogTable';
import {
  addRfidCard,
  deleteRfidCard,
  resendWhitelist,
  updateRfidCard,
} from '@/lib/api/rfid';
import { useRfidCards } from '@/hooks/useRfidCards';
import { useRfidEvents } from '@/hooks/useRfidEvents';
import { useWhitelistSync } from '@/hooks/useWhitelistSync';
import type { WhitelistSyncResponse } from '@/type/api';
import type { AccessResult, RFIDFeedItem, RFIDLog } from '@/type/rfid';

type ResultFilter = AccessResult | 'all';

const EVENTS_LIMIT = 100;
const LIVE_FEED_SIZE = 4;

function formatTimestamp(iso: string) {
  return new Date(iso).toLocaleString('en-US', {
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

function relativeTime(iso: string) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const diffMin = Math.floor(diffMs / 60_000);

  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin} mins ago`;

  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} hrs ago`;

  return `${Math.floor(diffHr / 24)} days ago`;
}

export default function RFIDPage() {
  const { cards, mutate: mutateCards } = useRfidCards();
  const { events } = useRfidEvents(EVENTS_LIMIT);
  const { isSynced, setSync } = useWhitelistSync();

  const [search, setSearch] = useState('');
  const [result, setResult] = useState<ResultFilter>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const labelByUid = useMemo(() => {
    const map = new Map<string, string | null>();

    for (const card of cards) {
      map.set(card.uid.toUpperCase(), card.label);
    }

    return map;
  }, [cards]);

  const logs: RFIDLog[] = useMemo(
    () =>
      events.map((event) => ({
        id: String(event.id),
        uid: event.uid,
        userName: labelByUid.get(event.uid.toUpperCase()) ?? null,
        timestamp: formatTimestamp(event.receivedAt),
        result: event.recognized ? 'granted' : 'denied',
      })),
    [events, labelByUid],
  );

  const liveFeed: RFIDFeedItem[] = useMemo(
    () =>
      events.slice(0, LIVE_FEED_SIZE).map((event) => {
        const label = labelByUid.get(event.uid.toUpperCase());
        const granted = event.recognized;

        return {
          id: String(event.id),
          title: granted
            ? `${label ?? 'Unknown card'} accessed ${event.deviceId}`
            : 'Unauthorized Attempt',
          description: granted
            ? event.deviceId
            : `UID: ${event.uid} | ${event.deviceId}`,
          timeLabel: relativeTime(event.receivedAt),
          result: granted ? 'granted' : 'denied',
        };
      }),
    [events, labelByUid],
  );

  const filteredLogs = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return logs.filter((log) => {
      const matchesResult =
        result === 'all' || log.result === result;

      const searchableValues = [
        log.uid,
        log.userName ?? 'Unknown UID',
        log.timestamp,
        log.result,
      ];

      const matchesSearch =
        normalizedSearch.length === 0 ||
        searchableValues.some((value) =>
          value.toLowerCase().includes(normalizedSearch)
        );

      return matchesResult && matchesSearch;
    });
  }, [logs, search, result]);

  function handleExport() {
    const rows = filteredLogs.map((log) => ({
      UID: log.uid,
      'User Name': log.userName ?? 'Unknown UID',
      Timestamp: log.timestamp,
      Result: log.result,
    }));

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      'RFID Logs'
    );

    XLSX.writeFile(workbook, 'rfid-access-logs.xlsx');
  }

  async function applyCardChange(change: Promise<WhitelistSyncResponse>) {
    await setSync(await change);
    await mutateCards();
  }

  function handleAddUid(payload: NewUidPayload) {
    return applyCardChange(
      addRfidCard({
        uid: payload.uid,
        label: payload.label || undefined,
      }),
    );
  }

  return (
    <DashboardLayout title="IoT Monitoring and Control System">
      <div className="p-4 sm:p-6">
        <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#0d1729]">
          <RFIDPageHeader
            totalRecords={filteredLogs.length}
            onExport={handleExport}
            onAddUid={() => setIsAddModalOpen(true)}
          />

          <RFIDFilters
            search={search}
            result={result}
            onSearchChange={setSearch}
            onResultChange={setResult}
          />
        </div>

        <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#0d1729]">
            <RFIDLogTable logs={filteredLogs} />
          </div>

          <RFIDLiveFeed items={liveFeed} />
        </div>

        <WhitelistPanel
          cards={cards}
          isSynced={isSynced}
          onSetActive={(uid, isActive) =>
            applyCardChange(updateRfidCard(uid, { isActive }))
          }
          onDelete={(uid) => applyCardChange(deleteRfidCard(uid))}
          onResend={() => applyCardChange(resendWhitelist())}
        />
      </div>

      <AddUidModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleAddUid}
      />
    </DashboardLayout>
  );
}

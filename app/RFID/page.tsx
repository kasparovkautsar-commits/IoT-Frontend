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
import RFIDLogTable from '@/component/tables/RFIDLogTable';
import {
  RFID_LIVE_FEED,
  RFID_LOGS,
} from '@/data/rfidLogs';
import type { AccessResult, RFIDLog } from '@/type/rfid';

type ResultFilter = AccessResult | 'all';

export default function RFIDPage() {
  const [logs, setLogs] = useState<RFIDLog[]>(RFID_LOGS);
  const [search, setSearch] = useState('');
  const [result, setResult] = useState<ResultFilter>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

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

  function handleAddUid(payload: NewUidPayload) {
  const newLog: RFIDLog = {
    id: crypto.randomUUID(),
    uid: payload.uid,
    userName: payload.label || null,
    timestamp: new Date().toISOString(),
    result: 'granted',
  };

  setLogs((prev) => [newLog, ...prev]);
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

          <RFIDLiveFeed items={RFID_LIVE_FEED} />
        </div>
      </div>

      <AddUidModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleAddUid}
      />
    </DashboardLayout>
  );
}
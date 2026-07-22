'use client';

import { useMemo, useState } from 'react';

import DashboardLayout from '@/component/layout/DashboardLayout';
import RFIDFilters from '@/component/rfid/RFIDFilters';
import RFIDLiveFeed from '@/component/rfid/RFIDLiveFeed';
import RFIDPageHeader from '@/component/rfid/RFIDPageHeader';
import RFIDLogTable from '@/component/tables/RFIDLogTable';
import {
  RFID_LIVE_FEED,
  RFID_LOGS,
} from '@/data/rfidLogs';
import type { AccessResult } from '@/type/rfid';

type ResultFilter = AccessResult | 'all';

function escapeCSVValue(value: string) {
  const escapedValue = value.replace(/"/g, '""');

  return `"${escapedValue}"`;
}

export default function RFIDPage() {
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('all');
  const [result, setResult] =
    useState<ResultFilter>('all');

  const locations = useMemo(() => {
    return Array.from(
      new Set(
        RFID_LOGS.map((log) => log.location)
      )
    );
  }, []);

  const filteredLogs = useMemo(() => {
    const normalizedSearch =
      search.trim().toLowerCase();

    return RFID_LOGS.filter((log) => {
      const matchesLocation =
        location === 'all' ||
        log.location === location;

      const matchesResult =
        result === 'all' ||
        log.result === result;

      const searchableValues = [
        log.uid,
        log.userName ?? 'Unknown UID',
        log.timestamp,
        log.location,
        log.result,
      ];

      const matchesSearch =
        normalizedSearch.length === 0 ||
        searchableValues.some((value) =>
          value
            .toLowerCase()
            .includes(normalizedSearch)
        );

      return (
        matchesLocation &&
        matchesResult &&
        matchesSearch
      );
    });
  }, [search, location, result]);

  function handleExport() {
    const headers = [
      'UID',
      'User Name',
      'Timestamp',
      'Location',
      'Result',
    ];

    const rows = filteredLogs.map((log) => [
      log.uid,
      log.userName ?? 'Unknown UID',
      log.timestamp,
      log.location,
      log.result,
    ]);

    const csvContent = [
      headers,
      ...rows,
    ]
      .map((row) =>
        row
          .map((value) =>
            escapeCSVValue(String(value))
          )
          .join(',')
      )
      .join('\n');

    const blob = new Blob([csvContent], {
      type: 'text/csv;charset=utf-8;',
    });

    const downloadUrl =
      URL.createObjectURL(blob);

    const link =
      document.createElement('a');

    link.href = downloadUrl;
    link.download = 'rfid-access-logs.csv';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(downloadUrl);
  }

  return (
    <DashboardLayout title="IoT Monitoring and Control System">
      <div className="p-4 sm:p-6">
        <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#0d1729]">
          <RFIDPageHeader
            totalRecords={filteredLogs.length}
            onExport={handleExport}
          />

          <RFIDFilters
            search={search}
            location={location}
            result={result}
            locations={locations}
            onSearchChange={setSearch}
            onLocationChange={setLocation}
            onResultChange={setResult}
          />
        </div>

        <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#0d1729]">
            <RFIDLogTable logs={filteredLogs} />
          </div>

          <RFIDLiveFeed
            items={RFID_LIVE_FEED}
          />
        </div>
      </div>
    </DashboardLayout>
  );
}
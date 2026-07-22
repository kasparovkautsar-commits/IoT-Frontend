import {
  CalendarClock,
  MapPin,
} from 'lucide-react';

import RFIDStatusBadge from '@/component/rfid/RFIDStatusBadge';
import type { RFIDLog } from '@/type/rfid';

interface RFIDLogTableProps {
  logs: RFIDLog[];
}

export default function RFIDLogTable({
  logs,
}: RFIDLogTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-205 border-collapse">
        <thead>
          <tr className="border-b border-slate-800 bg-[#0d1729]">
            <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
              UID
            </th>

            <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
              User Name
            </th>

            <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
              Timestamp
            </th>

            <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
              Location
            </th>

            <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
              Result
            </th>
          </tr>
        </thead>

        <tbody>
          {logs.map((log) => (
            <tr
              key={log.id}
              className="border-b border-slate-800/80 transition-colors last:border-b-0 hover:bg-slate-800/30"
            >
              <td className="whitespace-nowrap px-5 py-4">
                <span className="font-mono text-sm font-medium text-cyan-400">
                  {log.uid}
                </span>
              </td>

              <td className="whitespace-nowrap px-5 py-4">
                {log.userName ? (
                  <span className="text-sm font-medium text-slate-200">
                    {log.userName}
                  </span>
                ) : (
                  <span className="text-sm font-medium text-red-400">
                    Unknown UID
                  </span>
                )}
              </td>

              <td className="whitespace-nowrap px-5 py-4">
                <div className="flex items-center gap-2 text-sm text-slate-400">
                  <CalendarClock className="h-4 w-4 text-slate-600" />
                  {log.timestamp}
                </div>
              </td>

              <td className="whitespace-nowrap px-5 py-4">
                <div className="flex items-center gap-2 text-sm text-slate-400">
                  <MapPin className="h-4 w-4 text-slate-600" />
                  {log.location}
                </div>
              </td>

              <td className="whitespace-nowrap px-5 py-4">
                <RFIDStatusBadge result={log.result} />
              </td>
            </tr>
          ))}

          {logs.length === 0 && (
            <tr>
              <td
                colSpan={5}
                className="px-5 py-16 text-center"
              >
                <p className="text-sm font-medium text-slate-400">
                  No RFID logs found
                </p>

                <p className="mt-1 text-xs text-slate-600">
                  Try changing the search or filter values.
                </p>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
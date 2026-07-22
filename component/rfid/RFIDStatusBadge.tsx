import {
  CircleCheck,
  CircleX,
} from 'lucide-react';

import { cn } from '@/lib/utils';
import type { AccessResult } from '@/type/rfid';

interface RFIDStatusBadgeProps {
  result: AccessResult;
}

export default function RFIDStatusBadge({
  result,
}: RFIDStatusBadgeProps) {
  const isGranted = result === 'granted';

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold',
        isGranted
          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
          : 'border-red-500/30 bg-red-500/10 text-red-400'
      )}
    >
      {isGranted ? (
        <CircleCheck className="h-3.5 w-3.5" />
      ) : (
        <CircleX className="h-3.5 w-3.5" />
      )}

      {isGranted ? 'Granted' : 'Denied'}
    </span>
  );
}
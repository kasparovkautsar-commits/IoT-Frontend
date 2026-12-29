'use client';

import { useState } from 'react';
import { RefreshCw, TriangleAlert } from 'lucide-react';

import ConfirmDialog from '@/component/ui/ConfirmDialog';
import { cn } from '@/lib/utils';
import type { RfidCard } from '@/type/api';

interface WhitelistPanelProps {
  cards: RfidCard[];
  isSynced: boolean;
  onSetActive: (uid: string, isActive: boolean) => Promise<void>;
  onDelete: (uid: string) => Promise<void>;
  onResend: () => Promise<void>;
}

interface PendingConfirmation {
  kind: 'deactivate' | 'delete';
  card: RfidCard;
}

const CONFIRM_TEXT = {
  deactivate: {
    title: 'Deactivate this card?',
    description: 'can no longer switch the relay until you activate it again.',
    confirmLabel: 'Deactivate',
  },
  delete: {
    title: 'Delete this card?',
    description:
      'will be removed from the whitelist. Its past scans stay in the log.',
    confirmLabel: 'Delete',
  },
};

const ACTION_CLASS =
  'rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50';

export default function WhitelistPanel({
  cards,
  isSynced,
  onSetActive,
  onDelete,
  onResend,
}: WhitelistPanelProps) {
  const [confirmation, setConfirmation] =
    useState<PendingConfirmation | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(action: () => Promise<void>) {
    setConfirmation(null);
    setError(null);
    setIsBusy(true);

    try {
      await action();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Gagal mengubah kartu.',
      );
    } finally {
      setIsBusy(false);
    }
  }

  function handleConfirm() {
    if (!confirmation) return;

    const { kind, card } = confirmation;

    void run(() =>
      kind === 'delete' ? onDelete(card.uid) : onSetActive(card.uid, false),
    );
  }

  return (
    <section className="mt-5 overflow-hidden rounded-xl border border-slate-800 bg-[#0d1729]">
      <div className="border-b border-slate-800 px-5 py-4">
        <h2 className="text-base font-semibold text-slate-100">
          Registered Cards
        </h2>

        <p className="mt-0.5 text-xs text-slate-500">
          {cards.filter((card) => card.isActive).length} active of{' '}
          {cards.length} cards
        </p>
      </div>

      {!isSynced && (
        <div
          role="alert"
          className="flex flex-col gap-3 border-b border-amber-500/20 bg-amber-500/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="flex items-start gap-3 text-sm text-amber-200">
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            The latest changes have not reached the device. Deactivated or
            deleted cards may still work.
          </p>

          <button
            type="button"
            onClick={() => void run(onResend)}
            disabled={isBusy}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-amber-500/40 px-3 py-2 text-xs font-semibold text-amber-300 transition-colors hover:bg-amber-500/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw className={cn('h-3.5 w-3.5', isBusy && 'animate-spin')} />
            Send again
          </button>
        </div>
      )}

      {error && (
        <p role="alert" className="px-5 pt-4 text-sm text-red-400">
          {error}
        </p>
      )}

      {cards.length === 0 ? (
        <p className="px-5 py-8 text-center text-sm text-slate-500">
          No cards registered yet.
        </p>
      ) : (
        <ul className="divide-y divide-slate-800">
          {cards.map((card) => (
            <li
              key={card.uid}
              className="flex flex-wrap items-center justify-between gap-3 px-5 py-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-200">
                  {card.label ?? 'No label'}
                </p>
                <p className="break-all font-mono text-xs text-cyan-400">
                  {card.uid}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    'rounded-full border px-2.5 py-1 text-xs font-semibold',
                    card.isActive
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                      : 'border-slate-700 bg-slate-800/60 text-slate-400',
                  )}
                >
                  {card.isActive ? 'Active' : 'Inactive'}
                </span>

                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() =>
                    card.isActive
                      ? setConfirmation({ kind: 'deactivate', card })
                      : void run(() => onSetActive(card.uid, true))
                  }
                  className={cn(
                    ACTION_CLASS,
                    'text-slate-300 hover:bg-slate-800',
                  )}
                >
                  {card.isActive ? 'Deactivate' : 'Activate'}
                </button>

                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => setConfirmation({ kind: 'delete', card })}
                  className={cn(
                    ACTION_CLASS,
                    'text-red-400 hover:bg-red-500/10',
                  )}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {confirmation && (
        <ConfirmDialog
          isOpen
          title={CONFIRM_TEXT[confirmation.kind].title}
          description={`${confirmation.card.label ?? confirmation.card.uid} ${CONFIRM_TEXT[confirmation.kind].description}`}
          confirmLabel={CONFIRM_TEXT[confirmation.kind].confirmLabel}
          onConfirm={handleConfirm}
          onCancel={() => setConfirmation(null)}
        />
      )}
    </section>
  );
}

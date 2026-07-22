'use client';

import { useEffect } from 'react';
import {
  Power,
  TriangleAlert,
  X,
} from 'lucide-react';

interface OverrideConfirmationModalProps {
  open: boolean;
  isRelayOn: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export default function OverrideConfirmationModal({
  open,
  isRelayOn,
  onClose,
  onConfirm,
}: OverrideConfirmationModalProps) {
  useEffect(() => {
    if (!open) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    window.addEventListener(
      'keydown',
      handleKeyDown
    );

    return () => {
      window.removeEventListener(
        'keydown',
        handleKeyDown
      );
    };
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  const nextState = isRelayOn ? 'OFF' : 'ON';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="presentation"
      onMouseDown={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="override-modal-title"
        className="w-full max-w-md overflow-hidden rounded-xl border border-amber-500/30 bg-[#0d1729] shadow-2xl"
        onMouseDown={(event) =>
          event.stopPropagation()
        }
      >
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/10">
              <TriangleAlert className="h-5 w-5 text-amber-400" />
            </div>

            <div>
              <h2
                id="override-modal-title"
                className="text-base font-semibold text-slate-100"
              >
                Confirm Manual Override
              </h2>

              <p className="text-xs text-slate-500">
                Restricted operation
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-800 hover:text-slate-200"
            aria-label="Close confirmation modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5">
          <p className="text-sm leading-6 text-slate-300">
            This override will force the main relay to
            switch
            <span className="font-bold text-amber-400">
              {' '}
              {nextState}
            </span>
            .
          </p>

          <p className="mt-3 text-xs leading-5 text-slate-500">
            The action bypasses the current schedule and
            safety interlock simulation. Confirm only when
            the connected load is safe.
          </p>

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-200"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={onConfirm}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-sm font-bold text-amber-400 transition-colors hover:bg-amber-500/20"
            >
              <Power className="h-4 w-4" />
              Force Relay {nextState}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
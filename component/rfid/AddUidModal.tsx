'use client';

import { FormEvent, useState } from 'react';

import Modal from '@/component/ui/modal';
import { normalizeUid, UID_FORMAT_MESSAGE } from '@/lib/rfidUid';

export interface NewUidPayload {
  uid: string;
  label: string;
}

interface AddUidModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: NewUidPayload) => Promise<void>;
}

export default function AddUidModal({
  isOpen,
  onClose,
  onSubmit,
}: AddUidModalProps) {
  const [uid, setUid] = useState('');
  const [label, setLabel] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleClose() {
    setUid('');
    setLabel('');
    setError('');
    setIsSubmitting(false);
    onClose();
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    const normalizedUid = normalizeUid(uid);

    if (!normalizedUid) {
      setError(UID_FORMAT_MESSAGE);
      return;
    }

    setIsSubmitting(true);

    try {
      await onSubmit({
        uid: normalizedUid,
        label: label.trim(),
      });

      handleClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Gagal menambahkan UID.',
      );
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Add New UID"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-slate-500">
            UID
          </span>
          <input
            type="text"
            value={uid}
            onChange={(event) => {
              setUid(event.target.value);
              setError('');
            }}
            placeholder="e.g. 04:A1:B2:C3"
            className="h-10 rounded-lg border border-slate-700 bg-[#111a2e] px-3 text-sm text-slate-200 outline-none focus:border-cyan-500"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-slate-500">
            Label
          </span>
          <input
            type="text"
            value={label}
            onChange={(event) => setLabel(event.target.value)}
            placeholder="e.g. John Doe / Guest Card"
            className="h-10 rounded-lg border border-slate-700 bg-[#111a2e] px-3 text-sm text-slate-200 outline-none focus:border-cyan-500"
          />
        </label>

        {error && (
          <p className="text-xs text-red-400">{error}</p>
        )}

        <div className="mt-2 flex justify-end gap-3">
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg px-4 py-2 text-sm font-medium text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-200"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-lg bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Adding...' : 'Add UID'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
'use client';

import {
  Mail,
  Shield,
  UserRound,
} from 'lucide-react';

import { cn } from '@/lib/utils';
import type { SystemUser } from '@/type/settings';

interface UserManagementPanelProps {
  users: SystemUser[];
  onToggleStatus: (userId: string) => void;
}

export default function UserManagementPanel({
  users,
  onToggleStatus,
}: UserManagementPanelProps) {
  return (
    <section className="rounded-xl border border-slate-800 bg-[#0d1729] p-5">
      <div>
        <h2 className="text-lg font-semibold text-slate-100">
          User Management
        </h2>

        <p className="mt-1 text-xs text-slate-500">
          Manage dashboard operators and access levels.
        </p>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {users.map((user) => {
          const isActive =
            user.status === 'active';

          return (
            <article
              key={user.id}
              className="rounded-xl border border-slate-800 bg-[#091225] p-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-cyan-500/20 bg-cyan-500/10">
                    <UserRound className="h-5 w-5 text-cyan-400" />
                  </div>

                  <div className="min-w-0">
                    <h3 className="wrap-anywhere text-sm font-semibold text-slate-200">
                      {user.name}
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      ID: {user.id}
                    </p>
                  </div>
                </div>

                <span
                  className={cn(
                    'rounded-full border px-2 py-1 text-[9px] font-semibold',
                    isActive
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                      : 'border-slate-600 bg-slate-800 text-slate-500'
                  )}
                >
                  {isActive
                    ? 'ACTIVE'
                    : 'INACTIVE'}
                </span>
              </div>

              <div className="mt-5 space-y-3 border-t border-slate-800 pt-4">
                <div className="flex items-center gap-3 text-xs text-slate-400">
                  <Mail className="h-4 w-4 text-slate-600" />
                  <span className="wrap-anywhere">
                    {user.email}
                  </span>
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-400">
                  <Shield className="h-4 w-4 text-slate-600" />

                  <span>
                    {user.role} · {user.accessLevel}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  onToggleStatus(user.id)
                }
                className={cn(
                  'mt-5 w-full rounded-lg border px-4 py-2.5 text-xs font-semibold transition-colors',
                  isActive
                    ? 'border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20'
                    : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                )}
              >
                {isActive
                  ? 'Disable Account'
                  : 'Enable Account'}
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
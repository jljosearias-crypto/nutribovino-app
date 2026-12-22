'use client';

import React from 'react';
import { BalanceStatus, FeedGroup } from '@/lib/types';
import { GROUP_LABELS } from '@/lib/calculations';

export function StatusBadge({ status, isMaxLimit }: { status: BalanceStatus; isMaxLimit?: boolean }) {
  const styles: Record<BalanceStatus, { label: string; cls: string }> = {
    optimo: {
      label: isMaxLimit ? 'Seguro' : 'Óptimo',
      cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
    alerta: {
      label: isMaxLimit ? 'Cerca del máx.' : 'Ajustar',
      cls: 'bg-amber-50 text-amber-700 border-amber-200',
    },
    deficit: {
      label: 'Déficit',
      cls: 'bg-rose-50 text-rose-700 border-rose-200',
    },
    exceso: {
      label: 'Exceso',
      cls: 'bg-sky-50 text-sky-700 border-sky-200',
    },
    peligro: {
      label: 'Excede máx.',
      cls: 'bg-red-100 text-red-800 border-red-300 font-semibold',
    },
  };
  const s = styles[status];
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border whitespace-nowrap ${s.cls}`}>
      {s.label}
    </span>
  );
}

export function GroupBadge({ group }: { group: FeedGroup }) {
  const g = GROUP_LABELS[group];
  return (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold whitespace-nowrap"
      style={{ backgroundColor: g.bg, color: g.color }}
    >
      {group}
    </span>
  );
}

export function KpiCard({
  label,
  value,
  sub,
  icon,
  accent,
  statusDot,
}: {
  label: string;
  value: string;
  sub?: string;
  icon?: React.ReactNode;
  accent?: string;
  statusDot?: 'ok' | 'warn' | 'err' | 'neutral';
}) {
  const dotCls =
    statusDot === 'ok'
      ? 'bg-emerald-500'
      : statusDot === 'warn'
        ? 'bg-amber-500'
        : statusDot === 'err'
          ? 'bg-rose-500'
          : 'bg-slate-300';

  return (
    <div className="bg-white border border-[#E3E6DE] rounded-xl p-4 shadow-[0_1px_2px_rgba(23,32,27,0.03)] hover:border-[#CFD5C8] transition-colors">
      <div className="flex items-start justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5A665E] flex items-center gap-1.5">
          {statusDot && <span className={`w-2 h-2 rounded-full ${dotCls}`} />}
          {label}
        </span>
        {icon && (
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
            style={{ backgroundColor: accent ? `${accent}15` : '#F2F8F4', color: accent || '#1B5E3C' }}
          >
            {icon}
          </div>
        )}
      </div>
      <div className="mt-2 text-2xl font-bold tracking-tight text-[#17201B] tabular-nums">{value}</div>
      {sub && <div className="mt-1 text-xs text-[#616E66] truncate">{sub}</div>}
    </div>
  );
}

export function SectionHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-[#17201B]">{title}</h2>
        {description && <p className="text-sm text-[#5A665E] mt-0.5">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

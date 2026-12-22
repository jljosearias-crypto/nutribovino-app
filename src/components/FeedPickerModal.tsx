'use client';

import React, { useMemo, useState } from 'react';
import { X, Search, Plus, FlaskConical } from 'lucide-react';
import { FeedGroup, FeedItem } from '@/lib/types';
import { fmtNum, fmtPct, GROUP_LABELS, KCAL_EM_PER_KG_DDM } from '@/lib/calculations';
import { GroupBadge } from './ui/Badges';

interface FeedPickerModalProps {
  open: boolean;
  onClose: () => void;
  feeds: FeedItem[];
  onSelect: (feed: FeedItem) => void;
  allowedGroups?: FeedGroup[];
  initialGroup?: FeedGroup | 'ALL';
}

export function FeedPickerModal({
  open,
  onClose,
  feeds,
  onSelect,
  allowedGroups,
  initialGroup = 'ALL',
}: FeedPickerModalProps) {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<FeedGroup | 'ALL'>(initialGroup);
  const [subgroup, setSubgroup] = useState<string>('ALL');

  const availableGroups: FeedGroup[] = useMemo(
    () => allowedGroups ?? ['FF', 'FC', 'C', 'SM'],
    [allowedGroups]
  );

  const subgroups = useMemo(() => {
    const filtered = feeds.filter(
      (f) =>
        availableGroups.includes(f.group) &&
        (group === 'ALL' || f.group === group)
    );
    return Array.from(new Set(filtered.map((f) => f.subgroup))).sort();
  }, [feeds, group, availableGroups]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return feeds.filter((f) => {
      if (!availableGroups.includes(f.group)) return false;
      if (group !== 'ALL' && f.group !== group) return false;
      if (subgroup !== 'ALL' && f.subgroup !== subgroup) return false;
      if (!q) return true;
      return (
        f.name.toLowerCase().includes(q) ||
        f.species.toLowerCase().includes(q) ||
        f.subgroup.toLowerCase().includes(q) ||
        (f.notes || '').toLowerCase().includes(q)
      );
    });
  }, [feeds, group, subgroup, query, availableGroups]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]">
      <div className="bg-white rounded-2xl border border-[#E3E6DE] shadow-2xl w-full max-w-5xl max-h-[88vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E3E6DE] bg-[#FAFAF7]">
          <div>
            <h3 className="text-lg font-bold text-[#17201B]">Agregar alimento desde base bromatológica</h3>
            <p className="text-xs text-[#5A665E]">
              {filtered.length} análisis disponibles · Valores químicos en base materia seca (MS)
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-[#5A665E] hover:bg-[#ECEFE7] hover:text-[#17201B] transition-colors"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filters */}
        <div className="px-5 py-3 border-b border-[#E3E6DE] bg-white space-y-3">
          <div className="flex flex-col md:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#7A877E]" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar por nombre, especie, localidad o época (ej: avena mayo, maíz, girasol, silaje...)"
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[#D4D9CD] bg-[#FAFAF7] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B5E3C]/25 focus:border-[#1B5E3C]"
              />
            </div>
            <select
              value={subgroup}
              onChange={(e) => setSubgroup(e.target.value)}
              className="px-3 py-2 text-sm rounded-lg border border-[#D4D9CD] bg-white focus:outline-none focus:ring-2 focus:ring-[#1B5E3C]/25 focus:border-[#1B5E3C]"
            >
              <option value="ALL">Todos los subgrupos</option>
              {subgroups.map((sg) => (
                <option key={sg} value={sg}>
                  {sg}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => {
                setGroup('ALL');
                setSubgroup('ALL');
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors border ${
                group === 'ALL'
                  ? 'bg-[#1B5E3C] text-white border-[#1B5E3C]'
                  : 'bg-white text-[#4A554E] border-[#D4D9CD] hover:bg-[#F2F8F4]'
              }`}
            >
              Todos
            </button>
            {availableGroups.map((g) => (
              <button
                key={g}
                onClick={() => {
                  setGroup(g);
                  setSubgroup('ALL');
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors border ${
                  group === g
                    ? 'bg-[#1B5E3C] text-white border-[#1B5E3C]'
                    : 'bg-white text-[#4A554E] border-[#D4D9CD] hover:bg-[#F2F8F4]'
                }`}
              >
                {GROUP_LABELS[g].full}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="flex-1 overflow-auto">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 bg-[#F5F6F2] text-[11px] font-semibold uppercase tracking-wide text-[#526058] border-b border-[#E3E6DE]">
              <tr>
                <th className="py-2.5 px-4">Grupo</th>
                <th className="py-2.5 px-3">Alimento / Procedencia</th>
                <th className="py-2.5 px-2.5 text-right">MS</th>
                <th className="py-2.5 px-2.5 text-right">DMS</th>
                <th className="py-2.5 px-2.5 text-right">EM/kg MS</th>
                <th className="py-2.5 px-2.5 text-right">PB</th>
                <th className="py-2.5 px-2.5 text-right">Ca</th>
                <th className="py-2.5 px-2.5 text-right">P</th>
                <th className="py-2.5 px-2.5 text-right">FDN</th>
                <th className="py-2.5 px-4 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEFE8] text-sm">
              {filtered.map((f) => {
                const emKgMs = f.group === 'SM' ? 0 : f.dms * KCAL_EM_PER_KG_DDM;
                return (
                  <tr
                    key={f.id}
                    className="hover:bg-[#F2F8F4]/70 transition-colors group"
                  >
                    <td className="py-2.5 px-4 align-top">
                      <GroupBadge group={f.group} />
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-[#17201B] flex items-center gap-1.5">
                        {f.name}
                        {f.isCustom && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-medium px-1.5 py-0.5 rounded bg-violet-50 text-violet-700 border border-violet-200">
                            <FlaskConical className="w-2.5 h-2.5" /> Propio
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-[#647068]">
                        {f.subgroup} · {f.species}
                        {f.notes ? ` · ${f.notes}` : ''}
                      </div>
                    </td>
                    <td className="py-2.5 px-2.5 text-right tabular-nums text-[#2A342E]">{fmtPct(f.ms, 1)}</td>
                    <td className="py-2.5 px-2.5 text-right tabular-nums text-[#2A342E]">
                      {f.group === 'SM' ? '—' : fmtPct(f.dms, 1)}
                    </td>
                    <td className="py-2.5 px-2.5 text-right tabular-nums font-medium text-[#1B5E3C]">
                      {f.group === 'SM' ? '—' : fmtNum(emKgMs, 2)}
                    </td>
                    <td className="py-2.5 px-2.5 text-right tabular-nums text-[#2A342E]">{fmtPct(f.pb, 1)}</td>
                    <td className="py-2.5 px-2.5 text-right tabular-nums text-[#5A665E]">{fmtPct(f.ca, 2)}</td>
                    <td className="py-2.5 px-2.5 text-right tabular-nums text-[#5A665E]">{fmtPct(f.p, 2)}</td>
                    <td className="py-2.5 px-2.5 text-right tabular-nums text-[#5A665E]">
                      {f.fdn !== null ? fmtPct(f.fdn, 1) : '—'}
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <button
                        onClick={() => {
                          onSelect(f);
                          onClose();
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#1B5E3C] text-white hover:bg-[#144A2F] transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" /> Agregar
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-sm text-[#647068]">
                    No se encontraron alimentos con ese criterio de búsqueda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

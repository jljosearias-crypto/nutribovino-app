'use client';

import React, { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  Download,
  Trash2,
  FlaskConical,
  X,
} from 'lucide-react';
import { FeedGroup, FeedItem } from '@/lib/types';
import { fmtNum, fmtPct, GROUP_LABELS, KCAL_EM_PER_KG_DDM } from '@/lib/calculations';
import { exportFeedsTemplateExcel } from '@/lib/excel-io';
import { GroupBadge, SectionHeader } from './ui/Badges';

interface FeedsDbTabProps {
  feeds: FeedItem[];
  onAddToDiet: (feed: FeedItem) => void;
  onAddCustomFeed: (feed: FeedItem) => void;
  onDeleteCustomFeed: (id: string) => void;
}

export function FeedsDbTab({
  feeds,
  onAddToDiet,
  onAddCustomFeed,
  onDeleteCustomFeed,
}: FeedsDbTabProps) {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<FeedGroup | 'ALL'>('ALL');
  const [subgroup, setSubgroup] = useState('ALL');
  const [onlyCustom, setOnlyCustom] = useState(false);
  const [creating, setCreating] = useState(false);
  const [selected, setSelected] = useState<FeedItem | null>(null);

  // Formulario nuevo alimento propio
  const [draft, setDraft] = useState({
    group: 'C' as FeedGroup,
    subgroup: 'Granos de Cereales Secos',
    species: 'Propio',
    name: '',
    ms: 88,
    dms: 84,
    pb: 10,
    ca: 0.05,
    p: 0.3,
    monensin: 0,
    fdn: '',
    starch: '',
    notes: '',
  });

  const subgroups = useMemo(() => {
    const base = feeds.filter((f) => group === 'ALL' || f.group === group);
    return Array.from(new Set(base.map((f) => f.subgroup))).sort();
  }, [feeds, group]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return feeds.filter((f) => {
      if (onlyCustom && !f.isCustom) return false;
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
  }, [feeds, query, group, subgroup, onlyCustom]);

  const handleSaveCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.name.trim()) return;
    const newFeed: FeedItem = {
      id: `custom-${Date.now()}`,
      group: draft.group,
      subgroup: draft.subgroup.trim() || 'Propio',
      species: draft.species.trim() || 'Propio',
      name: draft.name.trim(),
      ms: Math.max(0.01, draft.ms / 100),
      dms: draft.group === 'SM' ? 0 : Math.max(0, draft.dms / 100),
      pb: Math.max(0, draft.pb / 100),
      ca: Math.max(0, draft.ca / 100),
      p: Math.max(0, draft.p / 100),
      monensin: draft.group === 'SM' ? Math.max(0, draft.monensin / 100) : 0,
      pbs: null,
      cnes: null,
      cnesPbs: null,
      starch: draft.starch !== '' ? parseFloat(draft.starch) / 100 : null,
      fdn: draft.fdn !== '' ? parseFloat(draft.fdn) / 100 : null,
      fat: null,
      nh3: null,
      ph: null,
      notes: draft.notes.trim() || 'Análisis propio cargado por el usuario',
      source: 'Establecimiento propio',
      isCustom: true,
    };
    onAddCustomFeed(newFeed);
    setCreating(false);
    setDraft((d) => ({ ...d, name: '', notes: '' }));
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Base Bromatológica Estándar"
        description={`${feeds.length} análisis químicos regionales reales (sudoeste bonaerense y Balcarce) + sus análisis de laboratorio propios.`}
        actions={
          <>
            <button
              onClick={exportFeedsTemplateExcel}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white border border-[#D4D9CD] text-[#334038] hover:bg-[#F2F8F4] transition-colors"
            >
              <Download className="w-3.5 h-3.5" /> Plantilla Excel
            </button>
            <button
              onClick={() => setCreating(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#1B5E3C] text-white hover:bg-[#144A2F] transition-colors shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" /> Nuevo Alimento Propio
            </button>
          </>
        }
      />

      {/* Filter Bar */}
      <div className="bg-white border border-[#E3E6DE] rounded-2xl p-4 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#7A877E]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar alimento, localidad, época o característica..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[#D4D9CD] bg-[#FAFAF7] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B5E3C]/25"
            />
          </div>
          <select
            value={subgroup}
            onChange={(e) => setSubgroup(e.target.value)}
            className="px-3 py-2 text-sm rounded-lg border border-[#D4D9CD] bg-white"
          >
            <option value="ALL">Todos los subgrupos</option>
            {subgroups.map((sg) => (
              <option key={sg} value={sg}>
                {sg}
              </option>
            ))}
          </select>
          <label className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#4A554E] bg-[#FAFAF7] border border-[#D4D9CD] rounded-lg cursor-pointer whitespace-nowrap">
            <input
              type="checkbox"
              checked={onlyCustom}
              onChange={(e) => setOnlyCustom(e.target.checked)}
              className="accent-[#1B5E3C]"
            />
            Solo propios
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['ALL', 'FF', 'FC', 'C', 'SM'] as const).map((g) => (
            <button
              key={g}
              onClick={() => {
                setGroup(g);
                setSubgroup('ALL');
              }}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                group === g
                  ? 'bg-[#1B5E3C] text-white border-[#1B5E3C]'
                  : 'bg-white text-[#4A554E] border-[#D4D9CD] hover:bg-[#F2F8F4]'
              }`}
            >
              {g === 'ALL' ? `Todos (${feeds.length})` : `${GROUP_LABELS[g].short} (${feeds.filter((f) => f.group === g).length})`}
            </button>
          ))}
          <span className="ml-auto text-xs text-[#647068]">Mostrando {filtered.length}</span>
        </div>
      </div>

      {/* Main Table + Detail Drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
        <div className={`${selected ? 'lg:col-span-2' : 'lg:col-span-3'} bg-white border border-[#E3E6DE] rounded-2xl overflow-hidden shadow-sm`}>
          <div className="max-h-[580px] overflow-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="sticky top-0 bg-[#F5F6F2] text-[10px] font-semibold uppercase tracking-wide text-[#526058] border-b border-[#E3E6DE]">
                <tr>
                  <th className="py-2.5 px-4">Grupo</th>
                  <th className="py-2.5 px-3">Alimento</th>
                  <th className="py-2.5 px-2.5 text-right">MS</th>
                  <th className="py-2.5 px-2.5 text-right">DMS</th>
                  <th className="py-2.5 px-2.5 text-right">EM/kg MS</th>
                  <th className="py-2.5 px-2.5 text-right">PB</th>
                  <th className="py-2.5 px-2.5 text-right">Ca</th>
                  <th className="py-2.5 px-2.5 text-right">P</th>
                  <th className="py-2.5 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEFE8]">
                {filtered.map((f) => {
                  const emKg = f.group === 'SM' ? 0 : f.dms * KCAL_EM_PER_KG_DDM;
                  const active = selected?.id === f.id;
                  return (
                    <tr
                      key={f.id}
                      onClick={() => setSelected(f)}
                      className={`cursor-pointer transition-colors ${active ? 'bg-[#E4F2EA]/70' : 'hover:bg-[#F2F8F4]/50'}`}
                    >
                      <td className="py-2.5 px-4"><GroupBadge group={f.group} /></td>
                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-[#17201B] text-[13px] flex items-center gap-1.5">
                          {f.name}
                          {f.isCustom && <FlaskConical className="w-3.5 h-3.5 text-violet-600 shrink-0" />}
                        </div>
                        <div className="text-[11px] text-[#647068]">
                          {f.subgroup} · {f.species}
                        </div>
                      </td>
                      <td className="py-2.5 px-2.5 text-right tabular-nums text-xs">{fmtPct(f.ms, 1)}</td>
                      <td className="py-2.5 px-2.5 text-right tabular-nums text-xs">{f.group === 'SM' ? '—' : fmtPct(f.dms, 1)}</td>
                      <td className="py-2.5 px-2.5 text-right tabular-nums text-xs font-semibold text-[#1B5E3C]">
                        {f.group === 'SM' ? '—' : fmtNum(emKg, 2)}
                      </td>
                      <td className="py-2.5 px-2.5 text-right tabular-nums text-xs">{fmtPct(f.pb, 1)}</td>
                      <td className="py-2.5 px-2.5 text-right tabular-nums text-xs text-[#647068]">{fmtPct(f.ca, 2)}</td>
                      <td className="py-2.5 px-2.5 text-right tabular-nums text-xs text-[#647068]">{fmtPct(f.p, 2)}</td>
                      <td className="py-2.5 px-4 text-right whitespace-nowrap">
                        <button
                          onClick={(ev) => {
                            ev.stopPropagation();
                            onAddToDiet(f);
                          }}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold bg-[#F2F8F4] text-[#1B5E3C] border border-[#CFE3D6] hover:bg-[#1B5E3C] hover:text-white transition-colors"
                        >
                          <Plus className="w-3 h-3" /> Dieta
                        </button>
                        {f.isCustom && (
                          <button
                            onClick={(ev) => {
                              ev.stopPropagation();
                              onDeleteCustomFeed(f.id);
                              if (selected?.id === f.id) setSelected(null);
                            }}
                            className="ml-1.5 p-1 rounded-lg text-rose-600 hover:bg-rose-50"
                            title="Eliminar alimento propio"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Inspector panel */}
        {selected && (
          <div className="bg-white border border-[#E3E6DE] rounded-2xl p-5 shadow-sm sticky top-4 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <GroupBadge group={selected.group} />
                <h3 className="text-base font-bold text-[#17201B] mt-2">{selected.name}</h3>
                <p className="text-xs text-[#647068]">
                  {selected.subgroup} · {selected.species}
                </p>
              </div>
              <button onClick={() => setSelected(null)} className="p-1 text-[#7A877E] hover:text-[#17201B]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                ['Materia Seca', fmtPct(selected.ms, 1)],
                ['Digestibilidad MS', selected.group === 'SM' ? '—' : fmtPct(selected.dms, 1)],
                ['EM (Mcal/kg MS)', selected.group === 'SM' ? '—' : fmtNum(selected.dms * KCAL_EM_PER_KG_DDM, 2)],
                ['ENL (Mcal/kg MS)', selected.group === 'SM' ? '—' : fmtNum((selected.dms * KCAL_EM_PER_KG_DDM) / 1.66, 2)],
                ['Proteína Bruta', fmtPct(selected.pb, 2)],
                ['Calcio', fmtPct(selected.ca, 3)],
                ['Fósforo', fmtPct(selected.p, 3)],
                ['FDN', selected.fdn !== null ? fmtPct(selected.fdn, 1) : 'S/D'],
                ['Almidón', selected.starch !== null ? fmtPct(selected.starch, 1) : 'S/D'],
                ['PB Soluble', selected.pbs !== null ? fmtPct(selected.pbs, 1) : 'S/D'],
                ['CNES (azúcares)', selected.cnes !== null ? fmtPct(selected.cnes, 1) : 'S/D'],
                ['CNES / PBS', selected.cnesPbs !== null ? fmtNum(selected.cnesPbs, 2) : 'S/D'],
                ['Grasa', selected.fat !== null ? fmtPct(selected.fat, 1) : 'S/D'],
                ['pH (silaje)', selected.ph !== null ? fmtNum(selected.ph, 2) : 'S/D'],
                ['NH₃/N total', selected.nh3 !== null ? fmtPct(selected.nh3, 1) : 'S/D'],
                ['Monensina', selected.monensin > 0 ? fmtPct(selected.monensin, 1) : '—'],
              ].map(([k, v]) => (
                <div key={k} className="rounded-lg bg-[#F5F6F2] px-2.5 py-2 flex items-center justify-between gap-2">
                  <span className="text-[#5A665E]">{k}</span>
                  <span className="font-bold text-[#17201B] tabular-nums">{v}</span>
                </div>
              ))}
            </div>

            {selected.notes && (
              <div className="text-xs bg-[#FAFAF7] border border-[#E3E6DE] rounded-xl p-3 text-[#4A554E]">
                <strong>Observaciones / época:</strong> {selected.notes}
              </div>
            )}

            <button
              onClick={() => onAddToDiet(selected)}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#1B5E3C] text-white hover:bg-[#144A2F] transition-colors"
            >
              <Plus className="w-4 h-4" /> Agregar a la dieta actual
            </button>
          </div>
        )}
      </div>

      {/* Create custom feed modal */}
      {creating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]">
          <form
            onSubmit={handleSaveCustom}
            className="bg-white rounded-2xl border border-[#E3E6DE] shadow-2xl w-full max-w-lg overflow-hidden"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E3E6DE] bg-[#FAFAF7]">
              <h3 className="text-base font-bold text-[#17201B]">Nuevo alimento / análisis propio</h3>
              <button type="button" onClick={() => setCreating(false)} className="p-1 text-[#647068]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 grid grid-cols-2 gap-3 text-xs">
              <label className="col-span-2 text-[#4A554E] font-medium">
                Nombre del alimento *
                <input
                  required
                  type="text"
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  placeholder="Ej: Silaje de maíz lote El Bajo 2026"
                  className="mt-1 w-full px-3 py-2 text-sm rounded-lg border border-[#D4D9CD]"
                />
              </label>
              <label className="text-[#4A554E] font-medium">
                Grupo
                <select
                  value={draft.group}
                  onChange={(e) => setDraft({ ...draft, group: e.target.value as FeedGroup })}
                  className="mt-1 w-full px-3 py-2 text-sm rounded-lg border border-[#D4D9CD] bg-white"
                >
                  <option value="FF">Forraje Fresco (FF)</option>
                  <option value="FC">Forraje Conservado (FC)</option>
                  <option value="C">Concentrado (C)</option>
                  <option value="SM">Suplemento Mineral (SM)</option>
                </select>
              </label>
              <label className="text-[#4A554E] font-medium">
                Subgrupo
                <input
                  type="text"
                  value={draft.subgroup}
                  onChange={(e) => setDraft({ ...draft, subgroup: e.target.value })}
                  className="mt-1 w-full px-3 py-2 text-sm rounded-lg border border-[#D4D9CD]"
                />
              </label>
              <label className="text-[#4A554E] font-medium">
                MS (%)
                <input
                  type="number"
                  step={0.1}
                  value={draft.ms}
                  onChange={(e) => setDraft({ ...draft, ms: parseFloat(e.target.value) || 0 })}
                  className="mt-1 w-full px-3 py-2 text-sm rounded-lg border border-[#D4D9CD] tabular-nums"
                />
              </label>
              <label className="text-[#4A554E] font-medium">
                DMS (%)
                <input
                  type="number"
                  step={0.1}
                  disabled={draft.group === 'SM'}
                  value={draft.dms}
                  onChange={(e) => setDraft({ ...draft, dms: parseFloat(e.target.value) || 0 })}
                  className="mt-1 w-full px-3 py-2 text-sm rounded-lg border border-[#D4D9CD] tabular-nums disabled:opacity-40"
                />
              </label>
              <label className="text-[#4A554E] font-medium">
                PB (%)
                <input
                  type="number"
                  step={0.1}
                  value={draft.pb}
                  onChange={(e) => setDraft({ ...draft, pb: parseFloat(e.target.value) || 0 })}
                  className="mt-1 w-full px-3 py-2 text-sm rounded-lg border border-[#D4D9CD] tabular-nums"
                />
              </label>
              <label className="text-[#4A554E] font-medium">
                Calcio (%)
                <input
                  type="number"
                  step={0.01}
                  value={draft.ca}
                  onChange={(e) => setDraft({ ...draft, ca: parseFloat(e.target.value) || 0 })}
                  className="mt-1 w-full px-3 py-2 text-sm rounded-lg border border-[#D4D9CD] tabular-nums"
                />
              </label>
              <label className="text-[#4A554E] font-medium">
                Fósforo (%)
                <input
                  type="number"
                  step={0.01}
                  value={draft.p}
                  onChange={(e) => setDraft({ ...draft, p: parseFloat(e.target.value) || 0 })}
                  className="mt-1 w-full px-3 py-2 text-sm rounded-lg border border-[#D4D9CD] tabular-nums"
                />
              </label>
              <label className="text-[#4A554E] font-medium">
                FDN (%) opcional
                <input
                  type="number"
                  step={0.1}
                  value={draft.fdn}
                  onChange={(e) => setDraft({ ...draft, fdn: e.target.value })}
                  className="mt-1 w-full px-3 py-2 text-sm rounded-lg border border-[#D4D9CD] tabular-nums"
                />
              </label>
              <label className="col-span-2 text-[#4A554E] font-medium">
                Notas / procedencia
                <input
                  type="text"
                  value={draft.notes}
                  onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
                  placeholder="Fecha de muestreo, laboratorio, estado fenológico..."
                  className="mt-1 w-full px-3 py-2 text-sm rounded-lg border border-[#D4D9CD]"
                />
              </label>
            </div>
            <div className="px-5 py-3.5 border-t border-[#E3E6DE] bg-[#FAFAF7] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCreating(false)}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold text-[#526058] hover:bg-[#EAECE6]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#1B5E3C] text-white hover:bg-[#144A2F]"
              >
                Guardar en base propia
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

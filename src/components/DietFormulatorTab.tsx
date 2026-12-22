'use client';

import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  Wand2,
  CheckCircle2,
  AlertCircle,
  Package,
  Layers,
  Info,
  Sparkles,
  X,
} from 'lucide-react';
import {
  ActiveRequirement,
  DietAnalysis,
  DietEntry,
  DietFormMode,
  FeedGroup,
  FeedItem,
  SolverResult,
} from '@/lib/types';
import {
  fmtNum,
  GROUP_LABELS,
} from '@/lib/calculations';
import {
  CURRENCY_META,
  DEFAULT_GLOBAL_SETTINGS,
  formatCostPerMass,
  formatMassNumber,
  formatMoney,
  getUiText,
  GlobalSettings,
  massUnit,
  microUnit,
  toDisplayMass,
  toDisplayMicro,
  fromDisplayMass,
} from '@/lib/i18n';
import { GroupBadge, SectionHeader, StatusBadge } from './ui/Badges';
import { FeedPickerModal } from './FeedPickerModal';

interface DietFormulatorTabProps {
  requirement: ActiveRequirement;
  entries: DietEntry[];
  analysis: DietAnalysis;
  feeds: FeedItem[];
  formMode: DietFormMode;
  settings?: GlobalSettings;
  solverResult?: SolverResult | null;
  onDismissSolver?: () => void;
  onOptimizeLP?: () => void;
  onFormModeChange: (m: DietFormMode) => void;
  onAddFeed: (feed: FeedItem) => void;
  onUpdateEntry: (uid: string, patch: Partial<DietEntry>) => void;
  onRemoveEntry: (uid: string) => void;
  onAutoBalance: (lockMinima: boolean) => void;
  onClearDiet: () => void;
}

export function DietFormulatorTab({
  requirement,
  entries,
  analysis,
  feeds,
  formMode,
  settings = DEFAULT_GLOBAL_SETTINGS,
  solverResult,
  onDismissSolver,
  onOptimizeLP,
  onFormModeChange,
  onAddFeed,
  onUpdateEntry,
  onRemoveEntry,
  onAutoBalance,
  onClearDiet,
}: DietFormulatorTabProps) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerGroup, setPickerGroup] = useState<FeedGroup | 'ALL'>('ALL');
  const [lockMinima, setLockMinima] = useState(false);
  const [batchKg, setBatchKg] = useState(1000);
  const [editingQuality, setEditingQuality] = useState<string | null>(null);
  const txt = getUiText(settings.locale).formulator;
  const mUnit = massUnit(settings);
  const uUnit = microUnit(settings);

  const visibleGroups: FeedGroup[] =
    formMode === 'balanceado' ? ['C', 'SM'] : ['FF', 'FC', 'C', 'SM'];

  const openPickerFor = (g: FeedGroup | 'ALL') => {
    setPickerGroup(g);
    setPickerOpen(true);
  };

  const concEntries = analysis.entries.filter((e) => e.group === 'C' || e.group === 'SM');

  const consignas = [
    {
      label: 'Verdeo / Pastura ≥ 30% MS (pastoril)',
      value: `${fmtNum(analysis.pctVerdeoOPasturaMs, 1)}%`,
      ok: analysis.pctVerdeoOPasturaMs >= 30,
    },
    {
      label: 'Grano de Cebada ≥ 10% MS',
      value: `${fmtNum(analysis.pctCebadaGranoMs, 1)}%`,
      ok: analysis.pctCebadaGranoMs >= 10,
    },
    {
      label: 'Reserva fibrosa (Heno/Silaje) ≥ 10% MS',
      value: `${fmtNum(analysis.pctReservaFibrosaMs, 1)}%`,
      ok: analysis.pctReservaFibrosaMs >= 10,
    },
    {
      label: 'Relación Ca:P ≥ 1,2:1',
      value: analysis.relacionCaP ? `${fmtNum(analysis.relacionCaP, 2)}:1` : '—',
      ok: analysis.relacionCaP !== null && analysis.relacionCaP >= 1.2,
    },
  ];

  return (
    <div className="space-y-5">
      <SectionHeader
        title={txt.title}
        description={txt.subtitle}
        actions={
          <>
            <div className="inline-flex p-1 rounded-xl bg-[#EAECE6] border border-[#DCE0D6]">
              <button
                onClick={() => onFormModeChange('dieta')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  formMode === 'dieta' ? 'bg-white text-[#1B5E3C] shadow-sm' : 'text-[#5A665E]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" /> {txt.fullDiet}
              </button>
              <button
                onClick={() => onFormModeChange('balanceado')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  formMode === 'balanceado' ? 'bg-white text-[#1B5E3C] shadow-sm' : 'text-[#5A665E]'
                }`}
              >
                <Package className="w-3.5 h-3.5" /> {txt.balancedFeed}
              </button>
            </div>
            {onOptimizeLP && (
              <button
                onClick={onOptimizeLP}
                disabled={entries.length === 0 || requirement.cms <= 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold bg-[#123D27] text-white hover:bg-[#0D2E1D] disabled:opacity-40 transition-colors shadow-sm"
                title="Programación Lineal (Simplex)"
              >
                <Sparkles className="w-3.5 h-3.5" /> {txt.optimizeLP}
              </button>
            )}
            <button
              onClick={() => onAutoBalance(lockMinima)}
              disabled={entries.length === 0 || requirement.cms <= 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#1B5E3C] text-white hover:bg-[#144A2F] disabled:opacity-40 transition-colors shadow-sm"
            >
              <Wand2 className="w-3.5 h-3.5" /> {txt.autoAdjust}
            </button>
            <button
              onClick={() => openPickerFor(formMode === 'balanceado' ? 'C' : 'ALL')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-white border border-[#1B5E3C] text-[#1B5E3C] hover:bg-[#F2F8F4] transition-colors"
            >
              <Plus className="w-3.5 h-3.5" /> {txt.addFeed}
            </button>
          </>
        }
      />

      {/* LP Solver Result Banner */}
      {solverResult && (
        <div
          className={`rounded-2xl border p-4 text-xs flex items-start justify-between gap-3 shadow-sm ${
            solverResult.feasible
              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
              : 'bg-amber-50 border-amber-300 text-amber-950'
          }`}
        >
          <div className="space-y-1.5 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              {solverResult.feasible ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
              )}
              <strong className="text-[13px]">
                {solverResult.feasible ? txt.solverOkTitle : txt.solverWarnTitle}
              </strong>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/80 border border-current/20 font-semibold">
                Simplex · {solverResult.iterations} iter.
              </span>
            </div>
            <p className="opacity-90">{solverResult.message}</p>
            <div className="flex flex-wrap items-center gap-4 pt-1 tabular-nums">
              <span>
                {txt.solverBefore}: <strong>{formatMoney(solverResult.previousCostDay, settings)}</strong>/d
              </span>
              <span>
                {txt.solverAfter}: <strong className="text-[#123D27]">{formatMoney(solverResult.optimizedCostDay, settings)}</strong>/d
              </span>
              {solverResult.savingsDay > 0.0005 && (
                <span className="text-emerald-800 font-bold">
                  {txt.solverSavings}: {formatMoney(solverResult.savingsDay, settings)}/cab/d ({fmtNum(solverResult.savingsPct, 1)}%)
                </span>
              )}
            </div>
            {solverResult.issues.length > 0 && (
              <ul className="mt-2 space-y-1 bg-white/70 rounded-xl p-2.5 border border-amber-200">
                {solverResult.issues.map((iss) => (
                  <li key={iss.nutrient} className="flex flex-wrap justify-between gap-2 text-[11px]">
                    <span className="font-semibold text-amber-950">{iss.label}</span>
                    <span className="tabular-nums text-rose-700 font-semibold">
                      Logrado: {fmtNum(iss.achieved, 2)} / Req.: {fmtNum(iss.required, 2)} {iss.unit} (faltan {fmtNum(iss.deficit, 2)})
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {onDismissSolver && (
            <button
              onClick={onDismissSolver}
              className="p-1 rounded-lg hover:bg-black/5 shrink-0"
              aria-label={txt.solverClose}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {/* Sticky Live Balance Strip */}
      <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border border-[#CFD7C9] rounded-2xl p-3.5 shadow-[0_6px_20px_rgba(23,32,27,0.06)]">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {analysis.balances
            .filter((b) =>
              requirement.mode === 'leche' && requirement.subMode === 'lactancia'
                ? ['cms', 'pb', 'em', 'enl', 'ca', 'p'].includes(b.key)
                : ['cms', 'pb', 'em', 'ca', 'p', 'urea'].includes(b.key)
            )
            .map((b) => (
              <div
                key={b.key}
                className="rounded-xl px-3 py-2 border border-[#E6EAE1] bg-[#FAFAF7] flex flex-col justify-between"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#5A665E]">
                    {b.key === 'cms'
                      ? 'MS'
                      : b.key === 'pb'
                        ? 'PB'
                        : b.key === 'em'
                          ? 'EM'
                          : b.key === 'enl'
                            ? 'ENL'
                            : b.key === 'ca'
                              ? 'Ca'
                              : b.key === 'p'
                                ? 'P'
                                : 'Urea máx'}
                  </span>
                  <StatusBadge status={b.status} isMaxLimit={b.isMaxLimit} />
                </div>
                <div className="mt-1 flex items-baseline justify-between gap-1">
                  <span className="text-sm font-bold text-[#17201B] tabular-nums">
                    {b.key === 'ca' || b.key === 'p' || b.key === 'urea'
                      ? fmtNum(toDisplayMicro(b.ofrecido, settings), b.key === 'urea' ? 0 : 1)
                      : b.key === 'em' || b.key === 'enl'
                        ? fmtNum(b.ofrecido, 2)
                        : formatMassNumber(b.ofrecido, settings, 2)}
                  </span>
                  <span className="text-[11px] text-[#647068] tabular-nums">
                    / {b.key === 'ca' || b.key === 'p' || b.key === 'urea'
                      ? fmtNum(toDisplayMicro(b.requerido, settings), b.key === 'urea' ? 0 : 1)
                      : b.key === 'em' || b.key === 'enl'
                        ? fmtNum(b.requerido, 2)
                        : formatMassNumber(b.requerido, settings, 2)}
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between text-[10px] tabular-nums">
                  <span
                    className={
                      b.isMaxLimit
                        ? b.balance < 0
                          ? 'text-red-700 font-semibold'
                          : 'text-emerald-700'
                        : b.balance < -0.001
                          ? 'text-rose-700 font-semibold'
                          : 'text-emerald-700 font-medium'
                    }
                  >
                    {b.isMaxLimit
                      ? b.balance >= 0
                        ? `Margen ${fmtNum(toDisplayMicro(b.balance, settings), 0)} ${uUnit}`
                        : `Excede ${fmtNum(toDisplayMicro(Math.abs(b.balance), settings), 0)} ${uUnit}`
                      : `${b.balance >= 0 ? '+' : ''}${
                          b.key === 'ca' || b.key === 'p'
                            ? fmtNum(toDisplayMicro(b.balance, settings), 0)
                            : b.key === 'em' || b.key === 'enl'
                              ? fmtNum(b.balance, 2)
                              : formatMassNumber(b.balance, settings, 2)
                        }`}
                  </span>
                  <span className="text-[#728077]">{fmtNum(b.pctCobertura, 0)}%</span>
                </div>
              </div>
            ))}
        </div>

        <div className="mt-2.5 pt-2 border-t border-[#ECEFE7] flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-3 text-[#4A554E]">
            <span>
              Costo/cab/día:{' '}
              <strong className="text-[#1B5E3C] tabular-nums">{formatMoney(analysis.total.costoCabDia, settings)}</strong>
            </span>
            {requirement.mode === 'leche' && requirement.subMode === 'lactancia' ? (
              <span>
                Costo/L leche:{' '}
                <strong className="text-[#17201B] tabular-nums">
                  {analysis.costoPorLitroLeche ? formatMoney(analysis.costoPorLitroLeche, settings) : '—'}
                </strong>
              </span>
            ) : (
              <span>
                Costo/{mUnit} carne:{' '}
                <strong className="text-[#17201B] tabular-nums">
                  {analysis.costoPorKgCarne ? formatCostPerMass(analysis.costoPorKgCarne, settings) : '—'}
                </strong>
              </span>
            )}
            <span>
              Forraje / Conc.:{' '}
              <strong className="tabular-nums text-[#17201B]">
                {fmtNum(analysis.pctForrajeMs, 0)}% / {fmtNum(analysis.pctConcentradoMs, 0)}%
              </strong>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-1.5 text-[11px] text-[#526058] cursor-pointer">
              <input
                type="checkbox"
                checked={lockMinima}
                onChange={(e) => setLockMinima(e.target.checked)}
                className="accent-[#1B5E3C] rounded"
              />
              {txt.lockMinima}
            </label>
            {entries.length > 0 && (
              <button
                onClick={onClearDiet}
                className="text-[11px] font-medium text-rose-700 hover:underline"
              >
                {txt.clearDiet}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mode note for Alimento Balanceado */}
      {formMode === 'balanceado' && (
        <div className="bg-[#EEF4FA] border border-[#CFE0EF] rounded-xl p-3.5 text-xs text-[#214563] flex items-start gap-2.5">
          <Info className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <strong>Modo Alimento Balanceado (Paso 5 de la Hoja de Ruta):</strong> Utilice exclusivamente concentrados energéticos, proteicos y suplementos minerales. Verifique en <em>Balance Nutricional</em> que la concentración ofrecida iguale o supere ligeramente la requerida por la categoría.
          </div>
        </div>
      )}

      {/* Groups */}
      <div className="space-y-4">
        {visibleGroups.map((g) => {
          const groupEntries = analysis.entries.filter((e) => e.group === g);
          const gt = analysis.byGroup[g];
          const meta = GROUP_LABELS[g];
          const maxSlider = g === 'SM' ? 1.0 : g === 'FF' ? 60 : g === 'FC' ? 40 : 18;
          const stepVal = g === 'SM' ? 0.005 : 0.1;

          return (
            <div key={g} className="bg-white border border-[#E3E6DE] rounded-2xl overflow-hidden shadow-sm">
              <div className="px-4 py-3 border-b border-[#E3E6DE] bg-[#FAFAF7] flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <GroupBadge group={g} />
                  <h3 className="text-sm font-bold text-[#17201B]">{meta.full}</h3>
                  <span className="text-xs text-[#647068]">
                    ({groupEntries.length} {groupEntries.length === 1 ? 'ingrediente' : 'ingredientes'})
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  {groupEntries.length > 0 && (
                    <div className="hidden sm:flex items-center gap-3 text-xs text-[#4A554E] tabular-nums">
                      <span>MS: <strong>{formatMassNumber(gt.kgMs, settings, 2)}</strong> {mUnit}</span>
                      <span>PB: <strong>{formatMassNumber(gt.kgPb, settings, 2)}</strong> {mUnit}</span>
                      {g !== 'SM' && <span>EM: <strong>{fmtNum(gt.mcalEm, 2)}</strong> Mcal</span>}
                      <span>Costo: <strong className="text-[#1B5E3C]">{formatMoney(gt.costoCabDia, settings)}</strong>/d</span>
                    </div>
                  )}
                  <button
                    onClick={() => openPickerFor(g)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-white border border-[#D4D9CD] text-[#1B5E3C] hover:bg-[#F2F8F4] hover:border-[#1B5E3C] transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" /> Añadir
                  </button>
                </div>
              </div>

              {groupEntries.length === 0 ? (
                <div className="px-4 py-6 text-center text-xs text-[#728077]">
                  Sin ingredientes cargados en {meta.short}.{' '}
                  <button onClick={() => openPickerFor(g)} className="text-[#1B5E3C] font-semibold hover:underline">
                    Seleccionar de la base bromatológica
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead className="bg-[#F5F6F2]/80 text-[10px] font-semibold uppercase tracking-wide text-[#526058] border-b border-[#ECEFE7]">
                      <tr>
                        <th className="py-2 px-4 min-w-[210px]">Alimento</th>
                        <th className="py-2 px-2 min-w-[185px]">Consumo Tal Cual ({mUnit}/cab/d)</th>
                        <th className="py-2 px-2 text-right">MS %</th>
                        <th className="py-2 px-2 text-right">{mUnit} MS</th>
                        <th className="py-2 px-2 text-right">PB ({mUnit})</th>
                        <th className="py-2 px-2 text-right">{g === 'SM' ? 'Urea/Mon.' : 'EM (Mcal)'}</th>
                        <th className="py-2 px-2 text-right">Ca / P ({uUnit})</th>
                        <th className="py-2 px-2 text-right">% MS</th>
                        <th className="py-2 px-2 text-right">{CURRENCY_META[settings.currency].symbol}/cab/d</th>
                        <th className="py-2 px-3 text-right">Acc.</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ECEFE8]">
                      {groupEntries.map((e) => {
                        const isOpen = editingQuality === e.uid;
                        return (
                          <React.Fragment key={e.uid}>
                            <tr className="hover:bg-[#F5F8F5] transition-colors">
                              <td className="py-2.5 px-4 align-middle">
                                <div className="font-semibold text-[#17201B] text-[13px] leading-tight flex flex-wrap items-center gap-1.5">
                                  <span>{e.name}</span>
                                  {e.maxPctMs !== undefined && e.maxPctMs < 100 && (
                                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                                      máx {e.maxPctMs}% MS
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] text-[#647068] flex items-center gap-2 mt-0.5">
                                  <span>{e.subgroup}</span>
                                  <button
                                    onClick={() => setEditingQuality(isOpen ? null : e.uid)}
                                    className="text-[#1B5E3C] hover:underline font-medium"
                                  >
                                    {isOpen ? 'Ocultar calidad' : 'Calidad y tope'}
                                  </button>
                                </div>
                              </td>
                              <td className="py-2.5 px-2 align-middle">
                                <div className="flex items-center gap-2">
                                  <input
                                    type="number"
                                    min={0}
                                    step={stepVal}
                                    value={Number(toDisplayMass(e.kgTalCual, settings).toFixed(g === 'SM' ? 3 : 2))}
                                    onChange={(ev) =>
                                      onUpdateEntry(e.uid, {
                                        kgTalCual: fromDisplayMass(
                                          Math.max(0, parseFloat(ev.target.value) || 0),
                                          settings
                                        ),
                                      })
                                    }
                                    className="w-20 px-2 py-1 text-sm font-bold text-right tabular-nums rounded-lg border border-[#C9CFC2] bg-white focus:outline-none focus:ring-2 focus:ring-[#1B5E3C]/25 focus:border-[#1B5E3C]"
                                  />
                                  <input
                                    type="range"
                                    min={0}
                                    max={Math.max(maxSlider, e.kgTalCual * 1.3)}
                                    step={stepVal}
                                    value={e.kgTalCual}
                                    onChange={(ev) =>
                                      onUpdateEntry(e.uid, { kgTalCual: parseFloat(ev.target.value) })
                                    }
                                    className="w-24 accent-[#1B5E3C] cursor-pointer hidden md:block"
                                  />
                                </div>
                              </td>
                              <td className="py-2.5 px-2 text-right tabular-nums text-xs text-[#4A554E]">
                                {fmtNum(e.ms * 100, 1)}%
                              </td>
                              <td className="py-2.5 px-2 text-right tabular-nums font-semibold text-[#17201B]">
                                {formatMassNumber(e.kgMs, settings, 2)}
                              </td>
                              <td className="py-2.5 px-2 text-right tabular-nums text-[#2B5B84]">
                                {formatMassNumber(e.kgPb, settings, 3)}
                              </td>
                              <td className="py-2.5 px-2 text-right tabular-nums text-[#9A6410]">
                                {g === 'SM'
                                  ? e.isMonensin
                                    ? `${fmtNum(e.mgMonensin, 0)} mg`
                                    : e.isUrea
                                      ? `${fmtNum(toDisplayMicro(e.gUrea, settings), 0)} ${uUnit}`
                                      : '—'
                                  : fmtNum(e.mcalEm, 2)}
                              </td>
                              <td className="py-2.5 px-2 text-right tabular-nums text-xs text-[#4A554E]">
                                {fmtNum(toDisplayMicro(e.gCa, settings), 1)} / {fmtNum(toDisplayMicro(e.gP, settings), 1)}
                              </td>
                              <td className="py-2.5 px-2 text-right tabular-nums text-xs font-medium text-[#526058]">
                                {fmtNum(e.pctMsDieta, 1)}%
                              </td>
                              <td className="py-2.5 px-2 text-right tabular-nums text-xs font-semibold text-[#1B5E3C]">
                                {formatMoney(e.costoCabDia, settings)}
                              </td>
                              <td className="py-2.5 px-3 text-right">
                                <button
                                  onClick={() => onRemoveEntry(e.uid)}
                                  className="p-1.5 rounded-lg text-[#7A877E] hover:text-rose-700 hover:bg-rose-50 transition-colors"
                                  title="Quitar alimento"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                            {isOpen && (
                              <tr className="bg-[#F6F8F4]">
                                <td colSpan={10} className="px-4 py-3 border-t border-[#E3E6DE]">
                                  <div className="text-[11px] font-semibold text-[#4A554E] mb-2">
                                    Calidad química editable (%) y límite máximo de inclusión para el Optimizador LP
                                  </div>
                                  <div className="grid grid-cols-2 sm:grid-cols-7 gap-2.5">
                                    <label className="text-[11px] text-[#5A665E]">
                                      MS (%)
                                      <input
                                        type="number"
                                        step={0.5}
                                        value={Number((e.ms * 100).toFixed(2))}
                                        onChange={(ev) =>
                                          onUpdateEntry(e.uid, { ms: Math.max(0.01, (parseFloat(ev.target.value) || 0) / 100) })
                                        }
                                        className="mt-0.5 w-full px-2 py-1 text-xs font-semibold tabular-nums rounded border border-[#D4D9CD] bg-white"
                                      />
                                    </label>
                                    {g !== 'SM' && (
                                      <label className="text-[11px] text-[#5A665E]">
                                        DMS (%)
                                        <input
                                          type="number"
                                          step={0.5}
                                          value={Number((e.dms * 100).toFixed(2))}
                                          onChange={(ev) =>
                                            onUpdateEntry(e.uid, { dms: Math.max(0, (parseFloat(ev.target.value) || 0) / 100) })
                                          }
                                          className="mt-0.5 w-full px-2 py-1 text-xs font-semibold tabular-nums rounded border border-[#D4D9CD] bg-white"
                                        />
                                      </label>
                                    )}
                                    <label className="text-[11px] text-[#5A665E]">
                                      PB (%)
                                      <input
                                        type="number"
                                        step={0.2}
                                        value={Number((e.pb * 100).toFixed(2))}
                                        onChange={(ev) =>
                                          onUpdateEntry(e.uid, { pb: Math.max(0, (parseFloat(ev.target.value) || 0) / 100) })
                                        }
                                        className="mt-0.5 w-full px-2 py-1 text-xs font-semibold tabular-nums rounded border border-[#D4D9CD] bg-white"
                                      />
                                    </label>
                                    <label className="text-[11px] text-[#5A665E]">
                                      Calcio (%)
                                      <input
                                        type="number"
                                        step={0.05}
                                        value={Number((e.ca * 100).toFixed(3))}
                                        onChange={(ev) =>
                                          onUpdateEntry(e.uid, { ca: Math.max(0, (parseFloat(ev.target.value) || 0) / 100) })
                                        }
                                        className="mt-0.5 w-full px-2 py-1 text-xs font-semibold tabular-nums rounded border border-[#D4D9CD] bg-white"
                                      />
                                    </label>
                                    <label className="text-[11px] text-[#5A665E]">
                                      Fósforo (%)
                                      <input
                                        type="number"
                                        step={0.05}
                                        value={Number((e.p * 100).toFixed(3))}
                                        onChange={(ev) =>
                                          onUpdateEntry(e.uid, { p: Math.max(0, (parseFloat(ev.target.value) || 0) / 100) })
                                        }
                                        className="mt-0.5 w-full px-2 py-1 text-xs font-semibold tabular-nums rounded border border-[#D4D9CD] bg-white"
                                      />
                                    </label>
                                    {g === 'SM' && (
                                      <label className="text-[11px] text-[#5A665E]">
                                        Monensina (%)
                                        <input
                                          type="number"
                                          step={0.5}
                                          value={Number((e.monensin * 100).toFixed(2))}
                                          onChange={(ev) =>
                                            onUpdateEntry(e.uid, {
                                              monensin: Math.max(0, (parseFloat(ev.target.value) || 0) / 100),
                                              isMonensin: (parseFloat(ev.target.value) || 0) > 0,
                                            })
                                          }
                                          className="mt-0.5 w-full px-2 py-1 text-xs font-semibold tabular-nums rounded border border-[#D4D9CD] bg-white"
                                        />
                                      </label>
                                    )}
                                    <label className="text-[11px] text-amber-800 font-semibold">
                                      {txt.maxIncLabel}
                                      <input
                                        type="number"
                                        min={0}
                                        max={100}
                                        step={5}
                                        placeholder="100"
                                        value={e.maxPctMs ?? ''}
                                        onChange={(ev) => {
                                          const raw = ev.target.value;
                                          onUpdateEntry(e.uid, {
                                            maxPctMs:
                                              raw === ''
                                                ? undefined
                                                : Math.min(100, Math.max(0, parseFloat(raw) || 0)),
                                          });
                                        }}
                                        className="mt-0.5 w-full px-2 py-1 text-xs font-bold tabular-nums rounded border border-amber-300 bg-amber-50/60"
                                      />
                                    </label>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Concentrates Proportion / Batch Mix Calculator (Always helpful, vital for Alimento Balanceado!) */}
      {concEntries.length > 0 && (
        <div className="bg-white border border-[#E3E6DE] rounded-2xl p-5 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#17201B]">
                Proporción de Concentrados y Receta de Mezclado (Mixer / Balanceado)
              </h3>
              <p className="text-xs text-[#647068]">
                Replica el Cuadro 1.1.3.1 del Excel original · Costo mezcla: <strong>{formatCostPerMass(analysis.costoBalanceadoPorKgMs, settings)}/{mUnit} MS</strong> ({formatCostPerMass(analysis.costoBalanceadoPorKgTc, settings)}/{mUnit} tal cual)
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs bg-[#F5F6F2] px-3 py-1.5 rounded-xl border border-[#E3E6DE]">
              <span className="text-[#4A554E]">Batida (kg tal cual):</span>
              <input
                type="number"
                min={50}
                step={100}
                value={batchKg}
                onChange={(e) => setBatchKg(Math.max(1, parseFloat(e.target.value) || 1000))}
                className="w-24 px-2 py-0.5 font-bold text-right tabular-nums rounded border border-[#D4D9CD] bg-white"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="bg-[#F5F6F2] text-[11px] font-semibold uppercase tracking-wide text-[#526058] border-b border-[#E3E6DE]">
                <tr>
                  <th className="py-2 px-3">Ingrediente</th>
                  <th className="py-2 px-3 text-right">kg MS/cab/d</th>
                  <th className="py-2 px-3 text-right">% en MS</th>
                  <th className="py-2 px-3 text-right">% Tal Cual</th>
                  <th className="py-2 px-3 text-right">kg para {fmtNum(batchKg, 0)} kg TC</th>
                  <th className="py-2 px-3 text-right">Costo $/kg MS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEFE8]">
                {concEntries.map((e) => {
                  const pctTc = analysis.totalConcentradosTc > 0 ? (e.kgTalCual / analysis.totalConcentradosTc) * 100 : 0;
                  return (
                    <tr key={e.uid}>
                      <td className="py-2 px-3 font-medium text-[#17201B]">
                        <span className="mr-2"><GroupBadge group={e.group} /></span>
                        {e.name}
                      </td>
                      <td className="py-2 px-3 text-right tabular-nums">{fmtNum(e.kgMs, 3)}</td>
                      <td className="py-2 px-3 text-right tabular-nums font-semibold text-[#1B5E3C]">
                        {fmtNum(e.pctMsConcentrado, 1)}%
                      </td>
                      <td className="py-2 px-3 text-right tabular-nums">{fmtNum(pctTc, 1)}%</td>
                      <td className="py-2 px-3 text-right tabular-nums font-bold text-[#17201B]">
                        {fmtNum((pctTc / 100) * batchKg, 1)} kg
                      </td>
                      <td className="py-2 px-3 text-right tabular-nums text-[#526058]">
                        {formatCostPerMass(e.costoPorKgMs, settings)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Consignas checker (from Situaciones Problemáticas) */}
      {formMode === 'dieta' && analysis.total.kgMs > 0 && (
        <div className="bg-white border border-[#E3E6DE] rounded-2xl p-4 shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-[#5A665E] mb-2.5">
            Verificación de Consignas Prácticas y Límites Técnicos
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {consignas.map((c) => (
              <div
                key={c.label}
                className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs ${
                  c.ok
                    ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                    : 'bg-[#FAFAF7] border-[#E3E6DE] text-[#5A665E]'
                }`}
              >
                <span className="flex items-center gap-1.5 font-medium">
                  {c.ok ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertCircle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  )}
                  {c.label}
                </span>
                <span className="font-bold tabular-nums shrink-0">{c.value}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <FeedPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        feeds={feeds}
        onSelect={onAddFeed}
        allowedGroups={formMode === 'balanceado' ? ['C', 'SM'] : ['FF', 'FC', 'C', 'SM']}
        initialGroup={pickerGroup}
      />
    </div>
  );
}

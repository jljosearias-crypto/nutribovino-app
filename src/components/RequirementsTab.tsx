'use client';

import React, { useMemo, useState } from 'react';
import { Check, ShieldAlert, SlidersHorizontal, Users } from 'lucide-react';
import {
  ActiveRequirement,
  CarneRequirementRow,
  LecheRequirementRow,
  ProductionMode,
  RequirementTable,
} from '@/lib/types';
import { fmtNum, MONENSIN_MG_PER_KG_PV, UREA_PCT_OF_CMS } from '@/lib/calculations';
import { SectionHeader } from './ui/Badges';

interface RequirementsTabProps {
  mode: ProductionMode;
  onModeChange: (m: ProductionMode) => void;
  requirement: ActiveRequirement;
  onChangeRequirement: (req: ActiveRequirement) => void;
  carneTables: RequirementTable[];
  carneRows: CarneRequirementRow[];
  lecheTables: RequirementTable[];
  lecheRows: LecheRequirementRow[];
}

export function RequirementsTab({
  mode,
  onModeChange,
  requirement,
  onChangeRequirement,
  carneTables,
  carneRows,
  lecheTables,
  lecheRows,
}: RequirementsTabProps) {
  const [selectedTable, setSelectedTable] = useState<string>(
    mode === 'carne' ? 'carne-1' : 'leche-1'
  );
  const [pvFilter, setPvFilter] = useState<string>('ALL');
  const [searchCat, setSearchCat] = useState<string>('');

  const activeTables = mode === 'carne' ? carneTables : lecheTables;
  const effectiveTable = activeTables.some((t) => t.id === selectedTable)
    ? selectedTable
    : activeTables[0]?.id ?? '';

  const tableRows = useMemo(() => {
    const base =
      mode === 'carne'
        ? carneRows.filter((r) => r.tableId === effectiveTable)
        : lecheRows.filter((r) => r.tableId === effectiveTable);
    return base;
  }, [mode, effectiveTable, carneRows, lecheRows]);

  const uniqueWeights = useMemo(
    () => Array.from(new Set(tableRows.map((r) => r.pesoVivo))).sort((a, b) => a - b),
    [tableRows]
  );

  const filteredRows = useMemo(() => {
    const q = searchCat.trim().toLowerCase();
    return tableRows.filter((r) => {
      if (pvFilter !== 'ALL' && String(r.pesoVivo) !== pvFilter) return false;
      if (q && !r.categoria.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [tableRows, pvFilter, searchCat]);

  const maxMonensin = requirement.pesoVivo * MONENSIN_MG_PER_KG_PV;
  const maxUrea = requirement.cms * 1000 * UREA_PCT_OF_CMS;

  const handleSelectCarne = (row: CarneRequirementRow) => {
    onChangeRequirement({
      mode: 'carne',
      subMode: 'engorde',
      sourceId: row.id,
      tabla: row.tabla,
      biotipo: row.biotipo,
      categoria: row.categoria,
      pesoVivo: row.pesoVivo,
      gdp: row.gdp,
      leche: 0,
      grasa: 0,
      cms: row.cms,
      pb: row.pb,
      em: row.em,
      enl: 0,
      ca: row.ca,
      p: row.p,
      cabezas: requirement.cabezas,
    });
  };

  const handleSelectLeche = (row: LecheRequirementRow) => {
    onChangeRequirement({
      mode: 'leche',
      subMode: row.mode,
      sourceId: row.id,
      tabla: row.tabla,
      categoria: row.categoria,
      pesoVivo: row.pesoVivo,
      gdp: row.gdp,
      leche: row.leche,
      grasa: row.grasa,
      cms: row.cms,
      pb: row.pb,
      em: row.em,
      enl: row.enl,
      ca: row.ca,
      p: row.p,
      cabezas: requirement.cabezas,
    });
  };

  const isLecheLact = requirement.mode === 'leche' && requirement.subMode === 'lactancia';

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Requerimientos del Rodeo"
        description="Paso 1 de la Hoja de Ruta · Seleccione una fila de las tablas NRC o ajuste los parámetros manualmente."
        actions={
          <div className="inline-flex p-1 rounded-xl bg-[#EAECE6] border border-[#DCE0D6]">
            <button
              onClick={() => {
                onModeChange('carne');
                setSelectedTable('carne-1');
                setPvFilter('ALL');
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                mode === 'carne'
                  ? 'bg-white text-[#1B5E3C] shadow-sm'
                  : 'text-[#5A665E] hover:text-[#17201B]'
              }`}
            >
              Bovinos Carne (11 tablas)
            </button>
            <button
              onClick={() => {
                onModeChange('leche');
                setSelectedTable('leche-1');
                setPvFilter('ALL');
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                mode === 'leche'
                  ? 'bg-white text-[#1B5E3C] shadow-sm'
                  : 'text-[#5A665E] hover:text-[#17201B]'
              }`}
            >
              Bovinos Leche (7 tablas)
            </button>
          </div>
        }
      />

      {/* Active Herd Card (editable!) */}
      <div className="bg-white border-2 border-[#1B5E3C]/25 rounded-2xl p-5 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4 pb-3 border-b border-[#ECEFE7]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#E4F2EA] text-[#1B5E3C] flex items-center justify-center">
              <SlidersHorizontal className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#17201B]">
                Rodeo en Estudio — {requirement.categoria}
              </h3>
              <p className="text-xs text-[#647068]">
                {requirement.tabla}
                {requirement.biotipo ? ` · Biotipo ${requirement.biotipo}` : ''} · Puede editar cualquier valor manualmente
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-[#F5F6F2] px-3 py-1.5 rounded-xl border border-[#E3E6DE]">
            <Users className="w-4 h-4 text-[#1B5E3C]" />
            <span className="text-xs font-medium text-[#4A554E]">N° cabezas:</span>
            <input
              type="number"
              min={1}
              step={1}
              value={requirement.cabezas}
              onChange={(e) =>
                onChangeRequirement({
                  ...requirement,
                  cabezas: Math.max(1, parseInt(e.target.value, 10) || 1),
                })
              }
              className="w-20 text-sm font-bold text-right bg-white border border-[#D4D9CD] rounded-md px-2 py-0.5 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1B5E3C]/25"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-[#5A665E] mb-1">Categoría</label>
            <input
              type="text"
              value={requirement.categoria}
              onChange={(e) => onChangeRequirement({ ...requirement, categoria: e.target.value })}
              className="w-full px-2.5 py-1.5 text-sm font-medium rounded-lg border border-[#D4D9CD] bg-[#FAFAF7] focus:bg-white focus:outline-none focus:border-[#1B5E3C]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#5A665E] mb-1">Peso Vivo (kg)</label>
            <input
              type="number"
              step={1}
              value={requirement.pesoVivo}
              onChange={(e) =>
                onChangeRequirement({ ...requirement, pesoVivo: Math.max(0, parseFloat(e.target.value) || 0) })
              }
              className="w-full px-2.5 py-1.5 text-sm font-semibold tabular-nums rounded-lg border border-[#D4D9CD] bg-[#FAFAF7] focus:bg-white focus:outline-none focus:border-[#1B5E3C]"
            />
          </div>
          {isLecheLact ? (
            <>
              <div>
                <label className="block text-[11px] font-semibold text-[#5A665E] mb-1">Leche (L/d)</label>
                <input
                  type="number"
                  step={0.5}
                  value={requirement.leche}
                  onChange={(e) =>
                    onChangeRequirement({ ...requirement, leche: Math.max(0, parseFloat(e.target.value) || 0) })
                  }
                  className="w-full px-2.5 py-1.5 text-sm font-semibold tabular-nums rounded-lg border border-[#D4D9CD] bg-[#FAFAF7] focus:bg-white focus:outline-none focus:border-[#1B5E3C]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#5A665E] mb-1">Grasa (%)</label>
                <input
                  type="number"
                  step={0.1}
                  value={requirement.grasa}
                  onChange={(e) =>
                    onChangeRequirement({ ...requirement, grasa: Math.max(0, parseFloat(e.target.value) || 0) })
                  }
                  className="w-full px-2.5 py-1.5 text-sm font-semibold tabular-nums rounded-lg border border-[#D4D9CD] bg-[#FAFAF7] focus:bg-white focus:outline-none focus:border-[#1B5E3C]"
                />
              </div>
            </>
          ) : (
            <div>
              <label className="block text-[11px] font-semibold text-[#5A665E] mb-1">GDP (kg/d)</label>
              <input
                type="number"
                step={0.05}
                value={requirement.gdp}
                onChange={(e) =>
                  onChangeRequirement({ ...requirement, gdp: parseFloat(e.target.value) || 0 })
                }
                className="w-full px-2.5 py-1.5 text-sm font-semibold tabular-nums rounded-lg border border-[#D4D9CD] bg-[#FAFAF7] focus:bg-white focus:outline-none focus:border-[#1B5E3C]"
              />
            </div>
          )}
          <div>
            <label className="block text-[11px] font-semibold text-[#5A665E] mb-1">CMS (kg MS/d)</label>
            <input
              type="number"
              step={0.1}
              value={requirement.cms}
              onChange={(e) =>
                onChangeRequirement({ ...requirement, cms: Math.max(0, parseFloat(e.target.value) || 0) })
              }
              className="w-full px-2.5 py-1.5 text-sm font-semibold tabular-nums rounded-lg border border-[#D4D9CD] bg-[#FAFAF7] focus:bg-white focus:outline-none focus:border-[#1B5E3C]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#5A665E] mb-1">PB (kg/d)</label>
            <input
              type="number"
              step={0.01}
              value={requirement.pb}
              onChange={(e) =>
                onChangeRequirement({ ...requirement, pb: Math.max(0, parseFloat(e.target.value) || 0) })
              }
              className="w-full px-2.5 py-1.5 text-sm font-semibold tabular-nums rounded-lg border border-[#D4D9CD] bg-[#FAFAF7] focus:bg-white focus:outline-none focus:border-[#1B5E3C]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#5A665E] mb-1">EM (Mcal/d)</label>
            <input
              type="number"
              step={0.1}
              value={requirement.em}
              onChange={(e) => {
                const em = Math.max(0, parseFloat(e.target.value) || 0);
                onChangeRequirement({
                  ...requirement,
                  em,
                  enl: isLecheLact ? Number((em / 1.66).toFixed(2)) : requirement.enl,
                });
              }}
              className="w-full px-2.5 py-1.5 text-sm font-semibold tabular-nums rounded-lg border border-[#D4D9CD] bg-[#FAFAF7] focus:bg-white focus:outline-none focus:border-[#1B5E3C]"
            />
          </div>
          {isLecheLact && (
            <div>
              <label className="block text-[11px] font-semibold text-[#5A665E] mb-1">ENL (Mcal/d)</label>
              <input
                type="number"
                step={0.1}
                value={requirement.enl}
                onChange={(e) =>
                  onChangeRequirement({ ...requirement, enl: Math.max(0, parseFloat(e.target.value) || 0) })
                }
                className="w-full px-2.5 py-1.5 text-sm font-semibold tabular-nums rounded-lg border border-[#D4D9CD] bg-[#FAFAF7] focus:bg-white focus:outline-none focus:border-[#1B5E3C]"
              />
            </div>
          )}
          <div>
            <label className="block text-[11px] font-semibold text-[#5A665E] mb-1">Calcio (g/d)</label>
            <input
              type="number"
              step={1}
              value={requirement.ca}
              onChange={(e) =>
                onChangeRequirement({ ...requirement, ca: Math.max(0, parseFloat(e.target.value) || 0) })
              }
              className="w-full px-2.5 py-1.5 text-sm font-semibold tabular-nums rounded-lg border border-[#D4D9CD] bg-[#FAFAF7] focus:bg-white focus:outline-none focus:border-[#1B5E3C]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#5A665E] mb-1">Fósforo (g/d)</label>
            <input
              type="number"
              step={1}
              value={requirement.p}
              onChange={(e) =>
                onChangeRequirement({ ...requirement, p: Math.max(0, parseFloat(e.target.value) || 0) })
              }
              className="w-full px-2.5 py-1.5 text-sm font-semibold tabular-nums rounded-lg border border-[#D4D9CD] bg-[#FAFAF7] focus:bg-white focus:outline-none focus:border-[#1B5E3C]"
            />
          </div>
        </div>

        {/* Max tolerable doses (exact Excel formula) */}
        <div className="mt-4 pt-3 border-t border-[#ECEFE7] flex flex-wrap items-center gap-4 text-xs">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900">
            <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
            <span>
              <strong>Monensina máx. tolerable:</strong> {fmtNum(maxMonensin, 0)} mg/cab/d{' '}
              <span className="opacity-75">(0,7 × PV)</span>
            </span>
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900">
            <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
            <span>
              <strong>Urea máx. tolerable:</strong> {fmtNum(maxUrea, 0)} g/cab/d{' '}
              <span className="opacity-75">(1% del CMS req.)</span>
            </span>
          </div>
          <div className="text-[#647068]">
            CMS / PV: <strong className="text-[#17201B] tabular-nums">
              {requirement.pesoVivo > 0 ? `${fmtNum((requirement.cms / requirement.pesoVivo) * 100, 2)}%` : '—'}
            </strong>
          </div>
        </div>
      </div>

      {/* Table Selector & Browser */}
      <div className="bg-white border border-[#E3E6DE] rounded-2xl overflow-hidden shadow-sm">
        <div className="p-4 border-b border-[#E3E6DE] bg-[#FAFAF7] flex flex-col lg:flex-row gap-3">
          <div className="flex-1">
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#5A665E] mb-1">
              Tabla de Requerimientos ({mode === 'carne' ? 'Bovinos para Carne' : 'Bovinos para Leche'})
            </label>
            <select
              value={effectiveTable}
              onChange={(e) => {
                setSelectedTable(e.target.value);
                setPvFilter('ALL');
              }}
              className="w-full px-3 py-2 text-sm font-medium rounded-lg border border-[#D4D9CD] bg-white focus:outline-none focus:ring-2 focus:ring-[#1B5E3C]/25 focus:border-[#1B5E3C]"
            >
              {activeTables.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.tabla} — {t.title}
                </option>
              ))}
            </select>
          </div>

          <div className="w-full lg:w-44">
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#5A665E] mb-1">
              Filtrar Peso Vivo
            </label>
            <select
              value={pvFilter}
              onChange={(e) => setPvFilter(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#D4D9CD] bg-white focus:outline-none focus:border-[#1B5E3C]"
            >
              <option value="ALL">Todos ({tableRows.length} filas)</option>
              {uniqueWeights.map((w) => (
                <option key={w} value={String(w)}>
                  {w} kg PV
                </option>
              ))}
            </select>
          </div>

          <div className="w-full lg:w-52">
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#5A665E] mb-1">
              Buscar Categoría
            </label>
            <input
              type="text"
              value={searchCat}
              onChange={(e) => setSearchCat(e.target.value)}
              placeholder="Ej: novillo, vaca..."
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#D4D9CD] bg-white focus:outline-none focus:border-[#1B5E3C]"
            />
          </div>
        </div>

        <div className="max-h-[460px] overflow-auto">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 bg-[#F5F6F2] text-[11px] font-semibold uppercase tracking-wide text-[#526058] border-b border-[#E3E6DE]">
              <tr>
                <th className="py-2.5 px-4">Categoría</th>
                <th className="py-2.5 px-3 text-right">Peso Vivo (kg)</th>
                {mode === 'leche' && (effectiveTable === 'leche-1' || effectiveTable === 'leche-2') ? (
                  <>
                    <th className="py-2.5 px-3 text-right">Leche (L/d)</th>
                    <th className="py-2.5 px-3 text-right">Grasa (%)</th>
                  </>
                ) : (
                  <th className="py-2.5 px-3 text-right">GDP (kg/d)</th>
                )}
                <th className="py-2.5 px-3 text-right">CMS (kg MS/d)</th>
                <th className="py-2.5 px-3 text-right">PB (kg/d)</th>
                {mode === 'leche' && (effectiveTable === 'leche-1' || effectiveTable === 'leche-2') && (
                  <th className="py-2.5 px-3 text-right">ENL (Mcal/d)</th>
                )}
                <th className="py-2.5 px-3 text-right">EM (Mcal/d)</th>
                <th className="py-2.5 px-3 text-right">Ca (g/d)</th>
                <th className="py-2.5 px-3 text-right">P (g/d)</th>
                <th className="py-2.5 px-4 text-right">Seleccionar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEFE8] text-sm">
              {filteredRows.map((row) => {
                const isSelected = requirement.sourceId === row.id;
                const lecheRow = mode === 'leche' ? (row as LecheRequirementRow) : null;
                const showMilk = lecheRow && (effectiveTable === 'leche-1' || effectiveTable === 'leche-2');
                return (
                  <tr
                    key={row.id}
                    onClick={() =>
                      mode === 'carne'
                        ? handleSelectCarne(row as CarneRequirementRow)
                        : handleSelectLeche(row as LecheRequirementRow)
                    }
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-[#E4F2EA]/70' : 'hover:bg-[#F2F8F4]/60'
                    }`}
                  >
                    <td className="py-2.5 px-4 font-medium text-[#17201B]">{row.categoria}</td>
                    <td className="py-2.5 px-3 text-right tabular-nums font-semibold">{fmtNum(row.pesoVivo, 0)}</td>
                    {showMilk ? (
                      <>
                        <td className="py-2.5 px-3 text-right tabular-nums text-[#1B5E3C] font-semibold">
                          {fmtNum(lecheRow.leche, 1)}
                        </td>
                        <td className="py-2.5 px-3 text-right tabular-nums">{fmtNum(lecheRow.grasa, 1)}%</td>
                      </>
                    ) : (
                      <td className="py-2.5 px-3 text-right tabular-nums text-[#1B5E3C] font-semibold">
                        {fmtNum(row.gdp, 2)}
                      </td>
                    )}
                    <td className="py-2.5 px-3 text-right tabular-nums">{fmtNum(row.cms, 2)}</td>
                    <td className="py-2.5 px-3 text-right tabular-nums">{fmtNum(row.pb, 2)}</td>
                    {showMilk && (
                      <td className="py-2.5 px-3 text-right tabular-nums">{fmtNum(lecheRow.enl, 2)}</td>
                    )}
                    <td className="py-2.5 px-3 text-right tabular-nums">{fmtNum(row.em, 2)}</td>
                    <td className="py-2.5 px-3 text-right tabular-nums">{fmtNum(row.ca, 0)}</td>
                    <td className="py-2.5 px-3 text-right tabular-nums">{fmtNum(row.p, 0)}</td>
                    <td className="py-2.5 px-4 text-right">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold ${
                          isSelected
                            ? 'bg-[#1B5E3C] text-white'
                            : 'bg-[#F2F8F4] text-[#1B5E3C] border border-[#CBE0D2]'
                        }`}
                      >
                        {isSelected ? <Check className="w-3.5 h-3.5" /> : null}
                        {isSelected ? 'Activo' : 'Elegir'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

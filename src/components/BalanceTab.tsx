'use client';

import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ReferenceLine,
} from 'recharts';
import { ActiveRequirement, DietAnalysis, FeedGroup } from '@/lib/types';
import { fmtNum, GROUP_LABELS } from '@/lib/calculations';
import {
  DEFAULT_GLOBAL_SETTINGS,
  energyConcUnit,
  formatMassNumber,
  GlobalSettings,
  massUnit,
  microUnit,
  toDisplayEnergyConc,
  toDisplayMicro,
  translateNutrientLabel,
} from '@/lib/i18n';
import { SectionHeader, StatusBadge } from './ui/Badges';

interface BalanceTabProps {
  requirement: ActiveRequirement;
  analysis: DietAnalysis;
  settings?: GlobalSettings;
}

export function BalanceTab({
  requirement,
  analysis,
  settings = DEFAULT_GLOBAL_SETTINGS,
}: BalanceTabProps) {
  const isLecheLact = requirement.mode === 'leche' && requirement.subMode === 'lactancia';
  const mUnit = massUnit(settings);
  const uUnit = microUnit(settings);
  const eUnit = energyConcUnit(settings);

  const supplyByGroupData = [
    {
      nutrient: 'MS (%)',
      FF: analysis.total.kgMs > 0 ? Number(((analysis.byGroup.FF.kgMs / analysis.total.kgMs) * 100).toFixed(1)) : 0,
      FC: analysis.total.kgMs > 0 ? Number(((analysis.byGroup.FC.kgMs / analysis.total.kgMs) * 100).toFixed(1)) : 0,
      C: analysis.total.kgMs > 0 ? Number(((analysis.byGroup.C.kgMs / analysis.total.kgMs) * 100).toFixed(1)) : 0,
      SM: analysis.total.kgMs > 0 ? Number(((analysis.byGroup.SM.kgMs / analysis.total.kgMs) * 100).toFixed(1)) : 0,
    },
    {
      nutrient: 'PB (%)',
      FF: analysis.total.kgPb > 0 ? Number(((analysis.byGroup.FF.kgPb / analysis.total.kgPb) * 100).toFixed(1)) : 0,
      FC: analysis.total.kgPb > 0 ? Number(((analysis.byGroup.FC.kgPb / analysis.total.kgPb) * 100).toFixed(1)) : 0,
      C: analysis.total.kgPb > 0 ? Number(((analysis.byGroup.C.kgPb / analysis.total.kgPb) * 100).toFixed(1)) : 0,
      SM: analysis.total.kgPb > 0 ? Number(((analysis.byGroup.SM.kgPb / analysis.total.kgPb) * 100).toFixed(1)) : 0,
    },
    {
      nutrient: 'EM (%)',
      FF: analysis.total.mcalEm > 0 ? Number(((analysis.byGroup.FF.mcalEm / analysis.total.mcalEm) * 100).toFixed(1)) : 0,
      FC: analysis.total.mcalEm > 0 ? Number(((analysis.byGroup.FC.mcalEm / analysis.total.mcalEm) * 100).toFixed(1)) : 0,
      C: analysis.total.mcalEm > 0 ? Number(((analysis.byGroup.C.mcalEm / analysis.total.mcalEm) * 100).toFixed(1)) : 0,
      SM: 0,
    },
    {
      nutrient: 'Ca (%)',
      FF: analysis.total.gCa > 0 ? Number(((analysis.byGroup.FF.gCa / analysis.total.gCa) * 100).toFixed(1)) : 0,
      FC: analysis.total.gCa > 0 ? Number(((analysis.byGroup.FC.gCa / analysis.total.gCa) * 100).toFixed(1)) : 0,
      C: analysis.total.gCa > 0 ? Number(((analysis.byGroup.C.gCa / analysis.total.gCa) * 100).toFixed(1)) : 0,
      SM: analysis.total.gCa > 0 ? Number(((analysis.byGroup.SM.gCa / analysis.total.gCa) * 100).toFixed(1)) : 0,
    },
    {
      nutrient: 'P (%)',
      FF: analysis.total.gP > 0 ? Number(((analysis.byGroup.FF.gP / analysis.total.gP) * 100).toFixed(1)) : 0,
      FC: analysis.total.gP > 0 ? Number(((analysis.byGroup.FC.gP / analysis.total.gP) * 100).toFixed(1)) : 0,
      C: analysis.total.gP > 0 ? Number(((analysis.byGroup.C.gP / analysis.total.gP) * 100).toFixed(1)) : 0,
      SM: analysis.total.gP > 0 ? Number(((analysis.byGroup.SM.gP / analysis.total.gP) * 100).toFixed(1)) : 0,
    },
  ];

  const concChartData = analysis.concentrations.map((c) => ({
    name: c.key.toUpperCase(),
    fullName: `${c.label} (${c.unit})`,
    Requerida: Number(c.requerida.toFixed(3)),
    Ofrecida: Number(c.ofrecida.toFixed(3)),
  }));

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Balance Nutricional de la Dieta"
        description={`Replica completa de la hoja "BALANCE DE LA DIETA" · ${requirement.categoria} (${requirement.pesoVivo} kg PV)`}
      />

      {/* Tabla 1: Aporte por Grupo */}
      <div className="bg-white border border-[#E3E6DE] rounded-2xl overflow-hidden shadow-sm">
        <div className="px-5 py-3.5 border-b border-[#E3E6DE] bg-[#FAFAF7]">
          <h3 className="text-sm font-bold text-[#17201B]">1. Aporte Nutricional por Grupo de Alimento</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead className="bg-[#F5F6F2] text-[11px] font-semibold uppercase tracking-wide text-[#526058] border-b border-[#E3E6DE]">
              <tr>
                <th className="py-2.5 px-5">Grupo de Alimento</th>
                <th className="py-2.5 px-3 text-right">MS ({mUnit}/d)</th>
                <th className="py-2.5 px-3 text-right">PB ({mUnit}/d)</th>
                <th className="py-2.5 px-3 text-right">EM (Mcal/d)</th>
                {isLecheLact && <th className="py-2.5 px-3 text-right">ENL (Mcal/d)</th>}
                <th className="py-2.5 px-3 text-right">Calcio ({uUnit}/d)</th>
                <th className="py-2.5 px-3 text-right">Fósforo ({uUnit}/d)</th>
                <th className="py-2.5 px-3 text-right">Monensina (mg)</th>
                <th className="py-2.5 px-5 text-right">Urea ({uUnit})</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEFE8]">
              {(['FF', 'FC', 'C', 'SM'] as FeedGroup[]).map((g) => {
                const t = analysis.byGroup[g];
                return (
                  <tr key={g}>
                    <td className="py-2.5 px-5 font-medium text-[#17201B] flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: GROUP_LABELS[g].color }} />
                      {GROUP_LABELS[g].full}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums">{formatMassNumber(t.kgMs, settings, 2)}</td>
                    <td className="py-2.5 px-3 text-right tabular-nums">{formatMassNumber(t.kgPb, settings, 3)}</td>
                    <td className="py-2.5 px-3 text-right tabular-nums">{fmtNum(t.mcalEm, 2)}</td>
                    {isLecheLact && <td className="py-2.5 px-3 text-right tabular-nums">{fmtNum(t.mcalEnl, 2)}</td>}
                    <td className="py-2.5 px-3 text-right tabular-nums">{fmtNum(toDisplayMicro(t.gCa, settings), 2)}</td>
                    <td className="py-2.5 px-3 text-right tabular-nums">{fmtNum(toDisplayMicro(t.gP, settings), 2)}</td>
                    <td className="py-2.5 px-3 text-right tabular-nums">{fmtNum(t.mgMonensin, 0)}</td>
                    <td className="py-2.5 px-5 text-right tabular-nums">{fmtNum(toDisplayMicro(t.gUrea, settings), 0)}</td>
                  </tr>
                );
              })}
              <tr className="bg-[#F2F8F4] font-bold text-[#17201B]">
                <td className="py-3 px-5">TOTAL CONSUMIDO</td>
                <td className="py-3 px-3 text-right tabular-nums">{formatMassNumber(analysis.total.kgMs, settings, 2)}</td>
                <td className="py-3 px-3 text-right tabular-nums">{formatMassNumber(analysis.total.kgPb, settings, 3)}</td>
                <td className="py-3 px-3 text-right tabular-nums">{fmtNum(analysis.total.mcalEm, 2)}</td>
                {isLecheLact && (
                  <td className="py-3 px-3 text-right tabular-nums">{fmtNum(analysis.total.mcalEnl, 2)}</td>
                )}
                <td className="py-3 px-3 text-right tabular-nums">{fmtNum(toDisplayMicro(analysis.total.gCa, settings), 2)}</td>
                <td className="py-3 px-3 text-right tabular-nums">{fmtNum(toDisplayMicro(analysis.total.gP, settings), 2)}</td>
                <td className="py-3 px-3 text-right tabular-nums">{fmtNum(analysis.total.mgMonensin, 0)}</td>
                <td className="py-3 px-5 text-right tabular-nums">{fmtNum(toDisplayMicro(analysis.total.gUrea, settings), 0)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Tabla 2: Balance Final */}
      <div className="bg-white border border-[#E3E6DE] rounded-2xl overflow-hidden shadow-sm">
        <div className="px-5 py-3.5 border-b border-[#E3E6DE] bg-[#FAFAF7]">
          <h3 className="text-sm font-bold text-[#17201B]">2. Balance entre Requerimientos y Alimentos Consumidos</h3>
          <p className="text-xs text-[#647068]">
            Para Monensina y Urea, el requerimiento representa la dosis máxima tolerable sin trastornos sanitarios.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead className="bg-[#F5F6F2] text-[11px] font-semibold uppercase tracking-wide text-[#526058] border-b border-[#E3E6DE]">
              <tr>
                <th className="py-2.5 px-5">Parámetro</th>
                <th className="py-2.5 px-3 text-right">Requerido / Máx.</th>
                <th className="py-2.5 px-3 text-right">Ofrecido</th>
                <th className="py-2.5 px-3 text-right">Balance Final</th>
                <th className="py-2.5 px-3 min-w-[160px]">Cobertura</th>
                <th className="py-2.5 px-5 text-right">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEFE8]">
              {analysis.balances.map((b) => {
                const dec = b.key === 'ca' || b.key === 'p' || b.key === 'urea' || b.key === 'monensin' ? 1 : 3;
                const conv = (v: number) =>
                  b.key === 'cms' || b.key === 'pb'
                    ? formatMassNumber(v, settings, dec)
                    : b.key === 'ca' || b.key === 'p' || b.key === 'urea'
                      ? fmtNum(toDisplayMicro(v, settings), dec)
                      : fmtNum(v, dec);
                const unitDisp =
                  b.key === 'cms'
                    ? `${mUnit} MS/cab/d`
                    : b.key === 'pb'
                      ? `${mUnit} PB/cab/d`
                      : b.key === 'ca'
                        ? `${uUnit} Ca/cab/d`
                        : b.key === 'p'
                          ? `${uUnit} P/cab/d`
                          : b.key === 'urea'
                            ? `${uUnit}/cab/d`
                            : b.unit;
                const barW = Math.min(100, Math.max(0, b.pctCobertura));
                const barColor =
                  b.status === 'optimo'
                    ? '#1B7A43'
                    : b.status === 'alerta'
                      ? '#D98B1E'
                      : b.status === 'deficit' || b.status === 'peligro'
                        ? '#CF3E4D'
                        : '#2E72A8';
                return (
                  <tr key={b.key}>
                    <td className="py-3 px-5">
                      <div className="font-semibold text-[#17201B]">{translateNutrientLabel(b.key, settings.locale)}</div>
                      <div className="text-[11px] text-[#647068]">{unitDisp}</div>
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums">{conv(b.requerido)}</td>
                    <td className="py-3 px-3 text-right tabular-nums font-semibold">{conv(b.ofrecido)}</td>
                    <td
                      className={`py-3 px-3 text-right tabular-nums font-bold ${
                        b.isMaxLimit
                          ? b.balance < 0
                            ? 'text-red-700'
                            : 'text-emerald-700'
                          : b.balance < -0.001
                            ? 'text-rose-700'
                            : 'text-emerald-700'
                      }`}
                    >
                      {b.isMaxLimit
                        ? b.balance >= 0
                          ? `Margen ${conv(b.balance)}`
                          : `-${conv(Math.abs(b.balance))}`
                        : `${b.balance >= 0 ? '+' : ''}${conv(b.balance)}`}
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-[#ECEFE7] rounded-full overflow-hidden">
                          <div className="h-full rounded-full transition-all" style={{ width: `${barW}%`, backgroundColor: barColor }} />
                        </div>
                        <span className="text-xs font-semibold tabular-nums w-11 text-right">
                          {fmtNum(b.pctCobertura, 0)}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-5 text-right">
                      <StatusBadge status={b.status} isMaxLimit={b.isMaxLimit} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Concentración + Eficiencia de Conversión */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white border border-[#E3E6DE] rounded-2xl overflow-hidden shadow-sm">
          <div className="px-5 py-3.5 border-b border-[#E3E6DE] bg-[#FAFAF7]">
            <h3 className="text-sm font-bold text-[#17201B]">3. Concentración de la Dieta (Requerida vs Ofrecida)</h3>
            <p className="text-xs text-[#647068]">Esencial para validar alimentos balanceados y densidad nutricional de la ración.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="bg-[#F5F6F2] text-[11px] font-semibold uppercase tracking-wide text-[#526058] border-b border-[#E3E6DE]">
                <tr>
                  <th className="py-2.5 px-5">Nutriente / kg MS</th>
                  <th className="py-2.5 px-3 text-right">Requerida</th>
                  <th className="py-2.5 px-3 text-right">Ofrecida</th>
                  <th className="py-2.5 px-5 text-right">Diferencia</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEFE8]">
                {analysis.concentrations.map((c) => {
                  const isEnergy = c.key === 'em' || c.key === 'enl';
                  const convC = (v: number) => (isEnergy ? toDisplayEnergyConc(v, settings) : v);
                  const unitC = isEnergy
                    ? `${eUnit} MS`
                    : c.key === 'pb'
                      ? `${mUnit} PB/${mUnit} MS`
                      : `${uUnit} ${c.key === 'ca' ? 'Ca' : 'P'}/kg MS`;
                  return (
                    <tr key={c.key}>
                      <td className="py-2.5 px-5">
                        <div className="font-medium text-[#17201B]">{c.label}</div>
                        <div className="text-[11px] text-[#647068]">{unitC}</div>
                      </td>
                      <td className="py-2.5 px-3 text-right tabular-nums">{fmtNum(convC(c.requerida), 3)}</td>
                      <td className="py-2.5 px-3 text-right tabular-nums font-bold text-[#17201B]">
                        {fmtNum(convC(c.ofrecida), 3)}
                      </td>
                      <td
                        className={`py-2.5 px-5 text-right tabular-nums font-semibold ${
                          c.diff >= 0 ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {c.diff >= 0 ? '+' : ''}
                        {fmtNum(convC(c.diff), 3)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white border border-[#E3E6DE] rounded-2xl p-5 shadow-sm flex flex-col justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-[#17201B] mb-3">Indicadores Zootécnicos</h3>
            <div className="space-y-3">
              <div className="rounded-xl bg-[#F2F8F4] border border-[#CFE3D6] p-3.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#1B5E3C]">
                  Eficiencia de Conversión
                </div>
                <div className="text-2xl font-bold text-[#123D27] tabular-nums mt-1">
                  {analysis.eficienciaConversion ? `${fmtNum(analysis.eficienciaConversion, 2)} : 1` : '—'}
                </div>
                <div className="text-xs text-[#4A554E] mt-0.5">
                  kg MS consumidos por kg de carne producido
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl bg-[#FAFAF7] border border-[#E3E6DE] p-3">
                  <div className="text-[#647068]">Relación Ca:P</div>
                  <div className="text-lg font-bold text-[#17201B] tabular-nums mt-0.5">
                    {analysis.relacionCaP ? `${fmtNum(analysis.relacionCaP, 2)}:1` : '—'}
                  </div>
                  <div className="text-[10px] text-[#728077]">Ideal: 1,5 – 2,0:1</div>
                </div>
                <div className="rounded-xl bg-[#FAFAF7] border border-[#E3E6DE] p-3">
                  <div className="text-[#647068]">MS / Peso Vivo</div>
                  <div className="text-lg font-bold text-[#17201B] tabular-nums mt-0.5">
                    {requirement.pesoVivo > 0
                      ? `${fmtNum((analysis.total.kgMs / requirement.pesoVivo) * 100, 2)}%`
                      : '—'}
                  </div>
                  <div className="text-[10px] text-[#728077]">% del PV/día</div>
                </div>
              </div>
            </div>
          </div>
          <p className="text-[11px] text-[#647068] border-t border-[#ECEFE7] pt-3">
            Como criterio técnico recomendado, es aconsejable cerrar el balance con un ligero exceso (en lugar de déficit) para contemplar pérdidas por clima, barro o desperdicio.
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white border border-[#E3E6DE] rounded-2xl p-5 shadow-sm">
          <h3 className="text-sm font-bold text-[#17201B] mb-1">Origen de los Nutrientes por Grupo (%)</h3>
          <p className="text-xs text-[#647068] mb-4">Contribución relativa de FF, FC, Concentrados y Minerales</p>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={supplyByGroupData} layout="vertical" margin={{ left: 10, right: 16 }}>
                <XAxis type="number" domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: '#647068' }} />
                <YAxis type="category" dataKey="nutrient" width={54} tick={{ fontSize: 12, fill: '#2A342E' }} />
                <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #E3E6DE', fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="FF" name="Forrajes Frescos" stackId="a" fill="#1B7A43" />
                <Bar dataKey="FC" name="Forrajes Conserv." stackId="a" fill="#B4791C" />
                <Bar dataKey="C" name="Concentrados" stackId="a" fill="#2B5B84" />
                <Bar dataKey="SM" name="Minerales" stackId="a" fill="#6E5A8A" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-[#E3E6DE] rounded-2xl p-5 shadow-sm">
          <h3 className="text-sm font-bold text-[#17201B] mb-1">Concentración Requerida vs Ofrecida</h3>
          <p className="text-xs text-[#647068] mb-4">Comparación directa de densidad nutricional por kg MS</p>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={concChartData} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#4A554E' }} />
                <YAxis tick={{ fontSize: 11, fill: '#647068' }} />
                <Tooltip
                  formatter={(v, name, item) => [fmtNum(Number(v), 3), `${name} · ${item.payload.fullName}`]}
                  contentStyle={{ borderRadius: 10, border: '1px solid #E3E6DE', fontSize: 12 }}
                />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <ReferenceLine y={0} stroke="#D4D9CD" />
                <Bar dataKey="Requerida" fill="#9AA59D" radius={[5, 5, 0, 0]} />
                <Bar dataKey="Ofrecida" fill="#1B5E3C" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

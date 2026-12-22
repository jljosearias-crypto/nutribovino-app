'use client';

import React, { useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  CartesianGrid,
} from 'recharts';
import { Target, TrendingUp, AlertTriangle, ShieldCheck } from 'lucide-react';
import { ActiveRequirement, DietAnalysis } from '@/lib/types';
import {
  CURRENCY_META,
  formatMoney,
  getRate,
  getUiText,
  GlobalSettings,
  KG_TO_LB,
  massUnit,
  toDisplayCurrency,
} from '@/lib/i18n';
import { fmtNum } from '@/lib/calculations';

interface SensitivityCardProps {
  requirement: ActiveRequirement;
  analysis: DietAnalysis;
  settings: GlobalSettings;
  productSalePriceUsd: number; // USD per kg live weight (beef) or per liter (milk)
  onChangeSalePriceUsd: (usd: number) => void;
}

const DELTAS = [-0.2, -0.1, 0, 0.1, 0.2];

export function SensitivityCard({
  requirement,
  analysis,
  settings,
  productSalePriceUsd,
  onChangeSalePriceUsd,
}: SensitivityCardProps) {
  const [viewMode, setViewMode] = useState<'day' | 'unit'>('day');
  const txt = getUiText(settings.locale).costs;
  const isLecheLact = requirement.mode === 'leche' && requirement.subMode === 'lactancia';

  const outputPerDay = isLecheLact ? requirement.leche : requirement.gdp; // L/d or kg/d
  const baseCostDayUsd = analysis.total.costoCabDia;
  const rate = getRate(settings);
  const symbol = CURRENCY_META[settings.currency].symbol;
  const unitLabel = isLecheLact ? 'L' : massUnit(settings);

  // Convert sale price input between display unit and internal USD/kg (or USD/L)
  const priceFactorToUsd =
    !isLecheLact && settings.unitSystem === 'imperial' ? KG_TO_LB / rate : 1 / rate;
  const displaySalePrice = Number((productSalePriceUsd / priceFactorToUsd).toFixed(rate >= 100 ? 2 : 3));

  const baseRevenueDayUsd = outputPerDay * productSalePriceUsd;
  const baseMarginDayUsd = baseRevenueDayUsd - baseCostDayUsd;
  const baseMarginUnitUsd = outputPerDay > 0 ? baseMarginDayUsd / outputPerDay : 0;

  // Break-even metrics
  const breakEvenPriceUsd = outputPerDay > 0 ? baseCostDayUsd / outputPerDay : null; // USD/kg or USD/L
  const breakEvenDisplayPrice =
    breakEvenPriceUsd !== null
      ? isLecheLact
        ? breakEvenPriceUsd * rate
        : settings.unitSystem === 'imperial'
          ? (breakEvenPriceUsd / KG_TO_LB) * rate
          : breakEvenPriceUsd * rate
      : null;

  const maxCostIncreasePct =
    baseCostDayUsd > 0 ? ((baseRevenueDayUsd - baseCostDayUsd) / baseCostDayUsd) * 100 : null;

  // Chart data: vary selling price from -20% to +20% (vs fixed current cost & ±10% cost)
  const chartData = DELTAS.map((d) => {
    const label = d === 0 ? 'Base (0%)' : `${d > 0 ? '+' : ''}${Math.round(d * 100)}%`;
    const revUsd = baseRevenueDayUsd * (1 + d);
    const costUsd = baseCostDayUsd;
    const costHighUsd = baseCostDayUsd * 1.2;
    return {
      label,
      Ingreso: Number(toDisplayCurrency(revUsd, settings).toFixed(2)),
      CostoBase: Number(toDisplayCurrency(costUsd, settings).toFixed(2)),
      CostoMas20: Number(toDisplayCurrency(costHighUsd, settings).toFixed(2)),
      Margen: Number(toDisplayCurrency(revUsd - costUsd, settings).toFixed(2)),
    };
  });

  const cellClass = (marginUsd: number) => {
    const ratio = baseCostDayUsd > 0 ? marginUsd / baseCostDayUsd : 0;
    if (marginUsd < 0) return 'bg-rose-50 text-rose-800 border-rose-200';
    if (ratio < 0.08) return 'bg-amber-50 text-amber-900 border-amber-200';
    return 'bg-emerald-50 text-emerald-900 border-emerald-200';
  };

  return (
    <div className="bg-white border border-[#E3E6DE] rounded-2xl p-5 shadow-sm space-y-5">
      {/* Header + Sale Price Input */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#ECEFE7] pb-4">
        <div>
          <h3 className="text-base font-bold text-[#17201B] flex items-center gap-2">
            <Target className="w-4 h-4 text-[#1B5E3C]" />
            {txt.sensitivityTitle}
          </h3>
          <p className="text-xs text-[#647068] mt-0.5">{txt.sensitivitySub}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#FAFAF7] border border-[#D4D9CD] text-xs">
            <span className="font-semibold text-[#4A554E]">
              {isLecheLact ? txt.salePriceMilk : txt.salePriceBeef} ({symbol}/{unitLabel}):
            </span>
            <input
              type="number"
              min={0}
              step={rate >= 100 ? 10 : 0.05}
              value={displaySalePrice}
              onChange={(e) => {
                const val = Math.max(0, parseFloat(e.target.value) || 0);
                onChangeSalePriceUsd(val * priceFactorToUsd);
              }}
              className="w-24 px-2 py-1 text-right font-bold tabular-nums rounded-lg border border-[#C9CFC2] bg-white focus:outline-none focus:border-[#1B5E3C]"
            />
          </div>

          <div className="inline-flex p-0.5 rounded-lg bg-[#EAECE6] border border-[#DCE0D6] text-xs">
            <button
              type="button"
              onClick={() => setViewMode('day')}
              className={`px-2.5 py-1 rounded-md font-semibold transition-all ${
                viewMode === 'day' ? 'bg-white text-[#1B5E3C] shadow-sm' : 'text-[#5A665E]'
              }`}
            >
              {txt.marginDayMode}
            </button>
            <button
              type="button"
              onClick={() => setViewMode('unit')}
              className={`px-2.5 py-1 rounded-md font-semibold transition-all ${
                viewMode === 'unit' ? 'bg-white text-[#1B5E3C] shadow-sm' : 'text-[#5A665E]'
              }`}
            >
              {txt.marginUnitMode}
            </button>
          </div>
        </div>
      </div>

      {/* Break-even Highlight KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-xl p-3.5 border border-[#CFE3D6] bg-[#F2F8F4]">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#1B5E3C]">
            <Target className="w-3.5 h-3.5" /> {txt.breakEvenPrice}
          </div>
          <div className="text-xl font-extrabold text-[#123D27] tabular-nums mt-1">
            {breakEvenDisplayPrice !== null
              ? `${symbol}${breakEvenDisplayPrice.toLocaleString('es-AR', {
                  minimumFractionDigits: rate >= 100 ? 0 : 2,
                  maximumFractionDigits: rate >= 100 ? 0 : 3,
                })} / ${unitLabel}`
              : '—'}
          </div>
          <div className="text-[11px] text-[#3B5948] mt-0.5">
            {outputPerDay > 0
              ? `Cubre ${formatMoney(baseCostDayUsd, settings)}/cab/d con ${fmtNum(
                  !isLecheLact && settings.unitSystem === 'imperial' ? outputPerDay * KG_TO_LB : outputPerDay,
                  2
                )} ${unitLabel}/d`
              : 'Defina GDP o producción de leche > 0'}
          </div>
        </div>

        <div
          className={`rounded-xl p-3.5 border ${
            baseMarginDayUsd >= 0
              ? 'border-emerald-200 bg-emerald-50/70'
              : 'border-rose-200 bg-rose-50/70'
          }`}
        >
          <div
            className={`flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider ${
              baseMarginDayUsd >= 0 ? 'text-emerald-800' : 'text-rose-800'
            }`}
          >
            {baseMarginDayUsd >= 0 ? (
              <ShieldCheck className="w-3.5 h-3.5" />
            ) : (
              <AlertTriangle className="w-3.5 h-3.5" />
            )}
            {viewMode === 'day' ? txt.currentMarginDay : txt.currentMarginUnit}
          </div>
          <div
            className={`text-xl font-extrabold tabular-nums mt-1 ${
              baseMarginDayUsd >= 0 ? 'text-emerald-900' : 'text-rose-900'
            }`}
          >
            {viewMode === 'day'
              ? formatMoney(baseMarginDayUsd, settings)
              : `${formatMoney(
                  !isLecheLact && settings.unitSystem === 'imperial'
                    ? baseMarginUnitUsd / KG_TO_LB
                    : baseMarginUnitUsd,
                  settings,
                  rate >= 100 ? 0 : 3
                )} / ${unitLabel}`}
          </div>
          <div className="text-[11px] text-[#4A554E] mt-0.5 tabular-nums">
            Rodeo ({requirement.cabezas} cab): {formatMoney(baseMarginDayUsd * requirement.cabezas, settings)}/día
          </div>
        </div>

        <div className="rounded-xl p-3.5 border border-[#E3E6DE] bg-[#FAFAF7]">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5A665E]">
            <TrendingUp className="w-3.5 h-3.5 text-[#2B5B84]" /> {txt.maxCostIncrease}
          </div>
          <div className="text-xl font-extrabold text-[#17201B] tabular-nums mt-1">
            {maxCostIncreasePct !== null
              ? `${maxCostIncreasePct >= 0 ? '+' : ''}${fmtNum(maxCostIncreasePct, 1)}%`
              : '—'}
          </div>
          <div className="text-[11px] text-[#647068] mt-0.5">
            {maxCostIncreasePct !== null && maxCostIncreasePct >= 0
              ? 'Colchón antes de margen negativo'
              : 'Costo actual supera el ingreso'}
          </div>
        </div>
      </div>

      {/* Matrix + Chart */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start">
        {/* 5x5 Sensitivity Matrix */}
        <div>
          <div className="text-xs font-bold text-[#17201B] mb-2">
            {txt.matrixTitle} ({viewMode === 'day' ? `${symbol}/cab/d` : `${symbol}/${unitLabel}`})
          </div>
          <div className="overflow-x-auto border border-[#E3E6DE] rounded-xl">
            <table className="w-full text-center border-collapse text-xs">
              <thead>
                <tr className="bg-[#F5F6F2] text-[#4A554E]">
                  <th className="py-2 px-2 border-b border-r border-[#E3E6DE] text-[10px] font-bold uppercase">
                    {txt.costVarAxis} ↓ \ {txt.priceVarAxis} →
                  </th>
                  {DELTAS.map((dp) => (
                    <th
                      key={dp}
                      className={`py-2 px-2 border-b border-[#E3E6DE] font-bold tabular-nums ${
                        dp === 0 ? 'bg-[#E4F2EA] text-[#144A2F]' : ''
                      }`}
                    >
                      {dp > 0 ? `+${dp * 100}%` : `${dp * 100}%`}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {DELTAS.map((dc) => (
                  <tr key={dc}>
                    <td
                      className={`py-2 px-2 border-r border-b border-[#E3E6DE] font-bold tabular-nums ${
                        dc === 0 ? 'bg-[#E4F2EA] text-[#144A2F]' : 'bg-[#FAFAF7] text-[#4A554E]'
                      }`}
                    >
                      {dc > 0 ? `+${dc * 100}%` : `${dc * 100}%`}
                    </td>
                    {DELTAS.map((dp) => {
                      const rev = baseRevenueDayUsd * (1 + dp);
                      const cst = baseCostDayUsd * (1 + dc);
                      const marginDayUsd = rev - cst;
                      const displayValUsd =
                        viewMode === 'day'
                          ? marginDayUsd
                          : outputPerDay > 0
                            ? !isLecheLact && settings.unitSystem === 'imperial'
                              ? marginDayUsd / (outputPerDay * KG_TO_LB)
                              : marginDayUsd / outputPerDay
                            : 0;
                      const isCenter = dc === 0 && dp === 0;
                      return (
                        <td
                          key={dp}
                          className={`py-2 px-1.5 border-b border-[#ECEFE8] tabular-nums font-semibold ${cellClass(
                            marginDayUsd
                          )} ${isCenter ? 'ring-2 ring-inset ring-[#1B5E3C] font-extrabold' : ''}`}
                        >
                          {formatMoney(
                            displayValUsd,
                            settings,
                            viewMode === 'unit' ? (rate >= 100 ? 0 : 2) : rate >= 100 ? 0 : 2
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-2 flex flex-wrap gap-3 text-[10px] text-[#647068]">
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-200 border border-emerald-400" /> Margen positivo
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-amber-100 border border-amber-300" /> Cerca del equilibrio
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-rose-100 border border-rose-300" /> Pérdida económica
            </span>
          </div>
        </div>

        {/* Chart */}
        <div>
          <div className="text-xs font-bold text-[#17201B] mb-2">{txt.chartTitle}</div>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} margin={{ top: 10, right: 12, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ECEFE7" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#4A554E' }} />
                <YAxis tick={{ fontSize: 11, fill: '#647068' }} tickFormatter={(v) => `${symbol}${v}`} />
                <Tooltip
                  formatter={(v, name) => [`${symbol}${Number(v).toLocaleString('es-AR', { maximumFractionDigits: 2 })}`, name]}
                  contentStyle={{ borderRadius: 10, border: '1px solid #E3E6DE', fontSize: 12 }}
                />
                <ReferenceLine y={0} stroke="#9AA59D" />
                <Bar dataKey="Ingreso" name="Ingreso diario" fill="#1B7A43" radius={[5, 5, 0, 0]} maxBarSize={42} />
                <Line type="monotone" dataKey="CostoBase" name="Costo actual" stroke="#2B5B84" strokeWidth={2.5} dot={{ r: 3 }} />
                <Line
                  type="monotone"
                  dataKey="CostoMas20"
                  name="Costo +20%"
                  stroke="#CF3E4D"
                  strokeDasharray="5 4"
                  strokeWidth={2}
                  dot={{ r: 2.5 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

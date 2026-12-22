'use client';

import React, { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts';
import { Calculator, DollarSign, TrendingDown } from 'lucide-react';
import {
  ActiveRequirement,
  CostMethod,
  DietAnalysis,
  DietEntry,
  FeedCostConfig,
  FeedGroup,
} from '@/lib/types';
import {
  calcTotalCostoHa,
  fmtNum,
  GROUP_LABELS,
} from '@/lib/calculations';
import {
  CURRENCY_META,
  DEFAULT_GLOBAL_SETTINGS,
  formatCostPerMass,
  formatMass,
  formatMoney,
  fromPriceInputValue,
  getRate,
  getUiText,
  GlobalSettings,
  massUnit,
  priceInputUnitLabel,
  toDisplayCurrency,
  toPriceInputValue,
} from '@/lib/i18n';
import { GroupBadge, KpiCard, SectionHeader } from './ui/Badges';
import { SensitivityCard } from './SensitivityCard';

interface CostsTabProps {
  requirement: ActiveRequirement;
  analysis: DietAnalysis;
  settings?: GlobalSettings;
  productSalePriceUsd?: number;
  onChangeSalePriceUsd?: (usd: number) => void;
  onUpdateEntry: (uid: string, patch: Partial<DietEntry>) => void;
}

export function CostsTab({
  requirement,
  analysis,
  settings = DEFAULT_GLOBAL_SETTINGS,
  productSalePriceUsd = 2.2,
  onChangeSalePriceUsd,
  onUpdateEntry,
}: CostsTabProps) {
  const [valorUta, setValorUta] = useState<number>(60);
  const [utasLaboreo, setUtasLaboreo] = useState<Record<string, number>>({});
  const txt = getUiText(settings.locale).costs;
  const symbol = CURRENCY_META[settings.currency].symbol;
  const mUnit = massUnit(settings);
  const rate = getRate(settings);

  const isLecheLact = requirement.mode === 'leche' && requirement.subMode === 'lactancia';

  const updateCost = (uid: string, current: FeedCostConfig, patch: Partial<FeedCostConfig>) => {
    onUpdateEntry(uid, { cost: { ...current, ...patch } });
  };

  const nutrientCostData = analysis.entries
    .filter((e) => e.group !== 'SM' && e.costoPorMcalEm !== null && e.costoPorMcalEm > 0)
    .map((e) => ({
      name: e.name.length > 22 ? e.name.slice(0, 22) + '…' : e.name,
      fullName: e.name,
      costoMcal: Number(toDisplayCurrency(e.costoPorMcalEm ?? 0, settings).toFixed(4)),
      costoPb: Number(toDisplayCurrency(e.costoPorKgPb ?? 0, settings).toFixed(3)),
      color: GROUP_LABELS[e.group].color,
    }))
    .sort((a, b) => a.costoMcal - b.costoMcal);

  return (
    <div className="space-y-6">
      <SectionHeader
        title={txt.title}
        description={txt.subtitle}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center px-2.5 py-1.5 rounded-xl bg-[#E4F2EA] border border-[#CFE3D6] text-[11px] font-bold text-[#144A2F]">
              {settings.priceInputMode === 'usd_ton' ? 'Modo carga: USD/tn' : `Modo carga: ${symbol}/kg`}
            </span>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-[#D4D9CD] text-xs">
              <Calculator className="w-3.5 h-3.5 text-[#1B5E3C]" />
              <span className="text-[#526058]">UTA:</span>
              <input
                type="number"
                min={0}
                step={1}
                value={valorUta}
                onChange={(e) => setValorUta(Math.max(0, parseFloat(e.target.value) || 0))}
                className="w-16 text-right font-bold tabular-nums px-1.5 py-0.5 border border-[#D4D9CD] rounded bg-[#FAFAF7]"
              />
              <span className="text-[#647068]">USD/UTA</span>
            </div>
          </div>
        }
      />

      {/* Economic Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <KpiCard
          label="Costo / Animal / Día"
          value={formatMoney(analysis.total.costoCabDia, settings)}
          sub={`Total MS: ${formatMass(analysis.total.kgMs, settings, 2)}/cab/d`}
          icon={<DollarSign className="w-4 h-4" />}
        />
        <KpiCard
          label={isLecheLact ? 'Costo / Litro de Leche' : `Costo / ${mUnit} Carne`}
          value={
            isLecheLact
              ? analysis.costoPorLitroLeche
                ? formatMoney(analysis.costoPorLitroLeche, settings)
                : '—'
              : analysis.costoPorKgCarne
                ? formatCostPerMass(analysis.costoPorKgCarne, settings)
                : '—'
          }
          sub={
            isLecheLact
              ? `Producción: ${fmtNum(requirement.leche, 1)} L/VO/d`
              : `GDP objetivo: ${formatMass(requirement.gdp, settings, 2)}/d`
          }
          icon={<TrendingDown className="w-4 h-4" />}
          accent="#2B5B84"
        />
        <KpiCard
          label={`Rodeo (${requirement.cabezas} cab) / Día`}
          value={formatMoney(analysis.total.costoCabDia * requirement.cabezas, settings)}
          sub={`Mensual (30 d): ${formatMoney(analysis.total.costoCabDia * requirement.cabezas * 30, settings, 0)}`}
          accent="#B4791C"
        />
        <KpiCard
          label="Alimento Balanceado"
          value={analysis.totalConcentradosMs > 0 ? formatCostPerMass(analysis.costoBalanceadoPorKgMs, settings) : '—'}
          sub={
            analysis.totalConcentradosMs > 0
              ? `/${mUnit} MS · ${formatCostPerMass(analysis.costoBalanceadoPorKgTc, settings)}/${mUnit} tal cual`
              : 'Sin concentrados'
          }
          accent="#6E5A8A"
        />
      </div>

      {/* Group cost summary table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E3E6DE] rounded-2xl overflow-hidden shadow-sm">
          <div className="px-5 py-3.5 border-b border-[#E3E6DE] bg-[#FAFAF7]">
            <h3 className="text-sm font-bold text-[#17201B]">Resumen Económico por Grupo</h3>
          </div>
          <table className="w-full text-left border-collapse text-sm">
            <thead className="bg-[#F5F6F2] text-[10px] font-semibold uppercase tracking-wide text-[#526058] border-b border-[#E3E6DE]">
              <tr>
                <th className="py-2 px-4">Componente</th>
                <th className="py-2 px-3 text-right">{symbol}/cab/d</th>
                <th className="py-2 px-4 text-right">%</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEFE8]">
              {(['FF', 'FC', 'C', 'SM'] as FeedGroup[]).map((g) => {
                const c = analysis.byGroup[g].costoCabDia;
                const pct = analysis.total.costoCabDia > 0 ? (c / analysis.total.costoCabDia) * 100 : 0;
                return (
                  <tr key={g}>
                    <td className="py-2.5 px-4 font-medium text-[#17201B] flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: GROUP_LABELS[g].color }} />
                      {GROUP_LABELS[g].short}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums">{formatMoney(c, settings)}</td>
                    <td className="py-2.5 px-4 text-right tabular-nums text-[#647068]">{fmtNum(pct, 1)}%</td>
                  </tr>
                );
              })}
              <tr className="bg-[#F2F8F4] font-bold">
                <td className="py-2.5 px-4 text-[#17201B]">TOTAL DIARIO</td>
                <td className="py-2.5 px-3 text-right tabular-nums text-[#1B5E3C]">
                  {formatMoney(analysis.total.costoCabDia, settings)}
                </td>
                <td className="py-2.5 px-4 text-right tabular-nums">100%</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="lg:col-span-2 bg-white border border-[#E3E6DE] rounded-2xl p-5 shadow-sm">
          <h3 className="text-sm font-bold text-[#17201B] mb-1">Costo por Mcal de Energía Metabolizable</h3>
          <p className="text-xs text-[#647068] mb-3">
            Permite identificar de un vistazo qué ingredientes aportan energía más barata en base MS ({symbol}/Mcal EM).
          </p>
          {nutrientCostData.length > 0 ? (
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={nutrientCostData} layout="vertical" margin={{ left: 10, right: 20 }}>
                  <XAxis type="number" tick={{ fontSize: 11, fill: '#647068' }} tickFormatter={(v) => `${symbol}${v}`} />
                  <YAxis type="category" dataKey="name" width={155} tick={{ fontSize: 11, fill: '#2A342E' }} />
                  <Tooltip
                    formatter={(val, _n, item) => [
                      `${symbol}${fmtNum(Number(val), rate >= 100 ? 1 : 4)} / Mcal EM`,
                      item.payload.fullName,
                    ]}
                    contentStyle={{ borderRadius: 10, border: '1px solid #E3E6DE', fontSize: 12 }}
                  />
                  <Bar dataKey="costoMcal" radius={[0, 5, 5, 0]} maxBarSize={26}>
                    {nutrientCostData.map((d, idx) => (
                      <Cell key={idx} fill={d.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-[180px] flex items-center justify-center text-xs text-[#647068]">
              Cargue costos positivos en sus alimentos energéticos/forrajes para comparar {symbol}/Mcal EM.
            </div>
          )}
        </div>
      </div>

      {/* Economic Sensitivity & Break-even Card */}
      {onChangeSalePriceUsd && (
        <SensitivityCard
          requirement={requirement}
          analysis={analysis}
          settings={settings}
          productSalePriceUsd={productSalePriceUsd}
          onChangeSalePriceUsd={onChangeSalePriceUsd}
        />
      )}

      {/* Per-ingredient cost cards */}
      <div className="space-y-3.5">
        <h3 className="text-sm font-bold text-[#17201B]">Configuración de Costos por Ingrediente</h3>
        {analysis.entries.length === 0 ? (
          <div className="bg-white border border-[#E3E6DE] rounded-2xl p-8 text-center text-sm text-[#647068]">
            Aún no hay alimentos en la dieta. Agregue ingredientes en la pestaña <strong>Dieta y Alimentos</strong>.
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-3.5">
            {analysis.entries.map((e) => {
              const totalHa = calcTotalCostoHa(e.cost);
              return (
                <div
                  key={e.uid}
                  className="bg-white border border-[#E3E6DE] rounded-2xl p-4 shadow-sm space-y-3"
                >
                  <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-[#ECEFE7]">
                    <div>
                      <div className="flex items-center gap-2">
                        <GroupBadge group={e.group} />
                        <span className="font-bold text-sm text-[#17201B]">{e.name}</span>
                      </div>
                      <div className="text-xs text-[#647068] mt-0.5 tabular-nums">
                        {e.subgroup} · Consumo: {fmtNum(e.kgMs, 2)} kg MS/d · MS {fmtNum(e.ms * 100, 1)}%
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-bold text-[#1B5E3C] tabular-nums">
                        {formatCostPerMass(e.costoPorKgMs, settings)} / {mUnit} MS
                      </div>
                      <div className="text-[11px] text-[#526058] tabular-nums">
                        {formatMoney(e.costoCabDia, settings)} /cab/día
                      </div>
                    </div>
                  </div>

                  {/* Method selector */}
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold text-[#5A665E]">Método de cálculo:</span>
                    <select
                      value={e.cost.method}
                      onChange={(ev) =>
                        updateCost(e.uid, e.cost, { method: ev.target.value as CostMethod })
                      }
                      className="px-2.5 py-1 rounded-lg border border-[#D4D9CD] bg-[#FAFAF7] font-medium text-[#17201B]"
                    >
                      <option value="directo_ms">Precio directo ({priceInputUnitLabel(settings, 'MS')})</option>
                      <option value="directo_tc">Precio directo tal cual ({priceInputUnitLabel(settings, 'TC')})</option>
                      <option value="por_ha">Por hectárea (verdeos / silaje / cosechado)</option>
                      <option value="pastura_ha">Pastura plurianual (USD/ha ÷ años)</option>
                      <option value="por_unidad">Por unidad (rollo / silopack)</option>
                    </select>
                  </div>

                  {/* Method inputs */}
                  {(e.cost.method === 'directo_ms' || e.cost.method === 'directo_tc') && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                      <label className="text-[#526058]">
                        {priceInputUnitLabel(settings, e.cost.method === 'directo_ms' ? 'MS' : 'TC')}
                        <input
                          type="number"
                          min={0}
                          step={settings.priceInputMode === 'usd_ton' ? 5 : rate >= 100 ? 10 : 0.01}
                          value={toPriceInputValue(e.cost.precioDirecto, settings)}
                          onChange={(ev) =>
                            updateCost(e.uid, e.cost, {
                              precioDirecto: fromPriceInputValue(parseFloat(ev.target.value) || 0, settings),
                            })
                          }
                          className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-[#D4D9CD] bg-white font-semibold tabular-nums"
                        />
                      </label>
                      <div className="rounded-lg bg-[#F5F6F2] p-2">
                        <div className="text-[#647068]">Equiv. USD/tn TC</div>
                        <div className="font-bold text-[#17201B] tabular-nums mt-0.5">
                          US${fmtNum(e.costoPorKgTc * 1000, 0)}
                        </div>
                      </div>
                      <div className="rounded-lg bg-[#F5F6F2] p-2">
                        <div className="text-[#647068]">Costo {symbol}/{mUnit} PB</div>
                        <div className="font-bold text-[#17201B] tabular-nums mt-0.5">
                          {e.costoPorKgPb ? formatCostPerMass(e.costoPorKgPb, settings) : '—'}
                        </div>
                      </div>
                    </div>
                  )}

                  {e.cost.method === 'por_unidad' && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                      <label className="text-[#526058]">
                        Costo por rollo/pack (USD)
                        <input
                          type="number"
                          min={0}
                          step={1}
                          value={e.cost.costoUnidad}
                          onChange={(ev) =>
                            updateCost(e.uid, e.cost, {
                              costoUnidad: Math.max(0, parseFloat(ev.target.value) || 0),
                            })
                          }
                          className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-[#D4D9CD] bg-white font-semibold tabular-nums"
                        />
                      </label>
                      <label className="text-[#526058]">
                        kg MS por unidad
                        <input
                          type="number"
                          min={1}
                          step={10}
                          value={e.cost.kgMsUnidad}
                          onChange={(ev) =>
                            updateCost(e.uid, e.cost, {
                              kgMsUnidad: Math.max(1, parseFloat(ev.target.value) || 1),
                            })
                          }
                          className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-[#D4D9CD] bg-white font-semibold tabular-nums"
                        />
                      </label>
                      <div className="rounded-lg bg-[#F2F8F4] p-2">
                        <div className="text-[#1B5E3C]">Resultante {symbol}/{mUnit} MS</div>
                        <div className="font-bold text-[#123D27] tabular-nums mt-0.5">
                          {formatCostPerMass(e.costoPorKgMs, settings)}
                        </div>
                      </div>
                    </div>
                  )}

                  {(e.cost.method === 'por_ha' || e.cost.method === 'pastura_ha') && (
                    <div className="space-y-2.5">
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                        <label className="text-[#526058]">
                          Laboreo ($/ha)
                          <input
                            type="number"
                            min={0}
                            step={5}
                            value={e.cost.laboreo}
                            onChange={(ev) =>
                              updateCost(e.uid, e.cost, {
                                laboreo: Math.max(0, parseFloat(ev.target.value) || 0),
                              })
                            }
                            className="mt-0.5 w-full px-2 py-1 rounded border border-[#D4D9CD] bg-white tabular-nums font-medium"
                          />
                        </label>
                        <label className="text-[#526058]">
                          Semilla ($/ha)
                          <input
                            type="number"
                            min={0}
                            step={5}
                            value={e.cost.semilla}
                            onChange={(ev) =>
                              updateCost(e.uid, e.cost, {
                                semilla: Math.max(0, parseFloat(ev.target.value) || 0),
                              })
                            }
                            className="mt-0.5 w-full px-2 py-1 rounded border border-[#D4D9CD] bg-white tabular-nums font-medium"
                          />
                        </label>
                        <label className="text-[#526058]">
                          Fertilizante ($/ha)
                          <input
                            type="number"
                            min={0}
                            step={5}
                            value={e.cost.fertilizante}
                            onChange={(ev) =>
                              updateCost(e.uid, e.cost, {
                                fertilizante: Math.max(0, parseFloat(ev.target.value) || 0),
                              })
                            }
                            className="mt-0.5 w-full px-2 py-1 rounded border border-[#D4D9CD] bg-white tabular-nums font-medium"
                          />
                        </label>
                        <label className="text-[#526058]">
                          Agroquímicos ($/ha)
                          <input
                            type="number"
                            min={0}
                            step={5}
                            value={e.cost.agroquimicos}
                            onChange={(ev) =>
                              updateCost(e.uid, e.cost, {
                                agroquimicos: Math.max(0, parseFloat(ev.target.value) || 0),
                              })
                            }
                            className="mt-0.5 w-full px-2 py-1 rounded border border-[#D4D9CD] bg-white tabular-nums font-medium"
                          />
                        </label>
                        <label className="text-[#526058]">
                          Picado / Cosecha ($/ha)
                          <input
                            type="number"
                            min={0}
                            step={10}
                            value={e.cost.picadoCosecha}
                            onChange={(ev) =>
                              updateCost(e.uid, e.cost, {
                                picadoCosecha: Math.max(0, parseFloat(ev.target.value) || 0),
                              })
                            }
                            className="mt-0.5 w-full px-2 py-1 rounded border border-[#D4D9CD] bg-white tabular-nums font-medium"
                          />
                        </label>
                        <label className="text-[#526058]">
                          Otros / Arrend. ($/ha)
                          <input
                            type="number"
                            min={0}
                            step={5}
                            value={e.cost.otros}
                            onChange={(ev) =>
                              updateCost(e.uid, e.cost, {
                                otros: Math.max(0, parseFloat(ev.target.value) || 0),
                              })
                            }
                            className="mt-0.5 w-full px-2 py-1 rounded border border-[#D4D9CD] bg-white tabular-nums font-medium"
                          />
                        </label>
                      </div>
                      <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-[#F0F2EC] text-xs">
                        <label className="flex items-center gap-1.5 text-[#526058]">
                          Prod. (kg MS/ha/año):
                          <input
                            type="number"
                            min={1}
                            step={100}
                            value={e.cost.rendimientoMsHa}
                            onChange={(ev) =>
                              updateCost(e.uid, e.cost, {
                                rendimientoMsHa: Math.max(1, parseFloat(ev.target.value) || 1),
                              })
                            }
                            className="w-24 px-2 py-1 rounded border border-[#D4D9CD] bg-white font-semibold tabular-nums"
                          />
                        </label>
                        {e.cost.method === 'pastura_ha' && (
                          <label className="flex items-center gap-1.5 text-[#526058]">
                            Años prod.:
                            <input
                              type="number"
                              min={1}
                              step={1}
                              value={e.cost.aniosProduccion}
                              onChange={(ev) =>
                                updateCost(e.uid, e.cost, {
                                  aniosProduccion: Math.max(1, parseInt(ev.target.value, 10) || 1),
                                })
                              }
                              className="w-16 px-2 py-1 rounded border border-[#D4D9CD] bg-white font-semibold tabular-nums"
                            />
                          </label>
                        )}
                        <div className="flex items-center gap-1 text-[11px] text-[#647068]">
                          UTA:
                          <input
                            type="number"
                            min={0}
                            step={0.5}
                            value={utasLaboreo[e.uid] ?? ''}
                            placeholder="0"
                            onChange={(ev) => {
                              const u = parseFloat(ev.target.value) || 0;
                              setUtasLaboreo((prev) => ({ ...prev, [e.uid]: u }));
                              if (u > 0) updateCost(e.uid, e.cost, { laboreo: Math.round(u * valorUta) });
                            }}
                            className="w-14 px-1.5 py-0.5 rounded border border-[#D4D9CD] bg-[#FAFAF7] tabular-nums"
                          />
                        </div>
                        <span className="ml-auto font-semibold text-[#17201B] tabular-nums">
                          Total ha: {formatMoney(totalHa, settings, 0)}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

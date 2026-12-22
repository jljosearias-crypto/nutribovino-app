'use client';

import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  Cell,
  PieChart,
  Pie,
} from 'recharts';
import {
  Scale,
  DollarSign,
  Zap,
  Wheat,
  AlertTriangle,
  CheckCircle2,
  Info,
  ArrowRight,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { ActiveRequirement, DietAnalysis, FeedGroup, ProblemScenario } from '@/lib/types';
import { fmtNum, GROUP_LABELS } from '@/lib/calculations';
import {
  DEFAULT_GLOBAL_SETTINGS,
  energyConcUnit,
  formatCostPerMass,
  formatMass,
  formatMoney,
  getUiText,
  GlobalSettings,
  massUnit,
  toDisplayEnergyConc,
} from '@/lib/i18n';
import { KpiCard, SectionHeader } from './ui/Badges';

interface DashboardTabProps {
  requirement: ActiveRequirement;
  analysis: DietAnalysis;
  scenarios: ProblemScenario[];
  settings?: GlobalSettings;
  onLoadScenario: (sc: ProblemScenario) => void;
  onNavigate: (tab: string) => void;
}

export function DashboardTab({
  requirement,
  analysis,
  scenarios,
  settings = DEFAULT_GLOBAL_SETTINGS,
  onLoadScenario,
  onNavigate,
}: DashboardTabProps) {
  const txt = getUiText(settings.locale).dashboard;
  const mUnit = massUnit(settings);
  const eUnit = energyConcUnit(settings);
  const cmsBal = analysis.balances.find((b) => b.key === 'cms');
  const pbBal = analysis.balances.find((b) => b.key === 'pb');
  const emBal = analysis.balances.find((b) => b.key === 'em');
  const isLecheLact = requirement.mode === 'leche' && requirement.subMode === 'lactancia';

  const coverageChartData = analysis.balances
    .filter((b) => !b.isMaxLimit)
    .map((b) => ({
      name:
        b.key === 'cms'
          ? 'MS'
          : b.key === 'pb'
            ? 'PB'
            : b.key === 'em'
              ? 'EM'
              : b.key === 'enl'
                ? 'ENL'
                : b.key === 'ca'
                  ? 'Ca'
                  : 'P',
      fullName: b.label,
      pct: Number(Math.min(180, b.pctCobertura).toFixed(1)),
      realPct: Number(b.pctCobertura.toFixed(1)),
      status: b.status,
    }));

  const costPieData = (['FF', 'FC', 'C', 'SM'] as FeedGroup[])
    .map((g) => ({
      name: GROUP_LABELS[g].short,
      value: Number(analysis.byGroup[g].costoCabDia.toFixed(4)),
      color: GROUP_LABELS[g].color,
    }))
    .filter((d) => d.value > 0);

  const msBarColor = (status: string) => {
    if (status === 'optimo') return '#1B7A43';
    if (status === 'alerta') return '#D98B1E';
    if (status === 'deficit') return '#CF3E4D';
    return '#2E72A8';
  };

  const mapDot = (s?: string): 'ok' | 'warn' | 'err' | 'neutral' => {
    if (!s || requirement.cms <= 0) return 'neutral';
    if (s === 'optimo') return 'ok';
    if (s === 'alerta' || s === 'exceso') return 'warn';
    return 'err';
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title={txt.title}
        description={
          requirement.mode === 'carne'
            ? `${requirement.categoria} (${formatMass(requirement.pesoVivo, settings, 0)} PV · GDP ${formatMass(requirement.gdp, settings, 2)}/d · ${requirement.cabezas} cab)`
            : `${requirement.categoria} (${formatMass(requirement.pesoVivo, settings, 0)} PV · ${isLecheLact ? `${fmtNum(requirement.leche, 1)} L/d · ${fmtNum(requirement.grasa, 1)}% GB` : `GDP ${formatMass(requirement.gdp, settings, 2)}/d`} · ${requirement.cabezas} cab)`
        }
        actions={
          <>
            <button
              onClick={() => onNavigate('dieta')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold bg-[#1B5E3C] text-white hover:bg-[#144A2F] transition-colors shadow-sm"
            >
              {txt.formulateBtn} <ArrowRight className="w-4 h-4" />
            </button>
          </>
        }
      />

      {/* Alerts banner */}
      {analysis.warnings.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {analysis.warnings.slice(0, 4).map((w, i) => {
            const cls =
              w.level === 'error'
                ? 'bg-red-50 border-red-200 text-red-900'
                : w.level === 'warn'
                  ? 'bg-amber-50 border-amber-200 text-amber-900'
                  : w.level === 'ok'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-sky-50 border-sky-200 text-sky-900';
            const Icon =
              w.level === 'error' || w.level === 'warn'
                ? AlertTriangle
                : w.level === 'ok'
                  ? CheckCircle2
                  : Info;
            return (
              <div key={i} className={`flex items-start gap-2.5 p-3 rounded-xl border text-xs ${cls}`}>
                <Icon className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold">{w.title}</div>
                  <div className="opacity-90 mt-0.5">{w.detail}</div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        <KpiCard
          label={txt.dmLabel}
          value={formatMass(analysis.total.kgMs, settings, 2)}
          sub={`Req: ${formatMass(requirement.cms, settings, 2)} · ${fmtNum(cmsBal?.pctCobertura ?? 0, 0)}%`}
          icon={<Wheat className="w-4 h-4" />}
          statusDot={mapDot(cmsBal?.status)}
        />
        <KpiCard
          label={txt.cpLabel}
          value={formatMass(analysis.total.kgPb, settings, 2)}
          sub={`Req: ${formatMass(requirement.pb, settings, 2)} · ${fmtNum(pbBal?.pctCobertura ?? 0, 0)}%`}
          icon={<Scale className="w-4 h-4" />}
          accent="#2B5B84"
          statusDot={mapDot(pbBal?.status)}
        />
        <KpiCard
          label={txt.meLabel}
          value={`${fmtNum(analysis.total.mcalEm, 1)} Mcal`}
          sub={
            isLecheLact
              ? `ENL: ${fmtNum(analysis.total.mcalEnl, 1)} / ${fmtNum(requirement.enl, 1)} Mcal`
              : `Req: ${fmtNum(requirement.em, 1)} Mcal · ${fmtNum(emBal?.pctCobertura ?? 0, 0)}%`
          }
          icon={<Zap className="w-4 h-4" />}
          accent="#B4791C"
          statusDot={mapDot(emBal?.status)}
        />
        <KpiCard
          label={txt.dailyCostLabel}
          value={formatMoney(analysis.total.costoCabDia, settings)}
          sub={`${requirement.cabezas} cab: ${formatMoney(analysis.total.costoCabDia * requirement.cabezas, settings, 0)}/d`}
          icon={<DollarSign className="w-4 h-4" />}
          accent="#1B5E3C"
        />
        <KpiCard
          label={isLecheLact ? txt.costPerMilk : `${txt.costPerBeef} (/${mUnit})`}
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
              ? `${fmtNum(requirement.leche, 1)} L/VO/d`
              : analysis.eficienciaConversion
                ? `EC: ${fmtNum(analysis.eficienciaConversion, 2)} : 1`
                : 'Defina GDP'
          }
          icon={<TrendingUp className="w-4 h-4" />}
          accent="#6E5A8A"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white border border-[#E3E6DE] rounded-xl p-5 shadow-[0_1px_2px_rgba(23,32,27,0.03)]">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#17201B]">Cobertura Nutricional (% del requerimiento)</h3>
              <p className="text-xs text-[#647068]">Objetivo óptimo: 97% – 112% (línea verde = 100%)</p>
            </div>
            <button
              onClick={() => onNavigate('balance')}
              className="text-xs font-semibold text-[#1B5E3C] hover:underline"
            >
              Ver balance completo →
            </button>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={coverageChartData} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#4A554E' }} axisLine={{ stroke: '#E3E6DE' }} tickLine={false} />
                <YAxis domain={[0, (max: number) => Math.max(130, Math.ceil(max / 10) * 10)]} tick={{ fontSize: 11, fill: '#647068' }} axisLine={false} tickLine={false} unit="%" />
                <Tooltip
                  formatter={(_value, _name, item) => [`${item.payload.realPct}%`, item.payload.fullName]}
                  contentStyle={{ borderRadius: 10, border: '1px solid #E3E6DE', fontSize: 12 }}
                />
                <ReferenceLine y={100} stroke="#1B5E3C" strokeDasharray="4 4" strokeWidth={1.5} />
                <Bar dataKey="pct" radius={[6, 6, 0, 0]} maxBarSize={54}>
                  {coverageChartData.map((entry, idx) => (
                    <Cell key={idx} fill={msBarColor(entry.status)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-[#E3E6DE] rounded-xl p-5 shadow-[0_1px_2px_rgba(23,32,27,0.03)] flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold text-[#17201B]">Estructura de Costo Diario</h3>
              <p className="text-xs text-[#647068]">Por grupo de alimento ($/cab/día)</p>
            </div>
            <button
              onClick={() => onNavigate('costos')}
              className="text-xs font-semibold text-[#1B5E3C] hover:underline"
            >
              Costos →
            </button>
          </div>
          {costPieData.length > 0 ? (
            <>
              <div className="h-[175px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={costPieData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={48}
                      outerRadius={76}
                      paddingAngle={3}
                    >
                      {costPieData.map((d, i) => (
                        <Cell key={i} fill={d.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val) => [formatMoney(Number(val), settings), settings.currency]}
                      contentStyle={{ borderRadius: 10, border: '1px solid #E3E6DE', fontSize: 12 }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 space-y-1.5 text-xs">
                {costPieData.map((d) => {
                  const pct = analysis.total.costoCabDia > 0 ? (d.value / analysis.total.costoCabDia) * 100 : 0;
                  return (
                    <div key={d.name} className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-[#334038]">
                        <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: d.color }} />
                        {d.name}
                      </span>
                      <span className="tabular-nums font-medium text-[#17201B]">
                        {formatMoney(d.value, settings)} <span className="text-[#728077]">({pct.toFixed(0)}%)</span>
                      </span>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-xs text-[#647068] text-center p-4">
              Agregue alimentos con consumo mayor a 0 para visualizar la distribución de costos.
            </div>
          )}
        </div>
      </div>

      {/* Quick Structure + Active Ingredients */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E3E6DE] rounded-xl p-5 shadow-[0_1px_2px_rgba(23,32,27,0.03)]">
          <h3 className="text-sm font-bold text-[#17201B] mb-3">Composición Física de la Dieta</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="font-medium text-[#1B7A43]">Forraje {analysis.pctForrajeMs.toFixed(1)}%</span>
                <span className="font-medium text-[#2B5B84]">Concentrado + Min. {analysis.pctConcentradoMs.toFixed(1)}%</span>
              </div>
              <div className="w-full h-3 rounded-full bg-[#ECEFE7] overflow-hidden flex">
                <div className="bg-[#1B7A43] h-full transition-all" style={{ width: `${analysis.pctForrajeMs}%` }} />
                <div className="bg-[#2B5B84] h-full transition-all" style={{ width: `${analysis.pctConcentradoMs}%` }} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-lg bg-[#F5F6F2] p-2.5">
                <div className="text-[#647068]">{txt.asFed}</div>
                <div className="text-base font-bold text-[#17201B] tabular-nums mt-0.5">
                  {formatMass(analysis.total.kgTalCual, settings, 2)}/d
                </div>
              </div>
              <div className="rounded-lg bg-[#F5F6F2] p-2.5">
                <div className="text-[#647068]">{txt.caPRatio}</div>
                <div className="text-base font-bold text-[#17201B] tabular-nums mt-0.5">
                  {analysis.relacionCaP ? `${fmtNum(analysis.relacionCaP, 2)}:1` : '—'}
                </div>
              </div>
              <div className="rounded-lg bg-[#F5F6F2] p-2.5">
                <div className="text-[#647068]">{txt.dietME}</div>
                <div className="text-base font-bold text-[#17201B] tabular-nums mt-0.5">
                  {analysis.total.kgMs > 0
                    ? fmtNum(toDisplayEnergyConc(analysis.total.mcalEm / analysis.total.kgMs, settings), 2)
                    : '—'}{' '}
                  <span className="text-[11px] font-medium text-[#647068]">{eUnit}</span>
                </div>
              </div>
              <div className="rounded-lg bg-[#F5F6F2] p-2.5">
                <div className="text-[#647068]">{txt.dietCP}</div>
                <div className="text-base font-bold text-[#17201B] tabular-nums mt-0.5">
                  {analysis.total.kgMs > 0 ? `${fmtNum((analysis.total.kgPb / analysis.total.kgMs) * 100, 1)}%` : '—'} MS
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 bg-white border border-[#E3E6DE] rounded-xl p-5 shadow-[0_1px_2px_rgba(23,32,27,0.03)]">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-[#17201B] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#1B5E3C]" /> Escenarios Técnicos de Referencia
            </h3>
            <button
              onClick={() => onNavigate('escenarios')}
              className="text-xs font-semibold text-[#1B5E3C] hover:underline"
            >
              Ver las {scenarios.length} situaciones →
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {scenarios.slice(0, 4).map((sc) => (
              <button
                key={sc.id}
                onClick={() => onLoadScenario(sc)}
                className="text-left p-3 rounded-xl border border-[#E3E6DE] hover:border-[#1B5E3C] hover:bg-[#F2F8F4]/60 transition-all group"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#E4F2EA] text-[#1B5E3C]">
                    {sc.code}
                  </span>
                  <span className="text-[11px] font-medium text-[#647068] capitalize">{sc.system}</span>
                </div>
                <div className="text-sm font-semibold text-[#17201B] mt-1.5 group-hover:text-[#1B5E3C]">
                  {sc.title}
                </div>
                <div className="text-xs text-[#647068] mt-0.5 line-clamp-1">{sc.subtitle}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

'use client';

import React, { useSyncExternalStore } from 'react';
import { ActiveRequirement, DietAnalysis } from '@/lib/types';
import { fmtNum, fmtPct } from '@/lib/calculations';
import {
  DEFAULT_GLOBAL_SETTINGS,
  formatCostPerMass,
  formatMass,
  formatMassNumber,
  formatMoney,
  GlobalSettings,
  massUnit,
} from '@/lib/i18n';

interface PrintReportProps {
  dietName: string;
  requirement: ActiveRequirement;
  analysis: DietAnalysis;
  settings?: GlobalSettings;
}

const emptySubscribe = () => () => {};

export function PrintReport({
  dietName,
  requirement,
  analysis,
  settings = DEFAULT_GLOBAL_SETTINGS,
}: PrintReportProps) {
  const dateStr = useSyncExternalStore(
    emptySubscribe,
    () => new Date().toLocaleDateString('es-AR'),
    () => '—'
  );
  const mUnit = massUnit(settings);

  const isLecheLact = requirement.mode === 'leche' && requirement.subMode === 'lactancia';
  return (
    <div className="print-only p-4 text-black bg-white text-[11px] leading-snug">
      {/* Header */}
      <div className="flex justify-between items-start border-b-2 border-[#1B5E3C] pb-3 mb-4">
        <div>
          <h1 className="text-xl font-bold text-[#123D27]">NutriBovino — Informe Técnico de Formulación</h1>
          <p className="text-[10px] text-gray-600">
            Metodología nutricional de precisión basada en estándares NRC · NutriBovino SaaS
          </p>
        </div>
        <div className="text-right text-[10px] text-gray-700">
          <div className="font-bold text-xs">{dietName}</div>
          <div>Fecha: {dateStr}</div>
          <div>Módulo: {requirement.mode === 'carne' ? 'Bovinos para Carne' : 'Bovinos para Leche'}</div>
        </div>
      </div>

      {/* Requirement Box */}
      <div className="border border-gray-300 rounded p-2.5 mb-3 bg-gray-50">
        <div className="font-bold text-[10px] uppercase tracking-wider text-gray-600 mb-1">
          Rodeo en Estudio — {requirement.categoria} ({requirement.tabla})
        </div>
        <div className="grid grid-cols-6 gap-2 text-center">
          <div><div className="text-[9px] text-gray-500">Peso Vivo</div><div className="font-bold">{formatMass(requirement.pesoVivo, settings, 0)}</div></div>
          <div><div className="text-[9px] text-gray-500">Cabezas</div><div className="font-bold">{requirement.cabezas}</div></div>
          {isLecheLact ? (
            <>
              <div><div className="text-[9px] text-gray-500">Leche</div><div className="font-bold">{fmtNum(requirement.leche, 1)} L/d</div></div>
              <div><div className="text-[9px] text-gray-500">Grasa But.</div><div className="font-bold">{fmtNum(requirement.grasa, 1)}%</div></div>
            </>
          ) : (
            <div><div className="text-[9px] text-gray-500">GDP Obj.</div><div className="font-bold">{formatMass(requirement.gdp, settings, 2)}/d</div></div>
          )}
          <div><div className="text-[9px] text-gray-500">CMS Req.</div><div className="font-bold">{formatMass(requirement.cms, settings, 2)} MS</div></div>
          <div><div className="text-[9px] text-gray-500">Costo/cab/d</div><div className="font-bold">{formatMoney(analysis.total.costoCabDia, settings)}</div></div>
        </div>
      </div>

      {/* Ration Table */}
      <h2 className="font-bold text-xs uppercase tracking-wider mb-1 text-[#123D27]">1. Composición de la Ración</h2>
      <table className="w-full border-collapse border border-gray-300 mb-3 text-[10px]">
        <thead className="bg-gray-100">
          <tr>
            <th className="border border-gray-300 p-1 text-left">Grupo</th>
            <th className="border border-gray-300 p-1 text-left">Alimento</th>
            <th className="border border-gray-300 p-1 text-right">TC ({mUnit}/d)</th>
            <th className="border border-gray-300 p-1 text-right">MS (%)</th>
            <th className="border border-gray-300 p-1 text-right">MS ({mUnit}/d)</th>
            <th className="border border-gray-300 p-1 text-right">% MS</th>
            <th className="border border-gray-300 p-1 text-right">PB ({mUnit})</th>
            <th className="border border-gray-300 p-1 text-right">EM (Mcal)</th>
            <th className="border border-gray-300 p-1 text-right">Costo/{mUnit} MS</th>
            <th className="border border-gray-300 p-1 text-right">Costo/cab/d</th>
          </tr>
        </thead>
        <tbody>
          {analysis.entries.map((e) => (
            <tr key={e.uid}>
              <td className="border border-gray-300 p-1">{e.group}</td>
              <td className="border border-gray-300 p-1">{e.name}</td>
              <td className="border border-gray-300 p-1 text-right">{formatMassNumber(e.kgTalCual, settings, 2)}</td>
              <td className="border border-gray-300 p-1 text-right">{fmtPct(e.ms, 1)}</td>
              <td className="border border-gray-300 p-1 text-right">{formatMassNumber(e.kgMs, settings, 2)}</td>
              <td className="border border-gray-300 p-1 text-right">{fmtNum(e.pctMsDieta, 1)}%</td>
              <td className="border border-gray-300 p-1 text-right">{formatMassNumber(e.kgPb, settings, 3)}</td>
              <td className="border border-gray-300 p-1 text-right">{fmtNum(e.mcalEm, 2)}</td>
              <td className="border border-gray-300 p-1 text-right">{formatCostPerMass(e.costoPorKgMs, settings)}</td>
              <td className="border border-gray-300 p-1 text-right">{formatMoney(e.costoCabDia, settings)}</td>
            </tr>
          ))}
          <tr className="font-bold bg-gray-100">
            <td colSpan={2} className="border border-gray-300 p-1">TOTAL</td>
            <td className="border border-gray-300 p-1 text-right">{formatMassNumber(analysis.total.kgTalCual, settings, 2)}</td>
            <td className="border border-gray-300 p-1 text-right">—</td>
            <td className="border border-gray-300 p-1 text-right">{formatMassNumber(analysis.total.kgMs, settings, 2)}</td>
            <td className="border border-gray-300 p-1 text-right">100%</td>
            <td className="border border-gray-300 p-1 text-right">{formatMassNumber(analysis.total.kgPb, settings, 3)}</td>
            <td className="border border-gray-300 p-1 text-right">{fmtNum(analysis.total.mcalEm, 2)}</td>
            <td className="border border-gray-300 p-1 text-right">—</td>
            <td className="border border-gray-300 p-1 text-right">{formatMoney(analysis.total.costoCabDia, settings)}</td>
          </tr>
        </tbody>
      </table>

      {/* Balance Table */}
      <div className="grid grid-cols-2 gap-3 mb-3">
        <div>
          <h2 className="font-bold text-xs uppercase tracking-wider mb-1 text-[#123D27]">2. Balance Nutricional</h2>
          <table className="w-full border-collapse border border-gray-300 text-[10px]">
            <thead className="bg-gray-100">
              <tr>
                <th className="border border-gray-300 p-1 text-left">Parámetro</th>
                <th className="border border-gray-300 p-1 text-right">Req./Máx.</th>
                <th className="border border-gray-300 p-1 text-right">Ofrec.</th>
                <th className="border border-gray-300 p-1 text-right">Balance</th>
                <th className="border border-gray-300 p-1 text-right">%</th>
              </tr>
            </thead>
            <tbody>
              {analysis.balances.map((b) => (
                <tr key={b.key}>
                  <td className="border border-gray-300 p-1">{b.label}</td>
                  <td className="border border-gray-300 p-1 text-right">{fmtNum(b.requerido, 2)}</td>
                  <td className="border border-gray-300 p-1 text-right">{fmtNum(b.ofrecido, 2)}</td>
                  <td className="border border-gray-300 p-1 text-right">{fmtNum(b.balance, 2)}</td>
                  <td className="border border-gray-300 p-1 text-right">{fmtNum(b.pctCobertura, 0)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div>
          <h2 className="font-bold text-xs uppercase tracking-wider mb-1 text-[#123D27]">3. Concentración e Indicadores</h2>
          <table className="w-full border-collapse border border-gray-300 text-[10px] mb-2">
            <thead className="bg-gray-100">
              <tr>
                <th className="border border-gray-300 p-1 text-left">Concentración</th>
                <th className="border border-gray-300 p-1 text-right">Req.</th>
                <th className="border border-gray-300 p-1 text-right">Ofrec.</th>
              </tr>
            </thead>
            <tbody>
              {analysis.concentrations.map((c) => (
                <tr key={c.key}>
                  <td className="border border-gray-300 p-1">{c.label} ({c.unit})</td>
                  <td className="border border-gray-300 p-1 text-right">{fmtNum(c.requerida, 3)}</td>
                  <td className="border border-gray-300 p-1 text-right">{fmtNum(c.ofrecida, 3)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="border border-gray-300 rounded p-2 text-[10px] space-y-0.5 bg-gray-50">
            <div><strong>Relación Forraje : Concentrado:</strong> {fmtNum(analysis.pctForrajeMs, 1)}% : {fmtNum(analysis.pctConcentradoMs, 1)}%</div>
            <div><strong>Relación Ca:P:</strong> {analysis.relacionCaP ? `${fmtNum(analysis.relacionCaP, 2)}:1` : '—'}</div>
            <div><strong>Eficiencia de Conversión:</strong> {analysis.eficienciaConversion ? `${fmtNum(analysis.eficienciaConversion, 2)} kg MS/kg` : '—'}</div>
            <div><strong>Costo Rodeo Diario / Mensual:</strong> {formatMoney(analysis.total.costoCabDia * requirement.cabezas, settings)} / {formatMoney(analysis.total.costoCabDia * requirement.cabezas * 30, settings, 0)}</div>
            {isLecheLact ? (
              <div><strong>Costo por Litro de Leche:</strong> {analysis.costoPorLitroLeche ? formatMoney(analysis.costoPorLitroLeche, settings) : '—'}</div>
            ) : (
              <div><strong>Costo por {mUnit} de Carne:</strong> {analysis.costoPorKgCarne ? formatCostPerMass(analysis.costoPorKgCarne, settings) : '—'}</div>
            )}
          </div>
        </div>
      </div>

      <div className="text-[9px] text-gray-500 border-t border-gray-300 pt-2 mt-4">
        Generado con NutriBovino · Modelo de cálculo: EM = DMS × 3,6 × kg MS; ENL = EM / 1,66; Monensina máx. = 0,7 × PV (mg/cab/d); Urea máx. = 10 × CMS req. (g/cab/d).
      </div>
    </div>
  );
}

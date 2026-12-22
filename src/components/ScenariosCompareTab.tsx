'use client';

import React, { useState } from 'react';
import {
  BookmarkPlus,
  Play,
  Trash2,
  GitCompareArrows,
  CheckCircle2,
  Beef,
  Milk,
  Package,
} from 'lucide-react';
import { DietSnapshot, ProblemScenario } from '@/lib/types';
import { analyzeDiet, fmtCurrency, fmtNum } from '@/lib/calculations';
import { SectionHeader } from './ui/Badges';

interface ScenariosCompareTabProps {
  scenarios: ProblemScenario[];
  snapshots: DietSnapshot[];
  onLoadScenario: (sc: ProblemScenario) => void;
  onSaveSnapshot: (name: string) => void;
  onLoadSnapshot: (snap: DietSnapshot) => void;
  onDeleteSnapshot: (id: string) => void;
}

export function ScenariosCompareTab({
  scenarios,
  snapshots,
  onLoadScenario,
  onSaveSnapshot,
  onLoadSnapshot,
  onDeleteSnapshot,
}: ScenariosCompareTabProps) {
  const [filter, setFilter] = useState<'all' | 'invernada' | 'tambo' | 'balanceado'>('all');
  const [snapName, setSnapName] = useState('');

  const visibleScenarios = scenarios.filter((s) => filter === 'all' || s.section === filter);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!snapName.trim()) return;
    onSaveSnapshot(snapName.trim());
    setSnapName('');
  };

  return (
    <div className="space-y-8">
      {/* Situaciones Problemáticas */}
      <section>
        <SectionHeader
          title="Escenarios Técnicos y Casos Prácticos"
          description="Incluye los 8 ejercicios del documento Word 'Situaciones Problemáticas FORMULACIÓN DE DIETAS' y la Alternativa I del Manual."
          actions={
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['all', 'Todas'],
                  ['invernada', 'Invernada'],
                  ['tambo', 'Tambo'],
                  ['balanceado', 'Balanceado'],
                ] as const
              ).map(([k, lbl]) => (
                <button
                  key={k}
                  onClick={() => setFilter(k)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    filter === k
                      ? 'bg-[#1B5E3C] text-white border-[#1B5E3C]'
                      : 'bg-white text-[#4A554E] border-[#D4D9CD] hover:bg-[#F2F8F4]'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          }
        />

        {/* Consignas comunes */}
        <div className="mb-4 bg-[#F2F8F4] border border-[#CFE3D6] rounded-2xl p-4 text-xs text-[#19472F]">
          <div className="font-bold uppercase tracking-wider mb-1.5">Consignas Comunes del Taller</div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            <div className="flex items-start gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#1B7A43]" />
              <span><strong>Pastoriles:</strong> mínimo 30% de la MS aportada por verdeo de invierno o pastura.</span>
            </div>
            <div className="flex items-start gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#1B7A43]" />
              <span><strong>Todas las dietas:</strong> mínimo 10% MS de grano de cebada (rechazo de maltería disponible).</span>
            </div>
            <div className="flex items-start gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#1B7A43]" />
              <span><strong>Reserva fibrosa:</strong> mínimo 10% MS de heno (rollo) o silaje de planta entera.</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {visibleScenarios.map((sc) => {
            const Icon =
              sc.section === 'tambo' ? Milk : sc.section === 'balanceado' ? Package : Beef;
            return (
              <div
                key={sc.id}
                className="bg-white border border-[#E3E6DE] rounded-2xl p-5 shadow-sm flex flex-col justify-between gap-4 hover:border-[#1B5E3C]/60 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#E4F2EA] text-[#1B5E3C]">
                      <Icon className="w-3.5 h-3.5" /> {sc.code}
                    </span>
                    <span className="text-[11px] font-medium uppercase tracking-wider text-[#647068]">
                      {sc.system}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#17201B]">{sc.title}</h3>
                  <p className="text-xs font-medium text-[#1B5E3C] mt-0.5">{sc.subtitle}</p>
                  <p className="text-xs text-[#5A665E] mt-2 leading-relaxed">{sc.description}</p>
                  <div className="mt-3 flex flex-wrap gap-1">
                    {sc.altAvailableHint.slice(0, 6).map((h) => (
                      <span
                        key={h}
                        className="text-[10px] px-2 py-0.5 rounded bg-[#F5F6F2] text-[#4A554E] border border-[#E3E6DE]"
                      >
                        {h}
                      </span>
                    ))}
                  </div>
                </div>
                <button
                  onClick={() => onLoadScenario(sc)}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#1B5E3C] text-white hover:bg-[#144A2F] transition-colors"
                >
                  <Play className="w-3.5 h-3.5" /> Cargar en el formulador
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Comparador de Alternativas */}
      <section>
        <SectionHeader
          title="Comparador de Alternativas Guardadas"
          description="Guarde distintas formulaciones para el mismo rodeo (ej: Alternativa A vs Alternativa B) y compare costo y balance lado a lado."
        />

        <form onSubmit={handleSave} className="mb-4 flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={snapName}
            onChange={(e) => setSnapName(e.target.value)}
            placeholder="Nombre para guardar la dieta actual (ej: Alt. A — Silaje + Girasol)"
            className="flex-1 px-3.5 py-2.5 text-sm rounded-xl border border-[#D4D9CD] bg-white focus:outline-none focus:ring-2 focus:ring-[#1B5E3C]/25"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#1B5E3C] text-white hover:bg-[#144A2F] transition-colors shrink-0"
          >
            <BookmarkPlus className="w-4 h-4" /> Guardar alternativa
          </button>
        </form>

        {snapshots.length === 0 ? (
          <div className="bg-white border border-dashed border-[#CFD5C8] rounded-2xl p-10 text-center text-sm text-[#647068]">
            <GitCompareArrows className="w-8 h-8 mx-auto mb-2 text-[#9AA59D]" />
            Todavía no hay alternativas guardadas. Formule una dieta y guárdela aquí para comparar costos, eficiencia y balance nutricional.
          </div>
        ) : (
          <div className="bg-white border border-[#E3E6DE] rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead className="bg-[#F5F6F2] text-[10px] font-semibold uppercase tracking-wide text-[#526058] border-b border-[#E3E6DE]">
                  <tr>
                    <th className="py-3 px-4">Alternativa</th>
                    <th className="py-3 px-3">Categoría</th>
                    <th className="py-3 px-3 text-right">MS (kg/d)</th>
                    <th className="py-3 px-3 text-right">PB (%)</th>
                    <th className="py-3 px-3 text-right">EM/kg MS</th>
                    <th className="py-3 px-3 text-right">F:C (%)</th>
                    <th className="py-3 px-3 text-right">EC (MS/kg)</th>
                    <th className="py-3 px-3 text-right">$/cab/día</th>
                    <th className="py-3 px-3 text-right">$/kg o $/L</th>
                    <th className="py-3 px-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECEFE8]">
                  {snapshots.map((snap) => {
                    const an = analyzeDiet(snap.requirement, snap.entries);
                    const isLeche = snap.requirement.mode === 'leche' && snap.requirement.subMode === 'lactancia';
                    return (
                      <tr key={snap.id} className="hover:bg-[#F2F8F4]/50">
                        <td className="py-3 px-4">
                          <div className="font-bold text-[#17201B]">{snap.name}</div>
                          <div className="text-[11px] text-[#647068]">
                            {snap.entries.length} ingr. · {new Date(snap.createdAt).toLocaleDateString('es-AR')}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-xs text-[#4A554E]">
                          {snap.requirement.categoria} ({snap.requirement.pesoVivo} kg)
                        </td>
                        <td className="py-3 px-3 text-right tabular-nums">{fmtNum(an.total.kgMs, 2)}</td>
                        <td className="py-3 px-3 text-right tabular-nums">
                          {an.total.kgMs > 0 ? `${fmtNum((an.total.kgPb / an.total.kgMs) * 100, 1)}%` : '—'}
                        </td>
                        <td className="py-3 px-3 text-right tabular-nums">
                          {an.total.kgMs > 0 ? fmtNum(an.total.mcalEm / an.total.kgMs, 2) : '—'}
                        </td>
                        <td className="py-3 px-3 text-right tabular-nums text-xs">
                          {fmtNum(an.pctForrajeMs, 0)}:{fmtNum(an.pctConcentradoMs, 0)}
                        </td>
                        <td className="py-3 px-3 text-right tabular-nums">
                          {an.eficienciaConversion ? fmtNum(an.eficienciaConversion, 2) : '—'}
                        </td>
                        <td className="py-3 px-3 text-right tabular-nums font-bold text-[#1B5E3C]">
                          {fmtCurrency(an.total.costoCabDia, 3)}
                        </td>
                        <td className="py-3 px-3 text-right tabular-nums font-semibold">
                          {isLeche
                            ? an.costoPorLitroLeche
                              ? `${fmtCurrency(an.costoPorLitroLeche, 3)}/L`
                              : '—'
                            : an.costoPorKgCarne
                              ? `${fmtCurrency(an.costoPorKgCarne, 2)}/kg`
                              : '—'}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <button
                            onClick={() => onLoadSnapshot(snap)}
                            className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#F2F8F4] text-[#1B5E3C] border border-[#CFE3D6] hover:bg-[#1B5E3C] hover:text-white transition-colors"
                          >
                            Cargar
                          </button>
                          <button
                            onClick={() => onDeleteSnapshot(snap.id)}
                            className="ml-1.5 p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                            title="Eliminar alternativa"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

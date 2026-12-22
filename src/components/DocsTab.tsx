'use client';

import React from 'react';
import { BookOpen, CheckCircle2, Wrench, Calculator, ArrowRight } from 'lucide-react';
import { SectionHeader } from './ui/Badges';

export function DocsTab({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const steps = [
    {
      num: '1°',
      title: 'Cargar Requerimientos del Rodeo',
      desc: 'Elija Bovinos para Carne o Bovinos para Leche, seleccione la categoría, peso vivo y ganancia diaria (GDP) o producción de leche (% GB). Los límites máximos de Monensina y Urea se calculan automáticamente.',
      tab: 'requerimientos',
      cta: 'Ir a Requerimientos',
    },
    {
      num: '2°',
      title: 'Seleccionar Alimentos y Ajustar Consumos',
      desc: 'Agregue forrajes frescos (FF), conservados (FC), concentrados (C) y suplementos minerales (SM) desde la base bromatológica estándar (260 alimentos) o cargue sus propios análisis de laboratorio. Ajuste el consumo tal cual o use Auto-Ajustar.',
      tab: 'dieta',
      cta: 'Ir a Dieta y Alimentos',
    },
    {
      num: '3°',
      title: 'Validar el Balance y Concentración',
      desc: 'Compruebe que el balance de MS, PB, EM (y ENL en tambo) se aproxime a cero o con ligero exceso. Revise la concentración requerida vs ofrecida, relación Ca:P, eficiencia de conversión y seguridad de Urea y Monensina.',
      tab: 'balance',
      cta: 'Ir a Balance',
    },
    {
      num: '4°',
      title: 'Cargar Costos Reales y Comparar',
      desc: 'Defina costos por hectárea (verdeos, pasturas plurianuales, silaje), por unidad (rollo/silopack) o directos ($/kg MS o tal cual). Evalúe el costo por animal/día, $/kg de carne o $/litro de leche.',
      tab: 'costos',
      cta: 'Ir a Costos',
    },
    {
      num: '5°',
      title: 'Elaboración de Alimento Balanceado',
      desc: 'Active el modo "Alimento Balanceado" para trabajar solo con concentrados y minerales, igualar la concentración objetivo y obtener la proporción exacta (%) y receta de mezclado por batida.',
      tab: 'dieta',
      cta: 'Formular Balanceado',
    },
  ];

  const formulas = [
    ['Consumo de Materia Seca (CMS)', 'kg MS = kg Tal Cual × (%MS / 100)'],
    ['Aporte de Proteína Bruta (PB)', 'kg PB = kg MS × (%PB / 100)'],
    ['Energía Metabolizable (EM)', 'Mcal EM = (%DMS / 100) × 3,6 × kg MS  (0 para minerales)'],
    ['Energía Neta de Lactancia (ENL)', 'Mcal ENL = Mcal EM / 1,66  (módulo Leche)'],
    ['Aporte de Calcio y Fósforo', 'g Ca = kg MS × (%Ca / 100) × 1000  |  g P = kg MS × (%P / 100) × 1000'],
    ['Dosis Máxima de Monensina', 'mg máx = (Peso Vivo × 0,07 × 1000) / 100 = 0,7 × PV (mg/cab/día)'],
    ['Dosis Máxima de Urea (1% CMS)', 'g máx = CMS requerido (kg) × 1000 × 0,01 = 10 × CMS req. (g/cab/día)'],
    ['Aporte de Monensina (premix)', 'mg = (%Monensina decimal × kg MS) × 1.000.000  (premix 20% = 200 mg/g)'],
    ['Eficiencia de Conversión (EC)', 'EC = CMS total ofrecido (kg MS/d) / GDP objetivo (kg/d)'],
    ['Costo por kg MS (Forraje anual/Silaje)', '$/kg MS = (Laboreo + Semilla + Fert. + Agroq. + Picado/Cos. + Otros) / (kg MS/ha/año)'],
    ['Costo por kg MS (Pastura plurianual)', '$/kg MS = Costo total implantación / (kg MS/ha/año × Años en producción)'],
    ['Costo por kg MS (Rollo / Silopack)', '$/kg MS = Costo por unidad ($) / kg MS por unidad'],
    ['Costo por kg carne / L leche', '$/kg = ($/cab/d) / GDP  |  $/L = ($/cab/d) / Litros leche/VO/día'],
  ];

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Hoja de Ruta y Documentación Técnica"
        description="Metodología nutricional de precisión basada en estándares NRC."
      />

      {/* Roadmap */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3.5">
        {steps.map((s) => (
          <div
            key={s.num}
            className="bg-white border border-[#E3E6DE] rounded-2xl p-4 shadow-sm flex flex-col justify-between gap-3"
          >
            <div>
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#E4F2EA] text-[#1B5E3C] text-xs font-extrabold">
                {s.num}
              </span>
              <h3 className="text-sm font-bold text-[#17201B] mt-2.5">{s.title}</h3>
              <p className="text-xs text-[#5A665E] mt-1.5 leading-relaxed">{s.desc}</p>
            </div>
            <button
              onClick={() => onNavigate(s.tab)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B5E3C] hover:underline"
            >
              {s.cta} <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

      {/* Formulas Table */}
      <div className="bg-white border border-[#E3E6DE] rounded-2xl overflow-hidden shadow-sm">
        <div className="px-5 py-3.5 border-b border-[#E3E6DE] bg-[#FAFAF7] flex items-center gap-2">
          <Calculator className="w-4 h-4 text-[#1B5E3C]" />
          <h3 className="text-sm font-bold text-[#17201B]">Fórmulas Exactas Replicadas del Programa Excel Original</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <tbody className="divide-y divide-[#ECEFE8]">
              {formulas.map(([label, formula]) => (
                <tr key={label}>
                  <td className="py-2.5 px-5 font-semibold text-[#17201B] w-72">{label}</td>
                  <td className="py-2.5 px-5 font-mono text-xs text-[#1B5E3C] bg-[#FAFAF7]/70">{formula}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modernization & Bug Fixes Note */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white border border-[#E3E6DE] rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <Wrench className="w-4 h-4 text-[#1B5E3C]" />
            <h3 className="text-sm font-bold text-[#17201B]">Correcciones Técnicas respecto del .xls Original</h3>
          </div>
          <ul className="space-y-2 text-xs text-[#4A554E] leading-relaxed">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
              <span><strong>Doble conteo corregido en Costos:</strong> En las hojas legacy <code>COSTOS!B9</code>, algunas celdas de suplementos minerales (<code>B271</code>, <code>B278</code>, <code>B285</code> en Carne y <code>B280</code>, <code>E280</code>, <code>B288</code>, <code>B296</code> en Leche) se sumaban dos veces. Aquí cada ingrediente se contabiliza exactamente una vez.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
              <span><strong>Sin errores #DIV/0! ni celdas obligatorias con &quot;1&quot; o &quot;0&quot;:</strong> Todas las divisiones están protegidas; no hace falta rellenar filas vacías manualmente.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
              <span><strong>Cálculos de Monensina y Urea centralizados:</strong> Alertas automáticas cuando se supera la dosis máxima tolerable (0,7 mg/kg PV o 1% del CMS).</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
              <span><strong>Auto-Ajuste y Comparador:</strong> Elimina la necesidad de probar manualmente celda por celda y permite comparar múltiples alternativas lado a lado.</span>
            </li>
          </ul>
        </div>

        <div className="bg-white border border-[#E3E6DE] rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <BookOpen className="w-4 h-4 text-[#1B5E3C]" />
            <h3 className="text-sm font-bold text-[#17201B]">Alcance de los Archivos Analizados</h3>
          </div>
          <ul className="space-y-2 text-xs text-[#4A554E] leading-relaxed">
            <li>• <strong>PROGRAMA DE ALIMENTACION (Carne).xls:</strong> 11 tablas de requerimientos (605 filas) y 260 análisis químicos únicos de alimentos.</li>
            <li>• <strong>PROGRAMA DE ALIMENTACION PARA LECHE.xls:</strong> 7 tablas Holando Argentino (291 filas) con EM y ENL.</li>
            <li>• <strong>HOJA DE RUTA (F. de Dietas).doc:</strong> Flujo operativo de 5 pasos replicado en la navegación.</li>
            <li>• <strong>Situaciones Problemáticas.doc:</strong> 8 planteos completos de invernada, tambo y alimento balanceado con sus consignas.</li>
            <li>• <strong>Manuales de Procedimientos (Carne y Leche):</strong> Reglas prácticas, ejemplos numéricos y criterio de exceso seguro.</li>
            <li>• <em>Nota:</em> La carpeta raíz también contiene módulos de Análisis Económico y Físico de Cría/Invernada/Tambo y Modelos Económicos (archivos independientes de gestión anual de empresa agropecuaria).</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

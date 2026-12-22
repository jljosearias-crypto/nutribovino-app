import * as XLSX from 'xlsx';
import {
  ActiveRequirement,
  DietAnalysis,
  DietEntry,
  FeedGroup,
  FeedItem,
} from './types';
import {
  createDefaultCostConfig,
  detectIsMonensin,
  detectIsUrea,
  GROUP_LABELS,
} from './calculations';

export function exportDietToExcel(
  dietName: string,
  requirement: ActiveRequirement,
  analysis: DietAnalysis,
  customFeeds?: FeedItem[]
) {
  const wb = XLSX.utils.book_new();
  const isLecheLact = requirement.mode === 'leche' && requirement.subMode === 'lactancia';

  // ---- HOJA 1: RESUMEN ----
  const resumenRows: (string | number)[][] = [
    ['NUTRIBOVINO — PROGRAMA DE FORMULACIÓN Y ALIMENTACIÓN'],
    ['Metodología nutricional de precisión basada en estándares NRC · NutriBovino SaaS'],
    [],
    ['Nombre de la dieta', dietName],
    ['Fecha de exportación', new Date().toLocaleDateString('es-AR')],
    ['Módulo', requirement.mode === 'carne' ? 'Bovinos para Carne' : 'Bovinos para Leche'],
    ['Categoría', `${requirement.categoria} (${requirement.tabla})`],
    ['Peso vivo (kg/cab)', requirement.pesoVivo],
    ['Cantidad de cabezas', requirement.cabezas],
    isLecheLact
      ? ['Producción de leche (L/cab/día)', requirement.leche]
      : ['Ganancia diaria objetivo (kg/cab/día)', requirement.gdp],
    isLecheLact ? ['Grasa butirosa (%)', requirement.grasa] : ['Biotipo', requirement.biotipo ?? 'Chico/Mediano'],
    [],
    ['INDICADORES CLAVE', 'VALOR'],
    ['Consumo MS total (kg MS/cab/d)', Number(analysis.total.kgMs.toFixed(3))],
    ['Consumo Tal Cual total (kg TC/cab/d)', Number(analysis.total.kgTalCual.toFixed(3))],
    ['Relación Forraje / Concentrado (% MS)', `${analysis.pctForrajeMs.toFixed(1)}% / ${analysis.pctConcentradoMs.toFixed(1)}%`],
    ['Relación Ca:P', analysis.relacionCaP ? `${analysis.relacionCaP.toFixed(2)}:1` : '—'],
    ['Eficiencia de conversión (kg MS/kg carne)', analysis.eficienciaConversion ? Number(analysis.eficienciaConversion.toFixed(2)) : '—'],
    ['Costo por animal/día ($/cab/d)', Number(analysis.total.costoCabDia.toFixed(4))],
    ['Costo rodeo por día ($/día)', Number((analysis.total.costoCabDia * requirement.cabezas).toFixed(2))],
    ['Costo rodeo mensual 30 días ($/mes)', Number((analysis.total.costoCabDia * requirement.cabezas * 30).toFixed(2))],
    ['Costo por kg carne ($/kg)', analysis.costoPorKgCarne ? Number(analysis.costoPorKgCarne.toFixed(4)) : '—'],
    ['Costo por litro leche ($/L)', analysis.costoPorLitroLeche ? Number(analysis.costoPorLitroLeche.toFixed(4)) : '—'],
    ['Costo Alimento Balanceado ($/kg MS)', Number(analysis.costoBalanceadoPorKgMs.toFixed(4))],
    ['Costo Alimento Balanceado ($/kg TC)', Number(analysis.costoBalanceadoPorKgTc.toFixed(4))],
  ];
  const wsResumen = XLSX.utils.aoa_to_sheet(resumenRows);
  wsResumen['!cols'] = [{ wch: 42 }, { wch: 28 }];
  XLSX.utils.book_append_sheet(wb, wsResumen, 'RESUMEN');

  // ---- HOJA 2: REQUERIMIENTOS ----
  const reqHeader = isLecheLact
    ? ['Categoría', 'Tabla', 'Peso Vivo (kg)', 'Leche (L/d)', 'Grasa (%)', 'CMS (kg MS/d)', 'PB (kg/d)', 'ENL (Mcal/d)', 'EM (Mcal/d)', 'Ca (g/d)', 'P (g/d)', 'Cabezas']
    : ['Categoría', 'Tabla', 'Biotipo', 'Peso Vivo (kg)', 'GDP (kg/d)', 'CMS (kg MS/d)', 'PB (kg/d)', 'EM (Mcal/d)', 'Ca (g/d)', 'P (g/d)', 'Cabezas'];
  const reqValues = isLecheLact
    ? [requirement.categoria, requirement.tabla, requirement.pesoVivo, requirement.leche, requirement.grasa, requirement.cms, requirement.pb, requirement.enl, requirement.em, requirement.ca, requirement.p, requirement.cabezas]
    : [requirement.categoria, requirement.tabla, requirement.biotipo ?? '', requirement.pesoVivo, requirement.gdp, requirement.cms, requirement.pb, requirement.em, requirement.ca, requirement.p, requirement.cabezas];

  const reqSheetRows: (string | number | { f: string })[][] = [
    ['REQUERIMIENTOS DEL RODEO EN ESTUDIO'],
    [],
    reqHeader,
    reqValues,
    [],
    ['DOSIS MÁXIMAS TOLERABLES'],
    ['Parámetro', 'Fórmula Técnica', 'Máximo por cabeza/día', 'Unidad'],
    ['Monensina u otro ionóforo', '0,7 × Peso Vivo (kg)', Number(analysis.maxMonensinMg.toFixed(2)), 'mg/cab/día'],
    ['Urea (1% del CMS req.)', '10 × CMS requerido (kg)', Number(analysis.maxUreaG.toFixed(2)), 'g/cab/día'],
  ];
  const wsReq = XLSX.utils.aoa_to_sheet(reqSheetRows);
  wsReq['!cols'] = reqHeader.map(() => ({ wch: 16 }));
  XLSX.utils.book_append_sheet(wb, wsReq, 'REQUERIMIENTOS');

  // ---- HOJA 3: ALIMENTOS (con fórmulas vivas) ----
  const alHeaders = [
    'Grupo',
    'Subgrupo',
    'Alimento',
    'Consumo Tal Cual (kg/d)',
    'MS (dec)',
    'DMS (dec)',
    'PB (dec)',
    'Ca (dec)',
    'P (dec)',
    'Monensina (dec)',
    'Consumo MS (kg/d)',
    'Aporte PB (kg/d)',
    'Aporte EM (Mcal/d)',
    'Aporte ENL (Mcal/d)',
    'Aporte Ca (g/d)',
    'Aporte P (g/d)',
    'Costo ($/kg MS)',
    'Costo ($/cab/d)',
    '% en MS Dieta',
  ];

  const alData: (string | number | { f: string })[][] = [
    ['CONSUMO Y CALIDAD DE LOS ALIMENTOS DE LA DIETA'],
    ['Nota: Los parámetros MS, DMS, PB, Ca, P y Monensina están en forma decimal (ej: 0,88 = 88%).'],
    [],
    alHeaders,
  ];

  const startRow = 5;
  analysis.entries.forEach((e, idx) => {
    const r = startRow + idx;
    alData.push([
      e.group,
      e.subgroup,
      e.name,
      e.kgTalCual,
      e.ms,
      e.dms,
      e.pb,
      e.ca,
      e.p,
      e.monensin,
      { f: `D${r}*E${r}` },
      { f: `K${r}*G${r}` },
      { f: `IF(A${r}="SM",0,F${r}*3.6*K${r})` },
      { f: `M${r}/1.66` },
      { f: `K${r}*H${r}*1000` },
      { f: `K${r}*I${r}*1000` },
      Number(e.costoPorKgMs.toFixed(4)),
      { f: `K${r}*Q${r}` },
      { f: `IF($K$${startRow + analysis.entries.length}>0,K${r}/$K$${startRow + analysis.entries.length}*100,0)` },
    ]);
  });

  const endRow = Math.max(startRow, startRow + analysis.entries.length - 1);
  if (analysis.entries.length > 0) {
    alData.push([
      'TOTAL',
      '',
      `${analysis.entries.length} ingredientes`,
      { f: `SUM(D${startRow}:D${endRow})` },
      '', '', '', '', '', '',
      { f: `SUM(K${startRow}:K${endRow})` },
      { f: `SUM(L${startRow}:L${endRow})` },
      { f: `SUM(M${startRow}:M${endRow})` },
      { f: `SUM(N${startRow}:N${endRow})` },
      { f: `SUM(O${startRow}:O${endRow})` },
      { f: `SUM(P${startRow}:P${endRow})` },
      '',
      { f: `SUM(R${startRow}:R${endRow})` },
      { f: `SUM(S${startRow}:S${endRow})` },
    ]);
  }
  const wsAl = XLSX.utils.aoa_to_sheet(alData);
  wsAl['!cols'] = [
    { wch: 8 }, { wch: 24 }, { wch: 36 }, { wch: 16 }, { wch: 10 }, { wch: 10 },
    { wch: 10 }, { wch: 10 }, { wch: 10 }, { wch: 12 }, { wch: 14 }, { wch: 14 },
    { wch: 14 }, { wch: 14 }, { wch: 12 }, { wch: 12 }, { wch: 14 }, { wch: 14 }, { wch: 12 },
  ];
  XLSX.utils.book_append_sheet(wb, wsAl, 'ALIMENTOS');

  // ---- HOJA 4: BALANCE DE LA DIETA ----
  const balData: (string | number | { f: string })[][] = [
    ['BALANCE NUTRICIONAL DE LA DIETA'],
    [],
    ['APORTE POR GRUPO', 'MS (kg/d)', 'PB (kg/d)', 'EM (Mcal/d)', 'ENL (Mcal/d)', 'Ca (g/d)', 'P (g/d)', 'Costo ($/cab/d)'],
    ...(['FF', 'FC', 'C', 'SM'] as FeedGroup[]).map((g) => [
      GROUP_LABELS[g].full,
      Number(analysis.byGroup[g].kgMs.toFixed(3)),
      Number(analysis.byGroup[g].kgPb.toFixed(4)),
      Number(analysis.byGroup[g].mcalEm.toFixed(3)),
      Number(analysis.byGroup[g].mcalEnl.toFixed(3)),
      Number(analysis.byGroup[g].gCa.toFixed(2)),
      Number(analysis.byGroup[g].gP.toFixed(2)),
      Number(analysis.byGroup[g].costoCabDia.toFixed(4)),
    ]),
    [
      'TOTAL',
      { f: 'SUM(B4:B7)' }, { f: 'SUM(C4:C7)' }, { f: 'SUM(D4:D7)' },
      { f: 'SUM(E4:E7)' }, { f: 'SUM(F4:F7)' }, { f: 'SUM(G4:G7)' }, { f: 'SUM(H4:H7)' },
    ],
    [],
    ['BALANCE FINAL VS REQUERIMIENTOS', 'Unidad', 'Requerido / Máx.', 'Ofrecido', 'Balance (Ofrec - Req)', '% Cobertura', 'Estado'],
    ...analysis.balances.map((b) => [
      b.label,
      b.unit,
      Number(b.requerido.toFixed(3)),
      Number(b.ofrecido.toFixed(3)),
      Number(b.balance.toFixed(3)),
      Number(b.pctCobertura.toFixed(1)),
      b.status.toUpperCase(),
    ]),
    [],
    ['CONCENTRACIÓN DE LA DIETA', 'Unidad', 'Requerida', 'Ofrecida', 'Diferencia'],
    ...analysis.concentrations.map((c) => [
      c.label,
      c.unit,
      Number(c.requerida.toFixed(3)),
      Number(c.ofrecida.toFixed(3)),
      Number(c.diff.toFixed(3)),
    ]),
  ];
  const wsBal = XLSX.utils.aoa_to_sheet(balData);
  wsBal['!cols'] = [{ wch: 30 }, { wch: 15 }, { wch: 16 }, { wch: 15 }, { wch: 18 }, { wch: 14 }, { wch: 14 }, { wch: 16 }];
  XLSX.utils.book_append_sheet(wb, wsBal, 'BALANCE DE LA DIETA');

  // ---- HOJA 5: COSTOS Y PROPORCIÓN DE CONCENTRADOS ----
  const cosData: (string | number | { f: string })[][] = [
    ['COSTOS DE LA DIETA Y MEZCLA DE CONCENTRADOS'],
    [],
    ['COMPONENTES', '$/animal/día', '$/rodeo/día', '$/rodeo/mes (30d)', '% del costo total'],
    ...(['FF', 'FC', 'C', 'SM'] as FeedGroup[]).map((g, i) => [
      GROUP_LABELS[g].short,
      Number(analysis.byGroup[g].costoCabDia.toFixed(4)),
      { f: `B${4 + i}*${requirement.cabezas}` },
      { f: `C${4 + i}*30` },
      { f: `IF($B$8>0,B${4 + i}/$B$8*100,0)` },
    ]),
    ['TOTAL', { f: 'SUM(B4:B7)' }, { f: 'SUM(C4:C7)' }, { f: 'SUM(D4:D7)' }, { f: 'SUM(E4:E7)' }],
    [],
    ['PROPORCIÓN DE CONCENTRADOS Y MINERALES (RECETA BALANCEADO)', 'kg MS/cab/d', '% en MS', 'kg para mezcla de 1000 kg MS', 'Costo $/kg MS', 'Aporte $/kg MS mezcla'],
    ...analysis.entries
      .filter((e) => e.group === 'C' || e.group === 'SM')
      .map((e) => [
        e.name,
        Number(e.kgMs.toFixed(3)),
        Number(e.pctMsConcentrado.toFixed(2)),
        Number((e.pctMsConcentrado * 10).toFixed(1)),
        Number(e.costoPorKgMs.toFixed(4)),
        Number(((e.pctMsConcentrado / 100) * e.costoPorKgMs).toFixed(4)),
      ]),
  ];
  const wsCos = XLSX.utils.aoa_to_sheet(cosData);
  wsCos['!cols'] = [{ wch: 42 }, { wch: 15 }, { wch: 15 }, { wch: 24 }, { wch: 16 }, { wch: 20 }];
  XLSX.utils.book_append_sheet(wb, wsCos, 'COSTOS DE LA DIETA');

  // Hoja opcional de alimentos personalizados
  if (customFeeds && customFeeds.length > 0) {
    const cfRows = [
      ['Grupo', 'Subgrupo', 'Especie', 'Nombre', 'MS (dec)', 'DMS (dec)', 'PB (dec)', 'Ca (dec)', 'P (dec)', 'Monensina (dec)', 'Notas'],
      ...customFeeds.map((f) => [f.group, f.subgroup, f.species, f.name, f.ms, f.dms, f.pb, f.ca, f.p, f.monensin, f.notes]),
    ];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(cfRows), 'ALIMENTOS_PROP');
  }

  const safeFile = dietName
    .toLowerCase()
    .replace(/[^a-z0-9áéíóúñ]+/gi, '_')
    .replace(/^_|_$/g, '') || 'dieta_nutribovino';
  XLSX.writeFile(wb, `${safeFile}.xlsx`);
}

export interface ImportedExcelResult {
  kind: 'nutribovino' | 'legacy_xls' | 'feeds_list';
  summary: string;
  entries?: DietEntry[];
  requirement?: Partial<ActiveRequirement>;
  feeds?: FeedItem[];
}

function parseNum(v: unknown): number {
  if (typeof v === 'number' && isFinite(v)) return v;
  if (typeof v === 'string') {
    const n = parseFloat(v.replace(',', '.').trim());
    return isFinite(n) ? n : 0;
  }
  return 0;
}

export async function importExcelFile(file: File): Promise<ImportedExcelResult> {
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: 'array' });

  // Caso 1: Excel exportado por NutriBovino (tiene hoja ALIMENTOS con cabecera en fila 4)
  if (wb.SheetNames.includes('ALIMENTOS')) {
    const ws = wb.Sheets['ALIMENTOS'];
    const aoa = XLSX.utils.sheet_to_json<unknown[]>(ws, { header: 1, defval: '' });

    // Detectar si es formato NutriBovino
    const headerRow = aoa[3] as unknown[] | undefined;
    if (
      headerRow &&
      String(headerRow[0]).trim() === 'Grupo' &&
      String(headerRow[2]).trim() === 'Alimento'
    ) {
      const entries: DietEntry[] = [];
      for (let i = 4; i < aoa.length; i++) {
        const r = aoa[i];
        if (!r || !r[0] || String(r[0]).toUpperCase() === 'TOTAL') continue;
        const g = String(r[0]).trim() as FeedGroup;
        if (!['FF', 'FC', 'C', 'SM'].includes(g)) continue;
        const name = String(r[2]).trim();
        if (!name) continue;
        const subgroup = String(r[1] || '').trim() || 'Importado';
        const ms = parseNum(r[4]);
        const dms = parseNum(r[5]);
        const pb = parseNum(r[6]);
        const ca = parseNum(r[7]);
        const p = parseNum(r[8]);
        const monensin = parseNum(r[9]);
        const kgTalCual = parseNum(r[3]);
        const precioMs = parseNum(r[16]);
        const baseCost = createDefaultCostConfig({ group: g, subgroup, species: '' });
        entries.push({
          uid: `imp-${Date.now()}-${i}`,
          feedId: `imp-${i}`,
          group: g,
          subgroup,
          name,
          ms: ms > 1.05 ? ms / 100 : ms,
          dms: dms > 1.05 ? dms / 100 : dms,
          pb: pb > 5 ? pb / 100 : pb,
          ca: ca > 1 ? ca / 100 : ca,
          p: p > 1 ? p / 100 : p,
          monensin: monensin > 1 ? monensin / 100 : monensin,
          isUrea: detectIsUrea(name),
          isMonensin: detectIsMonensin(name, monensin),
          kgTalCual,
          cost: { ...baseCost, method: 'directo_ms', precioDirecto: precioMs },
        });
      }

      let requirement: Partial<ActiveRequirement> | undefined;
      if (wb.SheetNames.includes('REQUERIMIENTOS')) {
        const raoa = XLSX.utils.sheet_to_json<unknown[]>(wb.Sheets['REQUERIMIENTOS'], { header: 1, defval: '' });
        const h = raoa[2] || [];
        const v = raoa[3] || [];
        if (Array.isArray(h) && Array.isArray(v) && h.length >= 9) {
          const isLeche = h.some((x) => String(x).toLowerCase().includes('leche'));
          if (isLeche) {
            requirement = {
              mode: 'leche',
              subMode: 'lactancia',
              categoria: String(v[0] || 'VACA'),
              tabla: String(v[1] || 'Importado'),
              pesoVivo: parseNum(v[2]),
              leche: parseNum(v[3]),
              grasa: parseNum(v[4]),
              cms: parseNum(v[5]),
              pb: parseNum(v[6]),
              enl: parseNum(v[7]),
              em: parseNum(v[8]),
              ca: parseNum(v[9]),
              p: parseNum(v[10]),
              cabezas: Math.max(1, Math.round(parseNum(v[11]) || 1)),
            };
          } else {
            requirement = {
              mode: 'carne',
              subMode: 'engorde',
              categoria: String(v[0] || 'NOVILLO'),
              tabla: String(v[1] || 'Importado'),
              biotipo: String(v[2] || 'Chico/Mediano'),
              pesoVivo: parseNum(v[3]),
              gdp: parseNum(v[4]),
              cms: parseNum(v[5]),
              pb: parseNum(v[6]),
              em: parseNum(v[7]),
              ca: parseNum(v[8]),
              p: parseNum(v[9]),
              cabezas: Math.max(1, Math.round(parseNum(v[10]) || 1)),
            };
          }
        }
      }

      return {
        kind: 'nutribovino',
        summary: `Se importaron ${entries.length} ingredientes${requirement ? ' y los requerimientos del rodeo' : ''} desde ${file.name}.`,
        entries,
        requirement,
      };
    }

    // Caso 2: Planilla clásica (.xls PROGRAMA DE ALIMENTACION)
    const isLegacyLeche = wb.SheetNames.includes('BALANCE DE LA DIETA') && aoa.length > 100;
    if (isLegacyLeche) {
      // Extraer requerimiento activo y filas cargadas en los cuadros 1.1.x / 1.2.x si existieran
      const entries: DietEntry[] = [];
      const rowOffsetCarne = String(aoa[7]?.[0] || '').includes('1.1.1');
      const ranges = rowOffsetCarne
        ? [
            { group: 'FF' as FeedGroup, cStart: 12, cEnd: 19, qStart: 99, sub: 'Forraje Fresco' },
            { group: 'FC' as FeedGroup, cStart: 27, cEnd: 32, qStart: 112, sub: 'Forraje Conservado' },
            { group: 'C' as FeedGroup, cStart: 40, cEnd: 52, qStart: 123, sub: 'Concentrado' },
          ]
        : [
            { group: 'FF' as FeedGroup, cStart: 11, cEnd: 18, qStart: 93, sub: 'Forraje Fresco' },
            { group: 'FC' as FeedGroup, cStart: 25, cEnd: 30, qStart: 105, sub: 'Forraje Conservado' },
            { group: 'C' as FeedGroup, cStart: 37, cEnd: 49, qStart: 115, sub: 'Concentrado' },
          ];

      for (const rg of ranges) {
        for (let r = rg.cStart; r <= rg.cEnd; r++) {
          const cons = aoa[r - 1];
          const qual = aoa[rg.qStart + (r - rg.cStart) - 1];
          if (!cons || !qual) continue;
          const tc = parseNum(cons[2]);
          const ms = parseNum(qual[2]);
          const nm = String(qual[1] || cons[1] || '').trim();
          if (tc > 0 && ms > 0 && nm && nm !== '0') {
            entries.push({
              uid: `leg-${Date.now()}-${r}`,
              feedId: `leg-${r}`,
              group: rg.group,
              subgroup: rg.sub,
              name: nm,
              ms,
              dms: parseNum(qual[3]),
              pb: parseNum(qual[4]),
              ca: parseNum(qual[5]),
              p: parseNum(qual[6]),
              monensin: 0,
              kgTalCual: tc,
              cost: createDefaultCostConfig({ group: rg.group, subgroup: rg.sub, species: '' }),
            });
          }
        }
      }

      return {
        kind: 'legacy_xls',
        summary:
          entries.length > 0
            ? `Se detectó el formato de planilla clásica (.xls) y se recuperaron ${entries.length} alimentos activos.`
            : 'Se detectó el libro clásico (.xls), pero los cuadros de consumo estaban en cero. Cargue una Situación Problemática o agregue ingredientes desde la base ya integrada.',
        entries,
      };
    }
  }

  // Caso 3: Planilla simple de alimentos personalizados
  const firstSheet = wb.Sheets[wb.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(firstSheet, { defval: '' });
  const feeds: FeedItem[] = [];
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const name = String(row['Nombre'] || row['nombre'] || row['Alimento'] || row['alimento'] || '').trim();
    if (!name) continue;
    const rawGroup = String(row['Grupo'] || row['grupo'] || 'C').trim().toUpperCase();
    const group: FeedGroup = ['FF', 'FC', 'C', 'SM'].includes(rawGroup) ? (rawGroup as FeedGroup) : 'C';
    const msRaw = parseNum(row['MS'] ?? row['MS (dec)'] ?? row['Materia Seca'] ?? 0);
    const dmsRaw = parseNum(row['DMS'] ?? row['DMS (dec)'] ?? row['Digestibilidad'] ?? 0);
    const pbRaw = parseNum(row['PB'] ?? row['PB (dec)'] ?? row['Proteína'] ?? 0);
    const caRaw = parseNum(row['Ca'] ?? row['Ca (dec)'] ?? row['Calcio'] ?? 0);
    const pRaw = parseNum(row['P'] ?? row['P (dec)'] ?? row['Fósforo'] ?? 0);
    if (msRaw <= 0) continue;
    feeds.push({
      id: `custom-imp-${Date.now()}-${i}`,
      group,
      subgroup: String(row['Subgrupo'] || row['subgrupo'] || 'Importado').trim(),
      species: String(row['Especie'] || row['especie'] || 'Propio').trim(),
      name,
      ms: msRaw > 1.05 ? msRaw / 100 : msRaw,
      dms: dmsRaw > 1.05 ? dmsRaw / 100 : dmsRaw,
      pb: pbRaw > 5 ? pbRaw / 100 : pbRaw,
      ca: caRaw > 1 ? caRaw / 100 : caRaw,
      p: pRaw > 1 ? pRaw / 100 : pRaw,
      monensin: parseNum(row['Monensina'] ?? row['Monensina (dec)'] ?? 0),
      pbs: null, cnes: null, cnesPbs: null, starch: null, fdn: null, fat: null, nh3: null, ph: null,
      notes: String(row['Notas'] || row['notas'] || 'Importado desde Excel').trim(),
      source: file.name,
      isCustom: true,
    });
  }

  return {
    kind: 'feeds_list',
    summary:
      feeds.length > 0
        ? `Se importaron ${feeds.length} alimentos personalizados a la base de datos.`
        : 'No se encontraron filas válidas. Use una plantilla exportada por NutriBovino o columnas Nombre, Grupo, MS, DMS, PB, Ca, P.',
    feeds,
  };
}

export function exportFeedsTemplateExcel() {
  const wb = XLSX.utils.book_new();
  const rows = [
    ['Grupo', 'Subgrupo', 'Especie', 'Nombre', 'MS', 'DMS', 'PB', 'Ca', 'P', 'Monensina', 'Notas'],
    ['FF', 'Verdeos de Invierno', 'Avena', 'AVENA LOTE 4 (EJEMPLO)', 0.21, 0.78, 0.19, 0.0035, 0.002, 0, 'Análisis laboratorio propio - mayo'],
    ['FC', 'Silajes de Planta Entera', 'Maíz', 'SILAJE MAÍZ PROPIO (EJEMPLO)', 0.34, 0.68, 0.075, 0.0034, 0.002, 0, 'Picado fino, grano pastoso'],
    ['C', 'Granos de Cereales Secos', 'Maíz', 'MAÍZ QUEBRADO PROPIO (EJEMPLO)', 0.88, 0.86, 0.088, 0.0003, 0.0029, 0, 'Campaña actual'],
  ];
  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!cols'] = [{ wch: 8 }, { wch: 24 }, { wch: 14 }, { wch: 34 }, { wch: 8 }, { wch: 8 }, { wch: 8 }, { wch: 8 }, { wch: 8 }, { wch: 11 }, { wch: 32 }];
  XLSX.utils.book_append_sheet(wb, ws, 'ALIMENTOS_PLANTILLA');
  XLSX.writeFile(wb, 'plantilla_alimentos_nutribovino.xlsx');
}

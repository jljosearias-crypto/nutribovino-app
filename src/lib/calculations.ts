import {
  ActiveRequirement,
  BalanceStatus,
  ConcentrationMetric,
  DietAnalysis,
  DietEntry,
  DietEntryComputed,
  FeedCostConfig,
  FeedGroup,
  FeedItem,
  GroupTotals,
  NutrientBalanceRow,
} from './types';

// Constantes del modelo nutricional NutriBovino (estándares NRC)
export const KCAL_EM_PER_KG_DDM = 3.6; // Mcal EM = Digestibilidad MS (decimal) * 3.6 * kg MS
export const EM_TO_ENL_DIVISOR = 1.66;  // Mcal ENL = Mcal EM / 1.66
export const MONENSIN_MG_PER_KG_PV = 0.7; // (PV * 0.07 * 1000) / 100 = 0.7 mg/kg PV
export const UREA_PCT_OF_CMS = 0.01;    // (CMS req * 1000) * 0.01 = 10 g/kg CMS req

export function detectIsUrea(name: string): boolean {
  return /\burea\b/i.test(name);
}

export function detectIsMonensin(name: string, monensin = 0): boolean {
  return /\bmonensina\b/i.test(name) || monensin > 0;
}

export function createDefaultCostConfig(feed: Pick<FeedItem, 'group' | 'subgroup' | 'species'>): FeedCostConfig {
  // Valores orientativos realistas en USD/kg MS (editables por el usuario, basados en la hoja COSTOS del Excel original)
  if (feed.group === 'FF') {
    if (feed.subgroup === 'Pasturas') {
      return {
        method: 'pastura_ha',
        precioDirecto: 0,
        laboreo: 120,
        semilla: 150,
        fertilizante: 80,
        agroquimicos: 30,
        picadoCosecha: 0,
        otros: 0,
        rendimientoMsHa: 8000,
        aniosProduccion: 5,
        costoUnidad: 0,
        kgMsUnidad: 500,
      };
    }
    if (feed.subgroup === 'Campo Natural') {
      return {
        method: 'por_ha',
        precioDirecto: 0,
        laboreo: 0,
        semilla: 0,
        fertilizante: 0,
        agroquimicos: 0,
        picadoCosecha: 0,
        otros: 40,
        rendimientoMsHa: 3000,
        aniosProduccion: 1,
        costoUnidad: 0,
        kgMsUnidad: 500,
      };
    }
    // Verdeos de invierno / verano
    return {
      method: 'por_ha',
      precioDirecto: 0,
      laboreo: 120,
      semilla: 80,
      fertilizante: 50,
      agroquimicos: 0,
      picadoCosecha: 0,
      otros: 0,
      rendimientoMsHa: 3000,
      aniosProduccion: 1,
      costoUnidad: 0,
      kgMsUnidad: 500,
    };
  }

  if (feed.group === 'FC') {
    if (feed.subgroup === 'Henos (Rollos)') {
      return {
        method: 'por_unidad',
        precioDirecto: 0,
        laboreo: 0,
        semilla: 0,
        fertilizante: 0,
        agroquimicos: 0,
        picadoCosecha: 0,
        otros: 0,
        rendimientoMsHa: 1,
        aniosProduccion: 1,
        costoUnidad: 100,
        kgMsUnidad: 500,
      };
    }
    if (feed.subgroup === 'Henolajes') {
      return {
        method: 'por_unidad',
        precioDirecto: 0,
        laboreo: 0,
        semilla: 0,
        fertilizante: 0,
        agroquimicos: 0,
        picadoCosecha: 0,
        otros: 0,
        rendimientoMsHa: 1,
        aniosProduccion: 1,
        costoUnidad: 130,
        kgMsUnidad: 450,
      };
    }
    // Silaje de planta entera
    return {
      method: 'por_ha',
      precioDirecto: 0,
      laboreo: 180,
      semilla: 120,
      fertilizante: 90,
      agroquimicos: 80,
      picadoCosecha: 570,
      otros: 0,
      rendimientoMsHa: 10000,
      aniosProduccion: 1,
      costoUnidad: 0,
      kgMsUnidad: 500,
    };
  }

  if (feed.group === 'SM') {
    const isMon = detectIsMonensin(feed.species) || false;
    return {
      method: 'directo_ms',
      precioDirecto: isMon ? 2.0 : 0.8,
      laboreo: 0,
      semilla: 0,
      fertilizante: 0,
      agroquimicos: 0,
      picadoCosecha: 0,
      otros: 0,
      rendimientoMsHa: 1,
      aniosProduccion: 1,
      costoUnidad: 0,
      kgMsUnidad: 1,
    };
  }

  // Concentrados
  if (feed.subgroup === 'Suplementos Proteicos') {
    return {
      method: 'directo_ms',
      precioDirecto: 0.30,
      laboreo: 0,
      semilla: 0,
      fertilizante: 0,
      agroquimicos: 0,
      picadoCosecha: 0,
      otros: 0,
      rendimientoMsHa: 1,
      aniosProduccion: 1,
      costoUnidad: 0,
      kgMsUnidad: 1,
    };
  }
  if (feed.subgroup === 'Granos Húmedos (Silajes)') {
    return {
      method: 'por_ha',
      precioDirecto: 0,
      laboreo: 140,
      semilla: 110,
      fertilizante: 80,
      agroquimicos: 60,
      picadoCosecha: 220,
      otros: 0,
      rendimientoMsHa: 6000,
      aniosProduccion: 1,
      costoUnidad: 0,
      kgMsUnidad: 1,
    };
  }
  return {
    method: 'directo_ms',
    precioDirecto: feed.species === 'Maíz' ? 0.15 : 0.25,
    laboreo: 0,
    semilla: 0,
    fertilizante: 0,
    agroquimicos: 0,
    picadoCosecha: 0,
    otros: 0,
    rendimientoMsHa: 1,
    aniosProduccion: 1,
    costoUnidad: 0,
    kgMsUnidad: 1,
  };
}

export function calcCostoPorKgMs(cost: FeedCostConfig, msDecimal: number): number {
  const safeMs = msDecimal > 0 ? msDecimal : 1;
  switch (cost.method) {
    case 'directo_ms':
      return Math.max(0, cost.precioDirecto || 0);
    case 'directo_tc':
      return Math.max(0, (cost.precioDirecto || 0) / safeMs);
    case 'por_ha': {
      const totalHa =
        (cost.laboreo || 0) +
        (cost.semilla || 0) +
        (cost.fertilizante || 0) +
        (cost.agroquimicos || 0) +
        (cost.picadoCosecha || 0) +
        (cost.otros || 0);
      const yieldHa = cost.rendimientoMsHa > 0 ? cost.rendimientoMsHa : 0;
      return yieldHa > 0 ? totalHa / yieldHa : 0;
    }
    case 'pastura_ha': {
      const totalHa =
        (cost.laboreo || 0) +
        (cost.semilla || 0) +
        (cost.fertilizante || 0) +
        (cost.agroquimicos || 0) +
        (cost.picadoCosecha || 0) +
        (cost.otros || 0);
      const yieldHa = cost.rendimientoMsHa > 0 ? cost.rendimientoMsHa : 0;
      const years = cost.aniosProduccion > 0 ? cost.aniosProduccion : 1;
      return yieldHa > 0 ? totalHa / (yieldHa * years) : 0;
    }
    case 'por_unidad': {
      const kgMs = cost.kgMsUnidad > 0 ? cost.kgMsUnidad : 0;
      return kgMs > 0 ? (cost.costoUnidad || 0) / kgMs : 0;
    }
    default:
      return 0;
  }
}

export function calcTotalCostoHa(cost: FeedCostConfig): number {
  return (
    (cost.laboreo || 0) +
    (cost.semilla || 0) +
    (cost.fertilizante || 0) +
    (cost.agroquimicos || 0) +
    (cost.picadoCosecha || 0) +
    (cost.otros || 0)
  );
}

function emptyGroupTotals(): GroupTotals {
  return {
    kgTalCual: 0,
    kgMs: 0,
    kgPb: 0,
    mcalEm: 0,
    mcalEnl: 0,
    gCa: 0,
    gP: 0,
    gUrea: 0,
    mgMonensin: 0,
    costoCabDia: 0,
  };
}

function evaluateStatus(ofrecido: number, requerido: number, isMaxLimit = false): BalanceStatus {
  if (isMaxLimit) {
    if (requerido <= 0) return ofrecido > 0 ? 'peligro' : 'optimo';
    const pct = (ofrecido / requerido) * 100;
    if (pct > 100) return 'peligro';
    if (pct >= 85) return 'alerta';
    return 'optimo';
  }
  if (requerido <= 0) return 'optimo';
  const pct = (ofrecido / requerido) * 100;
  if (pct < 90) return 'deficit';
  if (pct < 97) return 'alerta';
  if (pct <= 112) return 'optimo';
  if (pct <= 125) return 'exceso';
  return 'exceso';
}

export function analyzeDiet(requirement: ActiveRequirement, entries: DietEntry[]): DietAnalysis {
  const byGroup: Record<FeedGroup, GroupTotals> = {
    FF: emptyGroupTotals(),
    FC: emptyGroupTotals(),
    C: emptyGroupTotals(),
    SM: emptyGroupTotals(),
  };

  // Paso 1: calcular aportes individuales según fórmulas del modelo nutricional
  const rawComputed = entries.map((entry) => {
    const kgTalCual = Math.max(0, entry.kgTalCual || 0);
    const ms = Math.max(0, entry.ms || 0);
    const dms = Math.max(0, entry.dms || 0);
    const pb = Math.max(0, entry.pb || 0);
    const ca = Math.max(0, entry.ca || 0);
    const p = Math.max(0, entry.p || 0);
    const mon = Math.max(0, entry.monensin || 0);

    const isUrea = entry.isUrea ?? detectIsUrea(entry.name);
    const isMonensin = entry.isMonensin ?? detectIsMonensin(entry.name, mon);

    const kgMs = kgTalCual * ms;
    const kgPb = pb * kgMs;
    // En Excel original, los suplementos minerales aportan 0 de EM (y solo urea/minerales no suman energía)
    const mcalEm = entry.group === 'SM' ? 0 : dms * KCAL_EM_PER_KG_DDM * kgMs;
    const mcalEnl = mcalEm / EM_TO_ENL_DIVISOR;
    const gCa = ca * kgMs * 1000;
    const gP = p * kgMs * 1000;
    const gUrea = isUrea ? kgMs * 1000 : 0;
    const mgMonensin = isMonensin ? mon * kgMs * 1_000_000 : 0;

    const emPerKgMs = entry.group === 'SM' ? 0 : dms * KCAL_EM_PER_KG_DDM;
    const enlPerKgMs = emPerKgMs / EM_TO_ENL_DIVISOR;

    const costoPorKgMs = calcCostoPorKgMs(entry.cost, ms);
    const costoPorKgTc = costoPorKgMs * ms;
    const costoCabDia = costoPorKgMs * kgMs;
    const costoPorMcalEm = emPerKgMs > 0 && costoPorKgMs > 0 ? costoPorKgMs / emPerKgMs : null;
    const costoPorKgPb = pb > 0 && costoPorKgMs > 0 ? costoPorKgMs / pb : null;

    const gt = byGroup[entry.group];
    gt.kgTalCual += kgTalCual;
    gt.kgMs += kgMs;
    gt.kgPb += kgPb;
    gt.mcalEm += mcalEm;
    gt.mcalEnl += mcalEnl;
    gt.gCa += gCa;
    gt.gP += gP;
    gt.gUrea += gUrea;
    gt.mgMonensin += mgMonensin;
    gt.costoCabDia += costoCabDia;

    return {
      ...entry,
      isUrea,
      isMonensin,
      kgMs,
      kgPb,
      mcalEm,
      mcalEnl,
      gCa,
      gP,
      gUrea,
      mgMonensin,
      emPerKgMs,
      enlPerKgMs,
      costoPorKgMs,
      costoPorKgTc,
      costoCabDia,
      costoPorMcalEm,
      costoPorKgPb,
    };
  });

  const total = emptyGroupTotals();
  (['FF', 'FC', 'C', 'SM'] as FeedGroup[]).forEach((g) => {
    total.kgTalCual += byGroup[g].kgTalCual;
    total.kgMs += byGroup[g].kgMs;
    total.kgPb += byGroup[g].kgPb;
    total.mcalEm += byGroup[g].mcalEm;
    total.mcalEnl += byGroup[g].mcalEnl;
    total.gCa += byGroup[g].gCa;
    total.gP += byGroup[g].gP;
    total.gUrea += byGroup[g].gUrea;
    total.mgMonensin += byGroup[g].mgMonensin;
    total.costoCabDia += byGroup[g].costoCabDia;
  });

  const totalConcentradosMs = byGroup.C.kgMs + byGroup.SM.kgMs;
  const totalConcentradosTc = byGroup.C.kgTalCual + byGroup.SM.kgTalCual;

  const computedEntries: DietEntryComputed[] = rawComputed.map((e) => ({
    ...e,
    pctMsDieta: total.kgMs > 0 ? (e.kgMs / total.kgMs) * 100 : 0,
    pctTcDieta: total.kgTalCual > 0 ? (e.kgTalCual / total.kgTalCual) * 100 : 0,
    pctMsConcentrado:
      (e.group === 'C' || e.group === 'SM') && totalConcentradosMs > 0
        ? (e.kgMs / totalConcentradosMs) * 100
        : 0,
  }));

  // Dosis máximas tolerables exactas del Excel
  const maxMonensinMg = (requirement.pesoVivo * 0.07 * 1000) / 100; // = 0.7 * PV
  const maxUreaG = requirement.cms * 1000 * UREA_PCT_OF_CMS;        // = 10 * CMS req

  // Balances
  const balances: NutrientBalanceRow[] = [
    {
      key: 'cms',
      label: 'Materia Seca (CMS)',
      unit: 'kg MS/cab/d',
      requerido: requirement.cms,
      ofrecido: total.kgMs,
      balance: total.kgMs - requirement.cms,
      pctCobertura: requirement.cms > 0 ? (total.kgMs / requirement.cms) * 100 : 0,
      status: evaluateStatus(total.kgMs, requirement.cms),
    },
    {
      key: 'pb',
      label: 'Proteína Bruta (PB)',
      unit: 'kg PB/cab/d',
      requerido: requirement.pb,
      ofrecido: total.kgPb,
      balance: total.kgPb - requirement.pb,
      pctCobertura: requirement.pb > 0 ? (total.kgPb / requirement.pb) * 100 : 0,
      status: evaluateStatus(total.kgPb, requirement.pb),
    },
    {
      key: 'em',
      label: 'Energía Metabolizable (EM)',
      unit: 'Mcal EM/cab/d',
      requerido: requirement.em,
      ofrecido: total.mcalEm,
      balance: total.mcalEm - requirement.em,
      pctCobertura: requirement.em > 0 ? (total.mcalEm / requirement.em) * 100 : 0,
      status: evaluateStatus(total.mcalEm, requirement.em),
    },
  ];

  if (requirement.mode === 'leche' && requirement.subMode === 'lactancia') {
    balances.push({
      key: 'enl',
      label: 'Energía Neta Lactancia (ENL)',
      unit: 'Mcal ENL/cab/d',
      requerido: requirement.enl,
      ofrecido: total.mcalEnl,
      balance: total.mcalEnl - requirement.enl,
      pctCobertura: requirement.enl > 0 ? (total.mcalEnl / requirement.enl) * 100 : 0,
      status: evaluateStatus(total.mcalEnl, requirement.enl),
    });
  }

  balances.push(
    {
      key: 'ca',
      label: 'Calcio (Ca)',
      unit: 'g Ca/cab/d',
      requerido: requirement.ca,
      ofrecido: total.gCa,
      balance: total.gCa - requirement.ca,
      pctCobertura: requirement.ca > 0 ? (total.gCa / requirement.ca) * 100 : 0,
      status: evaluateStatus(total.gCa, requirement.ca),
    },
    {
      key: 'p',
      label: 'Fósforo (P)',
      unit: 'g P/cab/d',
      requerido: requirement.p,
      ofrecido: total.gP,
      balance: total.gP - requirement.p,
      pctCobertura: requirement.p > 0 ? (total.gP / requirement.p) * 100 : 0,
      status: evaluateStatus(total.gP, requirement.p),
    },
    {
      key: 'monensin',
      label: 'Monensina (máx. tolerable)',
      unit: 'mg/cab/d',
      requerido: maxMonensinMg,
      ofrecido: total.mgMonensin,
      balance: maxMonensinMg - total.mgMonensin, // margen disponible
      pctCobertura: maxMonensinMg > 0 ? (total.mgMonensin / maxMonensinMg) * 100 : 0,
      status: evaluateStatus(total.mgMonensin, maxMonensinMg, true),
      isMaxLimit: true,
    },
    {
      key: 'urea',
      label: 'Urea (máx. tolerable 1% CMS)',
      unit: 'g/cab/d',
      requerido: maxUreaG,
      ofrecido: total.gUrea,
      balance: maxUreaG - total.gUrea, // margen disponible
      pctCobertura: maxUreaG > 0 ? (total.gUrea / maxUreaG) * 100 : 0,
      status: evaluateStatus(total.gUrea, maxUreaG, true),
      isMaxLimit: true,
    }
  );

  // Concentraciones requeridas vs ofrecidas
  const safeReqMs = requirement.cms > 0 ? requirement.cms : 0;
  const safeOffMs = total.kgMs > 0 ? total.kgMs : 0;

  const concentrations: ConcentrationMetric[] = [
    {
      key: 'pb',
      label: 'Proteína Bruta',
      unit: 'kg PB/kg MS',
      requerida: safeReqMs > 0 ? requirement.pb / safeReqMs : 0,
      ofrecida: safeOffMs > 0 ? total.kgPb / safeOffMs : 0,
      diff:
        safeReqMs > 0 && safeOffMs > 0
          ? total.kgPb / safeOffMs - requirement.pb / safeReqMs
          : 0,
    },
    {
      key: 'em',
      label: 'Energía Metabolizable',
      unit: 'Mcal EM/kg MS',
      requerida: safeReqMs > 0 ? requirement.em / safeReqMs : 0,
      ofrecida: safeOffMs > 0 ? total.mcalEm / safeOffMs : 0,
      diff:
        safeReqMs > 0 && safeOffMs > 0
          ? total.mcalEm / safeOffMs - requirement.em / safeReqMs
          : 0,
    },
  ];

  if (requirement.mode === 'leche' && requirement.subMode === 'lactancia') {
    concentrations.push({
      key: 'enl',
      label: 'Energía Neta Lactancia',
      unit: 'Mcal ENL/kg MS',
      requerida: safeReqMs > 0 ? requirement.enl / safeReqMs : 0,
      ofrecida: safeOffMs > 0 ? total.mcalEnl / safeOffMs : 0,
      diff:
        safeReqMs > 0 && safeOffMs > 0
          ? total.mcalEnl / safeOffMs - requirement.enl / safeReqMs
          : 0,
    });
  }

  concentrations.push(
    {
      key: 'ca',
      label: 'Calcio',
      unit: 'g Ca/kg MS',
      requerida: safeReqMs > 0 ? requirement.ca / safeReqMs : 0,
      ofrecida: safeOffMs > 0 ? total.gCa / safeOffMs : 0,
      diff:
        safeReqMs > 0 && safeOffMs > 0
          ? total.gCa / safeOffMs - requirement.ca / safeReqMs
          : 0,
    },
    {
      key: 'p',
      label: 'Fósforo',
      unit: 'g P/kg MS',
      requerida: safeReqMs > 0 ? requirement.p / safeReqMs : 0,
      ofrecida: safeOffMs > 0 ? total.gP / safeOffMs : 0,
      diff:
        safeReqMs > 0 && safeOffMs > 0
          ? total.gP / safeOffMs - requirement.p / safeReqMs
          : 0,
    }
  );

  // Indicadores productivos y económicos
  const eficienciaConversion =
    requirement.gdp > 0 && total.kgMs > 0 ? total.kgMs / requirement.gdp : null;
  const costoPorKgCarne =
    requirement.gdp > 0 && total.costoCabDia > 0 ? total.costoCabDia / requirement.gdp : null;
  const costoPorLitroLeche =
    requirement.leche > 0 && total.costoCabDia > 0 ? total.costoCabDia / requirement.leche : null;
  const relacionCaP = total.gP > 0 ? total.gCa / total.gP : null;

  const forrajeMs = byGroup.FF.kgMs + byGroup.FC.kgMs;
  const pctForrajeMs = total.kgMs > 0 ? (forrajeMs / total.kgMs) * 100 : 0;
  const pctConcentradoMs = total.kgMs > 0 ? (totalConcentradosMs / total.kgMs) * 100 : 0;

  // Costo alimento balanceado (sin doble conteo — bug del Excel original corregido)
  const costoBalanceadoDia = byGroup.C.costoCabDia + byGroup.SM.costoCabDia;
  const costoBalanceadoPorKgMs =
    totalConcentradosMs > 0 ? costoBalanceadoDia / totalConcentradosMs : 0;
  const costoBalanceadoPorKgTc =
    totalConcentradosTc > 0 ? costoBalanceadoDia / totalConcentradosTc : 0;

  // Verificación de consignas de Escenarios Técnicos de Referencia
  const verdeoOPasturaMs = computedEntries
    .filter((e) => e.group === 'FF')
    .reduce((acc, e) => acc + e.kgMs, 0);
  const cebadaGranoMs = computedEntries
    .filter(
      (e) =>
        e.group === 'C' &&
        /cebada/i.test(e.name) &&
        !/raicilla/i.test(e.name)
    )
    .reduce((acc, e) => acc + e.kgMs, 0);
  const reservaFibrosaMs = computedEntries
    .filter(
      (e) =>
        e.group === 'FC' &&
        /(heno|rollo|henolaje|silaje)/i.test(e.subgroup + ' ' + e.name)
    )
    .reduce((acc, e) => acc + e.kgMs, 0);

  const pctVerdeoOPasturaMs = total.kgMs > 0 ? (verdeoOPasturaMs / total.kgMs) * 100 : 0;
  const pctCebadaGranoMs = total.kgMs > 0 ? (cebadaGranoMs / total.kgMs) * 100 : 0;
  const pctReservaFibrosaMs = total.kgMs > 0 ? (reservaFibrosaMs / total.kgMs) * 100 : 0;

  // Advertencias inteligentes en español
  const warnings: DietAnalysis['warnings'] = [];
  if (requirement.cms <= 0) {
    warnings.push({
      level: 'info',
      title: 'Sin categoría seleccionada',
      detail: 'Elija una categoría y peso vivo en Requerimientos para evaluar el balance.',
    });
  } else if (total.kgMs <= 0) {
    warnings.push({
      level: 'info',
      title: 'Dieta sin consumos asignados',
      detail: 'Agregue alimentos y defina el consumo tal cual (kg/cab/día) para calcular el balance.',
    });
  } else {
    if (total.mgMonensin > maxMonensinMg) {
      warnings.push({
        level: 'error',
        title: 'Exceso de Monensina',
        detail: `Se suministran ${total.mgMonensin.toFixed(0)} mg/cab/d y el máximo tolerable es ${maxMonensinMg.toFixed(0)} mg/cab/d (0,7 mg/kg PV).`,
      });
    }
    if (total.gUrea > maxUreaG) {
      warnings.push({
        level: 'error',
        title: 'Exceso de Urea (riesgo de toxicidad)',
        detail: `Se suministran ${total.gUrea.toFixed(0)} g/cab/d y el máximo tolerable es ${maxUreaG.toFixed(0)} g/cab/d (1% del CMS requerido).`,
      });
    }
    const emBal = balances.find((b) => b.key === 'em');
    const pbBal = balances.find((b) => b.key === 'pb');
    const msBal = balances.find((b) => b.key === 'cms');

    if (emBal && emBal.status === 'deficit') {
      warnings.push({
        level: 'warn',
        title: 'Déficit de Energía Metabolizable',
        detail: `Faltan ${Math.abs(emBal.balance).toFixed(2)} Mcal EM/cab/d (${emBal.pctCobertura.toFixed(1)}% cubierto). Considere aumentar grano o calidad del forraje.`,
      });
    }
    if (pbBal && pbBal.status === 'deficit') {
      warnings.push({
        level: 'warn',
        title: 'Déficit de Proteína Bruta',
        detail: `Faltan ${Math.abs(pbBal.balance).toFixed(2)} kg PB/cab/d (${pbBal.pctCobertura.toFixed(1)}% cubierto). Considere un suplemento proteico o forraje de mayor PB.`,
      });
    }
    if (msBal && msBal.pctCobertura > 112) {
      warnings.push({
        level: 'warn',
        title: 'Consumo de MS por encima de la capacidad estimada',
        detail: `La dieta ofrece ${msBal.pctCobertura.toFixed(1)}% del CMS requerido (+${msBal.balance.toFixed(2)} kg MS/cab/d). Verifique si el animal puede ingerirlo.`,
      });
    }
    if (relacionCaP !== null && relacionCaP < 1.2) {
      warnings.push({
        level: 'warn',
        title: 'Relación Ca:P baja',
        detail: `La relación Ca:P es ${relacionCaP.toFixed(2)}:1. Se recomienda mantener entre 1,5:1 y 2:1 (especialmente en dietas ricas en grano).`,
      });
    }
    if (
      warnings.length === 0 &&
      msBal?.status === 'optimo' &&
      pbBal?.status === 'optimo' &&
      emBal?.status === 'optimo'
    ) {
      warnings.push({
        level: 'ok',
        title: 'Dieta equilibrada en MS, PB y EM',
        detail: 'Los parámetros principales cubren los requerimientos del rodeo en estudio sin excesos tóxicos.',
      });
    }
  }

  return {
    entries: computedEntries,
    byGroup,
    total,
    maxMonensinMg,
    maxUreaG,
    balances,
    concentrations,
    eficienciaConversion,
    costoPorKgCarne,
    costoPorLitroLeche,
    relacionCaP,
    pctForrajeMs,
    pctConcentradoMs,
    totalConcentradosMs,
    totalConcentradosTc,
    costoBalanceadoPorKgMs,
    costoBalanceadoPorKgTc,
    pctVerdeoOPasturaMs,
    pctCebadaGranoMs,
    pctReservaFibrosaMs,
    warnings,
  };
}

/**
 * Auto-ajustador simple por descenso coordinado para aproximar el balance de MS, PB y EM a cero
 * priorizando menor costo y respetando mínimos opcionales (solo se ejecuta cuando el usuario lo pide).
 */
export function autoBalanceDiet(
  requirement: ActiveRequirement,
  entries: DietEntry[],
  options?: { lockMinima?: boolean }
): DietEntry[] {
  if (entries.length === 0 || requirement.cms <= 0) return entries;
  // Separar no-minerales (ajustables para MS/PB/EM) de minerales (ajustables para Ca/P)
  const working = entries.map((e) => ({ ...e }));

  const adjustableIdx = working
    .map((e, i) => ({ e, i }))
    .filter(({ e }) => e.group !== 'SM')
    .map(({ i }) => i);

  if (adjustableIdx.length === 0) return working;

  const targetMs = requirement.cms;
  const targetPb = requirement.pb;
  const targetEm = requirement.em;
  const targetCa = requirement.ca;
  const targetP = requirement.p;

  // Inicializar valores mínimos para evitar quedarse en 0
  for (const idx of adjustableIdx) {
    if (working[idx].kgTalCual <= 0) {
      working[idx].kgTalCual = working[idx].ms > 0 ? 1 / working[idx].ms : 1;
    }
  }

  const loss = (list: DietEntry[]) => {
    let ms = 0, pb = 0, em = 0, cost = 0, ffMs = 0, fcMs = 0;
    for (const e of list) {
      const m = Math.max(0, e.kgTalCual) * e.ms;
      ms += m;
      pb += m * e.pb;
      em += e.group === 'SM' ? 0 : m * e.dms * KCAL_EM_PER_KG_DDM;
      cost += m * calcCostoPorKgMs(e.cost, e.ms);
      if (e.group === 'FF') ffMs += m;
      if (e.group === 'FC') fcMs += m;
    }
    const eMs = targetMs > 0 ? (ms - targetMs) / targetMs : 0;
    const ePb = targetPb > 0 ? (pb - targetPb) / targetPb : 0;
    const eEm = targetEm > 0 ? (em - targetEm) / targetEm : 0;
    // Leve preferencia por quedar en exceso (0..+3%) en lugar de déficit según criterio técnico
    const defPenalty =
      (ePb < 0 ? 2.5 : 1.0) * ePb * ePb +
      (eEm < 0 ? 2.8 : 1.0) * eEm * eEm +
      1.6 * eMs * eMs;
    let pen = 0;
    if (options?.lockMinima && ms > 0) {
      if (ffMs > 0 && ffMs / ms < 0.3) pen += 4 * Math.pow(0.3 - ffMs / ms, 2);
      if (fcMs > 0 && fcMs / ms < 0.1) pen += 4 * Math.pow(0.1 - fcMs / ms, 2);
    }
    return defPenalty * 100 + pen * 50 + cost * 0.08;
  };

  // Descenso coordinado con pasos decrecientes
  const steps = [2.0, 1.0, 0.5, 0.25, 0.1, 0.05];
  for (const baseStep of steps) {
    for (let iter = 0; iter < 18; iter++) {
      let improved = false;
      for (const idx of adjustableIdx) {
        const e = working[idx];
        const stepTc = baseStep / Math.max(0.12, e.ms); // ~baseStep kg MS
        const cur = e.kgTalCual;
        const curLoss = loss(working);

        // probar +
        e.kgTalCual = Number((cur + stepTc).toFixed(3));
        const plusLoss = loss(working);

        // probar -
        const minusVal = Math.max(0, Number((cur - stepTc).toFixed(3)));
        e.kgTalCual = minusVal;
        const minusLoss = loss(working);

        if (plusLoss < curLoss && plusLoss <= minusLoss) {
          e.kgTalCual = Number((cur + stepTc).toFixed(3));
          improved = true;
        } else if (minusLoss < curLoss) {
          e.kgTalCual = minusVal;
          improved = true;
        } else {
          e.kgTalCual = cur;
        }
      }
      if (!improved) break;
    }
  }

  // Redondear suavemente los forrajes/concentrados
  for (const idx of adjustableIdx) {
    working[idx].kgTalCual = Math.round(working[idx].kgTalCual * 10) / 10;
  }

  // Ajustar suplementos minerales de Ca y P si están presentes (excluyendo monensina)
  const preAn = analyzeDiet(requirement, working);
  const nonSmCa = preAn.total.gCa - preAn.byGroup.SM.gCa;
  const nonSmP = preAn.total.gP - preAn.byGroup.SM.gP;
  const needP = Math.max(0, targetP - nonSmP);
  const fosf = working.find((e) => e.group === 'SM' && e.p > 0.05 && !detectIsUrea(e.name));
  if (fosf) {
    const kgMsP = needP / (fosf.p * 1000);
    fosf.kgTalCual = Math.max(0, Math.round((kgMsP / Math.max(0.5, fosf.ms)) * 1000) / 1000);
  }
  const caFromFosf = fosf ? fosf.kgTalCual * fosf.ms * fosf.ca * 1000 : 0;
  const needCa = Math.max(0, targetCa - nonSmCa - caFromFosf);
  const calcSrc = working.find(
    (e) => e.group === 'SM' && e.ca > 0.1 && e.p < 0.02 && !detectIsMonensin(e.name, e.monensin)
  );
  if (calcSrc) {
    const kgMsCa = needCa / (calcSrc.ca * 1000);
    calcSrc.kgTalCual = Math.max(0, Math.round((kgMsCa / Math.max(0.5, calcSrc.ms)) * 1000) / 1000);
  }

  return working;
}

export function fmtNum(n: number | null | undefined, decimals = 2): string {
  if (n === null || n === undefined || !isFinite(n)) return '—';
  return n.toLocaleString('es-AR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function fmtPct(decimal: number | null | undefined, decimals = 1): string {
  if (decimal === null || decimal === undefined || !isFinite(decimal)) return '—';
  return `${(decimal * 100).toLocaleString('es-AR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}%`;
}

export function fmtCurrency(n: number | null | undefined, decimals = 2): string {
  if (n === null || n === undefined || !isFinite(n)) return '—';
  return `$${n.toLocaleString('es-AR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export const GROUP_LABELS: Record<FeedGroup, { short: string; full: string; color: string; bg: string }> = {
  FF: { short: 'Forrajes Frescos', full: 'Forrajes Frescos (FF)', color: '#1B7A43', bg: '#E6F4EC' },
  FC: { short: 'Forrajes Conservados', full: 'Forrajes Conservados (FC)', color: '#B4791C', bg: '#FCF3E2' },
  C: { short: 'Concentrados', full: 'Concentrados (C)', color: '#2B5B84', bg: '#E7F0F7' },
  SM: { short: 'Supl. Minerales', full: 'Suplementos Minerales (SM)', color: '#6E5A8A', bg: '#F1ECF7' },
};

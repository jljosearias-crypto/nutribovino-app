export type Locale = 'es' | 'en' | 'pt';
export type CurrencyCode = 'USD' | 'ARS' | 'BRL' | 'UYU' | 'PYG' | 'EUR';
export type UnitSystem = 'metric' | 'imperial';
export type PriceInputMode = 'local_kg' | 'usd_ton';

export interface GlobalSettings {
  locale: Locale;
  currency: CurrencyCode;
  exchangeRates: Record<CurrencyCode, number>; // Unidades de moneda por 1 USD
  unitSystem: UnitSystem;
  priceInputMode: PriceInputMode;
}

export const CURRENCY_META: Record<
  CurrencyCode,
  { symbol: string; label: string; decimals: number; defaultRate: number }
> = {
  USD: { symbol: 'US$', label: 'USD — Dólar', decimals: 2, defaultRate: 1 },
  ARS: { symbol: '$', label: 'ARS — Peso Arg.', decimals: 0, defaultRate: 1100 },
  BRL: { symbol: 'R$', label: 'BRL — Real', decimals: 2, defaultRate: 5.8 },
  UYU: { symbol: '$U', label: 'UYU — Peso Uru.', decimals: 2, defaultRate: 42 },
  PYG: { symbol: '₲', label: 'PYG — Guaraní', decimals: 0, defaultRate: 7800 },
  EUR: { symbol: '€', label: 'EUR — Euro', decimals: 2, defaultRate: 0.92 },
};

export const DEFAULT_EXCHANGE_RATES: Record<CurrencyCode, number> = {
  USD: 1,
  ARS: 1100,
  BRL: 5.8,
  UYU: 42,
  PYG: 7800,
  EUR: 0.92,
};

export const DEFAULT_GLOBAL_SETTINGS: GlobalSettings = {
  locale: 'es',
  currency: 'USD',
  exchangeRates: { ...DEFAULT_EXCHANGE_RATES },
  unitSystem: 'metric',
  priceInputMode: 'local_kg',
};

export const KG_TO_LB = 2.2046226218;
export const G_TO_OZ = 0.03527396195;

export function detectRegionalSettings(): GlobalSettings {
  if (typeof window === 'undefined') return { ...DEFAULT_GLOBAL_SETTINGS };
  const lang = (navigator.language || 'es').toLowerCase();
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';

  let locale: Locale = 'es';
  if (lang.startsWith('pt')) locale = 'pt';
  else if (lang.startsWith('en')) locale = 'en';
  else locale = 'es';

  let currency: CurrencyCode = 'USD';
  if (lang.includes('ar') || tz.includes('Argentina') || tz.includes('Buenos_Aires')) currency = 'ARS';
  else if (lang.includes('br') || tz.includes('Sao_Paulo')) currency = 'BRL';
  else if (lang.includes('uy') || tz.includes('Montevideo')) currency = 'UYU';
  else if (lang.includes('py') || tz.includes('Asuncion')) currency = 'PYG';
  else if (lang.includes('es-es') || lang.includes('de') || lang.includes('fr') || lang.includes('it') || tz.startsWith('Europe/')) {
    currency = 'EUR';
  } else {
    currency = 'USD';
  }

  const unitSystem: UnitSystem = lang === 'en-us' || tz.startsWith('America/New_York') || tz.startsWith('America/Chicago') || tz.startsWith('America/Los_Angeles')
    ? 'imperial'
    : 'metric';

  return {
    locale,
    currency,
    exchangeRates: { ...DEFAULT_EXCHANGE_RATES },
    unitSystem,
    priceInputMode: 'local_kg',
  };
}

export function getRate(settings: GlobalSettings): number {
  if (settings.currency === 'USD') return 1;
  const r = settings.exchangeRates?.[settings.currency];
  return r && r > 0 ? r : DEFAULT_EXCHANGE_RATES[settings.currency];
}

export function getIntlLocale(locale: Locale): string {
  if (locale === 'en') return 'en-US';
  if (locale === 'pt') return 'pt-BR';
  return 'es-AR';
}

export function massUnit(settings: GlobalSettings): 'kg' | 'lb' {
  return settings.unitSystem === 'imperial' ? 'lb' : 'kg';
}

export function microUnit(settings: GlobalSettings): 'g' | 'oz' {
  return settings.unitSystem === 'imperial' ? 'oz' : 'g';
}

export function energyConcUnit(settings: GlobalSettings): 'Mcal/kg' | 'Mcal/lb' {
  return settings.unitSystem === 'imperial' ? 'Mcal/lb' : 'Mcal/kg';
}

export function toDisplayMass(kg: number, settings: GlobalSettings): number {
  return settings.unitSystem === 'imperial' ? kg * KG_TO_LB : kg;
}

export function fromDisplayMass(val: number, settings: GlobalSettings): number {
  return settings.unitSystem === 'imperial' ? val / KG_TO_LB : val;
}

export function toDisplayMicro(g: number, settings: GlobalSettings): number {
  return settings.unitSystem === 'imperial' ? g * G_TO_OZ : g;
}

export function toDisplayEnergyConc(mcalPerKg: number, settings: GlobalSettings): number {
  return settings.unitSystem === 'imperial' ? mcalPerKg / KG_TO_LB : mcalPerKg;
}

export function toDisplayCurrency(usd: number, settings: GlobalSettings): number {
  return usd * getRate(settings);
}

export function fromDisplayCurrency(localAmount: number, settings: GlobalSettings): number {
  return localAmount / getRate(settings);
}

export function formatMoney(
  usdAmount: number | null | undefined,
  settings: GlobalSettings,
  decimals?: number
): string {
  if (usdAmount === null || usdAmount === undefined || !isFinite(usdAmount)) return '—';
  const meta = CURRENCY_META[settings.currency];
  const val = usdAmount * getRate(settings);
  const dec = decimals !== undefined ? decimals : meta.decimals;
  const formatted = val.toLocaleString(getIntlLocale(settings.locale), {
    minimumFractionDigits: dec,
    maximumFractionDigits: dec,
  });
  return `${meta.symbol}${formatted}`;
}

export function formatCostPerMass(
  usdPerKg: number | null | undefined,
  settings: GlobalSettings,
  decimals?: number
): string {
  if (usdPerKg === null || usdPerKg === undefined || !isFinite(usdPerKg)) return '—';
  const usdPerUnit = settings.unitSystem === 'imperial' ? usdPerKg / KG_TO_LB : usdPerKg;
  return formatMoney(usdPerUnit, settings, decimals);
}

export function formatMass(
  kg: number | null | undefined,
  settings: GlobalSettings,
  decimals = 2
): string {
  if (kg === null || kg === undefined || !isFinite(kg)) return '—';
  const v = toDisplayMass(kg, settings);
  return `${v.toLocaleString(getIntlLocale(settings.locale), {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })} ${massUnit(settings)}`;
}

export function formatMassNumber(
  kg: number | null | undefined,
  settings: GlobalSettings,
  decimals = 2
): string {
  if (kg === null || kg === undefined || !isFinite(kg)) return '—';
  const v = toDisplayMass(kg, settings);
  return v.toLocaleString(getIntlLocale(settings.locale), {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatMicro(
  g: number | null | undefined,
  settings: GlobalSettings,
  decimals = 1
): string {
  if (g === null || g === undefined || !isFinite(g)) return '—';
  const v = toDisplayMicro(g, settings);
  return `${v.toLocaleString(getIntlLocale(settings.locale), {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })} ${microUnit(settings)}`;
}

export function toPriceInputValue(usdPerKg: number, settings: GlobalSettings): number {
  if (settings.priceInputMode === 'usd_ton') {
    return Number((usdPerKg * 1000).toFixed(2));
  }
  const rate = getRate(settings);
  const local = usdPerKg * rate;
  const dec = rate >= 100 ? 2 : 4;
  return Number(local.toFixed(dec));
}

export function fromPriceInputValue(inputVal: number, settings: GlobalSettings): number {
  const safe = Math.max(0, inputVal || 0);
  if (settings.priceInputMode === 'usd_ton') {
    return safe / 1000;
  }
  return safe / getRate(settings);
}

export function priceInputUnitLabel(settings: GlobalSettings, suffix: 'MS' | 'TC'): string {
  if (settings.priceInputMode === 'usd_ton') return `USD/tn ${suffix}`;
  return `${CURRENCY_META[settings.currency].symbol}/kg ${suffix}`;
}

export function translateNutrientLabel(key: string, locale: Locale): string {
  const map: Record<Locale, Record<string, string>> = {
    es: {
      cms: 'Materia Seca (CMS)',
      pb: 'Proteína Bruta (PB)',
      em: 'Energía Metabolizable (EM)',
      enl: 'Energía Neta Lactancia (ENL)',
      ca: 'Calcio (Ca)',
      p: 'Fósforo (P)',
      monensin: 'Monensina (máx. tolerable)',
      urea: 'Urea (máx. tolerable 1% CMS)',
    },
    en: {
      cms: 'Dry Matter Intake (DMI)',
      pb: 'Crude Protein (CP)',
      em: 'Metabolizable Energy (ME)',
      enl: 'Net Energy Lactation (NEL)',
      ca: 'Calcium (Ca)',
      p: 'Phosphorus (P)',
      monensin: 'Monensin (max. tolerable)',
      urea: 'Urea (max. tolerable 1% DMI)',
    },
    pt: {
      cms: 'Matéria Seca (CMS)',
      pb: 'Proteína Bruta (PB)',
      em: 'Energia Metabolizável (EM)',
      enl: 'Energia Líquida Lactação (ELL)',
      ca: 'Cálcio (Ca)',
      p: 'Fósforo (P)',
      monensin: 'Monensina (máx. tolerável)',
      urea: 'Ureia (máx. tolerável 1% CMS)',
    },
  };
  return map[locale][key] ?? key;
}

export const UI_TEXT = {
  es: {
    brandSub: 'NUTRICIÓN ANIMAL · SAAS',
    beef: 'Carne',
    dairy: 'Leche',
    nav: {
      resumen: 'Panel Principal',
      requerimientos: 'Requerimientos',
      dieta: 'Dieta y Alimentos',
      balance: 'Balance Nutricional',
      costos: 'Costos y Economía',
      alimentos: 'Base de Alimentos',
      escenarios: 'Situaciones y Comparador',
      docs: 'Hoja de Ruta y Fórmulas',
    },
    header: {
      saveAlt: 'Guardar alt.',
      importBtn: 'Importar',
      importExcelTitle: 'Importar Planilla Excel / CSV',
      importExcelDesc: 'Carga alimentos o dietas desde Excel/CSV',
      importJsonTitle: 'Restaurar Respaldo (.json)',
      importJsonDesc: 'Restaura un backup completo de NutriBovino',
      exportBtn: 'Exportar',
      exportPdfTitle: 'Descargar Reporte PDF',
      exportPdfDesc: 'Reporte técnico actual listo para imprimir',
      exportExcelTitle: 'Exportar a Excel (.xlsx)',
      exportExcelDesc: 'Formulación y costos actuales con fórmulas',
      exportJsonTitle: 'Guardar Respaldo (.json)',
      exportJsonDesc: 'Backup completo de datos, alimentos y dietas',
      regionalTitle: 'Configuración Regional',
      language: 'Idioma',
      currency: 'Moneda',
      exchangeRate: 'Tipo de cambio (por 1 USD)',
      units: 'Unidades',
      metric: 'Métrico (kg, g, Mcal/kg)',
      imperial: 'Imperial (lb, oz, Mcal/lb)',
      priceEntry: 'Carga de precios',
      localKg: 'Moneda local / kg',
      usdTon: 'USD / tonelada',
      autoDetected: 'Autodetectado',
    },
    sidebar: {
      liveWeight: 'Peso vivo',
      dailyCost: 'Costo diario',
      feeds: 'Alimentos',
      active: 'activos',
    },
    footer: {
      left: 'NutriBovino · Formulación de dietas bovinos de carne y leche',
      right: 'Metodología nutricional de precisión basada en estándares NRC',
    },
    dashboard: {
      title: 'Panel Principal',
      formulateBtn: 'Formular dieta',
      dmLabel: 'Materia Seca (CMS)',
      cpLabel: 'Proteína Bruta',
      meLabel: 'Energía Metab.',
      dailyCostLabel: 'Costo / Animal / Día',
      costPerMilk: 'Costo / Litro Leche',
      costPerBeef: 'Costo / kg Carne',
      coverageTitle: 'Cobertura Nutricional (% del requerimiento)',
      coverageSub: 'Objetivo óptimo: 97% – 112% (línea verde = 100%)',
      seeBalance: 'Ver balance completo →',
      costStructureTitle: 'Estructura de Costo Diario',
      costStructureSub: 'Por grupo de alimento',
      costsLink: 'Costos →',
      compositionTitle: 'Composición Física de la Dieta',
      forage: 'Forraje',
      concentrate: 'Concentrado + Min.',
      asFed: 'Consumo Tal Cual',
      caPRatio: 'Relación Ca:P',
      dietME: 'EM de la Dieta',
      dietCP: 'PB de la Dieta',
      scenariosTitle: 'Escenarios Técnicos de Referencia',
      seeAllScenarios: 'Ver todas →',
    },
    formulator: {
      title: 'Formulador de Dieta y Alimentos',
      subtitle: 'Paso 2 de la Hoja de Ruta · Ajuste los consumos tal cual o use el Optimizador de Mínimo Costo (LP).',
      fullDiet: 'Dieta Completa',
      balancedFeed: 'Alimento Balanceado',
      optimizeLP: 'Optimizar Ración (Mínimo Costo)',
      autoAdjust: 'Auto-Ajustar',
      addFeed: 'Agregar Alimento',
      clearDiet: 'Vaciar dieta',
      lockMinima: 'Priorizar mínimos pastoriles al auto-ajustar',
      maxIncLabel: 'Inclusión máx. (% MS)',
      solverOkTitle: 'Óptimo de Mínimo Costo encontrado',
      solverWarnTitle: 'Solución más cercana (algunos nutrientes no se cubren)',
      solverBefore: 'Costo anterior',
      solverAfter: 'Costo optimizado',
      solverSavings: 'Ahorro',
      solverClose: 'Cerrar',
    },
    costs: {
      title: 'Costos y Evaluación Económica',
      subtitle: 'Paso 3 de la Hoja de Ruta · Actualice precios y analice sensibilidad y punto de equilibrio.',
      sensitivityTitle: 'Análisis de Sensibilidad Económica y Punto de Equilibrio',
      sensitivitySub: 'Impacto de variaciones ±10% y ±20% en costo de ración y precio de venta sobre el margen neto.',
      salePriceBeef: 'Precio de venta',
      salePriceMilk: 'Precio de venta',
      breakEvenPrice: 'Precio de equilibrio',
      maxCostIncrease: 'Alza máx. de costo tolerada',
      currentMarginDay: 'Margen neto diario actual',
      currentMarginUnit: 'Margen por unidad producida',
      matrixTitle: 'Matriz de Margen Neto Diario / cabeza',
      costVarAxis: 'Costo ración',
      priceVarAxis: 'Precio venta',
      chartTitle: 'Ingreso vs Costo de Ración (según variación)',
      marginUnitMode: 'Por kg / L',
      marginDayMode: 'Por cab/día',
    },
  },
  en: {
    brandSub: 'ANIMAL NUTRITION · SAAS',
    beef: 'Beef',
    dairy: 'Dairy',
    nav: {
      resumen: 'Dashboard',
      requerimientos: 'Requirements',
      dieta: 'Diet & Feeds',
      balance: 'Nutrient Balance',
      costos: 'Costs & Economics',
      alimentos: 'Feed Library',
      escenarios: 'Scenarios & Compare',
      docs: 'Roadmap & Formulas',
    },
    header: {
      saveAlt: 'Save Alt.',
      importBtn: 'Import',
      importExcelTitle: 'Import Excel / CSV Sheet',
      importExcelDesc: 'Load feeds or diets from Excel/CSV',
      importJsonTitle: 'Restore Backup (.json)',
      importJsonDesc: 'Restore a full NutriBovino backup',
      exportBtn: 'Export',
      exportPdfTitle: 'Download PDF Report',
      exportPdfDesc: 'Current technical report ready to print',
      exportExcelTitle: 'Export to Excel (.xlsx)',
      exportExcelDesc: 'Current formulation and costs with formulas',
      exportJsonTitle: 'Save Backup (.json)',
      exportJsonDesc: 'Full backup of data, feeds, and diets',
      regionalTitle: 'Regional Settings',
      language: 'Language',
      currency: 'Currency',
      exchangeRate: 'Exchange rate (per 1 USD)',
      units: 'Units',
      metric: 'Metric (kg, g, Mcal/kg)',
      imperial: 'Imperial (lb, oz, Mcal/lb)',
      priceEntry: 'Price input mode',
      localKg: 'Local currency / kg',
      usdTon: 'USD / metric ton',
      autoDetected: 'Auto-detected',
    },
    sidebar: {
      liveWeight: 'Body weight',
      dailyCost: 'Daily cost',
      feeds: 'Feeds',
      active: 'active',
    },
    footer: {
      left: 'NutriBovino · Beef & dairy cattle diet formulation',
      right: 'Precision nutrition methodology based on NRC standards',
    },
    dashboard: {
      title: 'Dashboard',
      formulateBtn: 'Formulate diet',
      dmLabel: 'Dry Matter (DMI)',
      cpLabel: 'Crude Protein',
      meLabel: 'Metab. Energy',
      dailyCostLabel: 'Cost / Head / Day',
      costPerMilk: 'Cost / Liter Milk',
      costPerBeef: 'Cost / Mass Gain',
      coverageTitle: 'Nutrient Coverage (% of requirement)',
      coverageSub: 'Optimal target: 97% – 112% (green line = 100%)',
      seeBalance: 'Full balance →',
      costStructureTitle: 'Daily Cost Structure',
      costStructureSub: 'By feed group',
      costsLink: 'Costs →',
      compositionTitle: 'Diet Physical Composition',
      forage: 'Forage',
      concentrate: 'Concentrate + Min.',
      asFed: 'As-Fed Intake',
      caPRatio: 'Ca:P Ratio',
      dietME: 'Diet ME Density',
      dietCP: 'Diet CP Density',
      scenariosTitle: 'Technical Reference Scenarios',
      seeAllScenarios: 'View all →',
    },
    formulator: {
      title: 'Diet & Feed Formulator',
      subtitle: 'Step 2 · Adjust as-fed intakes or run the Least-Cost Ration Optimizer (LP Solver).',
      fullDiet: 'Full Diet',
      balancedFeed: 'Compound Feed',
      optimizeLP: 'Optimize Ration (Least Cost)',
      autoAdjust: 'Auto-Adjust',
      addFeed: 'Add Feed',
      clearDiet: 'Clear diet',
      lockMinima: 'Favor grazing minimums on auto-adjust',
      maxIncLabel: 'Max inclusion (% DM)',
      solverOkTitle: 'Least-cost optimum found',
      solverWarnTitle: 'Closest solution (some nutrients unmet)',
      solverBefore: 'Previous cost',
      solverAfter: 'Optimized cost',
      solverSavings: 'Savings',
      solverClose: 'Close',
    },
    costs: {
      title: 'Costs & Economic Evaluation',
      subtitle: 'Step 3 · Update input prices and analyze sensitivity & break-even point.',
      sensitivityTitle: 'Economic Sensitivity & Break-Even Analysis',
      sensitivitySub: 'Impact of ±10% and ±20% shifts in ration cost and selling price on net margin.',
      salePriceBeef: 'Selling price',
      salePriceMilk: 'Milk price',
      breakEvenPrice: 'Break-even price',
      maxCostIncrease: 'Max. cost increase tolerated',
      currentMarginDay: 'Current daily net margin',
      currentMarginUnit: 'Margin per unit produced',
      matrixTitle: 'Daily Net Margin Matrix / head',
      costVarAxis: 'Ration cost',
      priceVarAxis: 'Sale price',
      chartTitle: 'Revenue vs Ration Cost (by variation)',
      marginUnitMode: 'Per unit',
      marginDayMode: 'Per head/day',
    },
  },
  pt: {
    brandSub: 'NUTRIÇÃO ANIMAL · SAAS',
    beef: 'Corte',
    dairy: 'Leite',
    nav: {
      resumen: 'Painel Principal',
      requerimientos: 'Exigências',
      dieta: 'Dieta e Alimentos',
      balance: 'Balanço Nutricional',
      costos: 'Custos e Economia',
      alimentos: 'Base de Alimentos',
      escenarios: 'Cenários e Comparador',
      docs: 'Roteiro e Fórmulas',
    },
    header: {
      saveAlt: 'Salvar alt.',
      importBtn: 'Importar',
      importExcelTitle: 'Importar Planilha Excel / CSV',
      importExcelDesc: 'Carrega alimentos ou dietas de Excel/CSV',
      importJsonTitle: 'Restaurar Backup (.json)',
      importJsonDesc: 'Restaura um backup completo do NutriBovino',
      exportBtn: 'Exportar',
      exportPdfTitle: 'Baixar Relatório PDF',
      exportPdfDesc: 'Relatório técnico atual pronto para imprimir',
      exportExcelTitle: 'Exportar para Excel (.xlsx)',
      exportExcelDesc: 'Formulação e custos atuais com fórmulas',
      exportJsonTitle: 'Salvar Backup (.json)',
      exportJsonDesc: 'Backup completo de dados, alimentos e dietas',
      regionalTitle: 'Configurações Regionais',
      language: 'Idioma',
      currency: 'Moeda',
      exchangeRate: 'Câmbio (por 1 USD)',
      units: 'Unidades',
      metric: 'Métrico (kg, g, Mcal/kg)',
      imperial: 'Imperial (lb, oz, Mcal/lb)',
      priceEntry: 'Entrada de preços',
      localKg: 'Moeda local / kg',
      usdTon: 'USD / tonelada',
      autoDetected: 'Autodetectado',
    },
    sidebar: {
      liveWeight: 'Peso vivo',
      dailyCost: 'Custo diário',
      feeds: 'Alimentos',
      active: 'ativos',
    },
    footer: {
      left: 'NutriBovino · Formulação de dietas para bovinos de corte e leite',
      right: 'Metodologia nutricional de precisão baseada em padrões NRC',
    },
    dashboard: {
      title: 'Painel Principal',
      formulateBtn: 'Formular dieta',
      dmLabel: 'Matéria Seca (CMS)',
      cpLabel: 'Proteína Bruta',
      meLabel: 'Energia Metab.',
      dailyCostLabel: 'Custo / Animal / Dia',
      costPerMilk: 'Custo / Litro Leite',
      costPerBeef: 'Custo / Ganho',
      coverageTitle: 'Cobertura Nutricional (% da exigência)',
      coverageSub: 'Meta ideal: 97% – 112% (linha verde = 100%)',
      seeBalance: 'Ver balanço completo →',
      costStructureTitle: 'Estrutura de Custo Diário',
      costStructureSub: 'Por grupo de alimento',
      costsLink: 'Custos →',
      compositionTitle: 'Composição Física da Dieta',
      forage: 'Volumoso',
      concentrate: 'Concentrado + Min.',
      asFed: 'Consumo Matéria Natural',
      caPRatio: 'Relação Ca:P',
      dietME: 'EM da Dieta',
      dietCP: 'PB da Dieta',
      scenariosTitle: 'Cenários Técnicos de Referência',
      seeAllScenarios: 'Ver todas →',
    },
    formulator: {
      title: 'Formulador de Dieta e Alimentos',
      subtitle: 'Passo 2 · Ajuste os consumos naturais ou use o Otimizador de Custo Mínimo (LP).',
      fullDiet: 'Dieta Completa',
      balancedFeed: 'Ração Concentrada',
      optimizeLP: 'Otimizar Ração (Mínimo Custo)',
      autoAdjust: 'Auto-Ajustar',
      addFeed: 'Adicionar Alimento',
      clearDiet: 'Limpar dieta',
      lockMinima: 'Priorizar mínimos de pasto no auto-ajuste',
      maxIncLabel: 'Inclusão máx. (% MS)',
      solverOkTitle: 'Ótimo de Custo Mínimo encontrado',
      solverWarnTitle: 'Solução mais próxima (alguns nutrientes não atendidos)',
      solverBefore: 'Custo anterior',
      solverAfter: 'Custo otimizado',
      solverSavings: 'Economia',
      solverClose: 'Fechar',
    },
    costs: {
      title: 'Custos e Avaliação Econômica',
      subtitle: 'Passo 3 · Atualize preços e analise sensibilidade e ponto de equilíbrio.',
      sensitivityTitle: 'Análise de Sensibilidade Econômica e Ponto de Equilíbrio',
      sensitivitySub: 'Impacto de variações ±10% e ±20% no custo da ração e no preço de venda sobre a margem líquida.',
      salePriceBeef: 'Preço de venda',
      salePriceMilk: 'Preço do leite',
      breakEvenPrice: 'Preço de equilíbrio',
      maxCostIncrease: 'Alta máx. de custo tolerada',
      currentMarginDay: 'Margem líquida diária atual',
      currentMarginUnit: 'Margem por unidade produzida',
      matrixTitle: 'Matriz de Margem Líquida Diária / cabeça',
      costVarAxis: 'Custo ração',
      priceVarAxis: 'Preço venda',
      chartTitle: 'Receita vs Custo da Ração (por variação)',
      marginUnitMode: 'Por unidade',
      marginDayMode: 'Por cab/dia',
    },
  },
} as const;

export function getUiText(locale: Locale) {
  return UI_TEXT[locale] ?? UI_TEXT.es;
}

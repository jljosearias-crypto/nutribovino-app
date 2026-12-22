export type ProductionMode = 'carne' | 'leche';
export type FeedGroup = 'FF' | 'FC' | 'C' | 'SM';
export type DietFormMode = 'dieta' | 'balanceado';

export interface RequirementTable {
  id: string;
  tabla: string;
  biotipo?: string;
  mode?: 'lactancia' | 'recria';
  title: string;
}

export interface CarneRequirementRow {
  id: string;
  tableId: string;
  tabla: string;
  biotipo: string;
  tableTitle: string;
  categoria: string;
  pesoVivo: number;
  gdp: number;
  cms: number; // kg MS/cab/día
  pb: number;  // kg PB/cab/día
  em: number;  // Mcal EM/cab/día
  ca: number;  // g Ca/cab/día
  p: number;   // g P/cab/día
}

export interface LecheRequirementRow {
  id: string;
  tableId: string;
  tabla: string;
  mode: 'lactancia' | 'recria';
  tableTitle: string;
  categoria: string;
  pesoVivo: number;
  leche: number; // L/cab/día
  grasa: number; // % GB
  gdp: number;   // kg/cab/día (solo recría)
  cms: number;   // kg MS/cab/día
  pb: number;    // kg PB/cab/día
  enl: number;   // Mcal ENL/cab/día
  em: number;    // Mcal EM/cab/día
  ca: number;    // g Ca/cab/día
  p: number;     // g P/cab/día
}

export interface ActiveRequirement {
  mode: ProductionMode;
  subMode: 'engorde' | 'lactancia' | 'recria';
  sourceId?: string;
  tabla: string;
  biotipo?: string;
  categoria: string;
  pesoVivo: number;
  gdp: number;
  leche: number;
  grasa: number;
  cms: number; // kg MS/cab/día
  pb: number;  // kg PB/cab/día
  em: number;  // Mcal EM/cab/día
  enl: number; // Mcal ENL/cab/día (usado en leche/lactancia)
  ca: number;  // g Ca/cab/día
  p: number;   // g P/cab/día
  cabezas: number;
}

export interface FeedItem {
  id: string;
  group: FeedGroup;
  subgroup: string;
  species: string;
  name: string;
  ms: number;       // decimal 0-1 (ej. 0.88 = 88%)
  dms: number;      // decimal 0-1 (ej. 0.85 = 85%)
  pb: number;       // decimal 0-1+ (ej. 2.75 = 275% para urea)
  ca: number;       // decimal 0-1 (ej. 0.22 = 22%)
  p: number;        // decimal 0-1 (ej. 0.18 = 18%)
  monensin: number; // decimal 0-1 (ej. 0.20 = 20% = 200 g/kg)
  pbs: number | null;
  cnes: number | null;
  cnesPbs: number | null;
  starch: number | null;
  fdn: number | null;
  fat: number | null;
  nh3: number | null;
  ph: number | null;
  notes: string;
  source: string;
  isCustom?: boolean;
}

export type CostMethod = 'directo_ms' | 'directo_tc' | 'por_ha' | 'pastura_ha' | 'por_unidad';

export interface FeedCostConfig {
  method: CostMethod;
  // Directo ($/kg MS o $/kg tal cual)
  precioDirecto: number;
  // Por hectárea (verdeos, silaje, grano cosechado, campo natural)
  laboreo: number;
  semilla: number;
  fertilizante: number;
  agroquimicos: number;
  picadoCosecha: number;
  otros: number;
  rendimientoMsHa: number; // kg MS/ha/año
  aniosProduccion: number; // solo pasturas
  // Por unidad (rollos / silopack)
  costoUnidad: number;
  kgMsUnidad: number;
}

export interface DietEntry {
  uid: string;
  feedId: string;
  group: FeedGroup;
  subgroup: string;
  name: string;
  notes?: string;
  // Parámetros editables (en forma decimal igual que el Excel)
  ms: number;
  dms: number;
  pb: number;
  ca: number;
  p: number;
  monensin: number;
  isUrea?: boolean;
  isMonensin?: boolean;
  // Consumo ingresado por el usuario
  kgTalCual: number; // kg tal cual / cab / día
  // Límite opcional de inclusión (% sobre MS total de la dieta) para el Optimizador LP
  maxPctMs?: number;
  // Costo
  cost: FeedCostConfig;
}

export interface SolverIssue {
  nutrient: 'cms' | 'pb' | 'em' | 'enl' | 'ca' | 'p';
  label: string;
  unit: string;
  required: number;
  achieved: number;
  deficit: number;
}

export interface SolverResult {
  feasible: boolean;
  optimalEntries: DietEntry[];
  previousCostDay: number;
  optimizedCostDay: number;
  savingsDay: number;
  savingsPct: number;
  issues: SolverIssue[];
  iterations: number;
  message: string;
}

export interface DietEntryComputed extends DietEntry {
  kgMs: number;
  kgPb: number;
  mcalEm: number;
  mcalEnl: number;
  gCa: number;
  gP: number;
  gUrea: number;
  mgMonensin: number;
  emPerKgMs: number;
  enlPerKgMs: number;
  costoPorKgMs: number;
  costoPorKgTc: number;
  costoCabDia: number;
  costoPorMcalEm: number | null;
  costoPorKgPb: number | null;
  pctMsDieta: number;
  pctTcDieta: number;
  pctMsConcentrado: number;
}

export interface GroupTotals {
  kgTalCual: number;
  kgMs: number;
  kgPb: number;
  mcalEm: number;
  mcalEnl: number;
  gCa: number;
  gP: number;
  gUrea: number;
  mgMonensin: number;
  costoCabDia: number;
}

export type BalanceStatus = 'optimo' | 'alerta' | 'deficit' | 'exceso' | 'peligro';

export interface NutrientBalanceRow {
  key: 'cms' | 'pb' | 'em' | 'enl' | 'ca' | 'p' | 'monensin' | 'urea';
  label: string;
  unit: string;
  requerido: number;
  ofrecido: number;
  balance: number;
  pctCobertura: number;
  status: BalanceStatus;
  isMaxLimit?: boolean;
}

export interface ConcentrationMetric {
  key: 'pb' | 'em' | 'enl' | 'ca' | 'p';
  label: string;
  unit: string;
  requerida: number;
  ofrecida: number;
  diff: number;
}

export interface DietAnalysis {
  entries: DietEntryComputed[];
  byGroup: Record<FeedGroup, GroupTotals>;
  total: GroupTotals;
  maxMonensinMg: number;
  maxUreaG: number;
  balances: NutrientBalanceRow[];
  concentrations: ConcentrationMetric[];
  eficienciaConversion: number | null; // kg MS / kg carne
  costoPorKgCarne: number | null;
  costoPorLitroLeche: number | null;
  relacionCaP: number | null;
  pctForrajeMs: number;
  pctConcentradoMs: number;
  // Alimento balanceado (concentrados + minerales)
  totalConcentradosMs: number;
  totalConcentradosTc: number;
  costoBalanceadoPorKgMs: number;
  costoBalanceadoPorKgTc: number;
  // Verificación de consignas
  pctVerdeoOPasturaMs: number;
  pctCebadaGranoMs: number;
  pctReservaFibrosaMs: number;
  warnings: { level: 'error' | 'warn' | 'info' | 'ok'; title: string; detail: string }[];
}

export interface DietSnapshot {
  id: string;
  name: string;
  createdAt: string;
  mode: ProductionMode;
  formMode: DietFormMode;
  requirement: ActiveRequirement;
  entries: DietEntry[];
  notes?: string;
}

export interface ProblemScenario {
  id: string;
  code: string;
  section: 'invernada' | 'tambo' | 'balanceado';
  title: string;
  subtitle: string;
  system: 'pastoril' | 'corral' | 'balanceado';
  mode: ProductionMode;
  formMode: DietFormMode;
  description: string;
  constraints: {
    minPasturaVerdeoPct?: number;
    minCebadaPct?: number;
    minReservaFibrosaPct?: number;
  };
  requirement: ActiveRequirement;
  suggestedEntries: {
    searchMatch: { subgroup?: string; species?: string; nameIncludes: string; msApprox?: number };
    kgTalCual: number;
    cost: Partial<FeedCostConfig>;
  }[];
  altAvailableHint: string[];
}

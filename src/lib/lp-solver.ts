import { ActiveRequirement, DietEntry, SolverIssue, SolverResult } from './types';
import {
  analyzeDiet,
  calcCostoPorKgMs,
  detectIsMonensin,
  detectIsUrea,
  EM_TO_ENL_DIVISOR,
  KCAL_EM_PER_KG_DDM,
  MONENSIN_MG_PER_KG_PV,
  UREA_PCT_OF_CMS,
} from './calculations';

/**
 * Pure TypeScript Two-Phase Simplex Solver for Least-Cost Ration Formulation.
 *
 * Solves:
 *   minimize    sum_j (c_j * x_j)
 *   subject to  A * x <= b  (for <= rows)
 *               A * x >= b  (for >= rows, with optional elastic deficit slacks for diagnosis)
 *               x_j >= 0
 *
 * Strictly enforces:
 *   - Monensina <= 0.7 * PV (mg/cab/day)  [hard]
 *   - Urea      <= 10 * CMS req (g/cab/day) [hard]
 *   - Per-ingredient maxPctMs (% of diet DM) [hard]
 *
 * Uses elastic deficit slacks (Big-M penalty) ONLY on nutrient targets (CMS, PB, EM, ENL, Ca, P)
 * so that when the selected feeds cannot satisfy every requirement, it returns the mathematically
 * closest feasible mix AND reports exact shortfalls per nutrient.
 */

const EPS = 1e-8;

interface Constraint {
  name: string;
  coeffs: number[];
  op: '<=' | '>=';
  rhs: number;
  elastic?: boolean;
  penalty?: number;
}

function solveLP(numVars: number, objCoeffs: number[], constraints: Constraint[]): {
  status: 'optimal' | 'infeasible' | 'unbounded';
  x: number[];
  slacks: number[];
  iterations: number;
} {
  // Build standard form: A * v = b, v >= 0
  // Variables:
  //   0..numVars-1          : decision vars x_j (kg MS)
  //   then slack/surplus    : one per constraint
  //   then elastic deficit  : for >= constraints marked elastic (added with big penalty in objective)
  //   then artificial vars  : for >= constraints without elastic deficit (Phase I)
  const m = constraints.length;
  const colNames: { kind: 'x' | 'slack' | 'elastic' | 'art'; idx: number }[] = [];
  for (let j = 0; j < numVars; j++) colNames.push({ kind: 'x', idx: j });

  const c: number[] = [...objCoeffs];
  const rows: number[][] = constraints.map((con) => {
    const r = [...con.coeffs];
    return r;
  });
  const rhs: number[] = constraints.map((con) => con.rhs);

  // Normalize any negative RHS by multiplying row by -1 and flipping op
  const ops: ('<=' | '>=')[] = constraints.map((con) => con.op);
  const elastics: boolean[] = constraints.map((con) => !!con.elastic);
  const penalties: number[] = constraints.map((con) => con.penalty ?? 0);

  for (let i = 0; i < m; i++) {
    if (rhs[i] < 0) {
      rhs[i] = -rhs[i];
      for (let j = 0; j < numVars; j++) rows[i][j] = -rows[i][j];
      ops[i] = ops[i] === '<=' ? '>=' : '<=';
    }
  }

  const slackColIdx: number[] = new Array(m).fill(-1);
  const elasticColIdx: number[] = new Array(m).fill(-1);
  const basis: number[] = new Array(m).fill(-1);

  const addCol = (rowIdx: number, val: number, cost: number, meta: { kind: 'x' | 'slack' | 'elastic' | 'art'; idx: number }) => {
    const idx = c.length;
    c.push(cost);
    colNames.push(meta);
    for (let i = 0; i < m; i++) rows[i].push(i === rowIdx ? val : 0);
    return idx;
  };

  const artificialCols: number[] = [];

  for (let i = 0; i < m; i++) {
    if (ops[i] === '<=') {
      const sIdx = addCol(i, 1, 0, { kind: 'slack', idx: i });
      slackColIdx[i] = sIdx;
      basis[i] = sIdx;
    } else {
      // >= constraint: -surplus + (elastic OR artificial) = rhs
      const sIdx = addCol(i, -1, 0, { kind: 'slack', idx: i });
      slackColIdx[i] = sIdx;
      if (elastics[i]) {
        const eIdx = addCol(i, 1, penalties[i], { kind: 'elastic', idx: i });
        elasticColIdx[i] = eIdx;
        basis[i] = eIdx;
      } else {
        const aIdx = addCol(i, 1, 0, { kind: 'art', idx: i });
        artificialCols.push(aIdx);
        basis[i] = aIdx;
      }
    }
  }

  const totalCols = c.length;
  // Tableau of size (m + 1) x (totalCols + 1), last row is reduced cost row: z_j - c_j
  // We maximize -c^T v  <=>  minimize c^T v
  const runSimplex = (objective: number[], maxIter = 4000): { ok: boolean; iterations: number } => {
    const tab: number[][] = [];
    for (let i = 0; i < m; i++) {
      tab.push([...rows[i], rhs[i]]);
    }
    const objRow = new Array(totalCols + 1).fill(0);
    for (let j = 0; j < totalCols; j++) objRow[j] = objective[j];
    // Eliminate basic variables from objRow (objRow represents c_j - z_j; optimal when all >= 0)
    for (let i = 0; i < m; i++) {
      const b = basis[i];
      const coef = objRow[b];
      if (Math.abs(coef) > 1e-12) {
        for (let j = 0; j <= totalCols; j++) {
          objRow[j] -= coef * tab[i][j];
        }
      }
    }
    tab.push(objRow);

    let iter = 0;
    while (iter < maxIter) {
      iter++;
      // Choose entering column (most negative reduced cost, fallback to Bland's rule after 600 iters)
      let enterCol = -1;
      let mostNeg = -EPS;
      const useBland = iter > 600;
      for (let j = 0; j < totalCols; j++) {
        if (objective[j] >= 1e20) continue; // disabled artificial col
        const rc = tab[m][j];
        if (rc < -EPS) {
          if (useBland) {
            enterCol = j;
            break;
          }
          if (rc < mostNeg) {
            mostNeg = rc;
            enterCol = j;
          }
        }
      }
      if (enterCol === -1) {
        // Optimal! Write back tableau into rows/rhs for next phase
        for (let i = 0; i < m; i++) {
          for (let j = 0; j < totalCols; j++) rows[i][j] = tab[i][j];
          rhs[i] = tab[i][totalCols];
        }
        return { ok: true, iterations: iter };
      }

      // Leaving row via minimum ratio test (with Bland tie-break)
      let leaveRow = -1;
      let minRatio = Infinity;
      for (let i = 0; i < m; i++) {
        const a = tab[i][enterCol];
        if (a > EPS) {
          const ratio = Math.max(0, tab[i][totalCols]) / a;
          if (
            ratio < minRatio - 1e-10 ||
            (Math.abs(ratio - minRatio) <= 1e-10 && (leaveRow === -1 || basis[i] < basis[leaveRow]))
          ) {
            minRatio = ratio;
            leaveRow = i;
          }
        }
      }
      if (leaveRow === -1) {
        return { ok: false, iterations: iter }; // unbounded
      }

      // Pivot
      const piv = tab[leaveRow][enterCol];
      for (let j = 0; j <= totalCols; j++) tab[leaveRow][j] /= piv;
      for (let i = 0; i <= m; i++) {
        if (i === leaveRow) continue;
        const factor = tab[i][enterCol];
        if (Math.abs(factor) > 1e-14) {
          for (let j = 0; j <= totalCols; j++) {
            tab[i][j] -= factor * tab[leaveRow][j];
          }
        }
      }
      basis[leaveRow] = enterCol;
    }

    for (let i = 0; i < m; i++) {
      for (let j = 0; j < totalCols; j++) rows[i][j] = tab[i][j];
      rhs[i] = tab[i][totalCols];
    }
    return { ok: false, iterations: iter };
  };

  let totalIters = 0;

  // Phase I if there are hard artificial variables
  if (artificialCols.length > 0) {
    const p1Obj = new Array(totalCols).fill(0);
    for (const aIdx of artificialCols) p1Obj[aIdx] = 1;
    const p1 = runSimplex(p1Obj);
    totalIters += p1.iterations;

    let artSum = 0;
    for (let i = 0; i < m; i++) {
      if (artificialCols.includes(basis[i])) artSum += Math.max(0, rhs[i]);
    }
    if (artSum > 1e-5) {
      const x = new Array(numVars).fill(0);
      for (let i = 0; i < m; i++) {
        if (basis[i] < numVars) x[basis[i]] = Math.max(0, rhs[i]);
      }
      return { status: 'infeasible', x, slacks: new Array(m).fill(0), iterations: totalIters };
    }

    // Disable artificial variables for Phase II
    for (const aIdx of artificialCols) c[aIdx] = 1e25;
  }

  // Phase II: minimize actual objective (with Big-M elastic penalties)
  const p2 = runSimplex(c);
  totalIters += p2.iterations;

  const x = new Array(numVars).fill(0);
  const slacks = new Array(m).fill(0);
  for (let i = 0; i < m; i++) {
    const b = basis[i];
    const val = Math.max(0, rhs[i]);
    if (b < numVars) {
      x[b] = val;
    } else if (colNames[b]?.kind === 'elastic') {
      slacks[colNames[b].idx] = val;
    }
  }

  return {
    status: p2.ok ? 'optimal' : 'unbounded',
    x,
    slacks,
    iterations: totalIters,
  };
}

export function optimizeLeastCostDiet(
  requirement: ActiveRequirement,
  entries: DietEntry[]
): SolverResult {
  const prevAnalysis = analyzeDiet(requirement, entries);
  const previousCostDay = prevAnalysis.total.costoCabDia;

  if (entries.length === 0 || requirement.cms <= 0) {
    return {
      feasible: false,
      optimalEntries: entries,
      previousCostDay,
      optimizedCostDay: previousCostDay,
      savingsDay: 0,
      savingsPct: 0,
      issues: [],
      iterations: 0,
      message: 'Agregue al menos un alimento y seleccione una categoría de animal con requerimientos válidos.',
    };
  }

  const n = entries.length;
  const maxMonensinMg = requirement.pesoVivo * MONENSIN_MG_PER_KG_PV;
  const maxUreaG = requirement.cms * 1000 * UREA_PCT_OF_CMS;
  const isLecheLact = requirement.mode === 'leche' && requirement.subMode === 'lactancia';

  // Cost per kg MS for each feed (tiny positive tie-breaker prevents zero-cost degeneracy)
  const costs = entries.map((e, idx) => {
    const c = calcCostoPorKgMs(e.cost, e.ms);
    return Math.max(0, c) + (c <= 0 ? 1e-4 + idx * 1e-7 : idx * 1e-8);
  });

  // Big-M scaling relative to maximum feed cost so nutrient feasibility dominates cost strictly
  const maxCost = Math.max(1, ...costs);
  const M_NUTR = maxCost * 5000;
  const M_CMS_HIGH = maxCost * 6000;

  const constraints: Constraint[] = [];

  // 1) CMS lower bound (elastic): sum(x_i) >= 0.98 * CMS_req
  if (requirement.cms > 0) {
    constraints.push({
      name: 'cms_min',
      coeffs: new Array(n).fill(1 / requirement.cms),
      op: '>=',
      rhs: 0.98,
      elastic: true,
      penalty: M_NUTR,
    });
    // CMS upper bound (elastic excess): sum(x_i) <= 1.02 * CMS_req
    // Represented as -sum(x_i) >= -1.02  -> handle cleanly by introducing excess variable directly as >= on slack?
    // Even simpler: add constraint sum(x_i) <= 1.02 * CMS_req with elastic via flip trick:
    // Actually hard cap CMS <= 1.05 first; if we want exact tolerance 1.02, let's check both!
    constraints.push({
      name: 'cms_max',
      coeffs: new Array(n).fill(1 / requirement.cms),
      op: '<=',
      rhs: 1.02,
      elastic: false,
      penalty: M_CMS_HIGH,
    });
  }

  // 2) PB >= pbReq (normalized by pbReq)
  if (requirement.pb > 0) {
    constraints.push({
      name: 'pb',
      coeffs: entries.map((e) => Math.max(0, e.pb) / requirement.pb),
      op: '>=',
      rhs: 1.0,
      elastic: true,
      penalty: M_NUTR * 1.1,
    });
  }

  // 3) EM >= emReq (normalized by emReq)
  if (requirement.em > 0) {
    constraints.push({
      name: 'em',
      coeffs: entries.map((e) => (e.group === 'SM' ? 0 : Math.max(0, e.dms) * KCAL_EM_PER_KG_DDM) / requirement.em),
      op: '>=',
      rhs: 1.0,
      elastic: true,
      penalty: M_NUTR * 1.2,
    });
  }

  // 4) ENL >= enlReq (only dairy lactation, normalized)
  if (isLecheLact && requirement.enl > 0) {
    constraints.push({
      name: 'enl',
      coeffs: entries.map(
        (e) =>
          (e.group === 'SM' ? 0 : (Math.max(0, e.dms) * KCAL_EM_PER_KG_DDM) / EM_TO_ENL_DIVISOR) /
          requirement.enl
      ),
      op: '>=',
      rhs: 1.0,
      elastic: true,
      penalty: M_NUTR * 1.15,
    });
  }

  // 5) Calcio >= caReq (normalized)
  if (requirement.ca > 0) {
    constraints.push({
      name: 'ca',
      coeffs: entries.map((e) => (Math.max(0, e.ca) * 1000) / requirement.ca),
      op: '>=',
      rhs: 1.0,
      elastic: true,
      penalty: M_NUTR * 0.9,
    });
  }

  // 6) Fósforo >= pReq (normalized)
  if (requirement.p > 0) {
    constraints.push({
      name: 'p',
      coeffs: entries.map((e) => (Math.max(0, e.p) * 1000) / requirement.p),
      op: '>=',
      rhs: 1.0,
      elastic: true,
      penalty: M_NUTR * 0.9,
    });
  }

  // 7) STRICT HARD CAP: Monensina <= maxMonensinMg
  const hasMonensin = entries.some((e) => e.isMonensin ?? detectIsMonensin(e.name, e.monensin));
  if (hasMonensin) {
    const scale = Math.max(1, maxMonensinMg);
    constraints.push({
      name: 'monensin_max',
      coeffs: entries.map((e) => {
        const isMon = e.isMonensin ?? detectIsMonensin(e.name, e.monensin);
        return isMon ? (Math.max(0, e.monensin) * 1_000_000) / scale : 0;
      }),
      op: '<=',
      rhs: maxMonensinMg > 0 ? 1.0 : 0,
    });
  }

  // 8) STRICT HARD CAP: Urea <= maxUreaG (1% of CMS req)
  const hasUrea = entries.some((e) => e.isUrea ?? detectIsUrea(e.name));
  if (hasUrea) {
    const scale = Math.max(1, maxUreaG);
    constraints.push({
      name: 'urea_max',
      coeffs: entries.map((e) => {
        const isU = e.isUrea ?? detectIsUrea(e.name);
        return isU ? 1000 / scale : 0;
      }),
      op: '<=',
      rhs: maxUreaG > 0 ? 1.0 : 0,
    });
  }

  // 9) STRICT HARD CAP: Per-ingredient maximum inclusion (% of diet DM)
  entries.forEach((e, idx) => {
    if (e.maxPctMs !== undefined && e.maxPctMs >= 0 && e.maxPctMs < 100) {
      const f = e.maxPctMs / 100;
      // x_idx <= f * sum(x_j)  <=>  x_idx - f * sum(x_j) <= 0
      const coeffs = new Array(n).fill(-f);
      coeffs[idx] = 1 - f;
      constraints.push({
        name: `max_inc_${idx}`,
        coeffs,
        op: '<=',
        rhs: 0,
      });
    }
  });

  const sol = solveLP(n, costs, constraints);

  const optimizedEntries: DietEntry[] = entries.map((e, i) => {
    const msKg = Math.max(0, sol.x[i] || 0);
    const tcRaw = e.ms > 0 ? msKg / e.ms : 0;
    const dec = e.group === 'SM' ? 1000 : 100;
    const kgTalCual = Math.round(tcRaw * dec) / dec;
    return { ...e, kgTalCual };
  });

  const afterAnalysis = analyzeDiet(requirement, optimizedEntries);

  // Check real achieved vs required nutrients (with small rounding tolerance of 1.5%)
  const issues: SolverIssue[] = [];
  const check = (
    key: SolverIssue['nutrient'],
    label: string,
    unit: string,
    required: number,
    achieved: number,
    minRatio = 0.985
  ) => {
    if (required > 0 && achieved < required * minRatio) {
      issues.push({
        nutrient: key,
        label,
        unit,
        required,
        achieved,
        deficit: required - achieved,
      });
    }
  };

  check('cms', 'Materia Seca (CMS)', 'kg MS/d', requirement.cms, afterAnalysis.total.kgMs, 0.965);
  check('pb', 'Proteína Bruta (PB)', 'kg PB/d', requirement.pb, afterAnalysis.total.kgPb, 0.985);
  check('em', 'Energía Metabolizable (EM)', 'Mcal/d', requirement.em, afterAnalysis.total.mcalEm, 0.985);
  if (isLecheLact) {
    check('enl', 'Energía Neta Lactancia (ENL)', 'Mcal/d', requirement.enl, afterAnalysis.total.mcalEnl, 0.985);
  }
  check('ca', 'Calcio (Ca)', 'g/d', requirement.ca, afterAnalysis.total.gCa, 0.98);
  check('p', 'Fósforo (P)', 'g/d', requirement.p, afterAnalysis.total.gP, 0.98);

  const optimizedCostDay = afterAnalysis.total.costoCabDia;
  const savingsDay = previousCostDay - optimizedCostDay;
  const savingsPct = previousCostDay > 0 ? (savingsDay / previousCostDay) * 100 : 0;

  const feasible = sol.status === 'optimal' && issues.length === 0;
  const message = feasible
    ? 'Se encontró la combinación matemática de mínimo costo cumpliendo todos los nutrientes y límites máximos.'
    : issues.length > 0
      ? `Los ingredientes activos (o sus topes de inclusión) no alcanzan para cubrir: ${issues.map((i) => i.label).join(', ')}. Se aplicó la aproximación más cercana respetando los límites de seguridad.`
      : 'No se encontró una solución estrictamente factible con las restricciones actuales.';

  return {
    feasible,
    optimalEntries: optimizedEntries,
    previousCostDay,
    optimizedCostDay,
    savingsDay,
    savingsPct,
    issues,
    iterations: sol.iterations,
    message,
  };
}

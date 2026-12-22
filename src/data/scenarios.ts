import { DietEntry, FeedItem, ProblemScenario } from '@/lib/types';
import { createDefaultCostConfig, detectIsMonensin, detectIsUrea } from '@/lib/calculations';

export const PROBLEM_SCENARIOS: ProblemScenario[] = [
  {
    id: 'manual-corral-1',
    code: 'Manual · Alt. I',
    section: 'invernada',
    title: 'Novillos 400 kg · Silaje + Maíz + Girasol',
    subtitle: 'Ejemplo oficial del Manual de Procedimientos (Engorde a corral)',
    system: 'corral',
    mode: 'carne',
    formMode: 'dieta',
    description:
      'Alternativa I de referencia para novillos británicos de 400 kg PV buscando 1,0 kg/cab/día de GDP con silaje de planta entera de maíz, grano de maíz, harina de girasol y fosfato dicálcico.',
    constraints: { minReservaFibrosaPct: 10 },
    requirement: {
      mode: 'carne',
      subMode: 'engorde',
      sourceId: 'rc-90',
      tabla: 'Tabla I',
      biotipo: 'Chico/Mediano',
      categoria: 'NOVILLO',
      pesoVivo: 400,
      gdp: 1.0,
      leche: 0,
      grasa: 0,
      cms: 10.8,
      pb: 1.35,
      em: 30.6,
      enl: 0,
      ca: 21,
      p: 20,
      cabezas: 100,
    },
    suggestedEntries: [
      {
        searchMatch: { subgroup: 'Silajes de Planta Entera', species: 'Maíz', nameIncludes: 'SO BONAERENSE', msApprox: 0.358 },
        kgTalCual: 12.0,
        cost: { method: 'por_ha', laboreo: 180, semilla: 120, fertilizante: 90, agroquimicos: 80, picadoCosecha: 570, otros: 0, rendimientoMsHa: 10000 },
      },
      {
        searchMatch: { subgroup: 'Granos de Cereales Secos', species: 'Maíz', nameIncludes: 'GRANO DE MAÍZ', msApprox: 0.88 },
        kgTalCual: 5.0,
        cost: { method: 'directo_ms', precioDirecto: 0.15 },
      },
      {
        searchMatch: { subgroup: 'Suplementos Proteicos', nameIncludes: 'GIRASOL', msApprox: 0.905 },
        kgTalCual: 2.5,
        cost: { method: 'directo_ms', precioDirecto: 0.30 },
      },
      {
        searchMatch: { subgroup: 'Suplementos Minerales', nameIncludes: 'FOSFATO DI CALCICO' },
        kgTalCual: 0.1,
        cost: { method: 'directo_ms', precioDirecto: 0.80 },
      },
    ],
    altAvailableHint: ['Silaje de maíz', 'Rollo de pastura', 'Grano de maíz', 'Harina de girasol', 'Raicilla de cebada', 'Fosfato dicálcico'],
  },
  {
    id: 'sp-inv-1',
    code: 'Invernada I',
    section: 'invernada',
    title: 'Terneros 200 kg · Engorde Pastoril',
    subtitle: 'GDP objetivo: 0,80 kg/cab/día · Verdeo + Pastura + Granos',
    system: 'pastoril',
    mode: 'carne',
    formMode: 'dieta',
    description:
      'Formular la dieta más económica para terneros de 200 kg PV (GDP 0,80 kg/d) cumpliendo ≥30% MS en verdeo/pastura, ≥10% MS grano de cebada (rechazo de maltería) y ≥10% MS reserva fibrosa.',
    constraints: { minPasturaVerdeoPct: 30, minCebadaPct: 10, minReservaFibrosaPct: 10 },
    requirement: {
      mode: 'carne',
      subMode: 'engorde',
      tabla: 'Tabla I (interp.)',
      biotipo: 'Chico/Mediano',
      categoria: 'TERNERO',
      pesoVivo: 200,
      gdp: 0.8,
      leche: 0,
      grasa: 0,
      cms: 6.1,
      pb: 0.925,
      em: 15.85,
      enl: 0,
      ca: 20.5,
      p: 17,
      cabezas: 120,
    },
    suggestedEntries: [
      {
        searchMatch: { subgroup: 'Verdeos de Invierno', species: 'Avena', nameIncludes: 'SO BONAERENSE', msApprox: 0.22 },
        kgTalCual: 12.0,
        cost: { method: 'por_ha', laboreo: 120, semilla: 80, fertilizante: 50, rendimientoMsHa: 3000 },
      },
      {
        searchMatch: { subgroup: 'Silajes de Planta Entera', species: 'Maíz', nameIncludes: 'SO BONAERENSE', msApprox: 0.358 },
        kgTalCual: 4.5,
        cost: { method: 'por_ha', laboreo: 180, semilla: 120, fertilizante: 90, agroquimicos: 80, picadoCosecha: 570, rendimientoMsHa: 10000 },
      },
      {
        searchMatch: { subgroup: 'Granos de Cereales Secos', species: 'Cebada', nameIncludes: 'CEBADA', msApprox: 0.88 },
        kgTalCual: 1.2,
        cost: { method: 'directo_ms', precioDirecto: 0.14 },
      },
      {
        searchMatch: { subgroup: 'Granos de Cereales Secos', species: 'Maíz', nameIncludes: 'GRANO DE MA', msApprox: 0.88 },
        kgTalCual: 0.8,
        cost: { method: 'directo_ms', precioDirecto: 0.15 },
      },
      {
        searchMatch: { subgroup: 'Suplementos Minerales', nameIncludes: 'FOSFATO DI CALCICO' },
        kgTalCual: 0.05,
        cost: { method: 'directo_ms', precioDirecto: 0.80 },
      },
    ],
    altAvailableHint: ['Verdeo de avena (otoño)', 'Pastura mixta (otoño)', 'Grano de maíz', 'Grano de cebada', 'Grano de sorgo', 'Rollos de pastura mixta', 'Silaje de maíz', 'Fosfato dicálcico'],
  },
  {
    id: 'sp-inv-2',
    code: 'Invernada II',
    section: 'invernada',
    title: 'Novillitos 300 kg · Engorde Pastoril',
    subtitle: 'GDP objetivo: 0,70 kg/cab/día · Pastura Primavera',
    system: 'pastoril',
    mode: 'carne',
    formMode: 'dieta',
    description:
      'Dieta pastoril de primavera con pastura mixta de excelente calidad, granos y reservas fibrosas para novillitos de 300 kg PV ganando 0,70 kg/cab/día.',
    constraints: { minPasturaVerdeoPct: 30, minCebadaPct: 10, minReservaFibrosaPct: 10 },
    requirement: {
      mode: 'carne',
      subMode: 'engorde',
      tabla: 'Tabla I (interp.)',
      biotipo: 'Chico/Mediano',
      categoria: 'NOVILLITO',
      pesoVivo: 300,
      gdp: 0.7,
      leche: 0,
      grasa: 0,
      cms: 8.2,
      pb: 1.04,
      em: 20.6,
      enl: 0,
      ca: 19,
      p: 17,
      cabezas: 100,
    },
    suggestedEntries: [
      {
        searchMatch: { subgroup: 'Pasturas', species: 'Pasturas Mixtas', nameIncludes: 'PASTURA', msApprox: 0.27 },
        kgTalCual: 18.0,
        cost: { method: 'pastura_ha', laboreo: 120, semilla: 150, fertilizante: 80, agroquimicos: 30, rendimientoMsHa: 8000, aniosProduccion: 5 },
      },
      {
        searchMatch: { subgroup: 'Granos de Cereales Secos', species: 'Cebada', nameIncludes: 'CEBADA', msApprox: 0.88 },
        kgTalCual: 1.5,
        cost: { method: 'directo_ms', precioDirecto: 0.14 },
      },
      {
        searchMatch: { subgroup: 'Henos (Rollos)', species: 'Pasturas Mixtas', nameIncludes: 'PASTURA', msApprox: 0.88 },
        kgTalCual: 2.2,
        cost: { method: 'por_unidad', costoUnidad: 100, kgMsUnidad: 500 },
      },
      {
        searchMatch: { subgroup: 'Suplementos Minerales', nameIncludes: 'FOSFATO DI CALCICO' },
        kgTalCual: 0.04,
        cost: { method: 'directo_ms', precioDirecto: 0.80 },
      },
    ],
    altAvailableHint: ['Pastura mixta (primavera)', 'Grano de maíz', 'Grano de cebada', 'Grano de sorgo', 'Rollos de pastura mixta', 'Silaje de maíz', 'Fosfato dicálcico'],
  },
  {
    id: 'sp-inv-3',
    code: 'Invernada III',
    section: 'invernada',
    title: 'Novillos 400 kg · Engorde a Corral',
    subtitle: 'GDP objetivo: 1,00 kg/cab/día · Con cebada obligatoria',
    system: 'corral',
    mode: 'carne',
    formMode: 'dieta',
    description:
      'Terminación a corral para novillos de 400 kg PV ganando 1,00 kg/d, incluyendo ≥10% MS grano de cebada y ≥10% MS reserva fibrosa.',
    constraints: { minCebadaPct: 10, minReservaFibrosaPct: 10 },
    requirement: {
      mode: 'carne',
      subMode: 'engorde',
      sourceId: 'rc-90',
      tabla: 'Tabla I',
      biotipo: 'Chico/Mediano',
      categoria: 'NOVILLO',
      pesoVivo: 400,
      gdp: 1.0,
      leche: 0,
      grasa: 0,
      cms: 10.8,
      pb: 1.35,
      em: 30.6,
      enl: 0,
      ca: 21,
      p: 20,
      cabezas: 150,
    },
    suggestedEntries: [
      {
        searchMatch: { subgroup: 'Silajes de Planta Entera', species: 'Maíz', nameIncludes: 'SO BONAERENSE', msApprox: 0.358 },
        kgTalCual: 10.0,
        cost: { method: 'por_ha', laboreo: 180, semilla: 120, fertilizante: 90, agroquimicos: 80, picadoCosecha: 570, rendimientoMsHa: 10000 },
      },
      {
        searchMatch: { subgroup: 'Granos de Cereales Secos', species: 'Maíz', nameIncludes: 'GRANO DE MAÍZ', msApprox: 0.88 },
        kgTalCual: 4.5,
        cost: { method: 'directo_ms', precioDirecto: 0.15 },
      },
      {
        searchMatch: { subgroup: 'Granos de Cereales Secos', species: 'Cebada', nameIncludes: 'CEBADA', msApprox: 0.88 },
        kgTalCual: 2.0,
        cost: { method: 'directo_ms', precioDirecto: 0.14 },
      },
      {
        searchMatch: { subgroup: 'Suplementos Proteicos', nameIncludes: 'GIRASOL', msApprox: 0.905 },
        kgTalCual: 1.6,
        cost: { method: 'directo_ms', precioDirecto: 0.30 },
      },
      {
        searchMatch: { subgroup: 'Suplementos Minerales', nameIncludes: 'FOSFATO DI CALCICO' },
        kgTalCual: 0.08,
        cost: { method: 'directo_ms', precioDirecto: 0.80 },
      },
    ],
    altAvailableHint: ['Grano de maíz', 'Grano de cebada', 'Grano de sorgo', 'Harina de girasol', 'Raicilla de cebada', 'Rollos de pastura', 'Silaje de maíz', 'Fosfato dicálcico'],
  },
  {
    id: 'sp-inv-4',
    code: 'Invernada IV',
    section: 'invernada',
    title: 'Terneros 200 kg · Engorde a Corral',
    subtitle: 'GDP objetivo: 1,00 kg/cab/día · Alta concentración',
    system: 'corral',
    mode: 'carne',
    formMode: 'dieta',
    description:
      'Recría/engorde intensivo a corral para terneros de 200 kg PV buscando alta ganancia diaria (1,00 kg/d) con ≥10% MS cebada y ≥10% MS reserva fibrosa.',
    constraints: { minCebadaPct: 10, minReservaFibrosaPct: 10 },
    requirement: {
      mode: 'carne',
      subMode: 'engorde',
      sourceId: 'rc-36',
      tabla: 'Tabla I',
      biotipo: 'Chico/Mediano',
      categoria: 'TERNERO',
      pesoVivo: 200,
      gdp: 1.0,
      leche: 0,
      grasa: 0,
      cms: 6.1,
      pb: 0.94,
      em: 16.8,
      enl: 0,
      ca: 25,
      p: 19,
      cabezas: 200,
    },
    suggestedEntries: [
      {
        searchMatch: { subgroup: 'Silajes de Planta Entera', species: 'Maíz', nameIncludes: 'SO BONAERENSE', msApprox: 0.358 },
        kgTalCual: 4.5,
        cost: { method: 'por_ha', laboreo: 180, semilla: 120, fertilizante: 90, agroquimicos: 80, picadoCosecha: 570, rendimientoMsHa: 10000 },
      },
      {
        searchMatch: { subgroup: 'Granos de Cereales Secos', species: 'Maíz', nameIncludes: 'GRANO DE MAÍZ', msApprox: 0.88 },
        kgTalCual: 2.2,
        cost: { method: 'directo_ms', precioDirecto: 0.15 },
      },
      {
        searchMatch: { subgroup: 'Granos de Cereales Secos', species: 'Cebada', nameIncludes: 'CEBADA', msApprox: 0.88 },
        kgTalCual: 1.2,
        cost: { method: 'directo_ms', precioDirecto: 0.14 },
      },
      {
        searchMatch: { subgroup: 'Suplementos Proteicos', nameIncludes: 'GIRASOL', msApprox: 0.905 },
        kgTalCual: 1.6,
        cost: { method: 'directo_ms', precioDirecto: 0.30 },
      },
      {
        searchMatch: { subgroup: 'Suplementos Minerales', nameIncludes: 'FOSFATO DI CALCICO' },
        kgTalCual: 0.10,
        cost: { method: 'directo_ms', precioDirecto: 0.80 },
      },
    ],
    altAvailableHint: ['Grano de maíz', 'Grano de cebada', 'Grano de sorgo', 'Harina de girasol', 'Raicilla de cebada', 'Rollos de pastura', 'Silaje de maíz', 'Fosfato dicálcico'],
  },
  {
    id: 'sp-tam-1',
    code: 'Tambo I',
    section: 'tambo',
    title: 'Vaca en Ordeño 600 kg · 25 L/día',
    subtitle: 'Pastoril · 3,5% Grasa Butirosa · Verdeo + Pastura',
    system: 'pastoril',
    mode: 'leche',
    formMode: 'dieta',
    description:
      'Planteo lechero pastoril de otoño para vacas Holando Argentino de 600 kg PV produciendo 25 L/VO/día (3,5% GB), cumpliendo ≥30% MS en forraje fresco, ≥10% MS cebada y ≥10% MS reserva fibrosa.',
    constraints: { minPasturaVerdeoPct: 30, minCebadaPct: 10, minReservaFibrosaPct: 10 },
    requirement: {
      mode: 'leche',
      subMode: 'lactancia',
      sourceId: 'rl-74',
      tabla: 'Tabla I',
      categoria: 'VACA',
      pesoVivo: 600,
      gdp: 0,
      leche: 25,
      grasa: 3.5,
      cms: 17.8,
      pb: 2.65,
      enl: 27.5,
      em: 46.75,
      ca: 119,
      p: 69,
      cabezas: 80,
    },
    suggestedEntries: [
      {
        searchMatch: { subgroup: 'Verdeos de Invierno', species: 'Avena', nameIncludes: 'SO BONAERENSE', msApprox: 0.22 },
        kgTalCual: 32.0,
        cost: { method: 'por_ha', laboreo: 120, semilla: 80, fertilizante: 50, rendimientoMsHa: 3000 },
      },
      {
        searchMatch: { subgroup: 'Silajes de Planta Entera', species: 'Maíz', nameIncludes: 'SO BONAERENSE', msApprox: 0.358 },
        kgTalCual: 14.0,
        cost: { method: 'por_ha', laboreo: 180, semilla: 120, fertilizante: 90, agroquimicos: 80, picadoCosecha: 570, rendimientoMsHa: 10000 },
      },
      {
        searchMatch: { subgroup: 'Granos de Cereales Secos', species: 'Maíz', nameIncludes: 'GRANO DE MAÍZ', msApprox: 0.88 },
        kgTalCual: 3.5,
        cost: { method: 'directo_ms', precioDirecto: 0.15 },
      },
      {
        searchMatch: { subgroup: 'Granos de Cereales Secos', species: 'Cebada', nameIncludes: 'CEBADA', msApprox: 0.88 },
        kgTalCual: 2.5,
        cost: { method: 'directo_ms', precioDirecto: 0.14 },
      },
      {
        searchMatch: { subgroup: 'Suplementos Minerales', nameIncludes: 'FOSFATO DI CALCICO' },
        kgTalCual: 0.32,
        cost: { method: 'directo_ms', precioDirecto: 0.80 },
      },
      {
        searchMatch: { subgroup: 'Suplementos Minerales', nameIncludes: 'CONCHILLA' },
        kgTalCual: 0.08,
        cost: { method: 'directo_ms', precioDirecto: 0.15 },
      },
    ],
    altAvailableHint: ['Verdeo de avena (otoño)', 'Pastura mixta (otoño)', 'Grano de maíz', 'Grano de cebada', 'Grano de sorgo', 'Rollos de pastura', 'Silaje de maíz', 'Fosfato dicálcico'],
  },
  {
    id: 'sp-tam-2',
    code: 'Tambo II',
    section: 'tambo',
    title: 'Vaca en Ordeño 600 kg · 35 L/día',
    subtitle: 'Pastoril Alta Producción · 3,5% GB · Pastura Primavera',
    system: 'pastoril',
    mode: 'leche',
    formMode: 'dieta',
    description:
      'Planteo lechero de alta producción (35 L/VO/día, 3,5% GB) con pastura mixta de primavera de excelente calidad, granos, silaje y minerales.',
    constraints: { minPasturaVerdeoPct: 30, minCebadaPct: 10, minReservaFibrosaPct: 10 },
    requirement: {
      mode: 'leche',
      subMode: 'lactancia',
      sourceId: 'rl-86',
      tabla: 'Tabla I',
      categoria: 'VACA',
      pesoVivo: 600,
      gdp: 0,
      leche: 35,
      grasa: 3.5,
      cms: 19.5,
      pb: 3.23,
      enl: 31.1,
      em: 51.65,
      ca: 168,
      p: 90,
      cabezas: 80,
    },
    suggestedEntries: [
      {
        searchMatch: { subgroup: 'Pasturas', species: 'Pasturas Mixtas', nameIncludes: 'PASTURA', msApprox: 0.27 },
        kgTalCual: 30.0,
        cost: { method: 'pastura_ha', laboreo: 120, semilla: 150, fertilizante: 80, agroquimicos: 30, rendimientoMsHa: 8000, aniosProduccion: 5 },
      },
      {
        searchMatch: { subgroup: 'Silajes de Planta Entera', species: 'Maíz', nameIncludes: 'SO BONAERENSE', msApprox: 0.358 },
        kgTalCual: 14.0,
        cost: { method: 'por_ha', laboreo: 180, semilla: 120, fertilizante: 90, agroquimicos: 80, picadoCosecha: 570, rendimientoMsHa: 10000 },
      },
      {
        searchMatch: { subgroup: 'Granos de Cereales Secos', species: 'Maíz', nameIncludes: 'GRANO DE MAÍZ', msApprox: 0.88 },
        kgTalCual: 3.5,
        cost: { method: 'directo_ms', precioDirecto: 0.15 },
      },
      {
        searchMatch: { subgroup: 'Granos de Cereales Secos', species: 'Cebada', nameIncludes: 'CEBADA', msApprox: 0.88 },
        kgTalCual: 3.0,
        cost: { method: 'directo_ms', precioDirecto: 0.14 },
      },
      {
        searchMatch: { subgroup: 'Suplementos Proteicos', nameIncludes: 'GIRASOL', msApprox: 0.905 },
        kgTalCual: 1.5,
        cost: { method: 'directo_ms', precioDirecto: 0.30 },
      },
      {
        searchMatch: { subgroup: 'Suplementos Minerales', nameIncludes: 'FOSFATO DI CALCICO' },
        kgTalCual: 0.42,
        cost: { method: 'directo_ms', precioDirecto: 0.80 },
      },
      {
        searchMatch: { subgroup: 'Suplementos Minerales', nameIncludes: 'CONCHILLA' },
        kgTalCual: 0.14,
        cost: { method: 'directo_ms', precioDirecto: 0.15 },
      },
    ],
    altAvailableHint: ['Pastura mixta (primavera)', 'Grano de maíz', 'Grano de cebada', 'Grano de sorgo', 'Rollos de pastura', 'Silaje de maíz', 'Fosfato dicálcico'],
  },
  {
    id: 'sp-ab-1',
    code: 'Balanceado I',
    section: 'balanceado',
    title: 'Balanceado Destete Precoz (75 kg)',
    subtitle: 'GDP 0,90 kg/cab/día · Solo concentrados y minerales',
    system: 'balanceado',
    mode: 'carne',
    formMode: 'balanceado',
    description:
      'Elaborar un alimento balanceado para terneros de destete precoz (75 kg PV, GDP 0,90 kg/d) usando únicamente granos, suplementos proteicos y minerales. Verificar que la concentración ofrecida iguale o supere ligeramente la requerida.',
    constraints: {},
    requirement: {
      mode: 'carne',
      subMode: 'engorde',
      tabla: 'Tabla I (ref.)',
      biotipo: 'Chico/Mediano',
      categoria: 'TERNERO DESTETE PRECOZ',
      pesoVivo: 75,
      gdp: 0.9,
      leche: 0,
      grasa: 0,
      cms: 2.3,
      pb: 0.42,
      em: 6.4,
      enl: 0,
      ca: 18,
      p: 11,
      cabezas: 100,
    },
    suggestedEntries: [
      {
        searchMatch: { subgroup: 'Granos de Cereales Secos', species: 'Maíz', nameIncludes: 'GRANO DE MAÍZ', msApprox: 0.88 },
        kgTalCual: 1.0,
        cost: { method: 'directo_ms', precioDirecto: 0.15 },
      },
      {
        searchMatch: { subgroup: 'Granos de Cereales Secos', species: 'Cebada', nameIncludes: 'CEBADA', msApprox: 0.88 },
        kgTalCual: 0.6,
        cost: { method: 'directo_ms', precioDirecto: 0.14 },
      },
      {
        searchMatch: { subgroup: 'Suplementos Proteicos', nameIncludes: 'GIRASOL', msApprox: 0.905 },
        kgTalCual: 0.85,
        cost: { method: 'directo_ms', precioDirecto: 0.30 },
      },
      {
        searchMatch: { subgroup: 'Suplementos Minerales', nameIncludes: 'FOSFATO DI CALCICO' },
        kgTalCual: 0.06,
        cost: { method: 'directo_ms', precioDirecto: 0.80 },
      },
      {
        searchMatch: { subgroup: 'Suplementos Minerales', nameIncludes: 'CONCHILLA' },
        kgTalCual: 0.02,
        cost: { method: 'directo_ms', precioDirecto: 0.15 },
      },
    ],
    altAvailableHint: ['Grano de maíz', 'Grano de cebada', 'Grano de sorgo', 'Harina de girasol', 'Raicilla de cebada', 'Fosfato dicálcico'],
  },
  {
    id: 'sp-ab-2',
    code: 'Balanceado II',
    section: 'balanceado',
    title: 'Balanceado Vaca en Ordeño (35 L)',
    subtitle: 'Concentración objetivo para 600 kg PV · 3,5% GB',
    system: 'balanceado',
    mode: 'leche',
    formMode: 'balanceado',
    description:
      'Formular un alimento balanceado completo para vacas en ordeño de 600 kg PV y 35 L/día (3,5% GB), obteniendo la proporción exacta (%) de cada ingrediente y el costo por kg y tonelada.',
    constraints: {},
    requirement: {
      mode: 'leche',
      subMode: 'lactancia',
      sourceId: 'rl-86',
      tabla: 'Tabla I',
      categoria: 'VACA',
      pesoVivo: 600,
      gdp: 0,
      leche: 35,
      grasa: 3.5,
      cms: 19.5,
      pb: 3.23,
      enl: 31.1,
      em: 51.65,
      ca: 168,
      p: 90,
      cabezas: 80,
    },
    suggestedEntries: [
      {
        searchMatch: { subgroup: 'Granos de Cereales Secos', species: 'Maíz', nameIncludes: 'GRANO DE MAÍZ', msApprox: 0.88 },
        kgTalCual: 8.5,
        cost: { method: 'directo_ms', precioDirecto: 0.15 },
      },
      {
        searchMatch: { subgroup: 'Granos de Cereales Secos', species: 'Cebada', nameIncludes: 'CEBADA', msApprox: 0.88 },
        kgTalCual: 5.5,
        cost: { method: 'directo_ms', precioDirecto: 0.14 },
      },
      {
        searchMatch: { subgroup: 'Suplementos Proteicos', nameIncludes: 'GIRASOL', msApprox: 0.905 },
        kgTalCual: 6.8,
        cost: { method: 'directo_ms', precioDirecto: 0.30 },
      },
      {
        searchMatch: { subgroup: 'Suplementos Minerales', nameIncludes: 'FOSFATO DI CALCICO' },
        kgTalCual: 0.45,
        cost: { method: 'directo_ms', precioDirecto: 0.80 },
      },
      {
        searchMatch: { subgroup: 'Suplementos Minerales', nameIncludes: 'CONCHILLA' },
        kgTalCual: 0.15,
        cost: { method: 'directo_ms', precioDirecto: 0.15 },
      },
    ],
    altAvailableHint: ['Grano de maíz', 'Grano de cebada', 'Grano de sorgo', 'Harina de girasol', 'Raicilla de cebada', 'Fosfato dicálcico'],
  },
];

export function buildEntriesForScenario(scenario: ProblemScenario, feedsDb: FeedItem[]): DietEntry[] {
  const result: DietEntry[] = [];
  let idx = 1;

  for (const s of scenario.suggestedEntries) {
    const m = s.searchMatch;
    const candidates = feedsDb.filter((f) => {
      if (m.subgroup && f.subgroup !== m.subgroup) return false;
      if (m.species && f.species !== m.species) return false;
      if (m.nameIncludes && !f.name.toUpperCase().includes(m.nameIncludes.toUpperCase())) return false;
      return true;
    });

    let picked = candidates[0];
    if (candidates.length > 1 && m.msApprox !== undefined) {
      picked = candidates.reduce((best, cur) =>
        Math.abs(cur.ms - m.msApprox!) < Math.abs(best.ms - m.msApprox!) ? cur : best
      );
    }
    if (!picked) {
      // Fallback más flexible
      picked = feedsDb.find((f) => f.name.toUpperCase().includes(m.nameIncludes.toUpperCase())) ?? feedsDb[0];
    }

    const baseCost = createDefaultCostConfig(picked);
    result.push({
      uid: `ent-${scenario.id}-${idx++}`,
      feedId: picked.id,
      group: picked.group,
      subgroup: picked.subgroup,
      name: picked.name,
      notes: picked.notes,
      ms: picked.ms,
      dms: picked.dms,
      pb: picked.pb,
      ca: picked.ca,
      p: picked.p,
      monensin: picked.monensin,
      isUrea: detectIsUrea(picked.name),
      isMonensin: detectIsMonensin(picked.name, picked.monensin),
      kgTalCual: s.kgTalCual,
      cost: { ...baseCost, ...s.cost },
    });
  }

  return result;
}

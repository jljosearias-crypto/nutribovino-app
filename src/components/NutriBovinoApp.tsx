'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  LayoutDashboard,
  ClipboardList,
  Wheat,
  Scale,
  DollarSign,
  Database,
  GitCompareArrows,
  BookOpen,
  Menu,
  X,
  Beef,
  Milk,
  CheckCircle2,
  BookmarkPlus,
} from 'lucide-react';
import reqCarneData from '@/data/requirements-carne.json';
import reqLecheData from '@/data/requirements-leche.json';
import feedsDbData from '@/data/feeds-db.json';
import { buildEntriesForScenario, PROBLEM_SCENARIOS } from '@/data/scenarios';
import {
  ActiveRequirement,
  CarneRequirementRow,
  DietEntry,
  DietFormMode,
  DietSnapshot,
  FeedItem,
  LecheRequirementRow,
  ProblemScenario,
  ProductionMode,
  RequirementTable,
  SolverResult,
} from '@/lib/types';
import {
  analyzeDiet,
  autoBalanceDiet,
  createDefaultCostConfig,
  detectIsMonensin,
  detectIsUrea,
} from '@/lib/calculations';
import { optimizeLeastCostDiet } from '@/lib/lp-solver';
import {
  DEFAULT_GLOBAL_SETTINGS,
  detectRegionalSettings,
  formatMass,
  formatMoney,
  getUiText,
  GlobalSettings,
} from '@/lib/i18n';
import { exportDietToExcel, importExcelFile } from '@/lib/excel-io';
import { RegionalSettingsPopover } from './RegionalSettingsPopover';
import { HeaderFileMenus } from './HeaderFileMenus';
import { DashboardTab } from './DashboardTab';
import { RequirementsTab } from './RequirementsTab';
import { DietFormulatorTab } from './DietFormulatorTab';
import { BalanceTab } from './BalanceTab';
import { CostsTab } from './CostsTab';
import { FeedsDbTab } from './FeedsDbTab';
import { ScenariosCompareTab } from './ScenariosCompareTab';
import { DocsTab } from './DocsTab';
import { PrintReport } from './PrintReport';
import { LandingPage } from './LandingPage';

const BASE_FEEDS = feedsDbData as FeedItem[];
const CARNE_TABLES = reqCarneData.tables as RequirementTable[];
const CARNE_ROWS = reqCarneData.items as CarneRequirementRow[];
const LECHE_TABLES = reqLecheData.tables as RequirementTable[];
const LECHE_ROWS = reqLecheData.items as LecheRequirementRow[];

const STORAGE_KEY = 'nutribovino_state_v1';

const INITIAL_SCENARIO = PROBLEM_SCENARIOS[0]; // Manual · Alt. I (Novillos 400 kg)

type TabId =
  | 'resumen'
  | 'requerimientos'
  | 'dieta'
  | 'balance'
  | 'costos'
  | 'alimentos'
  | 'escenarios'
  | 'docs';

const NAV_ITEMS: { id: TabId; label: string; badge?: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'resumen', label: 'Panel Principal', icon: LayoutDashboard },
  { id: 'requerimientos', label: 'Requerimientos', badge: '1°', icon: ClipboardList },
  { id: 'dieta', label: 'Dieta y Alimentos', badge: '2°', icon: Wheat },
  { id: 'balance', label: 'Balance Nutricional', badge: '3°', icon: Scale },
  { id: 'costos', label: 'Costos y Economía', badge: '4°', icon: DollarSign },
  { id: 'alimentos', label: 'Base de Alimentos', icon: Database },
  { id: 'escenarios', label: 'Situaciones y Comparador', icon: GitCompareArrows },
  { id: 'docs', label: 'Hoja de Ruta y Fórmulas', icon: BookOpen },
];

export function NutriBovinoApp() {
  const [showLanding, setShowLanding] = useState(true);
  const [activeTab, setActiveTab] = useState<TabId>('resumen');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [dietName, setDietName] = useState(INITIAL_SCENARIO.title);
  const [formMode, setFormMode] = useState<DietFormMode>(INITIAL_SCENARIO.formMode);
  const [requirement, setRequirement] = useState<ActiveRequirement>(INITIAL_SCENARIO.requirement);
  const [entries, setEntries] = useState<DietEntry[]>(() =>
    buildEntriesForScenario(INITIAL_SCENARIO, BASE_FEEDS)
  );
  const [customFeeds, setCustomFeeds] = useState<FeedItem[]>([]);
  const [snapshots, setSnapshots] = useState<DietSnapshot[]>([]);
  const [settings, setSettings] = useState<GlobalSettings>(DEFAULT_GLOBAL_SETTINGS);
  const [productSalePriceUsd, setProductSalePriceUsd] = useState<number>(2.2);
  const [solverResult, setSolverResult] = useState<SolverResult | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'ok' | 'err' } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const backupInputRef = useRef<HTMLInputElement>(null);
  const txt = getUiText(settings.locale);

  const showToast = (msg: string, type: 'ok' | 'err' = 'ok') => {
    setToast({ msg, type });
    setTimeout(() => {
      setToast((cur) => (cur?.msg === msg ? null : cur));
    }, 4000);
  };

  // Load persisted state once on client without synchronous setState in effect body
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed.dietName) setDietName(parsed.dietName);
          if (parsed.formMode) setFormMode(parsed.formMode);
          if (parsed.requirement) setRequirement(parsed.requirement);
          if (Array.isArray(parsed.entries)) setEntries(parsed.entries);
          if (Array.isArray(parsed.customFeeds)) setCustomFeeds(parsed.customFeeds);
          if (Array.isArray(parsed.snapshots)) setSnapshots(parsed.snapshots);
          if (parsed.settings && parsed.settings.locale && parsed.settings.currency) {
            setSettings({
              ...DEFAULT_GLOBAL_SETTINGS,
              ...parsed.settings,
              exchangeRates: {
                ...DEFAULT_GLOBAL_SETTINGS.exchangeRates,
                ...(parsed.settings.exchangeRates || {}),
              },
            });
          } else {
            setSettings(detectRegionalSettings());
          }
          if (typeof parsed.productSalePriceUsd === 'number' && parsed.productSalePriceUsd > 0) {
            setProductSalePriceUsd(parsed.productSalePriceUsd);
          }
        } else {
          // First visit: auto-detect language, currency & unit system
          setSettings(detectRegionalSettings());
        }
      } catch {
        setSettings(detectRegionalSettings());
      }
      setHydrated(true);
    });
    return () => cancelAnimationFrame(id);
  }, []);

  // Save complete state automatically to localStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          version: 2,
          dietName,
          formMode,
          requirement,
          entries,
          customFeeds,
          snapshots,
          settings,
          productSalePriceUsd,
        })
      );
    } catch {
      // ignore quota issues
    }
  }, [hydrated, dietName, formMode, requirement, entries, customFeeds, snapshots, settings, productSalePriceUsd]);

  const allFeeds = useMemo(() => [...customFeeds, ...BASE_FEEDS], [customFeeds]);
  const analysis = useMemo(() => analyzeDiet(requirement, entries), [requirement, entries]);

  const handleModeSwitch = (newMode: ProductionMode) => {
    if (newMode === requirement.mode) return;
    if (newMode === 'carne') {
      const r = CARNE_ROWS.find((x) => x.tableId === 'carne-1' && x.pesoVivo === 400 && x.gdp === 1) ?? CARNE_ROWS[0];
      setRequirement({
        mode: 'carne',
        subMode: 'engorde',
        sourceId: r.id,
        tabla: r.tabla,
        biotipo: r.biotipo,
        categoria: r.categoria,
        pesoVivo: r.pesoVivo,
        gdp: r.gdp,
        leche: 0,
        grasa: 0,
        cms: r.cms,
        pb: r.pb,
        em: r.em,
        enl: 0,
        ca: r.ca,
        p: r.p,
        cabezas: requirement.cabezas,
      });
      setProductSalePriceUsd(2.2);
      setSolverResult(null);
    } else {
      const r =
        LECHE_ROWS.find((x) => x.tableId === 'leche-1' && x.pesoVivo === 600 && x.leche === 25 && x.grasa === 3.5) ??
        LECHE_ROWS[0];
      setRequirement({
        mode: 'leche',
        subMode: r.mode,
        sourceId: r.id,
        tabla: r.tabla,
        categoria: r.categoria,
        pesoVivo: r.pesoVivo,
        gdp: r.gdp,
        leche: r.leche,
        grasa: r.grasa,
        cms: r.cms,
        pb: r.pb,
        em: r.em,
        enl: r.enl,
        ca: r.ca,
        p: r.p,
        cabezas: requirement.cabezas,
      });
      setProductSalePriceUsd(0.42);
      setSolverResult(null);
    }
    showToast(`Módulo cambiado a Bovinos para ${newMode === 'carne' ? 'Carne' : 'Leche'}`);
  };

  const handleAddFeed = (feed: FeedItem) => {
    const newEntry: DietEntry = {
      uid: `e-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      feedId: feed.id,
      group: feed.group,
      subgroup: feed.subgroup,
      name: feed.name,
      notes: feed.notes,
      ms: feed.ms,
      dms: feed.dms,
      pb: feed.pb,
      ca: feed.ca,
      p: feed.p,
      monensin: feed.monensin,
      isUrea: detectIsUrea(feed.name),
      isMonensin: detectIsMonensin(feed.name, feed.monensin),
      kgTalCual: feed.group === 'SM' ? 0.05 : feed.group === 'FF' ? 10 : feed.group === 'FC' ? 4 : 2,
      cost: createDefaultCostConfig(feed),
    };
    setEntries((prev) => [...prev, newEntry]);
    showToast(`"${feed.name}" agregado a la dieta`);
  };

  const handleUpdateEntry = (uid: string, patch: Partial<DietEntry>) => {
    setEntries((prev) => prev.map((e) => (e.uid === uid ? { ...e, ...patch } : e)));
  };

  const handleRemoveEntry = (uid: string) => {
    setEntries((prev) => prev.filter((e) => e.uid !== uid));
  };

  const handleAutoBalance = (lockMinima: boolean) => {
    const next = autoBalanceDiet(requirement, entries, { lockMinima });
    setEntries(next);
    setSolverResult(null);
    showToast('Ración auto-ajustada para equilibrar MS, PB, EM y minerales');
  };

  const handleOptimizeLP = () => {
    const res = optimizeLeastCostDiet(requirement, entries);
    setSolverResult(res);
    setEntries(res.optimalEntries);
    if (res.feasible) {
      showToast(
        `Óptimo encontrado · Costo diario: ${formatMoney(res.optimizedCostDay, settings)}`
      );
    } else {
      showToast(
        `Solución aproximada · Revisar nutrientes faltantes en el aviso`,
        'err'
      );
    }
  };

  const handleExportBackupJson = () => {
    try {
      const payload = {
        app: 'NutriBovino',
        version: 2,
        exportedAt: new Date().toISOString(),
        dietName,
        formMode,
        requirement,
        entries,
        customFeeds,
        snapshots,
        settings,
        productSalePriceUsd,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const slug = dietName.toLowerCase().replace(/[^a-z0-9áéíóúñ]+/gi, '_').replace(/^_|_$/g, '') || 'respaldo';
      a.href = url;
      a.download = `nutribovino_backup_${slug}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Respaldo JSON descargado correctamente');
    } catch {
      showToast('No se pudo generar el respaldo JSON', 'err');
    }
  };

  const handleImportBackupJson = async (ev: React.ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!parsed || typeof parsed !== 'object' || (!parsed.requirement && !parsed.entries && !parsed.customFeeds)) {
        throw new Error('Estructura JSON incompatible con NutriBovino');
      }
      if (parsed.dietName) setDietName(String(parsed.dietName));
      if (parsed.formMode === 'dieta' || parsed.formMode === 'balanceado') setFormMode(parsed.formMode);
      if (parsed.requirement) setRequirement(parsed.requirement);
      if (Array.isArray(parsed.entries)) setEntries(parsed.entries);
      if (Array.isArray(parsed.customFeeds)) setCustomFeeds(parsed.customFeeds);
      if (Array.isArray(parsed.snapshots)) setSnapshots(parsed.snapshots);
      if (parsed.settings && parsed.settings.locale && parsed.settings.currency) {
        setSettings({
          ...DEFAULT_GLOBAL_SETTINGS,
          ...parsed.settings,
          exchangeRates: {
            ...DEFAULT_GLOBAL_SETTINGS.exchangeRates,
            ...(parsed.settings.exchangeRates || {}),
          },
        });
      }
      if (typeof parsed.productSalePriceUsd === 'number' && parsed.productSalePriceUsd > 0) {
        setProductSalePriceUsd(parsed.productSalePriceUsd);
      }
      setSolverResult(null);
      showToast(
        `Backup restaurado: ${Array.isArray(parsed.entries) ? parsed.entries.length : 0} ingr., ${
          Array.isArray(parsed.customFeeds) ? parsed.customFeeds.length : 0
        } alimentos propios, ${Array.isArray(parsed.snapshots) ? parsed.snapshots.length : 0} alt.`
      );
    } catch (err) {
      showToast(
        `Error al importar backup JSON: ${err instanceof Error ? err.message : 'archivo inválido'}`,
        'err'
      );
    } finally {
      ev.target.value = '';
    }
  };

  const handleLoadScenario = (sc: ProblemScenario) => {
    setDietName(`${sc.code} · ${sc.title}`);
    setFormMode(sc.formMode);
    setRequirement(sc.requirement);
    setEntries(buildEntriesForScenario(sc, allFeeds));
    setProductSalePriceUsd(sc.mode === 'leche' ? 0.42 : 2.2);
    setSolverResult(null);
    setActiveTab('dieta');
    showToast(`Escenario "${sc.code}" cargado en el formulador`);
  };

  const handleSaveSnapshot = (name: string) => {
    const snap: DietSnapshot = {
      id: `snap-${Date.now()}`,
      name,
      createdAt: new Date().toISOString(),
      mode: requirement.mode,
      formMode,
      requirement: { ...requirement },
      entries: entries.map((e) => ({ ...e, cost: { ...e.cost } })),
    };
    setSnapshots((prev) => [snap, ...prev]);
    showToast(`Alternativa "${name}" guardada para comparar`);
  };

  const handleExportExcel = () => {
    exportDietToExcel(dietName, requirement, analysis, customFeeds);
    showToast('Archivo Excel (.xlsx) exportado con fórmulas activas');
  };

  const handleImportExcel = async (ev: React.ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    if (!file) return;
    try {
      const res = await importExcelFile(file);
      if (res.requirement) {
        setRequirement((prev) => ({ ...prev, ...res.requirement }));
      }
      if (res.entries && res.entries.length > 0) {
        setEntries(res.entries);
        setDietName(file.name.replace(/\.(xlsx|xls|csv)$/i, ''));
        setActiveTab('dieta');
      }
      if (res.feeds && res.feeds.length > 0) {
        setCustomFeeds((prev) => [...res.feeds!, ...prev]);
        setActiveTab('alimentos');
      }
      showToast(res.summary);
    } catch (err) {
      showToast(
        `No se pudo importar el archivo: ${err instanceof Error ? err.message : 'formato inválido'}`,
        'err'
      );
    } finally {
      ev.target.value = '';
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const navContent = (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="px-5 py-5 border-b border-[#E3E6DE]">
        <button
          type="button"
          onClick={() => {
            setShowLanding(true);
            setSidebarOpen(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          title={
            settings.locale === 'en'
              ? 'Back to home'
              : settings.locale === 'pt'
                ? 'Voltar à página inicial'
                : 'Volver a la portada'
          }
          className="w-full text-left flex items-center gap-2.5 group rounded-xl focus:outline-none"
        >
          <div className="w-9 h-9 rounded-xl bg-[#1B5E3C] text-white flex items-center justify-center shadow-sm group-hover:bg-[#12422A] transition-colors">
            <Wheat className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[15px] font-extrabold tracking-tight text-[#123D27] leading-none group-hover:text-[#1B5E3C] transition-colors">
              NutriBovino
            </div>
            <div className="text-[10px] font-medium text-[#647068] mt-1 tracking-wide uppercase">
              {txt.brandSub}
            </div>
          </div>
        </button>
      </div>

      {/* Mode Switcher */}
      <div className="px-3.5 py-3 border-b border-[#ECEFE7]">
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#EFF1EC] border border-[#E1E5DC]">
          <button
            onClick={() => handleModeSwitch('carne')}
            className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              requirement.mode === 'carne'
                ? 'bg-white text-[#1B5E3C] shadow-sm'
                : 'text-[#5A665E] hover:text-[#17201B]'
            }`}
          >
            <Beef className="w-3.5 h-3.5" /> {txt.beef}
          </button>
          <button
            onClick={() => handleModeSwitch('leche')}
            className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              requirement.mode === 'leche'
                ? 'bg-white text-[#1B5E3C] shadow-sm'
                : 'text-[#5A665E] hover:text-[#17201B]'
            }`}
          >
            <Milk className="w-3.5 h-3.5" /> {txt.dairy}
          </button>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all ${
                active
                  ? 'bg-[#1B5E3C] text-white shadow-sm'
                  : 'text-[#3B4740] hover:bg-[#ECEFE8] hover:text-[#17201B]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate text-left flex-1">{txt.nav[item.id]}</span>
              {item.badge && (
                <span
                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                    active ? 'bg-white/20 text-white' : 'bg-[#E8ECE3] text-[#526058]'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Live Mini Summary in Sidebar */}
      <div className="p-3.5 m-3 rounded-xl bg-[#F2F8F4] border border-[#CFE3D6] text-xs space-y-1.5">
        <div className="font-bold text-[#123D27] truncate">{requirement.categoria}</div>
        <div className="flex justify-between text-[#3B5948]">
          <span>{txt.sidebar.liveWeight}</span>
          <strong className="tabular-nums">{formatMass(requirement.pesoVivo, settings, 0)}</strong>
        </div>
        <div className="flex justify-between text-[#3B5948]">
          <span>{txt.sidebar.dailyCost}</span>
          <strong className="tabular-nums text-[#1B5E3C]">{formatMoney(analysis.total.costoCabDia, settings)}</strong>
        </div>
        <div className="flex justify-between text-[#3B5948]">
          <span>{txt.sidebar.feeds}</span>
          <strong className="tabular-nums">{entries.length} {txt.sidebar.active}</strong>
        </div>
      </div>
    </div>
  );

  if (showLanding) {
    return (
      <LandingPage
        settings={settings}
        onChangeSettings={setSettings}
        onEnterApp={() => {
          setShowLanding(false);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    );
  }

  return (
    <>
      <div className="no-print min-h-screen flex bg-[#F5F6F2]">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-64 shrink-0 bg-white border-r border-[#E3E6DE] sticky top-0 h-screen">
          {navContent}
        </aside>

        {/* Mobile Drawer */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div className="fixed inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
            <aside className="relative w-72 max-w-[85vw] bg-white h-full shadow-2xl">
              <button
                onClick={() => setSidebarOpen(false)}
                className="absolute top-4 right-3 p-1.5 rounded-lg text-[#5A665E] hover:bg-[#ECEFE7]"
              >
                <X className="w-5 h-5" />
              </button>
              {navContent}
            </aside>
          </div>
        )}

        {/* Main Column */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Bar */}
          <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-[#E3E6DE] px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-lg border border-[#D4D9CD] text-[#3B4740] hover:bg-[#F2F8F4]"
                aria-label="Abrir menú"
              >
                <Menu className="w-4 h-4" />
              </button>
              <input
                type="text"
                value={dietName}
                onChange={(e) => setDietName(e.target.value)}
                aria-label="Nombre de la dieta"
                className="text-sm font-bold text-[#17201B] bg-transparent border border-transparent hover:border-[#D4D9CD] focus:border-[#1B5E3C] focus:bg-white rounded-lg px-2 py-1 min-w-0 w-full max-w-md focus:outline-none truncate"
              />
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <RegionalSettingsPopover settings={settings} onChange={setSettings} />

              <button
                onClick={() => {
                  const defaultName = `${dietName.slice(0, 28)} (${new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })})`;
                  handleSaveSnapshot(defaultName);
                }}
                title={txt.header.saveAlt}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white border border-[#D4D9CD] text-[#3B4740] hover:bg-[#F2F8F4] hover:border-[#1B5E3C] transition-colors"
              >
                <BookmarkPlus className="w-3.5 h-3.5" />
                <span className="hidden 2xl:inline">{txt.header.saveAlt}</span>
              </button>

              <input
                ref={backupInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleImportBackupJson}
                className="hidden"
              />
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleImportExcel}
                className="hidden"
              />

              <HeaderFileMenus
                locale={settings.locale}
                onImportExcel={() => fileInputRef.current?.click()}
                onImportJson={() => backupInputRef.current?.click()}
                onExportPdf={handlePrint}
                onExportExcel={handleExportExcel}
                onExportJson={handleExportBackupJson}
              />
            </div>
          </header>

          {/* Content */}
          <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
            {activeTab === 'resumen' && (
              <DashboardTab
                requirement={requirement}
                analysis={analysis}
                scenarios={PROBLEM_SCENARIOS}
                settings={settings}
                onLoadScenario={handleLoadScenario}
                onNavigate={(t) => setActiveTab(t as TabId)}
              />
            )}
            {activeTab === 'requerimientos' && (
              <RequirementsTab
                mode={requirement.mode}
                onModeChange={handleModeSwitch}
                requirement={requirement}
                onChangeRequirement={setRequirement}
                carneTables={CARNE_TABLES}
                carneRows={CARNE_ROWS}
                lecheTables={LECHE_TABLES}
                lecheRows={LECHE_ROWS}
              />
            )}
            {activeTab === 'dieta' && (
              <DietFormulatorTab
                requirement={requirement}
                entries={entries}
                analysis={analysis}
                feeds={allFeeds}
                formMode={formMode}
                settings={settings}
                solverResult={solverResult}
                onDismissSolver={() => setSolverResult(null)}
                onOptimizeLP={handleOptimizeLP}
                onFormModeChange={setFormMode}
                onAddFeed={handleAddFeed}
                onUpdateEntry={handleUpdateEntry}
                onRemoveEntry={handleRemoveEntry}
                onAutoBalance={handleAutoBalance}
                onClearDiet={() => {
                  setEntries([]);
                  setSolverResult(null);
                  showToast('Dieta vaciada');
                }}
              />
            )}
            {activeTab === 'balance' && (
              <BalanceTab requirement={requirement} analysis={analysis} settings={settings} />
            )}
            {activeTab === 'costos' && (
              <CostsTab
                requirement={requirement}
                analysis={analysis}
                settings={settings}
                productSalePriceUsd={productSalePriceUsd}
                onChangeSalePriceUsd={setProductSalePriceUsd}
                onUpdateEntry={handleUpdateEntry}
              />
            )}
            {activeTab === 'alimentos' && (
              <FeedsDbTab
                feeds={allFeeds}
                onAddToDiet={(f) => {
                  handleAddFeed(f);
                  setActiveTab('dieta');
                }}
                onAddCustomFeed={(f) => {
                  setCustomFeeds((prev) => [f, ...prev]);
                  showToast(`Alimento propio "${f.name}" guardado`);
                }}
                onDeleteCustomFeed={(id) => {
                  setCustomFeeds((prev) => prev.filter((f) => f.id !== id));
                  showToast('Alimento propio eliminado');
                }}
              />
            )}
            {activeTab === 'escenarios' && (
              <ScenariosCompareTab
                scenarios={PROBLEM_SCENARIOS}
                snapshots={snapshots}
                onLoadScenario={handleLoadScenario}
                onSaveSnapshot={handleSaveSnapshot}
                onLoadSnapshot={(snap) => {
                  setDietName(snap.name);
                  setFormMode(snap.formMode);
                  setRequirement(snap.requirement);
                  setEntries(snap.entries);
                  setActiveTab('dieta');
                  showToast(`Alternativa "${snap.name}" cargada`);
                }}
                onDeleteSnapshot={(id) => {
                  setSnapshots((prev) => prev.filter((s) => s.id !== id));
                  showToast('Alternativa eliminada');
                }}
              />
            )}
            {activeTab === 'docs' && (
              <DocsTab onNavigate={(t) => setActiveTab(t as TabId)} />
            )}
          </main>

          <footer className="px-6 py-4 border-t border-[#E3E6DE] text-[11px] text-[#647068] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 bg-white/50">
            <div className="flex items-center gap-3">
              <span>{txt.footer.left}</span>
              <button
                type="button"
                onClick={() => {
                  setShowLanding(true);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="font-semibold text-[#1B5E3C] hover:underline"
              >
                {settings.locale === 'en'
                  ? '← Back to home'
                  : settings.locale === 'pt'
                    ? '← Voltar à portada'
                    : '← Volver a la portada'}
              </button>
            </div>
            <span>{txt.footer.right}</span>
          </footer>
        </div>

        {/* Toast notification */}
        {toast && (
          <div
            className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl shadow-lg text-xs font-semibold border transition-all ${
              toast.type === 'err'
                ? 'bg-red-700 text-white border-red-800'
                : 'bg-[#123D27] text-white border-[#1B5E3C]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {toast.msg}
          </div>
        )}
      </div>

      {/* Dedicated Print/PDF View */}
      <PrintReport dietName={dietName} requirement={requirement} analysis={analysis} settings={settings} />
    </>
  );
}

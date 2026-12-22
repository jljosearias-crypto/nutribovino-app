'use client';

import React from 'react';
import {
  ArrowRight,
  BarChart3,
  Beef,
  Check,
  Database,
  ExternalLink,
  FileSpreadsheet,
  Globe,
  MessageCircle,
  Milk,
  Scale,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wheat,
} from 'lucide-react';
import { CurrencyCode, formatMoney, GlobalSettings, Locale } from '@/lib/i18n';

interface LandingPageProps {
  settings: GlobalSettings;
  onChangeSettings: (next: GlobalSettings) => void;
  onEnterApp: () => void;
}

const LOCALES: { code: Locale; label: string }[] = [
  { code: 'es', label: 'ES' },
  { code: 'en', label: 'EN' },
  { code: 'pt', label: 'PT' },
];

const LANDING_CURRENCIES: CurrencyCode[] = ['USD', 'ARS', 'BRL'];

const WHATSAPP_NUMBER = '5492281668335';
const MERCADOPAGO_LINK_PRO = 'PEGAR_AQUI_LINK_MERCADOPAGO_14';
const MERCADOPAGO_LINK_NUTRI = 'PEGAR_AQUI_LINK_MERCADOPAGO_29';

function buildWhatsAppUrl(text: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

function resolveMercadoPagoUrl(configuredLink: string, fallbackWhatsAppText: string): string {
  return configuredLink.startsWith('http://') || configuredLink.startsWith('https://')
    ? configuredLink
    : buildWhatsAppUrl(fallbackWhatsAppText);
}

const COPY = {
  es: {
    brandSub: 'NUTRICIÓN ANIMAL · SAAS',
    navFeatures: 'Beneficios',
    navPricing: 'Planes',
    navCta: 'Abrir Formulador',
    badge: 'Formulación NRC de Precisión · Carne y Leche',
    heroTitle: 'Formulá dietas bovinas al mínimo costo con precisión NRC',
    heroDesc:
      'Plataforma profesional para productores ganaderos, tambos, feedlots y nutricionistas. Balance nutricional completo, optimizador automático de raciones (LP), control de seguridad de Urea y Monensina, y análisis de sensibilidad económica en tiempo real.',
    heroCta: 'Abrir Formulador / Probar Demo Gratis (Sin Registro)',
    heroSecondary: 'Ver planes y precios',
    heroTrust: ['260+ alimentos bromatológicos', 'Carne (Feedlot / Pastoril) y Leche (Tambo)', 'Exportación Excel y PDF'],
    previewTitle: 'Vista previa del balance en vivo',
    previewTag: 'Optimizador LP Activo',
    previewMetrics: [
      { label: 'Cobertura EM / ENL', value: '101.4%', status: 'Óptimo' },
      { label: 'Proteína Bruta (PB)', value: '100.8%', status: 'Balanceado' },
      { label: 'Seguridad Urea / Mon.', value: '100% OK', status: 'Dentro de límite' },
      { label: 'Ahorro vs dieta manual', value: '-11.2%', status: 'Mínimo costo' },
    ],
    benefitsEyebrow: 'CAPACIDADES CLAVE',
    benefitsTitle: 'Todo lo que necesita tu establecimiento o consultora nutricional',
    benefitsDesc:
      'Diseñado para tomar decisiones rápidas en manga, escritorio o planta de balanceado, sin planillas rotas ni fórmulas ocultas.',
    benefits: [
      {
        title: 'Formulación NRC Carne y Leche',
        desc: 'Tablas de requerimientos para recría, engorde a corral, pastoreo y vacas lecheras en lactancia o secas, con ajuste por peso vivo, GDP y grasa butirosa.',
      },
      {
        title: 'Optimizador a Mínimo Costo (LP)',
        desc: 'Motor de programación lineal que encuentra la combinación más económica de forrajes, silajes y concentrados cumpliendo MS, PB, EM/ENL y Ca:P.',
      },
      {
        title: 'Límites de Seguridad Urea y Monensina',
        desc: 'Alertas automáticas y topes fisiológicos calculados sobre Peso Vivo (0,7 mg/kg PV) y CMS requerido (1% Urea) para evitar toxicidad.',
      },
      {
        title: 'Análisis de Sensibilidad 5×5',
        desc: 'Matriz económica interactiva que evalúa el margen bruto frente a variaciones simultáneas del costo de la ración y del precio de venta.',
      },
      {
        title: 'Base Bromatológica + Propios',
        desc: 'Más de 260 ingredientes estándar listos para usar, más carga de análisis de laboratorio propios e importación directa desde Excel o CSV.',
      },
      {
        title: 'Reportes PDF, Excel y Comparador',
        desc: 'Compará alternativas lado a lado, generá recetas de mezclado para alimento balanceado y exportá reportes técnicos listos para imprimir.',
      },
    ],
    pricingEyebrow: 'PLANES Y PRECIOS',
    pricingTitle: 'Empezá gratis hoy, escalá cuando lo necesites',
    pricingDesc: 'Precios transparentes en USD con conversión aproximada a tu moneda local.',
    approxLocal: 'Aprox.',
    perMonth: '/mes',
    annualNotePrefix: 'o',
    annualSuffix: '/año',
    recommendedBadge: 'Más elegido',
    plans: [
      {
        name: 'Plan Estándar',
        usdMonth: 0,
        usdYear: null,
        desc: 'Ideal para probar el formulador completo y balancear dietas individuales.',
        cta: 'Comenzar Gratis / Probar Demo',
        waMessage: null,
        mpCta: null,
        mpLink: null,
        mpWaFallback: null,
        highlighted: false,
        features: [
          'Formulación completa de Carne y Leche',
          'Base bromatológica estándar (260+ alimentos)',
          'Balance nutricional (MS, PB, EM, ENL, Ca:P)',
          'Guardado local automático en el navegador',
        ],
      },
      {
        name: 'Plan Productor Pro',
        usdMonth: 14,
        usdYear: 129,
        desc: 'Para feedlots, tambos y productores que buscan maximizar el margen.',
        cta: 'Solicitar Activación Pro (WhatsApp)',
        waMessage: 'Hola, quiero activar el Plan Productor Pro de NutriBovino (USD 14/mes)',
        mpCta: 'Pagar en ARS (Mercado Pago Argentina)',
        mpLink: MERCADOPAGO_LINK_PRO,
        mpWaFallback:
          'Hola, quiero el link de Mercado Pago en ARS para activar el Plan Productor Pro de NutriBovino (USD 14/mes)',
        highlighted: true,
        features: [
          'Todo lo del Plan Estándar',
          'Optimizador automático a mínimo costo (LP)',
          'Análisis de sensibilidad económica 5×5',
          'Escenarios comparativos ilimitados',
          'Reportes técnicos PDF listos para imprimir',
        ],
      },
      {
        name: 'Plan Nutricionista / Asesor',
        usdMonth: 29,
        usdYear: 279,
        desc: 'Pensado para asesores técnicos, veterinarios y plantas de alimento.',
        cta: 'Solicitar Plan Nutricionista (WhatsApp)',
        waMessage: 'Hola, quiero activar el Plan Nutricionista de NutriBovino (USD 29/mes)',
        mpCta: 'Pagar en ARS (Mercado Pago Argentina)',
        mpLink: MERCADOPAGO_LINK_NUTRI,
        mpWaFallback:
          'Hola, quiero el link de Mercado Pago en ARS para activar el Plan Nutricionista de NutriBovino (USD 29/mes)',
        highlighted: false,
        features: [
          'Todo lo del Plan Productor Pro',
          'Gestión multi-establecimiento y clientes',
          'Importación y exportación masiva Excel / JSON',
          'Soporte técnico prioritario',
        ],
      },
    ],
    footerLeft: 'NutriBovino · Plataforma SaaS de Nutrición Bovina',
    footerRight: 'Metodología nutricional de precisión basada en estándares NRC',
    footerCta: 'Ir al Formulador',
  },
  en: {
    brandSub: 'ANIMAL NUTRITION · SAAS',
    navFeatures: 'Features',
    navPricing: 'Pricing',
    navCta: 'Open Formulator',
    badge: 'Precision NRC Formulation · Beef & Dairy',
    heroTitle: 'Formulate least-cost cattle diets with NRC precision',
    heroDesc:
      'Built for beef producers, dairy farms, feedlots, and nutritionists. Complete nutrient balancing, automated least-cost ration optimization (LP), Urea & Monensin safety limits, and real-time economic sensitivity analysis.',
    heroCta: 'Open Formulator / Try Free Demo (No Sign-Up)',
    heroSecondary: 'View plans & pricing',
    heroTrust: ['260+ feedstuff analyses', 'Beef (Feedlot / Grazing) & Dairy', 'Excel & PDF export'],
    previewTitle: 'Live balance preview',
    previewTag: 'LP Optimizer Active',
    previewMetrics: [
      { label: 'ME / NEL Coverage', value: '101.4%', status: 'Optimal' },
      { label: 'Crude Protein (CP)', value: '100.8%', status: 'Balanced' },
      { label: 'Urea / Monensin Safety', value: '100% OK', status: 'Within limits' },
      { label: 'Savings vs manual diet', value: '-11.2%', status: 'Least cost' },
    ],
    benefitsEyebrow: 'KEY CAPABILITIES',
    benefitsTitle: 'Everything your operation or nutrition practice needs',
    benefitsDesc:
      'Designed for fast decisions in the feed mill, office, or chute—with transparent formulas and zero broken spreadsheets.',
    benefits: [
      {
        title: 'NRC Beef & Dairy Formulation',
        desc: 'Requirement tables for growing, finishing, grazing cattle, and lactating or dry dairy cows adjusted by body weight, ADG, and milk fat.',
      },
      {
        title: 'Least-Cost LP Optimizer',
        desc: 'Linear programming solver that finds the lowest-cost mix of forages, silages, and concentrates meeting DMI, CP, ME/NEL, and Ca:P.',
      },
      {
        title: 'Urea & Monensin Safety Limits',
        desc: 'Automatic physiological caps based on body weight (0.7 mg/kg BW) and required DMI (1% Urea) to prevent toxicity.',
      },
      {
        title: '5×5 Sensitivity Analysis',
        desc: 'Interactive economic matrix evaluating gross margin across simultaneous shifts in ration cost and cattle/milk sale price.',
      },
      {
        title: 'Standard Feed Library + Custom',
        desc: 'Over 260 standard feedstuffs ready to use, plus custom lab analysis entry and direct import from Excel or CSV.',
      },
      {
        title: 'PDF Reports, Excel & Comparator',
        desc: 'Compare diet alternatives side by side, generate batch mixing recipes for compound feeds, and export print-ready technical reports.',
      },
    ],
    pricingEyebrow: 'PLANS & PRICING',
    pricingTitle: 'Start free today, upgrade as you grow',
    pricingDesc: 'Transparent USD pricing with approximate conversion to your local currency.',
    approxLocal: 'Approx.',
    perMonth: '/mo',
    annualNotePrefix: 'or',
    annualSuffix: '/yr',
    recommendedBadge: 'Most popular',
    plans: [
      {
        name: 'Standard Plan',
        usdMonth: 0,
        usdYear: null,
        desc: 'Ideal to try the full formulator and balance individual rations.',
        cta: 'Start Free / Try Demo',
        waMessage: null,
        mpCta: null,
        mpLink: null,
        mpWaFallback: null,
        highlighted: false,
        features: [
          'Full Beef & Dairy formulation',
          'Standard feedstuff library (260+ feeds)',
          'Complete nutrient balance (DMI, CP, ME, NEL, Ca:P)',
          'Automatic local browser storage',
        ],
      },
      {
        name: 'Producer Pro',
        usdMonth: 14,
        usdYear: 129,
        desc: 'For feedlots, dairies, and producers focused on maximizing margin.',
        cta: 'Request Pro Activation (WhatsApp)',
        waMessage: 'Hello, I want to activate the NutriBovino Producer Pro Plan (USD 14/month)',
        mpCta: 'Pay in ARS (Mercado Pago Argentina)',
        mpLink: MERCADOPAGO_LINK_PRO,
        mpWaFallback:
          'Hello, I would like the Mercado Pago link in ARS to activate the NutriBovino Producer Pro Plan (USD 14/month)',
        highlighted: true,
        features: [
          'Everything in Standard',
          'Automated least-cost LP optimizer',
          '5×5 economic sensitivity analysis',
          'Unlimited comparative scenarios',
          'Print-ready PDF technical reports',
        ],
      },
      {
        name: 'Nutritionist / Advisor',
        usdMonth: 29,
        usdYear: 279,
        desc: 'Built for independent nutritionists, vets, and feed mills.',
        cta: 'Request Nutritionist Plan (WhatsApp)',
        waMessage: 'Hello, I want to activate the NutriBovino Nutritionist Plan (USD 29/month)',
        mpCta: 'Pay in ARS (Mercado Pago Argentina)',
        mpLink: MERCADOPAGO_LINK_NUTRI,
        mpWaFallback:
          'Hello, I would like the Mercado Pago link in ARS to activate the NutriBovino Nutritionist Plan (USD 29/month)',
        highlighted: false,
        features: [
          'Everything in Producer Pro',
          'Multi-farm & client management',
          'Bulk Excel / JSON import & export',
          'Priority technical support',
        ],
      },
    ],
    footerLeft: 'NutriBovino · Cattle Nutrition SaaS Platform',
    footerRight: 'Precision nutrition methodology based on NRC standards',
    footerCta: 'Go to Formulator',
  },
  pt: {
    brandSub: 'NUTRIÇÃO ANIMAL · SAAS',
    navFeatures: 'Benefícios',
    navPricing: 'Planos',
    navCta: 'Abrir Formulador',
    badge: 'Formulação NRC de Precisão · Corte e Leite',
    heroTitle: 'Formule dietas bovinas ao menor custo com precisão NRC',
    heroDesc:
      'Plataforma profissional para pecuaristas, fazendas leiteiras, confinamentos e nutricionistas. Balanço nutricional completo, otimizador automático de rações (LP), limites de segurança de Ureia e Monensina e análise de sensibilidade econômica.',
    heroCta: 'Abrir Formulador / Testar Demo Grátis (Sem Cadastro)',
    heroSecondary: 'Ver planos e preços',
    heroTrust: ['260+ alimentos bromatológicos', 'Corte (Confinamento / Pasto) e Leite', 'Exportação Excel e PDF'],
    previewTitle: 'Prévia do balanço em tempo real',
    previewTag: 'Otimizador LP Ativo',
    previewMetrics: [
      { label: 'Cobertura EM / ENL', value: '101.4%', status: 'Ótimo' },
      { label: 'Proteína Bruta (PB)', value: '100.8%', status: 'Balanceado' },
      { label: 'Segurança Ureia / Mon.', value: '100% OK', status: 'Dentro do limite' },
      { label: 'Economia vs dieta manual', value: '-11.2%', status: 'Mínimo custo' },
    ],
    benefitsEyebrow: 'RECURSOS PRINCIPAIS',
    benefitsTitle: 'Tudo o que sua fazenda ou consultoria nutricional precisa',
    benefitsDesc:
      'Projetado para decisões rápidas no campo, escritório ou fábrica de ração, sem planilhas quebradas.',
    benefits: [
      {
        title: 'Formulação NRC Corte e Leite',
        desc: 'Tabelas de exigências para recria, engorda em confinamento, pastagem e vacas leiteiras em lactação ou secas, ajustadas por peso vivo, GMD e gordura.',
      },
      {
        title: 'Otimizador de Mínimo Custo (LP)',
        desc: 'Motor de programação linear que encontra a mistura mais econômica de volumosos, silagens e concentrados atendendo CMS, PB, EM/ENL e Ca:P.',
      },
      {
        title: 'Limites de Segurança Ureia e Monensina',
        desc: 'Alertas automáticos e tetos fisiológicos calculados sobre Peso Vivo (0,7 mg/kg PV) e CMS exigido (1% Ureia) para evitar toxicidade.',
      },
      {
        title: 'Análise de Sensibilidade 5×5',
        desc: 'Matriz econômica interativa que avalia a margem bruta diante de variações simultâneas no custo da dieta e no preço de venda.',
      },
      {
        title: 'Base Bromatológica + Próprios',
        desc: 'Mais de 260 ingredientes padrão prontos para uso, além de cadastro de análises laboratoriais próprias e importação via Excel ou CSV.',
      },
      {
        title: 'Relatórios PDF, Excel e Comparador',
        desc: 'Compare alternativas lado a lado, gere receitas de mistura para ração concentrada e exporte relatórios técnicos prontos para impressão.',
      },
    ],
    pricingEyebrow: 'PLANOS E PREÇOS',
    pricingTitle: 'Comece grátis hoje, escale quando precisar',
    pricingDesc: 'Preços transparentes em USD com conversão aproximada para sua moeda local.',
    approxLocal: 'Aprox.',
    perMonth: '/mês',
    annualNotePrefix: 'ou',
    annualSuffix: '/ano',
    recommendedBadge: 'Mais popular',
    plans: [
      {
        name: 'Plano Padrão',
        usdMonth: 0,
        usdYear: null,
        desc: 'Ideal para testar o formulador completo e balancear dietas individuais.',
        cta: 'Começar Grátis / Testar Demo',
        waMessage: null,
        mpCta: null,
        mpLink: null,
        mpWaFallback: null,
        highlighted: false,
        features: [
          'Formulação completa de Corte e Leite',
          'Base bromatológica padrão (260+ alimentos)',
          'Balanço nutricional (CMS, PB, EM, ENL, Ca:P)',
          'Salvamento local automático no navegador',
        ],
      },
      {
        name: 'Plano Produtor Pro',
        usdMonth: 14,
        usdYear: 129,
        desc: 'Para confinamentos, fazendas de leite e produtores focados em margem.',
        cta: 'Solicitar Ativação Pro (WhatsApp)',
        waMessage: 'Olá, quero ativar o Plano Produtor Pro do NutriBovino (USD 14/mês)',
        mpCta: 'Pagar em ARS (Mercado Pago Argentina)',
        mpLink: MERCADOPAGO_LINK_PRO,
        mpWaFallback:
          'Olá, quero o link do Mercado Pago em ARS para ativar o Plano Produtor Pro do NutriBovino (USD 14/mês)',
        highlighted: true,
        features: [
          'Tudo do Plano Padrão',
          'Otimizador automático de mínimo custo (LP)',
          'Análise de sensibilidade econômica 5×5',
          'Cenários comparativos ilimitados',
          'Relatórios técnicos PDF para impressão',
        ],
      },
      {
        name: 'Plano Nutricionista / Consultor',
        usdMonth: 29,
        usdYear: 279,
        desc: 'Feito para consultores técnicos, veterinários e fábricas de ração.',
        cta: 'Solicitar Plano Nutricionista (WhatsApp)',
        waMessage: 'Olá, quero ativar o Plano Nutricionista do NutriBovino (USD 29/mês)',
        mpCta: 'Pagar em ARS (Mercado Pago Argentina)',
        mpLink: MERCADOPAGO_LINK_NUTRI,
        mpWaFallback:
          'Olá, quero o link do Mercado Pago em ARS para ativar o Plano Nutricionista do NutriBovino (USD 29/mês)',
        highlighted: false,
        features: [
          'Tudo do Plano Produtor Pro',
          'Gestão multi-fazenda e clientes',
          'Importação e exportação em massa Excel / JSON',
          'Suporte técnico prioritário',
        ],
      },
    ],
    footerLeft: 'NutriBovino · Plataforma SaaS de Nutrição Bovina',
    footerRight: 'Metodologia nutricional de precisão baseada em padrões NRC',
    footerCta: 'Ir para o Formulador',
  },
} as const;

const BENEFIT_ICONS = [Beef, Sparkles, ShieldCheck, BarChart3, Database, FileSpreadsheet];

export function LandingPage({ settings, onChangeSettings, onEnterApp }: LandingPageProps) {
  const c = COPY[settings.locale];
  const activeCurrency: CurrencyCode = LANDING_CURRENCIES.includes(settings.currency)
    ? settings.currency
    : 'USD';

  return (
    <div className="min-h-screen bg-[#F5F6F2] text-[#17201B] flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#E3E6DE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#1B5E3C] text-white flex items-center justify-center shadow-sm">
              <Wheat className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[15px] font-extrabold tracking-tight text-[#123D27] leading-none">
                NutriBovino
              </div>
              <div className="text-[10px] font-semibold text-[#647068] mt-1 tracking-wider uppercase">
                {c.brandSub}
              </div>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-[#3B4740]">
            <a href="#beneficios" className="hover:text-[#1B5E3C] transition-colors">
              {c.navFeatures}
            </a>
            <a href="#precios" className="hover:text-[#1B5E3C] transition-colors">
              {c.navPricing}
            </a>
          </nav>

          <div className="flex items-center gap-2">
            {/* Language selector ES / EN / PT */}
            <div
              className="inline-flex items-center p-0.5 rounded-lg bg-[#EFF1EC] border border-[#DCE0D6]"
              role="group"
              aria-label="Language"
            >
              <Globe className="w-3.5 h-3.5 text-[#1B5E3C] mx-1.5 hidden sm:block" />
              {LOCALES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => onChangeSettings({ ...settings, locale: l.code })}
                  className={`px-2 py-1 rounded-md text-[11px] font-bold transition-all ${
                    settings.locale === l.code
                      ? 'bg-[#1B5E3C] text-white shadow-sm'
                      : 'text-[#526058] hover:text-[#17201B]'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>

            {/* Currency selector USD / ARS / BRL */}
            <div
              className="inline-flex items-center p-0.5 rounded-lg bg-[#EFF1EC] border border-[#DCE0D6]"
              role="group"
              aria-label="Currency"
            >
              {LANDING_CURRENCIES.map((cur) => (
                <button
                  key={cur}
                  type="button"
                  onClick={() => onChangeSettings({ ...settings, currency: cur })}
                  className={`px-2 py-1 rounded-md text-[11px] font-bold transition-all ${
                    activeCurrency === cur
                      ? 'bg-white text-[#1B5E3C] shadow-sm'
                      : 'text-[#526058] hover:text-[#17201B]'
                  }`}
                >
                  {cur}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onEnterApp}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#1B5E3C] text-white hover:bg-[#12422A] shadow-sm transition-colors whitespace-nowrap"
            >
              <span className="hidden sm:inline">{c.navCta}</span>
              <span className="sm:hidden">Demo</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[#E3E6DE] bg-gradient-to-b from-white via-[#FAFBF8] to-[#F5F6F2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#E8F3EC] border border-[#CFE3D6] text-[#12422A] text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5 text-[#1B5E3C]" />
              {c.badge}
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#12261C] leading-[1.12]">
              {c.heroTitle}
            </h1>

            <p className="text-base sm:text-lg text-[#4B5850] leading-relaxed max-w-2xl">
              {c.heroDesc}
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onEnterApp}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-bold bg-[#1B5E3C] text-white hover:bg-[#12422A] shadow-md hover:shadow-lg transition-all"
              >
                {c.heroCta}
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="#precios"
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-sm font-semibold bg-white border border-[#D4D9CD] text-[#2B3730] hover:bg-[#F2F8F4] hover:border-[#1B5E3C] transition-colors"
              >
                {c.heroSecondary}
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs font-medium text-[#526058]">
              {c.heroTrust.map((item) => (
                <span key={item} className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#1B5E3C]" />
                  {item}
                </span>
              ))}
            </div>
          </div>

          {/* Right Preview Card */}
          <div className="lg:col-span-5">
            <div className="bg-white border border-[#DCE0D6] rounded-2xl shadow-xl p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-[#ECEFE7] pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-[#F2F8F4] border border-[#CFE3D6] flex items-center justify-center text-[#1B5E3C]">
                    <Scale className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#17201B]">{c.previewTitle}</div>
                    <div className="text-[11px] text-[#647068]">Carne &amp; Leche · NRC</div>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#E8F3EC] text-[#12422A] border border-[#CFE3D6]">
                  {c.previewTag}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {c.previewMetrics.map((m) => (
                  <div
                    key={m.label}
                    className="p-3 rounded-xl bg-[#FAFAF7] border border-[#E3E6DE] space-y-1"
                  >
                    <div className="text-[11px] text-[#5A665E] font-medium">{m.label}</div>
                    <div className="text-lg font-extrabold text-[#123D27] tabular-nums">{m.value}</div>
                    <div className="text-[10px] font-bold text-[#1B5E3C]">{m.status}</div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#ECEFE7] text-xs text-[#526058]">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#17201B]">
                  <Beef className="w-3.5 h-3.5 text-[#1B5E3C]" />
                  <Milk className="w-3.5 h-3.5 text-[#1B5E3C]" />
                  Feedlot · Tambo · Pastoreo
                </span>
                <span className="inline-flex items-center gap-1 font-bold text-[#1B5E3C]">
                  <TrendingUp className="w-3.5 h-3.5" /> 5×5 ROI
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="beneficios" className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 w-full">
        <div className="text-center max-w-2xl mx-auto space-y-2.5 mb-12">
          <div className="text-[11px] font-extrabold uppercase tracking-widest text-[#1B5E3C]">
            {c.benefitsEyebrow}
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#12261C] tracking-tight">
            {c.benefitsTitle}
          </h2>
          <p className="text-sm sm:text-base text-[#526058]">{c.benefitsDesc}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {c.benefits.map((b, idx) => {
            const Icon = BENEFIT_ICONS[idx % BENEFIT_ICONS.length];
            return (
              <div
                key={b.title}
                className="bg-white border border-[#E3E6DE] rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-[#CFE3D6] transition-all space-y-3"
              >
                <div className="w-10 h-10 rounded-xl bg-[#F2F8F4] border border-[#CFE3D6] text-[#1B5E3C] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-[#17201B]">{b.title}</h3>
                <p className="text-xs sm:text-sm text-[#526058] leading-relaxed">{b.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Pricing Section */}
      <section id="precios" className="py-16 sm:py-20 bg-white border-t border-[#E3E6DE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto space-y-2.5 mb-12">
            <div className="text-[11px] font-extrabold uppercase tracking-widest text-[#1B5E3C]">
              {c.pricingEyebrow}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#12261C] tracking-tight">
              {c.pricingTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#526058]">{c.pricingDesc}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {c.plans.map((plan) => {
              const showLocal = activeCurrency !== 'USD' && plan.usdMonth > 0;
              return (
                <div
                  key={plan.name}
                  className={`rounded-2xl p-6 sm:p-7 flex flex-col justify-between transition-all ${
                    plan.highlighted
                      ? 'bg-[#123D27] text-white border-2 border-[#1B5E3C] shadow-xl'
                      : 'bg-[#FAFAF7] text-[#17201B] border border-[#E3E6DE] shadow-sm'
                  }`}
                >
                  <div className="space-y-5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-lg font-extrabold">{plan.name}</h3>
                      {plan.highlighted && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/15 text-emerald-100 border border-white/20">
                          {c.recommendedBadge}
                        </span>
                      )}
                    </div>

                    <p
                      className={`text-xs leading-relaxed ${
                        plan.highlighted ? 'text-emerald-100/85' : 'text-[#526058]'
                      }`}
                    >
                      {plan.desc}
                    </p>

                    <div className="pt-1">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-3xl sm:text-4xl font-extrabold tabular-nums">
                          USD {plan.usdMonth}
                        </span>
                        <span
                          className={`text-xs font-semibold ${
                            plan.highlighted ? 'text-emerald-200' : 'text-[#647068]'
                          }`}
                        >
                          {c.perMonth}
                        </span>
                      </div>

                      {plan.usdYear !== null && (
                        <div
                          className={`text-xs font-semibold mt-1 ${
                            plan.highlighted ? 'text-emerald-200' : 'text-[#1B5E3C]'
                          }`}
                        >
                          {c.annualNotePrefix} USD {plan.usdYear}
                          {c.annualSuffix}
                        </div>
                      )}

                      {showLocal && (
                        <div
                          className={`text-xs mt-1.5 font-medium tabular-nums ${
                            plan.highlighted ? 'text-emerald-100/80' : 'text-[#526058]'
                          }`}
                        >
                          {c.approxLocal} {formatMoney(plan.usdMonth, settings, 0)}
                          {c.perMonth}
                        </div>
                      )}
                    </div>

                    <ul className="space-y-2.5 pt-2 border-t border-current/10">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2 text-xs sm:text-sm">
                          <Check
                            className={`w-4 h-4 shrink-0 mt-0.5 ${
                              plan.highlighted ? 'text-emerald-300' : 'text-[#1B5E3C]'
                            }`}
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-7 space-y-2.5">
                    {plan.waMessage === null ? (
                      <button
                        type="button"
                        onClick={onEnterApp}
                        className="w-full py-3 px-4 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-all bg-[#1B5E3C] text-white hover:bg-[#12422A]"
                      >
                        {plan.cta}
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <>
                        <a
                          href={buildWhatsAppUrl(plan.waMessage)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`w-full py-3 px-4 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-all ${
                            plan.highlighted
                              ? 'bg-white text-[#123D27] hover:bg-emerald-50 shadow-sm'
                              : 'bg-[#1B5E3C] text-white hover:bg-[#12422A]'
                          }`}
                        >
                          <MessageCircle className="w-4 h-4 shrink-0" />
                          <span>{plan.cta}</span>
                        </a>
                        {plan.mpCta && plan.mpLink && plan.mpWaFallback && (
                          <a
                            href={resolveMercadoPagoUrl(plan.mpLink, plan.mpWaFallback)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all border ${
                              plan.highlighted
                                ? 'border-white/25 text-emerald-100 hover:bg-white/10'
                                : 'border-[#D4D9CD] bg-white text-[#2B3730] hover:bg-[#F2F8F4] hover:border-[#1B5E3C]'
                            }`}
                          >
                            <span>{plan.mpCta}</span>
                            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                          </a>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-[#E3E6DE] bg-[#F5F6F2] px-4 sm:px-6 py-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#647068]">
          <div className="flex items-center gap-2 font-semibold text-[#2B3730]">
            <Wheat className="w-4 h-4 text-[#1B5E3C]" />
            <span>{c.footerLeft}</span>
          </div>
          <div>{c.footerRight}</div>
          <button
            type="button"
            onClick={onEnterApp}
            className="text-xs font-bold text-[#1B5E3C] hover:underline inline-flex items-center gap-1"
          >
            {c.footerCta} <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </footer>
    </div>
  );
}

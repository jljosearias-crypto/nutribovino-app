'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Globe, RotateCcw, ChevronDown } from 'lucide-react';
import {
  CURRENCY_META,
  CurrencyCode,
  DEFAULT_EXCHANGE_RATES,
  detectRegionalSettings,
  getUiText,
  GlobalSettings,
  Locale,
  PriceInputMode,
  UnitSystem,
} from '@/lib/i18n';

interface RegionalSettingsPopoverProps {
  settings: GlobalSettings;
  onChange: (next: GlobalSettings) => void;
}

const LOCALES: { code: Locale; flag: string; label: string }[] = [
  { code: 'es', flag: '🇪🇸', label: 'ES' },
  { code: 'en', flag: '🇺🇸', label: 'EN' },
  { code: 'pt', flag: '🇧🇷', label: 'PT' },
];

const CURRENCIES: CurrencyCode[] = ['USD', 'ARS', 'BRL', 'UYU', 'PYG', 'EUR'];

export function RegionalSettingsPopover({ settings, onChange }: RegionalSettingsPopoverProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const txt = getUiText(settings.locale).header;

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    if (open) {
      document.addEventListener('mousedown', handleClick);
      document.addEventListener('keydown', handleKey);
    }
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const currentRate =
    settings.currency === 'USD'
      ? 1
      : settings.exchangeRates[settings.currency] ?? DEFAULT_EXCHANGE_RATES[settings.currency];

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        title={txt.regionalTitle}
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white border border-[#D4D9CD] text-[#2B3730] hover:bg-[#F2F8F4] hover:border-[#1B5E3C] transition-colors whitespace-nowrap"
      >
        <Globe className="w-3.5 h-3.5 text-[#1B5E3C]" />
        <span className="uppercase">{settings.locale}</span>
        <span className="text-[#AEB6A5]">·</span>
        <span>{settings.currency}</span>
        <span className="hidden sm:inline text-[#AEB6A5]">·</span>
        <span className="hidden sm:inline text-[#526058]">
          {settings.unitSystem === 'imperial' ? 'lb' : 'kg'}
        </span>
        <ChevronDown className={`w-3 h-3 text-[#647068] transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white border border-[#DCE0D6] rounded-2xl shadow-xl p-4 z-50 space-y-4">
          <div className="flex items-center justify-between border-b border-[#ECEFE7] pb-2.5">
            <div className="flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-[#1B5E3C]" />
              <span className="text-xs font-bold text-[#17201B]">{txt.regionalTitle}</span>
            </div>
            <button
              type="button"
              onClick={() => onChange(detectRegionalSettings())}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1B5E3C] hover:underline"
              title={txt.autoDetected}
            >
              <RotateCcw className="w-3 h-3" /> Auto
            </button>
          </div>

          {/* Language */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#5A665E] mb-1.5">
              {txt.language}
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {LOCALES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => onChange({ ...settings, locale: l.code })}
                  className={`py-1.5 px-2 rounded-lg text-xs font-semibold border transition-all ${
                    settings.locale === l.code
                      ? 'bg-[#1B5E3C] text-white border-[#1B5E3C]'
                      : 'bg-[#FAFAF7] text-[#3B4740] border-[#DCE0D6] hover:bg-[#F2F8F4]'
                  }`}
                >
                  {l.flag} {l.label}
                </button>
              ))}
            </div>
          </div>

          {/* Currency & Exchange Rate */}
          <div className="space-y-2">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#5A665E]">
              {txt.currency}
            </label>
            <select
              value={settings.currency}
              onChange={(e) => onChange({ ...settings, currency: e.target.value as CurrencyCode })}
              className="w-full px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-[#D4D9CD] bg-white focus:outline-none focus:border-[#1B5E3C]"
            >
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>
                  {CURRENCY_META[c].label} ({CURRENCY_META[c].symbol})
                </option>
              ))}
            </select>

            {settings.currency !== 'USD' && (
              <label className="block text-[11px] text-[#526058]">
                {txt.exchangeRate}
                <div className="mt-1 flex items-center gap-1.5">
                  <span className="text-xs font-semibold text-[#647068]">1 USD =</span>
                  <input
                    type="number"
                    min={0.0001}
                    step={settings.currency === 'EUR' || settings.currency === 'BRL' ? 0.05 : 1}
                    value={currentRate}
                    onChange={(e) => {
                      const val = Math.max(0.0001, parseFloat(e.target.value) || DEFAULT_EXCHANGE_RATES[settings.currency]);
                      onChange({
                        ...settings,
                        exchangeRates: {
                          ...settings.exchangeRates,
                          [settings.currency]: val,
                        },
                      });
                    }}
                    className="flex-1 px-2 py-1 text-xs font-bold text-right tabular-nums rounded-lg border border-[#D4D9CD] bg-[#FAFAF7] focus:bg-white focus:border-[#1B5E3C]"
                  />
                  <span className="text-xs font-bold text-[#17201B]">{settings.currency}</span>
                </div>
              </label>
            )}
          </div>

          {/* Price Input Mode */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#5A665E] mb-1.5">
              {txt.priceEntry}
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  ['local_kg', txt.localKg],
                  ['usd_ton', txt.usdTon],
                ] as [PriceInputMode, string][]
              ).map(([mode, lbl]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onChange({ ...settings, priceInputMode: mode })}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold border transition-all ${
                    settings.priceInputMode === mode
                      ? 'bg-[#E4F2EA] text-[#144A2F] border-[#1B5E3C]'
                      : 'bg-[#FAFAF7] text-[#4A554E] border-[#DCE0D6] hover:bg-[#F2F8F4]'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          {/* Unit System */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#5A665E] mb-1.5">
              {txt.units}
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  ['metric', txt.metric],
                  ['imperial', txt.imperial],
                ] as [UnitSystem, string][]
              ).map(([u, lbl]) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => onChange({ ...settings, unitSystem: u })}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold border transition-all ${
                    settings.unitSystem === u
                      ? 'bg-[#1B5E3C] text-white border-[#1B5E3C]'
                      : 'bg-[#FAFAF7] text-[#4A554E] border-[#DCE0D6] hover:bg-[#F2F8F4]'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

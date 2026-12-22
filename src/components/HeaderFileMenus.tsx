'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Download,
  FileJson,
  FileSpreadsheet,
  FolderUp,
  Printer,
  Upload,
} from 'lucide-react';
import { getUiText, Locale } from '@/lib/i18n';

interface HeaderFileMenusProps {
  locale: Locale;
  onImportExcel: () => void;
  onImportJson: () => void;
  onExportPdf: () => void;
  onExportExcel: () => void;
  onExportJson: () => void;
}

export function HeaderFileMenus({
  locale,
  onImportExcel,
  onImportJson,
  onExportPdf,
  onExportExcel,
  onExportJson,
}: HeaderFileMenusProps) {
  const [openMenu, setOpenMenu] = useState<'import' | 'export' | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const txt = getUiText(locale).header;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    if (openMenu) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKey);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [openMenu]);

  return (
    <div ref={containerRef} className="flex items-center gap-2">
      {/* Importar Dropdown */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpenMenu((m) => (m === 'import' ? null : 'import'))}
          aria-expanded={openMenu === 'import'}
          aria-haspopup="menu"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-[#D4D9CD] text-[#2B3730] hover:bg-[#F2F8F4] hover:border-[#1B5E3C] transition-colors whitespace-nowrap"
        >
          <Upload className="w-3.5 h-3.5 text-[#1B5E3C]" />
          <span className="hidden sm:inline">{txt.importBtn}</span>
          <ChevronDown
            className={`w-3 h-3 text-[#647068] transition-transform ${
              openMenu === 'import' ? 'rotate-180' : ''
            }`}
          />
        </button>

        {openMenu === 'import' && (
          <div
            role="menu"
            className="absolute right-0 mt-2 w-72 bg-white border border-[#DCE0D6] rounded-xl shadow-xl p-1.5 z-50"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpenMenu(null);
                onImportExcel();
              }}
              className="w-full flex items-start gap-2.5 px-3 py-2.5 rounded-lg text-left hover:bg-[#F2F8F4] transition-colors"
            >
              <FileSpreadsheet className="w-4 h-4 text-[#1B5E3C] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-semibold text-[#17201B]">{txt.importExcelTitle}</div>
                <div className="text-[11px] text-[#647068] leading-snug">{txt.importExcelDesc}</div>
              </div>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpenMenu(null);
                onImportJson();
              }}
              className="w-full flex items-start gap-2.5 px-3 py-2.5 rounded-lg text-left hover:bg-[#F2F8F4] transition-colors"
            >
              <FolderUp className="w-4 h-4 text-[#2B5B84] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-semibold text-[#17201B]">{txt.importJsonTitle}</div>
                <div className="text-[11px] text-[#647068] leading-snug">{txt.importJsonDesc}</div>
              </div>
            </button>
          </div>
        )}
      </div>

      {/* Exportar Dropdown */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpenMenu((m) => (m === 'export' ? null : 'export'))}
          aria-expanded={openMenu === 'export'}
          aria-haspopup="menu"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#1B5E3C] text-white hover:bg-[#144A2F] transition-colors shadow-sm whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{txt.exportBtn}</span>
          <ChevronDown
            className={`w-3 h-3 text-white/80 transition-transform ${
              openMenu === 'export' ? 'rotate-180' : ''
            }`}
          />
        </button>

        {openMenu === 'export' && (
          <div
            role="menu"
            className="absolute right-0 mt-2 w-72 bg-white border border-[#DCE0D6] rounded-xl shadow-xl p-1.5 z-50"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpenMenu(null);
                onExportPdf();
              }}
              className="w-full flex items-start gap-2.5 px-3 py-2.5 rounded-lg text-left hover:bg-[#F2F8F4] transition-colors"
            >
              <Printer className="w-4 h-4 text-[#1B5E3C] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-semibold text-[#17201B]">{txt.exportPdfTitle}</div>
                <div className="text-[11px] text-[#647068] leading-snug">{txt.exportPdfDesc}</div>
              </div>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpenMenu(null);
                onExportExcel();
              }}
              className="w-full flex items-start gap-2.5 px-3 py-2.5 rounded-lg text-left hover:bg-[#F2F8F4] transition-colors"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-semibold text-[#17201B]">{txt.exportExcelTitle}</div>
                <div className="text-[11px] text-[#647068] leading-snug">{txt.exportExcelDesc}</div>
              </div>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpenMenu(null);
                onExportJson();
              }}
              className="w-full flex items-start gap-2.5 px-3 py-2.5 rounded-lg text-left hover:bg-[#F2F8F4] transition-colors"
            >
              <FileJson className="w-4 h-4 text-[#2B5B84] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-semibold text-[#17201B]">{txt.exportJsonTitle}</div>
                <div className="text-[11px] text-[#647068] leading-snug">{txt.exportJsonDesc}</div>
              </div>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

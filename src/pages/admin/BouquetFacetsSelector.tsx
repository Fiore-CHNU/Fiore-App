import React from 'react';
import { Check, Flower2, Palette, RotateCcw, Sparkles } from 'lucide-react';
import type { CatalogFacetItem } from '../../types/catalog';

interface SwatchStyle {
  background: string;
  isLight?: boolean;
  border?: boolean;
}

const COLOR_SWATCH_MAP: Record<string, SwatchStyle> = {
  white: { background: '#FFFFFF', isLight: true, border: true },
  cream: { background: '#FFF5E1', isLight: true, border: true },
  pastel: {
    background: 'linear-gradient(135deg, #FAD2E1 0%, #FFF1E6 50%, #E2ECE9 100%)',
    isLight: true,
    border: true,
  },
  pink: { background: '#F472B6' },
  red: { background: '#DC2626' },
  burgundy: { background: '#7F1D1D' },
  peach: { background: '#FDBA74', isLight: true },
  orange: { background: '#F97316' },
  yellow: { background: '#FACC15', isLight: true },
  green: { background: '#22C55E' },
  blue: { background: '#3B82F6' },
  lavender: { background: '#C084FC' },
  purple: { background: '#9333EA' },
  mix: {
    background: 'conic-gradient(from 0deg, #F472B6, #FACC15, #22C55E, #3B82F6, #A855F7, #F472B6)',
  },
};

export interface BouquetFacetsSelectorProps {
  facets: CatalogFacetItem[];
  selectedFacetIds: string[];
  onChange: (nextFacetIds: string[]) => void;
  disabled?: boolean;
}

export const BouquetFacetsSelector: React.FC<BouquetFacetsSelectorProps> = ({
  facets,
  selectedFacetIds,
  onChange,
  disabled = false,
}) => {
  const occasions = facets.filter(f => f.kind.toLowerCase() === 'occasion');
  const flowerTypes = facets.filter(f => f.kind.toLowerCase() === 'flowertype');
  const colors = facets.filter(f => f.kind.toLowerCase() === 'color');

  const toggleFacet = (id: string) => {
    if (disabled) return;
    const exists = selectedFacetIds.includes(id);
    const next = exists
      ? selectedFacetIds.filter(item => item !== id)
      : [...selectedFacetIds, id];
    onChange(next);
  };

  const countSelected = (list: CatalogFacetItem[]) =>
    list.filter(item => selectedFacetIds.includes(item.id)).length;

  return (
    <div className="space-y-4 rounded-2xl border border-[#481A3F] bg-[#1B0918]/80 p-4">
      <div className="flex items-center justify-between gap-2 border-b border-[#3E1638] pb-2.5">
        <div>
          <h3 className="text-sm font-semibold text-white">Фільтри каталогу</h3>
          <p className="text-[11px] text-white/50">
            Оберіть подію, тип квітів і кольорову гаму, щоб покупці знаходили букет у фільтрах
          </p>
        </div>
        {selectedFacetIds.length > 0 && (
          <button
            type="button"
            disabled={disabled}
            onClick={() => onChange([])}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#522149] px-2.5 py-1 text-[11px] font-medium text-[#F5B2E2] hover:border-[#F5B2E2] disabled:opacity-50"
          >
            <RotateCcw className="h-3 w-3" />
            Скинути ({selectedFacetIds.length})
          </button>
        )}
      </div>

      {/* 1. Occasions */}
      <div role="group" aria-label="Подія">
        <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#FFD7F1]">
          <Sparkles className="h-3.5 w-3.5 text-[#F5B2E2]" />
          <span>Подія</span>
          {countSelected(occasions) > 0 && (
            <span className="rounded-full bg-[#F5B2E2] px-1.5 py-0.2 text-[10px] font-bold text-[#1E0B1A]">
              {countSelected(occasions)}
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {occasions.map(facet => {
            const selected = selectedFacetIds.includes(facet.id);
            return (
              <button
                key={facet.id}
                type="button"
                disabled={disabled}
                aria-pressed={selected}
                onClick={() => toggleFacet(facet.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-all disabled:opacity-50 ${
                  selected
                    ? 'border-[#F5B2E2] bg-[#F5B2E2] text-[#1E0B1A] font-semibold'
                    : 'border-[#522149] bg-[#240D20] text-white/80 hover:border-[#F5B2E2]/60 hover:text-white'
                }`}
              >
                {selected && <Check className="h-3 w-3 stroke-[3]" />}
                <span>{facet.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Flower Types */}
      <div role="group" aria-label="Тип квітів">
        <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#FFD7F1]">
          <Flower2 className="h-3.5 w-3.5 text-[#F5B2E2]" />
          <span>Квіти</span>
          {countSelected(flowerTypes) > 0 && (
            <span className="rounded-full bg-[#F5B2E2] px-1.5 py-0.2 text-[10px] font-bold text-[#1E0B1A]">
              {countSelected(flowerTypes)}
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {flowerTypes.map(facet => {
            const selected = selectedFacetIds.includes(facet.id);
            return (
              <button
                key={facet.id}
                type="button"
                disabled={disabled}
                aria-pressed={selected}
                onClick={() => toggleFacet(facet.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-all disabled:opacity-50 ${
                  selected
                    ? 'border-[#F5B2E2] bg-[#F5B2E2] text-[#1E0B1A] font-semibold'
                    : 'border-[#522149] bg-[#240D20] text-white/80 hover:border-[#F5B2E2]/60 hover:text-white'
                }`}
              >
                {selected && <Check className="h-3 w-3 stroke-[3]" />}
                <span>{facet.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Colors */}
      <div role="group" aria-label="Кольорова гама">
        <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#FFD7F1]">
          <Palette className="h-3.5 w-3.5 text-[#F5B2E2]" />
          <span>Колір</span>
          {countSelected(colors) > 0 && (
            <span className="rounded-full bg-[#F5B2E2] px-1.5 py-0.2 text-[10px] font-bold text-[#1E0B1A]">
              {countSelected(colors)}
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {colors.map(facet => {
            const selected = selectedFacetIds.includes(facet.id);
            const swatch = COLOR_SWATCH_MAP[facet.slug.toLowerCase()] ?? {
              background: '#D1D5DB',
              isLight: true,
            };
            return (
              <button
                key={facet.id}
                type="button"
                disabled={disabled}
                aria-pressed={selected}
                onClick={() => toggleFacet(facet.id)}
                className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-medium transition-all disabled:opacity-50 ${
                  selected
                    ? 'border-[#F5B2E2] bg-[#F5B2E2]/20 text-[#F5B2E2] ring-1 ring-[#F5B2E2]'
                    : 'border-[#522149] bg-[#240D20] text-white/80 hover:border-[#F5B2E2]/60 hover:text-white'
                }`}
              >
                <span
                  style={{ background: swatch.background }}
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                    swatch.border ? 'border border-black/25' : ''
                  }`}
                >
                  {selected && (
                    <Check
                      className={`h-2.5 w-2.5 stroke-[3] ${
                        swatch.isLight ? 'text-[#1E0B1A]' : 'text-white'
                      }`}
                    />
                  )}
                </span>
                <span>{facet.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

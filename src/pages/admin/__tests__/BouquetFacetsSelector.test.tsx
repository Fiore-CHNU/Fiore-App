import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { BouquetFacetsSelector } from '../BouquetFacetsSelector';
import type { CatalogFacetItem } from '../../../types/catalog';

const MOCK_FACETS: CatalogFacetItem[] = [
  { id: 'occ-1', kind: 'occasion', slug: 'wedding', name: 'Весілля' },
  { id: 'occ-2', kind: 'occasion', slug: 'romantic', name: 'Романтика' },
  { id: 'fl-1', kind: 'flowerType', slug: 'roses', name: 'Троянди' },
  { id: 'fl-2', kind: 'flowerType', slug: 'peonies', name: 'Півонії' },
  { id: 'col-1', kind: 'color', slug: 'red', name: 'Червоний' },
  { id: 'col-2', kind: 'color', slug: 'pastel', name: 'Пастельний' },
];

describe('BouquetFacetsSelector component (EAN-533)', () => {
  it('TC-ADMIN-01: groups facets into Occasion, Flowers, and Color sections', () => {
    render(
      <BouquetFacetsSelector
        facets={MOCK_FACETS}
        selectedFacetIds={[]}
        onChange={vi.fn()}
      />
    );
    expect(screen.getByRole('group', { name: 'Подія' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Тип квітів' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Кольорова гама' })).toBeInTheDocument();
  });

  it('TC-ADMIN-02: adds facet ID to selection when clicking unselected chip', () => {
    const onChange = vi.fn();
    render(
      <BouquetFacetsSelector
        facets={MOCK_FACETS}
        selectedFacetIds={['occ-1']}
        onChange={onChange}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Троянди' }));
    expect(onChange).toHaveBeenCalledWith(['occ-1', 'fl-1']);
  });

  it('TC-ADMIN-03: removes facet ID when clicking already selected chip', () => {
    const onChange = vi.fn();
    render(
      <BouquetFacetsSelector
        facets={MOCK_FACETS}
        selectedFacetIds={['occ-1', 'col-1']}
        onChange={onChange}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Червоний' }));
    expect(onChange).toHaveBeenCalledWith(['occ-1']);
  });

  it('TC-ADMIN-04: resets all selected facets when clicking Reset button', () => {
    const onChange = vi.fn();
    render(
      <BouquetFacetsSelector
        facets={MOCK_FACETS}
        selectedFacetIds={['occ-1', 'fl-2', 'col-2']}
        onChange={onChange}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: /Скинути \(3\)/i }));
    expect(onChange).toHaveBeenCalledWith([]);
  });

  it('TC-ADMIN-05: disables all facet buttons when disabled prop is true', () => {
    const onChange = vi.fn();
    render(
      <BouquetFacetsSelector
        facets={MOCK_FACETS}
        selectedFacetIds={[]}
        onChange={onChange}
        disabled
      />
    );
    const btn = screen.getByRole('button', { name: 'Весілля' });
    expect(btn).toBeDisabled();
    fireEvent.click(btn);
    expect(onChange).not.toHaveBeenCalled();
  });
});

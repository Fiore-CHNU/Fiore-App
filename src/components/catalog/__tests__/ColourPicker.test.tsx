import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { ColourPicker } from '../ColourPicker';
import type { CatalogFacetItem } from '../../../types/catalog';

const MOCK_COLORS: CatalogFacetItem[] = [
  { id: 'c1', kind: 'color', slug: 'red', name: 'Червоний' },
  { id: 'c2', kind: 'color', slug: 'pink', name: 'Рожевий' },
  { id: 'c3', kind: 'color', slug: 'white', name: 'Білий' },
  { id: 'c4', kind: 'color', slug: 'pastel', name: 'Пастельний' },
];

describe('ColourPicker component (EAN-517)', () => {
  it('TC-CLR-01: renders all color facets with accessible names', () => {
    render(
      <ColourPicker
        colors={MOCK_COLORS}
        selectedColors={[]}
        onToggleColor={vi.fn()}
      />
    );
    expect(screen.getByRole('button', { name: 'Червоний' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Рожевий' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Білий' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Пастельний' })).toBeInTheDocument();
  });

  it('TC-CLR-02: calls onToggleColor with clicked color slug', () => {
    const onToggle = vi.fn();
    render(
      <ColourPicker
        colors={MOCK_COLORS}
        selectedColors={[]}
        onToggleColor={onToggle}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Червоний' }));
    expect(onToggle).toHaveBeenCalledWith('red');
  });

  it('TC-CLR-03: marks selected colors with aria-pressed="true"', () => {
    render(
      <ColourPicker
        colors={MOCK_COLORS}
        selectedColors={['pink', 'white']}
        onToggleColor={vi.fn()}
      />
    );
    expect(screen.getByRole('button', { name: 'Рожевий' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Білий' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Червоний' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('TC-CLR-04: shows selected count and clear button when colors are selected', () => {
    const onClear = vi.fn();
    render(
      <ColourPicker
        colors={MOCK_COLORS}
        selectedColors={['red', 'pastel']}
        onToggleColor={vi.fn()}
        onClearColors={onClear}
      />
    );
    expect(screen.getByText('Обрано: 2')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Очистити/i }));
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it('TC-CLR-05: hides clear footer when no colors are selected', () => {
    render(
      <ColourPicker
        colors={MOCK_COLORS}
        selectedColors={[]}
        onToggleColor={vi.fn()}
        onClearColors={vi.fn()}
      />
    );
    expect(screen.queryByText(/Обрано:/)).not.toBeInTheDocument();
  });

  it('TC-CLR-06: shows fallback message when colors list is empty', () => {
    render(
      <ColourPicker
        colors={[]}
        selectedColors={[]}
        onToggleColor={vi.fn()}
      />
    );
    expect(screen.getByText(/Кольорові фільтри наразі недоступні/i)).toBeInTheDocument();
  });
});

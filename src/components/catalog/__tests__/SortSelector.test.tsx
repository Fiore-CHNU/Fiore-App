import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { SortSelector } from '../SortSelector';

describe('SortSelector component (US-1.5 / EAN-346)', () => {
  it('TC-SORT-01: displays currently active sort label', () => {
    render(<SortSelector currentSort="newest" onSortChange={vi.fn()} />);
    expect(screen.getByText(/За новизною/)).toBeInTheDocument();
  });

  it('TC-SORT-02: opens dropdown menu with all three sort options on click', () => {
    render(<SortSelector currentSort="newest" onSortChange={vi.fn()} />);
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByText('Ціна: від дешевих до дорогих')).toBeInTheDocument();
    expect(screen.getByText('Ціна: від дорогих до дешевих')).toBeInTheDocument();
  });

  it('TC-SORT-03: invokes onSortChange with priceAscending when selected', () => {
    const onSortChange = vi.fn();
    render(<SortSelector currentSort="newest" onSortChange={onSortChange} />);
    fireEvent.click(screen.getByRole('button'));
    fireEvent.click(screen.getByText('Ціна: від дешевих до дорогих'));
    expect(onSortChange).toHaveBeenCalledWith('priceAscending');
  });

  it('TC-SORT-04: invokes onSortChange with priceDescending when selected', () => {
    const onSortChange = vi.fn();
    render(<SortSelector currentSort="newest" onSortChange={onSortChange} />);
    fireEvent.click(screen.getByRole('button'));
    fireEvent.click(screen.getByText('Ціна: від дорогих до дешевих'));
    expect(onSortChange).toHaveBeenCalledWith('priceDescending');
  });

  it('TC-SORT-05: closes dropdown when Escape key is pressed', () => {
    render(<SortSelector currentSort="newest" onSortChange={vi.fn()} />);
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByText('Ціна: від дешевих до дорогих')).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByText('Ціна: від дешевих до дорогих')).not.toBeInTheDocument();
  });
});

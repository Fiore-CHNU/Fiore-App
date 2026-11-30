import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { DeliverySlotPicker } from '../DeliverySlotPicker';
import type { DeliverySlot } from '../../../types/order';

const MOCK_SLOTS: DeliverySlot[] = [
  {
    scheduledFrom: '2026-11-26T08:00:00+00:00',
    scheduledTo: '2026-11-26T10:00:00+00:00',
    remainingCapacity: 10,
    isAvailable: false,
    feeAmount: 100,
    currency: 'UAH',
  },
  {
    scheduledFrom: '2026-11-26T10:00:00+00:00',
    scheduledTo: '2026-11-26T12:00:00+00:00',
    remainingCapacity: 0,
    isAvailable: false,
    feeAmount: 100,
    currency: 'UAH',
  },
  {
    scheduledFrom: '2026-11-26T12:00:00+00:00',
    scheduledTo: '2026-11-26T14:00:00+00:00',
    remainingCapacity: 2,
    isAvailable: true,
    feeAmount: 100,
    currency: 'UAH',
  },
  {
    scheduledFrom: '2026-11-26T14:00:00+00:00',
    scheduledTo: '2026-11-26T16:00:00+00:00',
    remainingCapacity: 8,
    isAvailable: true,
    feeAmount: 100,
    currency: 'UAH',
  },
];

describe('DeliverySlotPicker component (US-4.3 / EAN-384)', () => {
  it('TC-SLOT-01: renders quick date chips for Today and Tomorrow', () => {
    render(
      <DeliverySlotPicker
        selectedDate="2026-11-26"
        onDateChange={vi.fn()}
        slots={MOCK_SLOTS}
        selectedSlot={null}
        onSlotSelect={vi.fn()}
        isLoading={false}
        error={null}
        onRetry={vi.fn()}
      />
    );
    expect(screen.getByText('Сьогодні')).toBeInTheDocument();
    expect(screen.getByText('Завтра')).toBeInTheDocument();
  });

  it('TC-SLOT-02: disables unavailable and full slots and displays correct badges', () => {
    render(
      <DeliverySlotPicker
        selectedDate="2026-11-26"
        onDateChange={vi.fn()}
        slots={MOCK_SLOTS}
        selectedSlot={null}
        onSlotSelect={vi.fn()}
        isLoading={false}
        error={null}
        onRetry={vi.fn()}
      />
    );
    const radios = screen.getAllByRole('radio');
    expect(radios[0]).toBeDisabled();
    expect(radios[1]).toBeDisabled();
    expect(screen.getByText('Недоступно')).toBeInTheDocument();
    expect(screen.getByText('Заповнено')).toBeInTheDocument();
  });

  it('TC-SLOT-03: shows low-capacity urgency badge when remainingCapacity <= 3', () => {
    render(
      <DeliverySlotPicker
        selectedDate="2026-11-26"
        onDateChange={vi.fn()}
        slots={MOCK_SLOTS}
        selectedSlot={null}
        onSlotSelect={vi.fn()}
        isLoading={false}
        error={null}
        onRetry={vi.fn()}
      />
    );
    expect(screen.getByText(/Залишилось 2 місця/i)).toBeInTheDocument();
    expect(screen.getByText('Доступно')).toBeInTheDocument();
  });

  it('TC-SLOT-04: calls onSlotSelect when clicking an available slot', () => {
    const onSlotSelect = vi.fn();
    render(
      <DeliverySlotPicker
        selectedDate="2026-11-26"
        onDateChange={vi.fn()}
        slots={MOCK_SLOTS}
        selectedSlot={null}
        onSlotSelect={onSlotSelect}
        isLoading={false}
        error={null}
        onRetry={vi.fn()}
      />
    );
    const radios = screen.getAllByRole('radio');
    fireEvent.click(radios[2]);
    expect(onSlotSelect).toHaveBeenCalledWith(MOCK_SLOTS[2]);
  });

  it('TC-SLOT-05: shows loading indicator when isLoading is true', () => {
    render(
      <DeliverySlotPicker
        selectedDate="2026-11-26"
        onDateChange={vi.fn()}
        slots={[]}
        selectedSlot={null}
        onSlotSelect={vi.fn()}
        isLoading
        error={null}
        onRetry={vi.fn()}
      />
    );
    expect(screen.getByText(/Завантаження доступних інтервалів/i)).toBeInTheDocument();
  });

  it('TC-SLOT-06: displays error state with working Retry button', () => {
    const onRetry = vi.fn();
    render(
      <DeliverySlotPicker
        selectedDate="2026-11-26"
        onDateChange={vi.fn()}
        slots={[]}
        selectedSlot={null}
        onSlotSelect={vi.fn()}
        isLoading={false}
        error="Помилка мережі"
        onRetry={onRetry}
      />
    );
    expect(screen.getByText('Помилка мережі')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Спробувати ще раз/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

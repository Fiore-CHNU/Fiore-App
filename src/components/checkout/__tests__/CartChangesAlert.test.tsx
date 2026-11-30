import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { CartChangesAlert } from '../CartChangesAlert';
import type { CartItem } from '../../../types/cart';

const ITEM_PRICE_CHANGED: CartItem = {
  product: {
    id: 'p1',
    sku: 'FIO-001',
    name: 'Peony Noir',
    price: 2000,
    currency: 'UAH',
    imageUrl: null,
    isAvailable: true,
  },
  quantity: 1,
  acceptedUnitPrice: 1800,
  priceChanged: true,
  lineTotal: 2000,
};

const ITEM_UNAVAILABLE: CartItem = {
  product: {
    id: 'p2',
    sku: 'FIO-002',
    name: 'White Orchid',
    price: 1500,
    currency: 'UAH',
    imageUrl: null,
    isAvailable: false,
  },
  quantity: 1,
  acceptedUnitPrice: 1500,
  priceChanged: false,
  lineTotal: 1500,
};

describe('CartChangesAlert component (US-4.5 / EAN-394)', () => {
  it('TC-CART-01: renders nothing when cart has no conflicts or blockers', () => {
    const { container } = render(
      <CartChangesAlert
        items={[{ ...ITEM_PRICE_CHANGED, priceChanged: false }]}
        hasPriceChanges={false}
        hasUnavailableItems={false}
        meetsMinimumOrder
        minimumOrderAmount={500}
        totalAmount={1800}
        isSyncing={false}
        onAcceptPrices={vi.fn()}
        onRemoveUnavailable={vi.fn()}
      />
    );
    expect(container.firstChild).toBeNull();
  });

  it('TC-CART-02: displays price change diff and triggers onAcceptPrices on click', () => {
    const onAcceptPrices = vi.fn();
    render(
      <CartChangesAlert
        items={[ITEM_PRICE_CHANGED]}
        hasPriceChanges
        hasUnavailableItems={false}
        meetsMinimumOrder
        minimumOrderAmount={500}
        totalAmount={2000}
        isSyncing={false}
        onAcceptPrices={onAcceptPrices}
        onRemoveUnavailable={vi.fn()}
      />
    );
    expect(screen.getByText('Оновлення цін')).toBeInTheDocument();
    expect(screen.getByText('Peony Noir')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Підтвердити нові ціни/i }));
    expect(onAcceptPrices).toHaveBeenCalledTimes(1);
  });

  it('TC-CART-03: displays unavailable items and triggers onRemoveUnavailable on click', () => {
    const onRemoveUnavailable = vi.fn();
    render(
      <CartChangesAlert
        items={[ITEM_UNAVAILABLE]}
        hasPriceChanges={false}
        hasUnavailableItems
        meetsMinimumOrder
        minimumOrderAmount={500}
        totalAmount={1500}
        isSyncing={false}
        onAcceptPrices={vi.fn()}
        onRemoveUnavailable={onRemoveUnavailable}
      />
    );
    expect(screen.getByText('White Orchid')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Видалити недоступні/i }));
    expect(onRemoveUnavailable).toHaveBeenCalledTimes(1);
  });

  it('TC-CART-04: shows insufficient quantity conflict and calls onAdjustQuantity', () => {
    const onAdjustQuantity = vi.fn();
    render(
      <CartChangesAlert
        items={[{ ...ITEM_PRICE_CHANGED, priceChanged: false }]}
        conflictItems={[
          { productId: 'p1', name: 'Peony Noir', reason: 'insufficientQuantity', quantityAvailable: 2 },
        ]}
        hasPriceChanges={false}
        hasUnavailableItems={false}
        meetsMinimumOrder
        minimumOrderAmount={500}
        totalAmount={2000}
        isSyncing={false}
        onAcceptPrices={vi.fn()}
        onRemoveUnavailable={vi.fn()}
        onAdjustQuantity={onAdjustQuantity}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: /Встановити 2 шт\./i }));
    expect(onAdjustQuantity).toHaveBeenCalledWith('p1', 2);
  });

  it('TC-CART-05: shows minimum order progress bar when totalAmount < minimumOrderAmount', () => {
    render(
      <CartChangesAlert
        items={[{ ...ITEM_PRICE_CHANGED, priceChanged: false }]}
        hasPriceChanges={false}
        hasUnavailableItems={false}
        meetsMinimumOrder={false}
        minimumOrderAmount={500}
        totalAmount={350}
        isSyncing={false}
        onAcceptPrices={vi.fn()}
        onRemoveUnavailable={vi.fn()}
      />
    );
    expect(screen.getByText(/Мінімальна сума замовлення/i)).toBeInTheDocument();
    expect(screen.getByText(/ще ₴150/i)).toBeInTheDocument();
  });
});

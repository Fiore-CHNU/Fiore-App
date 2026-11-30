import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { ProductCard } from '../ProductCard';
import { CartContext } from '../../../context/cart-context';
import type { CartContextType } from '../../../types/cart';
import type { CatalogProductItem } from '../../../types/catalog';

const AVAILABLE_PRODUCT: CatalogProductItem = {
  id: 'prod-1',
  sku: 'FIO-001',
  name: 'Endless Flora Noir',
  price: 1800,
  currency: '₴',
  imageUrl: 'https://example.com/bouquet.jpg',
  isAvailable: true,
};

const UNAVAILABLE_PRODUCT: CatalogProductItem = {
  ...AVAILABLE_PRODUCT,
  id: 'prod-2',
  sku: 'FIO-002',
  name: 'Sold Out Rose',
  isAvailable: false,
};

const createMockCart = (qty = 0): CartContextType => ({
  items: [],
  serverCart: null,
  totalCount: qty,
  totalAmount: 0,
  deliveryFeeAmount: 0,
  grandTotalAmount: 0,
  minimumOrderAmount: 500,
  meetsMinimumOrder: true,
  hasPriceChanges: false,
  hasUnavailableItems: false,
  isSyncing: false,
  error: null,
  clearError: vi.fn(),
  addToCart: vi.fn().mockResolvedValue(undefined),
  removeFromCart: vi.fn().mockResolvedValue(undefined),
  updateQuantity: vi.fn().mockResolvedValue(undefined),
  clearCart: vi.fn().mockResolvedValue(undefined),
  acceptPrices: vi.fn().mockResolvedValue(undefined),
  refreshCart: vi.fn().mockResolvedValue(null),
  restoreItems: vi.fn().mockResolvedValue(undefined),
  forgetCart: vi.fn(),
  getItemQuantity: () => qty,
  isCartOpen: false,
  setIsCartOpen: vi.fn(),
});

describe('ProductCard component (US-1.1, US-3.1 / EAN-336, EAN-363)', () => {
  it('TC-CARD-01: displays bouquet name and formatted price', () => {
    render(
      <CartContext.Provider value={createMockCart(0)}>
        <ProductCard product={AVAILABLE_PRODUCT} />
      </CartContext.Provider>
    );
    expect(screen.getByText('Endless Flora Noir')).toBeInTheDocument();
    expect(screen.getByText(/1\s*800/)).toBeInTheDocument();
  });

  it('TC-CARD-02: calls onAddToCart when clicking Add to Cart on available product', () => {
    const onAddToCart = vi.fn();
    render(
      <CartContext.Provider value={createMockCart(0)}>
        <ProductCard product={AVAILABLE_PRODUCT} onAddToCart={onAddToCart} />
      </CartContext.Provider>
    );
    fireEvent.click(screen.getByRole('button'));
    expect(onAddToCart).toHaveBeenCalledWith(AVAILABLE_PRODUCT);
  });

  it('TC-CARD-03 (TC-3.1-2): shows unavailable badge and disables Add to Cart when out of stock', () => {
    const onAddToCart = vi.fn();
    render(
      <CartContext.Provider value={createMockCart(0)}>
        <ProductCard product={UNAVAILABLE_PRODUCT} onAddToCart={onAddToCart} />
      </CartContext.Provider>
    );
    expect(screen.getAllByText('Немає в наявності').length).toBeGreaterThanOrEqual(1);
    const btn = screen.getByRole('button');
    expect(btn).toBeDisabled();
    fireEvent.click(btn);
    expect(onAddToCart).not.toHaveBeenCalled();
  });

  it('TC-CARD-04: shows in-cart quantity badge when product is already in cart', () => {
    render(
      <CartContext.Provider value={createMockCart(3)}>
        <ProductCard product={AVAILABLE_PRODUCT} />
      </CartContext.Provider>
    );
    expect(screen.getByTitle('У кошику: 3 шт.')).toBeInTheDocument();
  });

  it('TC-CARD-05: calls onSelectProduct when clicking the product card', () => {
    const onSelect = vi.fn();
    render(
      <CartContext.Provider value={createMockCart(0)}>
        <ProductCard product={AVAILABLE_PRODUCT} onSelectProduct={onSelect} />
      </CartContext.Provider>
    );
    fireEvent.click(screen.getByText('Endless Flora Noir'));
    expect(onSelect).toHaveBeenCalledWith(AVAILABLE_PRODUCT);
  });
});

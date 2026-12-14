import { beforeEach, describe, expect, it } from 'vitest';
import { ApiError, formatSlotTime, formatUah } from '../http';
import {
  cartSessionStore,
  normalizePhoneInput,
  orderSessionStore,
  PHONE_PATTERN,
} from '../orderApi';

describe('HTTP & Order API utilities (US-3.2, US-4.1)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('TC-HTTP-01: formatUah formats Ukrainian hryvnia amounts with ₴ symbol', () => {
    expect(formatUah(1500)).toContain('₴');
    expect(formatUah(1500)).toContain('500');
    expect(formatUah(0)).toBe('₴0');
  });

  it('TC-HTTP-02: formatSlotTime converts UTC ISO timestamp to Kyiv HH:mm time', () => {
    const formatted = formatSlotTime('2026-11-26T08:00:00+00:00');
    expect(formatted).toMatch(/10:00/);
  });

  it('TC-HTTP-03: ApiError extracts business error code from response body', () => {
    const err = new ApiError(409, { error: 'PriceChanged' });
    expect(err.status).toBe(409);
    expect(err.code).toBe('PriceChanged');
    expect(err.fieldErrors).toEqual({});
  });

  it('TC-HTTP-04: ApiError extracts ASP.NET validation fieldErrors', () => {
    const err = new ApiError(400, {
      errors: { ContactPhone: ['Invalid phone'] },
    });
    expect(err.code).toBeUndefined();
    expect(err.fieldErrors.ContactPhone).toEqual(['Invalid phone']);
  });

  it('TC-PHONE-01: PHONE_PATTERN accepts valid +380XXXXXXXXX Ukrainian numbers', () => {
    expect(PHONE_PATTERN.test('+380971234567')).toBe(true);
    expect(PHONE_PATTERN.test('+380501112233')).toBe(true);
  });

  it('TC-PHONE-02: PHONE_PATTERN rejects incomplete or non-UA numbers', () => {
    expect(PHONE_PATTERN.test('+38097123')).toBe(false);
    expect(PHONE_PATTERN.test('0971234567')).toBe(false);
    expect(PHONE_PATTERN.test('+447911123456')).toBe(false);
  });

  it('TC-PHONE-03: normalizePhoneInput converts leading 0 to +380 format', () => {
    expect(normalizePhoneInput('0971234567')).toBe('+380971234567');
  });

  it('TC-PHONE-04: normalizePhoneInput strips non-digits and caps at 12 digits', () => {
    expect(normalizePhoneInput('+380 (67) 555-44-33-999')).toBe('+380675554433');
  });

  it('TC-STORE-01: cartSessionStore persists and clears guest cart session', () => {
    const session = { cartId: 'cart-1', sessionToken: 'tok-abc' };
    cartSessionStore.write(session);
    expect(cartSessionStore.read()).toEqual(session);

    cartSessionStore.write(null);
    expect(cartSessionStore.read()).toBeNull();
  });

  it('TC-STORE-02: orderSessionStore stores multiple order sessions by orderId', () => {
    const orderA = {
      orderId: 'ord-1',
      orderNumber: 'FIO-0001',
      trackingCode: 'trk-1',
      sessionToken: 'tok-1',
      createdAt: '2026-11-26T10:00:00Z',
    };
    orderSessionStore.write(orderA);
    expect(orderSessionStore.read('ord-1')).toEqual(orderA);
    expect(orderSessionStore.read('ord-missing')).toBeNull();
  });
});

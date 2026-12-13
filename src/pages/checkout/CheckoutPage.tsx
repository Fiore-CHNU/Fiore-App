import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronDown, ChevronUp, Loader2, Lock, ShoppingBag } from 'lucide-react';
import { useCart } from '../../hooks/useCart';
import { ApiError, formatUah } from '../../services/http';
import { orderApi, orderSessionStore, PHONE_PATTERN } from '../../services/orderApi';
import type { CheckoutConflictItem, DeliverySlot } from '../../types/order';
import { Section } from '../../components/checkout/FormField';
import { CartChangesAlert } from '../../components/checkout/CartChangesAlert';
import { CustomerFormSection } from '../../components/checkout/CustomerFormSection';
import { DeliverySlotPicker } from '../../components/checkout/DeliverySlotPicker';
import { GreetingCardSection } from '../../components/checkout/GreetingCardSection';
import { RecipientAddressSection } from '../../components/checkout/RecipientAddressSection';

/** Delivery is only within the city (US-4.2); must match the backend `Delivery:ServiceCities`. */
const SERVICE_CITY = 'Чернівці';
const CARD_LIMIT = 250;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface FormState {
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  recipientIsCustomer: boolean;
  recipientName: string;
  recipientPhone: string;
  street: string;
  building: string;
  apartment: string;
  deliveryNotes: string;
  callBeforeDelivery: boolean;
  withCard: boolean;
  cardMessage: string;
}

type FieldErrors = Partial<Record<keyof FormState | 'slot', string>>;

const initialForm: FormState = {
  contactName: '',
  contactPhone: '+380',
  contactEmail: '',
  recipientIsCustomer: false,
  recipientName: '',
  recipientPhone: '+380',
  street: '',
  building: '',
  apartment: '',
  deliveryNotes: '',
  callBeforeDelivery: false,
  withCard: false,
  cardMessage: '',
};

const PHONE_MESSAGE = 'Введіть телефон у форматі +380XXXXXXXXX';

const validate = (form: FormState, slot: DeliverySlot | null): FieldErrors => {
  const errors: FieldErrors = {};
  if (!form.contactName.trim()) errors.contactName = 'Вкажіть ім’я';
  if (!PHONE_PATTERN.test(form.contactPhone)) errors.contactPhone = PHONE_MESSAGE;
  if (!EMAIL_PATTERN.test(form.contactEmail.trim())) errors.contactEmail = 'Вкажіть коректний email';
  if (!form.recipientIsCustomer) {
    if (!form.recipientName.trim()) errors.recipientName = 'Вкажіть ім’я одержувача';
    if (!PHONE_PATTERN.test(form.recipientPhone)) errors.recipientPhone = PHONE_MESSAGE;
  }
  if (!form.street.trim()) errors.street = 'Вкажіть вулицю';
  if (!form.building.trim()) errors.building = 'Вкажіть будинок';
  if (!slot) errors.slot = 'Оберіть інтервал доставки';
  if (form.withCard && form.cardMessage.length > CARD_LIMIT) errors.cardMessage = `Не більше ${CARD_LIMIT} символів`;
  return errors;
};

/** Maps ASP.NET validation keys (e.g. "ContactPhone") to form fields. */
const mapServerErrors = (fieldErrors: Record<string, string[]>): FieldErrors => {
  const mapped: FieldErrors = {};
  const known: (keyof FormState)[] = ['contactName', 'contactPhone', 'contactEmail', 'recipientName', 'recipientPhone', 'street', 'building', 'apartment', 'deliveryNotes', 'cardMessage'];
  for (const [key, messages] of Object.entries(fieldErrors)) {
    const normalized = key.charAt(0).toLowerCase() + key.slice(1);
    const field = known.find(candidate => candidate === normalized);
    const message = messages[0] ?? 'Перевірте значення';
    if (field) mapped[field] = /phone/i.test(field) ? PHONE_MESSAGE : message;
    else if (normalized === 'city') mapped.street = 'Доставка можлива лише в межах міста';
    else if (normalized.startsWith('scheduled')) mapped.slot = 'Оберіть інший інтервал';
  }
  return mapped;
};

const todayIso = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Kyiv' });

export const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const cart = useCart();
  const { refreshCart, serverCart, items } = cart;

  const [form, setForm] = useState<FormState>(initialForm);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [date, setDate] = useState<string>('');
  const [slots, setSlots] = useState<DeliverySlot[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(true);
  const [slotsError, setSlotsError] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<DeliverySlot | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);
  const [conflictItems, setConflictItems] = useState<CheckoutConflictItem[]>([]);
  const [cartLoaded, setCartLoaded] = useState(false);
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);

  const loadSlots = useCallback(async (requestedDate?: string) => {
    setSlotsLoading(true);
    setSlotsError(null);
    try {
      const response = await orderApi.slots(requestedDate);
      setDate(response.date);
      setSlots(response.slots);
      setSelectedSlot(current => response.slots.find(slot => slot.isAvailable && slot.scheduledFrom === current?.scheduledFrom) ?? null);
    } catch {
      setSlotsError('Не вдалося завантажити інтервали доставки. Спробуйте ще раз.');
      setSlots([]);
    } finally {
      setSlotsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshCart().finally(() => setCartLoaded(true));
    void loadSlots();
  }, [refreshCart, loadSlots]);

  const update = <K extends keyof FormState>(field: K, value: FormState[K]) => {
    setForm(current => ({ ...current, [field]: value }));
    setErrors(current => ({ ...current, [field]: undefined }));
  };

  const blockers = useMemo(() => {
    const list: string[] = [];
    if (cart.hasUnavailableItems) list.push('У кошику є букети, яких немає в наявності. Видаліть їх, щоб продовжити.');
    if (cart.hasPriceChanges) list.push('Ціни деяких букетів змінилися. Підтвердіть нові ціни, щоб продовжити.');
    if (!cart.meetsMinimumOrder) list.push(`Мінімальна сума замовлення — ${formatUah(cart.minimumOrderAmount)}.`);
    return list;
  }, [cart.hasUnavailableItems, cart.hasPriceChanges, cart.meetsMinimumOrder, cart.minimumOrderAmount]);

  const handleConflict = async (error: ApiError) => {
    const body = error.body as { items?: CheckoutConflictItem[] } | undefined;
    setConflictItems(body?.items ?? []);
    switch (error.code) {
      case 'PriceChanged':
        setBanner('Поки ви оформлювали замовлення, ціни змінилися. Перевірте нову суму й підтвердіть її.');
        await refreshCart();
        break;
      case 'ProductNotAvailable':
        setBanner('Деяких букетів уже немає в наявності. Видаліть їх із кошика, щоб продовжити.');
        await refreshCart();
        break;
      case 'QuantityExceedsAvailability':
        setBanner('Такої кількості деяких букетів уже немає. Зменште кількість у кошику.');
        await refreshCart();
        break;
      case 'DeliverySlotUnavailable':
        setBanner(null);
        setErrors(current => ({ ...current, slot: 'Цей інтервал уже недоступний. Оберіть інший.' }));
        setSelectedSlot(null);
        await loadSlots(date || undefined);
        break;
      case 'MinimumOrderNotMet':
        setBanner(`Мінімальна сума замовлення — ${formatUah(cart.minimumOrderAmount)}.`);
        await refreshCart();
        break;
      default:
        setBanner('Не вдалося оформити замовлення. Спробуйте ще раз.');
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBanner(null);
    setConflictItems([]);
    const clientErrors = validate(form, selectedSlot);
    setErrors(clientErrors);
    if (Object.values(clientErrors).some(Boolean)) {
      document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }
    if (!serverCart || blockers.length > 0 || !selectedSlot) return;

    setSubmitting(true);
    try {
      const order = await orderApi.checkout(serverCart.sessionToken, {
        cartId: serverCart.id,
        contactName: form.contactName.trim(),
        contactEmail: form.contactEmail.trim(),
        contactPhone: form.contactPhone,
        recipientName: (form.recipientIsCustomer ? form.contactName : form.recipientName).trim(),
        recipientPhone: form.recipientIsCustomer ? form.contactPhone : form.recipientPhone,
        city: SERVICE_CITY,
        street: form.street.trim(),
        building: form.building.trim(),
        apartment: form.apartment.trim() || undefined,
        deliveryNotes: form.deliveryNotes.trim() || undefined,
        scheduledFrom: selectedSlot.scheduledFrom,
        scheduledTo: selectedSlot.scheduledTo,
        cardMessage: form.withCard && form.cardMessage.trim() ? form.cardMessage.trim() : undefined,
        callBeforeDelivery: form.callBeforeDelivery,
      });
      orderSessionStore.write({
        orderId: order.orderId,
        orderNumber: order.orderNumber,
        trackingCode: order.trackingCode,
        sessionToken: serverCart.sessionToken,
        createdAt: order.createdAt,
      });
      cart.forgetCart();
      navigate(`/order/${order.orderId}/payment`);
    } catch (error) {
      if (error instanceof ApiError && error.status === 400 && Object.keys(error.fieldErrors).length > 0) {
        setErrors(mapServerErrors(error.fieldErrors));
        setBanner('Перевірте виділені поля.');
      } else if (error instanceof ApiError && error.status === 409) {
        await handleConflict(error);
      } else if (error instanceof ApiError && (error.status === 403 || error.status === 404 || error.code === 'CartInactive')) {
        cart.forgetCart();
        setBanner('Кошик застарів. Додайте букети ще раз.');
      } else {
        setBanner('Не вдалося з’єднатися із сервером. Перевірте інтернет і спробуйте ще раз.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (!cartLoaded && items.length === 0) {
    return (
      <main className="flex justify-center px-4 py-24 text-white/60">
        <Loader2 className="h-6 w-6 animate-spin" aria-label="Завантаження кошика" />
      </main>
    );
  }

  if (items.length === 0 && !submitting) {
    return (
      <main className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
        <ShoppingBag className="mb-4 h-10 w-10 text-[#F5B2E2]/70" />
        <h1 className="mb-2 font-serif text-2xl">Кошик порожній</h1>
        <p className="mb-6 text-sm text-white/60">Оберіть букет у каталозі, щоб оформити замовлення.</p>
        <Link to="/catalog" className="rounded-full bg-[#F5B2E2] px-6 py-2.5 text-sm font-semibold text-[#1E0B1A] hover:bg-[#FDBDE9]">
          До каталогу
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1200px] overflow-x-clip px-4 pt-6 pb-28 sm:px-8 sm:pt-8 lg:py-12">
      <Link to="/catalog" className="mb-4 sm:mb-6 inline-flex items-center gap-2 text-sm text-white/60 hover:text-[#F5B2E2]">
        <ArrowLeft className="h-4 w-4" /> До каталогу
      </Link>
      <h1 className="mb-5 sm:mb-8 font-serif text-2xl sm:text-4xl">Оформлення замовлення</h1>

      {/* Collapsible mobile order summary at top (NFR-01) */}
      <div className="mb-5 rounded-2xl border border-[#431A3B] bg-[#2B1127] lg:hidden">
        <button
          type="button"
          onClick={() => setMobileSummaryOpen(open => !open)}
          aria-expanded={mobileSummaryOpen}
          className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left"
        >
          <span className="flex items-center gap-2 text-sm font-medium text-white">
            <ShoppingBag className="h-4 w-4 text-[#F5B2E2]" />
            <span>Ваше замовлення ({cart.totalCount} шт.)</span>
          </span>
          <span className="flex items-center gap-2">
            <span className="text-base font-bold text-[#F5B2E2]">{formatUah(cart.grandTotalAmount)}</span>
            {mobileSummaryOpen ? (
              <ChevronUp className="h-4 w-4 text-white/60" />
            ) : (
              <ChevronDown className="h-4 w-4 text-white/60" />
            )}
          </span>
        </button>

        {mobileSummaryOpen && (
          <div className="border-t border-[#431A3B] px-4 pb-4 pt-2">
            <ul className="divide-y divide-[#3A1734]">
              {items.map(item => (
                <li key={item.product.id} className="flex items-start justify-between gap-3 py-2 text-xs">
                  <span className="min-w-0 truncate text-white/90">
                    {item.product.name} <span className="text-white/50">× {item.quantity}</span>
                  </span>
                  <span className="shrink-0 font-semibold text-[#FFD7F1]">{formatUah(item.lineTotal)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-2 flex justify-between border-t border-[#431A3B] pt-2 text-xs text-white/70">
              <span>Доставка</span>
              <span className="text-white">
                {cart.deliveryFeeAmount === 0 && cart.totalAmount > 0 ? 'Безкоштовно' : formatUah(cart.deliveryFeeAmount)}
              </span>
            </div>
          </div>
        )}
      </div>

      <form
        id="checkout-form"
        onSubmit={handleSubmit}
        noValidate
        className="grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-[1fr_380px] lg:items-start"
      >
        <div className="flex min-w-0 flex-col gap-5 sm:gap-6">
          <Section step={1} title="Замовник">
            <CustomerFormSection
              contactName={form.contactName}
              onContactNameChange={val => update('contactName', val)}
              contactPhone={form.contactPhone}
              onContactPhoneChange={val => update('contactPhone', val)}
              contactEmail={form.contactEmail}
              onContactEmailChange={val => update('contactEmail', val)}
              errors={{
                contactName: errors.contactName,
                contactPhone: errors.contactPhone,
                contactEmail: errors.contactEmail,
              }}
            />
          </Section>

          <Section step={2} title="Одержувач і адреса">
            <RecipientAddressSection
              recipientIsCustomer={form.recipientIsCustomer}
              onRecipientIsCustomerChange={val => update('recipientIsCustomer', val)}
              recipientName={form.recipientName}
              onRecipientNameChange={val => update('recipientName', val)}
              recipientPhone={form.recipientPhone}
              onRecipientPhoneChange={val => update('recipientPhone', val)}
              city={SERVICE_CITY}
              street={form.street}
              onStreetChange={val => update('street', val)}
              building={form.building}
              onBuildingChange={val => update('building', val)}
              apartment={form.apartment}
              onApartmentChange={val => update('apartment', val)}
              deliveryNotes={form.deliveryNotes}
              onDeliveryNotesChange={val => update('deliveryNotes', val)}
              callBeforeDelivery={form.callBeforeDelivery}
              onCallBeforeDeliveryChange={val => update('callBeforeDelivery', val)}
              contactName={form.contactName}
              contactPhone={form.contactPhone}
              errors={{
                recipientName: errors.recipientName,
                recipientPhone: errors.recipientPhone,
                street: errors.street,
                building: errors.building,
                apartment: errors.apartment,
                deliveryNotes: errors.deliveryNotes,
              }}
            />
          </Section>

          <Section step={3} title="Дата й час доставки">
            <DeliverySlotPicker
              selectedDate={date || todayIso()}
              onDateChange={newDate => {
                setDate(newDate);
                setSelectedSlot(null);
                void loadSlots(newDate);
              }}
              slots={slots}
              selectedSlot={selectedSlot}
              onSlotSelect={slot => {
                setSelectedSlot(slot);
                setErrors(current => ({ ...current, slot: undefined }));
              }}
              isLoading={slotsLoading}
              error={slotsError}
              onRetry={() => void loadSlots(date || undefined)}
              validationError={errors.slot}
            />
          </Section>

          <Section step={4} title="Листівка">
            <GreetingCardSection
              withCard={form.withCard}
              onWithCardChange={checked => update('withCard', checked)}
              cardMessage={form.cardMessage}
              onCardMessageChange={msg => update('cardMessage', msg)}
              error={errors.cardMessage}
            />
          </Section>
        </div>

        <aside className="rounded-2xl border border-[#431A3B] bg-[#2B1127] p-5 sm:p-6 lg:sticky lg:top-28">
          <h2 className="mb-4 font-serif text-lg">Ваше замовлення</h2>
          <ul className="mb-4 divide-y divide-[#3A1734]">
            {items.map(item => (
              <li key={item.product.id} className="flex items-start justify-between gap-3 py-2.5 text-sm">
                <div className="min-w-0">
                  <p className="truncate text-white">{item.product.name}</p>
                  <p className="text-xs text-white/50">{item.quantity} × {formatUah(item.product.price)}</p>
                  {!item.product.isAvailable && <p className="text-xs text-red-300">Немає в наявності</p>}
                  {item.product.isAvailable && item.priceChanged && (
                    <p className="text-xs text-amber-200">Було {formatUah(item.acceptedUnitPrice)}</p>
                  )}
                </div>
                <span className="shrink-0 font-semibold text-[#FFD7F1]">{formatUah(item.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <dl className="space-y-1.5 border-t border-[#431A3B] pt-4 text-sm">
            <div className="flex justify-between text-white/70"><dt>Товари</dt><dd className="text-white">{formatUah(cart.totalAmount)}</dd></div>
            <div className="flex justify-between text-white/70">
              <dt>Доставка</dt>
              <dd className="text-white">{cart.deliveryFeeAmount === 0 && cart.totalAmount > 0 ? 'Безкоштовно' : formatUah(cart.deliveryFeeAmount)}</dd>
            </div>
            <div className="flex justify-between pt-2 text-base font-semibold"><dt>Разом</dt><dd className="text-lg text-[#F5B2E2]">{formatUah(cart.grandTotalAmount)}</dd></div>
          </dl>
          {cart.deliveryFeeAmount > 0 && (
            <p className="mt-2 text-xs text-white/45">Безкоштовна доставка від {formatUah(1500)}.</p>
          )}

          <div className="mt-4">
            <CartChangesAlert
              banner={banner}
              conflictItems={conflictItems}
              items={items}
              hasPriceChanges={cart.hasPriceChanges}
              hasUnavailableItems={cart.hasUnavailableItems}
              meetsMinimumOrder={cart.meetsMinimumOrder}
              minimumOrderAmount={cart.minimumOrderAmount}
              totalAmount={cart.totalAmount}
              isSyncing={cart.isSyncing}
              onAcceptPrices={async () => {
                setBanner(null);
                setConflictItems([]);
                await cart.acceptPrices();
              }}
              onRemoveUnavailable={async () => {
                for (const item of items.filter(candidate => !candidate.product.isAvailable)) {
                  await cart.removeFromCart(item.product.id);
                }
                setBanner(null);
                setConflictItems([]);
              }}
              onAdjustQuantity={async (productId, qty) => {
                await cart.updateQuantity(productId, qty);
                setConflictItems(current => current.filter(c => c.productId !== productId));
                setBanner(null);
              }}
            />
          </div>

          <button type="submit" disabled={submitting || cart.isSyncing || blockers.length > 0}
            className="mt-5 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#F5B2E2] px-4 py-3 text-sm font-semibold text-[#1E0B1A] shadow-md transition-all hover:bg-[#FDBDE9] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100">
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
            Перейти до оплати {formatUah(cart.grandTotalAmount)}
          </button>
          <p className="mt-3 text-center text-[11px] text-white/40">Неоплачене замовлення автоматично скасовується через 15 хвилин.</p>
        </aside>
      </form>

      {/* Sticky mobile bottom CTA bar (NFR-01) */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#431A3B] bg-[#1E0B1A]/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="block text-[11px] text-white/55">Разом до сплати</span>
            <span className="block text-base font-bold text-[#F5B2E2]">{formatUah(cart.grandTotalAmount)}</span>
          </div>
          <button
            type="submit"
            form="checkout-form"
            disabled={submitting || cart.isSyncing || blockers.length > 0}
            className="flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#F5B2E2] px-5 py-2.5 text-sm font-semibold text-[#1E0B1A] shadow-md transition-all hover:bg-[#FDBDE9] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
            <span>Оплатити</span>
          </button>
        </div>
      </div>
    </main>
  );
};

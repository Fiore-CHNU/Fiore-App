import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Bike,
  Car,
  CheckCircle2,
  Footprints,
  Phone,
  Plus,
  Search,
  Trash2,
  Truck,
  UserPlus,
} from 'lucide-react';
import {
  couriersStore,
  VEHICLE_LABELS,
  type Courier,
  type CourierVehicle,
} from '../../services/couriersStore';
import { normalizePhoneInput, PHONE_PATTERN } from '../../services/orderApi';

type ShiftFilter = 'all' | 'onShift' | 'offShift';

const VehicleIcon: React.FC<{ vehicle: CourierVehicle; className?: string }> = ({
  vehicle,
  className = 'h-4 w-4',
}) => {
  switch (vehicle) {
    case 'auto':
      return <Car className={className} />;
    case 'scooter':
      return <Bike className={className} />;
    default:
      return <Footprints className={className} />;
  }
};

const formatShiftTime = (iso: string | null): string => {
  if (!iso) return '';
  try {
    return new Intl.DateTimeFormat('uk-UA', {
      timeZone: 'Europe/Kyiv',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return '';
  }
};

export const CouriersPanel: React.FC = () => {
  const [couriers, setCouriers] = useState<Courier[]>(() => couriersStore.list());
  const [filter, setFilter] = useState<ShiftFilter>('all');
  const [search, setSearch] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+380');
  const [vehicle, setVehicle] = useState<CourierVehicle>('auto');
  const [startOnShift, setStartOnShift] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const onShiftCount = useMemo(() => couriers.filter(c => c.onShift).length, [couriers]);

  const filteredCouriers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return couriers.filter(courier => {
      if (filter === 'onShift' && !courier.onShift) return false;
      if (filter === 'offShift' && courier.onShift) return false;
      if (query) {
        return (
          courier.name.toLowerCase().includes(query) ||
          courier.phone.toLowerCase().includes(query)
        );
      }
      return true;
    });
  }, [couriers, filter, search]);

  const handleAddCourier = (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);

    if (!name.trim()) {
      setFormError('Вкажіть ім’я та прізвище кур’єра.');
      return;
    }
    if (!PHONE_PATTERN.test(phone)) {
      setFormError('Введіть телефон у форматі +380XXXXXXXXX.');
      return;
    }

    const updated = couriersStore.add({
      name: name.trim(),
      phone,
      vehicle,
      onShift: startOnShift,
    });
    setCouriers(updated);
    setNotice(
      startOnShift
        ? `Кур’єра «${name.trim()}» додано та виведено на зміну.`
        : `Кур’єра «${name.trim()}» додано до списку.`
    );
    setName('');
    setPhone('+380');
    setVehicle('auto');
    setStartOnShift(true);
    setShowAddForm(false);
  };

  const handleToggleShift = (courier: Courier) => {
    const updated = couriersStore.toggleShift(courier.id);
    setCouriers(updated);
    setNotice(
      courier.onShift
        ? `«${courier.name}» знято зі зміни.`
        : `«${courier.name}» додано на зміну.`
    );
  };

  const handleRemove = (courier: Courier) => {
    if (!window.confirm(`Видалити кур’єра «${courier.name}» зі списку?`)) return;
    setCouriers(couriersStore.remove(courier.id));
    setNotice(`Кур’єра «${courier.name}» видалено.`);
  };

  return (
    <section className="space-y-5">
      {/* Header & KPI */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl text-white">Кур’єри та зміна</h1>
          <p className="mt-1 text-xs text-white/55">
            На зміні зараз:{' '}
            <strong className="text-emerald-300">{onShiftCount}</strong> із {couriers.length}.
            Кур’єри на зміні доступні для швидкого призначення у картці замовлення.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowAddForm(prev => !prev);
            setFormError(null);
          }}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#F5B2E2] px-4 py-2 text-sm font-semibold text-[#1E0B1A] hover:bg-[#FDBDE9] transition-colors"
        >
          {showAddForm ? <Plus className="h-4 w-4 rotate-45 transition-transform" /> : <UserPlus className="h-4 w-4" />}
          <span>{showAddForm ? 'Закрити форму' : 'Додати кур’єра'}</span>
        </button>
      </div>

      {/* Add Courier Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddCourier}
          className="rounded-2xl border border-[#F5B2E2]/40 bg-[#240D20] p-5 space-y-4 shadow-lg"
        >
          <h2 className="font-serif text-lg text-[#FFD7F1]">Новий кур’єр</h2>

          {formError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-red-400/35 bg-red-500/10 px-3 py-2 text-xs text-red-200"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <label className="flex flex-col gap-1 text-xs text-white/75">
              Ім’я та прізвище *
              <input
                type="text"
                maxLength={120}
                placeholder="Наприклад: Максим Бондар"
                value={name}
                onChange={e => setName(e.target.value)}
                className="rounded-xl border border-[#522149] bg-[#180816] px-3 py-2 text-sm text-white outline-none focus:border-[#F5B2E2]"
              />
            </label>

            <label className="flex flex-col gap-1 text-xs text-white/75">
              Телефон *
              <input
                type="tel"
                inputMode="tel"
                value={phone}
                onChange={e => setPhone(normalizePhoneInput(e.target.value))}
                placeholder="+380XXXXXXXXX"
                className="rounded-xl border border-[#522149] bg-[#180816] px-3 py-2 text-sm text-white outline-none focus:border-[#F5B2E2]"
              />
            </label>

            <label className="flex flex-col gap-1 text-xs text-white/75">
              Транспорт
              <select
                value={vehicle}
                onChange={e => setVehicle(e.target.value as CourierVehicle)}
                className="rounded-xl border border-[#522149] bg-[#180816] px-3 py-2 text-sm text-white outline-none focus:border-[#F5B2E2]"
              >
                <option value="auto">Авто</option>
                <option value="scooter">Скутер</option>
                <option value="foot">Піший</option>
              </select>
            </label>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pt-1">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-white/85">
              <input
                type="checkbox"
                checked={startOnShift}
                onChange={e => setStartOnShift(e.target.checked)}
                className="h-4 w-4 accent-[#F5B2E2]"
              />
              <span>Одразу додати на поточну зміну</span>
            </label>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#F5B2E2] px-5 py-2 text-xs font-semibold text-[#1E0B1A] hover:bg-[#FDBDE9] transition-colors"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Зберегти кур’єра</span>
            </button>
          </div>
        </form>
      )}

      {/* Status Notice */}
      {notice && (
        <p
          role="status"
          className="rounded-xl border border-[#F5B2E2]/25 bg-[#F5B2E2]/10 px-3.5 py-2 text-xs text-[#FFD7F1]"
        >
          {notice}
        </p>
      )}

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Фільтр зміни">
          {(
            [
              ['all', `Усі (${couriers.length})`],
              ['onShift', `На зміні (${onShiftCount})`],
              ['offShift', `Поза зміною (${couriers.length - onShiftCount})`],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setFilter(value)}
              aria-pressed={filter === value}
              className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                filter === value
                  ? 'border-[#F5B2E2] bg-[#F5B2E2] text-[#1E0B1A] font-semibold'
                  : 'border-[#522149] bg-[#240D20] text-white/75 hover:border-[#F5B2E2]/60 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-white/35" />
          <input
            type="search"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Пошук кур’єра…"
            aria-label="Пошук кур’єра"
            className="w-full rounded-xl border border-[#522149] bg-[#1B0918] py-2 pl-9 pr-3 text-sm text-white outline-none focus:border-[#F5B2E2]"
          />
        </div>
      </div>

      {/* Couriers Grid */}
      {filteredCouriers.length === 0 ? (
        <div className="rounded-2xl border border-[#481A3F] bg-[#240D20] p-10 text-center text-sm text-white/55">
          <Truck className="mx-auto mb-3 h-8 w-8 text-[#F5B2E2]/50" />
          <p>Кур’єрів за обраним фільтром не знайдено.</p>
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCouriers.map(courier => (
            <li
              key={courier.id}
              className={`flex flex-col justify-between gap-4 rounded-2xl border p-4 transition-colors ${
                courier.onShift
                  ? 'border-emerald-400/35 bg-[#240D20]'
                  : 'border-[#481A3F] bg-[#1B0918]/80'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                        courier.onShift
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-[#3D1735] text-white/50'
                      }`}
                    >
                      <VehicleIcon vehicle={courier.vehicle} />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">{courier.name}</p>
                      <p className="text-[11px] text-white/50">{VEHICLE_LABELS[courier.vehicle]}</p>
                    </div>
                  </div>

                  <a
                    href={`tel:${courier.phone}`}
                    className="mt-2.5 inline-flex items-center gap-1.5 text-xs text-[#F5B2E2] hover:underline"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    <span>{courier.phone}</span>
                  </a>
                </div>

                <button
                  type="button"
                  onClick={() => handleRemove(courier)}
                  aria-label={`Видалити ${courier.name}`}
                  title="Видалити кур’єра"
                  className="rounded-lg p-1.5 text-white/35 hover:bg-red-500/10 hover:text-red-300 transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-[#3E1638] pt-3">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    courier.onShift
                      ? 'bg-emerald-500/15 text-emerald-300'
                      : 'bg-white/5 text-white/45'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      courier.onShift ? 'bg-emerald-400 animate-pulse' : 'bg-white/35'
                    }`}
                  />
                  {courier.onShift
                    ? `На зміні${courier.shiftStartedAt ? ` з ${formatShiftTime(courier.shiftStartedAt)}` : ''}`
                    : 'Поза зміною'}
                </span>

                <button
                  type="button"
                  onClick={() => handleToggleShift(courier)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                    courier.onShift
                      ? 'border border-[#522149] text-white/75 hover:border-red-400/50 hover:text-red-200'
                      : 'bg-[#F5B2E2] text-[#1E0B1A] hover:bg-[#FDBDE9]'
                  }`}
                >
                  {courier.onShift ? 'Зняти зі зміни' : 'На зміну'}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

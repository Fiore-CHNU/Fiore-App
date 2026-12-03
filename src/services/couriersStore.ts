export type CourierVehicle = 'auto' | 'scooter' | 'foot';

export interface Courier {
  id: string;
  name: string;
  phone: string;
  vehicle: CourierVehicle;
  onShift: boolean;
  shiftStartedAt: string | null;
}

export const VEHICLE_LABELS: Record<CourierVehicle, string> = {
  auto: 'Авто',
  scooter: 'Скутер',
  foot: 'Піший',
};

const STORAGE_KEY = 'fiore_admin_couriers_v1';

const DEFAULT_COURIERS: Courier[] = [
  {
    id: 'cur-1',
    name: 'Олег Коваленко',
    phone: '+380501234501',
    vehicle: 'auto',
    onShift: true,
    shiftStartedAt: new Date().toISOString(),
  },
  {
    id: 'cur-2',
    name: 'Андрій Мельник',
    phone: '+380672345602',
    vehicle: 'scooter',
    onShift: true,
    shiftStartedAt: new Date().toISOString(),
  },
  {
    id: 'cur-3',
    name: 'Дмитро Савчук',
    phone: '+380933456703',
    vehicle: 'auto',
    onShift: false,
    shiftStartedAt: null,
  },
];

const readAll = (): Courier[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_COURIERS;
    const parsed = JSON.parse(raw) as Courier[];
    return Array.isArray(parsed) ? parsed : DEFAULT_COURIERS;
  } catch {
    return DEFAULT_COURIERS;
  }
};

const writeAll = (couriers: Courier[]): Courier[] => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(couriers));
  } catch {
    // Ignore storage errors in private browsing mode
  }
  return couriers;
};

export const couriersStore = {
  list: (): Courier[] => readAll(),

  listOnShift: (): Courier[] => readAll().filter(c => c.onShift),

  add: (input: { name: string; phone: string; vehicle: CourierVehicle; onShift: boolean }): Courier[] => {
    const next: Courier = {
      id: `cur-${Date.now()}`,
      name: input.name.trim(),
      phone: input.phone,
      vehicle: input.vehicle,
      onShift: input.onShift,
      shiftStartedAt: input.onShift ? new Date().toISOString() : null,
    };
    return writeAll([next, ...readAll()]);
  },

  toggleShift: (id: string): Courier[] => {
    const updated = readAll().map(courier => {
      if (courier.id !== id) return courier;
      const nextOnShift = !courier.onShift;
      return {
        ...courier,
        onShift: nextOnShift,
        shiftStartedAt: nextOnShift ? new Date().toISOString() : null,
      };
    });
    return writeAll(updated);
  },

  remove: (id: string): Courier[] => {
    return writeAll(readAll().filter(c => c.id !== id));
  },
};

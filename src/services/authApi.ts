import { ApiError, apiRequest } from './http';
import type { LoginCredentials, StaffRole, StaffUser } from '../types/auth';

interface AuthResponse {
  userId: string;
  email: string;
  roles: string[];
  accessToken: string;
  expiresAt: string;
}

export type LoginResult =
  | { kind: 'success'; user: StaffUser }
  | { kind: 'invalid' }
  | { kind: 'locked'; retryAfterSeconds: number }
  | { kind: 'forbidden' }
  | { kind: 'error' };

const pickStaffRole = (roles: string[]): StaffRole | null =>
  roles.includes('administrator') ? 'administrator' : roles.includes('manager') ? 'manager' : null;

/**
 * Staff sign-in against the backend (US-7.1). The server counts failed attempts and locks the
 * account for 5 minutes after 5 wrong passwords, answering 423 with `retryAfterSeconds`.
 */
export async function loginStaff(credentials: LoginCredentials): Promise<LoginResult> {
  try {
    const response = await apiRequest<AuthResponse>('/auth/login', {
      method: 'POST',
      body: { email: credentials.email.trim(), password: credentials.password },
    });
    const role = pickStaffRole(response.roles);
    if (!role) return { kind: 'forbidden' };
    return {
      kind: 'success',
      user: {
        id: response.userId,
        email: response.email,
        fullName: response.email,
        role,
        token: response.accessToken,
        expiresAt: response.expiresAt,
      },
    };
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401 || error.status === 400) return { kind: 'invalid' };
      if (error.status === 423) {
        const seconds = (error.body as { retryAfterSeconds?: number } | undefined)?.retryAfterSeconds;
        return { kind: 'locked', retryAfterSeconds: typeof seconds === 'number' ? seconds : 300 };
      }
    }
    return { kind: 'error' };
  }
}

/* ---------- Customer authentication (EAN-511 / EAN-521) ---------- */

export interface CustomerSession {
  userId: string;
  email: string;
  roles: string[];
  accessToken: string;
  expiresAt: string;
}

export interface RegisterCustomerInput {
  email: string;
  password: string;
  firstName: string;
  lastName?: string;
  phone?: string;
}

export type CustomerAuthResult =
  | { kind: 'success'; session: CustomerSession }
  | { kind: 'invalid' }
  | { kind: 'emailExists' }
  | { kind: 'locked'; retryAfterSeconds: number }
  | { kind: 'validation'; message: string }
  | { kind: 'error' };

const CUSTOMER_SESSION_KEY = 'fiore_customer_session_v1';

export const customerSessionStore = {
  read: (): CustomerSession | null => {
    try {
      const raw = localStorage.getItem(CUSTOMER_SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as CustomerSession;
      if (!parsed.accessToken || new Date(parsed.expiresAt).getTime() <= Date.now()) {
        localStorage.removeItem(CUSTOMER_SESSION_KEY);
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  },
  write: (session: CustomerSession | null) => {
    try {
      if (!session) localStorage.removeItem(CUSTOMER_SESSION_KEY);
      else localStorage.setItem(CUSTOMER_SESSION_KEY, JSON.stringify(session));
    } catch {
      // Ignore storage errors in private mode
    }
  },
};

export async function registerCustomer(input: RegisterCustomerInput): Promise<CustomerAuthResult> {
  try {
    const response = await apiRequest<AuthResponse>('/auth/register', {
      method: 'POST',
      body: {
        email: input.email.trim(),
        password: input.password,
        firstName: input.firstName.trim(),
        lastName: input.lastName?.trim() || undefined,
        phone: input.phone?.trim() || undefined,
      },
    });
    const session: CustomerSession = {
      userId: response.userId,
      email: response.email,
      roles: response.roles,
      accessToken: response.accessToken,
      expiresAt: response.expiresAt,
    };
    customerSessionStore.write(session);
    return { kind: 'success', session };
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 409 || error.code === 'EmailAlreadyRegistered') {
        return { kind: 'emailExists' };
      }
      if (error.status === 400) {
        const firstMsg = Object.values(error.fieldErrors)[0]?.[0];
        return { kind: 'validation', message: firstMsg ?? 'Перевірте правильність заповнених полів.' };
      }
    }
    return { kind: 'error' };
  }
}

export async function loginCustomer(credentials: LoginCredentials): Promise<CustomerAuthResult> {
  try {
    const response = await apiRequest<AuthResponse>('/auth/login', {
      method: 'POST',
      body: { email: credentials.email.trim(), password: credentials.password },
    });
    const session: CustomerSession = {
      userId: response.userId,
      email: response.email,
      roles: response.roles,
      accessToken: response.accessToken,
      expiresAt: response.expiresAt,
    };
    customerSessionStore.write(session);
    return { kind: 'success', session };
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401 || error.status === 400) return { kind: 'invalid' };
      if (error.status === 423) {
        const seconds = (error.body as { retryAfterSeconds?: number } | undefined)?.retryAfterSeconds;
        return { kind: 'locked', retryAfterSeconds: typeof seconds === 'number' ? seconds : 300 };
      }
    }
    return { kind: 'error' };
  }
}

export async function requestPasswordRecovery(email: string): Promise<'sent' | 'error'> {
  try {
    await apiRequest<unknown>('/auth/forgot-password', {
      method: 'POST',
      body: { email: email.trim() },
    });
    return 'sent';
  } catch (error) {
    // Non-enumerating UX: if endpoint is not yet provisioned (404/405), show standard confirmation
    if (error instanceof ApiError && (error.status === 404 || error.status === 405)) {
      return 'sent';
    }
    return 'error';
  }
}

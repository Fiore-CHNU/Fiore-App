import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  LogIn,
  LogOut,
  Mail,
  Phone,
  User,
  UserPlus,
} from 'lucide-react';
import {
  customerSessionStore,
  loginCustomer,
  registerCustomer,
  requestPasswordRecovery,
  type CustomerSession,
} from '../../services/authApi';
import { normalizePhoneInput, PHONE_PATTERN } from '../../services/orderApi';

export type AuthMode = 'login' | 'register' | 'forgot';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const inputClass =
  'w-full min-h-[44px] rounded-xl border border-[#522149] bg-[#1E0B1A] py-2.5 pl-10 pr-3.5 text-base sm:text-sm text-white placeholder-white/30 outline-none transition-colors focus:border-[#F5B2E2]';

interface CustomerAuthPageProps {
  initialMode: AuthMode;
}

export const CustomerAuthPage: React.FC<CustomerAuthPageProps> = ({ initialMode }) => {
  const navigate = useNavigate();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [session, setSession] = useState<CustomerSession | null>(() => customerSessionStore.read());

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('+380');
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recoverySentEmail, setRecoverySentEmail] = useState<string | null>(null);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError(null);
    setRecoverySentEmail(null);
    const route = next === 'login' ? '/login' : next === 'register' ? '/register' : '/forgot-password';
    navigate(route, { replace: true });
  };

  const handleSignOut = () => {
    customerSessionStore.write(null);
    setSession(null);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!EMAIL_PATTERN.test(email.trim())) {
      setError('Введіть коректну електронну адресу (email).');
      return;
    }

    if (mode === 'forgot') {
      setSubmitting(true);
      const result = await requestPasswordRecovery(email);
      setSubmitting(false);
      if (result === 'sent') {
        setRecoverySentEmail(email.trim());
      } else {
        setError('Не вдалося надіслати запит. Перевірте з’єднання та спробуйте ще раз.');
      }
      return;
    }

    if (mode === 'login') {
      if (!password) {
        setError('Введіть пароль.');
        return;
      }
      setSubmitting(true);
      const result = await loginCustomer({ email, password });
      setSubmitting(false);

      if (result.kind === 'success') {
        setSession(result.session);
        return;
      }
      if (result.kind === 'invalid') {
        setError('Невірний email або пароль.');
      } else if (result.kind === 'locked') {
        const mins = Math.max(1, Math.ceil(result.retryAfterSeconds / 60));
        setError(`Забагато невдалих спроб входу. Спробуйте знову через ${mins} хв.`);
      } else {
        setError('Не вдалося виконати вхід. Спробуйте пізніше.');
      }
      return;
    }

    // Registration validation (matches backend RegisterRequestValidator)
    if (!firstName.trim()) {
      setError('Вкажіть ваше ім’я.');
      return;
    }
    if (password.length < 8) {
      setError('Пароль має містити щонайменше 8 символів.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Паролі не співпадають.');
      return;
    }
    const cleanedPhone = phone === '+380' ? undefined : phone;
    if (cleanedPhone && !PHONE_PATTERN.test(cleanedPhone)) {
      setError('Введіть телефон у форматі +380XXXXXXXXX або залиште поле порожнім.');
      return;
    }

    setSubmitting(true);
    const result = await registerCustomer({
      email,
      password,
      firstName,
      lastName: lastName.trim() || undefined,
      phone: cleanedPhone,
    });
    setSubmitting(false);

    if (result.kind === 'success') {
      setSession(result.session);
    } else if (result.kind === 'emailExists') {
      setError('Акаунт із таким email уже зареєстрований. Спробуйте увійти або відновити пароль.');
    } else if (result.kind === 'validation') {
      setError(result.message);
    } else {
      setError('Не вдалося завершити реєстрацію. Спробуйте ще раз.');
    }
  };

  // Already signed in view
  if (session) {
    return (
      <main className="mx-auto max-w-md px-4 py-14 sm:py-20">
        <div className="rounded-3xl border border-[#431A3B] bg-[#260E21] p-7 text-center shadow-2xl">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#A6E3A1]/35 bg-[#A6E3A1]/15 text-[#A6E3A1]">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h1 className="mb-2 font-serif text-2xl text-white">Ви увійшли в акаунт</h1>
          <p className="mb-6 text-sm text-white/70">{session.email}</p>

          <div className="flex flex-col gap-3">
            <Link
              to="/catalog"
              className="w-full rounded-full bg-[#F5B2E2] px-6 py-2.5 text-sm font-semibold text-[#1E0B1A] hover:bg-[#FDBDE9] transition-colors"
            >
              Перейти до каталогу
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#522149] bg-[#1E0B1A] px-6 py-2.5 text-sm font-medium text-white/80 hover:border-red-400/50 hover:text-red-200 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              <span>Вийти з акаунту</span>
            </button>
          </div>
        </div>
      </main>
    );
  }

  const passwordStrength =
    password.length === 0 ? 0 : password.length < 8 ? 1 : /[A-ZА-Я]/.test(password) && /\d/.test(password) ? 3 : 2;

  return (
    <main className="mx-auto max-w-md px-4 py-10 sm:py-16">
      <Link
        to="/catalog"
        className="mb-5 inline-flex items-center gap-2 text-sm text-white/60 hover:text-[#F5B2E2] transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>До каталогу</span>
      </Link>

      <div className="overflow-hidden rounded-3xl border border-[#431A3B] bg-[#260E21] shadow-2xl">
        {/* Mode Tabs (Login / Register) */}
        {mode !== 'forgot' && (
          <div className="grid grid-cols-2 border-b border-[#431A3B] bg-[#1E0B1A]/60 p-1.5">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`flex items-center justify-center gap-1.5 rounded-2xl py-2.5 text-sm font-semibold transition-colors ${
                mode === 'login'
                  ? 'bg-[#F5B2E2] text-[#1E0B1A]'
                  : 'text-white/65 hover:text-white'
              }`}
            >
              <LogIn className="h-4 w-4" />
              <span>Вхід</span>
            </button>
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={`flex items-center justify-center gap-1.5 rounded-2xl py-2.5 text-sm font-semibold transition-colors ${
                mode === 'register'
                  ? 'bg-[#F5B2E2] text-[#1E0B1A]'
                  : 'text-white/65 hover:text-white'
              }`}
            >
              <UserPlus className="h-4 w-4" />
              <span>Реєстрація</span>
            </button>
          </div>
        )}

        <div className="p-6 sm:p-8">
          <div className="mb-6">
            <h1 className="font-serif text-2xl text-white">
              {mode === 'login'
                ? 'Вхід до особистого кабінету'
                : mode === 'register'
                ? 'Створити акаунт Fiore'
                : 'Відновлення пароля'}
            </h1>
            <p className="mt-1.5 text-xs text-white/55 leading-relaxed">
              {mode === 'login'
                ? 'Увійдіть, щоб швидше оформлювати замовлення та переглядати історію покупок.'
                : mode === 'register'
                ? 'Зареєструйтеся за 30 секунд для збереження адрес та зручних замовлень.'
                : 'Вкажіть email, який ви використовували при реєстрації — ми надішлемо посилання для скидання пароля.'}
            </p>
          </div>

          {/* Recovery confirmation state */}
          {mode === 'forgot' && recoverySentEmail ? (
            <div className="space-y-5 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#F5B2E2]/35 bg-[#F5B2E2]/15 text-[#F5B2E2]">
                <Mail className="h-7 w-7" />
              </div>
              <div className="space-y-1.5">
                <p className="text-sm font-semibold text-white">Запит надіслано</p>
                <p className="text-xs text-white/65 leading-relaxed">
                  Якщо акаунт із адресою <strong className="text-white">{recoverySentEmail}</strong> існує,
                  ми надіслали лист із подальшими інструкціями. Перевірте також папку «Спам».
                </p>
              </div>
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="w-full rounded-full bg-[#F5B2E2] px-6 py-2.5 text-sm font-semibold text-[#1E0B1A] hover:bg-[#FDBDE9] transition-colors"
              >
                Повернутися до входу
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-400/35 bg-red-500/10 p-3 text-xs text-red-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {mode === 'register' && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="flex flex-col gap-1 text-xs text-[#FFD7F1]/85">
                    Ім’я *
                    <div className="relative">
                      <input
                        type="text"
                        required
                        maxLength={80}
                        autoComplete="given-name"
                        placeholder="Олена"
                        value={firstName}
                        onChange={e => setFirstName(e.target.value)}
                        className={inputClass}
                      />
                      <User className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-white/35" />
                    </div>
                  </label>

                  <label className="flex flex-col gap-1 text-xs text-[#FFD7F1]/85">
                    Прізвище
                    <div className="relative">
                      <input
                        type="text"
                        maxLength={80}
                        autoComplete="family-name"
                        placeholder="Коваленко"
                        value={lastName}
                        onChange={e => setLastName(e.target.value)}
                        className={inputClass}
                      />
                      <User className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-white/35" />
                    </div>
                  </label>
                </div>
              )}

              {/* Email */}
              <label className="flex flex-col gap-1 text-xs text-[#FFD7F1]/85">
                Електронна пошта (Email) *
                <div className="relative">
                  <input
                    type="email"
                    required
                    maxLength={254}
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className={inputClass}
                  />
                  <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-white/35" />
                </div>
              </label>

              {mode === 'register' && (
                <label className="flex flex-col gap-1 text-xs text-[#FFD7F1]/85">
                  Телефон (необов’язково)
                  <div className="relative">
                    <input
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      value={phone}
                      onChange={e => setPhone(normalizePhoneInput(e.target.value))}
                      placeholder="+380XXXXXXXXX"
                      className={inputClass}
                    />
                    <Phone className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-white/35" />
                  </div>
                </label>
              )}

              {/* Password */}
              {mode !== 'forgot' && (
                <label className="flex flex-col gap-1 text-xs text-[#FFD7F1]/85">
                  Пароль *
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      maxLength={128}
                      autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                      placeholder={mode === 'register' ? 'Щонайменше 8 символів' : 'Введіть пароль'}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      className={`${inputClass} pr-10`}
                    />
                    <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-white/35" />
                    <button
                      type="button"
                      onClick={() => setShowPassword(prev => !prev)}
                      aria-label={showPassword ? 'Сховати пароль' : 'Показати пароль'}
                      className="absolute right-3 top-3 text-white/45 hover:text-[#F5B2E2]"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>

                  {mode === 'register' && password.length > 0 && (
                    <div className="mt-1 flex items-center gap-1.5">
                      {[1, 2, 3].map(level => (
                        <span
                          key={level}
                          className={`h-1 flex-1 rounded-full transition-colors ${
                            passwordStrength >= level
                              ? passwordStrength === 1
                                ? 'bg-red-400'
                                : passwordStrength === 2
                                ? 'bg-amber-300'
                                : 'bg-[#A6E3A1]'
                              : 'bg-[#431A3B]'
                          }`}
                        />
                      ))}
                      <span className="text-[10px] text-white/55">
                        {passwordStrength === 1 ? 'Короткий' : passwordStrength === 2 ? 'Середній' : 'Надійний'}
                      </span>
                    </div>
                  )}
                </label>
              )}

              {mode === 'register' && (
                <label className="flex flex-col gap-1 text-xs text-[#FFD7F1]/85">
                  Підтвердіть пароль *
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      maxLength={128}
                      autoComplete="new-password"
                      placeholder="Повторіть пароль"
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      className={inputClass}
                    />
                    <KeyRound className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-white/35" />
                  </div>
                </label>
              )}

              {mode === 'login' && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => switchMode('forgot')}
                    className="text-xs text-[#F5B2E2] hover:underline"
                  >
                    Забули пароль?
                  </button>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#F5B2E2] px-6 py-2.5 text-sm font-semibold text-[#1E0B1A] shadow-md transition-all hover:bg-[#FDBDE9] active:scale-[0.98] disabled:opacity-50"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>
                  {mode === 'login'
                    ? 'Увійти'
                    : mode === 'register'
                    ? 'Зареєструватися'
                    : 'Надіслати інструкції'}
                </span>
              </button>

              {mode === 'forgot' && (
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="w-full text-center text-xs text-white/60 hover:text-[#F5B2E2] transition-colors pt-1"
                >
                  Повернутися до входу
                </button>
              )}
            </form>
          )}
        </div>
      </div>
    </main>
  );
};

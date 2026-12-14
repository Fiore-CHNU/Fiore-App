import React, { useId, useState } from 'react';
import { AlertCircle, Eye, EyeOff, Mail, Sparkles } from 'lucide-react';
import { inputClassName } from './formStyles';

export const CARD_LIMIT = 250;

export interface GreetingCardSectionProps {
  withCard: boolean;
  onWithCardChange: (checked: boolean) => void;
  cardMessage: string;
  onCardMessageChange: (message: string) => void;
  error?: string;
}

const TEMPLATES: { label: string; text: string }[] = [
  {
    label: '🎂 З днем народження',
    text: 'З днем народження! Бажаю безмежного щастя, тепла, усмішок та здійснення найзаповітніших мрій! ✨',
  },
  {
    label: '❤️ З любов’ю',
    text: 'З любов’ю та ніжністю! Дякую за те, що робиш кожен мій день особливим та світлим ❤️',
  },
  {
    label: '🌸 Просто так',
    text: 'Нехай цей букет подарує тобі чудовий настрій і нагадає, наскільки ти неймовірна людина! 🌸',
  },
  {
    label: '🥂 Зі святом',
    text: 'Щиро вітаю зі святом! Нехай життя буде наповнене яскравими моментами, натхненням та затишком! 🎉',
  },
];

export const GreetingCardSection: React.FC<GreetingCardSectionProps> = ({
  withCard,
  onWithCardChange,
  cardMessage,
  onCardMessageChange,
  error,
}) => {
  const [showPreview, setShowPreview] = useState(false);
  const textareaId = useId();
  const charCount = cardMessage.length;
  const remaining = CARD_LIMIT - charCount;
  const isNearLimit = remaining <= 30 && remaining > 0;
  const isAtLimit = remaining === 0;

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value.slice(0, CARD_LIMIT);
    onCardMessageChange(value);
  };

  const handleApplyTemplate = (templateText: string) => {
    // If the card is not yet checked, enable it
    if (!withCard) {
      onWithCardChange(true);
    }
    onCardMessageChange(templateText.slice(0, CARD_LIMIT));
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Toggle Box */}
      <div
        onClick={() => onWithCardChange(!withCard)}
        role="checkbox"
        aria-checked={withCard}
        tabIndex={0}
        onKeyDown={e => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            onWithCardChange(!withCard);
          }
        }}
        className={`group relative flex cursor-pointer items-start gap-3.5 rounded-xl border p-4 transition-all ${
          withCard
            ? 'border-[#F5B2E2] bg-[#F5B2E2]/10 ring-1 ring-[#F5B2E2]'
            : 'border-[#522149] bg-[#1E0B1A]/80 hover:border-[#F5B2E2]/60 hover:bg-[#2B1127]/60'
        }`}
      >
        <div className="flex pt-0.5">
          <input
            type="checkbox"
            id="withCardToggle"
            checked={withCard}
            onChange={e => onWithCardChange(e.target.checked)}
            onClick={e => e.stopPropagation()}
            className="h-4 w-4 cursor-pointer accent-[#F5B2E2]"
            aria-label="Додати безкоштовну листівку"
          />
        </div>

        <div className="flex flex-1 flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5">
          <div>
            <div className="flex items-center gap-2">
              <Mail className={`h-4 w-4 ${withCard ? 'text-[#F5B2E2]' : 'text-white/60'}`} />
              <span className="text-sm font-semibold text-white">
                Додати безкоштовну листівку з привітанням
              </span>
            </div>
            <p className="mt-0.5 text-xs text-white/55">
              Флорист надрукує ваші слова на вишуканій фірмовій листівці та вкладе в крафтовий конверт
            </p>
          </div>

          <span className="inline-flex w-fit items-center gap-1 rounded-full border border-[#F5B2E2]/30 bg-[#F5B2E2]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#F5B2E2]">
            <Sparkles className="h-3 w-3" /> Безкоштовно
          </span>
        </div>
      </div>

      {/* Expandable message composer */}
      {withCard && (
        <div className="flex flex-col gap-4 rounded-xl border border-[#431A3B] bg-[#1E0B1A]/50 p-4 transition-all">
          {/* Quick template suggestions */}
          <div>
            <span className="mb-2 block text-xs font-medium text-white/70">
              Швидкі шаблони побажань:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {TEMPLATES.map(tmpl => (
                <button
                  key={tmpl.label}
                  type="button"
                  onClick={() => handleApplyTemplate(tmpl.text)}
                  className="rounded-lg border border-[#522149] bg-[#2B1127]/70 px-2.5 py-1 text-xs text-white/80 transition-colors hover:border-[#F5B2E2]/70 hover:bg-[#F5B2E2]/15 hover:text-white"
                >
                  {tmpl.label}
                </button>
              ))}
            </div>
          </div>

          {/* Textarea Field with Character Counter */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor={textareaId} className="text-xs font-medium text-[#FFD7F1]/85">
                Текст листівки
              </label>

              {/* Dynamic Counter */}
              <div
                className={`text-xs font-mono font-medium transition-colors ${
                  isAtLimit
                    ? 'text-red-400 font-bold'
                    : isNearLimit
                    ? 'text-amber-300'
                    : 'text-white/50'
                }`}
                aria-live="polite"
              >
                {charCount}/{CARD_LIMIT}
                {isNearLimit && !isAtLimit && (
                  <span className="ml-1.5 font-sans text-[11px] text-amber-300">
                    (залишилось {remaining})
                  </span>
                )}
                {isAtLimit && (
                  <span className="ml-1.5 font-sans text-[11px] text-red-400">
                    (ліміт)
                  </span>
                )}
              </div>
            </div>

            <textarea
              id={textareaId}
              rows={4}
              maxLength={CARD_LIMIT}
              value={cardMessage}
              onChange={handleTextChange}
              placeholder="Напишіть ваші щирі побажання для одержувача…"
              className={`${inputClassName(Boolean(error))} min-h-[96px] resize-y`}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? `${textareaId}-error` : undefined}
            />

            {error && (
              <p id={`${textareaId}-error`} className="flex items-center gap-1.5 text-xs text-red-300" role="alert">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                {error}
              </p>
            )}
          </div>

          {/* Preview toggle & Card Preview UI */}
          <div className="flex flex-col gap-2 pt-1 border-t border-[#431A3B]/60">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setShowPreview(!showPreview)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F5B2E2] hover:text-[#FDBDE9] transition-colors"
              >
                {showPreview ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" /> Сховати попередній перегляд
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" /> Як це виглядатиме в листівці?
                  </>
                )}
              </button>

              <span className="text-[11px] text-white/40">
                Крафтовий конверт 10×15 см
              </span>
            </div>

            {/* Visual card mockup matching printGreetingCard.ts (15×10 cm / A6 light cardstock) */}
            {showPreview && (
              <div className="mx-auto w-full max-w-[460px] rounded-md border border-dashed border-[#d5b4c8]/70 bg-gradient-to-br from-[#fffdfb] via-[#fdf5fa] to-[#f9ebf4] p-2.5 sm:p-3.5 text-[#260e21] shadow-2xl transition-all">
                <div className="border border-[#6c335e] p-1">
                  <div className="relative flex min-h-[230px] sm:min-h-[260px] flex-col items-center justify-between border border-[#d8a9c7] px-5 py-4 sm:px-7 sm:py-5 text-center">
                    {/* Decorative corner flourishes */}
                    <svg className="pointer-events-none absolute top-1 left-1 h-4 w-4 text-[#9e5c8a]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
                      <path d="M2 15V4a2 2 0 0 1 2-2h11" />
                      <circle cx="5.5" cy="5.5" r="1.3" fill="currentColor" />
                    </svg>
                    <svg className="pointer-events-none absolute top-1 right-1 h-4 w-4 -scale-x-100 text-[#9e5c8a]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
                      <path d="M2 15V4a2 2 0 0 1 2-2h11" />
                      <circle cx="5.5" cy="5.5" r="1.3" fill="currentColor" />
                    </svg>
                    <svg className="pointer-events-none absolute bottom-1 left-1 h-4 w-4 -scale-y-100 text-[#9e5c8a]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
                      <path d="M2 15V4a2 2 0 0 1 2-2h11" />
                      <circle cx="5.5" cy="5.5" r="1.3" fill="currentColor" />
                    </svg>
                    <svg className="pointer-events-none absolute bottom-1 right-1 h-4 w-4 -scale-100 text-[#9e5c8a]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
                      <path d="M2 15V4a2 2 0 0 1 2-2h11" />
                      <circle cx="5.5" cy="5.5" r="1.3" fill="currentColor" />
                    </svg>

                    {/* Header: Butterfly + Fiore Atelier */}
                    <div className="flex flex-col items-center gap-1">
                      <svg className="h-6 w-6" viewBox="0 0 100 100" fill="none" aria-hidden="true">
                        <path d="M 48 46 C 42 22 18 16 10 32 C 4 44 22 58 48 50 Z" fill="#8b4277" opacity="0.9" />
                        <path d="M 47 52 C 40 60 22 66 18 78 C 14 90 32 94 48 64 Z" fill="#c478ac" opacity="0.85" />
                        <path d="M 52 46 C 58 22 82 16 90 32 C 96 44 78 58 52 50 Z" fill="#8b4277" opacity="0.9" />
                        <path d="M 53 52 C 60 60 78 66 82 78 C 86 90 68 94 52 64 Z" fill="#c478ac" opacity="0.85" />
                        <path d="M 50 38 Q 46 26 42 22 M 50 38 Q 54 26 58 22" stroke="#6c335e" strokeWidth="2.5" strokeLinecap="round" />
                        <ellipse cx="50" cy="52" rx="2.5" ry="12" fill="#4e1e45" />
                      </svg>
                      <span className="font-serif text-[10px] font-semibold uppercase tracking-[0.26em] text-[#6c335e]">
                        Fiore Atelier
                      </span>
                      <div className="h-px w-20 bg-gradient-to-r from-transparent via-[#a86493] to-transparent" />
                    </div>

                    {/* Message Body */}
                    <div className="my-3 flex flex-1 items-center justify-center px-1">
                      <p
                        className={`font-serif italic leading-relaxed text-[#2b1025] whitespace-pre-wrap break-words ${
                          charCount <= 40
                            ? 'text-lg sm:text-xl'
                            : charCount <= 120
                            ? 'text-base sm:text-lg'
                            : 'text-sm sm:text-[15px]'
                        }`}
                      >
                        {cardMessage.trim() ? (
                          `«${cardMessage.trim()}»`
                        ) : (
                          <span className="text-[#6c335e]/45">
                            (Тут буде надруковано ваш текст привітання)
                          </span>
                        )}
                      </p>
                    </div>

                    {/* Footer: Script signature */}
                    <div className="flex flex-col items-center gap-0.5">
                      <div className="mb-0.5 h-px w-20 bg-gradient-to-r from-transparent via-[#a86493] to-transparent" />
                      <span className="font-script text-xl sm:text-2xl leading-none text-[#4e1e45]">
                        Fiore
                      </span>
                      <span className="font-serif text-[8px] uppercase tracking-[0.22em] text-[#8b4c77]">
                        З теплом та ніжністю
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

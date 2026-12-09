import React, { useEffect, useMemo, useState } from 'react';
import { Check, Code2, FileText, Mail, X } from 'lucide-react';
import type { OrderDetails } from '../../types/order';
import {
  getOrderEmailSubject,
  renderOrderConfirmationEmailHtml,
  renderOrderConfirmationEmailText,
} from './orderConfirmationEmail';

export interface OrderEmailPreviewModalProps {
  order: OrderDetails;
  trackingUrl: string;
  onClose: () => void;
}

export const OrderEmailPreviewModal: React.FC<OrderEmailPreviewModalProps> = ({
  order,
  trackingUrl,
  onClose,
}) => {
  const [copiedMode, setCopiedMode] = useState<'html' | 'text' | null>(null);

  const subject = useMemo(() => getOrderEmailSubject(order.orderNumber), [order.orderNumber]);
  const emailHtml = useMemo(
    () => renderOrderConfirmationEmailHtml(order, trackingUrl),
    [order, trackingUrl]
  );
  const emailText = useMemo(
    () => renderOrderConfirmationEmailText(order, trackingUrl),
    [order, trackingUrl]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const copyContent = async (mode: 'html' | 'text') => {
    try {
      await navigator.clipboard.writeText(mode === 'html' ? emailHtml : emailText);
      setCopiedMode(mode);
      window.setTimeout(() => setCopiedMode(null), 2000);
    } catch {
      setCopiedMode(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/75 backdrop-blur-sm" onClick={onClose} />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="email-preview-title"
        className="relative z-10 flex h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-[#431A3B] bg-[#240D20] text-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#431A3B] px-5 py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-[#F5B2E2]">
              <Mail className="h-4 w-4 shrink-0" />
              <span className="font-semibold uppercase tracking-wider">Шаблон листа підтвердження</span>
            </div>
            <h2 id="email-preview-title" className="mt-1 truncate font-serif text-lg text-white">
              {subject}
            </h2>
            <p className="text-xs text-white/55">Одержувач доставки: {order.delivery.recipientName}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Закрити попередній перегляд"
            className="rounded-full p-1.5 text-white/60 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Sandboxed Email HTML Preview */}
        <div className="flex-1 bg-[#140712] p-3">
          <iframe
            title="Попередній перегляд листа підтвердження"
            srcDoc={emailHtml}
            sandbox=""
            className="h-full w-full rounded-2xl border border-[#431A3B] bg-[#140712]"
          />
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#431A3B] px-5 py-3.5 text-xs">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void copyContent('html')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#522149] bg-[#1B0918] px-3 py-1.5 font-medium text-white/85 hover:border-[#F5B2E2]"
            >
              {copiedMode === 'html' ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#A6E3A1]" />
                  <span className="text-[#A6E3A1]">HTML скопійовано</span>
                </>
              ) : (
                <>
                  <Code2 className="h-3.5 w-3.5 text-[#F5B2E2]" />
                  <span>Копіювати HTML</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => void copyContent('text')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#522149] bg-[#1B0918] px-3 py-1.5 font-medium text-white/85 hover:border-[#F5B2E2]"
            >
              {copiedMode === 'text' ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#A6E3A1]" />
                  <span className="text-[#A6E3A1]">Текст скопійовано</span>
                </>
              ) : (
                <>
                  <FileText className="h-3.5 w-3.5 text-[#F5B2E2]" />
                  <span>Копіювати текст</span>
                </>
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#F5B2E2] px-4 py-1.5 font-semibold text-[#1E0B1A] hover:bg-[#FDBDE9]"
          >
            <span>Закрити</span>
          </button>
        </div>
      </div>
    </div>
  );
};

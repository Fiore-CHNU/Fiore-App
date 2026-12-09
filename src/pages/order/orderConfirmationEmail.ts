import { formatSlot, formatUah } from '../../services/http';
import type { OrderDetails } from '../../types/order';

const STORE_PHONE = '+380 50 123 45 67';

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export const getOrderEmailSubject = (orderNumber: string): string =>
  `Fiore — Підтвердження замовлення ${orderNumber}`;

/**
 * Generates an email-client-safe HTML confirmation template (US-6.1.2 / EAN-416)
 * using table layout and inline CSS compatible with Gmail, Outlook, and Apple Mail.
 */
export const renderOrderConfirmationEmailHtml = (
  order: OrderDetails,
  trackingUrl: string
): string => {
  const deliverySlot = formatSlot(order.delivery.scheduledFrom, order.delivery.scheduledTo);
  const address = `${order.delivery.city}, ${order.delivery.street}, ${order.delivery.building}${
    order.delivery.apartment ? `, кв. ${order.delivery.apartment}` : ''
  }`;
  const deliveryFeeLabel =
    order.deliveryFeeAmount === 0 ? 'Безкоштовно' : formatUah(order.deliveryFeeAmount);

  const itemsRows = order.items
    .map(
      item => `
      <tr>
        <td style="padding:10px 0;border-bottom:1px solid #3A1734;color:#FFFFFF;font-size:14px;">
          ${escapeHtml(item.name)} <span style="color:#C4A7BC;">× ${item.quantity}</span>
        </td>
        <td align="right" style="padding:10px 0;border-bottom:1px solid #3A1734;color:#FFD7F1;font-size:14px;font-weight:600;white-space:nowrap;">
          ${escapeHtml(formatUah(item.lineTotal))}
        </td>
      </tr>`
    )
    .join('');

  const cardBlock = order.cardMessage
    ? `
      <tr>
        <td style="padding:0 32px 24px 32px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#1E0B1A;border:1px solid #522149;border-radius:12px;">
            <tr>
              <td style="padding:16px 20px;">
                <p style="margin:0 0 6px 0;font-size:11px;letter-spacing:1.2px;text-transform:uppercase;color:#F5B2E2;font-weight:700;">
                  Текст вітальної листівки
                </p>
                <p style="margin:0;font-size:14px;line-height:1.5;font-style:italic;color:#FFD7F1;">
                  «${escapeHtml(order.cardMessage)}»
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>`
    : '';

  return `<!DOCTYPE html>
<html lang="uk">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(getOrderEmailSubject(order.orderNumber))}</title>
</head>
<body style="margin:0;padding:0;background-color:#140712;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#FFFFFF;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#140712;padding:28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background-color:#260E21;border:1px solid #431A3B;border-radius:20px;overflow:hidden;">
          <!-- Header -->
          <tr>
            <td align="center" style="background-color:#1E0B1A;padding:28px 32px;border-bottom:1px solid #431A3B;">
              <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:28px;letter-spacing:6px;color:#F5B2E2;font-weight:700;">
                FIORE
              </p>
              <p style="margin:6px 0 0 0;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#C4A7BC;">
                Преміальна флористика · Чернівці
              </p>
            </td>
          </tr>

          <!-- Greeting -->
          <tr>
            <td style="padding:32px 32px 20px 32px;">
              <p style="margin:0 0 8px 0;font-size:12px;letter-spacing:1.4px;text-transform:uppercase;color:#F5B2E2;font-weight:700;">
                Замовлення ${escapeHtml(order.orderNumber)}
              </p>
              <h1 style="margin:0 0 12px 0;font-family:Georgia,'Times New Roman',serif;font-size:24px;line-height:1.3;color:#FFFFFF;font-weight:600;">
                Дякуємо за замовлення!
              </h1>
              <p style="margin:0;font-size:14px;line-height:1.6;color:#E2CDD9;">
                Оплату успішно отримано. Наші флористи вже підбирають свіжі квіти для вашої композиції.
              </p>
            </td>
          </tr>

          <!-- Items Table -->
          <tr>
            <td style="padding:0 32px 24px 32px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td colspan="2" style="padding-bottom:8px;font-size:12px;letter-spacing:1px;text-transform:uppercase;color:#C4A7BC;border-bottom:1px solid #431A3B;">
                    Склад замовлення
                  </td>
                </tr>
                ${itemsRows}
                <tr>
                  <td style="padding:10px 0 4px 0;color:#C4A7BC;font-size:13px;">Доставка</td>
                  <td align="right" style="padding:10px 0 4px 0;color:#FFFFFF;font-size:13px;">${escapeHtml(deliveryFeeLabel)}</td>
                </tr>
                <tr>
                  <td style="padding:8px 0 0 0;color:#FFFFFF;font-size:16px;font-weight:700;">Сплачено разом</td>
                  <td align="right" style="padding:8px 0 0 0;color:#F5B2E2;font-size:18px;font-weight:700;">${escapeHtml(formatUah(order.totalAmount))}</td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Delivery Details -->
          <tr>
            <td style="padding:0 32px 24px 32px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#1E0B1A;border:1px solid #431A3B;border-radius:12px;">
                <tr>
                  <td style="padding:18px 20px;">
                    <p style="margin:0 0 10px 0;font-size:11px;letter-spacing:1.2px;text-transform:uppercase;color:#F5B2E2;font-weight:700;">
                      Деталі доставки
                    </p>
                    <p style="margin:0 0 6px 0;font-size:13px;color:#FFFFFF;">
                      <strong>Коли:</strong> ${escapeHtml(deliverySlot)}
                    </p>
                    <p style="margin:0 0 6px 0;font-size:13px;color:#FFFFFF;">
                      <strong>Адреса:</strong> ${escapeHtml(address)}
                    </p>
                    <p style="margin:0;font-size:13px;color:#E2CDD9;">
                      <strong>Одержувач:</strong> ${escapeHtml(order.delivery.recipientName)} (${escapeHtml(order.delivery.recipientPhone)})
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          ${cardBlock}

          <!-- Tracking CTA -->
          <tr>
            <td align="center" style="padding:4px 32px 32px 32px;">
              <a href="${escapeHtml(trackingUrl)}" style="display:inline-block;background-color:#F5B2E2;color:#1E0B1A;text-decoration:none;font-size:14px;font-weight:700;padding:13px 30px;border-radius:999px;">
                Відстежити статус замовлення
              </a>
              <p style="margin:14px 0 0 0;font-size:12px;color:#C4A7BC;word-break:break-all;">
                Або відкрийте посилання: <a href="${escapeHtml(trackingUrl)}" style="color:#F5B2E2;">${escapeHtml(trackingUrl)}</a>
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="background-color:#1B0918;padding:20px 32px;border-top:1px solid #431A3B;font-size:12px;color:#A88DA1;">
              <p style="margin:0 0 6px 0;">
                Питання щодо замовлення? Телефонуйте:
                <a href="tel:${STORE_PHONE.replace(/\s/g, '')}" style="color:#F5B2E2;text-decoration:none;font-weight:600;">${STORE_PHONE}</a>
              </p>
              <p style="margin:0;font-size:11px;color:#7D6377;">
                © Fiore Atelier · Чернівці
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
};

/** Plain-text fallback version of the confirmation email (US-6.1). */
export const renderOrderConfirmationEmailText = (
  order: OrderDetails,
  trackingUrl: string
): string => {
  const deliverySlot = formatSlot(order.delivery.scheduledFrom, order.delivery.scheduledTo);
  const address = `${order.delivery.city}, ${order.delivery.street}, ${order.delivery.building}${
    order.delivery.apartment ? `, кв. ${order.delivery.apartment}` : ''
  }`;
  const itemsLines = order.items
    .map(item => `- ${item.name} × ${item.quantity}: ${formatUah(item.lineTotal)}`)
    .join('\n');

  return [
    `FIORE — Підтвердження замовлення ${order.orderNumber}`,
    '',
    'Дякуємо за замовлення! Оплату отримано, флористи вже готують ваш букет.',
    '',
    'Склад замовлення:',
    itemsLines,
    `Доставка: ${order.deliveryFeeAmount === 0 ? 'Безкоштовно' : formatUah(order.deliveryFeeAmount)}`,
    `Сплачено разом: ${formatUah(order.totalAmount)}`,
    '',
    `Інтервал доставки: ${deliverySlot}`,
    `Адреса: ${address}`,
    `Одержувач: ${order.delivery.recipientName} (${order.delivery.recipientPhone})`,
    order.cardMessage ? `Листівка: «${order.cardMessage}»` : null,
    '',
    `Відстежити статус замовлення: ${trackingUrl}`,
    `Підтримка Fiore: ${STORE_PHONE}`,
  ]
    .filter((line): line is string => line !== null)
    .join('\n');
};

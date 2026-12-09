import React, { useEffect, useState } from 'react';
import { AlertCircle, AlertTriangle, Check, Loader2, Plus, Save, Trash2, X } from 'lucide-react';
import { ApiError, formatUah } from '../../services/http';
import {
  adminApi,
  type AdminProduct,
  type AdminProductCompositionInput,
  type AdminProductUpsertPayload,
} from '../../services/adminApi';
import { DEFAULT_FACETS, fetchCatalogFacets } from '../../services/api';
import type { CatalogFacetItem, ProductDetailsResponse } from '../../types/catalog';
import { BouquetFacetsSelector } from './BouquetFacetsSelector';

export interface BouquetFormModalProps {
  token: string;
  product?: AdminProduct | null;
  onClose: () => void;
  onSaved: () => void;
  onUnauthorized: () => void;
}

const fieldClass =
  'w-full rounded-xl border border-[#522149] bg-[#180816] px-3 py-2 text-sm text-white placeholder-white/30 outline-none focus:border-[#F5B2E2]';

export const BouquetFormModal: React.FC<BouquetFormModalProps> = ({
  token,
  product,
  onClose,
  onSaved,
  onUnauthorized,
}) => {
  const isEdit = Boolean(product);

  const [facets, setFacets] = useState<CatalogFacetItem[]>(DEFAULT_FACETS);
  const [loadingDetails, setLoadingDetails] = useState<boolean>(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [sku, setSku] = useState(product?.sku ?? '');
  const [name, setName] = useState(product?.name ?? '');
  const [basePrice, setBasePrice] = useState(product ? String(product.price) : '');
  const [quantityAvailable, setQuantityAvailable] = useState(
    product ? String(product.quantityAvailable) : '10'
  );
  const [status, setStatus] = useState<AdminProduct['status']>(product?.status ?? 'available');
  const [description, setDescription] = useState('');
  const [heightCm, setHeightCm] = useState('');
  const [widthCm, setWidthCm] = useState('');
  const [packaging, setPackaging] = useState('');
  const [imageUrl, setImageUrl] = useState(product?.imageUrl ?? '');
  const [selectedFacetIds, setSelectedFacetIds] = useState<string[]>([]);
  const [composition, setComposition] = useState<AdminProductCompositionInput[]>([]);
  const [existingDetails, setExistingDetails] = useState<ProductDetailsResponse | null>(null);
  const [pendingPriceConfirm, setPendingPriceConfirm] = useState(false);

  const originalPrice = existingDetails?.price ?? product?.price ?? null;
  const parsedCurrentPrice = Number(basePrice);
  const priceHasChanged =
    isEdit &&
    originalPrice !== null &&
    !Number.isNaN(parsedCurrentPrice) &&
    parsedCurrentPrice !== originalPrice;
  const priceDiff = priceHasChanged && originalPrice !== null ? parsedCurrentPrice - originalPrice : 0;
  const priceDiffPercent =
    priceHasChanged && originalPrice && originalPrice > 0
      ? Math.round((priceDiff / originalPrice) * 100)
      : null;
  const isLargePriceJump = priceDiffPercent !== null && Math.abs(priceDiffPercent) >= 20;

  // Load available catalog facets from backend
  useEffect(() => {
    let cancelled = false;
    fetchCatalogFacets()
      .then(data => {
        if (!cancelled && data.length > 0) setFacets(data);
      })
      .catch(() => {
        // Fallback to DEFAULT_FACETS
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Load full product details (including existing facets) when editing
  useEffect(() => {
    if (!product) return;
    let cancelled = false;

    adminApi
      .getProductDetails(product.id)
      .then(details => {
        if (cancelled) return;
        setExistingDetails(details);
        setName(details.name);
        setBasePrice(String(details.price));
        setDescription(details.description ?? '');
        setHeightCm(details.heightCm != null ? String(details.heightCm) : '');
        setWidthCm(details.widthCm != null ? String(details.widthCm) : '');
        setPackaging(details.packaging ?? '');
        setImageUrl(details.images[0]?.imageUrl ?? product.imageUrl ?? '');
        setSelectedFacetIds(details.facets.map(f => f.id));
        setComposition(
          details.composition.map(c => ({
            flowerName: c.flowerName,
            stemCount: c.stemCount,
            note: c.note ?? '',
          }))
        );
      })
      .catch(() => {
        // Basic product fields from list remain editable
      })
      .finally(() => {
        if (!cancelled) setLoadingDetails(false);
      });

    return () => {
      cancelled = true;
    };
  }, [product]);

  // Close on Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, saving]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    const parsedPrice = Number(basePrice);
    const parsedQty = Number(quantityAvailable);

    if (!isEdit && !/^[A-Za-z0-9-]+$/.test(sku.trim())) {
      setError('SKU має містити лише латинські літери, цифри та дефіс (наприклад, FIO-205).');
      return;
    }
    if (!name.trim()) {
      setError('Вкажіть назву букета.');
      return;
    }
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      setError('Вкажіть коректну ціну.');
      return;
    }
    if (!Number.isInteger(parsedQty) || parsedQty < 0) {
      setError('Залишок має бути цілим невід’ємним числом.');
      return;
    }

    // EAN-507 / EAN-529: require explicit confirmation when changing bouquet price
    if (priceHasChanged && !pendingPriceConfirm) {
      setPendingPriceConfirm(true);
      return;
    }

    const validComposition = composition
      .filter(row => row.flowerName.trim() && row.stemCount > 0)
      .map(row => ({
        flowerName: row.flowerName.trim(),
        stemCount: Math.max(1, Math.round(row.stemCount)),
        note: row.note?.trim() || null,
      }));

    const images = imageUrl.trim()
      ? [
          {
            imageUrl: imageUrl.trim(),
            altText: name.trim(),
            sortOrder: 0,
          },
          ...(existingDetails?.images.slice(1).map((img, idx) => ({
            imageUrl: img.imageUrl,
            altText: img.altText,
            sortOrder: idx + 1,
          })) ?? []),
        ]
      : existingDetails?.images.map(img => ({
          imageUrl: img.imageUrl,
          altText: img.altText,
          sortOrder: img.sortOrder,
        })) ?? null;

    const payload: AdminProductUpsertPayload = {
      name: name.trim(),
      basePrice: parsedPrice,
      quantityAvailable: parsedQty,
      status,
      description: description.trim() || null,
      heightCm: heightCm.trim() ? Number(heightCm) : null,
      widthCm: widthCm.trim() ? Number(widthCm) : null,
      packaging: packaging.trim() || null,
      images,
      composition: validComposition.length > 0 ? validComposition : null,
      facetIds: selectedFacetIds,
    };

    setSaving(true);
    try {
      if (isEdit && product) {
        await adminApi.updateProduct(token, product.id, payload);
      } else {
        await adminApi.createProduct(token, { ...payload, sku: sku.trim().toUpperCase() });
      }
      onSaved();
      onClose();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onUnauthorized();
      } else if (err instanceof ApiError && err.status === 409) {
        setError('Букет із таким SKU вже існує.');
      } else if (err instanceof ApiError && err.status === 400) {
        setError('Перевірте коректність введених полів та обраних фільтрів.');
      } else {
        setError('Не вдалося зберегти букет. Спробуйте ще раз.');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm"
        onClick={() => {
          if (!saving) onClose();
        }}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="bouquet-form-title"
        className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-[#481A3F] bg-[#240D20] text-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#431A3C] px-6 py-4">
          <h2 id="bouquet-form-title" className="font-serif text-xl text-white">
            {isEdit ? `Редагувати букет · ${product?.sku}` : 'Новий букет'}
          </h2>
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            aria-label="Закрити форму"
            className="rounded-full p-1.5 text-white/60 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        {loadingDetails ? (
          <div className="flex items-center justify-center gap-2 py-20 text-sm text-white/60">
            <Loader2 className="h-5 w-5 animate-spin text-[#F5B2E2]" />
            <span>Завантаження параметрів букета…</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
            {error && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xl border border-red-400/30 bg-red-500/10 p-3 text-xs text-red-200"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {!isEdit && (
                <label className="flex flex-col gap-1 text-xs text-[#FFD7F1]/85">
                  SKU *
                  <input
                    required
                    value={sku}
                    onChange={e => setSku(e.target.value)}
                    placeholder="FIO-201"
                    className={fieldClass}
                  />
                </label>
              )}

              <label className={`flex flex-col gap-1 text-xs text-[#FFD7F1]/85 ${isEdit ? 'sm:col-span-2' : ''}`}>
                Назва букета *
                <input
                  required
                  maxLength={180}
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Наприклад: Velvet Peony Noir"
                  className={fieldClass}
                />
              </label>

              <label className="flex flex-col gap-1 text-xs text-[#FFD7F1]/85">
                Ціна (₴) *
                <input
                  required
                  type="number"
                  min={0}
                  step={10}
                  value={basePrice}
                  onChange={e => {
                    setBasePrice(e.target.value);
                    setPendingPriceConfirm(false);
                  }}
                  className={fieldClass}
                />
                {priceHasChanged && originalPrice !== null && (
                  <span className="text-[11px] text-amber-200">
                    Було {formatUah(originalPrice)} → зміна {priceDiff > 0 ? '+' : ''}
                    {formatUah(priceDiff)}
                    {priceDiffPercent !== null ? ` (${priceDiffPercent > 0 ? '+' : ''}${priceDiffPercent}%)` : ''}
                  </span>
                )}
              </label>

              <label className="flex flex-col gap-1 text-xs text-[#FFD7F1]/85">
                Залишок (шт.) *
                <input
                  required
                  type="number"
                  min={0}
                  step={1}
                  value={quantityAvailable}
                  onChange={e => setQuantityAvailable(e.target.value)}
                  className={fieldClass}
                />
              </label>

              <label className="flex flex-col gap-1 text-xs text-[#FFD7F1]/85">
                Статус на вітрині
                <select
                  value={status}
                  onChange={e => setStatus(e.target.value as AdminProduct['status'])}
                  className={fieldClass}
                >
                  <option value="available">На вітрині</option>
                  <option value="hidden">Прихований</option>
                  <option value="discontinued">Знято з продажу</option>
                </select>
              </label>

              <label className="flex flex-col gap-1 text-xs text-[#FFD7F1]/85">
                URL головного фото
                <input
                  type="url"
                  value={imageUrl}
                  onChange={e => setImageUrl(e.target.value)}
                  placeholder="https://..."
                  className={fieldClass}
                />
              </label>

              <label className="flex flex-col gap-1 text-xs text-[#FFD7F1]/85">
                Висота (см)
                <input
                  type="number"
                  min={0}
                  value={heightCm}
                  onChange={e => setHeightCm(e.target.value)}
                  placeholder="45"
                  className={fieldClass}
                />
              </label>

              <label className="flex flex-col gap-1 text-xs text-[#FFD7F1]/85">
                Ширина (см)
                <input
                  type="number"
                  min={0}
                  value={widthCm}
                  onChange={e => setWidthCm(e.target.value)}
                  placeholder="35"
                  className={fieldClass}
                />
              </label>

              <label className="sm:col-span-2 flex flex-col gap-1 text-xs text-[#FFD7F1]/85">
                Пакування
                <input
                  maxLength={500}
                  value={packaging}
                  onChange={e => setPackaging(e.target.value)}
                  placeholder="Дизайнерський матовий папір і шовкова стрічка"
                  className={fieldClass}
                />
              </label>

              <label className="sm:col-span-2 flex flex-col gap-1 text-xs text-[#FFD7F1]/85">
                Опис
                <textarea
                  rows={2}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Короткий опис композиції…"
                  className={`${fieldClass} resize-y`}
                />
              </label>
            </div>

            {/* Bouquet Composition Editor (EAN-507 / EAN-529) */}
            <div className="space-y-3 rounded-2xl border border-[#481A3F] bg-[#1B0918]/80 p-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-white">Склад букета</h3>
                  <p className="text-[11px] text-white/50">Квіти та кількість стебел у композиції</p>
                </div>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    setComposition(prev => [...prev, { flowerName: '', stemCount: 5, note: '' }])
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-[#522149] px-2.5 py-1 text-xs font-medium text-[#F5B2E2] hover:border-[#F5B2E2]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Додати квітку</span>
                </button>
              </div>

              {composition.length === 0 ? (
                <p className="text-xs italic text-white/40">Склад ще не заповнено.</p>
              ) : (
                <div className="space-y-2">
                  {composition.map((row, index) => (
                    <div key={index} className="grid grid-cols-[1fr_76px_auto] gap-2 items-center">
                      <input
                        type="text"
                        placeholder="Назва квітки (напр. Троянда)"
                        value={row.flowerName}
                        onChange={e =>
                          setComposition(prev =>
                            prev.map((item, idx) =>
                              idx === index ? { ...item, flowerName: e.target.value } : item
                            )
                          )
                        }
                        className={fieldClass}
                      />
                      <input
                        type="number"
                        min={1}
                        max={500}
                        aria-label="Кількість стебел"
                        value={row.stemCount}
                        onChange={e =>
                          setComposition(prev =>
                            prev.map((item, idx) =>
                              idx === index ? { ...item, stemCount: Number(e.target.value) || 1 } : item
                            )
                          )
                        }
                        className={`${fieldClass} text-center`}
                      />
                      <button
                        type="button"
                        aria-label="Видалити позицію складу"
                        onClick={() => setComposition(prev => prev.filter((_, idx) => idx !== index))}
                        className="rounded-xl p-2 text-white/40 hover:bg-red-500/10 hover:text-red-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Catalog Filters Selector (EAN-533) */}
            <BouquetFacetsSelector
              facets={facets}
              selectedFacetIds={selectedFacetIds}
              onChange={setSelectedFacetIds}
              disabled={saving}
            />

            {/* Price Change Confirmation Banner (EAN-507 / EAN-529) */}
            {pendingPriceConfirm && originalPrice !== null && (
              <div
                role="alert"
                className={`rounded-2xl border p-4 space-y-2.5 text-xs ${
                  isLargePriceJump
                    ? 'border-red-400/45 bg-red-500/15 text-red-100'
                    : 'border-amber-300/45 bg-amber-400/15 text-amber-100'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <div className="space-y-1">
                    <p className="text-sm font-semibold">Підтвердіть зміну ціни букета</p>
                    <p className="font-mono text-sm">
                      <span className="line-through opacity-65">{formatUah(originalPrice)}</span>{' '}
                      <span className="font-bold">→ {formatUah(parsedCurrentPrice)}</span>{' '}
                      <span>
                        ({priceDiff > 0 ? '+' : ''}
                        {formatUah(priceDiff)}
                        {priceDiffPercent !== null ? `, ${priceDiffPercent > 0 ? '+' : ''}${priceDiffPercent}%` : ''})
                      </span>
                    </p>
                    {isLargePriceJump && (
                      <p className="font-semibold text-red-200">
                        Увага: ціна змінюється більш ніж на 20%! Перевірте, чи немає одруківки.
                      </p>
                    )}
                    <p className="opacity-80">
                      Нова ціна одразу оновиться у каталозі. Для клієнтів, у яких букет вже в кошику, система запросить підтвердження нової ціни перед оплатою.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Footer Actions */}
            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#431A3C] pt-4">
              {pendingPriceConfirm ? (
                <>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => setPendingPriceConfirm(false)}
                    className="rounded-full border border-[#522149] px-5 py-2 text-xs font-medium text-white/80 hover:border-[#F5B2E2]/60 hover:text-white"
                  >
                    Повернутися до редагування
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-full bg-amber-300 px-6 py-2 text-xs font-semibold text-[#1E0B1A] hover:bg-amber-200 disabled:opacity-50"
                  >
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4 stroke-[2.5]" />}
                    <span>Підтвердити нову ціну та зберегти</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={onClose}
                    className="rounded-full border border-[#522149] px-5 py-2 text-xs font-medium text-white/75 hover:border-[#F5B2E2]/60 hover:text-white"
                  >
                    Скасувати
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-full bg-[#F5B2E2] px-6 py-2 text-xs font-semibold text-[#1E0B1A] hover:bg-[#FDBDE9] disabled:opacity-50"
                  >
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    <span>{isEdit ? 'Зберегти зміни' : 'Створити букет'}</span>
                  </button>
                </>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

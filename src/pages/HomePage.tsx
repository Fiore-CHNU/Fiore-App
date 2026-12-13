import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  Flower2,
  Gift,
  Heart,
  Mail,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import { ProductCard } from '../components/catalog/ProductCard';
import { LazyImage } from '../components/common/LazyImage';
import { DEFAULT_FACETS, fetchCatalogFacets, fetchCatalogProducts, INITIAL_PRODUCTS } from '../services/api';
import type { CatalogFacetItem, CatalogProductItem } from '../types/catalog';

interface HomePageProps {
  onAddToCart: (product: CatalogProductItem) => void;
  onSelectProduct: (product: CatalogProductItem) => void;
}

const OCCASION_META: Record<string, { subtitle: string; icon: React.ComponentType<{ className?: string }> }> = {
  wedding: { subtitle: 'Вишукані весільні композиції', icon: Sparkles },
  birthday: { subtitle: 'Яскраві емоції у святковий день', icon: Gift },
  gratitude: { subtitle: 'Щирий жест уваги та вдячності', icon: Flower2 },
  romantic: { subtitle: 'Ніжні букети для особливих почуттів', icon: Heart },
};

const ADVANTAGES = [
  {
    icon: Flower2,
    title: 'Свіжі квіти щодня',
    description: 'Ранкові поставки та зберігання в аквабоксах для максимальної стійкості букета.',
  },
  {
    icon: Truck,
    title: 'Доставка по Чернівцях',
    description: 'Точні 2-годинні інтервали з 10:00 до 20:00. Безкоштовно від 1 500 ₴.',
  },
  {
    icon: Mail,
    title: 'Листівка в подарунок',
    description: 'Друкуємо ваше привітання на фірмовому бланку 10×15 см у крафтовому конверті.',
  },
  {
    icon: ShieldCheck,
    title: 'Прозорий статус',
    description: 'Відстежуйте шлях замовлення онлайн від збирання флористом до вручення.',
  },
];

export const HomePage: React.FC<HomePageProps> = ({ onAddToCart, onSelectProduct }) => {
  const [featuredProducts, setFeaturedProducts] = useState<CatalogProductItem[]>([]);
  const [occasions, setOccasions] = useState<CatalogFacetItem[]>(
    DEFAULT_FACETS.filter(f => f.kind.toLowerCase() === 'occasion')
  );
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    Promise.all([
      fetchCatalogProducts({ page: 1, pageSize: 4, sort: 'newest', inStockOnly: true }),
      fetchCatalogFacets('occasion'),
    ])
      .then(([productsRes, facetsRes]) => {
        if (!active) return;
        setFeaturedProducts(productsRes.items.slice(0, 4));
        if (facetsRes.length > 0) {
          setOccasions(facetsRes);
        }
      })
      .catch(() => {
        if (!active) return;
        setFeaturedProducts(INITIAL_PRODUCTS.slice(0, 4));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const heroProduct = featuredProducts[0] ?? INITIAL_PRODUCTS[0];

  return (
    <main className="overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative border-b border-[#36132F] bg-gradient-to-b from-[#260D21] via-[#1E0B1A] to-[#1E0B1A]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 left-1/2 h-96 w-[640px] -translate-x-1/2 rounded-full bg-[#F5B2E2]/10 blur-3xl"
        />

        <div className="relative mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-10 px-4 py-12 sm:px-8 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:px-12 lg:py-20">
          {/* Left Copy */}
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#522149] bg-[#2B1127]/80 px-3.5 py-1.5 text-xs font-medium tracking-wider text-[#FFD7F1]">
              <Sparkles className="h-3.5 w-3.5 text-[#F5B2E2]" />
              <span>Авторська флористика у Чернівцях</span>
            </div>

            <h1 className="font-serif text-4xl font-medium leading-[1.12] tracking-wide text-white sm:text-5xl lg:text-6xl">
              Мистецтво квітів <br className="hidden sm:inline" />
              <span className="font-script text-5xl font-normal text-[#F5B2E2] sm:text-6xl lg:text-7xl">
                у кожній пелюстці
              </span>
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-white/75 sm:text-base">
              Збираємо преміальні букети ручної роботи зі свіжих квітів, додаємо безкоштовну
              дизайнерську листівку та доставляємо вчасно до найважливіших моментів.
            </p>

            <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
              <Link
                to="/catalog"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#F5B2E2] px-7 py-3.5 text-sm font-bold tracking-wide text-[#1E0B1A] shadow-lg shadow-[#F5B2E2]/15 transition-all hover:bg-[#FDBDE9] active:scale-95"
              >
                <span>Переглянути каталог</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#occasions"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#522149] bg-[#2B1127]/70 px-6 py-3.5 text-sm font-semibold text-[#FFD7F1] transition-colors hover:border-[#F5B2E2]/60 hover:bg-[#3A1633]"
              >
                <span>Підібрати за приводом</span>
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-xs text-white/60">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#F5B2E2]" />
                Доставка від 90 хвилин
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Truck className="h-3.5 w-3.5 text-[#F5B2E2]" />
                Безкоштовно від 1 500 ₴
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-[#F5B2E2]" />
                Листівка 10×15 см у подарунок
              </span>
            </div>
          </div>

          {/* Right Featured Showcase */}
          <div className="lg:col-span-5">
            <div
              onClick={() => onSelectProduct(heroProduct)}
              role="button"
              tabIndex={0}
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectProduct(heroProduct);
                }
              }}
              className="group relative mx-auto max-w-md cursor-pointer overflow-hidden rounded-3xl border border-[#522149] bg-[#2B1127] p-3 shadow-2xl transition-all duration-300 hover:border-[#F5B2E2]/50"
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-[#1E0B1A]">
                <LazyImage
                  src={heroProduct.imageUrl}
                  alt={heroProduct.name}
                  aspectRatio="aspect-[4/5]"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1E0B1A] via-[#1E0B1A]/75 to-transparent p-5 pt-14">
                  <span className="mb-1.5 inline-block rounded-full border border-[#F5B2E2]/40 bg-[#1E0B1A]/80 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#F5B2E2]">
                    Букет дня
                  </span>
                  <div className="flex items-end justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="truncate font-serif text-xl font-medium text-white group-hover:text-[#F5B2E2] transition-colors">
                        {heroProduct.name}
                      </h2>
                      <p className="mt-0.5 text-base font-bold text-[#FFD7F1]">
                        {heroProduct.currency}{heroProduct.price.toLocaleString('uk-UA')}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-[#F5B2E2] px-4 py-2 text-xs font-bold text-[#1E0B1A] transition-colors group-hover:bg-[#FDBDE9]">
                      Детальніше
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Occasions Section */}
      <section id="occasions" className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#F5B2E2]">
              Колекції за настроєм
            </p>
            <h2 className="mt-1 font-serif text-2xl font-medium text-white sm:text-3xl">
              Оберіть букет до приводу
            </h2>
          </div>
          <Link
            to="/catalog"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#F5B2E2] hover:text-[#FDBDE9] transition-colors"
          >
            <span>Усі фільтри в каталозі</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {occasions.slice(0, 4).map(occasion => {
            const meta = OCCASION_META[occasion.slug] ?? {
              subtitle: 'Авторські композиції Fiore',
              icon: Flower2,
            };
            const Icon = meta.icon;

            return (
              <Link
                key={occasion.id}
                to={`/catalog?occasion=${encodeURIComponent(occasion.slug)}`}
                className="group flex flex-col justify-between rounded-2xl border border-[#431A3B] bg-[#260E21] p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#F5B2E2]/60 hover:bg-[#2F122A]"
              >
                <div>
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-[#522149] bg-[#3A1633] text-[#F5B2E2] transition-colors group-hover:bg-[#F5B2E2] group-hover:text-[#1E0B1A]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-serif text-xl font-medium text-white group-hover:text-[#F5B2E2] transition-colors">
                    {occasion.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-white/60">{meta.subtitle}</p>
                </div>

                <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-[#F5B2E2]">
                  <span>Переглянути</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Bouquets */}
      <section className="border-y border-[#36132F] bg-[#240C20]/60">
        <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
          <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#F5B2E2]">
                Вітрина бутика
              </p>
              <h2 className="mt-1 font-serif text-2xl font-medium text-white sm:text-3xl">
                Нові надходження
              </h2>
            </div>
            <Link
              to="/catalog"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#F5B2E2] hover:text-[#FDBDE9] transition-colors"
            >
              <span>Відкрити весь каталог</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="flex flex-col gap-3">
                  <div className="aspect-[4/5] w-full animate-pulse rounded-2xl bg-[#2D1227]" />
                  <div className="h-5 w-2/3 animate-pulse rounded bg-[#2D1227]" />
                  <div className="h-4 w-1/3 animate-pulse rounded bg-[#2D1227]" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {featuredProducts.map(product => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={onAddToCart}
                  onSelectProduct={onSelectProduct}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Why Fiore */}
      <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
        <div className="mb-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#F5B2E2]">
            Стандарти Fiore
          </p>
          <h2 className="mt-1 font-serif text-2xl font-medium text-white sm:text-3xl">
            Турбота у кожній деталі
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ADVANTAGES.map(item => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-[#431A3B] bg-[#260E21] p-5"
              >
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#3A1633] text-[#F5B2E2]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-serif text-lg font-medium text-white">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-white/65">{item.description}</p>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
};

import { useMemo, useState } from 'react';
import {
  MagazineArticle,
  MagazineCategory,
  MagazineCategoryId,
  MagazineTag,
} from '../../types/magazine';
import {
  computeArticleTags,
  filterAndSortArticles,
  formatDateSk,
  getArticleReadingTime,
} from '../../utils/magazineLogic';
import { SmartImage } from '../SmartImage';

interface MagazineCategoryPageProps {
  category: MagazineCategory;
  allCategories: MagazineCategory[];
  articles: MagazineArticle[];
  ratingsSummary: Record<string, { average: number; count: number; userVote?: number }>;
  onSelectCategory: (categoryId: MagazineCategoryId) => void;
  onSelectArticle: (slug: string) => void;
  onBackHome: () => void;
}

const ALL_TAGS: (MagazineTag | 'all')[] = [
  'all',
  'Najnovšie',
  'Odporúčané',
  'Vedecký objav',
  'Kozmonautika',
  'Astronomická udalosť',
  'Aktualizované',
];

export function MagazineCategoryPage({
  category,
  allCategories,
  articles,
  ratingsSummary,
  onSelectCategory,
  onSelectArticle,
  onBackHome,
}: MagazineCategoryPageProps) {
  const [query, setQuery] = useState('');
  const [tagFilter, setTagFilter] = useState<MagazineTag | 'all'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'title' | 'popular'>('newest');

  const categoryArticles = useMemo(() => {
    return filterAndSortArticles(
      articles,
      {
        query,
        categoryId: category.id,
        tag: tagFilter,
        astronomicalObject: '',
        sourceOrganization: '',
        dateFrom: '',
        dateTo: '',
        sortBy,
      },
      ratingsSummary
    );
  }, [articles, category.id, query, tagFilter, sortBy, ratingsSummary]);

  return (
    <div className="w-full bg-transparent min-h-screen">
      {/* Dedicated Category Atmospheric Hero */}
      <section className="relative w-full min-h-[340px] sm:min-h-[390px] overflow-hidden border-b border-outline-variant/35 bg-[#060913]">
        <div className="absolute inset-0">
          <SmartImage
            src={category.heroImage}
            alt={category.title}
            className="w-full h-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#060913] via-[#060913]/75 to-[#060913]/45" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 flex flex-col justify-end min-h-[340px] sm:min-h-[390px]">
          <button
            type="button"
            onClick={onBackHome}
            className="w-fit inline-flex items-center gap-1.5 text-xs text-slate-200 hover:text-primary transition-colors mb-4 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              arrow_back
            </span>
            <span>Späť na Astronomický magazín</span>
          </button>

          <span
            className="text-xs font-mono uppercase tracking-[0.16em]"
            style={{ color: category.accentHex }}
          >
            Kategória {category.number} · {category.photoCredit}
          </span>
          <h1 className="font-display-md text-3xl sm:text-4xl lg:text-5xl text-white mt-2">
            {category.title}
          </h1>
          <p className="text-sm sm:text-base text-slate-200/95 max-w-3xl mt-3 leading-relaxed">
            {category.description}
          </p>
          <p className="text-xs font-mono text-slate-300/85 mt-3">
            Redakčný štýl: {category.editorialTone}
          </p>
        </div>
      </section>

      {/* Horizontal Switcher Across All 10 Categories */}
      <div className="border-b border-outline-variant/30 bg-surface-container-lowest/75 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-2 overflow-x-auto">
          {allCategories.map((cat) => {
            const active = cat.id === category.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-primary text-on-primary font-semibold'
                    : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {cat.number}. {cat.title}
              </button>
            );
          })}
        </div>
      </div>

      {/* Category Search, Tag Filter & Article Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <div className="rounded-2xl bg-surface-container-low/90 border border-outline-variant/45 p-4 mb-8 grid grid-cols-1 md:grid-cols-4 gap-3 items-center">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Hľadať v tejto kategórii…"
            aria-label="Hľadať v kategórii"
            className="md:col-span-2 px-3.5 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/45 text-sm text-on-surface"
          />
          <select
            value={tagFilter}
            onChange={(e) => setTagFilter(e.target.value as MagazineTag | 'all')}
            aria-label="Filtrovať podľa štítku"
            className="px-3.5 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/45 text-sm text-on-surface"
          >
            {ALL_TAGS.map((t) => (
              <option key={t} value={t}>
                {t === 'all' ? 'Všetky štítky' : t}
              </option>
            ))}
          </select>
          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as 'newest' | 'oldest' | 'title' | 'popular')
            }
            aria-label="Zoradiť články"
            className="px-3.5 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/45 text-sm text-on-surface"
          >
            <option value="newest">Najnovšie prvé</option>
            <option value="oldest">Najstaršie prvé</option>
            <option value="title">Podľa abecedy (A–Z)</option>
            <option value="popular">Najlepšie hodnotené</option>
          </select>
        </div>

        {categoryArticles.length === 0 ? (
          <div className="rounded-2xl bg-surface-container-low border border-outline-variant/40 p-8 text-center">
            <p className="text-on-surface-variant">
              Pre zadané filtre neboli v tejto kategórii nájdené žiadne publikované články.
            </p>
            {(query || tagFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setTagFilter('all');
                }}
                className="mt-4 px-4 py-2 rounded-lg bg-primary text-on-primary text-xs font-semibold cursor-pointer"
              >
                Zrušiť filtre kategórie
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categoryArticles.map((art) => {
              const tags = computeArticleTags(art);
              return (
                <button
                  key={art.id}
                  type="button"
                  onClick={() => onSelectArticle(art.slug)}
                  className="group text-left rounded-2xl overflow-hidden bg-surface-container-low/95 border border-outline-variant/45 hover:border-primary/60 flex flex-col transition-colors cursor-pointer shadow-lg"
                >
                  <div className="aspect-[16/10] w-full bg-black overflow-hidden relative">
                    <SmartImage
                      src={art.heroImage}
                      alt={art.heroAlt || art.title}
                      fallbackTitle={art.title}
                      placeholderLabel={category.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-5 flex flex-col gap-2.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-on-surface-variant">
                      <span>{formatDateSk(art.publishedAt)}</span>
                      <span>·</span>
                      <span className="text-slate-300">{getArticleReadingTime(art)} min čítania</span>
                      <span>·</span>
                      <span className="text-celestial-gold">{art.verificationLevel}</span>
                    </div>
                    <h2 className="font-headline-sm text-lg text-on-surface group-hover:text-primary transition-colors leading-snug">
                      {art.title}
                    </h2>
                    <p className="text-sm text-on-surface-variant line-clamp-3 leading-relaxed">
                      {art.intro}
                    </p>
                    <div className="mt-auto pt-3 border-t border-outline-variant/25 flex items-center justify-between text-xs text-on-surface-variant">
                      <span>{art.author}</span>
                      <span className="text-primary font-medium">
                        {tags[0] || 'Čítať článok'} →
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

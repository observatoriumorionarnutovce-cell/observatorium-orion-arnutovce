import { useMemo, useState } from 'react';
import { ENCYCLOPEDIA_ARTICLES } from '../../data/encyclopediaDatabase';
import { EncyclopediaArticle } from '../../types/encyclopedia';
import { NavigateFn } from '../../types/navigation';
import { SmartImage } from '../SmartImage';
import { OPTIC_EASE } from '../MotionPrimitives';
import { AnimatePresence, motion } from 'motion/react';

interface OrionDeepSkyGalleryProps {
  onNavigate: NavigateFn;
  onFocusDesignation?: (designation: string) => void;
}

type DsoFilterTab = 'all' | 'galaxie' | 'hmloviny' | 'hviezdokopy';

export function OrionDeepSkyGallery({ onNavigate, onFocusDesignation }: OrionDeepSkyGalleryProps) {
  const [filterTab, setFilterTab] = useState<DsoFilterTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedArticle, setSelectedArticle] = useState<EncyclopediaArticle | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [imageModalUrl, setImageModalUrl] = useState<string | null>(null);

  // Filter encyclopedia articles to DSO categories (galaxie, hmloviny, hviezdokopy or Messier/NGC)
  const dsoArticles = useMemo(() => {
    return ENCYCLOPEDIA_ARTICLES.filter((art) => {
      const isDsoCat =
        art.category === 'galaxie' ||
        art.category === 'hmloviny' ||
        art.category === 'hviezdokopy';
      const isMessierOrNgc =
        /^(M\s*\d+|NGC\s*\d+|IC\s*\d+|Caldwell\s*\d+)/i.test(art.scientificDesignation) ||
        /^(M\s*\d+|NGC\s*\d+|IC\s*\d+)/i.test(art.id);
      return isDsoCat || isMessierOrNgc;
    });
  }, []);

  const filteredArticles = useMemo(() => {
    return dsoArticles.filter((art) => {
      if (filterTab !== 'all' && art.category !== filterTab) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchTitle = art.name.sk.toLowerCase().includes(q) || art.name.en.toLowerCase().includes(q);
        const matchDesig = art.scientificDesignation.toLowerCase().includes(q) || art.id.toLowerCase().includes(q);
        const matchConst = art.constellationName?.sk.toLowerCase().includes(q) || false;
        if (!matchTitle && !matchDesig && !matchConst) return false;
      }
      return true;
    });
  }, [dsoArticles, filterTab, searchQuery]);

  const stats = useMemo(() => {
    return {
      total: dsoArticles.length,
      galaxie: dsoArticles.filter((a) => a.category === 'galaxie').length,
      hmloviny: dsoArticles.filter((a) => a.category === 'hmloviny').length,
      hviezdokopy: dsoArticles.filter((a) => a.category === 'hviezdokopy').length,
    };
  }, [dsoArticles]);

  const handleOpenDetail = (article: EncyclopediaArticle) => {
    setSelectedArticle(article);
    setModalOpen(true);
  };

  const handleCloseDetail = () => {
    setModalOpen(false);
  };

  const handleFocusInPlanetarium = (article: EncyclopediaArticle) => {
    setModalOpen(false);
    if (onFocusDesignation) {
      const desig = article.scientificDesignation || article.id;
      onFocusDesignation(desig);
    }
  };

  const categoryLabelSk = (cat: string) => {
    switch (cat) {
      case 'galaxie':
        return 'Galaxia';
      case 'hmloviny':
        return 'Hmlovina';
      case 'hviezdokopy':
        return 'Hviezdokopa';
      default:
        return 'Objekt DSO';
    }
  };

  return (
    <div className="w-full space-y-6 pt-4 pb-8">
      {/* Section Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-surface-container/92 backdrop-blur-xl border border-outline-variant/35 rounded-2xl p-5 shadow-xl">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-primary">
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              cyclone
            </span>
            <span>Galéria hlbokého vesmíru · {stats.total} overených objektov z Encyklopédie</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-on-surface tracking-tight">
            Galaxie, hmloviny a hviezdokopy v planetáriu
          </h2>
          <p className="text-xs text-on-surface-variant max-w-2xl leading-relaxed">
            Fotografie a vedecké údaje sú priamo prepojené s Encyklopédiou Observatória Orion.
            Kliknutím na objekt zobrazíte detail, licenciu zdroja alebo ho môžete priamo zacieliť v planetáriu.
          </p>
        </div>

        {/* Search & Filter Tabs */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-on-surface-variant">
              <span className="material-symbols-outlined text-[18px]">search</span>
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Hľadať objekt (M42, NGC, Androméda…)"
              aria-label="Hľadať objekt hlbokého vesmíru"
              className="w-full sm:w-64 pl-9 pr-3 py-2 rounded-xl bg-surface-container-low border border-outline-variant/45 text-xs text-on-surface placeholder:text-on-surface-variant/75 focus:outline-none focus:border-primary"
            />
          </div>

          <div className="flex items-center gap-1 bg-surface-container-low p-1 rounded-xl border border-outline-variant/40">
            {(
              [
                ['all', 'Všetko'],
                ['galaxie', `Galaxie (${stats.galaxie})`],
                ['hmloviny', `Hmloviny (${stats.hmloviny})`],
                ['hviezdokopy', `Hviezdokopy (${stats.hviezdokopy})`],
              ] as Array<[DsoFilterTab, string]>
            ).map(([tabId, label]) => (
              <button
                key={tabId}
                type="button"
                onClick={() => setFilterTab(tabId)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  filterTab === tabId
                    ? 'bg-primary text-on-primary font-semibold shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid of DSO Items */}
      {filteredArticles.length === 0 ? (
        <div className="rounded-2xl bg-surface-container border border-outline-variant/35 p-12 text-center space-y-3">
          <span className="material-symbols-outlined text-4xl text-on-surface-variant" aria-hidden="true">
            search_off
          </span>
          <p className="text-sm font-semibold text-on-surface">Nenašli sa žiadne objekty hlbokého vesmíru</p>
          <p className="text-xs text-on-surface-variant">Skúste upraviť vyhľadávací výraz alebo zmeniť kategóriu.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredArticles.map((art) => {
            const hasImage = Boolean(art.image);
            const attribution = art.imageAttribution;

            return (
              <motion.article
                key={art.id}
                whileHover={{ y: -3 }}
                transition={{ duration: 0.16, ease: OPTIC_EASE }}
                className="group rounded-2xl bg-surface-container dark:bg-[#0D1323] border border-outline-variant/45 hover:border-primary/60 overflow-hidden shadow-xl flex flex-col justify-between"
              >
                <div
                  className="relative h-48 w-full overflow-hidden bg-surface-container-lowest cursor-pointer"
                  onClick={() => handleOpenDetail(art)}
                >
                  {hasImage ? (
                    <SmartImage
                      src={art.image}
                      alt={art.name.sk}
                      fallbackTitle={art.name.sk}
                      placeholderLabel={art.scientificDesignation}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-surface-container-low text-center gap-2">
                      <span className="material-symbols-outlined text-3xl text-on-surface-variant" aria-hidden="true">
                        image_not_supported
                      </span>
                      <span className="text-xs font-mono text-on-surface-variant">Fotografia zatiaľ nie je dostupná</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#060913]/90 via-transparent to-transparent" />
                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span className="px-2.5 py-1 rounded-md bg-[#060913]/85 backdrop-blur-md text-[10px] font-mono uppercase tracking-wider text-primary font-semibold border border-primary/30">
                      {art.scientificDesignation || art.id}
                    </span>
                    <span className="px-2 py-1 rounded-md bg-[#060913]/85 backdrop-blur-md text-[10px] font-mono text-on-surface-variant border border-outline-variant/40">
                      {categoryLabelSk(art.category)}
                    </span>
                  </div>
                  <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
                    <span className="text-xs font-mono text-slate-200 truncate">
                      {art.constellationName?.sk || 'Súhvezdie'}
                    </span>
                    <span className="text-[11px] font-mono text-primary font-medium">
                      {art.distanceLabel.sk}
                    </span>
                  </div>
                </div>

                <div className="p-4 flex flex-col gap-3 flex-1 justify-between">
                  <div className="space-y-1">
                    <h3
                      onClick={() => handleOpenDetail(art)}
                      className="font-headline-sm text-base text-on-surface group-hover:text-primary transition-colors cursor-pointer truncate"
                    >
                      {art.name.sk}
                    </h3>
                    <p className="text-xs text-on-surface-variant line-clamp-2 leading-relaxed">
                      {art.summary.sk}
                    </p>
                  </div>

                  {attribution && (
                    <div className="text-[10px] font-mono text-on-surface-variant/75 truncate border-t border-outline-variant/25 pt-2">
                      Zdroj: {attribution.sourceName} · {attribution.license}
                    </div>
                  )}

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleOpenDetail(art)}
                      className="flex-1 px-3 py-2 rounded-xl bg-surface-container-low hover:bg-surface-container-high border border-outline-variant/40 text-xs font-semibold text-on-surface transition-colors cursor-pointer text-center"
                    >
                      Detail
                    </button>
                    <button
                      type="button"
                      onClick={() => handleFocusInPlanetarium(art)}
                      title="Zacieliť v planetáriu"
                      className="px-3 py-2 rounded-xl bg-primary text-on-primary hover:bg-primary-container text-xs font-semibold transition-colors cursor-pointer inline-flex items-center justify-center gap-1 shrink-0"
                    >
                      <span className="material-symbols-outlined text-[16px]">center_focus_strong</span>
                      <span className="hidden sm:inline">Zacieliť</span>
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      {/* DSO Detail & Licensing Modal */}
      <AnimatePresence>
        {modalOpen && selectedArticle && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="dso-modal-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] bg-[#060913]/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
            onClick={(e) => {
              if (e.target === e.currentTarget) handleCloseDetail();
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.2, ease: OPTIC_EASE }}
              className="relative w-full max-w-4xl bg-surface-container dark:bg-[#0D1323] border border-outline-variant/45 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-outline-variant/35 bg-surface-container-lowest/70">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="px-3 py-1 rounded-lg bg-primary/15 text-primary text-xs font-mono font-semibold border border-primary/40 shrink-0">
                    {selectedArticle.scientificDesignation || selectedArticle.id}
                  </span>
                  <h3 id="dso-modal-title" className="text-lg font-bold text-on-surface truncate">
                    {selectedArticle.name.sk}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={handleCloseDetail}
                  aria-label="Zavrieť okno"
                  className="w-8 h-8 rounded-full bg-surface-container-low hover:bg-surface-container-high text-on-surface flex items-center justify-center cursor-pointer shrink-0"
                >
                  ✕
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 overflow-y-auto space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                  {/* Image View */}
                  <div className="space-y-3">
                    <div className="relative rounded-2xl overflow-hidden bg-surface-container-lowest border border-outline-variant/40 aspect-[4/3] group">
                      {selectedArticle.image ? (
                        <img
                          src={selectedArticle.image}
                          alt={selectedArticle.name.sk}
                          className="w-full h-full object-cover cursor-zoom-in"
                          onClick={() => setImageModalUrl(selectedArticle.image)}
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-on-surface-variant gap-2">
                          <span className="material-symbols-outlined text-4xl">image_not_supported</span>
                          <span className="text-xs font-mono">Fotografia zatiaľ nie je dostupná</span>
                        </div>
                      )}
                      {selectedArticle.image && (
                        <button
                          type="button"
                          onClick={() => setImageModalUrl(selectedArticle.image)}
                          className="absolute bottom-3 right-3 px-3 py-1.5 rounded-xl bg-surface/90 hover:bg-primary hover:text-on-primary text-xs font-semibold text-on-surface border border-outline-variant/40 backdrop-blur-md inline-flex items-center gap-1.5 cursor-pointer shadow-lg transition-colors"
                        >
                          <span className="material-symbols-outlined text-[16px]">zoom_in</span>
                          <span>Väčšie rozlíšenie</span>
                        </button>
                      )}
                    </div>

                    {/* Attribution & License Card */}
                    {selectedArticle.imageAttribution && (
                      <div className="rounded-xl bg-surface-container-low p-4 border border-outline-variant/30 space-y-2 text-xs text-on-surface-variant">
                        <div className="flex items-center justify-between font-mono text-[11px] text-primary">
                          <span>Zdroj: {selectedArticle.imageAttribution.sourceName}</span>
                          <span>{selectedArticle.imageAttribution.license}</span>
                        </div>
                        <p className="leading-relaxed">
                          Autor / Vlastník: <strong className="text-on-surface">{selectedArticle.imageAttribution.author}</strong>
                        </p>
                        {selectedArticle.imageAttribution.sourcePageUrl && (
                          <a
                            href={selectedArticle.imageAttribution.sourcePageUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-primary hover:underline"
                          >
                            <span>Pôvodný archívny odkaz</span>
                            <span className="material-symbols-outlined text-[14px]">open_in_new</span>
                          </a>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Scientific Data & Description */}
                  <div className="space-y-4">
                    <dl className="grid grid-cols-2 gap-3 text-xs bg-surface-container-low p-4 rounded-2xl border border-outline-variant/30">
                      <div>
                        <dt className="text-on-surface-variant">Typ objektu</dt>
                        <dd className="font-semibold text-on-surface mt-0.5">{selectedArticle.objectType.sk}</dd>
                      </div>
                      <div>
                        <dt className="text-on-surface-variant">Súhvezdie</dt>
                        <dd className="font-semibold text-on-surface mt-0.5">{selectedArticle.constellationName?.sk || '—'}</dd>
                      </div>
                      <div>
                        <dt className="text-on-surface-variant">Vzdialenosť</dt>
                        <dd className="font-semibold text-primary mt-0.5">{selectedArticle.distanceLabel.sk}</dd>
                      </div>
                      <div>
                        <dt className="text-on-surface-variant">Rektascenzia (RA)</dt>
                        <dd className="font-mono text-on-surface mt-0.5">{selectedArticle.raFormatted}</dd>
                      </div>
                      <div>
                        <dt className="text-on-surface-variant">Deklinácia (Dec)</dt>
                        <dd className="font-mono text-on-surface mt-0.5">{selectedArticle.decFormatted}</dd>
                      </div>
                      <div>
                        <dt className="text-on-surface-variant">Zdanlivá magnitúda</dt>
                        <dd className="font-mono text-on-surface mt-0.5">
                          {typeof selectedArticle.apparentMag === 'number' ? `${selectedArticle.apparentMag} mag` : '—'}
                        </dd>
                      </div>
                    </dl>

                    <div className="space-y-2">
                      <h4 className="text-xs font-mono uppercase tracking-wider text-primary">Vedecký opis z Encyklopédie</h4>
                      <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                        {selectedArticle.summary.sk}
                      </p>
                      <p className="text-xs text-on-surface-variant leading-relaxed">
                        {selectedArticle.scientificOverview.sk}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-outline-variant/35">
                  <button
                    type="button"
                    onClick={() => {
                      setModalOpen(false);
                      onNavigate('encyklopedia', { encyclopediaArticleId: selectedArticle.id });
                    }}
                    className="px-4 py-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container-high border border-outline-variant/45 text-xs font-semibold text-on-surface inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <span className="material-symbols-outlined text-[16px] text-primary">menu_book</span>
                    <span>Otvoriť kompletný záznam v Encyklopédii</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleFocusInPlanetarium(selectedArticle)}
                    className="px-5 py-2.5 rounded-xl bg-primary text-on-primary hover:bg-primary-container text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-lg transition-colors"
                  >
                    <span className="material-symbols-outlined text-[16px]">center_focus_strong</span>
                    <span>Zacieliť objekt v planetáriu</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lightbox High-Res Modal */}
      <AnimatePresence>
        {imageModalUrl && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Detail obrázka vo vysokom rozlíšení"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4 cursor-zoom-out"
            onClick={() => setImageModalUrl(null)}
          >
            <div className="relative max-w-6xl max-h-[90vh] flex items-center justify-center">
              <img src={imageModalUrl} alt="Vysoké rozlíšenie DSO" className="max-w-full max-h-[85vh] object-contain rounded-xl shadow-2xl" />
              <button
                type="button"
                onClick={() => setImageModalUrl(null)}
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-surface/90 text-on-surface flex items-center justify-center cursor-pointer shadow-xl border border-white/20"
              >
                ✕
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default OrionDeepSkyGallery;

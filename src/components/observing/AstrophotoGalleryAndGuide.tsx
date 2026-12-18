import { useEffect, useMemo, useState } from 'react';
import { ASTRO_GALLERY_ITEMS, GUIDE_STAGES } from '../../data/observingData';
import { NavigateFn } from '../../types/navigation';
import { AstrophotoCategory, AstrophotoItem } from '../../types/observing';
import { SmartImage } from '../SmartImage';

interface AstrophotoGallerySectionProps {
  onNavigate: NavigateFn;
}

const GALLERY_FILTERS: { id: AstrophotoCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'Všetky zábery' },
  { id: 'hmloviny', label: 'Hmloviny' },
  { id: 'planety-mesiac', label: 'Planéty a Mesiac' },
  { id: 'galaxie-kopy', label: 'Galaxie a hviezdokopy' },
  { id: 'sirokouhle', label: 'Širokouhlé pole' },
];

export function AstrophotoGallerySection({ onNavigate }: AstrophotoGallerySectionProps) {
  const [category, setCategory] = useState<AstrophotoCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPhoto, setSelectedPhoto] = useState<AstrophotoItem | null>(null);
  const [simulateEmpty, setSimulateEmpty] = useState(false);

  const visiblePhotos = useMemo(() => {
    if (simulateEmpty) return [];
    const q = searchQuery.trim().toLowerCase();
    return ASTRO_GALLERY_ITEMS.filter((item) => {
      const matchCat = category === 'all' || item.category === category;
      const matchSearch =
        !q ||
        item.objectName.toLowerCase().includes(q) ||
        item.designation.toLowerCase().includes(q) ||
        item.equipment.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [category, searchQuery, simulateEmpty]);

  useEffect(() => {
    if (!selectedPhoto) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedPhoto(null);
      } else if (e.key === 'ArrowRight' && visiblePhotos.length > 0) {
        const idx = visiblePhotos.findIndex((p) => p.id === selectedPhoto.id);
        setSelectedPhoto(visiblePhotos[(idx + 1) % visiblePhotos.length]);
      } else if (e.key === 'ArrowLeft' && visiblePhotos.length > 0) {
        const idx = visiblePhotos.findIndex((p) => p.id === selectedPhoto.id);
        setSelectedPhoto(visiblePhotos[(idx - 1 + visiblePhotos.length) % visiblePhotos.length]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedPhoto, visiblePhotos]);

  return (
    <section
      id="galeria-astro"
      aria-labelledby="heading-astrophoto-gallery"
      className="scroll-mt-32 flex flex-col gap-space-lg"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-md">
        <div className="flex flex-col gap-3 max-w-3xl">
          <span className="telemetry-label text-electric">
            03 · Galéria astrofotografií · Referenčné snímky a EXIF štruktúra
          </span>
          <h2 id="heading-astrophoto-gallery" className="font-headline-lg text-headline-lg text-on-surface astro-heading-shadow">
            Galéria objektov a technických metadát
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant astro-prose">
            Prehľad referenčných snímok s technickými parametrami expozície. Pri každej položke
            uvádzame úprimne, že ide o ilustračný referenčný záber k danému objektu, nie o
            originálnu archívnu snímku z Arnutoviec.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setSimulateEmpty((prev) => !prev)}
          className="px-3.5 py-2 rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-on-surface-variant font-label-sm text-label-sm uppercase self-start lg:self-auto shrink-0 cursor-pointer"
        >
          {simulateEmpty ? 'Obnoviť snímky' : 'Zobraziť stav prázdnej galérie'}
        </button>
      </div>

      {/* Filters & Search */}
      <div className="bg-surface-container rounded-xl p-4 border border-outline-variant/15 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="relative flex-1">
          <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant">
            search
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Hľadať objekt, techniku, ISO alebo lokalitu..."
            aria-label="Hľadať v galérii astrofotografií"
            className="w-full bg-surface-container-lowest text-on-surface placeholder:text-on-surface-variant/70 pl-11 pr-4 py-2.5 rounded-lg font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {GALLERY_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                setSimulateEmpty(false);
                setCategory(f.id);
              }}
              className={`px-3.5 py-2 rounded-lg font-label-sm text-label-sm uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                category === f.id && !simulateEmpty
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Gallery Grid or Empty / Search-Empty States */}
      {simulateEmpty ? (
        <div className="bg-surface-container/70 rounded-xl p-10 border border-outline-variant/15 text-center flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-4xl text-primary/70">photo_library</span>
          <h3 className="font-headline-md text-headline-md text-on-surface">
            V tejto galérii zatiaľ nie sú nahrané žiadne snímky
          </h3>
          <p className="font-body-md text-body-md text-on-surface-variant max-w-md">
            Po pridaní vlastných záberov z nočného snímania sa tu zobrazia náhľady vrátane expozičných
            metadát. Môžete obnoviť referenčnú sadu alebo si pozrieť Sprievodcu astrofotografiou.
          </p>
          <button
            type="button"
            onClick={() => setSimulateEmpty(false)}
            className="px-5 py-2.5 rounded-lg bg-primary text-on-primary font-title-md text-title-md cursor-pointer"
          >
            Zobraziť ilustračné referenčné snímky
          </button>
        </div>
      ) : visiblePhotos.length === 0 ? (
        <div className="bg-surface-container/70 rounded-xl p-10 border border-outline-variant/15 text-center flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-4xl text-electric/70">image_search</span>
          <h3 className="font-headline-md text-headline-md text-on-surface">
            Pre zadaný filter sa nenašla žiadna astrofotografia
          </h3>
          <p className="font-body-md text-body-md text-on-surface-variant max-w-md">
            Skúste upraviť hľadaný výraz alebo prepnite filter kategórie späť na „Všetky zábery“.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory('all');
              setSearchQuery('');
            }}
            className="px-5 py-2.5 rounded-lg bg-primary text-on-primary font-title-md text-title-md cursor-pointer"
          >
            Obnoviť celú galériu
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
          {visiblePhotos.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedPhoto(item)}
              className="group text-left bg-surface-container rounded-xl overflow-hidden border border-outline-variant/15 hover:border-electric/45 transition-all flex flex-col justify-between cursor-pointer focus-visible:outline-2 focus-visible:outline-primary"
            >
              <div className="relative h-52 w-full overflow-hidden bg-surface-container-lowest">
                <SmartImage
                  src={item.image}
                  alt={`${item.objectName} (${item.designation})`}
                  fallbackTitle={item.objectName}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-surface-container via-surface-container/20 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2 text-xs font-label-sm uppercase">
                  <span className="text-primary">{item.categoryLabel}</span>
                  <span className="font-mono text-starlight-white">{item.designation}</span>
                </div>
              </div>

              <div className="p-5 flex flex-col gap-4 flex-1 justify-between w-full">
                <div className="flex flex-col gap-2.5">
                  <h3 className="font-headline-sm text-headline-sm text-on-surface astro-heading-shadow group-hover:text-primary transition-colors">
                    {item.objectName}
                  </h3>
                  <p className="font-body-md text-body-md text-on-surface-variant text-sm astro-prose line-clamp-2">
                    {item.description}
                  </p>
                </div>

                <div className="flex flex-col gap-1.5 pt-3 border-t border-outline-variant/15 text-xs text-on-surface-variant bg-surface-container-lowest/70 -mx-5 -mb-5 p-5 mt-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="telemetry-label text-on-surface-variant/80 shrink-0">OPTIKA</span>
                    <span className="telemetry-value text-on-surface truncate">{item.equipment}</span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="telemetry-label text-on-surface-variant/80 shrink-0">EXPOZÍCIA</span>
                    <span className="telemetry-value text-electric truncate">{item.exposure}</span>
                  </div>
                  <div className="flex items-center justify-between pt-2 text-primary telemetry-label">
                    <span>Otvoriť detail a EXIF</span>
                    <span className="material-symbols-outlined text-base group-hover:translate-x-1 transition-transform">
                      open_in_full
                    </span>
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Detail / EXIF Metadata Lightbox Modal */}
      {selectedPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Detail snímky ${selectedPhoto.objectName}`}
          onClick={() => setSelectedPhoto(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-surface-container-lowest/95 backdrop-blur-xl p-margin overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-surface-container rounded-xl max-w-4xl w-full overflow-hidden border border-outline-variant/30 shadow-2xl my-auto grid grid-cols-1 lg:grid-cols-12"
          >
            <div className="lg:col-span-7 relative min-h-72 lg:min-h-[460px] bg-surface-container-lowest">
              <SmartImage
                src={selectedPhoto.image}
                alt={selectedPhoto.objectName}
                fallbackTitle={selectedPhoto.objectName}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="lg:col-span-5 p-6 flex flex-col justify-between gap-5">
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="telemetry-label text-electric">
                    {selectedPhoto.categoryLabel} · {selectedPhoto.designation}
                  </span>
                  <button
                    type="button"
                    aria-label="Zavrieť detail snímky"
                    onClick={() => setSelectedPhoto(null)}
                    className="w-9 h-9 rounded-lg bg-surface-container-high hover:bg-primary hover:text-on-primary text-on-surface flex items-center justify-center cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-lg">close</span>
                  </button>
                </div>

                <h3 className="font-headline-md text-headline-md text-on-surface astro-heading-shadow">
                  {selectedPhoto.objectName}
                </h3>

                <p className="font-body-md text-body-md text-on-surface-variant text-sm astro-prose">
                  {selectedPhoto.description}
                </p>

                <dl className="grid grid-cols-1 gap-3 bg-surface-container-lowest border border-outline-variant/20 rounded-lg p-4 text-xs">
                  <div>
                    <dt className="telemetry-label text-on-surface-variant">Dátum / Obdobie</dt>
                    <dd className="telemetry-value text-on-surface font-medium mt-0.5">{selectedPhoto.date}</dd>
                  </div>
                  <div>
                    <dt className="telemetry-label text-on-surface-variant">Autor / Zdroj</dt>
                    <dd className="telemetry-value text-on-surface font-medium mt-0.5">{selectedPhoto.author}</dd>
                  </div>
                  <div>
                    <dt className="telemetry-label text-on-surface-variant">Technika</dt>
                    <dd className="telemetry-value text-on-surface font-medium mt-0.5">{selectedPhoto.equipment}</dd>
                  </div>
                  <div>
                    <dt className="telemetry-label text-on-surface-variant">Expozičný čas / Nastavenia</dt>
                    <dd className="telemetry-value text-primary font-medium mt-0.5">{selectedPhoto.exposure}</dd>
                  </div>
                  <div>
                    <dt className="telemetry-label text-on-surface-variant">Lokalita</dt>
                    <dd className="telemetry-value text-on-surface font-medium mt-0.5">{selectedPhoto.location}</dd>
                  </div>
                  <div>
                    <dt className="telemetry-label text-on-surface-variant">Status snímky</dt>
                    <dd className="telemetry-value text-electric mt-0.5">{selectedPhoto.dataSourceNote}</dd>
                  </div>
                </dl>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-outline-variant/15">
                {selectedPhoto.linkedArticleId && (
                  <button
                    type="button"
                    onClick={() => {
                      const targetId = selectedPhoto.linkedArticleId;
                      setSelectedPhoto(null);
                      onNavigate('encyklopedia', { encyclopediaArticleId: targetId });
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary-container font-label-md text-label-md cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-base">menu_book</span>
                    <span>Otvoriť v encyklopédii</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setSelectedPhoto(null)}
                  className="ml-auto px-4 py-2 rounded-lg bg-surface-container-high text-on-surface font-label-md text-label-md cursor-pointer"
                >
                  Zavrieť
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export function AstrophotoGuideSection() {
  const [activeStageId, setActiveStageId] = useState(GUIDE_STAGES[0].id);
  const [focalLengthInput, setFocalLengthInput] = useState('50');
  const [sensorType, setSensorType] = useState<'apsc' | 'fullframe'>('apsc');

  const activeStage =
    GUIDE_STAGES.find((s) => s.id === activeStageId) ?? GUIDE_STAGES[0];

  const focalNum = Number(focalLengthInput);
  const isFocalValid =
    !Number.isNaN(focalNum) && focalNum >= 8 && focalNum <= 1200;
  const cropFactor = sensorType === 'apsc' ? 1.5 : 1.0;
  const safeExposureSec = isFocalValid
    ? (400 / (focalNum * cropFactor)).toFixed(1)
    : null;

  return (
    <section
      id="sprievodca"
      aria-labelledby="heading-guide"
      className="scroll-mt-32 flex flex-col gap-space-lg"
    >
      <div className="flex flex-col gap-3 max-w-3xl">
        <span className="telemetry-label text-electric">
          07 · Sprievodca astrofotografiou · Praktické postupy
        </span>
        <h2 id="heading-guide" className="font-headline-lg text-headline-lg text-on-surface astro-heading-shadow">
          Od prípravy techniky po kalibráciu a spracovanie snímok
        </h2>
        <p className="font-body-md text-body-md text-on-surface-variant astro-prose">
          Stručný terénny sprievodca navrhnutý pre podmienky na dvore a v okolí Arnutoviec – bez
          zbytočnej teórie, s dôrazom na reálne kroky pod nočnou oblohou.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
        {/* Stage Navigation + Content */}
        <div className="lg:col-span-8 flex flex-col gap-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {GUIDE_STAGES.map((st) => {
              const active = st.id === activeStage.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setActiveStageId(st.id)}
                  className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                    active
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface-container text-on-surface-variant border-outline-variant/20 hover:text-on-surface hover:bg-surface-container-high'
                  }`}
                >
                  <span
                    className={`telemetry-label block ${
                      active ? 'text-on-primary/85' : 'text-electric'
                    }`}
                  >
                    {st.stepNumber}
                  </span>
                  <span className="font-title-md text-title-md text-sm block mt-1 leading-snug">
                    {st.title}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="bg-surface-container rounded-xl p-6 lg:p-8 border border-outline-variant/20 flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <span className="telemetry-label text-primary">
                Fáza {activeStage.stepNumber} · {activeStage.subtitle}
              </span>
              <h3 className="font-headline-md text-headline-md text-on-surface astro-heading-shadow">
                {activeStage.title}
              </h3>
            </div>

            <p className="font-body-md text-body-md text-on-surface-variant astro-prose">
              {activeStage.summary}
            </p>

            <ul className="grid grid-cols-1 gap-3">
              {activeStage.checklist.map((step, idx) => (
                <li
                  key={idx}
                  className="bg-surface-container-low border border-outline-variant/15 rounded-lg p-4 flex items-start gap-3.5 font-body-md text-body-md text-on-surface astro-prose"
                >
                  <span className="telemetry-value text-xs text-electric font-bold mt-1 shrink-0">
                    0{idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ul>

            <div className="bg-surface-container-low rounded-lg p-5 border border-primary/25 text-sm text-on-surface-variant astro-prose">
              <strong className="text-primary telemetry-label block mb-1.5">Tip pre Arnutovce:</strong>
              {activeStage.arnutovceTip}
            </div>
          </div>
        </div>

        {/* Practical Exposure Calculator (Static Tripod Rule of 400) */}
        <div className="lg:col-span-4 bg-surface-container-lowest rounded-xl p-6 border border-electric/30 flex flex-col justify-between gap-5 shadow-lg">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2 text-electric pb-2 border-b border-outline-variant/15">
              <span className="material-symbols-outlined">calculate</span>
              <span className="telemetry-label">
                Prístrojová kalkulačka · Pravidlo 400
              </span>
            </div>

            <h3 className="font-headline-sm text-headline-sm text-on-surface astro-heading-shadow">
              Maximálna expozícia bez pohonu montáže
            </h3>
            <p className="font-body-md text-body-md text-on-surface-variant text-sm astro-prose">
              Zadajte ohniskovú vzdialenosť objektívu (8 – 1 200 mm) pre výpočet bezpečného času
              uzávierky, kým sa hviezdy na pevnom statíve nezačnú rozmazávať na čiarky.
            </p>

            <label className="flex flex-col gap-2 pt-1">
              <span className="telemetry-label text-on-surface-variant">
                Ohnisková vzdialenosť (mm)
              </span>
              <input
                type="number"
                min={8}
                max={1200}
                value={focalLengthInput}
                onChange={(e) => setFocalLengthInput(e.target.value)}
                className="bg-surface-container-low text-on-surface telemetry-value text-lg px-3.5 py-2.5 rounded-lg border border-outline-variant/30 focus:outline-none focus:ring-2 focus:ring-electric/50"
              />
            </label>

            <div className="flex flex-col gap-2">
              <span className="telemetry-label text-on-surface-variant">
                Veľkosť snímača fotoaparátu
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSensorType('apsc')}
                  className={`py-2.5 px-3 rounded-lg telemetry-label cursor-pointer border transition-colors ${
                    sensorType === 'apsc'
                      ? 'bg-electric text-surface-container-lowest border-electric font-bold'
                      : 'bg-surface-container text-on-surface-variant border-outline-variant/20'
                  }`}
                >
                  APS-C (1.5×)
                </button>
                <button
                  type="button"
                  onClick={() => setSensorType('fullframe')}
                  className={`py-2.5 px-3 rounded-lg telemetry-label cursor-pointer border transition-colors ${
                    sensorType === 'fullframe'
                      ? 'bg-electric text-surface-container-lowest border-electric font-bold'
                      : 'bg-surface-container text-on-surface-variant border-outline-variant/20'
                  }`}
                >
                  Full-Frame (1×)
                </button>
              </div>
            </div>

            {!isFocalValid ? (
              <div
                role="alert"
                className="bg-error-container/35 border border-error/50 rounded-lg p-3.5 text-xs text-error astro-prose"
              >
                Zadajte platnú ohniskovú vzdialenosť v rozsahu od 8 mm do 1 200 mm.
              </div>
            ) : (
              <div className="bg-surface-container-low rounded-xl p-5 border border-primary/30 mt-1">
                <span className="telemetry-label text-on-surface-variant block">
                  Odporúčaný max. čas bez pohonu
                </span>
                <span className="text-4xl font-semibold text-primary telemetry-value block mt-2">
                  {safeExposureSec} <span className="text-sm text-on-surface-variant">s</span>
                </span>
                <span className="text-xs text-on-surface-variant block mt-2.5 astro-prose">
                  Pri použití montáže EQ3 s hodinovým motorčekom môžete čas predĺžiť na{' '}
                  <span className="telemetry-value text-electric">30 – 90 s</span>.
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

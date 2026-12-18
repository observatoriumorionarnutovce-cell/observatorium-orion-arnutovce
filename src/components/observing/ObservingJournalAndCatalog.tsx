import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  OBSERVING_SITES,
  PLANNER_TARGET_OPTIONS,
  SAMPLE_ASTRO_LOGS,
  SAMPLE_CATALOG_OBJECTS,
} from '../../data/observingData';
import { NavigateFn } from '../../types/navigation';
import { toLocalIsoDate } from '../../utils/emailForms';
import {
  AstroLogEntry,
  CatalogObjectEntry,
  CatalogStatus,
  ObservationPlan,
  SeeingQuality,
} from '../../types/observing';
import { isStorageAllowed } from '../../utils/cookieConsent';
import { ENCYCLOPEDIA_ARTICLES } from '../../data/encyclopediaDatabase';
import { normalizeTextForSearch } from '../../utils/orionAiKnowledge';

const STORAGE_LOGS_KEY = 'orion_arnutovce_astro_logs_v2';
const STORAGE_PLANS_KEY = 'orion_arnutovce_astro_plans_v2';
const STORAGE_CATALOG_KEY = 'orion_arnutovce_catalog_v1';

function readStored<T>(key: string, fallback: T): T {
  if (!isStorageAllowed()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

interface AstroLogbookSectionProps {
  onLogCountChange?: (count: number) => void;
}

export function AstroLogbookSection({ onLogCountChange }: AstroLogbookSectionProps) {
  const [logs, setLogs] = useState<AstroLogEntry[]>(() =>
    readStored<AstroLogEntry[]>(STORAGE_LOGS_KEY, SAMPLE_ASTRO_LOGS)
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState<string>('all');
  const [sortDir, setSortDir] = useState<'newest' | 'oldest'>('newest');
  const [showForm, setShowForm] = useState(false);

  // Form states
  const [date, setDate] = useState(() => toLocalIsoDate(new Date()));
  const [location, setLocation] = useState(OBSERVING_SITES[0].name);
  const [conditions, setConditions] = useState('Jasno · 2 °C · mierny vietor');
  const [seeing, setSeeing] = useState<SeeingQuality>('Dobrý (2–3")');
  const [equipment, setEquipment] = useState('Bresser Spica 130/650 EQ3 · okulár 10 mm');
  const [objectsInput, setObjectsInput] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (isStorageAllowed()) {
      try {
        window.localStorage.setItem(STORAGE_LOGS_KEY, JSON.stringify(logs));
      } catch {
        // Ignore storage quota errors cleanly
      }
    }
    onLogCountChange?.(logs.length);
  }, [logs, onLogCountChange]);

  const uniqueLocations = useMemo(
    () => Array.from(new Set(logs.map((l) => l.location))),
    [logs]
  );

  const visibleLogs = useMemo(() => {
    const q = normalizeTextForSearch(searchQuery);
    return logs
      .filter((log) => {
        const matchLoc = locationFilter === 'all' || log.location === locationFilter;
        const matchSearch =
          !q ||
          normalizeTextForSearch(log.location).includes(q) ||
          normalizeTextForSearch(log.conditions).includes(q) ||
          normalizeTextForSearch(log.equipment).includes(q) ||
          normalizeTextForSearch(log.notes).includes(q) ||
          log.objects.some((o) => normalizeTextForSearch(o).includes(q));
        return matchLoc && matchSearch;
      })
      .sort((a, b) =>
        sortDir === 'newest'
          ? b.date.localeCompare(a.date)
          : a.date.localeCompare(b.date)
      );
  }, [logs, locationFilter, searchQuery, sortDir]);

  const objectSuggestions = useMemo(() => {
    const parts = objectsInput.split(',');
    const lastToken = normalizeTextForSearch(parts[parts.length - 1] || '');
    if (lastToken.length < 2) {
      return ['Mesiac', 'Jupiter', 'Saturn', 'M42 Orión', 'M31 Andromeda', 'M45 Plejády'];
    }
    return ENCYCLOPEDIA_ARTICLES.filter(
      (a) =>
        normalizeTextForSearch(a.name.sk).includes(lastToken) ||
        normalizeTextForSearch(a.scientificDesignation).includes(lastToken)
    )
      .slice(0, 6)
      .map((a) => `${a.name.sk} (${a.scientificDesignation})`);
  }, [objectsInput]);

  const appendSuggestedObject = (label: string) => {
    const parts = objectsInput.split(',').map((s) => s.trim());
    const lastToken = normalizeTextForSearch(parts[parts.length - 1] || '');
    const cleaned =
      lastToken.length >= 2 ? parts.slice(0, -1).filter(Boolean) : parts.filter(Boolean);
    if (!cleaned.includes(label)) {
      cleaned.push(label);
    }
    setObjectsInput(`${cleaned.join(', ')}, `);
  };

  const handleAddLog = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    if (!date) {
      setFormError('Zadajte dátum pozorovania.');
      return;
    }
    if (location.trim().length < 3) {
      setFormError('Zadajte názov pozorovacej lokality.');
      return;
    }
    if (conditions.trim().length < 3) {
      setFormError('Uveďte stručné poveternostné podmienky (napr. jasno, teplota).');
      return;
    }
    if (equipment.trim().length < 3) {
      setFormError('Uveďte použitú techniku alebo optiku.');
      return;
    }
    const parsedObjects = objectsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (parsedObjects.length === 0) {
      setFormError('Zadajte aspoň jeden pozorovaný objekt (oddeľte čiarkou, napr. Jupiter, M42).');
      return;
    }
    if (notes.trim().length < 8) {
      setFormError('Poznámka z pozorovania musí mať aspoň 8 znakov.');
      return;
    }

    const newEntry: AstroLogEntry = {
      id: `log-${Date.now()}`,
      date,
      location: location.trim(),
      conditions: conditions.trim(),
      seeing,
      equipment: equipment.trim(),
      objects: parsedObjects,
      notes: notes.trim(),
      isDemo: false,
    };

    setLogs((prev) => [newEntry, ...prev]);
    setObjectsInput('');
    setNotes('');
    setShowForm(false);
    setFormSuccess('Záznam bol uložený do vášho lokálneho astronomického denníka.');
  };

  return (
    <section
      id="dennik"
      aria-labelledby="heading-logbook"
      className="scroll-mt-32 flex flex-col gap-space-lg"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-md">
        <div className="flex flex-col gap-3 max-w-3xl">
          <span className="telemetry-label text-primary">
            02 · Astronomický denník · Prototyp lokálneho uloženia
          </span>
          <h2 id="heading-logbook" className="font-headline-lg text-headline-lg text-on-surface astro-heading-shadow">
            Záznamy z nočných pozorovaní
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant astro-prose">
            Prehľad pozorovaní vrátane dátumu, lokality, podmienok, použitej optiky a dojmov.
            Predvyplnené záznamy sú ukážkové; vlastné záznamy sa ukladajú lokálne vo vašom prehliadači.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setShowForm((prev) => !prev);
              setFormError(null);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container font-title-md text-title-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-lg">
              {showForm ? 'close' : 'add'}
            </span>
            <span>{showForm ? 'Zavrieť formulár' : 'Pridať záznam'}</span>
          </button>

          {logs.length > 0 && (
            <button
              type="button"
              onClick={() => setLogs([])}
              className="px-3.5 py-2.5 rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-on-surface-variant font-label-sm text-label-sm uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Vyčistiť denník
            </button>
          )}
        </div>
      </div>

      {formSuccess && (
        <div
          role="status"
          className="bg-surface-container-high border border-electric/45 rounded-xl p-4 flex items-center justify-between gap-3 text-on-surface"
        >
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-electric">check_circle</span>
            <span className="font-body-md text-body-md">{formSuccess}</span>
          </div>
          <button
            type="button"
            onClick={() => setFormSuccess(null)}
            className="text-on-surface-variant hover:text-on-surface text-xs uppercase cursor-pointer"
          >
            Zavrieť
          </button>
        </div>
      )}

      {/* Add Log Entry Form */}
      {showForm && (
        <form
          onSubmit={handleAddLog}
          noValidate
          className="bg-surface-container rounded-xl p-6 border border-primary/35 flex flex-col gap-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-headline-md text-headline-md text-on-surface">
              Nový záznam do astronomického denníka
            </h3>
            <span className="text-xs text-on-surface-variant">Polia označené * sú povinné</span>
          </div>

          {formError && (
            <div
              role="alert"
              className="bg-error-container/35 border border-error/50 rounded-lg p-3.5 text-sm text-error flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-base">error</span>
              <span>{formError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                Dátum pozorovania *
              </span>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="bg-surface-container-lowest text-on-surface px-3.5 py-2.5 rounded-lg border border-outline-variant/25 focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                Lokalita *
              </span>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
                className="bg-surface-container-lowest text-on-surface px-3.5 py-2.5 rounded-lg border border-outline-variant/25 focus:outline-none focus:ring-2 focus:ring-primary/50"
              >
                {OBSERVING_SITES.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                Kvalita seeingu
              </span>
              <select
                value={seeing}
                onChange={(e) => setSeeing(e.target.value as SeeingQuality)}
                className="bg-surface-container-lowest text-on-surface px-3.5 py-2.5 rounded-lg border border-outline-variant/25 focus:outline-none focus:ring-2 focus:ring-primary/50"
              >
                <option value={'Výborný (1–2")'}>Výborný (1–2")</option>
                <option value={'Dobrý (2–3")'}>Dobrý (2–3")</option>
                <option value={'Priemerný (3–4")'}>Priemerný (3–4")</option>
                <option value={'Slabý (> 4")'}>Slabý (&gt; 4")</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                Atmosférické podmienky *
              </span>
              <input
                type="text"
                value={conditions}
                onChange={(e) => setConditions(e.target.value)}
                placeholder="Jasno, teplota, vietor..."
                required
                className="bg-surface-container-lowest text-on-surface px-3.5 py-2.5 rounded-lg border border-outline-variant/25 focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                Použitá technika a okuláre *
              </span>
              <input
                type="text"
                value={equipment}
                onChange={(e) => setEquipment(e.target.value)}
                placeholder="Bresser Spica 130/650 EQ3..."
                required
                className="bg-surface-container-lowest text-on-surface px-3.5 py-2.5 rounded-lg border border-outline-variant/25 focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </label>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="flex flex-col gap-1.5">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                Pozorované objekty (oddeľte čiarkou) *
              </span>
              <input
                type="text"
                value={objectsInput}
                onChange={(e) => setObjectsInput(e.target.value)}
                placeholder="Jupiter, M42, Mesiac, Plejády"
                required
                className="bg-surface-container-lowest text-on-surface px-3.5 py-2.5 rounded-lg border border-outline-variant/25 focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </label>
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              <span className="text-[11px] font-mono text-on-surface-variant mr-1">
                Rýchly výber:
              </span>
              {objectSuggestions.map((label) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => appendSuggestedObject(label)}
                  className="px-2.5 py-1 rounded-md bg-surface-container-lowest border border-outline-variant/30 hover:border-primary text-xs text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                >
                  + {label}
                </button>
              ))}
            </div>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
              Poznámky z pozorovania *
            </span>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Opíšte detaily obrazu, stabilitu vzduchu, viditeľnosť hmlovín alebo technické nastavenia..."
              required
              className="bg-surface-container-lowest text-on-surface px-3.5 py-2.5 rounded-lg border border-outline-variant/25 focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </label>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2.5 rounded-lg bg-surface-container-high text-on-surface font-title-md text-title-md cursor-pointer"
            >
              Zrušiť
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container font-title-md text-title-md cursor-pointer"
            >
              Uložiť záznam do denníka
            </button>
          </div>
        </form>
      )}

      {/* Search, Filter & Sort Controls */}
      {logs.length > 0 && (
        <div className="bg-surface-container rounded-xl p-4 border border-outline-variant/15 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1">
            <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Hľadať v denníku (objekt, lokalita, technika, poznámka)..."
              aria-label="Hľadať v astronomickom denníku"
              className="w-full bg-surface-container-lowest text-on-surface placeholder:text-on-surface-variant/70 pl-11 pr-4 py-2.5 rounded-lg font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <select
              aria-label="Filtrovať podľa lokality"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="bg-surface-container-high text-on-surface px-3.5 py-2.5 rounded-lg font-label-sm text-label-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              <option value="all">Všetky lokality</option>
              {uniqueLocations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setSortDir((d) => (d === 'newest' ? 'oldest' : 'newest'))}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-label-sm text-label-sm uppercase cursor-pointer whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-base text-primary">sort</span>
              <span>{sortDir === 'newest' ? 'Najnovšie prvé' : 'Najstaršie prvé'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Logs List OR Empty / No Match States */}
      {logs.length === 0 ? (
        <div className="bg-surface-container/70 rounded-xl p-10 border border-outline-variant/15 text-center flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-4xl text-primary/70">menu_book</span>
          <h3 className="font-headline-md text-headline-md text-on-surface">
            Astronomický denník je prázdny
          </h3>
          <p className="font-body-md text-body-md text-on-surface-variant max-w-md">
            Zatiaľ v ňom nemáte uložený žiadny záznam. Pridajte svoje prvé pozorovanie alebo obnovte
            ukážkové dáta Observatória Orion.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="px-5 py-2.5 rounded-lg bg-primary text-on-primary font-title-md text-title-md cursor-pointer"
            >
              Pridať prvé pozorovanie
            </button>
            <button
              type="button"
              onClick={() => setLogs(SAMPLE_ASTRO_LOGS)}
              className="px-5 py-2.5 rounded-lg bg-surface-container-high text-on-surface font-title-md text-title-md cursor-pointer"
            >
              Obnoviť ukážkové záznamy
            </button>
          </div>
        </div>
      ) : visibleLogs.length === 0 ? (
        <div className="bg-surface-container/70 rounded-xl p-10 border border-outline-variant/15 text-center flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-4xl text-electric/70">search_off</span>
          <h3 className="font-headline-md text-headline-md text-on-surface">
            Nenašli sa žiadne zodpovedajúce záznamy
          </h3>
          <p className="font-body-md text-body-md text-on-surface-variant max-w-md">
            Vami zadanému vyhľadávaniu alebo filtru lokality nezodpovedá žiaden záznam denníka.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setLocationFilter('all');
            }}
            className="px-5 py-2.5 rounded-lg bg-primary text-on-primary font-title-md text-title-md cursor-pointer"
          >
            Zrušiť filtre denníka
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter">
          {visibleLogs.map((log) => (
            <article
              key={log.id}
              className="bg-surface-container rounded-xl p-6 border border-outline-variant/20 flex flex-col justify-between gap-4"
            >
              <div className="flex flex-col gap-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-outline-variant/15">
                  <div className="flex items-center gap-2 telemetry-value text-xs">
                    <span className="text-primary font-semibold">{log.date}</span>
                    <span className="text-outline">·</span>
                    <span className="text-electric">{log.seeing}</span>
                  </div>
                  <span className="telemetry-label text-on-surface-variant">
                    {log.isDemo ? 'Ukážkový záznam' : 'Vlastný záznam'}
                  </span>
                </div>

                <h3 className="font-headline-sm text-headline-sm text-on-surface astro-heading-shadow">
                  {log.location}
                </h3>

                <div className="bg-surface-container-lowest/80 border border-outline-variant/15 rounded-lg p-3.5 text-xs flex flex-col gap-1.5">
                  <div className="flex items-baseline gap-2">
                    <span className="telemetry-label text-on-surface-variant shrink-0 w-20">PODMIENKY</span>
                    <span className="telemetry-value text-on-surface">{log.conditions}</span>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="telemetry-label text-on-surface-variant shrink-0 w-20">TECHNIKA</span>
                    <span className="telemetry-value text-on-surface">{log.equipment}</span>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="telemetry-label text-on-surface-variant shrink-0 w-20">OBJEKTY</span>
                    <span className="telemetry-value text-electric">{log.objects.join(' · ')}</span>
                  </div>
                </div>

                <p className="font-body-md text-body-md text-on-surface-variant pt-1 astro-prose">
                  {log.notes}
                </p>
              </div>

              <div className="flex items-center justify-end pt-1">
                <button
                  type="button"
                  onClick={() => setLogs((prev) => prev.filter((item) => item.id !== log.id))}
                  className="inline-flex items-center gap-1 text-xs text-on-surface-variant hover:text-error transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm">delete</span>
                  <span>Odstrániť záznam</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

interface ObservationPlannerSectionProps {
  preselectedSiteName?: string;
  onNavigate: NavigateFn;
}

export function ObservationPlannerSection({
  preselectedSiteName,
  onNavigate,
}: ObservationPlannerSectionProps) {
  const [plans, setPlans] = useState<ObservationPlan[]>(() =>
    readStored<ObservationPlan[]>(STORAGE_PLANS_KEY, [
      {
        id: 'plan-demo-1',
        date: toLocalIsoDate(new Date()),
        siteId: 'site-luka-pred-domom',
        siteName: 'Lúka pred domom (Arnutovce)',
        targetName: 'Veľká hmlovina v Orióne (M42)',
        linkedArticleId: 'm42-orion',
        equipment: 'Okulár 20 mm (32,5×) + Bresser Spica 130/650 EQ3',
        timeWindow: '20:30 – 22:30',
        notes: 'Ukážkový plán: po temperovaní zrkadla porovnať obraz v 20 mm a 10 mm okulári.',
        completed: false,
        createdAt: new Date().toISOString(),
      },
    ])
  );

  const [planDate, setPlanDate] = useState(() => toLocalIsoDate(new Date()));
  const [selectedSiteId, setSelectedSiteId] = useState(OBSERVING_SITES[0].id);
  const [selectedTargetName, setSelectedTargetName] = useState(PLANNER_TARGET_OPTIONS[0].name);
  const [customTargetName, setCustomTargetName] = useState('');
  const [equipment, setEquipment] = useState(PLANNER_TARGET_OPTIONS[0].recommendedOptics);
  const [timeWindow, setTimeWindow] = useState('20:30 – 23:00');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!preselectedSiteName) return;
    const matched = OBSERVING_SITES.find((s) => s.name === preselectedSiteName);
    if (matched) {
      setSelectedSiteId(matched.id);
    }
  }, [preselectedSiteName]);

  useEffect(() => {
    if (!isStorageAllowed()) return;
    try {
      window.localStorage.setItem(STORAGE_PLANS_KEY, JSON.stringify(plans));
    } catch {
      // ignore storage errors
    }
  }, [plans]);

  const handleTargetChange = (val: string) => {
    setSelectedTargetName(val);
    const found = PLANNER_TARGET_OPTIONS.find((t) => t.name === val);
    if (found) {
      setEquipment(found.recommendedOptics);
    }
  };

  const resolvedSiteName =
    OBSERVING_SITES.find((s) => s.id === selectedSiteId)?.name ?? OBSERVING_SITES[0].name;

  const resolvedTargetObj = PLANNER_TARGET_OPTIONS.find(
    (t) => t.name === selectedTargetName
  );
  const resolvedTargetName =
    selectedTargetName === 'custom' ? customTargetName.trim() : selectedTargetName;

  const handleSavePlan = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!planDate) {
      setErrorMsg('Vyberte dátum plánovaného pozorovania.');
      return;
    }
    if (!resolvedSiteName) {
      setErrorMsg('Zadajte názov pozorovacej lokality.');
      return;
    }
    if (!resolvedTargetName) {
      setErrorMsg('Vyberte alebo zadajte hlavný cieľ pozorovania.');
      return;
    }
    if (!equipment.trim()) {
      setErrorMsg('Uveďte plánovanú optiku alebo fotoaparát.');
      return;
    }
    if (!timeWindow.trim()) {
      setErrorMsg('Zadajte orientačné časové okno pozorovania.');
      return;
    }

    const newPlan: ObservationPlan = {
      id: `plan-${Date.now()}`,
      date: planDate,
      siteId: selectedSiteId,
      siteName: resolvedSiteName,
      targetName: resolvedTargetName,
      linkedArticleId: selectedTargetName === 'custom' ? undefined : resolvedTargetObj?.linkedArticleId,
      equipment: equipment.trim(),
      timeWindow: timeWindow.trim(),
      notes: notes.trim() || 'Temperovanie ďalekohľadu 30 min pred začiatkom.',
      completed: false,
      createdAt: new Date().toISOString(),
    };

    setPlans((prev) => [newPlan, ...prev]);
    setNotes('');
    setSuccessMsg(`Plán pre „${resolvedTargetName}“ bol uložený do prehliadača.`);
  };

  return (
    <section
      id="planovac"
      aria-labelledby="heading-planner"
      className="scroll-mt-32 flex flex-col gap-space-lg"
    >
      <div className="flex flex-col gap-3 max-w-3xl">
        <span className="telemetry-label text-electric">
          06 · Plánovač pozorovania · Lokálne uloženie v prehliadači
        </span>
        <h2 id="heading-planner" className="font-headline-lg text-headline-lg text-on-surface astro-heading-shadow">
          Zostavenie a uloženie plánu pozorovania
        </h2>
        <p className="font-body-md text-body-md text-on-surface-variant astro-prose">
          Vyberte dátum, stanovište a astronomický cieľ. Systém vytvorí prehľadný pozorovací plán a
          uloží ho lokálne v prehliadači (prototyp bez centrálnej databázy).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
        {/* Form */}
        <form
          onSubmit={handleSavePlan}
          noValidate
          className="lg:col-span-7 bg-surface-container rounded-xl p-6 border border-outline-variant/20 flex flex-col gap-4"
        >
          {errorMsg && (
            <div
              role="alert"
              className="bg-error-container/35 border border-error/50 rounded-lg p-3.5 text-sm text-error flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-base">error</span>
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="bg-surface-container-high border border-electric/45 rounded-lg p-3.5 text-sm text-on-surface flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-base text-electric">check_circle</span>
              <span>{successMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                Dátum pozorovania *
              </span>
              <input
                type="date"
                value={planDate}
                onChange={(e) => setPlanDate(e.target.value)}
                required
                className="bg-surface-container-lowest text-on-surface px-3.5 py-2.5 rounded-lg border border-outline-variant/25 focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                Časové okno *
              </span>
              <input
                type="text"
                value={timeWindow}
                onChange={(e) => setTimeWindow(e.target.value)}
                placeholder="Napr. 20:30 – 23:00"
                required
                className="bg-surface-container-lowest text-on-surface px-3.5 py-2.5 rounded-lg border border-outline-variant/25 focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
              Pozorovacia lokalita *
            </span>
            <select
              value={selectedSiteId}
              onChange={(e) => setSelectedSiteId(e.target.value)}
              className="bg-surface-container-lowest text-on-surface px-3.5 py-2.5 rounded-lg border border-outline-variant/25 focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              {OBSERVING_SITES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.bortle})
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
              Hlavný cieľ pozorovania *
            </span>
            <select
              value={selectedTargetName}
              onChange={(e) => handleTargetChange(e.target.value)}
              className="bg-surface-container-lowest text-on-surface px-3.5 py-2.5 rounded-lg border border-outline-variant/25 focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              {PLANNER_TARGET_OPTIONS.map((opt) => (
                <option key={opt.name} value={opt.name}>
                  {opt.name}
                </option>
              ))}
              <option value="custom">Iný vlastný objekt...</option>
            </select>
          </label>

          {selectedTargetName === 'custom' && (
            <label className="flex flex-col gap-1.5">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                Názov vlastného objektu *
              </span>
              <input
                type="text"
                value={customTargetName}
                onChange={(e) => setCustomTargetName(e.target.value)}
                placeholder="Napr. Kométa alebo NGC 869"
                required
                className="bg-surface-container-lowest text-on-surface px-3.5 py-2.5 rounded-lg border border-outline-variant/25 focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </label>
          )}

          <label className="flex flex-col gap-1.5">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
              Odporúčaná technika / okulár *
            </span>
            <input
              type="text"
              value={equipment}
              onChange={(e) => setEquipment(e.target.value)}
              required
              className="bg-surface-container-lowest text-on-surface px-3.5 py-2.5 rounded-lg border border-outline-variant/25 focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
              Poznámky k príprave
            </span>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Červená baterka, teplé oblečenie, kontrola polárneho ustavenia..."
              className="bg-surface-container-lowest text-on-surface px-3.5 py-2.5 rounded-lg border border-outline-variant/25 focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            {resolvedTargetObj?.linkedArticleId && (
              <button
                type="button"
                onClick={() =>
                  onNavigate('encyklopedia', {
                    encyclopediaArticleId: resolvedTargetObj.linkedArticleId,
                  })
                }
                className="inline-flex items-center gap-1.5 text-sm text-electric hover:underline cursor-pointer"
              >
                <span className="material-symbols-outlined text-base">menu_book</span>
                <span>Pozrieť cieľ v encyklopédii</span>
              </button>
            )}
            <button
              type="submit"
              className="ml-auto px-5 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container font-title-md text-title-md transition-colors cursor-pointer"
            >
              Uložiť plán pozorovania
            </button>
          </div>
        </form>

        {/* Live Saved Plans List */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="font-headline-md text-headline-md text-on-surface astro-heading-shadow">
              Uložené plány <span className="telemetry-value text-primary">({plans.length})</span>
            </h3>
            {plans.length > 0 && (
              <button
                type="button"
                onClick={() => setPlans([])}
                className="telemetry-label text-on-surface-variant hover:text-error cursor-pointer"
              >
                Vymazať všetky
              </button>
            )}
          </div>

          {plans.length === 0 ? (
            <div className="bg-surface-container-low rounded-xl p-8 border border-outline-variant/15 text-center flex flex-col items-center gap-3">
              <span className="material-symbols-outlined text-3xl text-electric/70">
                event_upcoming
              </span>
              <strong className="font-title-md text-title-md text-on-surface">
                Žiadne uložené plány
              </strong>
              <p className="font-body-md text-body-md text-on-surface-variant text-sm astro-prose">
                Vyplňte formulár vľavo a uložte si prvý večerný pozorovací plán.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3.5">
              {plans.map((p) => (
                <div
                  key={p.id}
                  className={`rounded-xl p-5 border flex flex-col gap-3 transition-colors ${
                    p.completed
                      ? 'bg-surface-container-low/70 border-electric/30 opacity-85'
                      : 'bg-surface-container border-outline-variant/20'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-outline-variant/15 telemetry-label">
                    <span className="text-primary telemetry-value font-semibold">
                      {p.date} · {p.timeWindow}
                    </span>
                    <span className={p.completed ? 'text-electric' : 'text-on-surface-variant'}>
                      {p.completed ? 'Dokončené' : 'Naplánované'}
                    </span>
                  </div>

                  <h4 className="font-title-lg text-title-lg text-on-surface astro-heading-shadow">
                    {p.targetName}
                  </h4>

                  <div className="bg-surface-container-lowest/80 border border-outline-variant/15 rounded-lg p-3 text-xs flex flex-col gap-1">
                    <div className="flex items-baseline gap-2">
                      <span className="telemetry-label text-on-surface-variant shrink-0">LOKALITA</span>
                      <span className="telemetry-value text-on-surface">{p.siteName}</span>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="telemetry-label text-on-surface-variant shrink-0">OPTIKA</span>
                      <span className="telemetry-value text-electric">{p.equipment}</span>
                    </div>
                  </div>

                  <p className="text-xs text-on-surface-variant italic astro-prose">{p.notes}</p>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-outline-variant/15 text-xs">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          setPlans((prev) =>
                            prev.map((item) =>
                              item.id === p.id ? { ...item, completed: !item.completed } : item
                            )
                          )
                        }
                        className="text-electric hover:underline cursor-pointer"
                      >
                        {p.completed ? 'Označiť ako plánované' : 'Označiť ako splnené'}
                      </button>

                      {p.linkedArticleId && (
                        <button
                          type="button"
                          onClick={() =>
                            onNavigate('encyklopedia', {
                              encyclopediaArticleId: p.linkedArticleId,
                            })
                          }
                          className="text-primary hover:underline cursor-pointer"
                        >
                          Encyklopédia
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setPlans((prev) => prev.filter((item) => item.id !== p.id))}
                      className="text-on-surface-variant hover:text-error cursor-pointer"
                    >
                      Odstrániť
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

interface PersonalCatalogSectionProps {
  onNavigate: NavigateFn;
}

const STATUS_CYCLE: CatalogStatus[] = ['Plánované', 'Pozorované', 'Odfotografované'];

export function PersonalCatalogSection({ onNavigate }: PersonalCatalogSectionProps) {
  const [entries, setEntries] = useState<CatalogObjectEntry[]>(() =>
    readStored<CatalogObjectEntry[]>(STORAGE_CATALOG_KEY, SAMPLE_CATALOG_OBJECTS)
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<CatalogStatus | 'all'>('all');
  const [sortBy, setSortBy] = useState<'name' | 'status'>('name');
  const [showAdd, setShowAdd] = useState(false);

  // Form states
  const [newName, setNewName] = useState('');
  const [newDesignation, setNewDesignation] = useState('');
  const [newType, setNewType] = useState<CatalogObjectEntry['type']>('Hmlovina');
  const [newConstellation, setNewConstellation] = useState('');
  const [newDate, setNewDate] = useState(() => toLocalIsoDate(new Date()));
  const [newStatus, setNewStatus] = useState<CatalogStatus>('Pozorované');
  const [newNotes, setNewNotes] = useState('');
  const [addError, setAddError] = useState<string | null>(null);

  useEffect(() => {
    if (!isStorageAllowed()) return;
    try {
      window.localStorage.setItem(STORAGE_CATALOG_KEY, JSON.stringify(entries));
    } catch {
      // ignore storage errors
    }
  }, [entries]);

  const filteredEntries = useMemo(() => {
    const q = normalizeTextForSearch(searchQuery);
    return entries
      .filter((item) => {
        const matchStatus = statusFilter === 'all' || item.status === statusFilter;
        const matchSearch =
          !q ||
          normalizeTextForSearch(item.name).includes(q) ||
          normalizeTextForSearch(item.designation).includes(q) ||
          normalizeTextForSearch(item.constellation).includes(q) ||
          normalizeTextForSearch(item.type).includes(q) ||
          normalizeTextForSearch(item.notes).includes(q);
        return matchStatus && matchSearch;
      })
      .sort((a, b) =>
        sortBy === 'name'
          ? a.name.localeCompare(b.name, 'sk')
          : a.status.localeCompare(b.status, 'sk')
      );
  }, [entries, searchQuery, sortBy, statusFilter]);

  const handleAddObject = (e: FormEvent) => {
    e.preventDefault();
    setAddError(null);
    if (newName.trim().length < 2) {
      setAddError('Zadajte názov astronomického objektu.');
      return;
    }
    if (newConstellation.trim().length < 2) {
      setAddError('Zadajte súhvezdie, v ktorom sa objekt nachádza.');
      return;
    }

    const created: CatalogObjectEntry = {
      id: `cat-${Date.now()}`,
      name: newName.trim(),
      designation: newDesignation.trim() || 'Vlastný záznam',
      type: newType,
      constellation: newConstellation.trim(),
      observedDate: newDate || 'Bez dátumu',
      status: newStatus,
      notes: newNotes.trim() || 'Pridané používateľom do osobného katalógu.',
      isDemo: false,
    };

    setEntries((prev) => [created, ...prev]);
    setNewName('');
    setNewDesignation('');
    setNewConstellation('');
    setNewNotes('');
    setShowAdd(false);
  };

  const cycleStatus = (id: string) => {
    setEntries((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const idx = STATUS_CYCLE.indexOf(item.status);
        return { ...item, status: STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length] };
      })
    );
  };

  return (
    <section
      id="katalog"
      aria-labelledby="heading-catalog"
      className="scroll-mt-32 flex flex-col gap-space-lg"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-md">
        <div className="flex flex-col gap-3 max-w-3xl">
          <span className="telemetry-label text-primary">
            08 · Osobný katalóg pozorovaných objektov · Ukážkový zoznam
          </span>
          <h2 id="heading-catalog" className="font-headline-lg text-headline-lg text-on-surface astro-heading-shadow">
            Katalóg pozorovaných a naplánovaných cieľov
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant astro-prose">
            Sledujte, ktoré objekty ste už pozorovali alebo vyfotografovali. Kliknutím na stav
            ho môžete prepínať a prepojené položky otvoriť priamo v encyklopédii.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setShowAdd((prev) => !prev);
              setAddError(null);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container font-title-md text-title-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-lg">{showAdd ? 'close' : 'add'}</span>
            <span>{showAdd ? 'Zavrieť formulár' : 'Pridať objekt'}</span>
          </button>

          {entries.length > 0 && (
            <button
              type="button"
              onClick={() => setEntries([])}
              className="px-3.5 py-2.5 rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-on-surface-variant font-label-sm text-label-sm uppercase cursor-pointer whitespace-nowrap shrink-0"
            >
              Vyprázdniť katalóg
            </button>
          )}
        </div>
      </div>

      {/* Add Object Form */}
      {showAdd && (
        <form
          onSubmit={handleAddObject}
          noValidate
          className="bg-surface-container rounded-xl p-6 border border-primary/35 flex flex-col gap-4"
        >
          <h3 className="font-headline-md text-headline-md text-on-surface">
            Pridať objekt do osobného katalógu
          </h3>

          {addError && (
            <div
              role="alert"
              className="bg-error-container/35 border border-error/50 rounded-lg p-3.5 text-sm text-error flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-base">error</span>
              <span>{addError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                Názov objektu *
              </span>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Napr. Prstencová hmlovina"
                required
                className="bg-surface-container-lowest text-on-surface px-3.5 py-2.5 rounded-lg border border-outline-variant/25 focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                Katalógové označenie
              </span>
              <input
                type="text"
                value={newDesignation}
                onChange={(e) => setNewDesignation(e.target.value)}
                placeholder="Napr. M57 / NGC 6720"
                className="bg-surface-container-lowest text-on-surface px-3.5 py-2.5 rounded-lg border border-outline-variant/25 focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                Typ objektu
              </span>
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value as CatalogObjectEntry['type'])}
                className="bg-surface-container-lowest text-on-surface px-3.5 py-2.5 rounded-lg border border-outline-variant/25 focus:outline-none focus:ring-2 focus:ring-primary/50"
              >
                <option value="Hmlovina">Hmlovina</option>
                <option value="Galaxia">Galaxia</option>
                <option value="Hviezdokopa">Hviezdokopa</option>
                <option value="Planéta">Planéta</option>
                <option value="Mesiac">Mesiac</option>
                <option value="Hviezda">Hviezda</option>
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                Súhvezdie *
              </span>
              <input
                type="text"
                value={newConstellation}
                onChange={(e) => setNewConstellation(e.target.value)}
                placeholder="Napr. Lýra"
                required
                className="bg-surface-container-lowest text-on-surface px-3.5 py-2.5 rounded-lg border border-outline-variant/25 focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                Dátum pozorovania
              </span>
              <input
                type="date"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="bg-surface-container-lowest text-on-surface px-3.5 py-2.5 rounded-lg border border-outline-variant/25 focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                Stav pozorovania
              </span>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value as CatalogStatus)}
                className="bg-surface-container-lowest text-on-surface px-3.5 py-2.5 rounded-lg border border-outline-variant/25 focus:outline-none focus:ring-2 focus:ring-primary/50"
              >
                <option value="Pozorované">Pozorované</option>
                <option value="Odfotografované">Odfotografované</option>
                <option value="Plánované">Plánované</option>
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                Osobné poznámky
              </span>
              <input
                type="text"
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                placeholder="Použitý okulár, jasnosť..."
                className="bg-surface-container-lowest text-on-surface px-3.5 py-2.5 rounded-lg border border-outline-variant/25 focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </label>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="px-4 py-2 rounded-lg bg-surface-container-high text-on-surface font-title-md text-title-md cursor-pointer"
            >
              Zrušiť
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-primary text-on-primary font-title-md text-title-md cursor-pointer"
            >
              Uložiť objekt
            </button>
          </div>
        </form>
      )}

      {/* Search & Status Filters */}
      {entries.length > 0 && (
        <div className="bg-surface-container rounded-xl p-4 border border-outline-variant/15 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
          <div className="relative flex-1">
            <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Hľadať v katalógu (M42, Andromeda, Býk, poznámky)..."
              aria-label="Hľadať v osobnom katalógu"
              className="w-full bg-surface-container-lowest text-on-surface placeholder:text-on-surface-variant/70 pl-11 pr-4 py-2.5 rounded-lg font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {(['all', 'Pozorované', 'Odfotografované', 'Plánované'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3.5 py-2 rounded-lg font-label-sm text-label-sm uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  statusFilter === st
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {st === 'all' ? 'Všetky stavy' : st}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setSortBy((prev) => (prev === 'name' ? 'status' : 'name'))}
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-surface-container-high text-on-surface font-label-sm text-label-sm uppercase cursor-pointer whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-base text-electric">swap_vert</span>
              <span>{sortBy === 'name' ? 'Triediť: Názov' : 'Triediť: Stav'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Catalog Table or Empty State */}
      {entries.length === 0 ? (
        <div className="bg-surface-container/70 rounded-xl p-10 border border-outline-variant/15 text-center flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-4xl text-primary/70">checklist</span>
          <h3 className="font-headline-md text-headline-md text-on-surface">
            Osobný katalóg objektov je prázdny
          </h3>
          <p className="font-body-md text-body-md text-on-surface-variant max-w-md">
            Pridajte prvý objekt, ktorý chcete pozorovať alebo ste ho už zachytili, prípadne
            obnovte predvolený ukážkový katalóg.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowAdd(true)}
              className="px-5 py-2.5 rounded-lg bg-primary text-on-primary font-title-md text-title-md cursor-pointer"
            >
              Pridať objekt
            </button>
            <button
              type="button"
              onClick={() => setEntries(SAMPLE_CATALOG_OBJECTS)}
              className="px-5 py-2.5 rounded-lg bg-surface-container-high text-on-surface font-title-md text-title-md cursor-pointer"
            >
              Obnoviť ukážkový katalóg
            </button>
          </div>
        </div>
      ) : filteredEntries.length === 0 ? (
        <div className="bg-surface-container/70 rounded-xl p-10 border border-outline-variant/15 text-center flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-4xl text-electric/70">filter_alt_off</span>
          <h3 className="font-headline-md text-headline-md text-on-surface">
            Žiadny objekt nezodpovedá zvolenému filtru
          </h3>
          <p className="font-body-md text-body-md text-on-surface-variant max-w-md">
            Skúste zrušiť textové vyhľadávanie alebo prepnúť filter stavu späť na „Všetky stavy“.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setStatusFilter('all');
            }}
            className="px-5 py-2.5 rounded-lg bg-primary text-on-primary font-title-md text-title-md cursor-pointer"
          >
            Zobraziť celý katalóg
          </button>
        </div>
      ) : (
        <div className="bg-surface-container rounded-xl border border-outline-variant/20 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant/25 bg-surface-container-lowest telemetry-label text-on-surface-variant">
                  <th className="py-3.5 px-4">Objekt</th>
                  <th className="py-3.5 px-4">Typ a súhvezdie</th>
                  <th className="py-3.5 px-4">Dátum</th>
                  <th className="py-3.5 px-4">Stav (kliknutím zmeníte)</th>
                  <th className="py-3.5 px-4">Osobné poznámky</th>
                  <th className="py-3.5 px-4 text-right">Akcie</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/15 font-body-md text-body-md">
                {filteredEntries.map((item) => (
                  <tr key={item.id} className="hover:bg-surface-container-high/40 transition-colors">
                    <td className="py-4 px-4">
                      <span className="font-semibold text-on-surface block">{item.name}</span>
                      <span className="telemetry-value text-xs text-primary">{item.designation}</span>
                    </td>
                    <td className="py-4 px-4 text-on-surface-variant text-sm">
                      <span className="text-on-surface block">{item.type}</span>
                      <span className="telemetry-value text-xs">{item.constellation}</span>
                    </td>
                    <td className="py-4 px-4 telemetry-value text-xs text-on-surface-variant whitespace-nowrap">
                      {item.observedDate}
                    </td>
                    <td className="py-4 px-4">
                      <button
                        type="button"
                        onClick={() => cycleStatus(item.id)}
                        className={`px-3 py-1.5 rounded-md telemetry-label transition-colors cursor-pointer whitespace-nowrap ${
                          item.status === 'Odfotografované'
                            ? 'bg-electric/20 text-electric border border-electric/35'
                            : item.status === 'Pozorované'
                            ? 'bg-primary/20 text-primary border border-primary/35'
                            : 'bg-surface-container-high text-on-surface-variant border border-outline-variant/25'
                        }`}
                      >
                        {item.status}
                      </button>
                    </td>
                    <td className="py-4 px-4 text-sm text-on-surface-variant max-w-xs astro-prose">
                      {item.notes}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-3">
                        {item.linkedArticleId && (
                          <button
                            type="button"
                            onClick={() =>
                              onNavigate('encyklopedia', {
                                encyclopediaArticleId: item.linkedArticleId,
                              })
                            }
                            className="text-xs font-label-sm text-electric hover:underline uppercase cursor-pointer"
                          >
                            Encyklopédia
                          </button>
                        )}
                        <button
                          type="button"
                          aria-label={`Odstrániť ${item.name}`}
                          onClick={() =>
                            setEntries((prev) => prev.filter((x) => x.id !== item.id))
                          }
                          className="text-xs text-on-surface-variant hover:text-error cursor-pointer"
                        >
                          Zmazať
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}

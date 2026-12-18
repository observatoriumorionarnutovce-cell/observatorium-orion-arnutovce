import React, { useEffect, useState } from 'react';

export type SimulationId =
  | 'planetary-motion'
  | 'moon-phases'
  | 'eclipses'
  | 'seasons'
  | 'gravity-force'
  | 'stellar-lifecycle'
  | 'binary-systems'
  | 'black-hole-formation'
  | 'cosmic-expansion'
  | 'exoplanet-transits';

export interface SimulationCatalogItem {
  id: SimulationId;
  order: number;
  titleSk: string;
  badgeSk: string;
  descriptionSk: string;
  formulasSk: string[];
}

export const ACADEMY_SIMULATIONS: SimulationCatalogItem[] = [
  {
    id: 'planetary-motion',
    order: 1,
    titleSk: 'Pohyb planét okolo Slnka',
    badgeSk: 'Keplerove zákony',
    descriptionSk:
      'Interaktívny Keplerov model eliptickej dráhy: sledujte zrýchlenie planéty v perihéliu a spomalenie v aféliu podľa 2. Keplerovho zákona plôch.',
    formulasSk: ['v = sqrt(GM * (2/r - 1/a))', 'T^2 = a^3 / M_star', 'r_p = a(1-e), r_a = a(1+e)'],
  },
  {
    id: 'moon-phases',
    order: 2,
    titleSk: 'Fázy Mesiaca',
    badgeSk: 'Slnko–Zem–Mesiac',
    descriptionSk:
      'Geometria osvetlenia Mesiaca v sústave Slnko–Zem–Mesiac od novu cez prvú štvrť až po spln a poslednú štvrť.',
    formulasSk: ['Osvetlenie = (1 - cos(theta)) / 2 * 100 %', 'Synodický mesiac = 29.53 dňa'],
  },
  {
    id: 'eclipses',
    order: 3,
    titleSk: 'Zatmenia Slnka a Mesiaca',
    badgeSk: 'Umbra & Penumbra',
    descriptionSk:
      'Vznik úplného a čiastočného tieňa (umbra a penumbra) pri prechode Mesiaca pred slnečným kotúčom alebo do tieňa Zeme.',
    formulasSk: ['theta_Moon ~ 29.4\' - 33.5\'', 'theta_Sun ~ 31.5\' - 32.5\''],
  },
  {
    id: 'seasons',
    order: 4,
    titleSk: 'Vznik ročných období',
    badgeSk: 'Sklon osi 23.44°',
    descriptionSk:
      'Vplyv sklonu zemskej rotačnej osi 23.44° na uhol dopadu slnečných lúčov a poludňajšiu výšku Slnka v Arnutovciach (48.99° SŠ).',
    formulasSk: ['h_poludnie = 90° - lat + delta', 'delta in [-23.44°, +23.44°]'],
  },
  {
    id: 'gravity-force',
    order: 5,
    titleSk: 'Gravitačné pôsobenie dvoch telies',
    badgeSk: 'Newtonova gravitácia',
    descriptionSk:
      'Modelovanie príťažlivej sily medzi dvoma hmotnými telesami a overenie zákona prevráteného štvorca vzdialenosti.',
    formulasSk: ['F = G * m1 * m2 / r^2', 'v_orb = sqrt(GM / r)'],
  },
  {
    id: 'stellar-lifecycle',
    order: 6,
    titleSk: 'Životný cyklus hviezd',
    badgeSk: 'Hmotnosť & Evolúcia',
    descriptionSk:
      'Porovnajte vývoj hviezd podľa počiatočnej hmotnosti: od červeného a bieleho trpaslíka až po supernovu, neutrónovú hviezdu a čiernu dieru.',
    formulasSk: ['L prop M^3.5', 'tau_MS prop M^-2.5'],
  },
  {
    id: 'binary-systems',
    order: 7,
    titleSk: 'Vývoj dvojhviezdnych systémov',
    badgeSk: 'Rocheov lalok',
    descriptionSk:
      'Prenos hmoty cez Lagrangeov bod L1 po pretečení Rocheovho laloku darcovskej hviezdy a vznik akrečného disku okolo kompaktného spoločníka.',
    formulasSk: ['Rocheov lalok: R_L / a ~ 0.49 q^(2/3) / (0.6 q^(2/3) + ln(1+q^(1/3)))'],
  },
  {
    id: 'black-hole-formation',
    order: 8,
    titleSk: 'Vznik čiernych dier a horizont udalostí',
    badgeSk: 'Všeobecná relativita',
    descriptionSk:
      'Gravitačný kolaps hmotného jadra pod Schwarzschildov polomer, poloha fotónovej sféry (1.5 R_s) a gravitačná dilatácia času.',
    formulasSk: ['R_s = 2GM / c^2', 'R_photon = 1.5 * R_s', 'dt_0 = dt * sqrt(1 - R_s / r)'],
  },
  {
    id: 'cosmic-expansion',
    order: 9,
    titleSk: 'Rozpínanie vesmíru',
    badgeSk: 'Hubble–Lemaître',
    descriptionSk:
      'Zväčšovanie vzdialeností medzi galaxiami v čase a vzťah medzi vzdialenosťou, Hubblovou konštantou H_0 a červeným posunom z.',
    formulasSk: ['v = H_0 * d', 'z = (lambda_obs - lambda_0) / lambda_0'],
  },
  {
    id: 'exoplanet-transits',
    order: 10,
    titleSk: 'Obežné dráhy a tranzity exoplanét',
    badgeSk: 'Tranzitná fotometria',
    descriptionSk:
      'Pokles jasnosti materskej hviezdy počas prechodu planéty pred jej diskom a odvodenie pomeru polomerov zo svetelnej krivky.',
    formulasSk: ['Delta F / F = (R_p / R_star)^2'],
  },
];

export const ACADEMY_SIMULATION_CATALOG = ACADEMY_SIMULATIONS;

interface AcademyInteractiveSimulationsProps {
  testedSimIds: string[];
  onExperimentTested: (simId: SimulationId, title: string) => void;
}

export function AcademyInteractiveSimulations({
  testedSimIds,
  onExperimentTested,
}: AcademyInteractiveSimulationsProps) {
  const [activeId, setActiveId] = useState<SimulationId>('planetary-motion');
  const [isPlaying, setIsPlaying] = useState(false);
  const [phase, setPhase] = useState(35);

  // Simulation-specific parameters
  const [eccentricity, setEccentricity] = useState(0.5);
  const [moonAngle, setMoonAngle] = useState(90);
  const [eclipseAlign, setEclipseAlign] = useState(0.0);
  const [seasonDay, setSeasonDay] = useState(172); // Letný slnovrat
  const [gravDist, setGravDist] = useState(2.0);
  const [starMass, setStarMass] = useState(1.0);
  const [rocheRatio, setRocheRatio] = useState(1.05);
  const [bhMass, setBhMass] = useState(10);
  const [hubbleH0, setHubbleH0] = useState(70);
  const [cosmoGalDist, setCosmoGalDist] = useState(100);
  const [planetRatioPct, setPlanetRatioPct] = useState(10); // 10% star radius -> 1% dip

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setPhase((p) => (p + 2) % 360);
      setMoonAngle((m) => (m + 3) % 360);
      setSeasonDay((d) => (d + 2) % 365);
    }, 60);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const activeSim = ACADEMY_SIMULATIONS.find((s) => s.id === activeId) || ACADEMY_SIMULATIONS[0];
  const isTested = testedSimIds.includes(`sim-${activeSim.id}`);

  const moonIllumPct = Math.round(((1 - Math.cos((moonAngle * Math.PI) / 180)) / 2) * 100);
  const transitDipPct = Number(Math.pow(planetRatioPct / 100, 2) * 100).toFixed(2);
  const rsKm = (2.95 * bhMass).toFixed(1);
  const photonKm = (1.5 * 2.95 * bhMass).toFixed(1);
  const sunSeasonDecl = Number((23.44 * Math.sin(((seasonDay - 80) / 365) * 2 * Math.PI)).toFixed(1));
  const arnutovceSunAlt = Number((90 - 48.99 + sunSeasonDecl).toFixed(1));

  return (
    <div className="flex flex-col gap-5">
      {/* Grid of 10 simulations */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {ACADEMY_SIMULATIONS.map((sim) => {
          const isActive = sim.id === activeId;
          const done = testedSimIds.includes(`sim-${sim.id}`);
          return (
            <button
              key={sim.id}
              type="button"
              onClick={() => setActiveId(sim.id)}
              className={`px-3 py-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col gap-1 ${
                isActive
                  ? 'bg-primary text-on-primary border-primary shadow-md'
                  : 'bg-surface-container-low text-on-surface border-outline-variant/25 hover:border-primary/50'
              }`}
            >
              <div className="flex items-center justify-between text-[10px] font-mono">
                <span className={isActive ? 'text-on-primary/80' : 'text-electric'}>
                  #{String(sim.order).padStart(2, '0')} · {sim.badgeSk}
                </span>
                {done && (
                  <span className={`material-symbols-outlined text-xs ${isActive ? 'text-on-primary' : 'text-emerald-400'}`}>
                    check_circle
                  </span>
                )}
              </div>
              <span className="text-xs font-semibold leading-tight">{sim.titleSk}</span>
            </button>
          );
        })}
      </div>

      {/* Active Simulation Stage */}
      <div className="bg-surface-container-low rounded-2xl border border-outline-variant/25 p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant/20 pb-4">
          <div>
            <span className="text-[11px] font-mono text-electric uppercase tracking-wider">
              Simulácia {activeSim.order} / 10 · {activeSim.badgeSk}
            </span>
            <h3 className="font-headline-sm text-xl text-starlight-white font-semibold mt-0.5">
              {activeSim.titleSk}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="px-3.5 py-2 rounded-xl bg-surface-container border border-outline-variant/30 text-xs font-semibold text-on-surface hover:border-primary/50 cursor-pointer inline-flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-sm">{isPlaying ? 'pause' : 'play_arrow'}</span>
              <span>{isPlaying ? 'Pozastaviť' : 'Spustiť animáciu'}</span>
            </button>

            <button
              type="button"
              onClick={() => onExperimentTested(activeSim.id, activeSim.titleSk)}
              className="px-4 py-2 rounded-xl bg-electric/15 text-electric border border-electric/35 text-xs font-semibold hover:bg-electric/25 cursor-pointer"
            >
              {isTested ? 'Simulácia otestovaná ✓' : 'Označiť ako otestované'}
            </button>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
          {activeSim.descriptionSk}
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
          {/* Controls & Readouts */}
          <div className="flex flex-col gap-4">
            {activeId === 'planetary-motion' && (
              <>
                <label className="flex flex-col gap-1 text-xs font-mono text-on-surface-variant">
                  <span>Excentricita elipsy e = {eccentricity.toFixed(2)}</span>
                  <input
                    type="range"
                    min="0"
                    max="0.8"
                    step="0.05"
                    value={eccentricity}
                    onChange={(e) => setEccentricity(Number(e.target.value))}
                  />
                </label>
                <div className="bg-surface-container p-4 rounded-xl text-xs font-mono tabular-nums grid grid-cols-2 gap-2">
                  <div>Perihélium r_p: <strong className="text-primary">{(1 - eccentricity).toFixed(2)} AU</strong></div>
                  <div>Afélium r_a: <strong className="text-electric">{(1 + eccentricity).toFixed(2)} AU</strong></div>
                  <div>Rel. rýchlosť v_p: <strong className="text-emerald-400">{Math.sqrt(2 / Math.max(0.1, 1 - eccentricity) - 1).toFixed(2)} v₀</strong></div>
                  <div>Rel. rýchlosť v_a: <strong className="text-on-surface">{Math.sqrt(Math.max(0.01, 2 / (1 + eccentricity) - 1)).toFixed(2)} v₀</strong></div>
                </div>
              </>
            )}

            {activeId === 'moon-phases' && (
              <>
                <label className="flex flex-col gap-1 text-xs font-mono text-on-surface-variant">
                  <span>Fázový uhol Mesiaca = {moonAngle}°</span>
                  <input
                    type="range"
                    min="0"
                    max="359"
                    step="5"
                    value={moonAngle}
                    onChange={(e) => setMoonAngle(Number(e.target.value))}
                  />
                </label>
                <div className="bg-surface-container p-4 rounded-xl text-xs font-mono tabular-nums">
                  Osvetlená časť disku: <strong className="text-primary text-sm">{moonIllumPct} %</strong> ·{' '}
                  {moonIllumPct < 10 ? 'Nov' : moonIllumPct > 90 ? 'Spln' : moonAngle < 180 ? 'Dorastá (Prvá štvrť)' : 'Cúva (Posledná štvrť)'}
                </div>
              </>
            )}

            {activeId === 'eclipses' && (
              <>
                <label className="flex flex-col gap-1 text-xs font-mono text-on-surface-variant">
                  <span>Odchýlka tieňovej osi = {eclipseAlign.toFixed(2)}°</span>
                  <input
                    type="range"
                    min="-0.8"
                    max="0.8"
                    step="0.05"
                    value={eclipseAlign}
                    onChange={(e) => setEclipseAlign(Number(e.target.value))}
                  />
                </label>
                <div className="bg-surface-container p-4 rounded-xl text-xs font-mono">
                  Stav javu:{' '}
                  <strong className="text-primary">
                    {Math.abs(eclipseAlign) < 0.2
                      ? 'Úplné zatmenie (v zóne plného tieňa – umbra)'
                      : Math.abs(eclipseAlign) < 0.55
                      ? 'Čiastočné zatmenie (polotieň – penumbra)'
                      : 'Bez zatmenia (tieň míňa povrch)'}
                  </strong>
                </div>
              </>
            )}

            {activeId === 'seasons' && (
              <>
                <label className="flex flex-col gap-1 text-xs font-mono text-on-surface-variant">
                  <span>Deň v roku = {seasonDay}. deň</span>
                  <input
                    type="range"
                    min="1"
                    max="365"
                    step="1"
                    value={seasonDay}
                    onChange={(e) => setSeasonDay(Number(e.target.value))}
                  />
                </label>
                <div className="bg-surface-container p-4 rounded-xl text-xs font-mono tabular-nums grid grid-cols-2 gap-2">
                  <div>Deklinácia Slnka: <strong className="text-primary">{sunSeasonDecl}°</strong></div>
                  <div>Výška v Arnutovciach: <strong className="text-electric">{arnutovceSunAlt}°</strong></div>
                </div>
              </>
            )}

            {activeId === 'gravity-force' && (
              <>
                <label className="flex flex-col gap-1 text-xs font-mono text-on-surface-variant">
                  <span>Vzájomná vzdialenosť telies r = {gravDist.toFixed(1)} r₀</span>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    step="0.2"
                    value={gravDist}
                    onChange={(e) => setGravDist(Number(e.target.value))}
                  />
                </label>
                <div className="bg-surface-container p-4 rounded-xl text-xs font-mono tabular-nums">
                  Relatívna gravitačná sila F / F₀:{' '}
                  <strong className="text-electric text-sm">{(1 / (gravDist * gravDist)).toFixed(3)}×</strong>
                </div>
              </>
            )}

            {activeId === 'stellar-lifecycle' && (
              <>
                <label className="flex flex-col gap-1 text-xs font-mono text-on-surface-variant">
                  <span>Počiatočná hmotnosť hviezdy = {starMass.toFixed(1)} M☉</span>
                  <input
                    type="range"
                    min="0.5"
                    max="35"
                    step="0.5"
                    value={starMass}
                    onChange={(e) => setStarMass(Number(e.target.value))}
                  />
                </label>
                <div className="bg-surface-container p-4 rounded-xl text-xs font-mono">
                  Záverečné štádium:{' '}
                  <strong className="text-primary">
                    {starMass < 8
                      ? 'Planetárna hmlovina a biely trpaslík'
                      : starMass < 20
                      ? 'Supernova typu II a neutrónová hviezda'
                      : 'Kolaps jadra a hviezdna čierna diera'}
                  </strong>
                </div>
              </>
            )}

            {activeId === 'binary-systems' && (
              <>
                <label className="flex flex-col gap-1 text-xs font-mono text-on-surface-variant">
                  <span>Pomer polomeru hviezdy k Rocheovmu laloku = {rocheRatio.toFixed(2)}</span>
                  <input
                    type="range"
                    min="0.6"
                    max="1.3"
                    step="0.05"
                    value={rocheRatio}
                    onChange={(e) => setRocheRatio(Number(e.target.value))}
                  />
                </label>
                <div className="bg-surface-container p-4 rounded-xl text-xs font-mono">
                  Prenos hmoty cez L1:{' '}
                  <strong className={rocheRatio > 1.0 ? 'text-electric' : 'text-on-surface-variant'}>
                    {rocheRatio > 1.0 ? 'Aktívny prenos plynu do akrečného disku' : 'Oddelený dvojhviezdny systém'}
                  </strong>
                </div>
              </>
            )}

            {activeId === 'black-hole-formation' && (
              <>
                <label className="flex flex-col gap-1 text-xs font-mono text-on-surface-variant">
                  <span>Hmotnosť čiernej diery M = {bhMass} M☉</span>
                  <input
                    type="range"
                    min="3"
                    max="100"
                    step="1"
                    value={bhMass}
                    onChange={(e) => setBhMass(Number(e.target.value))}
                  />
                </label>
                <div className="bg-surface-container p-4 rounded-xl text-xs font-mono tabular-nums grid grid-cols-2 gap-2">
                  <div>Schwarzschildov polomer R_s: <strong className="text-primary">{rsKm} km</strong></div>
                  <div>Fotónová sféra (1.5 R_s): <strong className="text-electric">{photonKm} km</strong></div>
                </div>
              </>
            )}

            {activeId === 'cosmic-expansion' && (
              <>
                <label className="flex flex-col gap-1 text-xs font-mono text-on-surface-variant">
                  <span>Hubblova konštanta H₀ = {hubbleH0} km/s/Mpc · Vzdialenosť d = {cosmoGalDist} Mpc</span>
                  <input
                    type="range"
                    min="20"
                    max="500"
                    step="10"
                    value={cosmoGalDist}
                    onChange={(e) => setCosmoGalDist(Number(e.target.value))}
                  />
                </label>
                <div className="bg-surface-container p-4 rounded-xl text-xs font-mono tabular-nums">
                  Ústupová rýchlosť v = H₀·d:{' '}
                  <strong className="text-primary">{(hubbleH0 * cosmoGalDist).toLocaleString('sk-SK')} km/s</strong>
                </div>
              </>
            )}

            {activeId === 'exoplanet-transits' && (
              <>
                <label className="flex flex-col gap-1 text-xs font-mono text-on-surface-variant">
                  <span>Pomer polomeru planéty k hviezde R_p / R_★ = {planetRatioPct} %</span>
                  <input
                    type="range"
                    min="2"
                    max="25"
                    step="1"
                    value={planetRatioPct}
                    onChange={(e) => setPlanetRatioPct(Number(e.target.value))}
                  />
                </label>
                <div className="bg-surface-container p-4 rounded-xl text-xs font-mono tabular-nums">
                  Hĺbka tranzitu (R_p / R_★)²: <strong className="text-electric">{transitDipPct} %</strong>
                </div>
              </>
            )}

            {/* Mathematical formulas box */}
            <div className="bg-[#050814] border border-outline-variant/25 rounded-xl p-3.5 flex flex-col gap-1">
              <span className="text-[10px] font-mono text-primary uppercase tracking-wider">Fyzikálne vzťahy</span>
              {activeSim.formulasSk.map((f, idx) => (
                <code key={idx} className="text-xs font-mono text-electric break-all">
                  {f}
                </code>
              ))}
            </div>
          </div>

          {/* Interactive 2D SVG Canvas */}
          <div className="bg-[#050814] border border-outline-variant/25 rounded-2xl p-4 flex items-center justify-center min-h-[250px]">
            <svg viewBox="0 0 320 220" className="w-full h-56" aria-label={activeSim.titleSk}>
              {activeId === 'planetary-motion' && (() => {
                const rx = 115;
                const ry = rx * Math.sqrt(Math.max(0.1, 1 - eccentricity * eccentricity));
                const cFocus = rx * eccentricity;
                const rad = (phase * Math.PI) / 180;
                const px = 160 + rx * Math.cos(rad);
                const py = 110 + ry * Math.sin(rad);
                return (
                  <>
                    <ellipse cx="160" cy="110" rx={rx} ry={ry} fill="none" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="4 4" />
                    <circle cx={160 - cFocus} cy="110" r="12" fill="#ffd165" />
                    <line x1={160 - cFocus} y1="110" x2={px} y2={py} stroke="#ffd165" strokeOpacity="0.4" />
                    <circle cx={px} cy={py} r="7" fill="#38bdf8" />
                    <text x="160" y="206" fill="#9b8f79" fontSize="9" textAnchor="middle" fontFamily="monospace">
                      2. Keplerov zákon · v perihéliu je planéta najrýchlejšia
                    </text>
                  </>
                );
              })()}

              {activeId === 'moon-phases' && (() => {
                const rad = (moonAngle * Math.PI) / 180;
                const mx = 160 + 70 * Math.cos(rad);
                const my = 110 - 70 * Math.sin(rad);
                return (
                  <>
                    <line x1="15" y1="30" x2="55" y2="30" stroke="#ffd165" strokeWidth="2" />
                    <line x1="15" y1="110" x2="55" y2="110" stroke="#ffd165" strokeWidth="2" />
                    <line x1="15" y1="190" x2="55" y2="190" stroke="#ffd165" strokeWidth="2" />
                    <text x="16" y="22" fill="#ffd165" fontSize="9" fontFamily="monospace">Slnko →</text>
                    <circle cx="160" cy="110" r="70" fill="none" stroke="#475569" strokeDasharray="3 3" />
                    <circle cx="160" cy="110" r="14" fill="#38bdf8" />
                    <circle cx={mx} cy={my} r="8" fill="#e2e8f0" />
                    <text x="160" y="206" fill="#9b8f79" fontSize="9" textAnchor="middle" fontFamily="monospace">
                      Osvetlenie disku zo Zeme: {moonIllumPct} %
                    </text>
                  </>
                );
              })()}

              {activeId === 'eclipses' && (
                <>
                  <circle cx="48" cy="110" r="24" fill="#ffd165" />
                  <polygon points="48,86 240,104 240,116 48,134" fill="#0f172a" fillOpacity="0.85" />
                  <circle cx="160" cy={110 + eclipseAlign * 32} r="10" fill="#94a3b8" />
                  <circle cx="255" cy="110" r="22" fill="#38bdf8" fillOpacity="0.85" />
                  <text x="160" y="204" fill="#9b8f79" fontSize="9" textAnchor="middle" fontFamily="monospace">
                    Tmavý stred: umbra (plný tieň) · okraj: penumbra (polotieň)
                  </text>
                </>
              )}

              {activeId === 'seasons' && (
                <>
                  <circle cx="95" cy="110" r="24" fill="#ffd165" />
                  <circle cx="225" cy="110" r="26" fill="#38bdf8" fillOpacity="0.8" />
                  <line x1="213" y1="75" x2="237" y2="145" stroke="#f8fafc" strokeWidth="2" />
                  <text x="225" y="168" fill="#e2e8f0" fontSize="9" textAnchor="middle" fontFamily="monospace">
                    Os 23.44° · Arnutovce Slnko {arnutovceSunAlt}°
                  </text>
                </>
              )}

              {activeId === 'gravity-force' && (() => {
                const halfSep = Math.min(115, 22 + gravDist * 18);
                return (
                  <>
                    <circle cx={160 - halfSep} cy="110" r="16" fill="#ffd165" />
                    <circle cx={160 + halfSep} cy="110" r="12" fill="#38bdf8" />
                    <line x1={160 - halfSep + 20} y1="110" x2={160 + halfSep - 16} y2="110" stroke="#34d399" strokeWidth="2" strokeDasharray="4 2" />
                    <text x="160" y="204" fill="#9b8f79" fontSize="9" textAnchor="middle" fontFamily="monospace">
                      Sila F = {(1 / (gravDist * gravDist)).toFixed(3)} F₀
                    </text>
                  </>
                );
              })()}

              {activeId === 'stellar-lifecycle' && (
                <>
                  <circle
                    cx="160"
                    cy="102"
                    r={Math.min(58, 18 + starMass * 1.4)}
                    fill={starMass >= 20 ? '#38bdf8' : starMass >= 8 ? '#fde68a' : '#f59e0b'}
                    fillOpacity="0.85"
                  />
                  <text x="160" y="198" fill="#e2e8f0" fontSize="10" textAnchor="middle" fontFamily="monospace">
                    M = {starMass} M☉ → {starMass < 8 ? 'Biely trpaslík' : starMass < 20 ? 'Neutrónová hviezda' : 'Čierna diera'}
                  </text>
                </>
              )}

              {activeId === 'binary-systems' && (
                <>
                  <ellipse cx="105" cy="110" rx={38 * rocheRatio} ry={28 * rocheRatio} fill="#f59e0b" fillOpacity="0.45" stroke="#ffd165" />
                  <circle cx="220" cy="110" r="8" fill="#38bdf8" />
                  <circle cx="220" cy="110" r="24" fill="none" stroke="#38bdf8" strokeWidth={rocheRatio > 1 ? 4 : 1} strokeOpacity="0.6" />
                  {rocheRatio > 1 && <line x1="145" y1="110" x2="196" y2="110" stroke="#ffd165" strokeWidth="3" />}
                  <text x="160" y="202" fill="#9b8f79" fontSize="9" textAnchor="middle" fontFamily="monospace">
                    {rocheRatio > 1 ? 'Prenos hmoty cez L1 do akrečného disku' : 'Hviezda vnútri Rocheovho laloku'}
                  </text>
                </>
              )}

              {activeId === 'black-hole-formation' && (
                <>
                  <circle cx="160" cy="105" r="54" fill="none" stroke="#ffcf96" strokeWidth="4" strokeOpacity="0.55" />
                  <circle cx="160" cy="105" r="36" fill="none" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="3 3" />
                  <circle cx="160" cy="105" r="24" fill="#000" stroke="#ffd165" strokeWidth="2" />
                  <text x="160" y="198" fill="#e2e8f0" fontSize="9" textAnchor="middle" fontFamily="monospace">
                    Horizont R_s = {rsKm} km · Fotónová sféra = {photonKm} km
                  </text>
                </>
              )}

              {activeId === 'cosmic-expansion' && (() => {
                const scale = 1 + (cosmoGalDist / 500) * 0.6;
                return (
                  <>
                    <circle cx={160 - 50 * scale} cy={100 - 25 * scale} r="5" fill="#38bdf8" />
                    <circle cx={160 + 55 * scale} cy={95 - 20 * scale} r="6" fill="#ffd165" />
                    <circle cx={160 + 20 * scale} cy={125 + 25 * scale} r="5" fill="#f472b6" />
                    <circle cx="160" cy="105" r="4" fill="#e2e8f0" />
                    <text x="160" y="204" fill="#9b8f79" fontSize="9" textAnchor="middle" fontFamily="monospace">
                      v = {(hubbleH0 * cosmoGalDist).toLocaleString('sk-SK')} km/s
                    </text>
                  </>
                );
              })()}

              {activeId === 'exoplanet-transits' && (() => {
                const dipPx = Math.min(70, Number(transitDipPct) * 10);
                return (
                  <>
                    <circle cx="160" cy="60" r="32" fill="#ffd165" />
                    <circle cx={135 + ((phase % 100) / 100) * 50} cy="60" r={Math.max(3, (32 * planetRatioPct) / 100)} fill="#050814" />
                    <polyline
                      points={`40,140 110,140 125,${140 + dipPx} 195,${140 + dipPx} 210,140 280,140`}
                      fill="none"
                      stroke="#38bdf8"
                      strokeWidth="2.5"
                    />
                    <text x="160" y="210" fill="#9b8f79" fontSize="9" textAnchor="middle" fontFamily="monospace">
                      Pokles jasnosti: {transitDipPct} %
                    </text>
                  </>
                );
              })()}
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

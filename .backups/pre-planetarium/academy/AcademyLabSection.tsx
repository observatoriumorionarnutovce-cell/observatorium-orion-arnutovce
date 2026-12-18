import React, { useMemo, useState } from 'react';
import {
  computeAngularSizeKm,
  computeBlackHolePhysics,
  computeCosmologyExpansion,
  computeEclipseGeometry,
  computeExoplanetTransit,
  computeKeplerOrbit,
  computeNewtonGravity,
  computePlanckSpectrum,
  computeStellarLifecycle,
  computeTelescopeOptics,
} from '../../utils/labPhysics';
import { AcademySolarSystem3D } from './AcademySolarSystem3D';
import { AcademyInteractiveSimulations, SimulationId } from './AcademyInteractiveSimulations';
import { OrionAstronomyLabCalculator } from './OrionAstronomyLabCalculator';

type LabTabId = 'simulations' | 'astronomy-lab' | 'models-3d';

type LabExperimentId =
  | 'solar-3d'
  | 'orbits'
  | 'gravity'
  | 'eclipses'
  | 'stellar-life'
  | 'supernova'
  | 'black-holes'
  | 'galaxy-collision'
  | 'expansion'
  | 'disk-formation'
  | 'exoplanets'
  | 'spectrum'
  | 'calculators';

const LAB_EXPERIMENTS: { id: LabExperimentId; label: string; badge: string }[] = [
  { id: 'solar-3d', label: '3D Slnečná sústava', badge: 'WebGL 3D' },
  { id: 'orbits', label: 'Obežné dráhy', badge: 'Kepler' },
  { id: 'gravity', label: 'Gravitačné sily', badge: 'Newton' },
  { id: 'eclipses', label: 'Zatmenia', badge: 'Geometria' },
  { id: 'stellar-life', label: 'Život hviezd', badge: 'H-R / Fúzia' },
  { id: 'supernova', label: 'Supernovy', badge: 'Krivka jasu' },
  { id: 'black-holes', label: 'Čierne diery', badge: 'Relativita' },
  { id: 'galaxy-collision', label: 'Zrážky galaxií', badge: 'Slapový model' },
  { id: 'expansion', label: 'Rozpínanie vesmíru', badge: 'Hubble' },
  { id: 'disk-formation', label: 'Vznik sústav', badge: 'Mrazová línia' },
  { id: 'exoplanets', label: 'Exoplanéty', badge: 'Tranzity' },
  { id: 'spectrum', label: 'Spektrum svetla', badge: 'Planck' },
  { id: 'calculators', label: 'Astro výpočty', badge: 'Optika & Merania' },
];

interface AcademyLabSectionProps {
  completedLabIds: string[];
  onRecordLabExperiment: (labId: string, label: string) => void;
}

export function AcademyLabSection({
  completedLabIds,
  onRecordLabExperiment,
}: AcademyLabSectionProps) {
  const [labTab, setLabTab] = useState<LabTabId>('simulations');
  const [activeExp, setActiveExp] = useState<LabExperimentId>('solar-3d');

  // Parameters for simulations
  const [orbitA, setOrbitA] = useState(1.52);
  const [orbitE, setOrbitE] = useState(0.25);
  const [orbitM, setOrbitM] = useState(1.0);

  const [gravMass1, setGravMass1] = useState(1.0);
  const [gravMass2, setGravMass2] = useState(1000);
  const [gravDistKm, setGravDistKm] = useState(6771);

  const [moonDistKm, setMoonDistKm] = useState(384400);
  const [eclipseOffset, setEclipseOffset] = useState(0.05);

  const [starMass, setStarMass] = useState(1.0);
  const [snType, setSnType] = useState<'Ia' | 'II'>('II');
  const [snDays, setSnDays] = useState(25);

  const [bhMass, setBhMass] = useState(10);
  const [bhRadiusRatio, setBhRadiusRatio] = useState(3.0);

  const [galStage, setGalStage] = useState(35);
  const [galMassRatio, setGalMassRatio] = useState(1.0);

  const [cosmoH0, setCosmoH0] = useState(70);
  const [cosmoDistMpc, setCosmoDistMpc] = useState(150);

  const [diskStarLum, setDiskStarLum] = useState(1.0);

  const [exoRp, setExoRp] = useState(11.2);
  const [exoRStar, setExoRStar] = useState(1.0);
  const [exoAu, setExoAu] = useState(0.15);

  const [specTempK, setSpecTempK] = useState(5800);

  const [scopeAperture, setScopeAperture] = useState(130);
  const [scopeFocal, setScopeFocal] = useState(650);
  const [scopeEyepiece, setScopeEyepiece] = useState(10);
  const [scopeBarlow, setScopeBarlow] = useState(1);
  const [angArcsec, setAngArcsec] = useState(45);
  const [angDistKm, setAngDistKm] = useState(630_000_000);

  const orbitRes = useMemo(() => computeKeplerOrbit(orbitA, orbitE, orbitM), [orbitA, orbitE, orbitM]);
  const gravRes = useMemo(() => computeNewtonGravity(gravMass1, gravMass2, gravDistKm), [gravMass1, gravMass2, gravDistKm]);
  const eclipseRes = useMemo(() => computeEclipseGeometry(moonDistKm, eclipseOffset), [moonDistKm, eclipseOffset]);
  const starRes = useMemo(() => computeStellarLifecycle(starMass), [starMass]);
  const bhRes = useMemo(() => computeBlackHolePhysics(bhMass, bhRadiusRatio), [bhMass, bhRadiusRatio]);
  const cosmoRes = useMemo(() => computeCosmologyExpansion(cosmoDistMpc, cosmoH0), [cosmoDistMpc, cosmoH0]);
  const exoRes = useMemo(() => computeExoplanetTransit(exoRp, exoRStar, exoAu), [exoRp, exoRStar, exoAu]);
  const specRes = useMemo(() => computePlanckSpectrum(specTempK), [specTempK]);
  const optRes = useMemo(
    () => computeTelescopeOptics(scopeAperture, scopeFocal, scopeEyepiece, scopeBarlow),
    [scopeAperture, scopeFocal, scopeEyepiece, scopeBarlow]
  );

  const markLabTested = (id: LabExperimentId) => {
    const found = LAB_EXPERIMENTS.find((e) => e.id === id);
    if (found) onRecordLabExperiment(found.id, found.label);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="bg-surface-container-low p-4 sm:p-5 rounded-2xl border border-outline-variant/25 flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-xs font-mono text-electric uppercase tracking-wider">
              Virtuálne vedecké laboratórium
            </span>
            <h2 className="font-headline-md text-2xl text-on-surface mt-0.5">
              LABORATÓRIUM ORION
            </h2>
          </div>
          <span className="text-xs font-mono text-on-surface-variant tabular-nums">
            Otestované experimenty: {completedLabIds.length} / {LAB_EXPERIMENTS.length}
          </span>
        </div>
        <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
          Meňte fyzikálne parametre v reálnom čase a pozorujte správanie dráh, gravitácie, spektier, čiernych dier a exoplanét. Každý model uvádza fyzikálne vzťahy a otvorene označuje prípadné matematické zjednodušenia.
        </p>

        {/* Top-level Laboratory Mode Switcher */}
        <div className="flex flex-wrap gap-2 pt-3 border-t border-outline-variant/20" role="tablist" aria-label="Moduly Laboratória Orion">
          <button
            type="button"
            role="tab"
            aria-selected={labTab === 'simulations'}
            onClick={() => setLabTab('simulations')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer inline-flex items-center gap-2 border ${
              labTab === 'simulations'
                ? 'bg-primary text-on-primary border-primary shadow-md'
                : 'bg-surface-container text-on-surface border-outline-variant/25 hover:border-primary/50'
            }`}
          >
            <span className="material-symbols-outlined text-base">animation</span>
            <span>10 Interaktívnych 2D simulácií</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={labTab === 'astronomy-lab'}
            onClick={() => setLabTab('astronomy-lab')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer inline-flex items-center gap-2 border ${
              labTab === 'astronomy-lab'
                ? 'bg-electric text-on-primary border-electric shadow-md'
                : 'bg-surface-container text-on-surface border-outline-variant/25 hover:border-electric/50'
            }`}
          >
            <span className="material-symbols-outlined text-base">calculate</span>
            <span>ORION ASTRONOMY LAB (Optické výpočty)</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={labTab === 'models-3d'}
            onClick={() => setLabTab('models-3d')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer inline-flex items-center gap-2 border ${
              labTab === 'models-3d'
                ? 'bg-primary text-on-primary border-primary shadow-md'
                : 'bg-surface-container text-on-surface border-outline-variant/25 hover:border-primary/50'
            }`}
          >
            <span className="material-symbols-outlined text-base">3d_rotation</span>
            <span>Fyzikálne modely & 3D sústava (13 experimentov)</span>
          </button>
        </div>
      </div>

      {labTab === 'simulations' && (
        <AcademyInteractiveSimulations
          testedSimIds={completedLabIds}
          onExperimentTested={(simId: SimulationId, title: string) =>
            onRecordLabExperiment(`sim-${simId}`, title)
          }
        />
      )}

      {labTab === 'astronomy-lab' && <OrionAstronomyLabCalculator />}

      {labTab === 'models-3d' && (
        <>
      {/* Selector grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-7 gap-2">
        {LAB_EXPERIMENTS.map((exp) => {
          const isActive = activeExp === exp.id;
          const isDone = completedLabIds.includes(exp.id);
          return (
            <button
              key={exp.id}
              type="button"
              onClick={() => setActiveExp(exp.id)}
              className={`px-3 py-2 rounded-xl border text-left transition-all cursor-pointer flex flex-col gap-0.5 ${
                isActive
                  ? 'bg-primary text-on-primary border-primary shadow-md'
                  : 'bg-surface-container-low text-on-surface border-outline-variant/25 hover:border-primary/50'
              }`}
            >
              <div className="flex items-center justify-between text-[10px] font-mono">
                <span className={isActive ? 'text-on-primary/80' : 'text-electric'}>{exp.badge}</span>
                {isDone && (
                  <span className={`material-symbols-outlined text-xs ${isActive ? 'text-on-primary' : 'text-emerald-400'}`}>
                    check_circle
                  </span>
                )}
              </div>
              <span className="text-xs font-semibold leading-tight">{exp.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Experiment Panel */}
      <div className="bg-surface-container-low p-6 rounded-2xl border border-outline-variant/25 flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant/20 pb-4">
          <h3 className="font-headline-sm text-xl text-on-surface">
            {LAB_EXPERIMENTS.find((e) => e.id === activeExp)?.label}
          </h3>
          <button
            type="button"
            onClick={() => markLabTested(activeExp)}
            className="px-4 py-2 rounded-xl bg-electric/15 text-electric border border-electric/35 text-xs font-semibold hover:bg-electric/25 cursor-pointer"
          >
            {completedLabIds.includes(activeExp)
              ? 'Experiment zaznamenaný v profile ✓'
              : 'Zaznamenať experiment ako vykonaný'}
          </button>
        </div>

        {activeExp === 'solar-3d' && <AcademySolarSystem3D />}

        {activeExp === 'orbits' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="flex flex-col gap-4">
              <label className="flex flex-col gap-1 text-xs font-mono text-on-surface-variant">
                <span>Veľká polos a = {orbitA.toFixed(2)} AU</span>
                <input type="range" min="0.3" max="10" step="0.05" value={orbitA} onChange={(e) => setOrbitA(Number(e.target.value))} />
              </label>
              <label className="flex flex-col gap-1 text-xs font-mono text-on-surface-variant">
                <span>Excentricita dráhy e = {orbitE.toFixed(2)}</span>
                <input type="range" min="0" max="0.85" step="0.01" value={orbitE} onChange={(e) => setOrbitE(Number(e.target.value))} />
              </label>
              <label className="flex flex-col gap-1 text-xs font-mono text-on-surface-variant">
                <span>Hmotnosť materskej hviezdy = {orbitM.toFixed(2)} M☉</span>
                <input type="range" min="0.2" max="5" step="0.1" value={orbitM} onChange={(e) => setOrbitM(Number(e.target.value))} />
              </label>
              <div className="grid grid-cols-2 gap-3 text-xs font-mono tabular-nums bg-surface-container p-4 rounded-xl">
                <div>Obežná doba T: <strong className="text-primary">{orbitRes.periodYears} r. ({orbitRes.periodDays} d)</strong></div>
                <div>Stredná rýchlosť: <strong className="text-electric">{orbitRes.meanVelocityKmS} km/s</strong></div>
                <div>Perihélium: <strong className="text-on-surface">{orbitRes.perihelionAu} AU ({orbitRes.perihelionVelocityKmS} km/s)</strong></div>
                <div>Afélium: <strong className="text-on-surface">{orbitRes.aphelionAu} AU ({orbitRes.aphelionVelocityKmS} km/s)</strong></div>
              </div>
              <p className="text-[11px] font-mono text-amber-300">{orbitRes.modelNoteSk}</p>
            </div>
            <div className="bg-[#050814] rounded-xl border border-outline-variant/25 p-4 flex items-center justify-center">
              <svg viewBox="0 0 320 220" className="w-full h-56">
                {(() => {
                  const rx = 120;
                  const ry = rx * Math.sqrt(1 - orbitE * orbitE);
                  const cFocus = rx * orbitE;
                  return (
                    <>
                      <ellipse cx="160" cy="110" rx={rx} ry={ry} fill="none" stroke="#38bdf8" strokeWidth="2" />
                      <circle cx={160 - cFocus} cy="110" r="10" fill="#ffd165" />
                      <circle cx={160 + rx} cy="110" r="6" fill="#38bdf8" />
                      <text x={160 - cFocus} y="135" fill="#ffd165" fontSize="9" textAnchor="middle" fontFamily="monospace">Hviezda</text>
                      <text x="160" y="206" fill="#9b8f79" fontSize="9" textAnchor="middle" fontFamily="monospace">T² = a³ / M_★ · rýchlosť v perihéliu &gt; v aféliu</text>
                    </>
                  );
                })()}
              </svg>
            </div>
          </div>
        )}

        {activeExp === 'gravity' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="flex flex-col gap-4">
              <label className="flex flex-col gap-1 text-xs font-mono text-on-surface-variant">
                <span>Hmotnosť telesa 1 = {gravMass1.toFixed(2)} M_Zeme</span>
                <input type="range" min="0.1" max="300" step="0.5" value={gravMass1} onChange={(e) => setGravMass1(Number(e.target.value))} />
              </label>
              <label className="flex flex-col gap-1 text-xs font-mono text-on-surface-variant">
                <span>Hmotnosť telesa 2 (družica) = {gravMass2} kg</span>
                <input type="range" min="100" max="50000" step="100" value={gravMass2} onChange={(e) => setGravMass2(Number(e.target.value))} />
              </label>
              <label className="flex flex-col gap-1 text-xs font-mono text-on-surface-variant">
                <span>Vzdialenosť od stredu r = {gravDistKm} km</span>
                <input type="range" min="3500" max="80000" step="200" value={gravDistKm} onChange={(e) => setGravDistKm(Number(e.target.value))} />
              </label>
            </div>
            <div className="bg-surface-container p-5 rounded-xl flex flex-col gap-3 text-sm font-mono tabular-nums">
              <div>Gravitačná sila F: <strong className="text-primary">{gravRes.forceNewtons.toExponential(3)} N</strong></div>
              <div>Gravitačné zrýchlenie g(r): <strong className="text-electric">{gravRes.surfaceAccelMS2} m/s²</strong></div>
              <div>1. kozmická (kruhová) rýchlosť: <strong className="text-on-surface">{gravRes.orbitalVelocityKmS} km/s</strong></div>
              <div>2. kozmická (úniková) rýchlosť: <strong className="text-on-surface">{gravRes.escapeVelocityKmS} km/s</strong></div>
              <p className="text-xs text-on-surface-variant font-sans mt-2">
                Nerelativistický Newtonov gravitačný zákon F = G·m₁·m₂ / r².
              </p>
            </div>
          </div>
        )}

        {activeExp === 'eclipses' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="flex flex-col gap-4">
              <label className="flex flex-col gap-1 text-xs font-mono text-on-surface-variant">
                <span>Vzdialenosť Mesiaca = {moonDistKm.toLocaleString('sk-SK')} km (perigeum ↔ apogeum)</span>
                <input type="range" min="356400" max="406700" step="500" value={moonDistKm} onChange={(e) => setMoonDistKm(Number(e.target.value))} />
              </label>
              <label className="flex flex-col gap-1 text-xs font-mono text-on-surface-variant">
                <span>Odchýlka od osi zoradenia = {eclipseOffset.toFixed(2)}°</span>
                <input type="range" min="0" max="0.9" step="0.01" value={eclipseOffset} onChange={(e) => setEclipseOffset(Number(e.target.value))} />
              </label>
              <div className="bg-surface-container p-4 rounded-xl text-xs font-mono tabular-nums flex flex-col gap-1.5">
                <div>Zdanlivý priemer Slnka: <strong className="text-primary">{eclipseRes.sunAngularArcmin}'</strong></div>
                <div>Zdanlivý priemer Mesiaca: <strong className="text-electric">{eclipseRes.moonAngularArcmin}'</strong></div>
                <div className="text-sm font-sans text-on-surface font-semibold mt-1">{eclipseRes.eclipseLabelSk}</div>
              </div>
              <p className="text-[11px] font-mono text-amber-300">Zjednodušený koplanárny geometrický model zatmenia.</p>
            </div>
            <div className="bg-[#050814] rounded-xl border border-outline-variant/25 flex items-center justify-center p-4">
              <svg viewBox="0 0 240 160" className="w-full h-52">
                <circle cx="120" cy="80" r="36" fill="#ffd165" />
                <circle
                  cx={120 + eclipseOffset * 70}
                  cy="80"
                  r={36 * eclipseRes.ratioMoonToSun}
                  fill="#050814"
                  stroke="#94a3b8"
                  strokeWidth="1"
                />
                <text x="120" y="144" fill="#d3c5ac" fontSize="9" textAnchor="middle" fontFamily="monospace">
                  Pomer kotúčov Mesiac/Slnko = {eclipseRes.ratioMoonToSun}
                </text>
              </svg>
            </div>
          </div>
        )}

        {activeExp === 'stellar-life' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="flex flex-col gap-4">
              <label className="flex flex-col gap-1 text-xs font-mono text-on-surface-variant">
                <span>Počiatočná hmotnosť hviezdy M = {starMass.toFixed(1)} M☉</span>
                <input type="range" min="0.2" max="40" step="0.2" value={starMass} onChange={(e) => setStarMass(Number(e.target.value))} />
              </label>
              <div className="bg-surface-container p-4 rounded-xl grid grid-cols-2 gap-3 text-xs font-mono tabular-nums">
                <div>Spektrálna trieda: <strong className="text-primary">{starRes.spectralClass}</strong></div>
                <div>Povrchová teplota: <strong className="text-electric">{starRes.surfaceTempK.toLocaleString('sk-SK')} K</strong></div>
                <div>Svietivosť L: <strong className="text-on-surface">{starRes.luminositySolar.toLocaleString('sk-SK')} L☉</strong></div>
                <div>Životnosť na hlavnej post.: <strong className="text-on-surface">{starRes.mainSequenceLifetimeGyr} Gyr</strong></div>
              </div>
              <p className="text-sm text-on-surface bg-surface-container p-3 rounded-xl">
                <strong className="text-primary">Záverečné štádium:</strong> {starRes.endStateSk}
              </p>
              <p className="text-[11px] font-mono text-amber-300">Zjednodušený škálovací model hlavnej postupnosti (L ∝ M^3.5, τ ∝ M^-2.5).</p>
            </div>
            <div className="bg-[#050814] rounded-xl border border-outline-variant/25 flex flex-col items-center justify-center p-4 gap-3">
              <div
                className="rounded-full transition-all duration-300"
                style={{
                  width: `${Math.min(130, 32 + starMass * 2.4)}px`,
                  height: `${Math.min(130, 32 + starMass * 2.4)}px`,
                  background:
                    starRes.surfaceTempK > 10000
                      ? 'radial-gradient(circle, #e0f2fe 0%, #38bdf8 65%, transparent 100%)'
                      : starRes.surfaceTempK > 5200
                      ? 'radial-gradient(circle, #fef9c3 0%, #ffd165 65%, transparent 100%)'
                      : 'radial-gradient(circle, #fed7aa 0%, #ef4444 65%, transparent 100%)',
                }}
              />
              <span className="text-xs font-mono text-on-surface-variant">
                {starRes.supernovaCapable ? 'Hmotnosť ≥ 8 M☉ → skončí ako supernova' : 'Pokojné odhodenie obálky → planetárna hmlovina'}
              </span>
            </div>
          </div>
        )}

        {activeExp === 'supernova' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="flex flex-col gap-4">
              <div className="flex gap-2">
                {(['II', 'Ia'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setSnType(t)}
                    className={`px-4 py-2 rounded-xl text-xs font-mono cursor-pointer border ${
                      snType === t ? 'bg-primary text-on-primary border-primary font-bold' : 'bg-surface-container border-outline-variant/25'
                    }`}
                  >
                    Supernova typu {t}
                  </button>
                ))}
              </div>
              <label className="flex flex-col gap-1 text-xs font-mono text-on-surface-variant">
                <span>Čas od maxima jasnosti t = {snDays} dní</span>
                <input type="range" min="0" max="150" step="1" value={snDays} onChange={(e) => setSnDays(Number(e.target.value))} />
              </label>
              <div className="bg-surface-container p-4 rounded-xl text-xs font-mono tabular-nums flex flex-col gap-2">
                <div>
                  Približná svietivosť v deň {snDays}:{' '}
                  <strong className="text-primary">
                    {(
                      (snType === 'Ia' ? 4.3e9 : 1.2e9) *
                      Math.exp(-snDays / (snType === 'Ia' ? 35 : 55))
                    ).toExponential(2)}{' '}
                    L☉
                  </strong>
                </div>
                <div>
                  Rázová vlna (≈ {snType === 'Ia' ? '10 000' : '6 500'} km/s) prešla:{' '}
                  <strong className="text-electric">
                    {((snDays * 86400 * (snType === 'Ia' ? 10000 : 6500)) / 1.496e8).toFixed(1)} AU
                  </strong>
                </div>
              </div>
              <p className="text-[11px] font-mono text-amber-300">
                Zjednodušený exponenciálny model rádioaktívneho poklesu (⁵⁶Ni → ⁵⁶Co → ⁵⁶Fe).
              </p>
            </div>
            <div className="bg-[#050814] p-4 rounded-xl border border-outline-variant/25 flex items-center justify-center">
              <p className="text-xs text-on-surface-variant leading-relaxed">
                {snType === 'Ia'
                  ? 'Supernova typu Ia nastáva pri prekročení Chandrasekharovej medze (~1.44 M☉) bieleho trpaslíka. Má takmer konštantnú vrcholovú jasnosť, preto slúži ako štandardná sviečka v kozmológii.'
                  : 'Supernova typu II vzniká gravitačným kolapsom jadra hmotnej hviezdy (> 8 M☉). Do vesmíru vyvrhuje ťažké prvky ako kyslík, kremík a železo.'}
              </p>
            </div>
          </div>
        )}

        {activeExp === 'black-holes' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="flex flex-col gap-4">
              <label className="flex flex-col gap-1 text-xs font-mono text-on-surface-variant">
                <span>Hmotnosť čiernej diery M = {bhMass} M☉</span>
                <input type="range" min="3" max="1000" step="1" value={bhMass} onChange={(e) => setBhMass(Number(e.target.value))} />
              </label>
              <label className="flex flex-col gap-1 text-xs font-mono text-on-surface-variant">
                <span>Vzdialenosť pozorovateľa r = {bhRadiusRatio.toFixed(2)} R_s</span>
                <input type="range" min="1.05" max="10" step="0.05" value={bhRadiusRatio} onChange={(e) => setBhRadiusRatio(Number(e.target.value))} />
              </label>
              <div className="bg-surface-container p-4 rounded-xl text-xs font-mono tabular-nums grid grid-cols-2 gap-3">
                <div>Horizont R_s: <strong className="text-primary">{bhRes.schwarzschildRadiusKm} km</strong></div>
                <div>Fotónová sféra: <strong className="text-electric">{bhRes.photonSphereKm} km</strong></div>
                <div>Plynutie času Δt'/Δt: <strong className="text-on-surface">{bhRes.timeDilationFactorAtRatio}</strong></div>
                <div>Relatívna slapová sila: <strong className="text-on-surface">{bhRes.tidalAccelRatioRelative}</strong></div>
              </div>
              <p className="text-[11px] font-mono text-amber-300">Schwarzschildov nerotujúci model (bez spinu Kerr a náboja).</p>
            </div>
            <div className="bg-[#050814] p-4 rounded-xl border border-outline-variant/25 flex items-center justify-center">
              <svg viewBox="0 0 260 160" className="w-full h-48">
                <circle cx="130" cy="80" r="46" fill="none" stroke="#ffcf96" strokeWidth="3" strokeOpacity="0.6" />
                <circle cx="130" cy="80" r="32" fill="none" stroke="#38bdf8" strokeWidth="1" strokeDasharray="3 3" />
                <circle cx="130" cy="80" r="22" fill="#000" stroke="#ffd165" strokeWidth="1.5" />
                <circle cx={130 + bhRadiusRatio * 10} cy="80" r="4" fill="#38bdf8" />
                <text x="130" y="148" fill="#d3c5ac" fontSize="9" textAnchor="middle" fontFamily="monospace">
                  1 hodina na Zemi = {(bhRes.timeDilationFactorAtRatio * 60).toFixed(1)} min v r={bhRadiusRatio.toFixed(2)} R_s
                </text>
              </svg>
            </div>
          </div>
        )}

        {activeExp === 'galaxy-collision' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="flex flex-col gap-4">
              <label className="flex flex-col gap-1 text-xs font-mono text-on-surface-variant">
                <span>Fáza interakcie = {galStage}% (priblíženie → splynutie)</span>
                <input type="range" min="0" max="100" step="1" value={galStage} onChange={(e) => setGalStage(Number(e.target.value))} />
              </label>
              <label className="flex flex-col gap-1 text-xs font-mono text-on-surface-variant">
                <span>Pomer hmotností galaxií = {galMassRatio.toFixed(1)} : 1</span>
                <input type="range" min="0.3" max="3" step="0.1" value={galMassRatio} onChange={(e) => setGalMassRatio(Number(e.target.value))} />
              </label>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Pri zrážke dvoch špirálových galaxií (podobne ako Mliečna cesta a Andromeda o ~4.5 mld. rokov) sa jednotlivé hviezdy takmer nezrazia, pretože vzdialenosti medzi nimi sú obrovské. Slapové sily však vytiahnu dlhé chvosty plynu a spustia intenzívne tvorenie hviezd.
              </p>
              <p className="text-[11px] font-mono text-amber-300">Zjednodušená parametrická vizualizácia slapovej interakcie.</p>
            </div>
            <div className="bg-[#050814] rounded-xl border border-outline-variant/25 flex items-center justify-center p-4">
              <svg viewBox="0 0 280 160" className="w-full h-48">
                {(() => {
                  const sep = Math.max(0, 72 - galStage * 0.72);
                  const warp = galStage > 35 ? (galStage - 35) * 0.45 : 0;
                  return (
                    <>
                      <ellipse cx={140 - sep} cy={80 - warp * 0.2} rx={28 + warp * 0.3} ry={18} fill="#38bdf8" fillOpacity="0.28" stroke="#38bdf8" />
                      <ellipse cx={140 + sep} cy={80 + warp * 0.2} rx={(24 + warp * 0.25) / Math.sqrt(galMassRatio)} ry={15} fill="#ffd165" fillOpacity="0.28" stroke="#ffd165" />
                      <circle cx={140 - sep} cy={80 - warp * 0.2} r="4" fill="#fff" />
                      <circle cx={140 + sep} cy={80 + warp * 0.2} r="3.5" fill="#ffd165" />
                    </>
                  );
                })()}
              </svg>
            </div>
          </div>
        )}

        {activeExp === 'expansion' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="flex flex-col gap-4">
              <label className="flex flex-col gap-1 text-xs font-mono text-on-surface-variant">
                <span>Hubblova konštanta H₀ = {cosmoH0} km·s⁻¹·Mpc⁻¹</span>
                <input type="range" min="55" max="85" step="1" value={cosmoH0} onChange={(e) => setCosmoH0(Number(e.target.value))} />
              </label>
              <label className="flex flex-col gap-1 text-xs font-mono text-on-surface-variant">
                <span>Vzdialenosť galaxie d = {cosmoDistMpc} Mpc</span>
                <input type="range" min="10" max="1200" step="10" value={cosmoDistMpc} onChange={(e) => setCosmoDistMpc(Number(e.target.value))} />
              </label>
              <div className="bg-surface-container p-4 rounded-xl text-xs font-mono tabular-nums grid grid-cols-2 gap-3">
                <div>Rýchlosť vzďaľovania v: <strong className="text-primary">{cosmoRes.recessionVelocityKmS.toLocaleString('sk-SK')} km/s</strong></div>
                <div>Červený posun z: <strong className="text-electric">{cosmoRes.approxRedshiftZ}</strong></div>
                <div>Hubblov čas (1/H₀): <strong className="text-on-surface">{cosmoRes.hubbleTimeGyr} Gyr</strong></div>
              </div>
              <p className="text-[11px] font-mono text-amber-300">Lineárne priblíženie v = H₀·d platné pre menšie červené posuny (z ≪ 1).</p>
            </div>
            <div className="bg-[#050814] rounded-xl border border-outline-variant/25 p-4 flex items-center justify-center text-xs text-on-surface-variant leading-relaxed">
              Kozmologický červený posun nevzniká pohybom galaxií prázdnym priestorom, ale rozpínaním samotnej metriky priestoru medzi emisiou a pozorovaním svetla (1 + z = a₀ / a_emit).
            </div>
          </div>
        )}

        {activeExp === 'disk-formation' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="flex flex-col gap-4">
              <label className="flex flex-col gap-1 text-xs font-mono text-on-surface-variant">
                <span>Svietivosť mladej protohviezdy = {diskStarLum.toFixed(1)} L☉</span>
                <input type="range" min="0.2" max="5" step="0.1" value={diskStarLum} onChange={(e) => setDiskStarLum(Number(e.target.value))} />
              </label>
              <div className="bg-surface-container p-4 rounded-xl text-xs font-mono tabular-nums flex flex-col gap-2">
                <div>Mrazová línia (kondenzácia vody ~170 K): <strong className="text-electric">{(2.7 * Math.sqrt(diskStarLum)).toFixed(2)} AU</strong></div>
                <div>Teplota disku v 1 AU: <strong className="text-primary">{Math.round(280 * Math.pow(diskStarLum, 0.25))} K</strong></div>
              </div>
              <p className="text-[11px] font-mono text-amber-300">Zjednodušený radiačný profil T(r) ≈ 280 · L^0.25 · r^-0.5 K.</p>
            </div>
            <div className="bg-[#050814] rounded-xl border border-outline-variant/25 p-4 text-xs text-on-surface-variant leading-relaxed">
              Vnútri mrazovej línie kondenzujú hlavne kovy a kremičitany → vznikajú kamenné planéty. Za mrazovou líniou zamŕza vodný ľad, metán a amoniak, čím sa rapídne zvyšuje množstvo tuhého materiálu pre jadrá plynných a ľadových obrov.
            </div>
          </div>
        )}

        {activeExp === 'exoplanets' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="flex flex-col gap-4">
              <label className="flex flex-col gap-1 text-xs font-mono text-on-surface-variant">
                <span>Polomer exoplanéty = {exoRp.toFixed(1)} R_Zeme</span>
                <input type="range" min="0.5" max="15" step="0.5" value={exoRp} onChange={(e) => setExoRp(Number(e.target.value))} />
              </label>
              <label className="flex flex-col gap-1 text-xs font-mono text-on-surface-variant">
                <span>Polomer hviezdy = {exoRStar.toFixed(2)} R☉</span>
                <input type="range" min="0.15" max="2.5" step="0.05" value={exoRStar} onChange={(e) => setExoRStar(Number(e.target.value))} />
              </label>
              <label className="flex flex-col gap-1 text-xs font-mono text-on-surface-variant">
                <span>Vzdialenosť od hviezdy = {exoAu.toFixed(2)} AU</span>
                <input type="range" min="0.03" max="3" step="0.01" value={exoAu} onChange={(e) => setExoAu(Number(e.target.value))} />
              </label>
              <div className="bg-surface-container p-4 rounded-xl text-xs font-mono tabular-nums grid grid-cols-2 gap-3">
                <div>Hĺbka tranzitu ΔF/F: <strong className="text-primary">{exoRes.transitDepthPct} % ({exoRes.transitDepthPpm} ppm)</strong></div>
                <div>Rovnovážna teplota: <strong className="text-electric">{exoRes.equilibriumTempK} K</strong></div>
                <div>Obývateľná zóna: <strong className={exoRes.inHabitableZone ? 'text-emerald-400' : 'text-on-surface-variant'}>{exoRes.inHabitableZone ? 'Áno (konzervatívna HZ)' : 'Mimo HZ'}</strong></div>
              </div>
            </div>
            <div className="bg-[#050814] rounded-xl border border-outline-variant/25 p-4 flex items-center justify-center">
              <svg viewBox="0 0 280 160" className="w-full h-48">
                {(() => {
                  const dipY = 44 + Math.min(82, exoRes.transitDepthPct * 28);
                  return (
                    <>
                      <line x1="25" y1="140" x2="260" y2="140" stroke="#4f4633" />
                      <polyline
                        points={`30,44 95,44 108,${dipY} 172,${dipY} 185,44 250,44`}
                        fill="none"
                        stroke="#38bdf8"
                        strokeWidth="2.5"
                      />
                      <text x="140" y="25" fill="#ffd165" fontSize="9" textAnchor="middle" fontFamily="monospace">
                        Tranzitná krivka · Pokles {exoRes.transitDepthPct}%
                      </text>
                    </>
                  );
                })()}
              </svg>
            </div>
          </div>
        )}

        {activeExp === 'spectrum' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="flex flex-col gap-4">
              <label className="flex flex-col gap-1 text-xs font-mono text-on-surface-variant">
                <span>Teplota hviezdy T = {specTempK.toLocaleString('sk-SK')} K</span>
                <input type="range" min="2500" max="18000" step="100" value={specTempK} onChange={(e) => setSpecTempK(Number(e.target.value))} />
              </label>
              <div className="bg-surface-container p-4 rounded-xl text-xs font-mono tabular-nums flex flex-col gap-2">
                <div>Wienovo maximum λ_max: <strong className="text-primary">{specRes.wienPeakNm} nm</strong></div>
                <div>Spektrálny dojem: <strong className="text-electric">{specRes.colorClassSk}</strong></div>
              </div>
            </div>
            <div className="bg-[#050814] rounded-xl border border-outline-variant/25 p-4 flex items-center justify-center">
              <svg viewBox="0 0 320 150" className="w-full h-44">
                {specRes.curve.map((pt, i) => {
                  const x = 20 + i * 15;
                  const h = (pt.normalizedIntensity / 100) * 95;
                  const hue = Math.max(0, Math.min(260, 260 - ((pt.wavelengthNm - 380) / 360) * 260));
                  return (
                    <rect
                      key={pt.wavelengthNm}
                      x={x}
                      y={120 - h}
                      width="11"
                      height={h}
                      fill={`hsl(${hue}, 85%, 58%)`}
                      rx="2"
                    />
                  );
                })}
                <text x="160" y="140" fill="#d3c5ac" fontSize="9" textAnchor="middle" fontFamily="monospace">
                  Viditeľné spektrum 380 nm – 740 nm (Planckov zákon)
                </text>
              </svg>
            </div>
          </div>
        )}

        {activeExp === 'calculators' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-surface-container p-5 rounded-xl flex flex-col gap-3">
              <h4 className="font-title-md text-sm text-primary font-semibold">Kalkulačka optiky teleskopu</h4>
              <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                <label className="flex flex-col gap-1">
                  Priemer D [mm]
                  <input type="number" value={scopeAperture} onChange={(e) => setScopeAperture(Number(e.target.value) || 130)} className="bg-surface-container-lowest border border-outline-variant/30 rounded-lg px-2 py-1.5" />
                </label>
                <label className="flex flex-col gap-1">
                  Ohnisko f [mm]
                  <input type="number" value={scopeFocal} onChange={(e) => setScopeFocal(Number(e.target.value) || 650)} className="bg-surface-container-lowest border border-outline-variant/30 rounded-lg px-2 py-1.5" />
                </label>
                <label className="flex flex-col gap-1">
                  Okulár [mm]
                  <input type="number" value={scopeEyepiece} onChange={(e) => setScopeEyepiece(Number(e.target.value) || 10)} className="bg-surface-container-lowest border border-outline-variant/30 rounded-lg px-2 py-1.5" />
                </label>
                <label className="flex flex-col gap-1">
                  Barlow faktor
                  <input type="number" step="0.5" value={scopeBarlow} onChange={(e) => setScopeBarlow(Number(e.target.value) || 1)} className="bg-surface-container-lowest border border-outline-variant/30 rounded-lg px-2 py-1.5" />
                </label>
              </div>
              <div className="text-xs font-mono tabular-nums flex flex-col gap-1 pt-2 border-t border-outline-variant/20">
                <div>Zväčšenie: <strong className="text-primary">{optRes.magnification}×</strong> (max užitočné: {optRes.maxUsefulMagnification}×)</div>
                <div>Svetelnosť: <strong>f/{optRes.focalRatio}</strong> · Výstupná pupila: <strong>{optRes.exitPupilMm} mm</strong></div>
                <div>Dawesov limit: <strong className="text-electric">{optRes.dawesLimitArcsec}"</strong> · Zber svetla vs oko: <strong>{optRes.lightGatheringVsEye}×</strong></div>
                {optRes.isExceedingUsefulLimit && (
                  <p className="text-rose-300 mt-1">Upozornenie: Zväčšenie prekračuje 2× priemer objektívu — obraz bude tmavý a neostrý.</p>
                )}
              </div>
            </div>

            <div className="bg-surface-container p-5 rounded-xl flex flex-col gap-3">
              <h4 className="font-title-md text-sm text-electric font-semibold">Výpočet skutočnej veľkosti z uhlového rozmeru</h4>
              <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                <label className="flex flex-col gap-1">
                  Uhlový priemer θ ["]
                  <input type="number" value={angArcsec} onChange={(e) => setAngArcsec(Number(e.target.value) || 1)} className="bg-surface-container-lowest border border-outline-variant/30 rounded-lg px-2 py-1.5" />
                </label>
                <label className="flex flex-col gap-1">
                  Vzdialenosť D [km]
                  <input type="number" value={angDistKm} onChange={(e) => setAngDistKm(Number(e.target.value) || 1)} className="bg-surface-container-lowest border border-outline-variant/30 rounded-lg px-2 py-1.5" />
                </label>
              </div>
              <div className="text-xs font-mono tabular-nums pt-2 border-t border-outline-variant/20">
                Vzorec: d = θ(rad) · D<br />
                Skutočný priemer telesa: <strong className="text-primary text-base">{computeAngularSizeKm(angArcsec, angDistKm).toLocaleString('sk-SK')} km</strong>
              </div>
            </div>
          </div>
        )}
      </div>
        </>
      )}
    </div>
  );
}

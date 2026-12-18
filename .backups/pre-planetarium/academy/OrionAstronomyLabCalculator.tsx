import React, { useMemo, useState } from 'react';
import {
  BRESSER_130_CONFIG,
  calculateAstrophotographyRule500,
  calculateCosmicDistances,
  calculateLightGraspingPower,
  calculateLimitingMagnitude,
  calculateMagnification,
  calculateResolvingPower,
  calculateTrueFieldOfView,
  getNightSkyOrientationGuides,
} from '../../utils/orionAstronomyLab';

export function OrionAstronomyLabCalculator() {
  const [apertureMm, setApertureMm] = useState<number>(BRESSER_130_CONFIG.apertureMm);
  const [focalLengthMm, setFocalLengthMm] = useState<number>(BRESSER_130_CONFIG.focalLengthMm);
  const [eyepieceMm, setEyepieceMm] = useState<number>(10);
  const [barlow, setBarlow] = useState<number>(1.0);
  const [afovDeg, setAfovDeg] = useState<number>(50);
  const [bortleClass, setBortleClass] = useState<number>(BRESSER_130_CONFIG.defaultBortle);

  const [distValue, setDistValue] = useState<number>(1);
  const [distUnit, setDistUnit] = useState<'km' | 'au' | 'ly' | 'pc'>('ly');

  const [lensFocalMm, setLensFocalMm] = useState<number>(50);
  const [cropFactor, setCropFactor] = useState<number>(1.5);

  const magRes = useMemo(
    () => calculateMagnification(eyepieceMm, barlow, focalLengthMm, apertureMm),
    [eyepieceMm, barlow, focalLengthMm, apertureMm]
  );
  const tfovRes = useMemo(
    () => calculateTrueFieldOfView(afovDeg, magRes.magnification),
    [afovDeg, magRes.magnification]
  );
  const resolveRes = useMemo(() => calculateResolvingPower(apertureMm), [apertureMm]);
  const lightRes = useMemo(() => calculateLightGraspingPower(apertureMm, 7.0), [apertureMm]);
  const limMagRes = useMemo(
    () => calculateLimitingMagnitude(apertureMm, bortleClass),
    [apertureMm, bortleClass]
  );
  const distRes = useMemo(() => calculateCosmicDistances(distValue, distUnit), [distValue, distUnit]);
  const astroRes = useMemo(
    () => calculateAstrophotographyRule500(lensFocalMm, cropFactor),
    [lensFocalMm, cropFactor]
  );
  const guides = useMemo(() => getNightSkyOrientationGuides(), []);

  return (
    <div className="flex flex-col gap-6">
      {/* Header & Bresser 130/650 presets */}
      <div className="bg-surface-container-low p-5 rounded-2xl border border-electric/30 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-mono text-electric uppercase tracking-wider">
              Kalibrované pre Arnutovce · {BRESSER_130_CONFIG.nameSk}
            </span>
            <h3 className="font-headline-sm text-xl text-starlight-white font-semibold mt-0.5">
              ORION ASTRONOMY LAB – Optické a astrofyzikálne kalkulačky
            </h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {BRESSER_130_CONFIG.eyepiecesMm.map((ep) => (
              <button
                key={ep}
                type="button"
                onClick={() => {
                  setApertureMm(130);
                  setFocalLengthMm(650);
                  setEyepieceMm(ep);
                  setBarlow(1.0);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono border cursor-pointer ${
                  eyepieceMm === ep && barlow === 1.0 && apertureMm === 130
                    ? 'bg-primary text-on-primary border-primary font-semibold'
                    : 'bg-surface-container border-outline-variant/25 text-on-surface hover:border-primary/50'
                }`}
              >
                {ep} mm okulár
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setApertureMm(130);
                setFocalLengthMm(650);
                setEyepieceMm(10);
                setBarlow(3.0);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono border cursor-pointer ${
                barlow === 3.0 && eyepieceMm === 10
                  ? 'bg-electric text-on-primary border-electric font-semibold'
                  : 'bg-surface-container border-outline-variant/25 text-electric hover:border-electric/50'
              }`}
            >
              10 mm + 3× Barlow
            </button>
          </div>
        </div>

        {/* Inputs Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs font-mono">
          <label className="flex flex-col gap-1">
            Priemer D [mm]
            <input
              type="number"
              min={20}
              max={1000}
              value={apertureMm}
              onChange={(e) => setApertureMm(Number(e.target.value) || 130)}
              className="bg-[#050814] border border-outline-variant/30 rounded-lg px-2.5 py-1.5 text-on-surface"
            />
          </label>
          <label className="flex flex-col gap-1">
            Ohnisko F [mm]
            <input
              type="number"
              min={50}
              max={5000}
              value={focalLengthMm}
              onChange={(e) => setFocalLengthMm(Number(e.target.value) || 650)}
              className="bg-[#050814] border border-outline-variant/30 rounded-lg px-2.5 py-1.5 text-on-surface"
            />
          </label>
          <label className="flex flex-col gap-1">
            Okulár f [mm]
            <input
              type="number"
              min={1}
              max={60}
              value={eyepieceMm}
              onChange={(e) => setEyepieceMm(Number(e.target.value) || 10)}
              className="bg-[#050814] border border-outline-variant/30 rounded-lg px-2.5 py-1.5 text-on-surface"
            />
          </label>
          <label className="flex flex-col gap-1">
            Barlow faktor
            <input
              type="number"
              min={0.5}
              max={5}
              step={0.5}
              value={barlow}
              onChange={(e) => setBarlow(Number(e.target.value) || 1)}
              className="bg-[#050814] border border-outline-variant/30 rounded-lg px-2.5 py-1.5 text-on-surface"
            />
          </label>
          <label className="flex flex-col gap-1">
            Zdanlivé pole [°]
            <input
              type="number"
              min={30}
              max={100}
              value={afovDeg}
              onChange={(e) => setAfovDeg(Number(e.target.value) || 50)}
              className="bg-[#050814] border border-outline-variant/30 rounded-lg px-2.5 py-1.5 text-on-surface"
            />
          </label>
          <label className="flex flex-col gap-1">
            Trieda Bortle (1–9)
            <input
              type="number"
              min={1}
              max={9}
              value={bortleClass}
              onChange={(e) => setBortleClass(Number(e.target.value) || 4)}
              className="bg-[#050814] border border-outline-variant/30 rounded-lg px-2.5 py-1.5 text-on-surface"
            />
          </label>
        </div>

        {/* Optical Results Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          <div className="bg-surface-container p-4 rounded-xl border border-outline-variant/20 flex flex-col gap-1">
            <span className="text-[11px] font-mono text-primary">1. Zväčšenie & Pupila</span>
            <div className="text-lg font-bold text-starlight-white tabular-nums">
              {magRes.magnification}× <span className="text-xs font-mono text-on-surface-variant">({magRes.exitPupilMm} mm)</span>
            </div>
            <p className={`text-[11px] leading-snug ${magRes.isOverUsefulLimit ? 'text-rose-300' : 'text-on-surface-variant'}`}>
              {magRes.notesSk}
            </p>
          </div>

          <div className="bg-surface-container p-4 rounded-xl border border-outline-variant/20 flex flex-col gap-1">
            <span className="text-[11px] font-mono text-electric">2. Skutočné zorné pole</span>
            <div className="text-lg font-bold text-starlight-white tabular-nums">
              {tfovRes.tfovDeg}° <span className="text-xs font-mono text-on-surface-variant">({tfovRes.tfovArcmin}')</span>
            </div>
            <p className="text-[11px] text-on-surface-variant leading-snug">{tfovRes.summarySk}</p>
          </div>

          <div className="bg-surface-container p-4 rounded-xl border border-outline-variant/20 flex flex-col gap-1">
            <span className="text-[11px] font-mono text-primary">3. Rozlíšenie & Svetlo</span>
            <div className="text-lg font-bold text-starlight-white tabular-nums">
              {resolveRes.rayleighArcsec}" / {lightRes.ratioAgainstEye}× oka
            </div>
            <p className="text-[11px] text-on-surface-variant leading-snug">
              Dawes: {resolveRes.dawesArcsec}" · Zisk: +{lightRes.magnitudeGain} mag
            </p>
          </div>

          <div className="bg-surface-container p-4 rounded-xl border border-outline-variant/20 flex flex-col gap-1">
            <span className="text-[11px] font-mono text-electric">4. Medzná magnitúda (Bortle {limMagRes.bortleClass})</span>
            <div className="text-lg font-bold text-starlight-white tabular-nums">
              {limMagRes.telescopeLimitingMag} mag <span className="text-xs font-mono text-on-surface-variant">(oko {limMagRes.nakedEyeLimitingMag})</span>
            </div>
            <p className="text-[11px] text-on-surface-variant leading-snug">{limMagRes.skyDescriptionSk}</p>
          </div>
        </div>
      </div>

      {/* Distances & Rule 500 Calculators */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-surface-container-low p-5 rounded-2xl border border-outline-variant/25 flex flex-col gap-3">
          <h4 className="font-title-md text-base text-primary font-semibold">
            5. Prevodník kozmických vzdialeností
          </h4>
          <div className="flex gap-2 text-xs font-mono">
            <input
              type="number"
              min={0}
              step="any"
              value={distValue}
              onChange={(e) => setDistValue(Number(e.target.value) || 0)}
              className="flex-1 bg-[#050814] border border-outline-variant/30 rounded-lg px-3 py-2 text-on-surface"
            />
            <select
              value={distUnit}
              onChange={(e) => setDistUnit(e.target.value as 'km' | 'au' | 'ly' | 'pc')}
              className="bg-[#050814] border border-outline-variant/30 rounded-lg px-3 py-2 text-on-surface"
            >
              <option value="km">km</option>
              <option value="au">AU</option>
              <option value="ly">ly (svetelný rok)</option>
              <option value="pc">pc (parsek)</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs font-mono tabular-nums bg-surface-container p-3.5 rounded-xl">
            <div>km: <strong>{distRes.km.toLocaleString('sk-SK')}</strong></div>
            <div>AU: <strong>{distRes.au.toLocaleString('sk-SK')}</strong></div>
            <div>ly: <strong className="text-primary">{distRes.ly}</strong></div>
            <div>pc: <strong className="text-electric">{distRes.pc}</strong></div>
            <div className="col-span-2 pt-1 border-t border-outline-variant/15">
              Doba letu svetla: <strong className="text-starlight-white">{distRes.lightTimeFormattedSk}</strong>
            </div>
          </div>
        </div>

        <div className="bg-surface-container-low p-5 rounded-2xl border border-outline-variant/25 flex flex-col gap-3">
          <h4 className="font-title-md text-base text-electric font-semibold">
            6. Astrofotografia – Pravidlo 500 / 400
          </h4>
          <div className="grid grid-cols-2 gap-3 text-xs font-mono">
            <label className="flex flex-col gap-1">
              Ohnisko objektívu [mm]
              <input
                type="number"
                min={8}
                max={2000}
                value={lensFocalMm}
                onChange={(e) => setLensFocalMm(Number(e.target.value) || 50)}
                className="bg-[#050814] border border-outline-variant/30 rounded-lg px-3 py-2 text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1">
              Crop faktor snímača
              <select
                value={cropFactor}
                onChange={(e) => setCropFactor(Number(e.target.value))}
                className="bg-[#050814] border border-outline-variant/30 rounded-lg px-3 py-2 text-on-surface"
              >
                <option value={1.0}>1.0× (Full Frame)</option>
                <option value={1.5}>1.5× (APS-C Nikon/Sony)</option>
                <option value={1.6}>1.6× (APS-C Canon)</option>
                <option value={2.0}>2.0× (Micro 4/3)</option>
              </select>
            </label>
          </div>
          <div className="bg-surface-container p-3.5 rounded-xl text-xs font-mono tabular-nums flex flex-col gap-1">
            <div>Max. čas (Pravidlo 500): <strong className="text-primary text-sm">{astroRes.maxExposureSeconds} s</strong></div>
            <div>Ostrý čas (Pravidlo 400): <strong className="text-electric">{astroRes.rule400Seconds} s</strong></div>
            <p className="font-sans text-on-surface-variant pt-1">{astroRes.recommendationSk}</p>
          </div>
        </div>
      </div>

      {/* Night Sky Orientation Guides */}
      <div className="bg-surface-container-low p-5 rounded-2xl border border-outline-variant/25 flex flex-col gap-4">
        <h4 className="font-headline-sm text-lg text-starlight-white font-semibold">
          7. Orientačný sprievodca po nočnej oblohe (Arnutovce)
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {guides.map((g) => (
            <div key={g.targetId} className="bg-surface-container p-4 rounded-xl border border-outline-variant/20 flex flex-col gap-2">
              <span className="text-[10px] font-mono text-electric uppercase">{g.seasonSk}</span>
              <h5 className="font-title-md text-sm text-primary font-semibold">{g.titleSk}</h5>
              <div className="text-[11px] font-mono text-on-surface-variant">{g.guideStars.join(' · ')}</div>
              <ol className="list-decimal list-inside text-xs text-on-surface-variant space-y-1">
                {g.stepsSk.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ol>
              <p className="text-[11px] text-emerald-300/90 pt-1 border-t border-outline-variant/15">{g.arnutovceTipSk}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

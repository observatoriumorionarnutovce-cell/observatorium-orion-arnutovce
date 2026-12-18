import React from 'react';
import { UpcomingPlanetariumEvent } from '../../utils/planetariumCatalogs';
import { WebGLDiagnosticInfo } from '../../utils/planetariumEngine';
import { PRIMARY_SOLAR_SYSTEM_SURVEY_KEYS } from '../../utils/planetariumTextures';
import {
  ARNUTOVCE_OBSERVER_PRESET,
  OBSERVER_LOCATION_PRESETS,
  ObserverLocationPreset,
  PlanetariumAssetUrls,
  PlanetariumLayerState,
  STELLARIUM_ATTRIBUTION,
  STELLARIUM_PROJECTIONS,
} from '../../utils/stellariumPlanetarium';

export type OpenControlPanel = 'none' | 'location' | 'time' | 'layers' | 'diagnostics';

interface PlanetariumControlsProps {
  openPanel: OpenControlPanel;
  onClose: () => void;
  activePresetId: string;
  customLat: string;
  customLng: string;
  customElev: string;
  locationError: string | null;
  onChangeCustomLat: (v: string) => void;
  onChangeCustomLng: (v: string) => void;
  onChangeCustomElev: (v: string) => void;
  onSelectPreset: (preset: ObserverLocationPreset) => void;
  onSubmitCustomLocation: (e: React.FormEvent) => void;
  skyDate: Date;
  timeSpeed: number;
  onSetSkyDate: (d: Date) => void;
  onShiftTimeMinutes: (mins: number) => void;
  onSetTimeSpeed: (speed: number) => void;
  upcomingEvents: UpcomingPlanetariumEvent[];
  onJumpToEvent: (ev: UpcomingPlanetariumEvent) => void;
  layers: PlanetariumLayerState;
  onToggleLayer: (key: keyof PlanetariumLayerState) => void;
  bortleIndex: number;
  onChangeBortle: (val: number) => void;
  projectionId: 1 | 2 | 3 | 4 | 5;
  onChangeProjection: (id: 1 | 2 | 3 | 4 | 5) => void;
  flipHorizontal: boolean;
  flipVertical: boolean;
  onToggleFlipHorizontal: () => void;
  onToggleFlipVertical: () => void;
  naturalMoonScale: boolean;
  onToggleNaturalMoonScale: () => void;
  meteorZhr: number;
  onChangeMeteorZhr: (zhr: number) => void;
  webglInfo: WebGLDiagnosticInfo;
  fps: number;
  adaptiveQualityNote: string;
  activeDsoPhotoCount: number;
  assets: PlanetariumAssetUrls;
}

function formatLocalDateTimeInput(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

export function PlanetariumControls({
  openPanel,
  onClose,
  activePresetId,
  customLat,
  customLng,
  customElev,
  locationError,
  onChangeCustomLat,
  onChangeCustomLng,
  onChangeCustomElev,
  onSelectPreset,
  onSubmitCustomLocation,
  skyDate,
  timeSpeed,
  onSetSkyDate,
  onShiftTimeMinutes,
  onSetTimeSpeed,
  upcomingEvents,
  onJumpToEvent,
  layers,
  onToggleLayer,
  bortleIndex,
  onChangeBortle,
  projectionId,
  onChangeProjection,
  flipHorizontal,
  flipVertical,
  onToggleFlipHorizontal,
  onToggleFlipVertical,
  naturalMoonScale,
  onToggleNaturalMoonScale,
  meteorZhr,
  onChangeMeteorZhr,
  webglInfo,
  fps,
  adaptiveQualityNote,
  activeDsoPhotoCount,
  assets,
}: PlanetariumControlsProps) {
  if (openPanel === 'none') return null;

  return (
    <div className="relative z-20 mx-3 sm:mx-4 mb-2 rounded-2xl bg-[#0D1323]/96 border border-[#18243A] p-4 shadow-2xl max-h-[54vh] overflow-y-auto backdrop-blur-md">
      <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#18243A]">
        <h3 className="text-sm font-semibold text-[#F4F6FC]">
          {openPanel === 'location' && 'Poloha pozorovateľa'}
          {openPanel === 'time' && 'Čas, cestovanie časom a astronomické úkazy'}
          {openPanel === 'layers' && 'Vrstvy oblohy, projekcia a optika ďalekohľadu'}
          {openPanel === 'diagnostics' && 'Technická diagnostika jadra Stellarium a textúr'}
        </h3>
        <button
          type="button"
          onClick={onClose}
          className="text-xs text-[#8995AA] hover:text-[#F4F6FC] px-2.5 py-1 rounded-lg bg-[#060913] border border-[#18243A] cursor-pointer"
        >
          Zavrieť
        </button>
      </div>

      {openPanel === 'location' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <p className="text-xs text-[#8995AA]">Predvolené slovenské stanovištia</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {OBSERVER_LOCATION_PRESETS.map((preset) => {
                const active = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onSelectPreset(preset)}
                    className={`text-left px-3 py-2 rounded-xl border text-xs transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#E6AC49] text-[#060913] border-[#E6AC49] font-semibold'
                        : 'bg-[#060913] text-[#F4F6FC] border-[#18243A] hover:border-[#E6AC49]/60'
                    }`}
                  >
                    <div className="truncate">{preset.name}</div>
                    <div
                      className={`text-[10px] font-mono ${
                        active ? 'text-[#060913]/80' : 'text-[#8995AA]'
                      }`}
                    >
                      {preset.lat.toFixed(2)}° N · {preset.lng.toFixed(2)}° E · {preset.elevation} m
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={onSubmitCustomLocation} className="space-y-3">
            <p className="text-xs text-[#8995AA]">Vlastné zemepisné súradnice</p>
            <div className="grid grid-cols-3 gap-2">
              <label className="text-xs text-[#8995AA] space-y-1">
                <span>Šírka (° N)</span>
                <input
                  type="number"
                  step="0.0001"
                  min="-90"
                  max="90"
                  value={customLat}
                  onChange={(e) => onChangeCustomLat(e.target.value)}
                  className="w-full rounded-lg bg-[#060913] border border-[#18243A] px-2.5 py-1.5 text-xs font-mono text-[#F4F6FC]"
                />
              </label>
              <label className="text-xs text-[#8995AA] space-y-1">
                <span>Dĺžka (° E)</span>
                <input
                  type="number"
                  step="0.0001"
                  min="-180"
                  max="180"
                  value={customLng}
                  onChange={(e) => onChangeCustomLng(e.target.value)}
                  className="w-full rounded-lg bg-[#060913] border border-[#18243A] px-2.5 py-1.5 text-xs font-mono text-[#F4F6FC]"
                />
              </label>
              <label className="text-xs text-[#8995AA] space-y-1">
                <span>Výška (m)</span>
                <input
                  type="number"
                  step="1"
                  min="-500"
                  max="9000"
                  value={customElev}
                  onChange={(e) => onChangeCustomElev(e.target.value)}
                  className="w-full rounded-lg bg-[#060913] border border-[#18243A] px-2.5 py-1.5 text-xs font-mono text-[#F4F6FC]"
                />
              </label>
            </div>
            {locationError && <p className="text-xs text-[#E65B55]">{locationError}</p>}
            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg bg-[#E6AC49] text-[#060913] text-xs font-semibold cursor-pointer hover:bg-[#f0ba5a]"
              >
                Použiť súradnice
              </button>
              <button
                type="button"
                onClick={() => onSelectPreset(ARNUTOVCE_OBSERVER_PRESET)}
                className="px-3 py-1.5 rounded-lg bg-[#060913] border border-[#18243A] text-xs text-[#F4F6FC] hover:border-[#E6AC49] cursor-pointer"
              >
                Predvolené Arnutovce
              </button>
            </div>
          </form>
        </div>
      )}

      {openPanel === 'time' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-wrap items-end gap-2">
              <label className="text-xs text-[#8995AA] space-y-1">
                <span>Dátum a miestny čas</span>
                <input
                  type="datetime-local"
                  value={formatLocalDateTimeInput(skyDate)}
                  onChange={(e) => {
                    if (e.target.value) onSetSkyDate(new Date(e.target.value));
                  }}
                  className="block rounded-lg bg-[#060913] border border-[#18243A] px-3 py-1.5 text-xs font-mono text-[#F4F6FC]"
                />
              </label>
              <button
                type="button"
                onClick={() => onSetSkyDate(new Date())}
                className="px-3 py-1.5 rounded-lg bg-[#E6AC49] text-[#060913] text-xs font-semibold cursor-pointer hover:bg-[#f0ba5a]"
              >
                Teraz
              </button>
              <button
                type="button"
                onClick={() => {
                  const tonight = new Date(skyDate);
                  tonight.setHours(21, 30, 0, 0);
                  onSetSkyDate(tonight);
                }}
                className="px-2.5 py-1.5 rounded-lg bg-[#060913] border border-[#18243A] text-xs text-[#F4F6FC] hover:border-[#E6AC49] cursor-pointer"
              >
                Večer 21:30
              </button>
              <button
                type="button"
                onClick={() => onShiftTimeMinutes(-1440)}
                className="px-2.5 py-1.5 rounded-lg bg-[#060913] border border-[#18243A] text-xs text-[#F4F6FC] hover:border-[#E6AC49] cursor-pointer"
              >
                −1 deň
              </button>
              <button
                type="button"
                onClick={() => onShiftTimeMinutes(-60)}
                className="px-2.5 py-1.5 rounded-lg bg-[#060913] border border-[#18243A] text-xs text-[#F4F6FC] hover:border-[#E6AC49] cursor-pointer"
              >
                −1 hod
              </button>
              <button
                type="button"
                onClick={() => onShiftTimeMinutes(60)}
                className="px-2.5 py-1.5 rounded-lg bg-[#060913] border border-[#18243A] text-xs text-[#F4F6FC] hover:border-[#E6AC49] cursor-pointer"
              >
                +1 hod
              </button>
              <button
                type="button"
                onClick={() => onShiftTimeMinutes(1440)}
                className="px-2.5 py-1.5 rounded-lg bg-[#060913] border border-[#18243A] text-xs text-[#F4F6FC] hover:border-[#E6AC49] cursor-pointer"
              >
                +1 deň
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-[#8995AA] mr-1">Rýchlosť:</span>
              {[
                { label: '−600×', speed: -600 },
                { label: '−60×', speed: -60 },
                { label: 'Pauza', speed: 0 },
                { label: '1×', speed: 1 },
                { label: '60×', speed: 60 },
                { label: '600×', speed: 600 },
                { label: '3600×', speed: 3600 },
              ].map((opt) => (
                <button
                  key={opt.speed}
                  type="button"
                  onClick={() => onSetTimeSpeed(opt.speed)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-mono border cursor-pointer ${
                    timeSpeed === opt.speed
                      ? 'bg-[#E6AC49] text-[#060913] border-[#E6AC49] font-semibold'
                      : 'bg-[#060913] text-[#F4F6FC] border-[#18243A] hover:border-[#E6AC49]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-[#18243A] space-y-2">
            <p className="text-xs font-semibold text-[#E6AC49]">
              Najbližšie astronomické úkazy (kliknutím skočíte v čase na jav)
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
              {upcomingEvents.slice(0, 6).map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => onJumpToEvent(ev)}
                  className="text-left p-2.5 rounded-xl bg-[#060913] border border-[#18243A] hover:border-[#49E6DA] transition-colors cursor-pointer space-y-1"
                >
                  <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
                    <span className="text-[#49E6DA]">{ev.categorySk}</span>
                    <span className="text-[#8995AA] truncate">{ev.dateFormatted}</span>
                  </div>
                  <div className="text-xs font-semibold text-[#F4F6FC] truncate">{ev.titleSk}</div>
                  <div className="text-[11px] text-[#8995AA] line-clamp-2">{ev.detailSk}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {openPanel === 'layers' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-2">
            {(
              [
                ['constellationLines', 'Súhvezdia (čiary a názvy)'],
                ['constellationBounds', 'Hranice súhvezdí (IAU)'],
                ['constellationArt', 'Umelecké kresby súhvezdí'],
                ['dsos', 'Katalóg DSO'],
                ['milkyway', 'Mliečna dráha'],
                ['planetOrbits', 'Obežné dráhy planét'],
                ['meteors', 'Meteorické roje'],
                ['atmosphere', 'Atmosféra'],
                ['landscape', 'Krajina a horizont'],
                ['azimuthalGrid', 'Azimutálna mriežka'],
                ['equatorialGrid', 'Rovníková mriežka'],
                ['eclipticLine', 'Ekliptika'],
                ['meridianLine', 'Poludník'],
                ['satellites', 'Umelé satelity'],
              ] as Array<[keyof PlanetariumLayerState, string]>
            ).map(([key, label]) => {
              const active = layers[key];
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onToggleLayer(key)}
                  className={`px-3 py-2 rounded-xl border text-xs font-medium text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#E6AC49]/18 border-[#E6AC49] text-[#E6AC49]'
                      : 'bg-[#060913] border-[#18243A] text-[#8995AA] hover:text-[#F4F6FC]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-[#18243A]">
            {/* Projection Selector */}
            <div className="space-y-1.5">
              <span className="text-xs text-[#8995AA] block">Projekcia nebeskej sféry</span>
              <div className="flex flex-wrap gap-1.5">
                {STELLARIUM_PROJECTIONS.map((proj) => (
                  <button
                    key={proj.id}
                    type="button"
                    title={proj.description}
                    onClick={() => onChangeProjection(proj.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] border cursor-pointer ${
                      projectionId === proj.id
                        ? 'bg-[#E6AC49] text-[#060913] border-[#E6AC49] font-semibold'
                        : 'bg-[#060913] text-[#F4F6FC] border-[#18243A] hover:border-[#E6AC49]'
                    }`}
                  >
                    {proj.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Bortle Light Pollution & Meteor ZHR */}
            <div className="space-y-2.5">
              <label className="block text-xs text-[#8995AA]">
                Svetelné znečistenie (Bortle {bortleIndex}/9)
                <input
                  type="range"
                  min={1}
                  max={9}
                  step={1}
                  value={bortleIndex}
                  onChange={(e) => onChangeBortle(Number(e.target.value))}
                  className="w-full mt-1 accent-[#E6AC49] cursor-pointer"
                />
              </label>
              <label className="block text-xs text-[#8995AA]">
                Aktivita meteorov (ZHR: {meteorZhr}/hod)
                <input
                  type="range"
                  min={0}
                  max={120}
                  step={15}
                  value={meteorZhr}
                  onChange={(e) => onChangeMeteorZhr(Number(e.target.value))}
                  className="w-full mt-1 accent-[#49E6DA] cursor-pointer"
                />
              </label>
            </div>

            {/* Eyepiece Orientation & Moon Scale */}
            <div className="space-y-1.5">
              <span className="text-xs text-[#8995AA] block">Okulár ďalekohľadu a mierka</span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  aria-pressed={flipHorizontal}
                  onClick={onToggleFlipHorizontal}
                  className={`px-2.5 py-1.5 rounded-lg text-xs border cursor-pointer ${
                    flipHorizontal
                      ? 'bg-[#49E6DA]/20 border-[#49E6DA] text-[#49E6DA]'
                      : 'bg-[#060913] border-[#18243A] text-[#8995AA]'
                  }`}
                >
                  Preklopiť horizontálne
                </button>
                <button
                  type="button"
                  aria-pressed={flipVertical}
                  onClick={onToggleFlipVertical}
                  className={`px-2.5 py-1.5 rounded-lg text-xs border cursor-pointer ${
                    flipVertical
                      ? 'bg-[#49E6DA]/20 border-[#49E6DA] text-[#49E6DA]'
                      : 'bg-[#060913] border-[#18243A] text-[#8995AA]'
                  }`}
                >
                  Preklopiť vertikálne
                </button>
                <button
                  type="button"
                  aria-pressed={naturalMoonScale}
                  onClick={onToggleNaturalMoonScale}
                  className={`px-2.5 py-1.5 rounded-lg text-xs border cursor-pointer ${
                    naturalMoonScale
                      ? 'bg-[#E6AC49]/20 border-[#E6AC49] text-[#E6AC49]'
                      : 'bg-[#060913] border-[#18243A] text-[#8995AA]'
                  }`}
                >
                  {naturalMoonScale ? 'Mierka Mesiaca: reálna (1×)' : 'Mierka Mesiaca: zväčšená'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {openPanel === 'diagnostics' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
          <div className="rounded-xl bg-[#060913] border border-[#18243A] p-3 space-y-2">
            <h4 className="font-semibold text-[#E6AC49]">Grafický výkon a vykresľovanie</h4>
            <dl className="grid grid-cols-2 gap-y-1 text-[#8995AA]">
              <dt>WebGL profil</dt>
              <dd className="text-right font-mono text-[#F4F6FC]">{webglInfo.version}</dd>
              <dt>GPU / Renderer</dt>
              <dd className="text-right font-mono text-[#F4F6FC] truncate">{webglInfo.renderer}</dd>
              <dt>Max. textúra GPU</dt>
              <dd className="text-right font-mono text-[#F4F6FC]">{webglInfo.maxTextureSize} px</dd>
              <dt>Snímky za sekundu (FPS)</dt>
              <dd className="text-right font-mono text-[#49E6DA]">{fps} fps</dd>
              <dt>Kvalita DPR</dt>
              <dd className="text-right font-mono text-[#F4F6FC]">{adaptiveQualityNote}</dd>
              <dt>DSO fotografie na oblohe (admin)</dt>
              <dd className="text-right font-mono text-[#E6AC49]">
                {activeDsoPhotoCount > 0 ? `${activeDsoPhotoCount} aktívnych` : 'Vypnuté'}
              </dd>
            </dl>
          </div>

          <div className="rounded-xl bg-[#060913] border border-[#18243A] p-3 space-y-2">
            <h4 className="font-semibold text-[#49E6DA]">
              Vlastné HiPS mapy telies Slnečnej sústavy (10/10 aktívnych)
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {PRIMARY_SOLAR_SYSTEM_SURVEY_KEYS.map((item) => (
                <span
                  key={item.key}
                  className="px-2 py-1 rounded-lg bg-[#0D1323] border border-[#18243A] text-[11px] font-mono text-[#96E649]"
                >
                  ✓ {item.labelSk}
                </span>
              ))}
            </div>
            <p className="text-[11px] text-[#8995AA] pt-1">
              {STELLARIUM_ATTRIBUTION.modificationsNote}{' '}
              <a
                href={assets.modificationsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#49E6DA] underline"
              >
                Prehľad úprav AGPL-3.0
              </a>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

import { useEffect, useState } from 'react';
import { EncyclopediaArticle } from '../../types/encyclopedia';
import { NavigateFn } from '../../types/navigation';
import { UniverseNode3D, getEncyclopediaArticleById } from '../../utils/orionUniverseData';
import { BodyTextureKind, PLANETARY_TEXTURE_CREDITS } from '../../utils/orionUniverseTextures';
import {
  MODEL_QUALITY_META,
  ScientificModelLoadProgress,
  getScientificModelSpec,
} from '../../utils/orionUniverseRealModels';
import { SmartImage } from '../SmartImage';

import {
  formatDistanceWithUnitsSk,
  formatMassDisplaySk,
  getAstronomicalReferenceRecord,
} from '../../utils/orionUniverseReferenceCatalog';

interface OrionUniverseObjectPanelProps {
  selectedNode?: UniverseNode3D;
  article?: EncyclopediaArticle;
  onNavigate: NavigateFn;
  onSelectRelatedArticle: (articleId: string) => void;
  openSpaceConnected?: boolean;
  openSpaceMatchedNode?: string;
  onFlyToInOpenSpace?: (openSpaceNodeId: string) => void;
  modelLoadProgress?: ScientificModelLoadProgress;
  onRequestLoadHeavyModel?: (modelId: string) => void;
  assignedLibraryModelInfo?: {
    recordId: string;
    name: string;
    status: string;
    triangleCount: number;
    vertexCount: number;
  };
  scaleMode?: 'visual' | 'scientific_relative';
  onOpenInModelLibrary?: (objectId?: string) => void;
}

export function formatParameterValueSk(valueSk: string, unit?: string): string {
  const cleanVal = (valueSk || '').trim();
  const cleanUnit = (unit || '').trim();
  if (!cleanUnit) return cleanVal;
  const escaped = cleanUnit.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (new RegExp(`(?:^|\\s)${escaped}$`, 'i').test(cleanVal)) {
    return cleanVal;
  }
  return `${cleanVal} ${cleanUnit}`;
}

function formatDiameter(diameterKm?: number): string {
  if (typeof diameterKm !== 'number' || !Number.isFinite(diameterKm) || diameterKm <= 0) {
    return 'Údaj nie je dostupný';
  }
  if (diameterKm >= 1e15) {
    return `${(diameterKm / 9.46073e12).toLocaleString('sk-SK', { maximumFractionDigits: 1 })} ly`;
  }
  if (diameterKm >= 1_000_000_000) {
    return `${(diameterKm / 1_000_000_000).toLocaleString('sk-SK', { maximumFractionDigits: 2 })} mld. km`;
  }
  if (diameterKm >= 1_000_000) {
    return `${(diameterKm / 1_000_000).toLocaleString('sk-SK', { maximumFractionDigits: 2 })} mil. km`;
  }
  return `${diameterKm.toLocaleString('sk-SK', { maximumFractionDigits: 1 })} km`;
}

export function OrionUniverseObjectPanel({
  selectedNode,
  article,
  onNavigate,
  onSelectRelatedArticle,
  openSpaceConnected,
  openSpaceMatchedNode,
  onFlyToInOpenSpace,
  modelLoadProgress,
  onRequestLoadHeavyModel,
  assignedLibraryModelInfo,
  scaleMode = 'visual',
  onOpenInModelLibrary,
}: OrionUniverseObjectPanelProps) {
  const [viewMediaMode, setViewMediaMode] = useState<'3d' | 'photo2d'>('3d');
  const activeId = selectedNode?.id || article?.id;
  const sciSpec = getScientificModelSpec(activeId);

  useEffect(() => {
    setViewMediaMode('3d');
  }, [activeId]);

  if (!selectedNode && !article) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center p-6 gap-3 text-[#8995AA]">
        <span className="material-symbols-outlined text-[32px] text-[#F59E0B]" aria-hidden="true">
          travel_explore
        </span>
        <div className="text-sm font-semibold text-[#F4F6FC]">Vyberte vesmírny objekt</div>
        <p className="text-xs leading-relaxed">
          Kliknite na ľubovoľné teleso v 3D priestore alebo vyhľadajte objekt podľa názvu, Messier či NGC označenia.
        </p>
      </div>
    );
  }

  const refRecord =
    selectedNode?.referenceRecord ??
    (activeId ? getAstronomicalReferenceRecord(activeId, article) : undefined);

  const title = sciSpec?.nameSk || article?.name.sk || selectedNode?.nameSk || 'Neznámy objekt';
  const designation =
    sciSpec?.designation ||
    article?.scientificDesignation ||
    selectedNode?.scientificDesignation ||
    'Údaj nie je dostupný';
  const objectType = article?.objectType.sk || selectedNode?.objectTypeSk || 'Astronomický objekt';
  const distanceLabel = formatDistanceWithUnitsSk(
    refRecord,
    sciSpec?.distanceLabelSk || article?.distanceLabel.sk || selectedNode?.distanceLabelSk
  );
  const raLabel = article?.raFormatted || selectedNode?.raFormatted || 'Údaj nie je dostupný';
  const decLabel = article?.decFormatted || selectedNode?.decFormatted || 'Údaj nie je dostupný';
  const effectiveDiameterKm = refRecord?.diameterKm ?? article?.diameterKm;
  const diameterLabel = formatDiameter(effectiveDiameterKm);
  const radiusLabel =
    typeof refRecord?.radiusKm === 'number'
      ? formatDiameter(refRecord.radiusKm)
      : typeof effectiveDiameterKm === 'number' && effectiveDiameterKm > 0
      ? formatDiameter(effectiveDiameterKm / 2)
      : 'Údaj nie je dostupný';
  const massLabel = formatMassDisplaySk(refRecord);
  const magLabel =
    typeof article?.apparentMag === 'number'
      ? `${article.apparentMag.toLocaleString('sk-SK', { maximumFractionDigits: 2 })} mag`
      : 'Údaj nie je dostupný';
  const tempLabel =
    typeof article?.surfaceTempK === 'number'
      ? `${article.surfaceTempK.toLocaleString('sk-SK')} K`
      : 'Údaj nie je dostupný';
  const planetMeta = selectedNode?.planetMeta;
  const orbitalSpeed = planetMeta?.orbitalVelocityKmS ?? refRecord?.orbitalVelocityKmS;
  const eccentricity = planetMeta?.eccentricity ?? refRecord?.eccentricity;
  const inclination = planetMeta?.inclinationDeg ?? refRecord?.inclinationDeg;
  const semiMajorAxisAu = planetMeta?.semiMajorAxisAu ?? refRecord?.semiMajorAxisAu;
  const axialTilt = planetMeta?.axialTiltDeg ?? refRecord?.axialTiltDeg;
  const hasOrbitalMetrics =
    typeof orbitalSpeed === 'number' ||
    typeof eccentricity === 'number' ||
    typeof inclination === 'number' ||
    typeof semiMajorAxisAu === 'number' ||
    typeof axialTilt === 'number';

  const isSchematic = Boolean(selectedNode?.isSchematicStructure);
  const qualityMeta = sciSpec ? MODEL_QUALITY_META[sciSpec.qualityTier] : undefined;
  const activeLoadState =
    sciSpec && modelLoadProgress?.modelId === sciSpec.id ? modelLoadProgress : undefined;
  const hasReal2dPhoto = Boolean(sciSpec?.photo2dUrl);

  const relatedArticles = (article?.relatedIds || [])
    .slice(0, 6)
    .map((id) => getEncyclopediaArticleById(id))
    .filter((a): a is EncyclopediaArticle => Boolean(a));

  return (
    <div className="h-full overflow-y-auto p-4 flex flex-col gap-4 text-left">
      {/* Header & Mandatory 3-Tier Quality Classification */}
      <div className="flex flex-col gap-2 border-b border-[#18243A] pb-3.5">
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <span className="text-[11px] font-mono uppercase tracking-[0.1em] text-[#49E6DA]">
            {objectType}
          </span>
          {qualityMeta ? (
            <span
              className={`px-2 py-0.5 rounded border text-[9px] font-mono uppercase tracking-wider shrink-0 ${qualityMeta.badgeColorClass}`}
            >
              {qualityMeta.code} · {qualityMeta.labelSk}
            </span>
          ) : (
            <span
              className={`text-[10px] font-mono uppercase tracking-wider shrink-0 ${
                isSchematic ? 'text-[#E6D49A]' : 'text-[#96E649]'
              }`}
            >
              {isSchematic
                ? 'Schématický model'
                : selectedNode?.visualizationKind === 'orbital_model'
                ? 'Orbitálny model'
                : 'Merané dáta'}
            </span>
          )}
        </div>

        <h2 className="font-headline-sm text-lg text-[#F4F6FC] leading-snug">{title}</h2>
        <div className="text-xs font-mono text-[#8995AA]">{designation}</div>

        {/* Phase 7: Explicit 3D vs 2D Archival Photograph Switch (never confuse Category C with 3D) */}
        {sciSpec && hasReal2dPhoto && (
          <div className="inline-flex w-full rounded-lg bg-[#060913] border border-[#18243A] p-0.5 mt-0.5">
            <button
              type="button"
              onClick={() => setViewMediaMode('3d')}
              className={`flex-1 py-1.5 rounded text-[11px] font-mono transition-colors cursor-pointer ${
                viewMediaMode === '3d'
                  ? 'bg-[#F59E0B] text-[#060913] font-semibold'
                  : 'text-[#8995AA] hover:text-[#F4F6FC]'
              }`}
            >
              {sciSpec.qualityTier === 'real_3d_model' ? 'A · 3D model' : 'B · 3D rekonštrukcia'}
            </button>
            <button
              type="button"
              onClick={() => setViewMediaMode('photo2d')}
              className={`flex-1 py-1.5 rounded text-[11px] font-mono transition-colors cursor-pointer ${
                viewMediaMode === 'photo2d'
                  ? 'bg-[#38BDF8] text-[#060913] font-semibold'
                  : 'text-[#8995AA] hover:text-[#F4F6FC]'
              }`}
            >
              C · 2D fotografia
            </button>
          </div>
        )}

        {/* Authentic 2D Archival Photograph Card (Category C) */}
        {sciSpec && viewMediaMode === 'photo2d' && sciSpec.photo2dUrl && (
          <div className="rounded-xl overflow-hidden bg-[#060913] border border-[#38BDF8]/40 flex flex-col">
            <SmartImage
              src={sciSpec.photo2dUrl}
              alt={`${sciSpec.nameSk} — autentická 2D astronomická fotografia`}
              fallbackTitle={sciSpec.nameSk}
              placeholderLabel="Archívna 2D fotografia nie je momentálne dostupná."
              className="w-full h-44 object-cover"
              loading="eager"
            />
            <div className="p-2.5 flex flex-col gap-1 text-[10px]">
              <div className="font-mono uppercase tracking-wider text-[#7DD3FC]">
                C · 2D ASTRONOMICKÁ FOTOGRAFIA (bez 3D geometrie)
              </div>
              {sciSpec.photo2dCreditSk && (
                <div className="text-[#CBD5E1]">{sciSpec.photo2dCreditSk}</div>
              )}
            </div>
          </div>
        )}

        {/* Phase 7: Scientific 3D Model Provenance, License & Progressive Load Status */}
        {sciSpec && (
          <div className="p-3 rounded-xl bg-[#090e1b] border border-[#18243A] flex flex-col gap-1.5 text-[11px] leading-relaxed">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#49E6DA]">
                Pôvod a dáta modelu
              </span>
              <span className="font-mono text-[10px] text-[#8995AA] uppercase">
                {sciSpec.modelFormat === 'glb'
                  ? `GLB · ${sciSpec.fileSizeMb?.toFixed(2)} MB`
                  : sciSpec.modelFormat === 'stl'
                  ? `STL · ${sciSpec.fileSizeMb?.toFixed(2)} MB`
                  : 'Procedurálna rekonštrukcia'}
              </span>
            </div>

            <div className="text-[#F4F6FC] font-medium">{sciSpec.sourceOrg}</div>
            <p className="text-[#CBD5E1]">{sciSpec.observationalBasisSk}</p>
            <div className="text-[#94A3B8]">
              <span className="text-[#FCD34D] font-mono text-[10px] uppercase">Modelované časti: </span>
              {sciSpec.modeledPartsSk}
            </div>
            {sciSpec.unavailableReasonSk && (
              <div className="text-[#E6D49A] bg-[#F59E0B]/10 border border-[#F59E0B]/30 rounded-lg p-2 text-[10px]">
                <span className="font-mono uppercase font-semibold">Nedostupný originálny mesh: </span>
                {sciSpec.unavailableReasonSk}
              </div>
            )}
            <div className="text-[10px] font-mono text-[#8995AA] pt-1 border-t border-[#18243A]">
              Licencia: {sciSpec.licenseSk}
            </div>
            <a
              href={sciSpec.sourcePageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] font-mono text-[#49E6DA] hover:text-[#F59E0B] underline self-start"
            >
              Oficiálny vedecký zdroj ↗
            </a>

            {/* Progressive Download Bar for NASA GLB / STL */}
            {sciSpec.qualityTier === 'real_3d_model' && activeLoadState && (
              <div className="pt-1.5 border-t border-[#18243A] flex flex-col gap-1.5">
                {activeLoadState.status === 'loading' && (
                  <>
                    <div className="flex items-center justify-between text-[10px] font-mono text-[#49E6DA]">
                      <span>Načítavam originálny NASA 3D model…</span>
                      <span>{activeLoadState.progressPct} %</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#131b31] overflow-hidden">
                      <div
                        className="h-full bg-[#49E6DA] transition-all duration-150"
                        style={{ width: `${Math.max(4, activeLoadState.progressPct)}%` }}
                      />
                    </div>
                  </>
                )}

                {activeLoadState.status === 'loaded' && (
                  <div className="text-[10px] font-mono text-[#6EE7B7]">
                    Originálny 3D model načítaný
                    {activeLoadState.triangleCount
                      ? ` · ${activeLoadState.triangleCount.toLocaleString('sk-SK')} trojuholníkov`
                      : ''}
                  </div>
                )}

                {activeLoadState.status === 'error' && activeLoadState.errorMessageSk && (
                  <div className="text-[10px] text-[#FCA5A5]">{activeLoadState.errorMessageSk}</div>
                )}

                {!sciSpec.autoLoad &&
                  activeLoadState.status !== 'loaded' &&
                  activeLoadState.status !== 'loading' &&
                  onRequestLoadHeavyModel && (
                    <button
                      type="button"
                      onClick={() => onRequestLoadHeavyModel(sciSpec.id)}
                      className="w-full min-h-[36px] px-3 py-1.5 rounded-lg bg-[#10B981]/20 hover:bg-[#10B981]/30 border border-[#10B981]/60 text-[#6EE7B7] font-mono text-[11px] font-semibold transition-colors cursor-pointer"
                    >
                      Načítať originálny NASA {sciSpec.modelFormat.toUpperCase()} ({sciSpec.fileSizeMb?.toFixed(1)} MB)
                    </button>
                  )}
              </div>
            )}
          </div>
        )}

        {!sciSpec && selectedNode?.visualizationCreditSk && (
          <div className="text-[11px] text-[#94A3B8] leading-snug">
            {selectedNode.visualizationCreditSk}
          </div>
        )}
        {!sciSpec &&
          (() => {
            const arch = selectedNode?.modelArchetype;
            const map: Partial<Record<string, BodyTextureKind>> = {
              planet_earth: 'earth',
              planet_mars: 'mars',
              planet_jupiter: 'jupiter',
              planet_saturn: 'saturn',
              planet_uranus: 'uranus',
              planet_neptune: 'neptune',
              planet_mercury: 'mercury',
              planet_venus: 'venus',
              moon_luna: 'moon',
              moon_europa: 'europa',
              moon_enceladus: 'enceladus',
              moon_titan: 'titan',
              moon_io: 'io',
              moon_ganymede: 'ganymede',
              moon_callisto: 'callisto',
            };
            const texKey = arch ? map[arch] : undefined;
            const credit = texKey ? PLANETARY_TEXTURE_CREDITS[texKey] : undefined;
            if (!credit) return null;
            return (
              <div className="p-2 rounded-lg bg-[#090e1b] border border-[#18243A] text-[10px] text-[#8995AA] leading-relaxed">
                <div className="font-mono text-[#49E6DA]">{credit.modelTypeSk}</div>
                <div className="text-[#CBD5E1]">{credit.sourceOrg}</div>
                <div>{credit.licenseSk}</div>
              </div>
            );
          })()}

        {article?.id && (
          <div className="pt-1 flex flex-col gap-2">
            <button
              type="button"
              onClick={() =>
                onNavigate('encyklopedia', {
                  encyclopediaArticleId: article.id,
                })
              }
              className="w-full min-h-[40px] px-3.5 py-2 rounded-lg bg-[#F59E0B] hover:bg-[#c78f32] text-[#060913] font-semibold text-xs inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                menu_book
              </span>
              <span>Otvoriť kartu v encyklopédii</span>
            </button>

            {onOpenInModelLibrary && (
              <button
                type="button"
                onClick={() => onOpenInModelLibrary(activeId)}
                className="w-full min-h-[38px] px-3 py-1.5 rounded-lg bg-[#131b31] hover:bg-[#18243a] border border-[#2d3e5e] text-[#F4F6FC] font-medium text-xs inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px] text-[#49E6DA]" aria-hidden="true">
                  deployed_code
                </span>
                <span>Otvoriť / vytvoriť v Knižnici 3D modelov</span>
              </button>
            )}

            {openSpaceConnected && openSpaceMatchedNode && onFlyToInOpenSpace && (
              <button
                type="button"
                onClick={() => onFlyToInOpenSpace(openSpaceMatchedNode)}
                className="w-full min-h-[38px] px-3 py-1.5 rounded-lg bg-[#131b31] hover:bg-[#18243a] border border-[#49E6DA]/50 text-[#49E6DA] font-medium text-xs inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  flight_takeoff
                </span>
                <span>Zamerať v OpenSpace ({openSpaceMatchedNode})</span>
              </button>
            )}
          </div>
        )}

        {/* Phase 7B: Model Library Assignment & Geometry Summary */}
        <div className="p-2.5 rounded-xl bg-[#090e1b] border border-[#18243A] flex flex-col gap-1 text-[10px] font-mono">
          <div className="flex items-center justify-between gap-2">
            <span className="uppercase tracking-wider text-[#8995AA]">Knižnica 3D modelov</span>
            <span className={assignedLibraryModelInfo ? 'text-[#6EE7B7]' : 'text-[#94A3B8]'}>
              {assignedLibraryModelInfo ? assignedLibraryModelInfo.status : 'Predvolený 3D atlas'}
            </span>
          </div>
          {assignedLibraryModelInfo ? (
            <div className="text-[#CBD5E1]">
              {assignedLibraryModelInfo.name} ·{' '}
              {assignedLibraryModelInfo.triangleCount.toLocaleString('sk-SK')} Δ /{' '}
              {assignedLibraryModelInfo.vertexCount.toLocaleString('sk-SK')} vtx
            </div>
          ) : (
            <div className="text-[#8995AA]">
              Priradenie vlastného .GLB modelu je dostupné v Knižnici 3D modelov.
            </div>
          )}
        </div>
      </div>

      {/* Key Coordinates & Physical Readout */}
      <div className="grid grid-cols-2 gap-2.5 text-xs">
        <div className="p-2.5 rounded-xl bg-[#090e1b] border border-[#18243A] col-span-2">
          <div className="text-[10px] font-mono uppercase tracking-wider text-[#8995AA]">
            Vedecky overená vzdialenosť
          </div>
          <div className="font-mono text-[#F4F6FC] font-medium mt-0.5 tabular-nums">
            {distanceLabel}
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-[#090e1b] border border-[#18243A]">
          <div className="text-[10px] font-mono uppercase tracking-wider text-[#8995AA]">
            Priemer / Polomer
          </div>
          <div className="font-mono text-[#F4F6FC] font-medium mt-0.5 tabular-nums">
            {diameterLabel}
          </div>
          {radiusLabel !== 'Údaj nie je dostupný' && (
            <div className="text-[10px] font-mono text-[#8995AA] tabular-nums">
              r = {radiusLabel}
            </div>
          )}
        </div>

        <div className="p-2.5 rounded-xl bg-[#090e1b] border border-[#18243A]">
          <div className="text-[10px] font-mono uppercase tracking-wider text-[#8995AA]">
            Hmotnosť
          </div>
          <div className="font-mono text-[#F4F6FC] font-medium mt-0.5 tabular-nums">
            {massLabel}
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-[#090e1b] border border-[#18243A]">
          <div className="text-[10px] font-mono uppercase tracking-wider text-[#8995AA]">
            Rektascenzia (J2000)
          </div>
          <div className="font-mono text-[#49E6DA] mt-0.5 tabular-nums">{raLabel}</div>
        </div>

        <div className="p-2.5 rounded-xl bg-[#090e1b] border border-[#18243A]">
          <div className="text-[10px] font-mono uppercase tracking-wider text-[#8995AA]">
            Deklinácia (J2000)
          </div>
          <div className="font-mono text-[#49E6DA] mt-0.5 tabular-nums">{decLabel}</div>
        </div>

        <div className="p-2.5 rounded-xl bg-[#090e1b] border border-[#18243A]">
          <div className="text-[10px] font-mono uppercase tracking-wider text-[#8995AA]">
            Magnitúda
          </div>
          <div className="font-mono text-[#F4F6FC] mt-0.5 tabular-nums">{magLabel}</div>
        </div>

        <div className="p-2.5 rounded-xl bg-[#090e1b] border border-[#18243A]">
          <div className="text-[10px] font-mono uppercase tracking-wider text-[#8995AA]">
            Teplota
          </div>
          <div className="font-mono text-[#F4F6FC] mt-0.5 tabular-nums">{tempLabel}</div>
        </div>
      </div>

      {/* Orbital Dynamics & Axial Obliquity */}
      {hasOrbitalMetrics && (
        <div className="p-3 rounded-xl bg-[#090e1b] border border-[#18243A] flex flex-col gap-2 text-xs">
          <div className="text-[10px] font-mono uppercase tracking-wider text-[#F59E0B]">
            Orbitálne parametre a orientácia osi
          </div>
          <div className="grid grid-cols-2 gap-2 font-mono text-[11px] tabular-nums">
            {typeof semiMajorAxisAu === 'number' && (
              <div>
                <span className="text-[#8995AA]">Veľká polos: </span>
                <span className="text-[#F4F6FC]">{semiMajorAxisAu} AU</span>
              </div>
            )}
            {typeof orbitalSpeed === 'number' && (
              <div>
                <span className="text-[#8995AA]">Rýchlosť: </span>
                <span className="text-[#F4F6FC]">{orbitalSpeed} km/s</span>
              </div>
            )}
            {typeof eccentricity === 'number' && (
              <div>
                <span className="text-[#8995AA]">Excentricita: </span>
                <span className="text-[#F4F6FC]">{eccentricity.toFixed(4)}</span>
              </div>
            )}
            {typeof inclination === 'number' && (
              <div>
                <span className="text-[#8995AA]">Sklon dráhy: </span>
                <span className="text-[#F4F6FC]">{inclination.toFixed(2)}°</span>
              </div>
            )}
            {typeof axialTilt === 'number' && (
              <div className="col-span-2">
                <span className="text-[#8995AA]">Sklon rotačnej osi: </span>
                <span className="text-[#49E6DA]">{axialTilt.toFixed(2)}°</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Explicit 3-Way Separation: Physical Size & Distance vs Visual Compressed 3D Scene */}
      {selectedNode && (
        <div className="p-3 rounded-xl bg-[#060913] border border-[#18243A] flex flex-col gap-1.5 text-[11px] leading-relaxed">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#E6D49A]">
              Skutočná vs. vizuálna 3D mierka ({scaleMode === 'scientific_relative' ? 'Relatívna vedecká' : 'Vizuálna'})
            </span>
          </div>
          <div className="grid grid-cols-2 gap-1.5 text-[10px] font-mono bg-[#090e1b] border border-[#18243A] rounded-lg p-2 tabular-nums">
            <div className="text-[#8995AA]">Skutočná vzdialenosť:</div>
            <div className="text-[#F4F6FC] text-right truncate">{distanceLabel}</div>
            <div className="text-[#8995AA]">Vzdialenosť v 3D scéne:</div>
            <div className="text-[#49E6DA] text-right">
              {(selectedNode.sceneDistanceUnits ?? Math.hypot(...selectedNode.position)).toFixed(2)} u
            </div>
            <div className="text-[#8995AA]">Renderovaný polomer modelu:</div>
            <div className="text-[#E6D49A] text-right">{selectedNode.visualRadius.toFixed(2)} u</div>
          </div>
          <p className="text-[#94A3B8]">
            {refRecord?.provenance.measuredVsCompressedSk ||
              'Rozostupy a polomery v 3D scéne sú logaritmicky komprimované pre plynulú navigáciu; číselné údaje vyššie sú presné vedecké hodnoty.'}
          </p>
          {selectedNode.isCompanionOffset && (
            <div className="text-[10px] font-mono text-[#49E6DA]">
              Lokálny vizuálny odstup: teleso zdieľa súradnice materského systému bez kolízie v 3D.
            </div>
          )}
        </div>
      )}

      {/* Authoritative Data Provenance, Epoch & Uncertainty */}
      {refRecord && (
        <div className="p-3 rounded-xl bg-[#090e1b] border border-[#18243A] flex flex-col gap-1 text-[11px]">
          <div className="text-[10px] font-mono uppercase tracking-wider text-[#49E6DA]">
            Evidencia zdroja a neistoty merania
          </div>
          <div className="text-[#F4F6FC] font-medium">
            {refRecord.provenance.source}
            {refRecord.provenance.secondarySource ? ` · ${refRecord.provenance.secondarySource}` : ''}
          </div>
          <div className="font-mono text-[10px] text-[#8995AA]">
            Verzia: {refRecord.provenance.dataVersion} · Epocha: {refRecord.provenance.epoch}
          </div>
          <div className="text-[#CBD5E1] text-[10px] leading-snug">
            <span className="font-mono text-[#F59E0B]">Neistota: </span>
            {refRecord.provenance.uncertaintySk}
          </div>
        </div>
      )}

      {/* Scientific Summary from Encyclopedia */}
      {article?.summary?.sk && (
        <div className="flex flex-col gap-1.5">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[#F59E0B]">
            Vedecký opis
          </div>
          <p className="text-xs text-[#CBD5E1] leading-relaxed">{article.summary.sk}</p>
        </div>
      )}

      {/* Physical Parameters Table */}
      {article?.parameters && article.parameters.length > 0 && (
        <div className="flex flex-col gap-2">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[#F59E0B]">
            Fyzikálne parametre
          </div>
          <div className="rounded-xl bg-[#090e1b] border border-[#18243A] divide-y divide-[#18243A]">
            {article.parameters.slice(0, 8).map((param, idx) => (
              <div
                key={`${param.label.sk}-${idx}`}
                className="px-3 py-2 flex items-center justify-between gap-3 text-xs"
              >
                <span className="text-[#8995AA]">{param.label.sk}</span>
                <span className="font-mono text-[#F4F6FC] text-right tabular-nums">
                  {formatParameterValueSk(param.value.sk, param.unit)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Related Objects */}
      {relatedArticles.length > 0 && (
        <div className="flex flex-col gap-2">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[#8995AA]">
            Súvisiace objekty
          </div>
          <div className="grid grid-cols-1 gap-1.5">
            {relatedArticles.map((rel) => (
              <button
                key={rel.id}
                type="button"
                onClick={() => onSelectRelatedArticle(rel.id)}
                className="w-full text-left px-3 py-2 rounded-lg bg-[#090e1b] hover:bg-[#131b31] border border-[#18243A] hover:border-[#F59E0B]/50 transition-colors flex items-center justify-between gap-2 cursor-pointer"
              >
                <span className="text-xs font-medium text-[#F4F6FC] truncate">{rel.name.sk}</span>
                <span className="text-[10px] font-mono text-[#8995AA] shrink-0">
                  {rel.distanceLabel.sk}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Authoritative References */}
      {article?.references && article.references.length > 0 && (
        <div className="flex flex-col gap-1.5 pt-2 border-t border-[#18243A]">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[#8995AA]">
            Overené vedecké zdroje
          </div>
          <div className="flex flex-col gap-1">
            {article.references.slice(0, 4).map((ref, idx) => (
              <a
                key={`${ref.source}-${idx}`}
                href={ref.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-[#49E6DA] hover:text-[#F59E0B] transition-colors inline-flex items-center gap-1.5 py-0.5"
              >
                <span className="font-mono text-[10px] text-[#8995AA]">[{ref.source}]</span>
                <span className="truncate underline">{ref.title.sk}</span>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

import { EncyclopediaArticle } from '../../types/encyclopedia';
import { NavigateFn } from '../../types/navigation';
import { UniverseNode3D, getEncyclopediaArticleById } from '../../utils/orionUniverseData';
import { BodyTextureKind, PLANETARY_TEXTURE_CREDITS } from '../../utils/orionUniverseTextures';

interface OrionUniverseObjectPanelProps {
  selectedNode?: UniverseNode3D;
  article?: EncyclopediaArticle;
  onNavigate: NavigateFn;
  onSelectRelatedArticle: (articleId: string) => void;
  openSpaceConnected?: boolean;
  openSpaceMatchedNode?: string;
  onFlyToInOpenSpace?: (openSpaceNodeId: string) => void;
}

function formatDiameter(diameterKm?: number): string {
  if (typeof diameterKm !== 'number' || !Number.isFinite(diameterKm) || diameterKm <= 0) {
    return 'Údaj nie je dostupný';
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
}: OrionUniverseObjectPanelProps) {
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

  const title = article?.name.sk || selectedNode?.nameSk || 'Neznámy objekt';
  const designation =
    article?.scientificDesignation || selectedNode?.scientificDesignation || 'Údaj nie je dostupný';
  const objectType = article?.objectType.sk || selectedNode?.objectTypeSk || 'Astronomický objekt';
  const distanceLabel =
    article?.distanceLabel.sk || selectedNode?.distanceLabelSk || 'Údaj nie je dostupný';
  const raLabel = article?.raFormatted || selectedNode?.raFormatted || 'Údaj nie je dostupný';
  const decLabel = article?.decFormatted || selectedNode?.decFormatted || 'Údaj nie je dostupný';
  const diameterLabel = formatDiameter(article?.diameterKm);
  const magLabel =
    typeof article?.apparentMag === 'number'
      ? `${article.apparentMag.toLocaleString('sk-SK', { maximumFractionDigits: 2 })} mag`
      : 'Údaj nie je dostupný';
  const tempLabel =
    typeof article?.surfaceTempK === 'number'
      ? `${article.surfaceTempK.toLocaleString('sk-SK')} K`
      : 'Údaj nie je dostupný';

  const isSchematic = Boolean(selectedNode?.isSchematicStructure);
  const relatedArticles = (article?.relatedIds || [])
    .slice(0, 6)
    .map((id) => getEncyclopediaArticleById(id))
    .filter((a): a is EncyclopediaArticle => Boolean(a));

  return (
    <div className="h-full overflow-y-auto p-4 flex flex-col gap-4 text-left">
      {/* Header & Visualization Integrity Tag */}
      <div className="flex flex-col gap-2 border-b border-[#18243A] pb-3.5">
        <div className="flex items-start justify-between gap-2">
          <span className="text-[11px] font-mono uppercase tracking-[0.1em] text-[#49E6DA]">
            {objectType}
          </span>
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
        </div>

        <h2 className="font-headline-sm text-lg text-[#F4F6FC] leading-snug">{title}</h2>
        <div className="text-xs font-mono text-[#8995AA]">{designation}</div>
        {selectedNode?.visualizationCreditSk && (
          <div className="text-[11px] text-[#94A3B8] leading-snug">
            {selectedNode.visualizationCreditSk}
          </div>
        )}
        {(() => {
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
      </div>

      {/* Key Coordinates & Physical Readout */}
      <div className="grid grid-cols-2 gap-2.5 text-xs">
        <div className="p-2.5 rounded-xl bg-[#090e1b] border border-[#18243A]">
          <div className="text-[10px] font-mono uppercase tracking-wider text-[#8995AA]">
            Vzdialenosť
          </div>
          <div className="font-mono text-[#F4F6FC] font-medium mt-0.5 tabular-nums">
            {distanceLabel}
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-[#090e1b] border border-[#18243A]">
          <div className="text-[10px] font-mono uppercase tracking-wider text-[#8995AA]">
            Rozmer / Priemer
          </div>
          <div className="font-mono text-[#F4F6FC] font-medium mt-0.5 tabular-nums">
            {diameterLabel}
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
                  {param.value.sk}
                  {param.unit ? ` ${param.unit}` : ''}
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

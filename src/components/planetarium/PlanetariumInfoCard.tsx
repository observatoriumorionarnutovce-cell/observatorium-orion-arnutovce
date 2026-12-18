import { useEffect, useState } from 'react';
import { EncyclopediaArticle } from '../../types/encyclopedia';
import { NavigateFn } from '../../types/navigation';
import { MediaAttributionItem } from '../../utils/planetariumTextures';

export type DetailLevel = 1 | 2 | 3 | 4;

export interface SelectedTelemetry {
  id: string;
  canonicalSsoId: string | null;
  title: string;
  rawDesignations: string[];
  typeLabel: string;
  vmagLabel: string;
  raLabel: string;
  decLabel: string;
  azLabel: string;
  altLabel: string;
  visibilityNote: string;
  textureCreditSk?: string;
  angularSizeArcmin?: number;
  gallery: MediaAttributionItem[];
  encyclopediaArticle?: EncyclopediaArticle;
}

interface PlanetariumInfoCardProps {
  info: SelectedTelemetry;
  onClose: () => void;
  onFocusObject: (designation: string) => void;
  onZoomClose: () => void;
  onNavigate?: NavigateFn;
  orbitFocusActive: boolean;
  onToggleOrbitFocus?: () => void;
}

const DETAIL_TABS: Array<{ level: DetailLevel; label: string }> = [
  { level: 1, label: '1. Základná' },
  { level: 2, label: '2. Rozšírená' },
  { level: 3, label: '3. Odborná' },
  { level: 4, label: '4. Kompletná' },
];

export function PlanetariumInfoCard({
  info,
  onClose,
  onFocusObject,
  onZoomClose,
  onNavigate,
  orbitFocusActive,
  onToggleOrbitFocus,
}: PlanetariumInfoCardProps) {
  const [detailLevel, setDetailLevel] = useState<DetailLevel>(2);
  const [mediaIdx, setMediaIdx] = useState(0);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setMediaIdx(0);
    setImgFailed(false);
  }, [info.id]);

  const activeMedia = info.gallery[mediaIdx] || info.gallery[0];
  const art = info.encyclopediaArticle;

  return (
    <aside
      aria-label="Informácie o vybranom objekte"
      data-testid="planetarium-info-card"
      className="relative sm:absolute sm:top-20 sm:left-4 z-20 mx-3 sm:mx-0 w-auto sm:w-[370px] rounded-2xl bg-[#0D1323]/96 border border-[#E6AC49]/50 p-4 shadow-2xl text-left max-h-[76vh] overflow-y-auto backdrop-blur-md"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-2.5">
        <div className="min-w-0">
          <p className="text-[10px] font-mono uppercase tracking-wider text-[#E6AC49]">
            {info.typeLabel}
          </p>
          <h3 className="text-base font-bold text-[#F4F6FC] truncate">{info.title}</h3>
          <p className="text-[11px] font-mono text-[#8995AA] truncate">
            {info.rawDesignations.join(' · ')}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Zavrieť detail objektu"
          className="w-7 h-7 rounded-lg bg-[#060913] hover:bg-[#18243A] text-[#F4F6FC] flex items-center justify-center cursor-pointer shrink-0 border border-[#18243A]"
        >
          ✕
        </button>
      </div>

      {/* 4 Detail Levels Selector */}
      <div
        role="tablist"
        aria-label="Úroveň podrobnosti údajov"
        className="grid grid-cols-4 gap-1 bg-[#060913] p-1 rounded-xl border border-[#18243A] mb-3"
      >
        {DETAIL_TABS.map((tab) => {
          const active = detailLevel === tab.level;
          return (
            <button
              key={tab.level}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setDetailLevel(tab.level)}
              className={`py-1 px-1 rounded-lg text-[10px] font-semibold transition-colors cursor-pointer truncate ${
                active
                  ? 'bg-[#E6AC49] text-[#060913]'
                  : 'text-[#8995AA] hover:text-[#F4F6FC]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Media Box (strictly object-specific, zero Moon fallback) */}
      {activeMedia && !imgFailed ? (
        <div className="mb-3 space-y-1.5">
          <div className="rounded-xl overflow-hidden border border-[#18243A] bg-[#060913] aspect-[16/10] relative group">
            <img
              src={activeMedia.url}
              alt={activeMedia.labelSk || info.title}
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#060913]/85 via-transparent to-transparent" />
            <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between gap-2">
              <span className="px-2 py-0.5 rounded bg-[#060913]/80 text-[9px] font-mono text-[#49E6DA] border border-[#49E6DA]/30 truncate">
                {activeMedia.bandSk}
              </span>
              <span className="px-2 py-0.5 rounded bg-[#060913]/80 text-[9px] font-mono text-[#E6AC49] border border-[#E6AC49]/30 shrink-0">
                {activeMedia.sourceName}
              </span>
            </div>
          </div>

          {/* Multi-photo / spectral band switcher */}
          {info.gallery.length > 1 && (
            <div className="flex flex-wrap gap-1">
              {info.gallery.map((g, idx) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => {
                    setMediaIdx(idx);
                    setImgFailed(false);
                  }}
                  className={`px-2 py-1 rounded-lg text-[10px] font-mono border cursor-pointer transition-colors ${
                    idx === mediaIdx
                      ? 'bg-[#E6AC49]/20 border-[#E6AC49] text-[#E6AC49]'
                      : 'bg-[#060913] border-[#18243A] text-[#8995AA] hover:text-[#F4F6FC]'
                  }`}
                >
                  {idx + 1}. {g.sourceName}
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="mb-3 rounded-xl border border-[#18243A] bg-[#060913] px-3 py-2.5 flex items-center gap-2.5">
          <span className="material-symbols-outlined text-[20px] text-[#E6AC49]" aria-hidden="true">
            blur_on
          </span>
          <div className="text-[11px] text-[#8995AA] leading-snug">
            {info.textureCreditSk ||
              'Teleso sa v planetáriu vykresľuje fyzikálnym modelom bez externej mapy.'}
          </div>
        </div>
      )}

      {/* Level 1+: Basic Coordinates & Magnitude */}
      <dl className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs border-t border-[#18243A] pt-2.5">
        <dt className="text-[#8995AA]">Magnitúda</dt>
        <dd className="font-mono text-[#F4F6FC] text-right">{info.vmagLabel}</dd>
        <dt className="text-[#8995AA]">Výška nad obzorom</dt>
        <dd className="font-mono text-[#49E6DA] text-right">{info.altLabel}</dd>
        <dt className="text-[#8995AA]">Azimut</dt>
        <dd className="font-mono text-[#49E6DA] text-right">{info.azLabel}</dd>
        {detailLevel >= 2 && (
          <>
            <dt className="text-[#8995AA]">Rektascenzia (RA)</dt>
            <dd className="font-mono text-[#F4F6FC] text-right">{info.raLabel}</dd>
            <dt className="text-[#8995AA]">Deklinácia (Dec)</dt>
            <dd className="font-mono text-[#F4F6FC] text-right">{info.decLabel}</dd>
          </>
        )}
        {detailLevel >= 2 && art?.constellationName?.sk && (
          <>
            <dt className="text-[#8995AA]">Súhvezdie</dt>
            <dd className="text-[#F4F6FC] text-right">{art.constellationName.sk}</dd>
          </>
        )}
        {detailLevel >= 2 && art?.distanceLabel?.sk && (
          <>
            <dt className="text-[#8995AA]">Vzdialenosť</dt>
            <dd className="font-mono text-[#E6AC49] text-right">{art.distanceLabel.sk}</dd>
          </>
        )}
        {detailLevel >= 3 && typeof info.angularSizeArcmin === 'number' && (
          <>
            <dt className="text-[#8995AA]">Uhlový rozmer na oblohe</dt>
            <dd className="font-mono text-[#F4F6FC] text-right">
              {info.angularSizeArcmin.toFixed(1)}′
            </dd>
          </>
        )}
      </dl>

      <p className="text-[11px] text-[#8995AA] mt-2 pt-2 border-t border-[#18243A]">
        {info.visibilityNote}
      </p>

      {/* Level 2+: Summary & Arnutovce Tip */}
      {detailLevel >= 2 && art && (
        <div className="mt-2.5 pt-2.5 border-t border-[#18243A] space-y-2">
          <p className="text-xs text-[#F4F6FC]/90 leading-relaxed">{art.summary.sk}</p>
          {art.arnutovceTelescopeNote?.sk && (
            <div className="rounded-xl bg-[#060913] border border-[#18243A] p-2.5 text-[11px] text-[#8995AA] leading-relaxed">
              <span className="font-semibold text-[#E6AC49]">Pozorovanie v Arnutovciach: </span>
              {art.arnutovceTelescopeNote.sk}
            </div>
          )}
        </div>
      )}

      {/* Level 3+: Astrophysics Overview & Scientific Parameters */}
      {detailLevel >= 3 && art && (
        <div className="mt-2.5 pt-2.5 border-t border-[#18243A] space-y-2">
          <h4 className="text-[10px] font-mono uppercase tracking-wider text-[#E6AC49]">
            Odborná charakteristika
          </h4>
          <p className="text-xs text-[#8995AA] leading-relaxed">{art.scientificOverview.sk}</p>
          {art.parameters && art.parameters.length > 0 && (
            <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] bg-[#060913] rounded-xl p-2.5 border border-[#18243A]">
              {art.parameters.slice(0, 6).map((param, idx) => (
                <div key={idx} className="contents">
                  <dt className="text-[#8995AA] truncate">{param.label.sk}</dt>
                  <dd className="font-mono text-[#F4F6FC] text-right truncate">
                    {param.value.sk} {param.unit || ''}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      )}

      {/* Level 4: Full Scientific Archive, Origin, History & Attribution */}
      {detailLevel >= 4 && (
        <div className="mt-2.5 pt-2.5 border-t border-[#18243A] space-y-2.5">
          {art?.originAndEvolution?.sk && (
            <div>
              <h4 className="text-[10px] font-mono uppercase tracking-wider text-[#49E6DA] mb-1">
                Vznik a vývoj
              </h4>
              <p className="text-[11px] text-[#8995AA] leading-relaxed">
                {art.originAndEvolution.sk}
              </p>
            </div>
          )}

          {art?.discoveryHistory && art.discoveryHistory.length > 0 && (
            <div>
              <h4 className="text-[10px] font-mono uppercase tracking-wider text-[#49E6DA] mb-1">
                História objavov
              </h4>
              <ul className="space-y-1 text-[11px] text-[#8995AA]">
                {art.discoveryHistory.slice(0, 3).map((ev, i) => (
                  <li key={i}>
                    <strong className="text-[#F4F6FC] font-mono">{ev.year}:</strong>{' '}
                    {ev.detail.sk}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {activeMedia && (
            <div className="rounded-xl bg-[#060913] border border-[#18243A] p-2.5 text-[10px] text-[#8995AA] space-y-1">
              <div className="font-mono text-[#E6AC49]">Licencia a citácia snímky</div>
              <div>Autor: {activeMedia.author}</div>
              <div>
                Zdroj: {activeMedia.sourceName} · {activeMedia.license}
              </div>
              {info.textureCreditSk && <div>Mapa povrchu: {info.textureCreditSk}</div>}
            </div>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="mt-3 pt-2 border-t border-[#18243A] flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onFocusObject(info.id)}
            className="flex-1 px-2.5 py-2 rounded-xl bg-[#E6AC49] text-[#060913] text-xs font-semibold cursor-pointer hover:bg-[#f0ba5a] transition-colors"
          >
            Zacieliť kameru
          </button>
          <button
            type="button"
            onClick={onZoomClose}
            className="px-3 py-2 rounded-xl bg-[#060913] border border-[#18243A] hover:border-[#E6AC49] text-xs text-[#F4F6FC] cursor-pointer"
          >
            Priblížiť
          </button>
        </div>

        <div className="flex items-center gap-2">
          {info.canonicalSsoId && onToggleOrbitFocus && (
            <button
              type="button"
              onClick={onToggleOrbitFocus}
              className={`flex-1 px-2.5 py-1.5 rounded-xl border text-[11px] font-medium cursor-pointer transition-colors ${
                orbitFocusActive
                  ? 'bg-[#49E6DA]/15 border-[#49E6DA] text-[#49E6DA]'
                  : 'bg-[#060913] border-[#18243A] text-[#8995AA] hover:text-[#F4F6FC]'
              }`}
            >
              {orbitFocusActive ? 'Dráhy a útvary: ZAP.' : 'Zobraziť dráhy a útvary'}
            </button>
          )}
          {art && onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('encyklopedia', { encyclopediaArticleId: art.id })}
              className="flex-1 px-2.5 py-1.5 rounded-xl bg-[#060913] border border-[#18243A] hover:border-[#49E6DA] text-[11px] font-medium text-[#49E6DA] cursor-pointer inline-flex items-center justify-center gap-1"
            >
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                menu_book
              </span>
              <span>Encyklopédia</span>
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}

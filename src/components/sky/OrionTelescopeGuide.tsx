import { useState } from 'react';
import { ARNUTOVCE_COORDS, computeEquatorialToHorizontal } from '../../utils/astronomy';
import { ENCYCLOPEDIA_ARTICLES } from '../../data/encyclopediaDatabase';
import { EncyclopediaArticle } from '../../types/encyclopedia';

interface OrionTelescopeGuideProps {
  onOpenArticle: (article: EncyclopediaArticle) => void;
  id?: string;
}

export function OrionTelescopeGuide({ onOpenArticle, id = 'telescope-guide' }: OrionTelescopeGuideProps) {
  const [eyepieceFocal, setEyepieceFocal] = useState<number>(10);
  const [useBarlow3x, setUseBarlow3x] = useState<boolean>(true);
  const [selectedTargetId, setSelectedTargetId] = useState<string>('jupiter');

  const telescopeFocal = 650;
  const magnification = (telescopeFocal / eyepieceFocal) * (useBarlow3x ? 3 : 1);

  const selectedTarget =
    ENCYCLOPEDIA_ARTICLES.find((a) => a.id === selectedTargetId) || ENCYCLOPEDIA_ARTICLES[0];

  const now = new Date();
  const horiz = computeEquatorialToHorizontal(
    selectedTarget.raHours,
    selectedTarget.decDeg,
    now,
    ARNUTOVCE_COORDS.latitude,
    ARNUTOVCE_COORDS.longitude
  );

  return (
    <section id={id} className="w-full py-12 bg-surface-container rounded-2xl p-6 lg:p-8 shadow-xl border border-outline-variant/20 flex flex-col gap-space-lg">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-md">
        <div className="flex flex-col gap-space-xs max-w-2xl">
          <span className="font-label-sm text-label-sm text-primary uppercase">
            Živý sprievodca ďalekohľadom · Bresser Spica 130/650 EQ3
          </span>
          <h2 className="font-headline-lg text-headline-lg text-on-surface">
            Nastavenie optiky a manuálny zameriavač
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Konfigurácia pre náš zrkadlový teleskop v Arnutovciach. Využite kombináciu okulárov
            (20 mm, 10 mm, 4 mm) a 3× Barlow šošovky pre presné výpočet zväčšenia a aktuálnej polohy na oblohe.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
        {/* Optical Configuration Panel */}
        <div className="lg:col-span-6 bg-surface-container-low rounded-xl p-6 border border-outline-variant/20 flex flex-col gap-5">
          <div className="flex items-center justify-between pb-3 border-b border-outline-variant/15">
            <span className="font-title-md text-title-md text-on-surface">Konfigurácia optiky</span>
            <span className="font-mono text-xs text-primary bg-primary/10 px-3 py-1 rounded">Fyzické ohnisko 650 mm</span>
          </div>

          <div className="flex flex-col gap-3">
            <label className="font-label-sm text-label-sm text-on-surface-variant uppercase">Výber okulára</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { focal: 20, name: '20 mm (široký)' },
                { focal: 10, name: '10 mm (detail)' },
                { focal: 4, name: '4 mm (extrém)' },
              ].map((ep) => (
                <button
                  key={ep.focal}
                  type="button"
                  onClick={() => setEyepieceFocal(ep.focal)}
                  className={`p-3 rounded-lg text-center font-title-sm text-title-sm transition-colors cursor-pointer ${
                    eyepieceFocal === ep.focal
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-high text-on-surface hover:bg-surface-bright'
                  }`}
                >
                  {ep.name}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between bg-surface-container-lowest p-4 rounded-lg border border-outline-variant/20">
            <div className="flex flex-col">
              <span className="font-title-sm text-title-sm text-on-surface">3× Barlow šošovka</span>
              <span className="font-body-md text-body-md text-on-surface-variant text-xs">Strojnásobenie ohniska na 1 950 mm</span>
            </div>
            <button
              type="button"
              onClick={() => setUseBarlow3x((prev) => !prev)}
              className={`px-4 py-2 rounded-lg font-label-md text-label-md transition-colors cursor-pointer ${
                useBarlow3x
                  ? 'bg-primary text-on-primary font-semibold'
                  : 'bg-surface-container-high text-on-surface-variant'
              }`}
            >
              {useBarlow3x ? 'Zapnutá (3×)' : 'Vypnutá (1×)'}
            </button>
          </div>

          <div className="bg-surface-container-lowest p-5 rounded-lg border border-primary/30 flex items-center justify-between">
            <div className="flex flex-col">
              <span className="font-label-sm text-label-sm text-primary uppercase">Výsledné zväčšenie</span>
              <span className="font-headline-lg text-headline-lg text-on-surface tabular-nums mt-0.5">
                {magnification.toFixed(1).replace('.0', '')}×
              </span>
            </div>
            <span className={`text-xs font-mono px-3 py-1.5 rounded ${magnification > 260 ? 'bg-error/15 text-error' : 'bg-primary/15 text-primary'}`}>
              {magnification > 260 ? 'Nad optickým limitom (260×)' : 'Užitočný rozsah'}
            </span>
          </div>
        </div>

        {/* Live Manual Target Finder & Altitude/Azimuth */}
        <div className="lg:col-span-6 bg-surface-container-low rounded-xl p-6 border border-outline-variant/20 flex flex-col justify-between gap-5">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between pb-3 border-b border-outline-variant/15">
              <span className="font-title-md text-title-md text-on-surface">Manuálny navigačný zameriavač</span>
              <span className="font-mono text-xs text-on-surface-variant">Arnutovce (48,99° N)</span>
            </div>

            <div className="flex flex-col gap-2">
              <label className="font-label-sm text-label-sm text-on-surface-variant uppercase">Vyberte cieľ pre sledovanie</label>
              <select
                value={selectedTargetId}
                onChange={(e) => setSelectedTargetId(e.target.value)}
                className="bg-surface-container-lowest border border-outline-variant/30 rounded-lg px-4 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary"
              >
                {ENCYCLOPEDIA_ARTICLES.slice(0, 40).map((art) => (
                  <option key={art.id} value={art.id}>
                    {art.name.sk} ({art.category})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3 bg-surface-container-lowest p-4 rounded-lg border border-outline-variant/20 font-mono">
              <div>
                <span className="text-xs text-on-surface-variant block">Aktuálna výška (Alt)</span>
                <span className="text-lg font-bold text-primary tabular-nums block mt-1">
                  {horiz.altitudeDeg.toFixed(1)}°
                </span>
              </div>
              <div>
                <span className="text-xs text-on-surface-variant block">Azimut (Az)</span>
                <span className="text-lg font-bold text-on-surface tabular-nums block mt-1">
                  {Math.round(horiz.azimuthDeg)}° ({horiz.compassSk})
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 pt-2 border-t border-outline-variant/15">
            <span className="font-body-md text-body-md text-on-surface-variant text-xs">
              Nastavte paralaktickú montáž EQ3 podľa hodnôt výšky a azimutu.
            </span>
            <button
              type="button"
              onClick={() => onOpenArticle(selectedTarget)}
              className="bg-primary/20 text-primary border border-primary/40 hover:bg-primary/30 font-title-sm text-title-sm py-2 px-4 rounded-lg transition-colors inline-flex items-center gap-2 cursor-pointer shrink-0"
            >
              <span>Detail encyklopédie</span>
              <span className="material-symbols-outlined text-base">arrow_forward</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

import { useState } from 'react';
import { WeatherState } from '../../data/observatoryData';

interface OrionAstrophotographyPlannerProps {
  weather: WeatherState;
  id?: string;
}

export function OrionAstrophotographyPlanner({ weather, id = 'astrophotography-planner' }: OrionAstrophotographyPlannerProps) {
  const [targetType, setTargetType] = useState<'deepsky' | 'planetary' | 'moon'>('deepsky');
  const [iso, setIso] = useState<number>(1600);
  const [exposureSec, setExposureSec] = useState<number>(30);
  const [framecount, setFramecount] = useState<number>(45);

  const totalIntegrationMin = ((exposureSec * framecount) / 60).toFixed(1);

  return (
    <section id={id} className="w-full py-12 bg-surface-container rounded-2xl p-6 lg:p-8 shadow-xl border border-outline-variant/20 flex flex-col gap-space-lg">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-md">
        <div className="flex flex-col gap-space-xs max-w-2xl">
          <span className="font-label-sm text-label-sm text-primary uppercase">
            Plánovač astrofotografie · Bresser Spica 130/650 EQ3
          </span>
          <h2 className="font-headline-lg text-headline-lg text-on-surface">
            Kalkulačka expozície a skladania (Stacking)
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Navrhnite si optimálne expozičné parametre pre snímanie hlbokého vesmíru, planét alebo Mesiaca
            z dvora v Arnutovciach s ohľadom na aktuálne počasie.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
        {/* Controls */}
        <div className="lg:col-span-6 bg-surface-container-low rounded-xl p-6 border border-outline-variant/20 flex flex-col gap-5">
          <span className="font-title-md text-title-md text-on-surface">Typ fotografovaného objektu</span>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'deepsky' as const, label: 'Hlboký vesmír (M42, M31)' },
              { id: 'planetary' as const, label: 'Planéty (Jupiter, Saturn)' },
              { id: 'moon' as const, label: 'Mesiac (Krátery)' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTargetType(t.id);
                  if (t.id === 'deepsky') { setIso(1600); setExposureSec(30); setFramecount(45); }
                  else if (t.id === 'planetary') { setIso(400); setExposureSec(0.03); setFramecount(1500); }
                  else { setIso(200); setExposureSec(0.01); setFramecount(300); }
                }}
                className={`p-3 rounded-lg text-center text-xs font-title-sm transition-colors cursor-pointer ${
                  targetType === t.id
                    ? 'bg-primary text-on-primary font-semibold'
                    : 'bg-surface-container-high text-on-surface hover:bg-surface-bright'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="flex flex-col gap-2">
              <label className="font-label-sm text-label-sm text-on-surface-variant uppercase">Citlivosť ISO / Gain</label>
              <select
                value={iso}
                onChange={(e) => setIso(Number(e.target.value))}
                className="bg-surface-container-lowest border border-outline-variant/30 rounded-lg px-3 py-2 text-sm text-on-surface"
              >
                <option value={200}>ISO 200</option>
                <option value={400}>ISO 400</option>
                <option value={800}>ISO 800</option>
                <option value={1600}>ISO 1600</option>
                <option value={3200}>ISO 3200</option>
              </select>
            </div>

            <div className="flex flex-col gap-2">
              <label className="font-label-sm text-label-sm text-on-surface-variant uppercase">Dĺžka expozície (s)</label>
              <input
                type="number"
                value={exposureSec}
                onChange={(e) => setExposureSec(Number(e.target.value))}
                className="bg-surface-container-lowest border border-outline-variant/30 rounded-lg px-3.5 py-2 text-sm text-on-surface"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="font-label-sm text-label-sm text-on-surface-variant uppercase">Počet záberov (Snímok)</label>
            <input
              type="number"
              value={framecount}
              onChange={(e) => setFramecount(Number(e.target.value))}
              className="bg-surface-container-lowest border border-outline-variant/30 rounded-lg px-3.5 py-2 text-sm text-on-surface"
            />
          </div>
        </div>

        {/* Results & Recommendations */}
        <div className="lg:col-span-6 bg-surface-container-low rounded-xl p-6 border border-outline-variant/20 flex flex-col justify-between gap-5">
          <div className="flex flex-col gap-4">
            <span className="font-title-md text-title-md text-on-surface">Výsledný plán relácie</span>

            <div className="grid grid-cols-2 gap-3 bg-surface-container-lowest p-4 rounded-lg border border-outline-variant/20">
              <div>
                <span className="text-xs text-on-surface-variant block">Celková integrácia</span>
                <span className="text-xl font-bold text-primary tabular-nums block mt-1">
                  {totalIntegrationMin} min
                </span>
              </div>
              <div>
                <span className="text-xs text-on-surface-variant block">Odporúčanie softvéru</span>
                <span className="text-sm font-semibold text-on-surface block mt-1">
                  {targetType === 'deepsky' ? 'DeepSkyStacker / Siril' : 'AutoStakkert!3 (Lucky Imaging)'}
                </span>
              </div>
            </div>

            <div className="bg-surface-container-lowest p-4 rounded-lg border border-outline-variant/20 flex flex-col gap-2 text-xs text-on-surface-variant">
              <span className="font-title-sm text-title-sm text-on-surface">Stav počasia pre fotenie:</span>
              <p>Oblačnosť: <strong className="text-on-surface">{weather.clouds}</strong> · Rosný bod: <strong className="text-on-surface">{weather.dewPoint}</strong></p>
              <p className="text-primary italic">Nezabudnite skontrolovať vyhrievanie sekundárneho zrkadla proti rose.</p>
            </div>
          </div>

          <div className="border-t border-outline-variant/15 pt-3 text-xs text-on-surface-variant">
            Upozornenie: Výsledky závisia od presného ustavenia polárnej osi montáže EQ3 a presnosti chodu hodinora (alebo manuálneho doťahovania).
          </div>
        </div>
      </div>
    </section>
  );
}

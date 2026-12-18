import { useState } from 'react';
import { analyzeImageFile, ImageMetricsResult } from '../../utils/imageAnalyzer';

export function OrionAstroImageAnalyzer({ id = 'astro-image-analyzer' }: { id?: string }) {
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [result, setResult] = useState<ImageMetricsResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setAnalyzing(true);
    setErrorMsg(null);
    setResult(null);

    try {
      const res = await analyzeImageFile(file);
      setResult(res);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Neznáma chyba pri analýze.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <section id={id} className="w-full py-12 bg-surface-container rounded-2xl p-6 lg:p-8 shadow-xl border border-outline-variant/20 flex flex-col gap-space-lg">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-md">
        <div className="flex flex-col gap-space-xs max-w-2xl">
          <span className="font-label-sm text-label-sm text-primary uppercase">
            Orion AstroImage Analyzer · Lokálna metrická analýza
          </span>
          <h2 className="font-headline-lg text-headline-lg text-on-surface">
            Analyzujte svoje astrofotografie
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Nahrajte snímku (JPEG/PNG) pre lokálny výpočet histogramu, priemeru jasu, prepálení a šumu priamo vo vašom prehliadači bez odosielania na cloud.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
        {/* Uploader Box */}
        <div className="lg:col-span-5 bg-surface-container-low rounded-xl p-6 border border-outline-variant/20 flex flex-col justify-center items-center text-center gap-4">
          <span className="material-symbols-outlined text-4xl text-primary">image_search</span>
          <div className="flex flex-col gap-1">
            <span className="font-title-md text-title-md text-on-surface">Vyberte fotografiu oblohy</span>
            <span className="font-body-md text-body-md text-on-surface-variant text-xs">Podporované formáty: JPEG, PNG</span>
          </div>

          <label className="bg-primary text-on-primary hover:bg-primary-container font-title-sm text-title-sm px-6 py-3 rounded-lg transition-colors cursor-pointer inline-flex items-center gap-2">
            <span>Nahrať súbor</span>
            <input type="file" accept="image/jpeg,image/png" onChange={handleFileChange} className="hidden" />
          </label>

          {analyzing && <span className="text-xs font-mono text-primary animate-pulse">Analyzujem obrazové dáta...</span>}
          {errorMsg && <span className="text-xs font-mono text-error">{errorMsg}</span>}
        </div>

        {/* Results Box */}
        <div className="lg:col-span-7 bg-surface-container-low rounded-xl p-6 border border-outline-variant/20 flex flex-col justify-between gap-5">
          {result ? (
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between pb-3 border-b border-outline-variant/15">
                <span className="font-title-md text-title-md text-on-surface">{result.fileName}</span>
                <span className="font-mono text-xs text-primary bg-primary/10 px-3 py-1 rounded">{result.width} × {result.height} px</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="bg-surface-container-lowest p-3.5 rounded-lg border border-outline-variant/20">
                  <span className="text-xs text-on-surface-variant block uppercase font-mono">Priemerný jas</span>
                  <span className="text-lg font-bold text-on-surface tabular-nums mt-1 block">{result.meanBrightness} / 255</span>
                </div>
                <div className="bg-surface-container-lowest p-3.5 rounded-lg border border-outline-variant/20">
                  <span className="text-xs text-on-surface-variant block uppercase font-mono">Prepálenie jasu</span>
                  <span className={`text-lg font-bold tabular-nums mt-1 block ${result.clippingHighlightPct > 3 ? 'text-error' : 'text-primary'}`}>
                    {result.clippingHighlightPct} %
                  </span>
                </div>
                <div className="bg-surface-container-lowest p-3.5 rounded-lg border border-outline-variant/20">
                  <span className="text-xs text-on-surface-variant block uppercase font-mono">Odhad šumu</span>
                  <span className="text-lg font-bold text-on-surface tabular-nums mt-1 block">{result.estimatedNoiseScore} / 100</span>
                </div>
              </div>

              <div className="bg-surface-container-lowest p-4 rounded-lg border border-outline-variant/20 text-xs text-on-surface-variant">
                <span className="font-title-sm text-title-sm text-on-surface block mb-1">Hodnotenie analýzy:</span>
                <p className="leading-relaxed">{result.analysisNoteSk}</p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-on-surface-variant text-center gap-2 py-12">
              <span className="material-symbols-outlined text-3xl opacity-50">analytics</span>
              <p className="font-body-md text-body-md">Zatiaľ nebola nahraná žiadna fotografia na analýzu.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

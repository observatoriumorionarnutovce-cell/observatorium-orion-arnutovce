import { useState } from 'react';
import { loadJournalEntries, JournalEntry } from '../../utils/journalCatalog';

export function OrionObservationReports({ id = 'observation-reports' }: { id?: string }) {
  const [entries] = useState<JournalEntry[]>(() => loadJournalEntries());
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry>(entries[0] || {
    id: 'sample',
    timestampIso: new Date().toISOString(),
    dateLabel: 'Dnes',
    timeLabel: '21:00',
    siteName: 'Lúka pred domom',
    objectName: 'Jupiter',
    equipmentUsed: 'Bresser Spica 130/650 + 10 mm',
    seeingQuality: 'Výborný',
    transparency: 'Vynikajúca',
    ratingScore: 5,
    notes: 'Skvelá viditeľnosť.',
    weatherSummary: 'Jasno',
  });
  const [showPrintModal, setShowPrintModal] = useState<boolean>(false);

  const handleJsonExport = () => {
    const jsonStr = JSON.stringify(selectedEntry, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `orion-report-${selectedEntry.objectName.toLowerCase().replace(/[^a-z0-9]/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section id={id} className="w-full py-12 bg-surface-container rounded-2xl p-6 lg:p-8 shadow-xl border border-outline-variant/20 flex flex-col gap-space-lg">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-md">
        <div className="flex flex-col gap-space-xs max-w-2xl">
          <span className="font-label-sm text-label-sm text-primary uppercase">
            Pozorovacie reporty · Observatórium Orion
          </span>
          <h2 className="font-headline-lg text-headline-lg text-on-surface">
            Formulár a export reportov
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Vyberte záznam z denníka a vygenerujte formálny pozorovací report pre tlač alebo export v JSON formáte.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
        {/* Selector */}
        <div className="lg:col-span-4 bg-surface-container-low rounded-xl p-5 border border-outline-variant/20 flex flex-col gap-3">
          <span className="font-label-sm text-label-sm text-primary uppercase">Vyberte reláciu z denníka</span>
          <div className="flex flex-col gap-2 max-h-[320px] overflow-y-auto">
            {entries.map((e) => (
              <button
                key={e.id}
                type="button"
                onClick={() => setSelectedEntry(e)}
                className={`p-3 rounded-lg text-left transition-colors cursor-pointer flex flex-col gap-1 ${
                  selectedEntry.id === e.id
                    ? 'bg-primary/20 border border-primary text-on-surface'
                    : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface border border-transparent'
                }`}
              >
                <span className="font-title-sm text-title-sm text-on-surface">{e.objectName}</span>
                <span className="font-mono text-xs text-on-surface-variant">{e.dateLabel} · {e.siteName}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Report Preview */}
        <div className="lg:col-span-8 bg-surface-container-low rounded-xl p-6 border border-outline-variant/20 flex flex-col justify-between gap-6 shadow-md">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between pb-3 border-b border-outline-variant/15">
              <span className="font-label-sm text-label-sm text-primary uppercase">Oficiálny pozorovací report</span>
              <span className="font-mono text-xs text-on-surface-variant">Arnutovce (48.99° N, 20.53° E)</span>
            </div>

            <div className="flex flex-col gap-2">
              <h3 className="font-headline-md text-headline-md text-on-surface">{selectedEntry.objectName}</h3>
              <p className="font-body-md text-body-md text-on-surface-variant">
                <strong>Dátum a čas:</strong> {selectedEntry.dateLabel} o {selectedEntry.timeLabel} (Europe/Bratislava)
              </p>
              <p className="font-body-md text-body-md text-on-surface-variant">
                <strong>Lokalita:</strong> {selectedEntry.siteName}
              </p>
              <p className="font-body-md text-body-md text-on-surface-variant">
                <strong>Vybavenie:</strong> {selectedEntry.equipmentUsed}
              </p>
              <p className="font-body-md text-body-md text-on-surface-variant">
                <strong>Podmienky:</strong> Seeing: {selectedEntry.seeingQuality} · Priehľadnosť: {selectedEntry.transparency} · {selectedEntry.weatherSummary}
              </p>
              <div className="bg-surface-container-lowest p-4 rounded-lg border border-outline-variant/20 mt-2">
                <span className="font-title-sm text-title-sm text-on-surface block mb-1">Poznámky pozorovateľa:</span>
                <p className="text-sm text-on-surface-variant leading-relaxed">{selectedEntry.notes}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-outline-variant/15">
            <button
              type="button"
              onClick={() => setShowPrintModal(true)}
              className="bg-primary text-on-primary hover:bg-primary-container font-title-sm text-title-sm py-2 px-5 rounded-lg transition-colors cursor-pointer inline-flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-base">print</span>
              <span>Tlačiť / Náhľad HTML</span>
            </button>
            <button
              type="button"
              onClick={handleJsonExport}
              className="bg-surface-container-high hover:bg-surface-bright text-on-surface font-title-sm text-title-sm py-2 px-5 rounded-lg transition-colors cursor-pointer inline-flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-base">download</span>
              <span>Export JSON</span>
            </button>
          </div>
        </div>
      </div>

      {showPrintModal && (
        <div className="fixed inset-0 bg-surface/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-surface-container rounded-2xl p-8 max-w-2xl w-full border border-outline-variant/30 flex flex-col gap-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-outline-variant/20">
              <h3 className="font-headline-md text-headline-md text-on-surface">Tlačový náhľad reportu</h3>
              <button type="button" onClick={() => setShowPrintModal(false)} className="text-on-surface-variant hover:text-on-surface">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant/20 flex flex-col gap-4 text-on-surface font-sans">
              <h2 className="text-xl font-bold">OBSERVÁTORIUM ORION · ARNUTOVCE</h2>
              <p className="text-sm"><strong>Cieľ:</strong> {selectedEntry.objectName}</p>
              <p className="text-sm"><strong>Dátum:</strong> {selectedEntry.dateLabel} · {selectedEntry.timeLabel}</p>
              <p className="text-sm"><strong>Stanovište:</strong> {selectedEntry.siteName}</p>
              <p className="text-sm"><strong>Optika:</strong> {selectedEntry.equipmentUsed}</p>
              <p className="text-sm"><strong>Hodnotenie:</strong> {'⭐'.repeat(selectedEntry.ratingScore)}</p>
              <hr className="border-outline-variant/20 my-2" />
              <p className="text-sm leading-relaxed">{selectedEntry.notes}</p>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  window.print();
                }}
                className="px-5 py-2.5 rounded-lg bg-primary text-on-primary font-semibold"
              >
                Vytlačiť stránku
              </button>
              <button
                type="button"
                onClick={() => setShowPrintModal(false)}
                className="px-5 py-2.5 rounded-lg bg-surface-container-high text-on-surface"
              >
                Zavrieť
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

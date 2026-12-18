import { useState, useMemo } from 'react';
import {
  loadJournalEntries,
  addJournalEntry,
  deleteJournalEntry,
  loadCatalogStatus,
  toggleArticleObserved,
  exportJournalAndCatalogJson,
  importJournalAndCatalogJson,
  JournalEntry,
} from '../../utils/journalCatalog';
import { ENCYCLOPEDIA_ARTICLES } from '../../data/encyclopediaDatabase';
import { EncyclopediaArticle } from '../../types/encyclopedia';
import { normalizeTextForSearch } from '../../utils/orionAiKnowledge';

interface OrionJournalAndCatalogProps {
  onOpenArticle: (article: EncyclopediaArticle) => void;
  id?: string;
}

export function OrionJournalAndCatalog({ onOpenArticle, id = 'journal-catalog' }: OrionJournalAndCatalogProps) {
  const [activeTab, setActiveTab] = useState<'journal' | 'catalog'>('journal');

  // Journal state
  const [entries, setEntries] = useState<JournalEntry[]>(() => loadJournalEntries());
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [newObjectName, setNewObjectName] = useState<string>('');
  const [newLinkedArticleId, setNewLinkedArticleId] = useState<string | undefined>(undefined);
  const [newSiteName, setNewSiteName] = useState<string>('Lúka pred domom (Arnutovce)');
  const [newEquipment, setNewEquipment] = useState<string>('Bresser Spica 130/650 + 10 mm');
  const [newSeeing, setNewSeeing] = useState<string>('Dobrý');
  const [newRating, setNewRating] = useState<number>(5);
  const [newNotes, setNewNotes] = useState<string>('');

  // Catalog state
  const [catalogMap, setCatalogMap] = useState(() => loadCatalogStatus());
  const [catalogSearch, setCatalogSearch] = useState<string>('');
  const [catalogFilterObserved, setCatalogFilterObserved] = useState<boolean>(false);

  // Import/Export feedback
  const [importText, setImportText] = useState<string>('');
  const [importMessage, setImportMessage] = useState<{ success: boolean; text: string } | null>(null);

  const handleAddJournal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newObjectName.trim()) return;
    const updated = addJournalEntry({
      dateLabel: new Date().toLocaleDateString('sk-SK'),
      timeLabel: new Date().toLocaleTimeString('sk-SK', { hour: '2-digit', minute: '2-digit' }),
      siteName: newSiteName,
      objectName: newObjectName,
      linkedArticleId: newLinkedArticleId,
      equipmentUsed: newEquipment,
      seeingQuality: newSeeing,
      transparency: 'Standardná',
      ratingScore: newRating,
      notes: newNotes,
      weatherSummary: 'Arnutovce, lokálne meranie',
    });
    setEntries(updated);
    setNewObjectName('');
    setNewLinkedArticleId(undefined);
    setNewNotes('');
    setShowAddModal(false);
  };

  const handleDeleteJournal = (id: string) => {
    const updated = deleteJournalEntry(id);
    setEntries(updated);
  };

  const handleToggleObserved = (articleId: string) => {
    const nextMap = toggleArticleObserved(articleId);
    setCatalogMap(nextMap);
  };

  const handleExport = () => {
    const jsonStr = exportJournalAndCatalogJson();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `orion-observatory-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const res = importJournalAndCatalogJson(importText);
    setImportMessage({ success: res.success, text: res.message });
    if (res.success) {
      setEntries(loadJournalEntries());
      setCatalogMap(loadCatalogStatus());
    }
  };

  const suggestedObjects = useMemo(() => {
    const q = normalizeTextForSearch(newObjectName);
    if (!q || q.length < 2) return [];
    return ENCYCLOPEDIA_ARTICLES.filter(
      (a) =>
        normalizeTextForSearch(a.name.sk).includes(q) ||
        normalizeTextForSearch(a.scientificDesignation).includes(q)
    ).slice(0, 6);
  }, [newObjectName]);

  const filteredArticles = useMemo(() => {
    const q = normalizeTextForSearch(catalogSearch);
    return ENCYCLOPEDIA_ARTICLES.filter((art) => {
      const isObs = !!catalogMap[art.id]?.isObserved;
      if (catalogFilterObserved && !isObs) return false;
      if (!q) return true;
      return (
        normalizeTextForSearch(art.name.sk).includes(q) ||
        normalizeTextForSearch(art.scientificDesignation).includes(q) ||
        normalizeTextForSearch(art.constellationName?.sk || '').includes(q)
      );
    });
  }, [catalogMap, catalogSearch, catalogFilterObserved]);

  const observedCount = Object.keys(catalogMap).filter((k) => catalogMap[k]?.isObserved).length;

  return (
    <section id={id} className="w-full py-12 bg-surface-container rounded-2xl p-6 lg:p-8 shadow-xl border border-outline-variant/20 flex flex-col gap-space-lg">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-md">
        <div className="flex flex-col gap-space-xs max-w-2xl">
          <span className="font-label-sm text-label-sm text-primary uppercase">
            Astronomický denník & Katalóg objektov
          </span>
          <h2 className="font-headline-lg text-headline-lg text-on-surface">
            Záznamy pozorovaní a sledovanie {ENCYCLOPEDIA_ARTICLES.length} objektov
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Ukladajte si svoje pozorovacie relácie z Arnutoviec, sledujte, ktoré ciele z encyklopédie ste už videli,
            a zálohujte si dáta do súboru JSON.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('journal')}
            className={`px-4 py-2 rounded-lg font-title-sm text-title-sm transition-colors cursor-pointer ${
              activeTab === 'journal'
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Denník ({entries.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('catalog')}
            className={`px-4 py-2 rounded-lg font-title-sm text-title-sm transition-colors cursor-pointer ${
              activeTab === 'catalog'
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Katalóg (Pozorované: {observedCount}/{ENCYCLOPEDIA_ARTICLES.length})
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="px-4 py-2 rounded-lg bg-surface-container-high text-primary border border-primary/30 font-title-sm text-title-sm transition-colors cursor-pointer inline-flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-base">download</span>
            <span>Export</span>
          </button>
        </div>
      </div>

      {activeTab === 'journal' ? (
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <span className="font-title-md text-title-md text-on-surface">Zoznam pozorovacích relácií</span>
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="bg-primary text-on-primary hover:bg-primary-container font-title-sm text-title-sm py-2 px-4 rounded-lg transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-base">add</span>
              <span>Pridať záznam</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {entries.map((entry) => {
              const matchedArticle = entry.linkedArticleId
                ? ENCYCLOPEDIA_ARTICLES.find((a) => a.id === entry.linkedArticleId)
                : ENCYCLOPEDIA_ARTICLES.find((a) =>
                    normalizeTextForSearch(entry.objectName).includes(normalizeTextForSearch(a.name.sk))
                  );
              return (
                <div key={entry.id} className="bg-surface-container-low rounded-xl p-5 border border-outline-variant/20 flex flex-col justify-between gap-4 shadow-md">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="font-label-sm text-label-sm text-primary uppercase">{entry.dateLabel} · {entry.timeLabel}</span>
                      <span className="font-mono text-xs text-on-surface-variant">{'★'.repeat(entry.ratingScore)}</span>
                    </div>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface">{entry.objectName}</h3>
                    <p className="font-body-md text-body-md text-on-surface-variant">{entry.notes}</p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-outline-variant/15 text-xs text-on-surface-variant">
                    <span>{entry.siteName} · {entry.equipmentUsed}</span>
                    <div className="flex items-center gap-3">
                      {matchedArticle && (
                        <button
                          type="button"
                          onClick={() => onOpenArticle(matchedArticle)}
                          className="text-primary hover:underline uppercase font-mono cursor-pointer"
                        >
                          Encyklopédia
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteJournal(entry.id)}
                        className="text-error hover:underline uppercase font-mono cursor-pointer"
                      >
                        Zmazať
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {showAddModal && (
            <div className="fixed inset-0 bg-surface/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <form onSubmit={handleAddJournal} className="bg-surface-container rounded-2xl p-6 lg:p-8 max-w-lg w-full border border-outline-variant/30 flex flex-col gap-4 shadow-2xl">
                <div className="flex items-center justify-between">
                  <h3 className="font-headline-md text-headline-md text-on-surface">Nový záznam v denníku</h3>
                  <button type="button" onClick={() => setShowAddModal(false)} className="text-on-surface-variant hover:text-on-surface cursor-pointer">
                    <span className="material-symbols-outlined" aria-hidden="true">close</span>
                  </button>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-label-sm text-label-sm text-on-surface-variant uppercase">Názov objektu / výber z encyklopédie</label>
                  <input
                    type="text"
                    required
                    value={newObjectName}
                    onChange={(e) => {
                      setNewObjectName(e.target.value);
                      setNewLinkedArticleId(undefined);
                    }}
                    placeholder="napr. Saturn, Mesiac, M42, Andromeda..."
                    className="bg-surface-container-low border border-outline-variant/30 rounded-lg px-3.5 py-2 text-sm text-on-surface"
                  />
                  {suggestedObjects.length > 0 && !newLinkedArticleId && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {suggestedObjects.map((art) => (
                        <button
                          key={art.id}
                          type="button"
                          onClick={() => {
                            setNewObjectName(`${art.name.sk} (${art.scientificDesignation})`);
                            setNewLinkedArticleId(art.id);
                          }}
                          className="px-2.5 py-1 rounded-md bg-surface-container-lowest border border-primary/30 text-xs text-primary hover:bg-primary hover:text-on-primary transition-colors cursor-pointer"
                        >
                          {art.name.sk}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-label-sm text-label-sm text-on-surface-variant uppercase">Pozorovacie miesto</label>
                  <input
                    type="text"
                    value={newSiteName}
                    onChange={(e) => setNewSiteName(e.target.value)}
                    className="bg-surface-container-low border border-outline-variant/30 rounded-lg px-3.5 py-2 text-sm text-on-surface"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-label-sm text-label-sm text-on-surface-variant uppercase">Použitá výbava</label>
                  <input
                    type="text"
                    value={newEquipment}
                    onChange={(e) => setNewEquipment(e.target.value)}
                    className="bg-surface-container-low border border-outline-variant/30 rounded-lg px-3.5 py-2 text-sm text-on-surface"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label className="font-label-sm text-label-sm text-on-surface-variant uppercase">Seeing</label>
                    <input
                      type="text"
                      value={newSeeing}
                      onChange={(e) => setNewSeeing(e.target.value)}
                      className="bg-surface-container-low border border-outline-variant/30 rounded-lg px-3.5 py-2 text-sm text-on-surface"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-label-sm text-label-sm text-on-surface-variant uppercase">Hodnotenie (1-5)</label>
                    <select
                      value={newRating}
                      onChange={(e) => setNewRating(Number(e.target.value))}
                      className="bg-surface-container-low border border-outline-variant/30 rounded-lg px-3.5 py-2 text-sm text-on-surface"
                    >
                      <option value={5}>⭐⭐⭐⭐⭐ (Vynikajúce)</option>
                      <option value={4}>⭐⭐⭐⭐ (Veľmi dobré)</option>
                      <option value={3}>⭐⭐⭐ (Dobre)</option>
                      <option value={2}>⭐⭐ (Priemerné)</option>
                      <option value={1}>⭐ (Slabé)</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-label-sm text-label-sm text-on-surface-variant uppercase">Poznámky</label>
                  <textarea
                    rows={3}
                    value={newNotes}
                    onChange={(e) => setNewNotes(e.target.value)}
                    placeholder="Detaily pozorovania, podrobnosti..."
                    className="bg-surface-container-low border border-outline-variant/30 rounded-lg px-3.5 py-2 text-sm text-on-surface"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-3">
                  <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 rounded-lg bg-surface-container-high text-on-surface">
                    Zrušiť
                  </button>
                  <button type="submit" className="px-5 py-2 rounded-lg bg-primary text-on-primary font-semibold">
                    Uložiť záznam
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <input
                type="text"
                placeholder={`Hľadať v ${ENCYCLOPEDIA_ARTICLES.length} objektoch...`}
                value={catalogSearch}
                onChange={(e) => setCatalogSearch(e.target.value)}
                className="bg-surface-container-low border border-outline-variant/30 rounded-lg px-4 py-2 text-sm text-on-surface w-72"
              />
              <label className="flex items-center gap-2 text-sm text-on-surface cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={catalogFilterObserved}
                  onChange={(e) => setCatalogFilterObserved(e.target.checked)}
                  className="rounded border-outline text-primary focus:ring-primary w-4 h-4"
                />
                <span>Iba pozorované ({observedCount})</span>
              </label>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-on-surface-variant font-mono">Lokálne úložisko (localStorage)</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[500px] overflow-y-auto pr-2">
            {filteredArticles.slice(0, 100).map((art) => {
              const isObs = !!catalogMap[art.id]?.isObserved;
              return (
                <div key={art.id} className="bg-surface-container-low rounded-xl p-4 border border-outline-variant/20 flex items-center justify-between gap-3">
                  <div className="flex flex-col min-w-0">
                    <span className="font-label-sm text-label-sm text-primary uppercase truncate">{art.category}</span>
                    <button
                      type="button"
                      onClick={() => onOpenArticle(art)}
                      className="font-title-sm text-title-sm text-on-surface hover:text-primary text-left truncate cursor-pointer"
                    >
                      {art.name.sk}
                    </button>
                    <span className="text-xs font-mono text-on-surface-variant">{art.scientificDesignation}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleObserved(art.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
                      isObs
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {isObs ? '✓ Pozorované' : '+ Označiť'}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Backup JSON Import/Export area */}
          <div className="bg-surface-container-low rounded-xl p-6 border border-outline-variant/20 flex flex-col gap-4 mt-4">
            <h3 className="font-title-md text-title-md text-on-surface">Zálohovanie a obnovenie dát (JSON)</h3>
            <p className="font-body-md text-body-md text-on-surface-variant text-xs">
              Môžete skopírovať JSON zálohu do schránky alebo ju importovať pre obnovenie vášho denníka a katalógu.
            </p>
            <div className="flex flex-col gap-2">
              <textarea
                rows={3}
                placeholder="Vložte JSON dáta pre import..."
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                className="bg-surface-container-lowest border border-outline-variant/30 rounded-lg p-3 text-xs font-mono text-on-surface"
              />
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={handleImport}
                  className="px-4 py-2 rounded-lg bg-primary text-on-primary font-title-sm text-title-sm cursor-pointer"
                >
                  Importovať dáta
                </button>
                {importMessage && (
                  <span className={`text-xs font-mono ${importMessage.success ? 'text-primary' : 'text-error'}`}>
                    {importMessage.text}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

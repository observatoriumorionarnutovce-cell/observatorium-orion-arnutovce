import React, { useMemo, useState } from 'react';
import { ACADEMY_PRACTICAL_TASKS } from '../../data/academy/curriculum';
import { ACADEMY_STUDY_FIELDS } from '../../data/academy/fields';
import {
  ACADEMY_FORMULA_COLLECTION,
  ACADEMY_GLOSSARY_ITEMS,
  ACADEMY_LIBRARY_ITEMS,
  LibraryItemCategory,
} from '../../data/academy/libraryData';
import { pickText } from '../../data/academy/i18n';
import { AcademyLanguage, AcademySectionId } from '../../types/academy';
import { NavigateFn } from '../../types/navigation';

interface PracticalProps {
  lang: AcademyLanguage;
  completedPracticalIds: string[];
  onTogglePracticalDone: (taskId: string) => void;
  onNavigate: NavigateFn;
  onSelectAcademySection: (sec: AcademySectionId) => void;
}

export function AcademyPracticalSection({
  lang,
  completedPracticalIds,
  onTogglePracticalDone,
  onNavigate,
  onSelectAcademySection,
}: PracticalProps) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-headline-md text-2xl text-on-surface">Praktické astronomické úlohy (10)</h2>
          <p className="text-sm text-on-surface-variant mt-1">
            Prepojené priamo s hvezdnou mapou oblohy, plánovačom pozorovania, encyklopédiou 1 006 objektov, foto analyzátorom a Laboratóriom Orion.
          </p>
        </div>
        <span className="text-xs font-mono text-primary tabular-nums">
          Splnené úlohy: {completedPracticalIds.length} / {ACADEMY_PRACTICAL_TASKS.length}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {ACADEMY_PRACTICAL_TASKS.map((task, idx) => {
          const done = completedPracticalIds.includes(task.id);
          const field = ACADEMY_STUDY_FIELDS.find((f) => f.id === task.fieldId);

          return (
            <div
              key={task.id}
              className="bg-surface-container-low rounded-2xl p-6 border border-outline-variant/25 flex flex-col justify-between gap-4"
            >
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-primary font-semibold">
                    Úloha {idx + 1} · {task.difficulty}
                  </span>
                  <span className="text-electric">{field?.title.sk}</span>
                </div>
                <h3 className="font-title-md text-base text-on-surface font-semibold">
                  {pickText(task.title, lang)}
                </h3>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  {pickText(task.summary, lang)}
                </p>
                <ol className="list-decimal list-inside space-y-1 text-xs text-on-surface-variant bg-surface-container p-3 rounded-xl">
                  {task.steps.map((step, sIdx) => (
                    <li key={sIdx}>{step}</li>
                  ))}
                </ol>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-outline-variant/15">
                <button
                  type="button"
                  onClick={() => {
                    if (task.target.page === 'orion-academy' && task.target.academySection) {
                      onSelectAcademySection(task.target.academySection);
                    } else {
                      onNavigate(task.target.page, {
                        skySection: task.target.skySection,
                        observingSection: task.target.observingSection,
                      });
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container cursor-pointer"
                >
                  {pickText(task.linkedPageLabel, lang)} →
                </button>
                <button
                  type="button"
                  onClick={() => onTogglePracticalDone(task.id)}
                  className={`px-3 py-2 rounded-xl text-xs font-mono border cursor-pointer ${
                    done
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                      : 'bg-surface-container border-outline-variant/30 text-on-surface-variant'
                  }`}
                >
                  {done ? 'Splnené ✓' : 'Označiť ako splnenú'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface LibraryProps {
  lang: AcademyLanguage;
}

export function AcademyLibrarySection({ lang }: LibraryProps) {
  const [tab, setTab] = useState<'materials' | 'formulas' | 'glossary'>('materials');
  const [catFilter, setCatFilter] = useState<'all' | LibraryItemCategory>('all');
  const [search, setSearch] = useState('');

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ACADEMY_LIBRARY_ITEMS.filter((item) => {
      if (catFilter !== 'all' && item.category !== catFilter) return false;
      if (!q) return true;
      return (
        item.title.sk.toLowerCase().includes(q) ||
        item.summary.sk.toLowerCase().includes(q) ||
        item.authorOrSource.toLowerCase().includes(q)
      );
    });
  }, [catFilter, search]);

  const filteredGlossary = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ACADEMY_GLOSSARY_ITEMS.filter(
      (g) =>
        !q ||
        g.term.sk.toLowerCase().includes(q) ||
        g.definition.sk.toLowerCase().includes(q)
    );
  }, [search]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-headline-md text-2xl text-on-surface">Digitálna astronomická knižnica</h2>
          <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
            Učebnice, pracovné listy, zbierka astronomických vzorcov, slovník pojmov a overené portály NASA, ESA, ESO a SIMBAD.
          </p>
        </div>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Hľadať v knižnici, vzorcoch a pojmoch…"
          className="bg-surface-container border border-outline-variant/30 rounded-xl px-4 py-2 text-xs sm:text-sm text-on-surface w-full sm:w-72"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'materials', label: 'Učebnice, publikácie, databázy & listy' },
          { id: 'formulas', label: `Zbierka fyzikálnych vzorcov (${ACADEMY_FORMULA_COLLECTION.length})` },
          { id: 'glossary', label: `Slovník pojmov (${ACADEMY_GLOSSARY_ITEMS.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer border ${
              tab === t.id
                ? 'bg-primary text-on-primary border-primary'
                : 'bg-surface-container-low text-on-surface-variant border-outline-variant/25'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'materials' && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2 text-xs">
            {(
              [
                ['all', 'Všetko'],
                ['textbook', 'Učebnice'],
                ['study-material', 'Študijné materiály'],
                ['publication', 'Publikácie NASA/ESA/ESO'],
                ['database', 'Databázy'],
                ['worksheet', 'Pracovné listy'],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setCatFilter(k)}
                className={`px-3 py-1.5 rounded-lg font-mono cursor-pointer border ${
                  catFilter === k
                    ? 'bg-electric/15 text-electric border-electric/40'
                    : 'bg-surface-container text-on-surface-variant border-outline-variant/20'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="bg-surface-container-low rounded-2xl p-5 border border-outline-variant/25 flex flex-col justify-between gap-3"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-primary">{item.authorOrSource}</span>
                    <span className="text-electric">{item.level}</span>
                  </div>
                  <h3 className="font-title-md text-base text-on-surface font-semibold">
                    {pickText(item.title, lang)}
                  </h3>
                  <p className="text-xs text-on-surface-variant leading-relaxed">
                    {pickText(item.summary, lang)}
                  </p>
                  {item.worksheetPromptSk && (
                    <div className="bg-surface-container p-3 rounded-xl text-xs text-on-surface border border-outline-variant/20">
                      {item.worksheetPromptSk}
                    </div>
                  )}
                </div>

                {item.externalUrl ? (
                  <a
                    href={item.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-mono text-electric hover:underline pt-2 border-t border-outline-variant/15"
                  >
                    Otvoriť overený externý portál ↗
                  </a>
                ) : (
                  <span className="text-[11px] font-mono text-on-surface-variant pt-2 border-t border-outline-variant/15">
                    Interný materiál Akadémie Orion
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'formulas' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ACADEMY_FORMULA_COLLECTION.map((f) => (
            <div key={f.id} className="bg-surface-container-low p-5 rounded-2xl border border-outline-variant/25 flex flex-col gap-2">
              <span className="font-title-md text-sm text-primary font-semibold">{pickText(f.name, lang)}</span>
              <code className="bg-[#050814] text-electric px-3 py-2.5 rounded-xl font-mono text-sm border border-outline-variant/20">
                {f.formula}
              </code>
              <p className="text-xs text-on-surface-variant">{f.variablesSk}</p>
              <p className="text-[11px] text-amber-200/90">{f.noteSk}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'glossary' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredGlossary.map((g) => (
            <div key={g.id} className="bg-surface-container-low p-5 rounded-2xl border border-outline-variant/25 flex flex-col gap-1.5">
              <h3 className="font-title-md text-base text-primary font-semibold">{pickText(g.term, lang)}</h3>
              <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">{pickText(g.definition, lang)}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

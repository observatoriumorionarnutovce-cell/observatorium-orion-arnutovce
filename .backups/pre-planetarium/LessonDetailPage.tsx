import React, { useEffect, useMemo, useState } from 'react';
import { ACADEMY_COURSES, ACADEMY_LESSONS } from '../data/academyData';
import { buildLessonDepthLayers, getFieldForLesson } from '../data/academy/curriculum';
import { ACADEMY_STUDY_FIELDS } from '../data/academy/fields';
import { pickText } from '../data/academy/i18n';
import { AcademyDepthLevel, AcademyLanguage } from '../types/academy';
import { NavigateFn } from '../types/navigation';
import { calculateQuizScore } from '../utils/authValidation';
import { getLocalAcademyProgress, recordLessonQuizResult } from '../utils/academySyncService';
import { evaluateInteractiveQuizBatch, QuestionResponseValue } from '../utils/academyQuizEngine';
import { loadAcademyV2State, saveAcademyV2State } from '../utils/academyState';
import { AcademyDiagramRenderer } from '../components/academy/AcademyDiagramRenderer';
import { InteractiveQuestionCard } from '../components/academy/InteractiveQuestionCard';
import { OrionMarkdownRenderer } from '../components/ai/OrionMarkdownRenderer';
import { askOrionAiStream } from '../utils/aiAssistant';

interface LessonDetailPageProps {
  lessonId?: number;
  onNavigate: NavigateFn;
}

export function LessonDetailPage({ lessonId = 1, onNavigate }: LessonDetailPageProps) {
  const lesson = ACADEMY_LESSONS.find((l) => l.id === lessonId) || ACADEMY_LESSONS[0];
  const course = ACADEMY_COURSES.find((c) => c.id === lesson.courseId) || ACADEMY_COURSES[0];
  const fieldId = getFieldForLesson(lesson);
  const field = ACADEMY_STUDY_FIELDS.find((f) => f.id === fieldId);

  const [v2State, setV2State] = useState(() => loadAcademyV2State());
  const [depth, setDepth] = useState<AcademyDepthLevel>(v2State.defaultDepth || 'extended');
  const lang: AcademyLanguage = v2State.language || 'sk';

  const depthLayers = useMemo(
    () => buildLessonDepthLayers(lesson, v2State.ageGroup),
    [lesson, v2State.ageGroup]
  );
  const activeLayer = depthLayers[depth];

  // Legacy 3-question formal quiz state (synchronizes with completedLessonIds + quizScores)
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [showResults, setShowResults] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [quizScore, setQuizScore] = useState<number | null>(null);

  // Extended interactive practice state (multi-type questions per depth level)
  const [practiceAnswers, setPracticeAnswers] = useState<Record<string, QuestionResponseValue>>({});
  const [practiceEval, setPracticeEval] = useState<ReturnType<typeof evaluateInteractiveQuizBatch> | null>(null);

  // Orion AI Tutor state
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiAnswer, setAiAnswer] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiDepthPref, setAiDepthPref] = useState<'brief' | 'detailed' | 'expert'>('detailed');

  useEffect(() => {
    const prog = getLocalAcademyProgress();
    setIsCompleted(prog.completedLessonIds.includes(lesson.id));
    setQuizScore(prog.quizScores[lesson.id] !== undefined ? prog.quizScores[lesson.id] : null);
    setSelectedAnswers({});
    setShowResults(false);
    setPracticeAnswers({});
    setPracticeEval(null);
    setAiPrompt('');
    setAiAnswer(null);
    setIsAiLoading(false);
    setV2State(loadAcademyV2State());
  }, [lesson.id]);

  const handleAskAi = async (overridePrompt?: string) => {
    const q = (overridePrompt ?? aiPrompt).trim();
    if (!q || isAiLoading) return;
    setIsAiLoading(true);
    setAiAnswer('');
    try {
      const lessonContext = `Lekcia ${lesson.id}: ${lesson.title.sk}. Zhrnutie: ${lesson.summary.sk}. Kľúčové pojmy: ${lesson.terms.map((t) => t.term.sk).join(', ')}.`;
      const res = await askOrionAiStream({
        prompt: q,
        mode: 'teacher',
        depth: aiDepthPref,
        context: lessonContext,
        onChunk: (chunk: string) => setAiAnswer(chunk),
      });
      if (res && res.text) {
        setAiAnswer(res.text);
      }
    } catch {
      setAiAnswer('Ospravedlňujeme sa, odpoveď sa nepodarilo vygenerovať. Skúste to prosím znova.');
    } finally {
      setIsAiLoading(false);
    }
  };

  const markCompleted = () => {
    const correctIndices = lesson.quiz.map((q) => q.correctIndex);
    const { scorePct } = calculateQuizScore(selectedAnswers, correctIndices);
    setQuizScore(scorePct);

    void recordLessonQuizResult(lesson.id, scorePct).then((res) => {
      setIsCompleted(res.isCompleted);
      const curr = loadAcademyV2State();
      const prevFieldScores = curr.fieldScores[fieldId] || [];
      saveAcademyV2State({
        ...curr,
        xp: curr.xp + (curr.gamificationEnabled ? (res.isCompleted ? 40 : 15) : 0),
        fieldScores: {
          ...curr.fieldScores,
          [fieldId]: [...prevFieldScores, scorePct],
        },
      });
    });
  };

  const allAnswered = lesson.quiz.every((_, idx) => selectedAnswers[idx] !== undefined);

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col pt-4 pb-16">
      {/* Top Bar */}
      <div className="bg-surface-container-low border-b border-outline-variant/20 py-4 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onNavigate('orion-academy')}
            className="inline-flex items-center gap-2 text-on-surface-variant hover:text-primary transition-colors cursor-pointer text-sm font-medium"
          >
            <span className="material-symbols-outlined text-base">arrow_back</span>
            <span>Späť na Akadémiu Orion</span>
          </button>

          {/* 3-Level Depth Switcher */}
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Úroveň podrobnosti lekcie">
            {(['basic', 'extended', 'expert'] as AcademyDepthLevel[]).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setDepth(lvl)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono border cursor-pointer transition-colors ${
                  depth === lvl
                    ? 'bg-primary text-on-primary border-primary font-semibold'
                    : 'bg-surface-container text-on-surface-variant border-outline-variant/25 hover:text-on-surface'
                }`}
              >
                {lvl === 'basic'
                  ? '1. Základná'
                  : lvl === 'extended'
                  ? '2. Rozšírená'
                  : '3. Odborná'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Article Container */}
      <article className="max-w-5xl mx-auto px-4 sm:px-6 py-10 flex flex-col gap-9 w-full">
        {/* Header */}
        <header className="flex flex-col gap-3 border-b border-outline-variant/20 pb-7">
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono text-on-surface-variant">
            <span className="text-primary font-semibold">Lekcia {lesson.id}</span>
            <span aria-hidden="true">·</span>
            <span>{course.title[lang === 'en' ? 'en' : 'sk']}</span>
            <span aria-hidden="true">·</span>
            <span className="text-electric">{field?.title.sk}</span>
            <span aria-hidden="true">·</span>
            <span>~{activeLayer.estimatedMinutes} min štúdia</span>
          </div>
          <h1 className="font-headline-lg text-3xl sm:text-4xl text-starlight-white">
            {lesson.title[lang === 'en' ? 'en' : 'sk']}
          </h1>
          <p className="text-base sm:text-lg text-on-surface-variant leading-relaxed">
            {lesson.intro[lang === 'en' ? 'en' : 'sk']}
          </p>
        </header>

        {/* Objectives */}
        <section className="bg-surface-container-low p-6 rounded-2xl border border-outline-variant/20 flex flex-col gap-3">
          <h2 className="text-xs text-primary uppercase font-mono tracking-wider font-semibold">
            Vzdelávacie ciele
          </h2>
          <ul className="list-disc list-inside space-y-1.5 text-on-surface-variant text-sm">
            {lesson.objectives.map((obj, i) => (
              <li key={i}>{obj[lang === 'en' ? 'en' : 'sk']}</li>
            ))}
          </ul>
        </section>

        {/* Level-adapted Core Explanation */}
        <section className="flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <h2 className="font-headline-md text-xl text-on-surface">
              Výklad učiva ({depth === 'basic' ? 'Základná úroveň' : depth === 'extended' ? 'Rozšírená úroveň' : 'Odborná úroveň'})
            </h2>
          </div>
          <div className="bg-surface-container-low p-6 rounded-2xl border border-outline-variant/25 text-base leading-relaxed whitespace-pre-line text-on-surface">
            {pickText(activeLayer.explanation, lang)}
          </div>
        </section>

        {/* Diagrams & Schemas */}
        <section className="flex flex-col gap-3">
          <h2 className="font-headline-md text-xl text-on-surface">Schéma a vizualizácia javu</h2>
          <AcademyDiagramRenderer type={activeLayer.diagramType} />
          <p className="text-xs font-mono text-on-surface-variant">
            {pickText(activeLayer.diagramCaption, lang)}
          </p>
        </section>

        {/* Physical Laws & Math Formulas (Expert level / or visible summary) */}
        {depth === 'expert' && activeLayer.formulas && (
          <section className="bg-surface-container-low p-6 rounded-2xl border border-electric/30 flex flex-col gap-4">
            <h2 className="font-headline-md text-xl text-electric">Fyzikálne zákony a matematické vzorce</h2>
            {activeLayer.physicalLaws && (
              <ul className="list-disc list-inside text-sm text-on-surface-variant">
                {activeLayer.physicalLaws.map((law, i) => (
                  <li key={i}>{law}</li>
                ))}
              </ul>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activeLayer.formulas.map((f, idx) => (
                <div key={idx} className="bg-[#050814] p-4 rounded-xl border border-outline-variant/25 flex flex-col gap-1.5">
                  <span className="text-xs font-mono text-primary">{pickText(f.name, lang)}</span>
                  <code className="text-sm font-mono text-electric">{f.expression}</code>
                  <span className="text-[11px] text-on-surface-variant">{pickText(f.variables, lang)}</span>
                </div>
              ))}
            </div>
            {activeLayer.scientificSources && (
              <div className="pt-2 border-t border-outline-variant/20 text-xs flex flex-wrap gap-3">
                <span className="text-on-surface-variant font-mono">Odborné zdroje:</span>
                {activeLayer.scientificSources.map((src) => (
                  <a
                    key={src.url}
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-electric hover:underline font-mono"
                  >
                    {src.label} ↗
                  </a>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Key Terms */}
        {lesson.terms.length > 0 && (
          <section className="flex flex-col gap-4">
            <h2 className="font-headline-md text-xl text-on-surface">Odborné pojmy a vysvetlenie</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {lesson.terms.map((t, idx) => (
                <div key={idx} className="bg-surface-container-low p-4 rounded-xl border border-outline-variant/20 flex flex-col gap-1">
                  <span className="font-title-md text-primary font-semibold">{t.term.sk}</span>
                  <p className="text-xs text-on-surface-variant leading-relaxed">{t.definition.sk}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Real Astronomy Examples */}
        <section className="bg-surface-container-low p-6 rounded-2xl border border-outline-variant/25 flex flex-col gap-3">
          <h2 className="text-xs font-mono text-primary uppercase tracking-wider font-semibold">
            Príklady z reálnej astronómie
          </h2>
          {activeLayer.realExamples.map((ex, i) => (
            <p key={i} className="text-sm text-on-surface-variant leading-relaxed">
              • {pickText(ex, lang)}
            </p>
          ))}
        </section>

        {/* Practical Task */}
        <section className="bg-primary/10 border border-primary/30 p-6 rounded-2xl flex flex-col gap-3">
          <h2 className="text-xs font-mono text-primary uppercase tracking-wider font-semibold">
            Praktická úloha k lekcii
          </h2>
          <p className="text-sm text-on-surface">{lesson.practicalTask.sk}</p>
          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('aktualne-na-oblohe')}
              className="px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-semibold cursor-pointer"
            >
              Otvoriť mapu oblohy →
            </button>
            <button
              type="button"
              onClick={() => onNavigate('orion-academy')}
              className="px-4 py-2 rounded-xl bg-surface-container border border-outline-variant/30 text-xs text-on-surface cursor-pointer"
            >
              Prejsť do Laboratória Orion
            </button>
          </div>
        </section>

        {/* Interactive Multi-type Practice Questions */}
        <section className="flex flex-col gap-4">
          <h2 className="font-headline-md text-xl text-on-surface">
            Interaktívne úlohy podľa úrovne ({activeLayer.practiceQuestions.length})
          </h2>
          {activeLayer.practiceQuestions.map((q, idx) => (
            <InteractiveQuestionCard
              key={q.id}
              question={q}
              index={idx}
              lang={lang}
              value={practiceAnswers[q.id]}
              evaluation={practiceEval?.results[q.id]}
              disabled={Boolean(practiceEval)}
              onChange={(val) => setPracticeAnswers((prev) => ({ ...prev, [q.id]: val }))}
            />
          ))}
          <div className="flex items-center gap-3">
            {!practiceEval ? (
              <button
                type="button"
                onClick={() =>
                  setPracticeEval(
                    evaluateInteractiveQuizBatch(activeLayer.practiceQuestions, practiceAnswers, lang)
                  )
                }
                className="px-5 py-2.5 rounded-xl bg-electric text-on-primary text-xs font-semibold cursor-pointer"
              >
                Skontrolovať interaktívne úlohy
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setPracticeEval(null);
                  setPracticeAnswers({});
                }}
                className="px-4 py-2 rounded-xl bg-surface-container border border-outline-variant/30 text-xs cursor-pointer"
              >
                Resetovať cvičenie ({practiceEval.scorePct} %)
              </button>
            )}
          </div>
        </section>

        {/* Summary */}
        <section className="bg-surface-container-low p-6 rounded-2xl border border-outline-variant/20 flex flex-col gap-2">
          <h2 className="text-xs text-primary uppercase font-mono tracking-wider font-semibold">Zhrnutie lekcie</h2>
          <p className="text-sm text-on-surface-variant">{lesson.summary.sk}</p>
        </section>

        {/* Orion AI Tutor Section */}
        <section className="bg-surface-container-low p-6 rounded-2xl border border-electric/30 flex flex-col gap-4 shadow-lg shadow-black/20">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant/20 pb-4">
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-electric text-2xl">school</span>
              <div>
                <h2 className="font-headline-md text-xl text-starlight-white font-semibold">
                  Orion AI Učiteľ (Lektor k lekcii)
                </h2>
                <p className="text-xs text-on-surface-variant">
                  Opýtajte sa na čokoľvek z tejto témy, požiadajte o jednoduchšie vysvetlenie alebo pomoc k testu
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 bg-[#050814] p-1 rounded-lg border border-outline-variant/20 text-xs">
              <span className="text-[11px] text-on-surface-variant px-1.5 font-mono">Úroveň výkladu:</span>
              {(['brief', 'detailed', 'expert'] as const).map((pref) => (
                <button
                  key={pref}
                  type="button"
                  onClick={() => setAiDepthPref(pref)}
                  className={`px-2.5 py-1 rounded text-xs transition-colors cursor-pointer ${
                    aiDepthPref === pref
                      ? 'bg-electric text-on-primary font-semibold'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {pref === 'brief' ? 'Zjednodušená' : pref === 'detailed' ? 'Štandardná' : 'Odborná'}
                </button>
              ))}
            </div>
          </div>

          {/* Quick suggested prompt chips */}
          <div className="flex flex-wrap gap-2 text-xs">
            <button
              type="button"
              disabled={isAiLoading}
              onClick={() => {
                const prompt = `Vysvetli tému "${lesson.title.sk}" jednoduchými slovami pre začínajúceho astronóma.`;
                setAiPrompt(prompt);
                void handleAskAi(prompt);
              }}
              className="px-3 py-1.5 rounded-lg bg-surface-container border border-outline-variant/25 text-on-surface hover:border-electric hover:text-electric transition-colors cursor-pointer disabled:opacity-50"
            >
              💡 Zjednodušiť vysvetlenie
            </button>
            <button
              type="button"
              disabled={isAiLoading}
              onClick={() => {
                const prompt = `Aké sú kľúčové fyzikálne a matematické vzorce súvisiace s témou "${lesson.title.sk}"?`;
                setAiPrompt(prompt);
                void handleAskAi(prompt);
              }}
              className="px-3 py-1.5 rounded-lg bg-surface-container border border-outline-variant/25 text-on-surface hover:border-electric hover:text-electric transition-colors cursor-pointer disabled:opacity-50"
            >
              📐 Fyzikálny a matematický princíp
            </button>
            <button
              type="button"
              disabled={isAiLoading}
              onClick={() => {
                const prompt = `Ako môžem pozorovať javy z lekcie "${lesson.title.sk}" teleskopom Bresser Spica 130/650 EQ3 z lokality Arnutovce?`;
                setAiPrompt(prompt);
                void handleAskAi(prompt);
              }}
              className="px-3 py-1.5 rounded-lg bg-surface-container border border-outline-variant/25 text-on-surface hover:border-electric hover:text-electric transition-colors cursor-pointer disabled:opacity-50"
            >
              🔭 Pozorovanie v Arnutovciach
            </button>
            <button
              type="button"
              disabled={isAiLoading}
              onClick={() => {
                const prompt = `Poraď mi, na čo sa mám sústrediť v záverečnom teste tejto lekcie bez prezradenia priamych odpovedí.`;
                setAiPrompt(prompt);
                void handleAskAi(prompt);
              }}
              className="px-3 py-1.5 rounded-lg bg-surface-container border border-outline-variant/25 text-on-surface hover:border-electric hover:text-electric transition-colors cursor-pointer disabled:opacity-50"
            >
              🎯 Pomoc pred testom (bez spoilerov)
            </button>
          </div>

          {/* Prompt input and submit */}
          <div className="flex gap-2">
            <input
              type="text"
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  void handleAskAi();
                }
              }}
              placeholder={`Opýtajte sa lektora Orion AI na čokoľvek k téme: ${lesson.title.sk}...`}
              className="flex-1 bg-[#050814] border border-outline-variant/30 rounded-xl px-4 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:border-electric"
              disabled={isAiLoading}
            />
            <button
              type="button"
              disabled={isAiLoading || !aiPrompt.trim()}
              onClick={() => void handleAskAi()}
              className="px-5 py-2.5 rounded-xl bg-electric text-on-primary font-semibold text-xs transition-colors cursor-pointer disabled:opacity-40 inline-flex items-center gap-1.5"
            >
              {isAiLoading ? (
                <>
                  <span className="material-symbols-outlined text-sm animate-spin">sync</span>
                  <span>Odpovedám...</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-sm">send</span>
                  <span>Opýtať sa</span>
                </>
              )}
            </button>
          </div>

          {/* AI Response Box */}
          {aiAnswer !== null && (
            <div className="bg-[#050814] p-5 rounded-xl border border-electric/40 flex flex-col gap-2 mt-1">
              <div className="flex items-center justify-between text-xs font-mono text-electric border-b border-outline-variant/15 pb-2">
                <span className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-base">smart_toy</span>
                  <span>Odpoveď lektora Orion AI</span>
                </span>
                <button
                  type="button"
                  onClick={() => setAiAnswer(null)}
                  className="text-on-surface-variant hover:text-rose-400 cursor-pointer"
                  title="Zavrieť odpoveď"
                >
                  ✕
                </button>
              </div>
              <div className="pt-1">
                {aiAnswer ? (
                  <OrionMarkdownRenderer text={aiAnswer} onNavigate={onNavigate} compact />
                ) : (
                  <p className="text-sm text-on-surface-variant">Generujem pedagogickú odpoveď...</p>
                )}
              </div>
            </div>
          )}
        </section>

        {/* Final Lesson Evaluation Test (Records completion) */}
        <section className="flex flex-col gap-6 pt-6 border-t border-outline-variant/20">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-headline-md text-2xl text-on-surface">Záverečný test lekcie</h2>
            {isCompleted && (
              <span className="text-xs font-mono text-emerald-400 font-semibold">
                Lekcia úspešne splnená (≥ 70 %) ✓
              </span>
            )}
          </div>

          {quizScore !== null && (
            <div
              className={`p-4 rounded-xl border text-xs font-mono tabular-nums ${
                quizScore >= 70
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
              }`}
            >
              Najlepšia úspešnosť v teste: {quizScore} % · {quizScore >= 70 ? 'Splnené' : 'Na splnenie je potrebných ≥ 70 %'}
            </div>
          )}

          <div className="flex flex-col gap-5">
            {lesson.quiz.map((q, qIndex) => {
              const userChoice = selectedAnswers[qIndex];
              const isCorrect = userChoice === q.correctIndex;
              return (
                <div key={qIndex} className="bg-surface-container-low p-5 rounded-2xl border border-outline-variant/25 flex flex-col gap-3">
                  <span className="text-xs font-mono text-primary">Testová otázka {qIndex + 1}</span>
                  <h3 className="font-title-md text-base text-on-surface font-semibold">{q.question.sk}</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {q.options.map((opt, optIndex) => {
                      const isSelected = userChoice === optIndex;
                      let cls = 'bg-surface-container border-outline-variant/20 text-on-surface hover:bg-surface-container-high';
                      if (showResults) {
                        if (optIndex === q.correctIndex) cls = 'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-semibold';
                        else if (isSelected) cls = 'bg-rose-500/20 border-rose-500 text-rose-300';
                      } else if (isSelected) {
                        cls = 'bg-primary/20 border-primary text-primary font-medium';
                      }
                      return (
                        <button
                          key={optIndex}
                          type="button"
                          disabled={showResults}
                          onClick={() => setSelectedAnswers((p) => ({ ...p, [qIndex]: optIndex }))}
                          className={`p-3.5 rounded-xl border text-left text-sm cursor-pointer ${cls}`}
                        >
                          {opt.sk}
                        </button>
                      );
                    })}
                  </div>
                  {showResults && (
                    <div
                      className={`p-4 rounded-xl text-xs border flex flex-col gap-1 ${
                        isCorrect ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200' : 'bg-rose-500/10 border-rose-500/30 text-rose-200'
                      }`}
                    >
                      <span className="font-semibold">
                        {isCorrect
                          ? 'Správna odpoveď!'
                          : `Nesprávna odpoveď. Správne riešenie: ${q.options[q.correctIndex].sk}`}
                      </span>
                      <p>{q.explanation.sk}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            {!showResults ? (
              <button
                type="button"
                disabled={!allAnswered}
                onClick={() => {
                  setShowResults(true);
                  markCompleted();
                }}
                className="px-6 py-3 rounded-xl bg-primary text-on-primary font-semibold text-sm disabled:opacity-45 cursor-pointer"
              >
                Vyhodnotiť záverečný test
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowResults(false);
                    setSelectedAnswers({});
                  }}
                  className="px-5 py-2.5 rounded-xl bg-surface-container border border-outline-variant/25 text-xs font-semibold cursor-pointer"
                >
                  Opakovať test
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const nextLesson = ACADEMY_LESSONS.find((l) => l.id === lesson.id + 1);
                    if (nextLesson) {
                      onNavigate('lesson-detail', { lessonId: nextLesson.id });
                    } else {
                      onNavigate('orion-academy');
                    }
                  }}
                  className="px-6 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-semibold cursor-pointer"
                >
                  Odporúčané pokračovanie →
                </button>
              </div>
            )}
          </div>
        </section>
      </article>
    </div>
  );
}

import React, { useRef, useState } from 'react';
import { ACADEMY_COURSES } from '../../data/academyData';
import { ACADEMY_STUDY_FIELDS } from '../../data/academy/fields';
import {
  ACADEMY_UI,
  getAvailableAcademyLanguages,
  pickText,
} from '../../data/academy/i18n';
import { WeatherState } from '../../data/observatoryData';
import { NavigateFn } from '../../types/navigation';
import {
  AcademyAgeGroup,
  AcademyDepthLevel,
  AcademyLanguage,
  AcademyResearchProject,
  AcademyStudyPace,
  AcademyV2State,
} from '../../types/academy';
import { AcademyDashboardStats, evaluateAcademyBadges } from '../../utils/academyLogic';
import { askOrionAiStream, ChatMessage, TeacherMode } from '../../utils/aiAssistant';
import {
  ORION_AI_MODES,
  OrionAiMode,
  ParsedDataSummary,
  TeacherDepthPreference,
} from '../../utils/orionAiKnowledge';
import {
  prepareDataAttachment,
  prepareImageAttachment,
  PreparedImageAttachment,
} from '../../utils/orionAiAttachments';
import { openCookiePreferences } from '../../utils/cookieConsent';
import { getStudentRankFromXp } from '../../utils/academyState';
import { OrionMarkdownRenderer } from '../ai/OrionMarkdownRenderer';

/* ---------------- 9. AI UČITEĽ ---------------- */
interface AITeacherProps {
  weather?: WeatherState;
  v2State: AcademyV2State;
  onNavigate?: NavigateFn;
}

export function AcademyAITeacherSection({ weather, v2State, onNavigate }: AITeacherProps) {
  const [aiMode, setAiMode] = useState<OrionAiMode>('teacher');
  const [teacherSubMode, setTeacherSubMode] = useState<TeacherMode>('explain');
  const [depth, setDepth] = useState<TeacherDepthPreference>(
    v2State.defaultDepth === 'basic'
      ? 'brief'
      : v2State.defaultDepth === 'expert'
      ? 'expert'
      : 'detailed'
  );
  const [enableWebGrounding, setEnableWebGrounding] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [attachedImage, setAttachedImage] = useState<PreparedImageAttachment | null>(null);
  const [attachedData, setAttachedData] = useState<ParsedDataSummary | null>(null);

  const [history, setHistory] = useState<ChatMessage[]>([
    {
      id: 'init-teacher',
      sender: 'assistant',
      mode: 'teacher',
      isAiGenerated: false,
      timestamp: new Date().toLocaleTimeString('sk-SK', { hour: '2-digit', minute: '2-digit' }),
      text: 'Vitajte u **AI učiteľa Akadémie Orion**. Prepínajte medzi **7 odbornými režimami** (Učiteľ, Astronóm, Vedec, Výpočtár, Pozorovateľ, Analytik, Sprievodca encyklopédiou), vyžiadajte si lekciu alebo cvičný kvíz, overte vlastnú odpoveď alebo nahrajte astrofotografiu či CSV dáta.',
    },
  ]);

  const abortRef = useRef<AbortController | null>(null);
  const imgInputRef = useRef<HTMLInputElement | null>(null);
  const dataInputRef = useRef<HTMLInputElement | null>(null);

  const TEACHER_SUBTOOLS: { id: TeacherMode; label: string; samplePrompt: string }[] = [
    { id: 'explain', label: 'Mini-lekcia & výklad', samplePrompt: 'Vysvetli, ako vzniká polárna žiara a aká je úloha slnečného vetra.' },
    { id: 'quiz-gen', label: 'Vytvoriť cvičný test', samplePrompt: 'Vytvor krátky cvičný test na tému H-R diagram a vývoj hviezd.' },
    { id: 'wrong-answer', label: 'Kontrola odpovede & oprava chyby', samplePrompt: 'Prečo nie je správne povedať, že svetelný rok je jednotka času?' },
    { id: 'study-plan', label: 'Študijný plán', samplePrompt: 'Zostav mi 4-týždňový študijný plán pre odbor Exoplanéty a Astrobiológia.' },
  ];

  const handleStop = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setLoading(false);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleImagePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErrorBanner(null);
    try {
      const prep = await prepareImageAttachment(file);
      setAttachedImage(prep);
      setAiMode('analyst');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Obrázok sa nepodarilo načítať.');
    }
  };

  const handleDataPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErrorBanner(null);
    try {
      const parsed = await prepareDataAttachment(file);
      setAttachedData(parsed);
      setAiMode('analyst');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Dátový súbor sa nepodarilo načítať.');
    }
  };

  const submitQuestion = async (overridePrompt?: string) => {
    const raw = (overridePrompt ?? prompt).trim();
    const q =
      raw ||
      (attachedImage
        ? `Analyzuj túto astrofotografiu (${attachedImage.fileName}).`
        : attachedData
        ? `Analyzuj tento dátový súbor (${attachedData.fileName}).`
        : '');
    if (!q || loading) return;

    if (!overridePrompt) setPrompt('');
    setErrorBanner(null);

    const pendingImg = attachedImage;
    const pendingData = attachedData;
    setAttachedImage(null);
    setAttachedData(null);

    const nowTime = new Date().toLocaleTimeString('sk-SK', { hour: '2-digit', minute: '2-digit' });
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: q,
      timestamp: nowTime,
      isAiGenerated: false,
      mode: aiMode,
      imageDataUrl: pendingImg?.dataUrl,
      dataSummary: pendingData || undefined,
    };

    const assistantId = `t-${Date.now() + 1}`;
    const placeholder: ChatMessage = {
      id: assistantId,
      sender: 'assistant',
      text: 'Pripravujem odbornú odpoveď…',
      timestamp: nowTime,
      isAiGenerated: false,
      mode: aiMode,
    };

    const convHistory = history
      .filter((m) => m.id !== 'init-teacher')
      .slice(-8)
      .map((m) => ({ role: m.sender, text: m.text }));

    setHistory((h) => [...h, userMsg, placeholder]);
    setLoading(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const ctx = `Veková skupina: ${v2State.ageGroup}, Predvolená úroveň: ${v2State.defaultDepth}, Vybrané odbory: ${v2State.selectedFieldIds.join(', ')}`;
      const effectiveMode = aiMode === 'teacher' && teacherSubMode !== 'explain' ? teacherSubMode : aiMode;
      const res = await askOrionAiStream({
        prompt: q,
        mode: effectiveMode,
        depth,
        context: ctx,
        weather,
        history: convHistory,
        imageBase64: pendingImg?.base64,
        imageMimeType: pendingImg?.mimeType,
        imageMetrics: pendingImg?.metrics,
        dataSummary: pendingData,
        enableWebGrounding,
        signal: controller.signal,
        onChunk: (acc) => {
          setHistory((h) =>
            h.map((m) => (m.id === assistantId ? { ...m, text: acc, isAiGenerated: true } : m))
          );
        },
      });

      setHistory((h) =>
        h.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                text: res.text,
                isAiGenerated: res.isAi,
                mode: res.mode,
                sources: res.sources,
                encyclopediaMatches: res.encyclopediaMatches,
                navLinks: res.navLinks,
                calculation: res.calculation,
                aborted: res.aborted,
                timestamp: new Date().toLocaleTimeString('sk-SK', {
                  hour: '2-digit',
                  minute: '2-digit',
                }),
              }
            : m
        )
      );
    } catch {
      setErrorBanner('Spojenie so serverom Orion AI zlyhalo.');
      setHistory((h) =>
        h.map((m) =>
          m.id === assistantId
            ? { ...m, text: 'Nepodarilo sa načítať odpoveď. Skúste to prosím znova.', isAiGenerated: false }
            : m
        )
      );
    } finally {
      abortRef.current = null;
      setLoading(false);
    }
  };

  const activeModeMeta = ORION_AI_MODES.find((m) => m.id === aiMode) || ORION_AI_MODES[1];
  const samplePrompt =
    aiMode === 'teacher'
      ? TEACHER_SUBTOOLS.find((t) => t.id === teacherSubMode)?.samplePrompt || activeModeMeta.samplePromptSk
      : activeModeMeta.samplePromptSk;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1.5">
          <h2 className="font-headline-md text-2xl text-on-surface">
            Orion AI učiteľ a vedecký asistent
          </h2>
          <p className="text-sm text-on-surface-variant max-w-3xl">
            Prepojené s učebnými osnovami Akadémie Orion, Encyklopédiou 1 006 objektov, deterministickými výpočtami aj analýzou astrofotografií a CSV dát.
          </p>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-mono text-on-surface-variant cursor-pointer">
          <input
            type="checkbox"
            checked={enableWebGrounding}
            onChange={(e) => setEnableWebGrounding(e.target.checked)}
            className="accent-primary"
          />
          <span>Overovať na webe (NASA/ESA)</span>
        </label>
      </div>

      {/* 7 Modes Selector */}
      <div className="flex flex-wrap gap-2">
        {ORION_AI_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setAiMode(m.id)}
            title={m.shortDescSk}
            className={`px-3 py-1.5 rounded-xl text-xs font-mono border flex items-center gap-1.5 cursor-pointer ${
              aiMode === m.id
                ? 'bg-primary text-on-primary border-primary font-semibold'
                : 'bg-surface-container-low text-on-surface-variant border-outline-variant/25 hover:text-on-surface'
            }`}
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[15px]">{m.icon}</span>
            <span>{m.labelSk}</span>
          </button>
        ))}
      </div>

      {/* Teacher Sub-tools & Depth when in teacher mode */}
      {aiMode === 'teacher' && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-surface-container-low/70 p-3 rounded-xl border border-outline-variant/20">
          <div className="flex flex-wrap gap-1.5">
            {TEACHER_SUBTOOLS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTeacherSubMode(t.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono border cursor-pointer ${
                  teacherSubMode === t.id
                    ? 'bg-electric/20 border-electric text-electric font-semibold'
                    : 'bg-surface-container border-outline-variant/20 text-on-surface-variant'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 text-xs font-mono">
            <span className="text-on-surface-variant">Hĺbka výkladu:</span>
            {(['brief', 'detailed', 'expert'] as TeacherDepthPreference[]).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDepth(d)}
                className={`px-2 py-0.5 rounded border cursor-pointer ${
                  depth === d
                    ? 'bg-primary/20 border-primary text-primary font-semibold'
                    : 'border-outline-variant/25 text-on-surface-variant'
                }`}
              >
                {d === 'brief' ? 'Stručná' : d === 'detailed' ? 'Podrobná' : 'Odborná'}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="bg-surface-container-low rounded-2xl border border-outline-variant/25 p-4 sm:p-5 flex flex-col gap-4">
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="text-on-surface-variant font-mono">Rýchly vzorový dotaz:</span>
          <button
            type="button"
            onClick={() => void submitQuestion(samplePrompt)}
            className="text-electric hover:underline cursor-pointer text-left"
          >
            „{samplePrompt}“
          </button>
        </div>

        {errorBanner && (
          <div className="p-2.5 rounded-xl bg-rose-950/60 border border-rose-500/35 text-rose-200 text-xs">
            {errorBanner}
          </div>
        )}

        <div className="max-h-[460px] overflow-y-auto flex flex-col gap-3 pr-1">
          {history.map((msg) => (
            <div
              key={msg.id}
              className={`p-4 rounded-xl text-sm leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-primary/15 border border-primary/30 text-on-surface self-end max-w-[88%]'
                  : 'bg-surface-container border border-outline-variant/20 text-on-surface self-start max-w-[94%]'
              }`}
            >
              <div className="flex items-center justify-between gap-3 text-[10px] font-mono text-on-surface-variant mb-1.5">
                <span>
                  {msg.sender === 'user'
                    ? 'Študent'
                    : msg.isAiGenerated
                    ? 'Orion AI (Gemini server)'
                    : 'Lokálny odborný modul (offline báza)'}
                </span>
                {msg.sender === 'assistant' && msg.id !== 'init-teacher' && (
                  <button
                    type="button"
                    onClick={() => void handleCopy(msg.id, msg.text)}
                    className="hover:text-primary cursor-pointer"
                  >
                    {copiedId === msg.id ? 'Skopírované ✓' : 'Kopírovať'}
                  </button>
                )}
              </div>
              {msg.imageDataUrl && (
                <img
                  src={msg.imageDataUrl}
                  alt="Priložená snímka"
                  className="max-h-40 rounded-lg mb-2 object-cover"
                />
              )}
              {msg.sender === 'user' ? (
                <span className="whitespace-pre-line">{msg.text}</span>
              ) : (
                <OrionMarkdownRenderer
                  text={msg.text}
                  sources={msg.sources}
                  encyclopediaMatches={msg.encyclopediaMatches}
                  navLinks={msg.navLinks}
                  onNavigate={onNavigate}
                />
              )}
            </div>
          ))}
        </div>

        {(attachedImage || attachedData) && (
          <div className="flex flex-wrap gap-2 text-xs">
            {attachedImage && (
              <span className="px-2.5 py-1 rounded-lg bg-primary/15 border border-primary/35 text-primary">
                Obrázok: {attachedImage.fileName}
              </span>
            )}
            {attachedData && (
              <span className="px-2.5 py-1 rounded-lg bg-electric/15 border border-electric/35 text-electric">
                Dáta: {attachedData.fileName} ({attachedData.rowCount} r.)
              </span>
            )}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submitQuestion();
          }}
          className="flex flex-wrap sm:flex-nowrap gap-2 pt-2 border-t border-outline-variant/20"
        >
          <input
            ref={imgInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleImagePick}
            className="hidden"
          />
          <input
            ref={dataInputRef}
            type="file"
            accept=".csv,.tsv,.json,.txt"
            onChange={handleDataPick}
            className="hidden"
          />
          <button
            type="button"
            title="Nahrať astrofotografiu"
            aria-label="Nahrať astrofotografiu"
            onClick={() => imgInputRef.current?.click()}
            className="px-3 py-2.5 rounded-xl bg-surface-container border border-outline-variant/35 hover:border-primary text-on-surface-variant hover:text-primary cursor-pointer"
          >
            <span className="material-symbols-outlined text-lg">add_a_photo</span>
          </button>
          <button
            type="button"
            title="Nahrať CSV/JSON dáta"
            aria-label="Nahrať dátový súbor"
            onClick={() => dataInputRef.current?.click()}
            className="px-3 py-2.5 rounded-xl bg-surface-container border border-outline-variant/35 hover:border-electric text-on-surface-variant hover:text-electric cursor-pointer"
          >
            <span className="material-symbols-outlined text-lg">upload_file</span>
          </button>
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Položte astronomickú otázku, príklad na výpočet alebo požiadavku na test…"
            className="flex-1 min-w-[200px] bg-surface-container border border-outline-variant/35 rounded-xl px-4 py-2.5 text-sm text-on-surface"
          />
          {loading ? (
            <button
              type="button"
              onClick={handleStop}
              className="px-5 py-2.5 rounded-xl bg-rose-600 text-white hover:bg-rose-500 font-semibold text-sm cursor-pointer"
            >
              Zastaviť
            </button>
          ) : (
            <button
              type="submit"
              disabled={!prompt.trim() && !attachedImage && !attachedData}
              className="px-5 py-2.5 rounded-xl bg-primary text-on-primary font-semibold text-sm disabled:opacity-50 cursor-pointer"
            >
              Odoslať
            </button>
          )}
        </form>
      </div>
    </div>
  );
}

/* ---------------- 10. VEDECKÉ PROJEKTY ---------------- */
interface ProjectsProps {
  v2State: AcademyV2State;
  onSaveProject: (proj: Omit<AcademyResearchProject, 'updatedAtIso'>) => void;
}

export function AcademyProjectsSection({ v2State, onSaveProject }: ProjectsProps) {
  const [title, setTitle] = useState('');
  const [fieldId, setFieldId] = useState('vedecky-vyskum');
  const [hypothesis, setHypothesis] = useState('');
  const [methodology, setMethodology] = useState('');
  const [observations, setObservations] = useState('');
  const [measurements, setMeasurements] = useState('');
  const [conclusion, setConclusion] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSaveProject({
      id: `proj-${Date.now()}`,
      title: title.trim(),
      fieldId,
      hypothesis: hypothesis.trim() || 'Testovateľná hypotéza bude doplnená po prvých meraniach.',
      methodology: methodology.trim() || 'Pozorovanie cez Bresser Spica 130/650 alebo simulácia v Laboratóriu Orion.',
      observations: observations.trim(),
      measurements: measurements.trim(),
      conclusion: conclusion.trim(),
      status: conclusion.trim() ? 'dokonceny' : 'prebieha',
    });
    setTitle('');
    setHypothesis('');
    setMethodology('');
    setObservations('');
    setMeasurements('');
    setConclusion('');
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="font-headline-md text-2xl text-on-surface">Vedecké projekty a občianska veda</h2>
        <p className="text-sm text-on-surface-variant mt-1">
          Navrhujte a dokumentujte vlastné výskumné projekty s jasnou hypotézou, metódou, nameranými dátami a záverom.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-surface-container-low rounded-2xl p-6 border border-outline-variant/25 grid grid-cols-1 md:grid-cols-2 gap-4"
      >
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Názov projektu (napr. Meranie kráterových tieňov pri prvej štvrti)…"
          className="bg-surface-container border border-outline-variant/30 rounded-xl px-4 py-2.5 text-sm text-on-surface"
          required
        />
        <select
          value={fieldId}
          onChange={(e) => setFieldId(e.target.value)}
          className="bg-surface-container border border-outline-variant/30 rounded-xl px-4 py-2.5 text-sm text-on-surface"
        >
          {ACADEMY_STUDY_FIELDS.map((f) => (
            <option key={f.id} value={f.id}>
              {f.title.sk}
            </option>
          ))}
        </select>
        <textarea
          rows={2}
          value={hypothesis}
          onChange={(e) => setHypothesis(e.target.value)}
          placeholder="Vedecká hypotéza (čo testujete a prečo)…"
          className="bg-surface-container border border-outline-variant/30 rounded-xl p-3 text-xs sm:text-sm text-on-surface"
        />
        <textarea
          rows={2}
          value={methodology}
          onChange={(e) => setMethodology(e.target.value)}
          placeholder="Metodika & prístroj (napr. 130/650 + 10 mm okulár alebo simulátor v Laboratóriu)…"
          className="bg-surface-container border border-outline-variant/30 rounded-xl p-3 text-xs sm:text-sm text-on-surface"
        />
        <textarea
          rows={2}
          value={measurements}
          onChange={(e) => setMeasurements(e.target.value)}
          placeholder="Namerané dáta a neistoty (napr. 5 sérií meraní, rozptyl ±2%)…"
          className="bg-surface-container border border-outline-variant/30 rounded-xl p-3 text-xs sm:text-sm text-on-surface"
        />
        <textarea
          rows={2}
          value={conclusion}
          onChange={(e) => setConclusion(e.target.value)}
          placeholder="Priebežný alebo finálny vedecký záver…"
          className="bg-surface-container border border-outline-variant/30 rounded-xl p-3 text-xs sm:text-sm text-on-surface"
        />
        <div className="md:col-span-2 flex justify-end">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-primary text-on-primary font-semibold text-sm cursor-pointer"
          >
            Uložiť vedecký projekt
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {v2State.projects.length === 0 ? (
          <p className="text-xs text-on-surface-variant">Zatiaľ nemáte uložený žiadny vlastný výskumný projekt.</p>
        ) : (
          v2State.projects.map((p) => (
            <div key={p.id} className="bg-surface-container-low p-5 rounded-2xl border border-outline-variant/25 flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-primary">{ACADEMY_STUDY_FIELDS.find((f) => f.id === p.fieldId)?.title.sk}</span>
                <span className="text-electric uppercase">{p.status}</span>
              </div>
              <h3 className="font-title-md text-base font-semibold text-on-surface">{p.title}</h3>
              <p className="text-xs text-on-surface-variant"><strong>Hypotéza:</strong> {p.hypothesis}</p>
              {p.measurements && <p className="text-xs text-on-surface-variant"><strong>Dáta:</strong> {p.measurements}</p>}
              {p.conclusion && <p className="text-xs text-emerald-300"><strong>Záver:</strong> {p.conclusion}</p>}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/* ---------------- 11. CERTIFIKÁTY ---------------- */
interface CertificatesProps {
  lang: AcademyLanguage;
  v2State: AcademyV2State;
  stats: AcademyDashboardStats;
  onGenerateCertificate: (params: {
    holderName: string;
    titleSk: string;
    titleEn: string;
    scopeType: 'course' | 'field' | 'program' | 'academy';
    scopeId: string;
    scorePct: number;
  }) => void;
}

export function AcademyCertificatesSection({
  lang,
  v2State,
  stats,
  onGenerateCertificate,
}: CertificatesProps) {
  const [holderName, setHolderName] = useState(v2State.learnerName || 'Študent Akadémie Orion');
  const [selectedScope, setSelectedScope] = useState<string>('comprehensive');

  const handleIssue = () => {
    const compBest =
      v2State.examHistory.find((e) => e.examId === 'exam-comprehensive' && e.passed)?.scorePct ??
      (stats.finalExamPassed && stats.finalExamScore ? stats.finalExamScore : null);

    if (selectedScope === 'comprehensive') {
      const score = compBest ?? (stats.averageScorePct >= 70 && stats.completedLessonsCount >= 5 ? stats.averageScorePct : 0);
      if (score < 70) {
        onGenerateCertificate({
          holderName,
          titleSk: 'Komplexný program Akadémie Orion',
          titleEn: 'Orion Academy Comprehensive Program',
          scopeType: 'academy',
          scopeId: 'comprehensive',
          scorePct: score,
        });
        return;
      }
      onGenerateCertificate({
        holderName,
        titleSk: 'Komplexný program Akadémie Orion',
        titleEn: 'Orion Academy Comprehensive Program',
        scopeType: 'academy',
        scopeId: 'comprehensive',
        scorePct: score,
      });
      return;
    }

    const course = ACADEMY_COURSES.find((c) => `course-${c.id}` === selectedScope);
    if (course) {
      const courseExamBest = v2State.examHistory.find((e) => e.examId === `exam-course-${course.id}` && e.passed)?.scorePct || 0;
      onGenerateCertificate({
        holderName,
        titleSk: `Kurz ${course.id}: ${course.title.sk}`,
        titleEn: `Course ${course.id}: ${course.title.en}`,
        scopeType: 'course',
        scopeId: `course-${course.id}`,
        scorePct: courseExamBest,
      });
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="bg-amber-500/10 border border-amber-500/35 rounded-2xl p-5 text-xs sm:text-sm text-amber-200 leading-relaxed">
        <strong>Dôležité upozornenie:</strong> {pickText(ACADEMY_UI.certificateDisclaimer, lang)}
      </div>

      <div className="bg-surface-container-low rounded-2xl p-6 border border-outline-variant/25 flex flex-col gap-4">
        <h2 className="font-headline-md text-xl text-on-surface">Vydanie a tlač digitálneho certifikátu</h2>
        <div className="grid grid-cols-1 md:grid-cols-[1fr_1.45fr_auto] gap-4 items-end">
          <label className="flex flex-col gap-1 text-xs font-mono text-on-surface-variant min-w-0">
            Meno študenta na certifikáte
            <input
              type="text"
              value={holderName}
              onChange={(e) => setHolderName(e.target.value)}
              className="w-full bg-surface-container border border-outline-variant/30 rounded-xl px-3 py-2.5 text-sm text-on-surface"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-mono text-on-surface-variant min-w-0">
            Skúška / kurz na osvedčenie
            <select
              value={selectedScope}
              onChange={(e) => setSelectedScope(e.target.value)}
              className="w-full bg-surface-container border border-outline-variant/30 rounded-xl px-3 py-2.5 text-sm text-on-surface"
            >
              <option value="comprehensive">Komplexná skúška Akadémie Orion (min. 70 %)</option>
              {ACADEMY_COURSES.map((c) => (
                <option key={c.id} value={`course-${c.id}`}>
                  Kurz {c.id}: {c.title.sk} (min. 70 %)
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={handleIssue}
            className="px-5 py-2.5 rounded-xl bg-primary text-on-primary font-semibold text-sm hover:bg-primary-container cursor-pointer"
          >
            Vygenerovať interný certifikát
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5">
        {v2State.certificates.length === 0 ? (
          <p className="text-xs text-on-surface-variant">
            Zatiaľ nemáte vydaný žiadny certifikát. Zložte v sekcii „Testy a skúšky“ komplexnú skúšku alebo skúšku vybraného kurzu aspoň na 70 % a následne ho tu vygenerujte.
          </p>
        ) : (
          v2State.certificates.map((cert) => (
            <div
              key={cert.id}
              className="print-rules-card bg-[#070b18] rounded-2xl p-6 sm:p-8 border-2 border-primary/45 flex flex-col gap-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-primary">
                <span>OBSERVATÓRIUM ORION – ARNUTOVCE · AKADÉMIA ORION</span>
                <span>Kód: {cert.code}</span>
              </div>
              <h3 className="font-headline-md text-2xl sm:text-3xl text-starlight-white">
                Interný vzdelávací certifikát
              </h3>
              <p className="text-sm text-on-surface-variant">
                Týmto potvrdzujeme, že študent <strong className="text-primary text-base">{cert.holderName}</strong> úspešne absolvoval program{' '}
                <strong className="text-on-surface">{cert.title.sk}</strong> s výsledkom{' '}
                <strong className="text-electric tabular-nums">{cert.scorePct} % (známka {cert.gradeLetter})</strong>.
              </p>
              <p className="text-[11px] text-amber-200/90 border-t border-outline-variant/20 pt-3">
                {pickText(cert.disclaimer, lang)} · Vydané dňa {new Date(cert.issuedAtIso).toLocaleDateString('sk-SK')}
              </p>
              <div className="no-print flex justify-end">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl bg-surface-container border border-outline-variant/30 text-xs font-semibold text-on-surface hover:border-primary/50 cursor-pointer"
                >
                  Tlačiť / Uložiť ako PDF
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/* ---------------- 12. ÚSPECHY A ŠTATISTIKY ---------------- */
interface AchievementsProps {
  v2State: AcademyV2State;
  stats: AcademyDashboardStats;
  progressRaw: { completedLessonIds: number[]; quizScores: Record<number, number> };
  onToggleGamification: (enabled: boolean) => void;
  onClaimMission: (missionId: string, xpReward: number) => void;
}

export function AcademyAchievementsSection({
  v2State,
  stats,
  progressRaw,
  onToggleGamification,
  onClaimMission,
}: AchievementsProps) {
  const rank = getStudentRankFromXp(v2State.xp);
  const badges = evaluateAcademyBadges({
    ...progressRaw,
    completedTaskIds: v2State.completedPracticalIds.map((_, i) => i + 1),
  });

  const MISSIONS = [
    { id: 'm-daily-lesson', title: 'Denná misia: Absolvovať aspoň 1 lekciu', xp: 40, met: stats.completedLessonsCount >= 1 },
    { id: 'm-weekly-lab', title: 'Týždenná výzva: Otestovať 2 experimenty v Laboratóriu Orion', xp: 75, met: v2State.completedLabIds.length >= 2 },
    { id: 'm-practical', title: 'Pozorovacia misia: Splniť praktickú úlohu na oblohe', xp: 60, met: v2State.completedPracticalIds.length >= 1 },
  ];

  const COLLECTIBLE_OBJECTS = ['Slnko', 'Jupiter', 'Saturn', 'M42 Orión', 'M31 Andromeda', 'Sagittarius A*'];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-surface-container-low p-6 rounded-2xl border border-outline-variant/25">
        <div>
          <h2 className="font-headline-md text-2xl text-on-surface">Úspechy, štatistiky a motivácia</h2>
          <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
            Gamifikácia (XP body, hodnosti, misie, zberateľské objekty a odznaky) je voliteľná a môžete ju kedykoľvek vypnúť.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onToggleGamification(!v2State.gamificationEnabled)}
          className={`px-4 py-2.5 rounded-xl text-xs font-semibold border cursor-pointer ${
            v2State.gamificationEnabled
              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
              : 'bg-surface-container border-outline-variant/30 text-on-surface-variant'
          }`}
        >
          {v2State.gamificationEnabled ? 'Gamifikácia ZAPNUTÁ (vypnúť)' : 'Gamifikácia VYPNUTÁ (zapnúť)'}
        </button>
      </div>

      {/* Objective academic stats always shown */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono tabular-nums">
        <div className="bg-surface-container-low p-4 rounded-xl border border-outline-variant/20">
          Dokončené lekcie<br />
          <strong className="text-2xl text-primary">{stats.completedLessonsCount}/100</strong>
        </div>
        <div className="bg-surface-container-low p-4 rounded-xl border border-outline-variant/20">
          Priemerné skóre<br />
          <strong className="text-2xl text-electric">{stats.averageScorePct}%</strong>
        </div>
        <div className="bg-surface-container-low p-4 rounded-xl border border-outline-variant/20">
          Lab experimenty<br />
          <strong className="text-2xl text-on-surface">{v2State.completedLabIds.length}/13</strong>
        </div>
        <div className="bg-surface-container-low p-4 rounded-xl border border-outline-variant/20">
          Certifikáty<br />
          <strong className="text-2xl text-on-surface">{v2State.certificates.length}</strong>
        </div>
      </div>

      {v2State.gamificationEnabled ? (
        <>
          <div className="bg-surface-container-low p-6 rounded-2xl border border-outline-variant/25 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-xs font-mono text-primary">Virtuálna vedecká hodnosť · Úroveň {rank.level}</span>
              <h3 className="font-headline-sm text-xl text-on-surface">{rank.titleSk}</h3>
            </div>
            <div className="text-right font-mono tabular-nums">
              <div className="text-2xl font-bold text-electric">{v2State.xp} XP</div>
              <div className="text-xs text-on-surface-variant">Ďalšia hodnosť pri {rank.nextLevelXp} XP</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {MISSIONS.map((m) => {
              const claimed = v2State.completedMissionIds.includes(m.id);
              return (
                <div key={m.id} className="bg-surface-container-low p-4 rounded-xl border border-outline-variant/25 flex flex-col justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-mono text-electric">+{m.xp} XP</span>
                    <h4 className="text-sm font-semibold text-on-surface mt-1">{m.title}</h4>
                  </div>
                  <button
                    type="button"
                    disabled={!m.met || claimed}
                    onClick={() => onClaimMission(m.id, m.xp)}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                      claimed
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : m.met
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container text-on-surface-variant/60 cursor-not-allowed'
                    }`}
                  >
                    {claimed ? 'Splnené ✓' : m.met ? 'Prevziať odmenu XP' : 'Najprv splňte úlohu'}
                  </button>
                </div>
              );
            })}
          </div>

          <div className="bg-surface-container-low p-5 rounded-2xl border border-outline-variant/25 flex flex-col gap-3">
            <h3 className="font-title-md text-sm font-semibold text-on-surface">Zbierka odomknutých astronomických telies</h3>
            <div className="flex flex-wrap gap-2">
              {COLLECTIBLE_OBJECTS.map((obj, idx) => {
                const unlocked = stats.completedLessonsCount >= idx || v2State.completedLabIds.length > idx;
                return (
                  <span
                    key={obj}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono border ${
                      unlocked
                        ? 'bg-primary/15 border-primary/35 text-primary'
                        : 'bg-surface-container border-outline-variant/20 text-on-surface-variant/50'
                    }`}
                  >
                    {unlocked ? `★ ${obj}` : `🔒 ${obj}`}
                  </span>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {badges.map((b) => (
              <div
                key={b.id}
                className={`p-4 rounded-xl border flex flex-col gap-1.5 ${
                  b.unlocked ? 'bg-primary/10 border-primary/40' : 'bg-surface-container-low border-outline-variant/20 opacity-75'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="material-symbols-outlined text-primary text-xl">{b.icon}</span>
                  <span className="text-xs font-mono tabular-nums">{b.progressPct}%</span>
                </div>
                <h4 className="text-sm font-semibold text-on-surface">{b.title.sk}</h4>
                <p className="text-xs text-on-surface-variant">{b.description.sk}</p>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="bg-surface-container p-6 rounded-2xl border border-outline-variant/25 text-sm text-on-surface-variant">
          Motivačné prvky (XP, úrovne, odznaky a zbierka telies) sú momentálne vypnuté. Sústreďujete sa čisto na odborné štúdium, testy a výskum. Kedykoľvek ich môžete znova zapnúť tlačidlom vyššie.
        </div>
      )}
    </div>
  );
}

/* ---------------- 13. NASTAVENIA AKADÉMIE ---------------- */
interface SettingsProps {
  v2State: AcademyV2State;
  storageAllowed: boolean;
  onUpdatePrefs: (
    patch: Partial<{
      language: AcademyLanguage;
      ageGroup: AcademyAgeGroup;
      studyPace: AcademyStudyPace;
      defaultDepth: AcademyDepthLevel;
      gamificationEnabled: boolean;
      learnerName: string;
    }>
  ) => void;
  onResetAll: () => void;
}

export function AcademySettingsSection({
  v2State,
  storageAllowed,
  onUpdatePrefs,
  onResetAll,
}: SettingsProps) {
  const langs = getAvailableAcademyLanguages();

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(v2State, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `akademia-orion-data-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="font-headline-md text-2xl text-on-surface">Nastavenia Akadémie Orion</h2>
        <p className="text-sm text-on-surface-variant mt-1">
          Prispôsobte si jazyk rozhrania a obsahu, vekovú skupinu, tempo učenia, úroveň podrobnosti a správu súhlasu s lokálnym ukladaním. Akadémia nepoužíva žiadne účty ani Orion ID.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-surface-container-low p-6 rounded-2xl border border-outline-variant/25 flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-xs font-mono text-on-surface-variant">
            Jazyk Akadémie Orion (rozhranie a študijné texty)
            <select
              aria-label="Jazyk Akadémie Orion"
              value={v2State.language}
              onChange={(e) => onUpdatePrefs({ language: e.target.value })}
              className="bg-surface-container border border-outline-variant/35 rounded-xl px-3 py-2.5 text-sm text-on-surface"
            >
              {langs.map((l) => (
                <option key={l.code} value={l.code}>
                  [{l.flagLabel}] {l.nativeName}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5 text-xs font-mono text-on-surface-variant">
            Veková skupina (prispôsobenie výkladu)
            <select
              value={v2State.ageGroup}
              onChange={(e) => onUpdatePrefs({ ageGroup: e.target.value as AcademyAgeGroup })}
              className="bg-surface-container border border-outline-variant/35 rounded-xl px-3 py-2.5 text-sm text-on-surface"
            >
              <option value="kids">Deti (6–11 rokov · hravé prirovnania)</option>
              <option value="youth">Mládež (12–18 rokov · stredná škola)</option>
              <option value="adult">Dospelí (samoukovia a amatérski astronómovia)</option>
              <option value="researcher">Vedecká úroveň (univerzitný / odborný tón)</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5 text-xs font-mono text-on-surface-variant">
            Tempo štúdia
            <select
              value={v2State.studyPace}
              onChange={(e) => onUpdatePrefs({ studyPace: e.target.value as AcademyStudyPace })}
              className="bg-surface-container border border-outline-variant/35 rounded-xl px-3 py-2.5 text-sm text-on-surface"
            >
              <option value="relaxed">Voľné tempo (1–2 lekcie týždenne)</option>
              <option value="standard">Štandardné tempo (3–5 lekcií týždenne)</option>
              <option value="intensive">Intenzívne štúdium</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5 text-xs font-mono text-on-surface-variant">
            Predvolená podrobnosť lekcií
            <select
              value={v2State.defaultDepth}
              onChange={(e) => onUpdatePrefs({ defaultDepth: e.target.value as AcademyDepthLevel })}
              className="bg-surface-container border border-outline-variant/35 rounded-xl px-3 py-2.5 text-sm text-on-surface"
            >
              <option value="basic">Základná úroveň</option>
              <option value="extended">Rozšírená úroveň</option>
              <option value="expert">Odborná úroveň</option>
            </select>
          </label>
        </div>

        <div className="bg-surface-container-low p-6 rounded-2xl border border-outline-variant/25 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3">
            <h3 className="font-title-md text-base text-on-surface font-semibold">
              Ochrana súkromia a lokálne ukladanie
            </h3>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              {storageAllowed
                ? 'Súhlas s cookies/úložiskom je AKTÍVNY. Váš študijný pokrok, certifikáty a projekty sa ukladajú iba lokálne v tomto zariadení (bez serverového účtu a bez Orion ID).'
                : 'Súhlas s cookies/úložiskom NEBOL UDELENÝ. Akadémia beží v čisto dočasnom režime v pamäti a do prehliadača sa nič neukladá.'}
            </p>
            <button
              type="button"
              onClick={openCookiePreferences}
              className="w-fit px-4 py-2 rounded-xl bg-surface-container border border-primary/40 text-primary text-xs font-semibold cursor-pointer"
            >
              Zmeniť súhlas s ukladaním (Cookies)
            </button>
          </div>

          <div className="flex flex-wrap gap-3 pt-4 border-t border-outline-variant/20">
            <button
              type="button"
              onClick={handleExport}
              className="px-4 py-2 rounded-xl bg-electric/15 border border-electric/35 text-electric text-xs font-semibold cursor-pointer"
            >
              Exportovať moje študijné dáta (JSON)
            </button>
            <button
              type="button"
              onClick={onResetAll}
              className="px-4 py-2 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-300 text-xs font-semibold cursor-pointer"
            >
              Vymazať lokálne študijné dáta
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

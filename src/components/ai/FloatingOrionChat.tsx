import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { WeatherState } from '../../data/observatoryData';
import { NavigateFn } from '../../types/navigation';
import {
  askOrionAiStream,
  ChatMessage,
  clearOrionChatHistory,
  loadOrionChatHistory,
  saveOrionChatHistory,
} from '../../utils/aiAssistant';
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
import { subscribeConsent } from '../../utils/cookieConsent';
import { OPTIC_EASE } from '../MotionPrimitives';
import { OrionMarkdownRenderer } from './OrionMarkdownRenderer';

interface FloatingOrionChatProps {
  weather: WeatherState;
  onNavigate?: NavigateFn;
}

function makeWelcomeMessage(): ChatMessage {
  return {
    id: 'float-welcome',
    sender: 'assistant',
    text:
      'Vitajte v **Orion AI**! Prepínajte medzi **7 špecializovanými režimami** (Astronóm, Učiteľ, Vedec, Výpočtár, Pozorovateľ, Analytik, Sprievodca encyklopédiou), pýtajte sa na **2 000 objektov**, vypočítajte fyzikálne úlohy alebo nahrajte astrofotografiu či CSV dáta.',
    timestamp: new Date().toLocaleTimeString('sk-SK', {
      hour: '2-digit',
      minute: '2-digit',
    }),
    isAiGenerated: false,
    mode: 'astronomer',
  };
}

export function FloatingOrionChat({ weather, onNavigate }: FloatingOrionChatProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [mode, setMode] = useState<OrionAiMode>('astronomer');
  const [depth, setDepth] = useState<TeacherDepthPreference>('detailed');
  const [enableWebGrounding, setEnableWebGrounding] = useState(false);
  const [inputVal, setInputVal] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [attachedImage, setAttachedImage] = useState<PreparedImageAttachment | null>(null);
  const [attachedData, setAttachedData] = useState<ParsedDataSummary | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    loadOrionChatHistory(makeWelcomeMessage())
  );

  const abortRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const fileImageInputRef = useRef<HTMLInputElement | null>(null);
  const fileDataInputRef = useRef<HTMLInputElement | null>(null);
  const dialogRef = useRef<HTMLElement | null>(null);
  const triggerBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const unsub = subscribeConsent((status) => {
      if (status === 'declined') {
        clearOrionChatHistory();
      } else if (status === 'accepted') {
        saveOrionChatHistory(messages);
      }
    });
    return unsub;
  }, [messages]);

  useEffect(() => {
    saveOrionChatHistory(messages);
  }, [messages]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setIsOpen(false);
        triggerBtnRef.current?.focus();
      } else if (e.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  useEffect(() => {
    const onOpenAi = () => {
      setIsOpen(true);
    };
    window.addEventListener('orion-open-ai-chat', onOpenAi);
    return () => window.removeEventListener('orion-open-ai-chat', onOpenAi);
  }, []);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const activeModeMeta = ORION_AI_MODES.find((m) => m.id === mode) || ORION_AI_MODES[0];

  const handleStop = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setLoading(false);
  };

  const handleNewChat = () => {
    if (loading) handleStop();
    clearOrionChatHistory();
    setAttachedImage(null);
    setAttachedData(null);
    setErrorBanner(null);
    setMessages([makeWelcomeMessage()]);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // clipboard blocked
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
      setMode('analyst');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Nepodarilo sa spracovať obrázok.');
    }
  };

  const handleDataPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErrorBanner(null);
    try {
      const summary = await prepareDataAttachment(file);
      setAttachedData(summary);
      setMode('analyst');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Nepodarilo sa načítať dátový súbor.');
    }
  };

  const sendPrompt = async (customPrompt?: string) => {
    const rawText = (customPrompt ?? inputVal).trim();
    const prompt =
      rawText ||
      (attachedImage
        ? `Analyzuj túto priloženú astrofotografiu (${attachedImage.fileName}).`
        : attachedData
        ? `Analyzuj tento dátový súbor (${attachedData.fileName}).`
        : '');
    if (!prompt || loading) return;

    if (!customPrompt) setInputVal('');
    setErrorBanner(null);

    const pendingImg = attachedImage;
    const pendingData = attachedData;
    setAttachedImage(null);
    setAttachedData(null);

    const nowTime = new Date().toLocaleTimeString('sk-SK', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: prompt,
      timestamp: nowTime,
      isAiGenerated: false,
      mode,
      imageDataUrl: pendingImg?.dataUrl,
      dataSummary: pendingData || undefined,
    };

    const assistantId = `a-${Date.now() + 1}`;
    const placeholderMsg: ChatMessage = {
      id: assistantId,
      sender: 'assistant',
      text: 'Pripravujem odbornú odpoveď…',
      timestamp: nowTime,
      isAiGenerated: false,
      mode,
    };

    const historySnapshot = messages
      .filter((m) => m.id !== 'float-welcome')
      .slice(-8)
      .map((m) => ({ role: m.sender, text: m.text }));

    setMessages((prev) => [...prev, userMsg, placeholderMsg]);
    setLoading(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await askOrionAiStream({
        prompt,
        mode,
        depth,
        weather,
        history: historySnapshot,
        imageBase64: pendingImg?.base64,
        imageMimeType: pendingImg?.mimeType,
        imageMetrics: pendingImg?.metrics,
        dataSummary: pendingData,
        enableWebGrounding,
        signal: controller.signal,
        onChunk: (accumulated) => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? { ...m, text: accumulated, isAiGenerated: true }
                : m
            )
          );
        },
      });

      setMessages((prev) =>
        prev.map((m) =>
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
                isOfflineFallback: res.isOfflineFallback,
                timestamp: new Date().toLocaleTimeString('sk-SK', {
                  hour: '2-digit',
                  minute: '2-digit',
                }),
              }
            : m
        )
      );
    } catch {
      setErrorBanner('Spojenie s Orion AI sa prerušilo. Skúste to prosím znova.');
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                text: 'Nepodarilo sa získať odpoveď zo servera. Skontrolujte pripojenie alebo použite lokálne nástroje nižšie.',
                isAiGenerated: false,
              }
            : m
        )
      );
    } finally {
      abortRef.current = null;
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40 flex flex-col items-end gap-3 print:hidden">
      <AnimatePresence>
        {isOpen && (
          <motion.section
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="Orion AI rýchly chat"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.18, ease: OPTIC_EASE }}
            className={`w-[calc(100vw-2rem)] ${
              isExpanded ? 'sm:w-[560px] h-[min(82dvh,680px)]' : 'sm:w-[430px] h-[min(80dvh,560px)]'
            } bg-surface-container-low/98 backdrop-blur-xl rounded-2xl border border-primary/35 shadow-2xl flex flex-col overflow-hidden transition-[width,height] duration-200`}
          >
            {/* Header */}
            <div className="px-4 py-3 bg-surface-container border-b border-outline-variant/25 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <span aria-hidden="true" className="material-symbols-outlined text-primary text-xl shrink-0">
                  auto_awesome
                </span>
                <div className="flex flex-col leading-tight min-w-0">
                  <span className="font-title-sm text-sm text-on-surface truncate">
                    Orion AI Asistent · {activeModeMeta.labelSk}
                  </span>
                  <span className="text-[11px] text-on-surface-variant truncate">
                    Arnutovce · {weather.clouds} oblačnosti · {weather.temperature}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  title="Nová konverzácia"
                  aria-label="Nová konverzácia"
                  onClick={handleNewChat}
                  className="w-8 h-8 rounded-lg hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface flex items-center justify-center cursor-pointer"
                >
                  <span aria-hidden="true" className="material-symbols-outlined text-[18px]">refresh</span>
                </button>
                <button
                  type="button"
                  title={isExpanded ? 'Zmenšiť okno' : 'Rozšíriť okno'}
                  aria-label={isExpanded ? 'Zmenšiť okno chatu' : 'Rozšíriť okno chatu'}
                  onClick={() => setIsExpanded((v) => !v)}
                  className="hidden sm:flex w-8 h-8 rounded-lg hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface items-center justify-center cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {isExpanded ? 'close_fullscreen' : 'open_in_full'}
                  </span>
                </button>
                <button
                  type="button"
                  aria-label="Zavrieť chat"
                  onClick={() => setIsOpen(false)}
                  className="w-8 h-8 rounded-lg hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface flex items-center justify-center cursor-pointer"
                >
                  <span className="material-symbols-outlined text-lg">close</span>
                </button>
              </div>
            </div>

            {/* Mode Switcher Strip (All 7 Modes) */}
            <div className="px-3 py-2 bg-surface-container-low border-b border-outline-variant/20 flex flex-col gap-1.5 shrink-0">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
                {ORION_AI_MODES.map((m) => {
                  const active = mode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMode(m.id)}
                      aria-pressed={active}
                      title={m.shortDescSk}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap flex items-center gap-1 border transition-colors cursor-pointer shrink-0 ${
                        active
                          ? 'bg-primary text-on-primary border-primary font-semibold'
                          : 'bg-surface-container text-on-surface-variant border-outline-variant/25 hover:text-on-surface'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[14px]">{m.icon}</span>
                      <span>{m.labelSk}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                {mode === 'teacher' ? (
                  <div className="flex items-center gap-1">
                    <span className="text-on-surface-variant font-mono">Hĺbka:</span>
                    {(
                      [
                        { id: 'brief', label: 'Stručná' },
                        { id: 'detailed', label: 'Podrobná' },
                        { id: 'expert', label: 'Odborná' },
                      ] as { id: TeacherDepthPreference; label: string }[]
                    ).map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setDepth(d.id)}
                        className={`px-2 py-0.5 rounded text-[10px] font-mono border cursor-pointer ${
                          depth === d.id
                            ? 'bg-electric/20 border-electric text-electric'
                            : 'border-outline-variant/25 text-on-surface-variant'
                        }`}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => void sendPrompt(activeModeMeta.samplePromptSk)}
                    className="text-left text-electric hover:underline truncate max-w-[260px] cursor-pointer"
                    title={activeModeMeta.samplePromptSk}
                  >
                    Skúsiť: „{activeModeMeta.samplePromptSk}“
                  </button>
                )}

                <label className="inline-flex items-center gap-1.5 text-[10px] font-mono text-on-surface-variant cursor-pointer ml-auto">
                  <input
                    type="checkbox"
                    checked={enableWebGrounding}
                    onChange={(e) => setEnableWebGrounding(e.target.checked)}
                    className="accent-primary"
                  />
                  <span>Webové zdroje</span>
                </label>
              </div>
            </div>

            {errorBanner && (
              <div
                role="alert"
                className="px-3 py-1.5 bg-rose-950/60 border-b border-rose-500/35 text-rose-200 text-xs flex items-center justify-between gap-2"
              >
                <span>{errorBanner}</span>
                <button
                  type="button"
                  onClick={() => setErrorBanner(null)}
                  className="text-rose-200 hover:text-white cursor-pointer"
                  aria-label="Zavrieť upozornenie"
                >
                  ×
                </button>
              </div>
            )}

            {/* Message History */}
            <div className="flex-1 p-3.5 overflow-y-auto flex flex-col gap-3">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col max-w-[92%] ${
                    m.sender === 'user' ? 'self-end items-end' : 'self-start items-start'
                  }`}
                >
                  <div
                    className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm leading-relaxed ${
                      m.sender === 'user'
                        ? 'bg-primary text-on-primary rounded-br-xs'
                        : 'bg-surface-container-lowest text-on-surface border border-outline-variant/20 rounded-bl-xs'
                    }`}
                  >
                    {m.imageDataUrl && (
                      <img
                        src={m.imageDataUrl}
                        alt="Priložená astrofotografia"
                        className="max-h-36 rounded-lg mb-2 border border-black/20 object-cover"
                      />
                    )}
                    {m.dataSummary && (
                      <div className="mb-1.5 px-2 py-1 rounded bg-black/15 text-[11px] font-mono">
                        Dáta: {m.dataSummary.fileName} ({m.dataSummary.rowCount} riadkov)
                      </div>
                    )}
                    {m.sender === 'user' ? (
                      <span className="whitespace-pre-wrap">{m.text}</span>
                    ) : (
                      <OrionMarkdownRenderer
                        text={m.text}
                        sources={m.sources}
                        encyclopediaMatches={m.encyclopediaMatches}
                        navLinks={m.navLinks}
                        onNavigate={(page, options) => {
                          onNavigate?.(page, options);
                          setIsOpen(false);
                        }}
                      />
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-1 px-1">
                    <span className="text-[10px] font-mono text-on-surface-variant">
                      {m.timestamp} ·{' '}
                      {m.sender === 'user'
                        ? 'Vy'
                        : m.isAiGenerated
                        ? 'Gemini AI'
                        : 'Lokálny modul'}
                    </span>
                    {m.sender === 'assistant' && m.id !== 'float-welcome' && (
                      <button
                        type="button"
                        onClick={() => void handleCopy(m.id, m.text)}
                        className="text-[10px] font-mono text-on-surface-variant hover:text-primary cursor-pointer"
                      >
                        {copiedId === m.id ? 'Skopírované ✓' : 'Kopírovať'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Attachment Chips */}
            {(attachedImage || attachedData) && (
              <div className="px-3 py-1.5 bg-surface-container border-t border-outline-variant/20 flex flex-wrap gap-2 items-center text-[11px]">
                {attachedImage && (
                  <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-primary/15 border border-primary/35 text-primary">
                    <span className="material-symbols-outlined text-[14px]">image</span>
                    <span className="truncate max-w-[160px]">{attachedImage.fileName}</span>
                    <button
                      type="button"
                      onClick={() => setAttachedImage(null)}
                      aria-label="Odstrániť obrázok"
                      className="hover:text-white cursor-pointer"
                    >
                      ×
                    </button>
                  </span>
                )}
                {attachedData && (
                  <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-electric/15 border border-electric/35 text-electric">
                    <span className="material-symbols-outlined text-[14px]">table_chart</span>
                    <span className="truncate max-w-[160px]">
                      {attachedData.fileName} ({attachedData.rowCount} r.)
                    </span>
                    <button
                      type="button"
                      onClick={() => setAttachedData(null)}
                      aria-label="Odstrániť dátový súbor"
                      className="hover:text-white cursor-pointer"
                    >
                      ×
                    </button>
                  </span>
                )}
              </div>
            )}

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendPrompt();
              }}
              className="p-3 bg-surface-container border-t border-outline-variant/25 flex items-center gap-1.5 shrink-0"
            >
              <input
                ref={fileImageInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImagePick}
                className="hidden"
                aria-label="Nahrať astrofotografiu"
              />
              <input
                ref={fileDataInputRef}
                type="file"
                accept=".csv,.tsv,.json,.txt"
                onChange={handleDataPick}
                className="hidden"
                aria-label="Nahrať astronomickú tabuľku CSV alebo JSON"
              />

              <button
                type="button"
                title="Nahrať astrofotografiu (JPG/PNG/WebP)"
                aria-label="Nahrať astrofotografiu"
                onClick={() => fileImageInputRef.current?.click()}
                className="w-8 h-9 rounded-lg hover:bg-surface-container-high text-on-surface-variant hover:text-primary flex items-center justify-center cursor-pointer shrink-0"
              >
                <span className="material-symbols-outlined text-[19px]">add_a_photo</span>
              </button>
              <button
                type="button"
                title="Nahrať tabuľku alebo spektrum (CSV/JSON)"
                aria-label="Nahrať dátový súbor"
                onClick={() => fileDataInputRef.current?.click()}
                className="w-8 h-9 rounded-lg hover:bg-surface-container-high text-on-surface-variant hover:text-electric flex items-center justify-center cursor-pointer shrink-0"
              >
                <span className="material-symbols-outlined text-[19px]">upload_file</span>
              </button>

              <input
                type="text"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                placeholder="Opýtajte sa Orion AI…"
                aria-label="Správa pre Orion AI"
                className="flex-1 min-w-0 bg-surface-container-lowest border border-outline-variant/30 rounded-lg px-3 py-2 text-xs sm:text-sm text-on-surface focus:outline-none focus:border-primary"
              />

              {loading ? (
                <button
                  type="button"
                  onClick={handleStop}
                  aria-label="Zastaviť generovanie"
                  title="Zastaviť generovanie"
                  className="px-3 h-9 rounded-lg bg-rose-600 text-white hover:bg-rose-500 text-xs font-semibold flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <span className="material-symbols-outlined text-[16px]">stop</span>
                  <span className="hidden sm:inline">Stop</span>
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!inputVal.trim() && !attachedImage && !attachedData}
                  aria-label="Odoslať správu"
                  className="w-9 h-9 rounded-lg bg-primary text-on-primary hover:bg-primary-container disabled:opacity-50 flex items-center justify-center cursor-pointer shrink-0"
                >
                  <span className="material-symbols-outlined text-lg">send</span>
                </button>
              )}
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      <motion.button
        ref={triggerBtnRef}
        type="button"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? 'Zavrieť Orion AI chat' : 'Otvoriť Orion AI chat'}
        aria-expanded={isOpen}
        className="w-14 h-14 rounded-full bg-primary text-on-primary hover:bg-primary-container shadow-[0_8px_28px_rgba(245,158,11,0.28)] border border-primary/40 flex items-center justify-center cursor-pointer"
      >
        <span className="material-symbols-outlined text-[26px]" aria-hidden="true">
          {isOpen ? 'close' : 'chat'}
        </span>
      </motion.button>
    </div>
  );
}

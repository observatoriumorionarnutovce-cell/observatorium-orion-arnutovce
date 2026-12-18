import { useRef, useState } from 'react';
import { WeatherState } from '../../data/observatoryData';
import { NavigateFn } from '../../types/navigation';
import { askOrionAiStream, ChatMessage } from '../../utils/aiAssistant';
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
import { OrionMarkdownRenderer } from './OrionMarkdownRenderer';

interface OrionAIAssistantProps {
  weather: WeatherState;
  id?: string;
  onNavigate?: NavigateFn;
}

export function OrionAIAssistant({
  weather,
  id = 'orion-ai-assistant',
  onNavigate,
}: OrionAIAssistantProps) {
  const [mode, setMode] = useState<OrionAiMode>('astronomer');
  const [depth, setDepth] = useState<TeacherDepthPreference>('detailed');
  const [enableWebGrounding, setEnableWebGrounding] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-1',
      sender: 'assistant',
      text:
        'Dobrý deň! Som váš **Orion AI** astronomický asistent pre Observatórium Orion – Arnutovce. Prepínajte medzi **7 odbornými režimami**, pýtajte sa na **2 000 objektov** encyklopédie, počítajte astronomické úlohy alebo nahrajte astrofotografiu či CSV merania.',
      timestamp: new Date().toLocaleTimeString('sk-SK', { hour: '2-digit', minute: '2-digit' }),
      isAiGenerated: false,
      mode: 'astronomer',
    },
  ]);
  const [inputVal, setInputVal] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [attachedImage, setAttachedImage] = useState<PreparedImageAttachment | null>(null);
  const [attachedData, setAttachedData] = useState<ParsedDataSummary | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const imgInputRef = useRef<HTMLInputElement | null>(null);
  const dataInputRef = useRef<HTMLInputElement | null>(null);

  const activeModeMeta = ORION_AI_MODES.find((m) => m.id === mode) || ORION_AI_MODES[0];

  const handleStop = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setLoading(false);
  };

  const handleCopy = async (msgId: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(msgId);
      window.setTimeout(() => setCopiedId((p) => (p === msgId ? null : p)), 1800);
    } catch {
      // clipboard unavailable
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
      setMode('analyst');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Dáta sa nepodarilo načítať.');
    }
  };

  const handleSend = async (customText?: string) => {
    const raw = (customText ?? inputVal).trim();
    const userText =
      raw ||
      (attachedImage
        ? `Analyzuj túto astrofotografiu (${attachedImage.fileName}).`
        : attachedData
        ? `Analyzuj tento dátový súbor (${attachedData.fileName}).`
        : '');
    if (!userText || loading) return;

    if (!customText) setInputVal('');
    setErrorBanner(null);
    const pendingImg = attachedImage;
    const pendingData = attachedData;
    setAttachedImage(null);
    setAttachedData(null);

    const now = new Date().toLocaleTimeString('sk-SK', { hour: '2-digit', minute: '2-digit' });
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}-u`,
      sender: 'user',
      text: userText,
      timestamp: now,
      isAiGenerated: false,
      mode,
      imageDataUrl: pendingImg?.dataUrl,
      dataSummary: pendingData || undefined,
    };

    const assistantId = `msg-${Date.now() + 1}-a`;
    const placeholderMsg: ChatMessage = {
      id: assistantId,
      sender: 'assistant',
      text: 'Orion AI spracúva otázku…',
      timestamp: now,
      isAiGenerated: false,
      mode,
    };

    const historySnap = messages
      .filter((m) => m.id !== 'msg-1')
      .slice(-8)
      .map((m) => ({ role: m.sender, text: m.text }));

    setMessages((prev) => [...prev, userMsg, placeholderMsg]);
    setLoading(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await askOrionAiStream({
        prompt: userText,
        mode,
        depth,
        weather,
        history: historySnap,
        imageBase64: pendingImg?.base64,
        imageMimeType: pendingImg?.mimeType,
        imageMetrics: pendingImg?.metrics,
        dataSummary: pendingData,
        enableWebGrounding,
        signal: controller.signal,
        onChunk: (acc) => {
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, text: acc, isAiGenerated: true } : m))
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
                timestamp: new Date().toLocaleTimeString('sk-SK', {
                  hour: '2-digit',
                  minute: '2-digit',
                }),
              }
            : m
        )
      );
    } catch {
      setErrorBanner('Pri spracovaní odpovede nastala chyba.');
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? { ...m, text: 'Prepáčte, pri spracovaní odpovede nastala chyba. Skúste to prosím znova.' }
            : m
        )
      );
    } finally {
      abortRef.current = null;
      setLoading(false);
    }
  };

  return (
    <section
      id={id}
      className="w-full py-12 bg-surface-container rounded-2xl p-6 lg:p-8 shadow-xl border border-outline-variant/20 flex flex-col gap-space-lg"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-md">
        <div className="flex flex-col gap-space-xs max-w-2xl">
          <span className="font-label-sm text-label-sm text-primary uppercase">
            Orion AI astronomický asistent
          </span>
          <h2 className="font-headline-lg text-headline-lg text-on-surface">
            Váš inteligentný sprievodca oblohou
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Prepojené s Encyklopédiou 2 000 objektov, fyzikálnymi výpočtami, živou oblohou v Arnutovciach a analýzou snímok či CSV dát.
          </p>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-mono text-on-surface-variant cursor-pointer">
          <input
            type="checkbox"
            checked={enableWebGrounding}
            onChange={(e) => setEnableWebGrounding(e.target.checked)}
            className="accent-primary"
          />
          <span>Overovať aktuálne udalosti na webe</span>
        </label>
      </div>

      {/* 7 Modes Selector */}
      <div className="flex flex-wrap gap-2">
        {ORION_AI_MODES.map((m) => {
          const active = mode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              title={m.shortDescSk}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono border flex items-center gap-1.5 cursor-pointer transition-colors ${
                active
                  ? 'bg-primary text-on-primary border-primary font-semibold'
                  : 'bg-surface-container-low text-on-surface-variant border-outline-variant/25 hover:text-on-surface'
              }`}
            >
              <span aria-hidden="true" className="material-symbols-outlined text-[15px]">{m.icon}</span>
              <span>{m.labelSk}</span>
            </button>
          );
        })}
      </div>

      <div className="bg-surface-container-low rounded-xl border border-outline-variant/20 flex flex-col h-[540px] overflow-hidden shadow-lg">
        <div className="px-4 py-2 bg-surface-container border-b border-outline-variant/20 flex flex-wrap items-center justify-between gap-2 text-xs">
          <button
            type="button"
            onClick={() => void handleSend(activeModeMeta.samplePromptSk)}
            className="text-electric hover:underline text-left cursor-pointer"
          >
            Vzorový dotaz ({activeModeMeta.labelSk}): „{activeModeMeta.samplePromptSk}“
          </button>

          {mode === 'teacher' && (
            <div className="flex items-center gap-1">
              <span className="font-mono text-on-surface-variant">Hĺbka:</span>
              {(['brief', 'detailed', 'expert'] as TeacherDepthPreference[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDepth(d)}
                  className={`px-2 py-0.5 rounded font-mono border cursor-pointer ${
                    depth === d
                      ? 'bg-electric/20 border-electric text-electric'
                      : 'border-outline-variant/25 text-on-surface-variant'
                  }`}
                >
                  {d === 'brief' ? 'Stručná' : d === 'detailed' ? 'Podrobná' : 'Odborná'}
                </button>
              ))}
            </div>
          )}
        </div>

        {errorBanner && (
          <div role="alert" aria-live="assertive" className="px-4 py-2 bg-rose-950/60 border-b border-rose-500/35 text-rose-200 text-xs">
            {errorBanner}
          </div>
        )}

        {/* Chat Scroll Area */}
        <div className="flex-1 p-5 overflow-y-auto flex flex-col gap-4">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex flex-col max-w-[90%] ${
                m.sender === 'user' ? 'self-end items-end' : 'self-start items-start'
              }`}
            >
              <div
                className={`rounded-xl p-4 text-sm leading-relaxed ${
                  m.sender === 'user'
                    ? 'bg-primary text-on-primary rounded-br-xs'
                    : 'bg-surface-container-lowest text-on-surface border border-outline-variant/20 rounded-bl-xs'
                }`}
              >
                {m.imageDataUrl && (
                  <img
                    src={m.imageDataUrl}
                    alt="Nahratá snímka"
                    className="max-h-40 rounded-lg mb-2 object-cover"
                  />
                )}
                {m.sender === 'user' ? (
                  <span className="whitespace-pre-wrap">{m.text}</span>
                ) : (
                  <OrionMarkdownRenderer
                    text={m.text}
                    sources={m.sources}
                    encyclopediaMatches={m.encyclopediaMatches}
                    navLinks={m.navLinks}
                    onNavigate={onNavigate}
                  />
                )}
              </div>
              <div className="flex items-center gap-2 mt-1 px-1">
                <span className="text-[10px] font-mono text-on-surface-variant">
                  {m.timestamp} {m.isAiGenerated ? '· Gemini AI' : '· Lokálny modul'}
                </span>
                {m.sender === 'assistant' && m.id !== 'msg-1' && (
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
        </div>

        {(attachedImage || attachedData) && (
          <div className="px-4 py-1.5 bg-surface-container border-t border-outline-variant/20 flex flex-wrap gap-2 text-xs">
            {attachedImage && (
              <span className="px-2 py-0.5 rounded bg-primary/15 text-primary border border-primary/30">
                Obrázok: {attachedImage.fileName}
              </span>
            )}
            {attachedData && (
              <span className="px-2 py-0.5 rounded bg-electric/15 text-electric border border-electric/30">
                Dáta: {attachedData.fileName} ({attachedData.rowCount} r.)
              </span>
            )}
          </div>
        )}

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSend();
          }}
          className="p-4 bg-surface-container border-t border-outline-variant/20 flex items-center gap-2"
        >
          <input
            ref={imgInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleImagePick}
            aria-label="Nahrať astrofotografiu"
            className="hidden"
          />
          <input
            ref={dataInputRef}
            type="file"
            accept=".csv,.tsv,.json,.txt"
            onChange={handleDataPick}
            aria-label="Nahrať dátový súbor CSV alebo JSON"
            className="hidden"
          />
          <button
            type="button"
            title="Nahrať astrofotografiu"
            aria-label="Nahrať astrofotografiu"
            onClick={() => imgInputRef.current?.click()}
            className="px-2.5 py-2.5 rounded-lg bg-surface-container-lowest border border-outline-variant/30 hover:border-primary text-on-surface-variant hover:text-primary cursor-pointer"
          >
            <span className="material-symbols-outlined text-lg" aria-hidden="true">add_a_photo</span>
          </button>
          <button
            type="button"
            title="Nahrať CSV/JSON dáta"
            aria-label="Nahrať dátový súbor"
            onClick={() => dataInputRef.current?.click()}
            className="px-2.5 py-2.5 rounded-lg bg-surface-container-lowest border border-outline-variant/30 hover:border-electric text-on-surface-variant hover:text-electric cursor-pointer"
          >
            <span className="material-symbols-outlined text-lg" aria-hidden="true">upload_file</span>
          </button>
          <input
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            placeholder="Napíšte otázku o astronómii, Mesiaci, výpočte alebo teleskope..."
            aria-label="Otázka pre Orion AI asistenta"
            className="flex-1 bg-surface-container-lowest border border-outline-variant/30 rounded-lg px-4 py-3 text-sm text-on-surface focus:outline-none focus:border-primary"
          />
          {loading ? (
            <button
              type="button"
              onClick={handleStop}
              className="bg-rose-600 text-white hover:bg-rose-500 font-title-sm text-title-sm px-5 py-3 rounded-lg transition-colors cursor-pointer shrink-0"
            >
              Zastaviť
            </button>
          ) : (
            <button
              type="submit"
              disabled={!inputVal.trim() && !attachedImage && !attachedData}
              className="bg-primary text-on-primary hover:bg-primary-container font-title-sm text-title-sm px-6 py-3 rounded-lg transition-colors cursor-pointer disabled:opacity-50 shrink-0"
            >
              Odoslať
            </button>
          )}
        </form>
      </div>
    </section>
  );
}

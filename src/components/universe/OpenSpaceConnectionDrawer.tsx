import { useMemo, useState } from 'react';
import {
  DEFAULT_OPENSPACE_HOST,
  DEFAULT_OPENSPACE_PORT,
  OpenSpaceConnectionStatus,
  OpenSpaceLiveTelemetry,
  OrionOpenSpaceController,
} from '../../utils/openSpaceClient';
import { formatOpenSpaceIsoTime } from '../../utils/orionUniverseData';

interface OpenSpaceConnectionDrawerProps {
  controller: OrionOpenSpaceController;
  status: OpenSpaceConnectionStatus;
  errorSk: string | null;
  telemetry: OpenSpaceLiveTelemetry | null;
}

const SPEED_PRESETS = [
  { label: 'Pozastaviť', delta: 0 },
  { label: 'Reálny čas (1×)', delta: 1 },
  { label: '1 min / s', delta: 60 },
  { label: '1 hod / s', delta: 3600 },
  { label: '1 deň / s', delta: 86400 },
  { label: '-1 hod / s', delta: -3600 },
];

const QUICK_DESTINATIONS = ['Earth', 'Moon', 'Sun', 'Mars', 'Jupiter', 'Saturn'];

export function OpenSpaceConnectionDrawer({
  controller,
  status,
  errorSk,
  telemetry,
}: OpenSpaceConnectionDrawerProps) {
  const [host, setHost] = useState(DEFAULT_OPENSPACE_HOST);
  const [port, setPort] = useState(String(DEFAULT_OPENSPACE_PORT));
  const [password, setPassword] = useState('');
  const [nodeFilter, setNodeFilter] = useState('');
  const [trailsEnabled, setTrailsEnabled] = useState(true);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [customUtcInput, setCustomUtcInput] = useState('');

  const filteredSceneNodes = useMemo(() => {
    const nodes = telemetry?.sceneNodes || [];
    const q = nodeFilter.trim().toLowerCase();
    if (!q) return nodes.slice(0, 40);
    return nodes.filter((n) => n.toLowerCase().includes(q)).slice(0, 40);
  }, [telemetry?.sceneNodes, nodeFilter]);

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    await controller.connect({
      host,
      port: Number.parseInt(port, 10),
      password: password.trim() || undefined,
    });
  };

  const runCmd = async (label: string, fn: () => Promise<void>) => {
    setBusyAction(label);
    try {
      await fn();
    } finally {
      setBusyAction(null);
    }
  };

  const statusLabel =
    status === 'connected'
      ? 'Pripojené k OpenSpace'
      : status === 'connecting'
      ? 'Pripájam sa k lokálnemu OpenSpace…'
      : status === 'unavailable'
      ? 'Lokálny OpenSpace nie je dostupný'
      : status === 'error'
      ? 'Chyba pripojenia'
      : 'Odpojené (vyžaduje manuálne spustenie)';

  return (
    <div className="w-full h-full overflow-y-auto p-4 sm:p-6 bg-[#060913]">
      <div className="max-w-5xl mx-auto flex flex-col gap-5">
        {/* Explicit Non-Embed & Safety Explanation */}
        <div className="rounded-2xl bg-[#0D1323] border border-[#18243A] p-5 flex flex-col gap-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[#18243A] pb-4">
            <div className="flex flex-col gap-1">
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#49E6DA]">
                Režim pripojenej externej aplikácie · openspace-api-js
              </div>
              <h2 className="font-headline-sm text-xl text-[#F4F6FC]">
                Lokálne prepojenie s desktopovým OpenSpace
              </h2>
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#090e1b] border border-[#18243A] text-xs font-mono shrink-0">
              <span
                className={`material-symbols-outlined text-[16px] ${
                  status === 'connected'
                    ? 'text-[#96E649]'
                    : status === 'connecting'
                    ? 'text-[#F59E0B]'
                    : 'text-[#8995AA]'
                }`}
                aria-hidden="true"
              >
                {status === 'connected' ? 'link' : status === 'connecting' ? 'sync' : 'link_off'}
              </span>
              <span className="text-[#F4F6FC]">{statusLabel}</span>
            </div>
          </div>

          <p className="text-sm text-[#8995AA] leading-relaxed">
            OpenSpace je natívna vedecká 3D aplikácia (C++/OpenGL) inštalovaná na vašom počítači. Z bezpečnostných dôvodov sa tento web{' '}
            <strong className="text-[#F4F6FC]">nikdy nepripája automaticky</strong> a povoľuje spojenie výlučne cez WebSocket na lokálnu adresu{' '}
            <code className="text-[#49E6DA]">localhost</code> alebo <code className="text-[#49E6DA]">127.0.0.1</code> (predvolený WebSocket port podľa dokumentácie{' '}
            <code className="text-[#49E6DA]">openspace-api-js</code> je <code className="text-[#49E6DA]">4682</code>).
          </p>

          {/* Connection Form */}
          <form onSubmit={handleConnect} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-4 flex flex-col gap-1">
              <label htmlFor="os-host" className="text-[11px] font-mono uppercase text-[#8995AA]">
                Lokálna adresa
              </label>
              <input
                id="os-host"
                type="text"
                value={host}
                onChange={(e) => setHost(e.target.value)}
                disabled={status === 'connected' || status === 'connecting'}
                placeholder="localhost"
                className="h-10 px-3 rounded-lg bg-[#090e1b] border border-[#18243A] text-sm font-mono text-[#F4F6FC] focus:outline-none focus:border-[#F59E0B] disabled:opacity-60"
              />
            </div>

            <div className="sm:col-span-3 flex flex-col gap-1">
              <label htmlFor="os-port" className="text-[11px] font-mono uppercase text-[#8995AA]">
                WebSocket port
              </label>
              <input
                id="os-port"
                type="number"
                min={1}
                max={65535}
                value={port}
                onChange={(e) => setPort(e.target.value)}
                disabled={status === 'connected' || status === 'connecting'}
                className="h-10 px-3 rounded-lg bg-[#090e1b] border border-[#18243A] text-sm font-mono text-[#F4F6FC] focus:outline-none focus:border-[#F59E0B] disabled:opacity-60"
              />
            </div>

            <div className="sm:col-span-3 flex flex-col gap-1">
              <label htmlFor="os-secret" className="text-[11px] font-mono uppercase text-[#8995AA]">
                Heslo (voliteľné)
              </label>
              <input
                id="os-secret"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={status === 'connected' || status === 'connecting'}
                placeholder="Ak je nastavené v openspace.cfg"
                className="h-10 px-3 rounded-lg bg-[#090e1b] border border-[#18243A] text-sm font-mono text-[#F4F6FC] focus:outline-none focus:border-[#F59E0B] disabled:opacity-60"
              />
            </div>

            <div className="sm:col-span-2 flex gap-2">
              {status !== 'connected' ? (
                <button
                  type="submit"
                  disabled={status === 'connecting'}
                  className="w-full h-10 px-4 rounded-lg bg-[#F59E0B] hover:bg-[#c78f32] text-[#060913] font-semibold text-xs inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    power
                  </span>
                  <span>{status === 'connecting' ? 'Pripájam…' : 'Pripojiť OpenSpace'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => controller.disconnect()}
                  className="w-full h-10 px-4 rounded-lg bg-[#5c1815] hover:bg-[#7f1d1d] border border-[#e65b55]/50 text-[#ffdcd9] font-semibold text-xs inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    power_off
                  </span>
                  <span>Odpojiť</span>
                </button>
              )}
            </div>
          </form>

          {errorSk && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-[#5c1815]/50 border border-[#e65b55]/45 text-xs text-[#ffdcd9] flex items-start gap-2.5"
            >
              <span className="material-symbols-outlined text-[18px] text-[#e65b55] shrink-0" aria-hidden="true">
                error
              </span>
              <div className="flex flex-col gap-1">
                <span className="font-semibold">{errorSk}</span>
                <span className="text-[#ffdcd9]/85">
                  Skontrolujte, či je desktopová aplikácia OpenSpace spustená, povolená vo firewalle pre lokálne spojenia a má v konfigurácii aktívny WebSocket server na porte {port}. Dovtedy môžete plnohodnotne používať vstavaný Webový atlas.
                </span>
              </div>
            </div>
          )}

          {/* Download & Documentation Card when not connected */}
          {status !== 'connected' && (
            <div className="p-4 rounded-xl bg-[#090e1b] border border-[#18243A] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <div className="text-sm font-semibold text-[#F4F6FC]">
                  Nemáte OpenSpace nainštalovaný?
                </div>
                <p className="text-xs text-[#8995AA] leading-relaxed">
                  OpenSpace je bezplatný open-source softvér (MIT licencia) pre Windows, macOS a Linux. Po nainštalovaní a spustení ho môžete priamo ovládať z tejto obrazovky.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <a
                  href="https://www.openspaceproject.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[40px] px-4 py-2 rounded-lg bg-[#131b31] hover:bg-[#18243a] border border-[#F59E0B]/50 text-[#F59E0B] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  <span>Stiahnuť OpenSpace</span>
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    open_in_new
                  </span>
                </a>
                <a
                  href="https://docs.openspaceproject.com/latest/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[40px] px-3.5 py-2 rounded-lg bg-[#131b31] hover:bg-[#18243a] border border-[#18243A] text-[#CBD5E1] text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                >
                  <span>Dokumentácia</span>
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Connected Live OpenSpace Control Deck */}
        {status === 'connected' && telemetry && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Time & Camera Control */}
            <div className="lg:col-span-5 rounded-2xl bg-[#0D1323] border border-[#18243A] p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-[#18243A] pb-3">
                <div>
                  <div className="text-[11px] font-mono uppercase text-[#96E649]">
                    {telemetry.versionLabel}
                  </div>
                  <div className="text-sm font-semibold text-[#F4F6FC] mt-0.5">
                    Profil: {telemetry.profileName}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void controller.refreshTelemetry()}
                  className="px-2.5 py-1.5 rounded-lg bg-[#090e1b] border border-[#18243A] hover:border-[#49E6DA] text-xs font-mono text-[#49E6DA] cursor-pointer"
                >
                  Obnoviť stav
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="p-2.5 rounded-xl bg-[#090e1b] border border-[#18243A]">
                  <div className="text-[10px] font-mono uppercase text-[#8995AA]">Čas simulácie (UTC)</div>
                  <div className="font-mono text-[#F4F6FC] mt-0.5 tabular-nums">
                    {telemetry.utcTime}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-[#090e1b] border border-[#18243A]">
                  <div className="text-[10px] font-mono uppercase text-[#8995AA]">Aktívna kotva (Anchor)</div>
                  <div className="font-mono text-[#F59E0B] mt-0.5">{telemetry.anchorNode}</div>
                </div>
              </div>

              {/* Time Controls */}
              {telemetry.capabilities.hasTime && (
                <div className="flex flex-col gap-2">
                  <div className="text-[11px] font-mono uppercase text-[#8995AA]">
                    Ovládanie času simulácie
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      disabled={Boolean(busyAction)}
                      onClick={() =>
                        void runCmd('pause', () => controller.setPause(!telemetry.isPaused))
                      }
                      className="px-3 py-2 rounded-lg bg-[#F59E0B] text-[#060913] font-semibold text-xs cursor-pointer"
                    >
                      {telemetry.isPaused ? 'Spustiť čas' : 'Pozastaviť čas'}
                    </button>
                    <button
                      type="button"
                      disabled={Boolean(busyAction)}
                      onClick={() =>
                        void runCmd('now', () =>
                          controller.setTimeIso(formatOpenSpaceIsoTime(Date.now()))
                        )
                      }
                      className="px-3 py-2 rounded-lg bg-[#131b31] border border-[#18243A] text-[#F4F6FC] hover:border-[#49E6DA] text-xs font-mono cursor-pointer"
                    >
                      Nastaviť na teraz
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 pt-1">
                    {SPEED_PRESETS.filter((p) => p.delta !== 0).map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() =>
                          void runCmd(`speed-${preset.delta}`, () =>
                            controller.setDeltaTime(preset.delta)
                          )
                        }
                        className={`px-2 py-1.5 rounded-lg text-[11px] font-mono border cursor-pointer transition-colors ${
                          telemetry.deltaTime === preset.delta && !telemetry.isPaused
                            ? 'bg-[#49E6DA]/20 border-[#49E6DA] text-[#49E6DA]'
                            : 'bg-[#090e1b] border-[#18243A] text-[#CBD5E1] hover:border-[#F59E0B]/50'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex gap-2 pt-1">
                    <input
                      type="text"
                      value={customUtcInput}
                      onChange={(e) => setCustomUtcInput(e.target.value)}
                      placeholder="YYYY-MM-DDTHH:MM:SS"
                      aria-label="Vlastný ISO UTC čas pre OpenSpace"
                      className="flex-1 min-w-0 h-9 px-2.5 rounded-lg bg-[#090e1b] border border-[#18243A] text-xs font-mono text-[#F4F6FC]"
                    />
                    <button
                      type="button"
                      disabled={!customUtcInput.trim()}
                      onClick={() =>
                        void runCmd('custom-time', () => controller.setTimeIso(customUtcInput.trim()))
                      }
                      className="px-3 h-9 rounded-lg bg-[#131b31] border border-[#18243A] text-xs text-[#F4F6FC] hover:border-[#F59E0B] cursor-pointer disabled:opacity-50"
                    >
                      Prejsť
                    </button>
                  </div>
                </div>
              )}

              {/* Navigation & Layers */}
              {telemetry.capabilities.hasNavigation && (
                <div className="flex flex-col gap-2 pt-2 border-t border-[#18243A]">
                  <div className="text-[11px] font-mono uppercase text-[#8995AA]">
                    Rýchla navigácia a vrstvy
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_DESTINATIONS.filter((dest) =>
                      telemetry.sceneNodes.includes(dest)
                    ).map((dest) => (
                      <button
                        key={dest}
                        type="button"
                        onClick={() => void runCmd(`fly-${dest}`, () => controller.flyToNode(dest))}
                        className="px-2.5 py-1.5 rounded-lg bg-[#090e1b] hover:bg-[#131b31] border border-[#18243A] hover:border-[#F59E0B] text-xs text-[#F4F6FC] cursor-pointer"
                      >
                        {dest}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => void runCmd('reset-cam', () => controller.resetCamera())}
                      className="px-2.5 py-1.5 rounded-lg bg-[#131b31] border border-[#18243A] text-xs text-[#49E6DA] hover:border-[#49E6DA] cursor-pointer"
                    >
                      Reset kamery
                    </button>
                  </div>

                  {telemetry.capabilities.hasPropertyControl && (
                    <button
                      type="button"
                      onClick={() => {
                        const next = !trailsEnabled;
                        setTrailsEnabled(next);
                        void controller.setTrailsEnabled(next);
                      }}
                      className="mt-1 px-3 py-2 rounded-lg bg-[#090e1b] border border-[#18243A] hover:border-[#F59E0B]/50 text-xs text-[#CBD5E1] flex items-center justify-between cursor-pointer"
                    >
                      <span>Obežné stopy (Trails) v OpenSpace</span>
                      <span className="font-mono text-[#F59E0B]">
                        {trailsEnabled ? 'Zapnuté' : 'Vypnuté'}
                      </span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Scene Graph Objects & Profile Actions */}
            <div className="lg:col-span-7 rounded-2xl bg-[#0D1323] border border-[#18243A] p-5 flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="text-sm font-semibold text-[#F4F6FC]">
                  Objekty scény v OpenSpace ({telemetry.sceneNodes.length})
                </div>
                <input
                  type="text"
                  value={nodeFilter}
                  onChange={(e) => setNodeFilter(e.target.value)}
                  placeholder="Hľadať uzol scény (napr. Earth, Mars, M31)…"
                  className="h-9 px-3 rounded-lg bg-[#090e1b] border border-[#18243A] text-xs text-[#F4F6FC] sm:w-64 focus:outline-none focus:border-[#F59E0B]"
                />
              </div>

              <div className="max-h-60 overflow-y-auto rounded-xl bg-[#090e1b] border border-[#18243A] divide-y divide-[#18243A]">
                {filteredSceneNodes.length === 0 ? (
                  <div className="p-4 text-xs text-[#8995AA]">
                    Žiadny uzol scény v aktívnom profile nezodpovedá filtru.
                  </div>
                ) : (
                  filteredSceneNodes.map((node) => (
                    <div
                      key={node}
                      className="px-3 py-2 flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="font-mono text-[#F4F6FC] truncate">{node}</span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => void controller.focusNode(node)}
                          className="px-2 py-1 rounded bg-[#131b31] hover:bg-[#18243a] border border-[#18243A] text-[11px] text-[#CBD5E1] cursor-pointer"
                        >
                          Zamerať
                        </button>
                        <button
                          type="button"
                          onClick={() => void controller.flyToNode(node)}
                          className="px-2 py-1 rounded bg-[#F59E0B] text-[#060913] font-semibold text-[11px] cursor-pointer"
                        >
                          Preletieť
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {telemetry.actions.length > 0 && (
                <div className="flex flex-col gap-2 pt-2 border-t border-[#18243A]">
                  <div className="text-[11px] font-mono uppercase text-[#8995AA]">
                    Dostupné akcie a scény profilu ({telemetry.actions.length})
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                    {telemetry.actions.map((act) => (
                      <button
                        key={act.identifier}
                        type="button"
                        title={act.documentation || act.identifier}
                        onClick={() => void controller.triggerAction(act.identifier)}
                        className="text-left px-3 py-2 rounded-lg bg-[#090e1b] hover:bg-[#131b31] border border-[#18243A] hover:border-[#49E6DA]/60 text-xs transition-colors cursor-pointer"
                      >
                        <div className="font-medium text-[#F4F6FC] truncate">{act.name}</div>
                        <div className="text-[10px] font-mono text-[#8995AA] truncate">
                          {act.guiPath || act.identifier}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

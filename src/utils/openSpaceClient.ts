import { OpenSpaceApi } from 'openspace-api-js/api';
import type { OpenSpaceLibrary } from 'openspace-api-js/types';

type OpenSpaceSocketAdapter = ConstructorParameters<typeof OpenSpaceApi>[0];

export type OpenSpaceConnectionStatus =
  | 'disconnected'
  | 'connecting'
  | 'connected'
  | 'unavailable'
  | 'error';

export interface OpenSpaceEndpointConfig {
  host: string;
  port: number;
  password?: string;
}

export interface OpenSpaceActionSummary {
  identifier: string;
  name: string;
  documentation: string;
  guiPath: string;
}

export interface OpenSpaceLiveTelemetry {
  versionLabel: string;
  profileName: string;
  utcTime: string;
  deltaTime: number;
  isPaused: boolean;
  anchorNode: string;
  sceneNodes: string[];
  actions: OpenSpaceActionSummary[];
  capabilities: {
    hasTime: boolean;
    hasNavigation: boolean;
    hasSceneGraph: boolean;
    hasPropertyControl: boolean;
    hasActions: boolean;
  };
}

export interface EndpointValidationResult {
  valid: boolean;
  normalizedHost: string;
  port: number;
  wsUrl: string;
  errorSk?: string;
}

export const DEFAULT_OPENSPACE_HOST = 'localhost';
export const DEFAULT_OPENSPACE_PORT = 4682; // Official browser WebSocket port per openspace-api-js

const ALLOWED_LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);

export function validateOpenSpaceEndpoint(
  rawHost: string,
  rawPort: number | string
): EndpointValidationResult {
  const host = (rawHost || '').trim().toLowerCase();
  const parsedPort = typeof rawPort === 'number' ? rawPort : Number.parseInt(String(rawPort), 10);

  if (!ALLOWED_LOOPBACK_HOSTS.has(host)) {
    return {
      valid: false,
      normalizedHost: host,
      port: Number.isFinite(parsedPort) ? parsedPort : DEFAULT_OPENSPACE_PORT,
      wsUrl: '',
      errorSk:
        'Z bezpečnostných dôvodov je povolené pripojenie iba na lokálny počítač (localhost alebo 127.0.0.1).',
    };
  }

  if (!Number.isInteger(parsedPort) || parsedPort < 1 || parsedPort > 65535) {
    return {
      valid: false,
      normalizedHost: host,
      port: DEFAULT_OPENSPACE_PORT,
      wsUrl: '',
      errorSk: 'Neplatný WebSocket port. Použite číslo portu od 1 do 65535 (predvolene 4682).',
    };
  }

  const formattedHost = host === '::1' ? '[::1]' : host;
  return {
    valid: true,
    normalizedHost: formattedHost,
    port: parsedPort,
    wsUrl: `ws://${formattedHost}:${parsedPort}`,
  };
}

export function mapObjectToOpenSpaceNode(
  objectId: string,
  objectNameSk: string,
  availableNodes: string[]
): string | undefined {
  if (!availableNodes.length) return undefined;
  const knownAliases: Record<string, string[]> = {
    earth: ['Earth', 'earth'],
    'moon-luna': ['Moon', 'moon', 'Luna'],
    sun: ['Sun', 'sun'],
    mercury: ['Mercury', 'mercury'],
    venus: ['Venus', 'venus'],
    mars: ['Mars', 'mars'],
    jupiter: ['Jupiter', 'jupiter'],
    saturn: ['Saturn', 'saturn'],
    uranus: ['Uranus', 'uranus'],
    neptune: ['Neptune', 'neptune'],
    pluto: ['Pluto', 'pluto'],
    ceres: ['Ceres', 'ceres'],
    'mis-iss': ['ISS', 'InternationalSpaceStation'],
    'inst-hubble': ['Hubble', 'HST'],
    jwst: ['JWST', 'JamesWebb'],
    'milky-way': ['MilkyWay', 'Milky Way', 'MilkyWayVolume'],
    'sgr-a-star': ['SagittariusAStar', 'SgrA', 'MilkyWayCenter'],
    'm31-andromeda': ['Andromeda', 'M31', 'AndromedaGalaxy'],
    m33: ['Triangulum', 'M33'],
    'm42-orion': ['OrionNebula', 'M42'],
    'pleiades-m45': ['Pleiades', 'M45'],
    'proxima-centauri': ['ProximaCentauri', 'Proxima'],
    'alpha-centauri-toliman': ['AlphaCentauri', 'AlphaCentauriA'],
    sirius: ['Sirius', 'SiriusA'],
    m87: ['M87', 'VirgoCluster'],
  };

  const candidates = knownAliases[objectId] || [];
  const lowerMap = new Map(availableNodes.map((n) => [n.toLowerCase(), n]));

  for (const alias of candidates) {
    const exact = lowerMap.get(alias.toLowerCase());
    if (exact) return exact;
  }

  const cleanId = objectId.toLowerCase().replace(/[^a-z0-9]/g, '');
  const cleanName = objectNameSk.toLowerCase().replace(/[^a-z0-9]/g, '');
  for (const node of availableNodes) {
    const norm = node.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (norm === cleanId || (cleanName.length >= 3 && norm.includes(cleanName))) {
      return node;
    }
  }
  return undefined;
}

class SafeLoopbackWebSocket implements OpenSpaceSocketAdapter {
  private _wsUrl: string;
  private _client: WebSocket | null = null;
  private _onConnect: () => void = () => {};
  private _onDisconnect: () => void = () => {};
  private _onMessage: (message: string) => void = () => {};
  private _onError: (reasonSk: string) => void;
  private _connectTimeoutId: number | null = null;
  private _opened = false;

  constructor(wsUrl: string, onError: (reasonSk: string) => void) {
    this._wsUrl = wsUrl;
    this._onError = onError;
  }

  onConnect(callback: () => void): void {
    this._onConnect = callback;
  }

  onDisconnect(callback: () => void): void {
    this._onDisconnect = callback;
  }

  onMessage(callback: (message: string) => void): void {
    this._onMessage = callback;
  }

  connect(): void {
    if (typeof WebSocket === 'undefined') {
      this._onError('Tento prehliadač nepodporuje WebSocket rozhranie.');
      return;
    }

    try {
      this._opened = false;
      this._client = new WebSocket(this._wsUrl);
      this._connectTimeoutId = window.setTimeout(() => {
        if (!this._opened && this._client) {
          try {
            this._client.close();
          } catch {
            // ignore close failure
          }
          this._client = null;
          this._onError(
            'Lokálna aplikácia OpenSpace neodpovedala na porte WebSocket v časovom limite. Skontrolujte, či OpenSpace beží na tomto počítači.'
          );
        }
      }, 4500);

      this._client.onopen = () => {
        this._opened = true;
        if (this._connectTimeoutId !== null) {
          window.clearTimeout(this._connectTimeoutId);
          this._connectTimeoutId = null;
        }
        this._onConnect();
      };

      this._client.onmessage = (event: MessageEvent) => {
        if (typeof event.data === 'string') {
          this._onMessage(event.data);
        }
      };

      this._client.onerror = () => {
        if (this._connectTimeoutId !== null) {
          window.clearTimeout(this._connectTimeoutId);
          this._connectTimeoutId = null;
        }
        if (!this._opened) {
          this._onError(
            'Aplikácia OpenSpace nie je na zadanom porte dostupná (spojenie bolo odmietnuté).'
          );
        } else {
          this._onError('Spojenie s lokálnym OpenSpace bolo prerušené.');
        }
      };

      this._client.onclose = () => {
        if (this._connectTimeoutId !== null) {
          window.clearTimeout(this._connectTimeoutId);
          this._connectTimeoutId = null;
        }
        this._client = null;
        this._onDisconnect();
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      this._onError(
        msg.includes('insecure') || msg.includes('SecurityError')
          ? 'Prehliadač zablokoval nešifrovaný lokálny WebSocket (ws://) z kontextu stránky. Otvorte lokálnu verziu alebo povoľte localhost WebSocket.'
          : 'Nepodarilo sa otvoriť WebSocket spojenie s lokálnou aplikáciou OpenSpace.'
      );
    }
  }

  send(message: string): void {
    if (!this._client || this._client.readyState !== WebSocket.OPEN) {
      throw new Error('WebSocket spojenie s OpenSpace nie je aktívne.');
    }
    this._client.send(message);
  }

  disconnect(): void {
    if (this._connectTimeoutId !== null) {
      window.clearTimeout(this._connectTimeoutId);
      this._connectTimeoutId = null;
    }
    if (this._client) {
      const ws = this._client;
      this._client = null;
      try {
        ws.close(1000, 'Používateľ ukončil spojenie');
      } catch {
        // ignore close errors
      }
    }
  }
}

export class OrionOpenSpaceController {
  private api: OpenSpaceApi | null = null;
  private socket: SafeLoopbackWebSocket | null = null;
  private lib: OpenSpaceLibrary | null = null;
  private status: OpenSpaceConnectionStatus = 'disconnected';
  private manualDisconnect = false;

  private listeners = new Set<() => void>();
  public errorSk: string | null = null;
  public telemetry: OpenSpaceLiveTelemetry | null = null;
  public lastEndpoint: OpenSpaceEndpointConfig = {
    host: DEFAULT_OPENSPACE_HOST,
    port: DEFAULT_OPENSPACE_PORT,
  };

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(): void {
    for (const listener of this.listeners) {
      listener();
    }
  }

  getStatus(): OpenSpaceConnectionStatus {
    return this.status;
  }

  getLibrary(): OpenSpaceLibrary | null {
    return this.lib;
  }

  async connect(config: OpenSpaceEndpointConfig): Promise<boolean> {
    const check = validateOpenSpaceEndpoint(config.host, config.port);
    if (!check.valid) {
      this.status = 'error';
      this.errorSk = check.errorSk || 'Neplatná lokálna adresa pre OpenSpace.';
      this.emit();
      return false;
    }

    this.disconnect();
    this.manualDisconnect = false;
    this.lastEndpoint = {
      host: check.normalizedHost,
      port: check.port,
      password: config.password,
    };
    this.status = 'connecting';
    this.errorSk = null;
    this.emit();

    return new Promise<boolean>((resolve) => {
      let settled = false;
      const finish = (ok: boolean) => {
        if (!settled) {
          settled = true;
          resolve(ok);
        }
      };

      const socket = new SafeLoopbackWebSocket(check.wsUrl, (reasonSk) => {
        this.status = 'unavailable';
        this.errorSk = reasonSk;
        this.lib = null;
        this.telemetry = null;
        this.emit();
        finish(false);
      });

      const api = new OpenSpaceApi(socket);
      this.socket = socket;
      this.api = api;

      api.onConnect(async () => {
        try {
          if (config.password && config.password.trim().length > 0) {
            await api.authenticate(config.password.trim());
          }
          const library = await api.library<OpenSpaceLibrary>();
          this.lib = library;
          this.status = 'connected';
          this.errorSk = null;
          await this.refreshTelemetry();
          this.emit();
          finish(true);
        } catch (err) {
          const message = err instanceof Error ? err.message : '';
          this.status = 'error';
          this.errorSk = message.toLowerCase().includes('auth')
            ? 'OpenSpace vyžaduje platné prístupové heslo (Secret v openspace.cfg).'
            : 'Spojenie sa nadviazalo, ale nepodarilo sa načítať Lua knižnicu OpenSpace API.';
          this.disconnectInternal(true);
          finish(false);
        }
      });

      api.onDisconnect(() => {
        if (this.manualDisconnect) return;
        if (this.status === 'connected') {
          this.status = 'disconnected';
          this.lib = null;
          this.telemetry = null;
          this.emit();
        } else if (this.status === 'connecting') {
          this.status = 'unavailable';
          this.errorSk =
            this.errorSk ||
            'Aplikácia OpenSpace nie je na tomto zariadení spustená alebo nemá otvorený WebSocket port.';
          this.emit();
          finish(false);
        }
      });

      api.connect();
    });
  }

  private disconnectInternal(keepError = false): void {
    this.manualDisconnect = true;
    try {
      this.api?.disconnect();
    } catch {
      // ignore disconnect errors
    }
    this.api = null;
    this.socket = null;
    this.lib = null;
    this.telemetry = null;
    if (!keepError) {
      this.status = 'disconnected';
      this.errorSk = null;
    }
    this.emit();
  }

  disconnect(): void {
    this.disconnectInternal(false);
  }

  async refreshTelemetry(): Promise<OpenSpaceLiveTelemetry | null> {
    if (!this.lib || this.status !== 'connected') return null;

    const lib = this.lib;
    const hasTime = Boolean(lib.time && typeof lib.time.UTC === 'function');
    const hasNavigation = Boolean(lib.navigation && typeof lib.navigation.flyTo === 'function');
    const hasSceneGraph = typeof lib.sceneGraphNodes === 'function';
    const hasPropertyControl =
      typeof lib.propertyValue === 'function' && typeof lib.setPropertyValue === 'function';
    const hasActions = Boolean(lib.action && typeof lib.action.actions === 'function');

    let versionLabel = 'OpenSpace';
    let profileName = 'Aktívny profil';
    let utcTime = 'Údaj nie je dostupný';
    let deltaTime = 1;
    let isPaused = false;
    let anchorNode = 'Earth';
    let sceneNodes: string[] = [];
    let actions: OpenSpaceActionSummary[] = [];

    const results = await Promise.allSettled([
      typeof lib.version === 'function' ? lib.version() : Promise.resolve(null),
      typeof lib.profileName === 'function' ? lib.profileName() : Promise.resolve(''),
      hasTime ? lib.time.UTC() : Promise.resolve(''),
      hasTime && typeof lib.time.deltaTime === 'function' ? lib.time.deltaTime() : Promise.resolve(1),
      hasTime && typeof lib.time.isPaused === 'function' ? lib.time.isPaused() : Promise.resolve(false),
      hasPropertyControl
        ? lib.propertyValue('NavigationHandler.OrbitalNavigator.Anchor')
        : Promise.resolve('Earth'),
      hasSceneGraph ? lib.sceneGraphNodes() : Promise.resolve([]),
      hasActions ? lib.action.actions() : Promise.resolve([]),
    ]);

    if (results[0].status === 'fulfilled' && results[0].value) {
      const v = results[0].value as {
        Version?: { Major?: number; Minor?: number; Patch?: number };
        Branch?: string;
      };
      if (v.Version) {
        versionLabel = `OpenSpace ${v.Version.Major ?? 0}.${v.Version.Minor ?? 0}.${v.Version.Patch ?? 0}`;
      }
    }
    if (results[1].status === 'fulfilled' && typeof results[1].value === 'string' && results[1].value) {
      profileName = results[1].value;
    }
    if (results[2].status === 'fulfilled' && typeof results[2].value === 'string' && results[2].value) {
      utcTime = results[2].value;
    }
    if (results[3].status === 'fulfilled' && typeof results[3].value === 'number') {
      deltaTime = results[3].value;
    }
    if (results[4].status === 'fulfilled' && typeof results[4].value === 'boolean') {
      isPaused = results[4].value;
    }
    if (results[5].status === 'fulfilled' && typeof results[5].value === 'string' && results[5].value) {
      anchorNode = results[5].value;
    }
    if (results[6].status === 'fulfilled' && Array.isArray(results[6].value)) {
      sceneNodes = (results[6].value as string[]).slice().sort((a, b) => a.localeCompare(b));
    }
    if (results[7].status === 'fulfilled' && Array.isArray(results[7].value)) {
      actions = (results[7].value as Record<string, unknown>[])
        .slice(0, 60)
        .map((item) => ({
          identifier: String(item.Identifier || ''),
          name: String(item.Name || item.Identifier || ''),
          documentation: String(item.Documentation || ''),
          guiPath: String(item.GuiPath || ''),
        }))
        .filter((a) => a.identifier.length > 0);
    }

    this.telemetry = {
      versionLabel,
      profileName,
      utcTime,
      deltaTime,
      isPaused,
      anchorNode,
      sceneNodes,
      actions,
      capabilities: {
        hasTime,
        hasNavigation,
        hasSceneGraph,
        hasPropertyControl,
        hasActions,
      },
    };
    this.emit();
    return this.telemetry;
  }

  async setPause(paused: boolean): Promise<void> {
    if (!this.lib?.time) return;
    await this.lib.time.setPause(paused);
    await this.refreshTelemetry();
  }

  async setDeltaTime(deltaSeconds: number): Promise<void> {
    if (!this.lib?.time) return;
    await this.lib.time.setDeltaTime(deltaSeconds);
    await this.refreshTelemetry();
  }

  async setTimeIso(isoWithoutZ: string): Promise<void> {
    if (!this.lib?.time) return;
    await this.lib.time.setTime(isoWithoutZ);
    await this.refreshTelemetry();
  }

  async flyToNode(nodeIdentifier: string, durationSec = 3): Promise<void> {
    if (!this.lib?.navigation) return;
    await this.lib.navigation.flyTo(nodeIdentifier, durationSec);
    await this.refreshTelemetry();
  }

  async focusNode(nodeIdentifier: string): Promise<void> {
    if (!this.lib?.navigation) return;
    await this.lib.navigation.setFocus(nodeIdentifier, true, true);
    await this.refreshTelemetry();
  }

  async resetCamera(): Promise<void> {
    if (!this.lib) return;
    await this.lib.resetCamera();
    await this.refreshTelemetry();
  }

  async setTrailsEnabled(enabled: boolean): Promise<void> {
    if (!this.lib) return;
    await this.lib.setPropertyValue('*Trail.Renderable.Enabled', enabled);
  }

  async setNodeEnabled(nodeIdentifier: string, enabled: boolean): Promise<void> {
    if (!this.lib) return;
    await this.lib.setPropertyValueSingle(`Scene.${nodeIdentifier}.Renderable.Enabled`, enabled);
  }

  async triggerAction(actionId: string): Promise<void> {
    if (!this.lib?.action) return;
    await this.lib.action.triggerAction(actionId);
    await this.refreshTelemetry();
  }
}

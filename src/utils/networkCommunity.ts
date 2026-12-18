import { ENCYCLOPEDIA_ARTICLES } from '../data/encyclopediaDatabase';
import {
  CatalogItemStatus,
  JournalEntry,
  loadCatalogStatus,
  loadJournalEntries,
  saveCatalogStatus,
  saveJournalEntries,
} from './journalCatalog';
import { getSupabaseClient, getSupabaseConfigStatus } from './supabaseClient';
import { isStorageAllowed } from './cookieConsent';

export type NetworkRole = 'member' | 'moderator' | 'admin';

export interface ObserverProfile {
  id: string;
  handle: string;
  displayName: string;
  bio: string;
  avatarUrl?: string;
  role: NetworkRole;
  isPublic: boolean;
  equipmentSummary: string;
  preferredUnits: 'metric' | 'imperial';
  cloudSyncEnabled: boolean;
  cloudSyncConsentAt?: string;
  updatedAt: string;
}

export interface ObservingSite {
  id: string;
  ownerId: string;
  ownerHandle?: string;
  name: string;
  regionLabel: string;
  approxLat: number;
  approxLon: number;
  exactLat?: number;
  exactLon?: number;
  bortleClass: number;
  horizonNotes: string;
  isVisible: boolean;
  moderationStatus: 'approved' | 'flagged' | 'hidden';
  createdAt: string;
}

export interface CommunityGalleryPost {
  id: string;
  authorId: string;
  authorHandle: string;
  title: string;
  description: string;
  linkedArticleId?: string;
  observedAt: string;
  equipment: string;
  storageBucket: 'community-public' | 'community-private';
  storagePath: string;
  imageUrl: string;
  exifStripped: true;
  visibility: 'private' | 'public';
  moderationStatus: 'approved' | 'flagged' | 'hidden';
  createdAt: string;
}

export interface MessierTarget {
  messierNumber: number;
  code: string; // napr. M42
  challengeKey: string; // napr. messier-m42
  articleId: string;
  titleSk: string;
  objectTypeSk: string;
  constellationSk: string;
}

export interface ChallengeClaim {
  challengeKey: string;
  linkedArticleId: string;
  journalEntryRef: string;
  observedAt: string;
  equipmentUsed: string;
  source: 'journal' | 'catalog' | 'verified_claim';
}

export interface CommunityEventItem {
  id: string;
  creatorId: string;
  creatorHandle: string;
  title: string;
  description: string;
  eventType: 'spolocne-pozorovanie' | 'workshop' | 'online-prenos' | 'ukaz-komunity';
  startsAtIso: string;
  endsAtIso?: string;
  timezone: 'Europe/Bratislava';
  approxLocation: string;
  visibility: 'private' | 'public';
  moderationStatus: 'approved' | 'flagged' | 'hidden';
}

export type ReportTargetType =
  | 'gallery_post'
  | 'community_event'
  | 'observing_site'
  | 'profile';

export type ReportReason =
  | 'spam'
  | 'nepresne-suradnice'
  | 'nevhodny-obsah'
  | 'porusenie-autorskych-prav'
  | 'ine';

export interface ContentReportItem {
  id: string;
  reporterId: string;
  reporterHandle: string;
  targetType: ReportTargetType;
  targetId: string;
  targetLabel: string;
  reason: ReportReason;
  details: string;
  status: 'open' | 'resolved' | 'dismissed';
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
}

export interface UserRestrictionItem {
  id: string;
  userId: string;
  handle: string;
  restrictionType: 'muted' | 'posting_blocked' | 'suspended';
  reason: string;
  expiresAt?: string;
  createdAt: string;
}

export interface ModerationAuditEntry {
  id: string;
  actorId: string;
  actorHandle: string;
  action: string;
  targetType: string;
  targetId: string;
  notes: string;
  createdAt: string;
}

export interface SyncConflictItem {
  entryId: string;
  localEntry: JournalEntry;
  cloudEntry: JournalEntry;
  reasonSk: string;
}

export type SyncResolutionDecision = 'keep_local' | 'use_cloud' | 'keep_both';

export interface PreSyncBackupSnapshot {
  backedUpAtIso: string;
  journalCount: number;
  catalogCount: number;
  journalEntries: JournalEntry[];
  catalogStatuses: Record<string, CatalogItemStatus>;
}

export interface CloudSyncResult {
  status:
    | 'synced'
    | 'conflict'
    | 'not_configured'
    | 'unauthenticated'
    | 'consent_required'
    | 'error';
  messageSk: string;
  syncedAtIso?: string;
  backup?: PreSyncBackupSnapshot;
  conflicts?: SyncConflictItem[];
  mergedEntries?: JournalEntry[];
}

export const NETWORK_SANDBOX_KEY = 'orion_network_sandbox_v1';
export const PRESYNC_BACKUP_KEY = 'orion_presync_backup_v1';
export const NETWORK_RATE_KEY = 'orion_network_rate_limits_v1';

const memoryStorage: Record<string, string> = {};

function getSafeStorage() {
  try {
    if (typeof window !== 'undefined' && isStorageAllowed() && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    // Node fallback
  }
  return {
    getItem: (key: string) => memoryStorage[key] ?? null,
    setItem: (key: string, val: string) => {
      memoryStorage[key] = val;
    },
    removeItem: (key: string) => {
      delete memoryStorage[key];
    },
  };
}

// =============================================================================
// Validacia, sanitizacia a ochrana sukromia
// =============================================================================

export function sanitizeTextInput(input: string, maxLength: number): string {
  const withoutControls = input.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
  const trimmed = withoutControls.trim();
  return trimmed.slice(0, maxLength);
}

export function validateHandle(handle: string): { valid: boolean; errorSk?: string } {
  const trimmed = handle.trim();
  if (!/^[a-zA-Z0-9._-]{3,32}$/.test(trimmed)) {
    return {
      valid: false,
      errorSk: 'Používateľské meno (handle) musí mať 3–32 znakov (písmená, číslice, . _ -).',
    };
  }
  return { valid: true };
}

export function validateSiteCoordinates(
  lat: number,
  lon: number
): { valid: boolean; errorSk?: string } {
  if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
    return { valid: false, errorSk: 'Zemepisná šírka musí byť v rozsahu -90° až +90°.' };
  }
  if (!Number.isFinite(lon) || lon < -180 || lon > 180) {
    return { valid: false, errorSk: 'Zemepisná dĺžka musí byť v rozsahu -180° až +180°.' };
  }
  return { valid: true };
}

/**
 * Zaokruhli suradnice na 2 desatinne miesta (~1.1 km mriezka), aby verejna mapa
 * nikdy neodhalila presnu domacu adresu pozorovateľa.
 */
export function roundCoordinateForPublicMap(
  lat: number,
  lon: number
): { approxLat: number; approxLon: number } {
  return {
    approxLat: Math.round(lat * 100) / 100,
    approxLon: Math.round(lon * 100) / 100,
  };
}

export function formatBratislavaDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('sk-SK', {
    timeZone: 'Europe/Bratislava',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function checkClientRateLimit(
  actionKey: string,
  windowMs = 60_000,
  maxActions = 6
): { allowed: boolean; retryAfterSec: number } {
  const store = getSafeStorage();
  const now = Date.now();
  try {
    const raw = store.getItem(NETWORK_RATE_KEY);
    const map: Record<string, number[]> = raw ? (JSON.parse(raw) as Record<string, number[]>) : {};
    const timestamps = (map[actionKey] ?? []).filter((ts) => now - ts < windowMs);
    if (timestamps.length >= maxActions) {
      const oldest = timestamps[0];
      const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
      return { allowed: false, retryAfterSec };
    }
    timestamps.push(now);
    map[actionKey] = timestamps;
    store.setItem(NETWORK_RATE_KEY, JSON.stringify(map));
    return { allowed: true, retryAfterSec: 0 };
  } catch {
    return { allowed: true, retryAfterSec: 0 };
  }
}

export function paginateItems<T>(items: T[], page: number, pageSize: number): {
  items: T[];
  page: number;
  totalPages: number;
  totalItems: number;
} {
  const safeSize = Math.max(1, pageSize);
  const totalPages = Math.max(1, Math.ceil(items.length / safeSize));
  const safePage = Math.max(1, Math.min(page, totalPages));
  const start = (safePage - 1) * safeSize;
  return {
    items: items.slice(start, start + safeSize),
    page: safePage,
    totalPages,
    totalItems: items.length,
  };
}

// =============================================================================
// Messierova vyzva prepojena s Encyklopediou (2 000 objektov) a Dennikom
// =============================================================================

export const MESSIER_CHALLENGE_CATALOG: MessierTarget[] = (() => {
  const found: MessierTarget[] = [];
  const seenNum = new Set<number>();

  for (const art of ENCYCLOPEDIA_ARTICLES) {
    const match = /\bM\s?([1-9][0-9]?|10[0-9]|110)\b/.exec(art.scientificDesignation) ||
      /\bM([1-9][0-9]?|10[0-9]|110)\b/.exec(art.name.sk);
    if (!match) continue;
    const num = Number(match[1]);
    if (num < 1 || num > 110 || seenNum.has(num)) continue;
    seenNum.add(num);
    found.push({
      messierNumber: num,
      code: `M${num}`,
      challengeKey: `messier-m${num}`,
      articleId: art.id,
      titleSk: art.name.sk,
      objectTypeSk: art.objectType.sk,
      constellationSk: art.constellationName?.sk ?? 'Celoročne / rôzne',
    });
  }

  return found.sort((a, b) => a.messierNumber - b.messierNumber);
})();

export function deriveMessierProgressFromRecords(
  journalEntries: JournalEntry[],
  catalogStatuses: Record<string, CatalogItemStatus>,
  manualClaims: ChallengeClaim[] = []
): {
  totalTargets: number;
  completedCount: number;
  progressPct: number;
  verifiedClaimsByKey: Record<string, ChallengeClaim>;
} {
  const verifiedClaimsByKey: Record<string, ChallengeClaim> = {};

  for (const target of MESSIER_CHALLENGE_CATALOG) {
    const codeRegex = new RegExp(`\\b${target.code}\\b`, 'i');
    const nameLower = target.titleSk.toLowerCase();

    // 1) Priame prepojenie na realny dennikovy zaznam
    const matchedJournal = journalEntries.find((entry) => {
      const obj = entry.objectName.trim();
      return (
        codeRegex.test(obj) ||
        (nameLower.length >= 4 && obj.toLowerCase().includes(nameLower))
      );
    });

    if (matchedJournal) {
      verifiedClaimsByKey[target.challengeKey] = {
        challengeKey: target.challengeKey,
        linkedArticleId: target.articleId,
        journalEntryRef: matchedJournal.id,
        observedAt: matchedJournal.timestampIso.slice(0, 10),
        equipmentUsed: matchedJournal.equipmentUsed,
        source: 'journal',
      };
      continue;
    }

    // 2) Oznacenie ako pozorovane v katalogu 2 000 objektov
    const catStatus = catalogStatuses[target.articleId];
    if (catStatus?.isObserved) {
      verifiedClaimsByKey[target.challengeKey] = {
        challengeKey: target.challengeKey,
        linkedArticleId: target.articleId,
        journalEntryRef: `catalog:${target.articleId}`,
        observedAt: catStatus.observedDate || new Date().toISOString().slice(0, 10),
        equipmentUsed: 'Bresser Spica 130/650 EQ3',
        source: 'catalog',
      };
      continue;
    }

    // 3) Overeny zaznam z DB (deduplikovany cez challengeKey)
    const claim = manualClaims.find(
      (c) => c.challengeKey === target.challengeKey && c.journalEntryRef.trim().length > 0
    );
    if (claim) {
      verifiedClaimsByKey[target.challengeKey] = claim;
    }
  }

  const totalTargets = MESSIER_CHALLENGE_CATALOG.length;
  const completedCount = Object.keys(verifiedClaimsByKey).length;
  const progressPct = totalTargets > 0 ? Math.round((completedCount / totalTargets) * 100) : 0;

  return {
    totalTargets,
    completedCount,
    progressPct,
    verifiedClaimsByKey,
  };
}

// =============================================================================
// Predmigracna zaloha, detekcia konfliktov a cloudova synchronizacia
// =============================================================================

export function createPreSyncLocalBackup(): PreSyncBackupSnapshot {
  const journalEntries = loadJournalEntries();
  const catalogStatuses = loadCatalogStatus();
  const snapshot: PreSyncBackupSnapshot = {
    backedUpAtIso: new Date().toISOString(),
    journalCount: journalEntries.length,
    catalogCount: Object.keys(catalogStatuses).length,
    journalEntries,
    catalogStatuses,
  };
  try {
    getSafeStorage().setItem(PRESYNC_BACKUP_KEY, JSON.stringify(snapshot));
  } catch {
    // ignore storage quota errors
  }
  return snapshot;
}

export function loadPreSyncBackup(): PreSyncBackupSnapshot | null {
  try {
    const raw = getSafeStorage().getItem(PRESYNC_BACKUP_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PreSyncBackupSnapshot;
  } catch {
    return null;
  }
}

export function restorePreSyncBackup(): { restored: boolean; messageSk: string } {
  const backup = loadPreSyncBackup();
  if (!backup) {
    return {
      restored: false,
      messageSk: 'Predmigračná záloha zatiaľ neexistuje.',
    };
  }
  saveJournalEntries(backup.journalEntries);
  saveCatalogStatus(backup.catalogStatuses);
  return {
    restored: true,
    messageSk: `Obnovená lokálna záloha z ${formatBratislavaDateTime(backup.backedUpAtIso)} (${backup.journalCount} záznamov).`,
  };
}

function journalSignature(e: JournalEntry): string {
  return JSON.stringify([
    e.objectName.trim(),
    e.siteName.trim(),
    e.equipmentUsed.trim(),
    e.ratingScore,
    e.notes.trim(),
  ]);
}

export function detectJournalSyncConflicts(
  localEntries: JournalEntry[],
  cloudEntries: JournalEntry[]
): {
  conflicts: SyncConflictItem[];
  nonConflictingMerged: JournalEntry[];
} {
  const cloudById = new Map(cloudEntries.map((e) => [e.id, e]));
  const localById = new Map(localEntries.map((e) => [e.id, e]));
  const conflicts: SyncConflictItem[] = [];
  const mergedMap = new Map<string, JournalEntry>();

  for (const local of localEntries) {
    const remote = cloudById.get(local.id);
    if (!remote) {
      mergedMap.set(local.id, local);
      continue;
    }
    if (journalSignature(local) === journalSignature(remote)) {
      mergedMap.set(local.id, local);
      continue;
    }
    conflicts.push({
      entryId: local.id,
      localEntry: local,
      cloudEntry: remote,
      reasonSk: `Záznam „${local.objectName}“ sa líši medzi prehliadačom a cloudom.`,
    });
    mergedMap.set(local.id, local);
  }

  for (const remote of cloudEntries) {
    if (!localById.has(remote.id)) {
      mergedMap.set(remote.id, remote);
    }
  }

  return {
    conflicts,
    nonConflictingMerged: Array.from(mergedMap.values()).sort((a, b) =>
      b.timestampIso.localeCompare(a.timestampIso)
    ),
  };
}

export function applySyncConflictDecision(
  entries: JournalEntry[],
  conflict: SyncConflictItem,
  decision: SyncResolutionDecision
): JournalEntry[] {
  const filtered = entries.filter((e) => e.id !== conflict.entryId);
  if (decision === 'keep_local') {
    return [conflict.localEntry, ...filtered];
  }
  if (decision === 'use_cloud') {
    return [conflict.cloudEntry, ...filtered];
  }
  const duplicateCopy: JournalEntry = {
    ...conflict.cloudEntry,
    id: `${conflict.cloudEntry.id}-cloud-${Date.now().toString().slice(-4)}`,
    notes: `${conflict.cloudEntry.notes} [Kópia z cloudu]`.trim(),
  };
  return [conflict.localEntry, duplicateCopy, ...filtered];
}

export async function syncJournalAndCatalogWithCloud(opts: {
  userId?: string;
  cloudSyncEnabled: boolean;
  resolvedResolutions?: Record<string, SyncResolutionDecision>;
}): Promise<CloudSyncResult> {
  if (!opts.cloudSyncEnabled) {
    return {
      status: 'consent_required',
      messageSk:
        'Cloudová synchronizácia je dobrovoľná a momentálne vypnutá. Najprv udeľte súhlas v nastaveniach profilu.',
    };
  }

  // Pred kazdym pokusom vytvorime bezpecnu zalohu v localStorage
  const backup = createPreSyncLocalBackup();
  const config = getSupabaseConfigStatus();
  const client = getSupabaseClient();

  if (!config.configured || !client) {
    return {
      status: 'not_configured',
      messageSk:
        'Supabase nie je pripojený — bola vytvorená len bezpečná lokálna záloha v prehliadači. Vaše lokálne záznamy zostávajú nedotknuté.',
      backup,
    };
  }

  if (!opts.userId) {
    return {
      status: 'unauthenticated',
      messageSk: 'Pre cloudovú synchronizáciu sa najprv prihláste do svojho účtu.',
      backup,
    };
  }

  try {
    const localEntries = loadJournalEntries();
    const localCatalog = loadCatalogStatus();

    const { data: remoteRows, error: fetchErr } = await client
      .from('cloud_journal_entries')
      .select('client_entry_id, payload, catalog_statuses, client_updated_at')
      .eq('user_id', opts.userId);

    if (fetchErr) {
      return {
        status: 'error',
        messageSk: `Synchronizácia zlyhala pri načítaní z cloudu: ${fetchErr.message}. Lokálne dáta ostali v bezpečí.`,
        backup,
      };
    }

    const remoteEntries: JournalEntry[] = (remoteRows ?? [])
      .map((row) => row.payload as JournalEntry)
      .filter((e) => e && typeof e.id === 'string');

    const { conflicts, nonConflictingMerged } = detectJournalSyncConflicts(
      localEntries,
      remoteEntries
    );

    const unresolved = conflicts.filter((c) => !opts.resolvedResolutions?.[c.entryId]);
    if (unresolved.length > 0) {
      return {
        status: 'conflict',
        messageSk: `Zistených ${unresolved.length} rozporných záznamov. Vyberte prosím verziu pre každý konflikt.`,
        backup,
        conflicts: unresolved,
      };
    }

    let finalEntries = [...nonConflictingMerged];
    for (const conflict of conflicts) {
      const decision = opts.resolvedResolutions?.[conflict.entryId] ?? 'keep_local';
      finalEntries = applySyncConflictDecision(finalEntries, conflict, decision);
    }

    const remoteCatalogMerged: Record<string, CatalogItemStatus> = { ...localCatalog };
    for (const row of remoteRows ?? []) {
      const cat = row.catalog_statuses as Record<string, CatalogItemStatus> | null;
      if (cat && typeof cat === 'object') {
        for (const [k, v] of Object.entries(cat)) {
          if (v?.isObserved && !remoteCatalogMerged[k]) {
            remoteCatalogMerged[k] = v;
          }
        }
      }
    }

    const rowsToUpsert = finalEntries.map((entry) => ({
      user_id: opts.userId,
      client_entry_id: entry.id,
      payload: entry,
      catalog_statuses: remoteCatalogMerged,
      version: 1,
      client_updated_at: entry.timestampIso,
    }));

    if (rowsToUpsert.length > 0) {
      const { error: upsertErr } = await client
        .from('cloud_journal_entries')
        .upsert(rowsToUpsert, { onConflict: 'user_id,client_entry_id' });
      if (upsertErr) {
        return {
          status: 'error',
          messageSk: `Zápis do cloudu zlyhal: ${upsertErr.message}. Môžete spustiť opätovný pokus.`,
          backup,
        };
      }
    }

    saveJournalEntries(finalEntries);
    saveCatalogStatus(remoteCatalogMerged);

    return {
      status: 'synced',
      messageSk: `Synchronizované ${finalEntries.length} záznamov s cloudom (s predmigračnou zálohou).`,
      syncedAtIso: new Date().toISOString(),
      backup,
      mergedEntries: finalEntries,
    };
  } catch (err) {
    return {
      status: 'error',
      messageSk: `Neočakávaná chyba synchronizácie: ${err instanceof Error ? err.message : 'Neznáma chyba'}`,
      backup,
    };
  }
}

// =============================================================================
// Lokálny sandbox stav (pouziva sa VYHRADNE ak Supabase nie je pripojeny)
// Nikdy sa nevydava za produkcny server; jasne oznaceny v UI.
// =============================================================================

export interface NetworkSandboxState {
  profile: ObserverProfile | null;
  sites: ObservingSite[];
  gallery: CommunityGalleryPost[];
  events: CommunityEventItem[];
  reports: ContentReportItem[];
  restrictions: UserRestrictionItem[];
  auditLog: ModerationAuditEntry[];
  cloudSync: {
    lastSyncedAtIso?: string;
    lastStatusMessageSk?: string;
  };
}

const DEFAULT_SANDBOX_STATE: NetworkSandboxState = {
  profile: null,
  sites: [
    {
      id: 'site-arnutovce-orion',
      ownerId: 'system-orion',
      ownerHandle: 'orion.arnutovce',
      name: 'Pozorovací dvor Arnutovce (referenčná oblasť)',
      regionLabel: 'Spiš · okres Spišská Nová Ves',
      approxLat: 48.99,
      approxLon: 20.53,
      bortleClass: 4,
      horizonNotes: 'Otvorený južný až západný obzor smerom k Slovenskému raju.',
      isVisible: true,
      moderationStatus: 'approved',
      createdAt: '2026-11-01T18:00:00Z',
    },
    {
      id: 'site-spis-tomasovsky',
      ownerId: 'system-spis',
      ownerHandle: 'spis.skywatcher',
      name: 'Okolie Tomášovského výhľadu (približne)',
      regionLabel: 'Slovenský raj · východ',
      approxLat: 48.94,
      approxLon: 20.46,
      bortleClass: 4,
      horizonNotes: 'Nízke svetelné znečistenie na južnom horizonte.',
      isVisible: true,
      moderationStatus: 'approved',
      createdAt: '2026-11-12T20:00:00Z',
    },
  ],
  gallery: [
    {
      id: 'gal-sample-m42',
      authorId: 'system-orion',
      authorHandle: 'orion.arnutovce',
      title: 'Veľká hmlovina v Orióne (M42) – ukážkový komunitný záznam',
      description:
        'Ilustračný príklad zdieľaného príspevku prepojeného s katalógom 2 000 objektov. Všetky nahrané snímky prechádzajú pred zverejnením odstránením EXIF/GPS dát.',
      linkedArticleId: 'm42-orion',
      observedAt: '2026-11-28',
      equipment: 'Bresser Spica 130/650 EQ3 + 20 mm okulár',
      storageBucket: 'community-public',
      storagePath: 'system-orion/sample-m42.jpg',
      imageUrl: 'https://esahubble.org/media/archives/images/screen/heic0601a.jpg',
      exifStripped: true,
      visibility: 'public',
      moderationStatus: 'approved',
      createdAt: '2026-11-28T21:15:00Z',
    },
  ],
  events: [
    {
      id: 'evt-geminidy-2026',
      creatorId: 'system-orion',
      creatorHandle: 'orion.arnutovce',
      title: 'Spoločné komunitné sledovanie Geminíd (online/lokálne)',
      description:
        'Komunitné stretnutie pozorovateľov zo Spiša. Pozorujeme okolie radiantu v Blížencoch bez svetelného smogu.',
      eventType: 'spolocne-pozorovanie',
      startsAtIso: '2026-12-13T21:30:00+01:00',
      endsAtIso: '2026-12-14T01:00:00+01:00',
      timezone: 'Europe/Bratislava',
      approxLocation: 'Arnutovce a Spiš (približná oblasť)',
      visibility: 'public',
      moderationStatus: 'approved',
    },
  ],
  reports: [],
  restrictions: [],
  auditLog: [],
  cloudSync: {},
};

export function loadNetworkSandboxState(): NetworkSandboxState {
  const store = getSafeStorage();
  try {
    const raw = store.getItem(NETWORK_SANDBOX_KEY);
    if (!raw) return structuredClone(DEFAULT_SANDBOX_STATE);
    const parsed = JSON.parse(raw) as Partial<NetworkSandboxState>;
    return {
      profile: parsed.profile ?? null,
      sites: Array.isArray(parsed.sites) && parsed.sites.length > 0 ? parsed.sites : DEFAULT_SANDBOX_STATE.sites,
      gallery: Array.isArray(parsed.gallery) && parsed.gallery.length > 0 ? parsed.gallery : DEFAULT_SANDBOX_STATE.gallery,
      events: Array.isArray(parsed.events) && parsed.events.length > 0 ? parsed.events : DEFAULT_SANDBOX_STATE.events,
      reports: Array.isArray(parsed.reports) ? parsed.reports : [],
      restrictions: Array.isArray(parsed.restrictions) ? parsed.restrictions : [],
      auditLog: Array.isArray(parsed.auditLog) ? parsed.auditLog : [],
      cloudSync: parsed.cloudSync ?? {},
    };
  } catch {
    return structuredClone(DEFAULT_SANDBOX_STATE);
  }
}

export function saveNetworkSandboxState(state: NetworkSandboxState): void {
  try {
    getSafeStorage().setItem(NETWORK_SANDBOX_KEY, JSON.stringify(state));
  } catch {
    // ignore quota limits
  }
}

/**
 * Skontroluje, ci ma pouzivatel pravo moderovat (vyhradne moderator alebo admin).
 */
export function canModerateContent(profile: ObserverProfile | null): boolean {
  if (!profile) return false;
  return profile.role === 'moderator' || profile.role === 'admin';
}

export function isProfilePostingRestricted(
  userId: string,
  restrictions: UserRestrictionItem[],
  now = new Date()
): boolean {
  return restrictions.some((r) => {
    if (r.userId !== userId) return false;
    if (r.restrictionType !== 'posting_blocked' && r.restrictionType !== 'suspended') {
      return false;
    }
    if (!r.expiresAt) return true;
    return new Date(r.expiresAt).getTime() > now.getTime();
  });
}

export function createContentReport(
  state: NetworkSandboxState,
  input: {
    reporter: ObserverProfile;
    targetType: ReportTargetType;
    targetId: string;
    targetLabel: string;
    reason: ReportReason;
    details: string;
  }
): { ok: boolean; nextState: NetworkSandboxState; messageSk: string } {
  if (isProfilePostingRestricted(input.reporter.id, state.restrictions)) {
    return {
      ok: false,
      nextState: state,
      messageSk: 'Váš účet má dočasne obmedzené odosielanie hlásení.',
    };
  }

  const alreadyOpen = state.reports.some(
    (r) =>
      r.reporterId === input.reporter.id &&
      r.targetType === input.targetType &&
      r.targetId === input.targetId &&
      r.status === 'open'
  );
  if (alreadyOpen) {
    return {
      ok: false,
      nextState: state,
      messageSk: 'Tento obsah ste už nahlásili a čaká na kontrolu moderátora.',
    };
  }

  const rate = checkClientRateLimit(`report:${input.reporter.id}`, 60_000, 5);
  if (!rate.allowed) {
    return {
      ok: false,
      nextState: state,
      messageSk: `Príliš veľa hlásení naraz. Skúste znova o ${rate.retryAfterSec} s.`,
    };
  }

  const report: ContentReportItem = {
    id: `rep-${Date.now()}`,
    reporterId: input.reporter.id,
    reporterHandle: input.reporter.handle,
    targetType: input.targetType,
    targetId: input.targetId,
    targetLabel: sanitizeTextInput(input.targetLabel, 100),
    reason: input.reason,
    details: sanitizeTextInput(input.details, 800),
    status: 'open',
    createdAt: new Date().toISOString(),
  };

  const nextState: NetworkSandboxState = {
    ...state,
    reports: [report, ...state.reports],
  };
  saveNetworkSandboxState(nextState);
  return {
    ok: true,
    nextState,
    messageSk: 'Hlásenie bolo zaevidované pre moderátorskú kontrolu.',
  };
}

export function applyModerationDecision(
  state: NetworkSandboxState,
  actor: ObserverProfile | null,
  input: {
    reportId: string;
    decision: 'hide_target' | 'dismiss_report';
    notes: string;
  }
): { ok: boolean; nextState: NetworkSandboxState; messageSk: string } {
  if (!canModerateContent(actor) || !actor) {
    return {
      ok: false,
      nextState: state,
      messageSk: 'Moderovanie je povolené len pre serverom pridelené roly moderator alebo admin.',
    };
  }

  const report = state.reports.find((r) => r.id === input.reportId);
  if (!report) {
    return { ok: false, nextState: state, messageSk: 'Hlásenie nebolo nájdené.' };
  }

  const nowIso = new Date().toISOString();
  const nextStatus = input.decision === 'hide_target' ? 'resolved' : 'dismissed';

  const nextGallery =
    input.decision === 'hide_target' && report.targetType === 'gallery_post'
      ? state.gallery.map((g) =>
          g.id === report.targetId ? { ...g, moderationStatus: 'hidden' as const } : g
        )
      : state.gallery;

  const nextEvents =
    input.decision === 'hide_target' && report.targetType === 'community_event'
      ? state.events.map((e) =>
          e.id === report.targetId ? { ...e, moderationStatus: 'hidden' as const } : e
        )
      : state.events;

  const nextSites =
    input.decision === 'hide_target' && report.targetType === 'observing_site'
      ? state.sites.map((s) =>
          s.id === report.targetId ? { ...s, moderationStatus: 'hidden' as const } : s
        )
      : state.sites;

  const auditEntry: ModerationAuditEntry = {
    id: `audit-${Date.now()}`,
    actorId: actor.id,
    actorHandle: actor.handle,
    action: input.decision === 'hide_target' ? 'skrytie_obsahu' : 'zamietnutie_hlasenia',
    targetType: report.targetType,
    targetId: report.targetId,
    notes: sanitizeTextInput(input.notes, 500) || report.reason,
    createdAt: nowIso,
  };

  const nextState: NetworkSandboxState = {
    ...state,
    gallery: nextGallery,
    events: nextEvents,
    sites: nextSites,
    reports: state.reports.map((r) =>
      r.id === report.id
        ? { ...r, status: nextStatus, reviewedBy: actor.id, reviewedAt: nowIso }
        : r
    ),
    auditLog: [auditEntry, ...state.auditLog],
  };

  saveNetworkSandboxState(nextState);
  return {
    ok: true,
    nextState,
    messageSk:
      input.decision === 'hide_target'
        ? 'Obsah bol skrytý a rozhodnutie zapísané do audit logu.'
        : 'Hlásenie bolo zamietnuté a zapísané do audit logu.',
  };
}

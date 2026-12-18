import { WeatherState } from '../data/observatoryData';
import { isStorageAllowed } from './cookieConsent';

export interface JournalEntry {
  id: string;
  timestampIso: string;
  dateLabel: string;
  timeLabel: string;
  siteName: string;
  objectName: string;
  linkedArticleId?: string;
  equipmentUsed: string;
  seeingQuality: string;
  transparency: string;
  ratingScore: number; // 1 - 5 stars
  notes: string;
  weatherSummary: string;
}

export interface CatalogItemStatus {
  articleId: string;
  isObserved: boolean;
  observedDate?: string;
  notes?: string;
}

export const JOURNAL_STORAGE_KEY = 'orion_journal_v1';
export const CATALOG_STORAGE_KEY = 'orion_catalog_status_v1';

export const SAMPLE_JOURNAL_ENTRIES: JournalEntry[] = [
  {
    id: 'journal-1',
    timestampIso: '2026-11-28T21:00:00Z',
    dateLabel: '28.11.2026',
    timeLabel: '21:00',
    siteName: 'Lúka pred domom (Arnutovce)',
    objectName: 'Veľká hmlovina v Orióne (M42)',
    linkedArticleId: 'm42-orion',
    equipmentUsed: 'Bresser Spica 130/650 + 20 mm okulár (32,5×)',
    seeingQuality: 'Výborný (Pickering 8)',
    transparency: 'Vynikajúca (fotometrická)',
    ratingScore: 5,
    notes: 'Trapéz v strede hmloviny bol dokonale ostrý. Okolité závoje plynu vytvárali nádherný kontrast v chladnom horskom vzduchu.',
    weatherSummary: 'Jasno, -1 °C, vietor 0,5 m/s',
  },
  {
    id: 'journal-2',
    timestampIso: '2026-11-16T22:30:00Z',
    dateLabel: '16.11.2026',
    timeLabel: '22:30',
    siteName: 'Vyšný kraj Arnutoviec',
    objectName: 'Jupiter a Galileove mesiace',
    linkedArticleId: 'jupiter',
    equipmentUsed: 'Bresser Spica 130/650 + 10 mm + 3× Barlow (195×)',
    seeingQuality: 'Dobrý (Pickering 6)',
    transparency: 'Dobrá',
    ratingScore: 4,
    notes: 'Severný a južný rovníkový pás boli veľmi zreteľné. Io a Európa prechádzali blízko disku.',
    weatherSummary: 'Polojasno, 2 °C',
  },
];

const inMemoryStore: Record<string, string> = {};

function getStorage(): { getItem: (key: string) => string | null; setItem: (key: string, val: string) => void } {
  try {
    if (typeof window !== 'undefined' && isStorageAllowed() && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    // fallback
  }
  return {
    getItem: (key: string) => inMemoryStore[key] ?? null,
    setItem: (key: string, val: string) => {
      inMemoryStore[key] = val;
    },
  };
}

export function loadJournalEntries(): JournalEntry[] {
  const store = getStorage();
  if (!store) return SAMPLE_JOURNAL_ENTRIES;
  try {
    const raw = store.getItem(JOURNAL_STORAGE_KEY);
    if (!raw) return SAMPLE_JOURNAL_ENTRIES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : SAMPLE_JOURNAL_ENTRIES;
  } catch {
    return SAMPLE_JOURNAL_ENTRIES;
  }
}

export function saveJournalEntries(entries: JournalEntry[]): void {
  const store = getStorage();
  if (!store) return;
  try {
    store.setItem(JOURNAL_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // ignore quota/storage errors
  }
}

export function addJournalEntry(entry: Omit<JournalEntry, 'id' | 'timestampIso'>): JournalEntry[] {
  const current = loadJournalEntries();
  const newEntry: JournalEntry = {
    ...entry,
    id: `journal-${Date.now()}`,
    timestampIso: new Date().toISOString(),
  };
  const updated = [newEntry, ...current];
  saveJournalEntries(updated);
  return updated;
}

export function deleteJournalEntry(id: string): JournalEntry[] {
  const current = loadJournalEntries();
  const updated = current.filter((e) => e.id !== id);
  saveJournalEntries(updated);
  return updated;
}

export function loadCatalogStatus(): Record<string, CatalogItemStatus> {
  const store = getStorage();
  if (!store) return {};
  try {
    const raw = store.getItem(CATALOG_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) ?? {};
  } catch {
    return {};
  }
}

export function saveCatalogStatus(statusMap: Record<string, CatalogItemStatus>): void {
  const store = getStorage();
  if (!store) return;
  try {
    store.setItem(CATALOG_STORAGE_KEY, JSON.stringify(statusMap));
  } catch {
    // ignore
  }
}

export function toggleArticleObserved(articleId: string, notes?: string): Record<string, CatalogItemStatus> {
  const map = loadCatalogStatus();
  const current = map[articleId];
  if (current && current.isObserved) {
    delete map[articleId];
  } else {
    map[articleId] = {
      articleId,
      isObserved: true,
      observedDate: new Date().toLocaleDateString('sk-SK'),
      notes: notes ?? 'Pozorované v Arnutovciach',
    };
  }
  saveCatalogStatus(map);
  return { ...map };
}

export function exportJournalAndCatalogJson(): string {
  const journal = loadJournalEntries();
  const catalog = loadCatalogStatus();
  return JSON.stringify(
    {
      app: 'Observatorium Orion - Arnutovce',
      version: '3.0',
      exportedAt: new Date().toISOString(),
      journalEntries: journal,
      catalogStatuses: catalog,
    },
    null,
    2
  );
}

export function importJournalAndCatalogJson(jsonString: string): { success: boolean; message: string } {
  try {
    const data = JSON.parse(jsonString);
    if (data && Array.isArray(data.journalEntries)) {
      saveJournalEntries(data.journalEntries);
    }
    if (data && data.catalogStatuses && typeof data.catalogStatuses === 'object') {
      saveCatalogStatus(data.catalogStatuses);
    }
    return { success: true, message: 'Dáta úspešne importované.' };
  } catch (err) {
    return { success: false, message: `Neplatný formát JSON: ${err instanceof Error ? err.message : 'Neznáma chyba'}` };
  }
}

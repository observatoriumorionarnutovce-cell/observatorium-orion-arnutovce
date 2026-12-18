import { UserAcademyProgress } from '../types/academy';
import { getSupabaseClient, isSupabaseConfigured } from './supabaseClient';
import { isRealSupabaseUserId } from './supabaseAuthService';
import { isStorageAllowed } from './cookieConsent';

const LOCAL_STORAGE_COMPLETED_KEY = 'orion_academy_completed';
const LOCAL_STORAGE_SCORES_KEY = 'orion_academy_quiz_scores';

/**
 * Načíta lokálne uložený pokrok z prehliadača.
 */
export function getLocalAcademyProgress(): UserAcademyProgress {
  let completedLessonIds: number[] = [];
  let quizScores: Record<number, number> = {};

  try {
    const rawCompleted = localStorage.getItem(LOCAL_STORAGE_COMPLETED_KEY);
    if (rawCompleted) {
      const parsed = JSON.parse(rawCompleted);
      if (Array.isArray(parsed)) {
        completedLessonIds = parsed.map(Number).filter((n) => !isNaN(n));
      }
    }
  } catch {
    // fallback
  }

  try {
    const rawScores = localStorage.getItem(LOCAL_STORAGE_SCORES_KEY);
    if (rawScores) {
      const parsed = JSON.parse(rawScores) as Record<string, unknown>;
      if (typeof parsed === 'object' && parsed !== null) {
        Object.entries(parsed).forEach(([k, v]) => {
          const numK = Number(k);
          const numV = Number(v);
          if (!isNaN(numK) && !isNaN(numV)) {
            quizScores[numK] = Math.max(0, Math.min(100, Math.round(numV)));
          }
        });
      }
    }
  } catch {
    // fallback
  }

  return { completedLessonIds, quizScores };
}

/**
 * Uloží pokrok do lokálneho úložiska.
 */
export function saveLocalAcademyProgress(progress: UserAcademyProgress): void {
  if (!isStorageAllowed()) return;
  try {
    localStorage.setItem(LOCAL_STORAGE_COMPLETED_KEY, JSON.stringify(progress.completedLessonIds));
    localStorage.setItem(LOCAL_STORAGE_SCORES_KEY, JSON.stringify(progress.quizScores));
  } catch {
    // ignore
  }
}

/**
 * Bezpečne zlúči lokálny a online pokrok:
 * - Zjednotenie dokončených lekcií (bez duplicít)
 * - Zachovanie najvyššieho dosiahnutého skóre pre každú lekciu (Math.max)
 */
export function mergeAcademyProgress(
  local: UserAcademyProgress,
  remote: UserAcademyProgress
): UserAcademyProgress {
  const completedSet = new Set<number>([
    ...local.completedLessonIds,
    ...remote.completedLessonIds,
  ]);

  const allKeys = new Set<number>([
    ...Object.keys(local.quizScores).map(Number),
    ...Object.keys(remote.quizScores).map(Number),
  ]);

  const mergedScores: Record<number, number> = {};
  for (const id of allKeys) {
    if (isNaN(id)) continue;
    const localScore = local.quizScores[id] || 0;
    const remoteScore = remote.quizScores[id] || 0;
    mergedScores[id] = Math.max(localScore, remoteScore);
  }

  return {
    completedLessonIds: Array.from(completedSet).sort((a, b) => a - b),
    quizScores: mergedScores,
  };
}

interface RemoteProgressSnapshot {
  progress: UserAcademyProgress;
  completedAtByLesson: Record<number, string | null>;
}

async function fetchOnlineAcademyRows(userId: string): Promise<RemoteProgressSnapshot> {
  const client = getSupabaseClient();
  if (!client || !isSupabaseConfigured() || !isRealSupabaseUserId(userId)) {
    return { progress: { completedLessonIds: [], quizScores: {} }, completedAtByLesson: {} };
  }

  try {
    const { data, error } = await client
      .from('academy_progress')
      .select('lesson_id, is_completed, best_score, completed_at')
      .eq('user_id', userId);

    if (error || !data) {
      console.warn('Chyba pri načítaní online pokroku v akadémii:', error);
      return { progress: { completedLessonIds: [], quizScores: {} }, completedAtByLesson: {} };
    }

    const completedLessonIds: number[] = [];
    const quizScores: Record<number, number> = {};
    const completedAtByLesson: Record<number, string | null> = {};

    for (const row of data as Array<{
      lesson_id: string;
      is_completed: boolean;
      best_score: number;
      completed_at?: string | null;
    }>) {
      const lessonNum = Number(row.lesson_id);
      if (isNaN(lessonNum)) continue;

      if (row.is_completed) {
        completedLessonIds.push(lessonNum);
      }
      quizScores[lessonNum] = Math.max(0, Math.min(100, row.best_score || 0));
      completedAtByLesson[lessonNum] = row.completed_at || null;
    }

    return {
      progress: {
        completedLessonIds: completedLessonIds.sort((a, b) => a - b),
        quizScores,
      },
      completedAtByLesson,
    };
  } catch (err) {
    console.warn('Nepodarilo sa pripojiť k tabuľke academy_progress:', err);
    return { progress: { completedLessonIds: [], quizScores: {} }, completedAtByLesson: {} };
  }
}

/**
 * Načíta online pokrok zo Supabase tabuľky public.academy_progress
 */
export async function fetchOnlineAcademyProgress(userId: string): Promise<UserAcademyProgress> {
  const snapshot = await fetchOnlineAcademyRows(userId);
  return snapshot.progress;
}

/**
 * Obojsmerná bezpečná synchronizácia pokroku používateľa:
 * 1. Načíta lokálny pokrok.
 * 2. Načíta online pokrok zo Supabase.
 * 3. Zlúči oba stavy podľa princípu najvyššieho skóre.
 * 4. Uloží zlúčený stav do lokálneho úložiska.
 * 5. Uloží (upsert) iba zmenené alebo chýbajúce lekcie do Supabase academy_progress bez prepísania pôvodného completed_at.
 */
export async function syncAcademyProgressOnline(
  userId: string
): Promise<{ synced: boolean; progress: UserAcademyProgress; count: number; error?: string }> {
  const local = getLocalAcademyProgress();

  if (!isRealSupabaseUserId(userId)) {
    return {
      synced: false,
      progress: local,
      count: local.completedLessonIds.length,
      error: 'Online synchronizácia vyžaduje prihlásenie do skutočného účtu Orion ID (nie sandbox).',
    };
  }

  const client = getSupabaseClient();
  if (!client || !isSupabaseConfigured()) {
    return {
      synced: false,
      progress: local,
      count: local.completedLessonIds.length,
      error: 'Supabase projekt nie je nakonfigurovaný; pokrok zostáva v lokálnom úložisku.',
    };
  }

  try {
    const { progress: remote, completedAtByLesson } = await fetchOnlineAcademyRows(userId);
    const merged = mergeAcademyProgress(local, remote);

    saveLocalAcademyProgress(merged);

    const allLessonKeys = new Set<number>([
      ...merged.completedLessonIds,
      ...Object.keys(merged.quizScores).map(Number),
    ]);

    if (allLessonKeys.size === 0) {
      return { synced: true, progress: merged, count: 0 };
    }

    const nowIso = new Date().toISOString();
    const upsertRows = Array.from(allLessonKeys)
      .filter((id) => {
        const isCompleted = merged.completedLessonIds.includes(id);
        const bestScore = merged.quizScores[id] || (isCompleted ? 100 : 0);
        const remoteCompleted = remote.completedLessonIds.includes(id);
        const remoteScore = remote.quizScores[id];
        return remoteScore === undefined || remoteCompleted !== isCompleted || remoteScore < bestScore;
      })
      .map((id) => {
        const isCompleted = merged.completedLessonIds.includes(id);
        const bestScore = merged.quizScores[id] || (isCompleted ? 100 : 0);
        const existingCompletedAt = completedAtByLesson[id];
        return {
          user_id: userId,
          lesson_id: String(id),
          is_completed: isCompleted,
          best_score: bestScore,
          completed_at: isCompleted ? existingCompletedAt || nowIso : null,
          updated_at: nowIso,
        };
      });

    if (upsertRows.length === 0) {
      return { synced: true, progress: merged, count: merged.completedLessonIds.length };
    }

    const { error: upsertErr } = await client
      .from('academy_progress')
      .upsert(upsertRows, { onConflict: 'user_id,lesson_id' });

    if (upsertErr) {
      console.warn('Chyba pri ukladaní online pokroku:', upsertErr);
      return {
        synced: false,
        progress: merged,
        count: merged.completedLessonIds.length,
        error: upsertErr.message,
      };
    }

    return { synced: true, progress: merged, count: merged.completedLessonIds.length };
  } catch (err) {
    return {
      synced: false,
      progress: local,
      count: local.completedLessonIds.length,
      error: (err as Error).message || 'Chyba synchronizácie.',
    };
  }
}

export interface QuizResultComputationInput {
  scorePct: number;
  localBest?: number;
  localCompleted?: boolean;
  remoteBest?: number;
  remoteCompleted?: boolean;
  remoteCompletedAt?: string | null;
  nowIso?: string;
}

export interface QuizResultComputation {
  clampedScore: number;
  bestScore: number;
  isCompleted: boolean;
  completedAt: string | null;
}

export function computeNextQuizResult(input: QuizResultComputationInput): QuizResultComputation {
  const rawScore = Number.isFinite(input.scorePct) ? input.scorePct : 0;
  const clampedScore = Math.max(0, Math.min(100, Math.round(rawScore)));
  const passedThreshold = clampedScore >= 70;

  const localBest = Math.max(0, Math.min(100, Math.round(input.localBest || 0)));
  const remoteBest = Math.max(0, Math.min(100, Math.round(input.remoteBest || 0)));

  const bestScore = Math.max(localBest, remoteBest, clampedScore);
  const isCompleted = Boolean(input.localCompleted) || Boolean(input.remoteCompleted) || passedThreshold;
  const nowIso = input.nowIso || new Date().toISOString();

  let completedAt: string | null = null;
  if (isCompleted) {
    completedAt = input.remoteCompletedAt || nowIso;
  }

  return {
    clampedScore,
    bestScore,
    isCompleted,
    completedAt,
  };
}

/**
 * Zaznamená výsledok testu lekcie lokálne aj online (ak je používateľ prihlásený cez Supabase).
 * Nikdy neprepíše vyššie online skóre, splnený stav ani pôvodný čas dokončenia (completed_at).
 */
export async function recordLessonQuizResult(
  lessonId: number,
  scorePct: number,
  userId?: string
): Promise<{ isCompleted: boolean; bestScore: number; syncedOnline: boolean }> {
  const local = getLocalAcademyProgress();
  const localBest = local.quizScores[lessonId] || 0;
  const localCompleted = local.completedLessonIds.includes(lessonId);
  const nowIso = new Date().toISOString();

  const client = getSupabaseClient();
  const canSyncOnline = Boolean(isRealSupabaseUserId(userId) && client && isSupabaseConfigured());

  let remoteBest = 0;
  let remoteCompleted = false;
  let remoteCompletedAt: string | null = null;

  if (canSyncOnline && client && userId) {
    try {
      const { data: existingRow } = await client
        .from('academy_progress')
        .select('is_completed, best_score, completed_at')
        .eq('user_id', userId)
        .eq('lesson_id', String(lessonId))
        .maybeSingle();

      if (existingRow) {
        remoteBest = Number((existingRow as { best_score?: number }).best_score || 0);
        remoteCompleted = Boolean((existingRow as { is_completed?: boolean }).is_completed);
        remoteCompletedAt = (existingRow as { completed_at?: string | null }).completed_at || null;
      }
    } catch {
      // Pri chybe siete zachováme lokálny stav a databázový trigger chráni existujúce maximum
    }
  }

  const next = computeNextQuizResult({
    scorePct,
    localBest,
    localCompleted,
    remoteBest,
    remoteCompleted,
    remoteCompletedAt,
    nowIso,
  });

  local.quizScores[lessonId] = next.bestScore;
  if (next.isCompleted && !localCompleted) {
    local.completedLessonIds.push(lessonId);
  }
  local.completedLessonIds = Array.from(new Set(local.completedLessonIds)).sort((a, b) => a - b);
  saveLocalAcademyProgress(local);

  let syncedOnline = false;
  if (canSyncOnline && client && userId) {
    try {
      const { error } = await client.from('academy_progress').upsert(
        {
          user_id: userId,
          lesson_id: String(lessonId),
          is_completed: next.isCompleted,
          best_score: next.bestScore,
          completed_at: next.completedAt,
          updated_at: nowIso,
        },
        { onConflict: 'user_id,lesson_id' }
      );
      syncedOnline = !error;
    } catch (e) {
      console.warn('Nepodarilo sa okamžite synchronizovať kvíz do Supabase:', e);
    }
  }

  return { isCompleted: next.isCompleted, bestScore: next.bestScore, syncedOnline };
}

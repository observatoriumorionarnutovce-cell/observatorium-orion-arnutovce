import { ACADEMY_COURSES } from '../data/academyCoursesMeta';
import {
  AcademyGradeLetter,
  StudyActivityItem,
  UserAcademyProgress,
} from '../types/academy';
import { BilingualText } from '../types/encyclopedia';

export const ACADEMY_PASS_THRESHOLD = 70;

export interface AcademyGradeResult {
  letter: AcademyGradeLetter;
  passed: boolean;
  label: BilingualText;
  badgeTone: 'emerald' | 'sky' | 'amber' | 'rose';
}

/**
 * Jednotná hodnotiaca stupnica Orion Academy:
 * A: 90-100 %, B: 80-89 %, C: 70-79 %, D: 0-69 % (neúspešné, vyžaduje opakovanie)
 */
export function getAcademyGrade(scorePct: number): AcademyGradeResult {
  const score = Math.max(0, Math.min(100, Math.round(Number.isFinite(scorePct) ? scorePct : 0)));

  if (score >= 90) {
    return {
      letter: 'A',
      passed: true,
      label: { sk: 'Výborne (A)', en: 'Excellent (A)' },
      badgeTone: 'emerald',
    };
  }
  if (score >= 80) {
    return {
      letter: 'B',
      passed: true,
      label: { sk: 'Veľmi dobre (B)', en: 'Very Good (B)' },
      badgeTone: 'sky',
    };
  }
  if (score >= 70) {
    return {
      letter: 'C',
      passed: true,
      label: { sk: 'Dobre (C)', en: 'Good (C)' },
      badgeTone: 'amber',
    };
  }
  return {
    letter: 'D',
    passed: false,
    label: { sk: 'Nedostatočne (D)', en: 'Needs Review (D)' },
    badgeTone: 'rose',
  };
}

export function getStudyRecommendation(params: {
  scorePct: number;
  topicTitle: BilingualText;
  missedTopics?: BilingualText[];
  isSolarSafetyTopic?: boolean;
}): BilingualText {
  const grade = getAcademyGrade(params.scorePct);
  const missedListSk =
    params.missedTopics && params.missedTopics.length > 0
      ? ` Zamerajte sa najmä na: ${params.missedTopics
          .slice(0, 3)
          .map((m) => m.sk)
          .join('; ')}.`
      : '';
  const missedListEn =
    params.missedTopics && params.missedTopics.length > 0
      ? ` Focus especially on: ${params.missedTopics
          .slice(0, 3)
          .map((m) => m.en)
          .join('; ')}.`
      : '';

  if (grade.letter === 'A') {
    return {
      sk: `Vynikajúce zvládnutie témy „${params.topicTitle.sk}“. Splňte praktickú úlohu a pokračujte na ďalšiu lekciu alebo záverečný test kurzu.`,
      en: `Outstanding mastery of "${params.topicTitle.en}". Complete the practical task and move on to the next lesson or course exam.`,
    };
  }
  if (grade.letter === 'B') {
    return {
      sk: `Veľmi solídny výsledok v téme „${params.topicTitle.sk}“. Prejdite si vysvetlenia otázok, v ktorých ste zaváhali, a upevnite si kľúčové pojmy.${missedListSk}`,
      en: `Very solid result on "${params.topicTitle.en}". Review the explanations for missed items to lock in the key terms.${missedListEn}`,
    };
  }
  if (grade.letter === 'C') {
    return {
      sk: `Test ste úspešne zložili nad hranicou 70 %, no odporúčame ešte raz prečítať odborný výklad a kľúčové pojmy témy „${params.topicTitle.sk}“.${missedListSk}`,
      en: `You passed above the 70% threshold, though we recommend reviewing the core explanation and glossary of "${params.topicTitle.en}".${missedListEn}`,
    };
  }

  const safetyExtraSk = params.isSolarSafetyTopic
    ? ' Nezabudnite si osobitne zopakovať pravidlá bezpečného pozorovania Slnka s certifikovaným filtrom.'
    : '';
  const safetyExtraEn = params.isSolarSafetyTopic
    ? ' Be sure to pay special attention to certified solar filter safety procedures.'
    : '';

  return {
    sk: `Pre splnenie lekcie „${params.topicTitle.sk}“ je potrebných aspoň 70 %. Odporúčame preštudovať vedecké fakty, slovník pojmov a zopakovať si kvíz.${missedListSk}${safetyExtraSk}`,
    en: `At least 70% is required to pass "${params.topicTitle.en}". Review the scientific facts, key terms, and retake the quiz.${missedListEn}${safetyExtraEn}`,
  };
}

/**
 * Formátuje dátum do lokálneho YYYY-MM-DD (bez posunu časového pásma UTC).
 */
export function formatLocalDay(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseLocalDayToEpochDays(dayStr: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dayStr.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const utc = Date.UTC(year, month - 1, day);
  return Math.floor(utc / 86_400_000);
}

/**
 * Vypočíta aktuálnu aj najdlhšiu študijnú sériu (v dňoch) zo zoznamu dátumov YYYY-MM-DD.
 * Aktuálna séria zostáva aktívna, ak bol používateľ aktívny dnes alebo včera.
 */
export function computeStudyStreak(
  activityDates: string[] = [],
  referenceDateStr: string = formatLocalDay()
): { currentStreak: number; longestStreak: number; totalActiveDays: number } {
  const uniqueEpochs = Array.from(
    new Set(
      activityDates
        .map(parseLocalDayToEpochDays)
        .filter((n): n is number => n !== null)
    )
  ).sort((a, b) => a - b);

  if (uniqueEpochs.length === 0) {
    return { currentStreak: 0, longestStreak: 0, totalActiveDays: 0 };
  }

  let longestStreak = 1;
  let running = 1;
  for (let i = 1; i < uniqueEpochs.length; i++) {
    if (uniqueEpochs[i] === uniqueEpochs[i - 1] + 1) {
      running += 1;
      if (running > longestStreak) longestStreak = running;
    } else {
      running = 1;
    }
  }

  const refEpoch = parseLocalDayToEpochDays(referenceDateStr) ?? uniqueEpochs[uniqueEpochs.length - 1];
  const lastActiveEpoch = uniqueEpochs[uniqueEpochs.length - 1];

  let currentStreak = 0;
  if (lastActiveEpoch === refEpoch || lastActiveEpoch === refEpoch - 1) {
    currentStreak = 1;
    for (let i = uniqueEpochs.length - 2; i >= 0; i--) {
      if (uniqueEpochs[i] === uniqueEpochs[i + 1] - 1) {
        currentStreak += 1;
      } else {
        break;
      }
    }
  }

  return {
    currentStreak,
    longestStreak,
    totalActiveDays: uniqueEpochs.length,
  };
}

export interface AcademyBadgeDefinition {
  id:
    | 'prvy-krok'
    | 'absolvent-kurzu'
    | 'vytrvaly-student'
    | 'na-polceste'
    | 'majster-akademie'
    | 'dokonaly-vysledok'
    | 'prakticky-astronom'
    | 'tyzden-pod-hviezdami';
  icon: string;
  title: BilingualText;
  description: BilingualText;
  target: number;
}

export const ACADEMY_BADGES: AcademyBadgeDefinition[] = [
  {
    id: 'prvy-krok',
    icon: 'footprint',
    title: { sk: 'Prvý krok', en: 'First Step' },
    description: {
      sk: 'Dokončite prvú lekciu v Orion Academy (≥ 70 %).',
      en: 'Complete your first Orion Academy lesson (≥ 70%).',
    },
    target: 1,
  },
  {
    id: 'absolvent-kurzu',
    icon: 'workspace_premium',
    title: { sk: 'Absolvent kurzu', en: 'Course Graduate' },
    description: {
      sk: 'Dokončite všetkých 10 lekcií ľubovoľného kurzu.',
      en: 'Complete all 10 lessons in any course.',
    },
    target: 1,
  },
  {
    id: 'vytrvaly-student',
    icon: 'menu_book',
    title: { sk: 'Vytrvalý študent', en: 'Persistent Student' },
    description: {
      sk: 'Úspešne dokončite aspoň 15 lekcií akadémie.',
      en: 'Successfully complete at least 15 academy lessons.',
    },
    target: 15,
  },
  {
    id: 'na-polceste',
    icon: 'adjust',
    title: { sk: 'Na polceste', en: 'Halfway There' },
    description: {
      sk: 'Pokorte hranicu 50 dokončených lekcií zo 100.',
      en: 'Reach 50 completed lessons out of 100.',
    },
    target: 50,
  },
  {
    id: 'majster-akademie',
    icon: 'military_tech',
    title: { sk: 'Majster akadémie', en: 'Academy Master' },
    description: {
      sk: 'Dokončite všetkých 100 lekcií a zložte záverečnú skúšku akadémie (≥ 70 %).',
      en: 'Complete all 100 lessons and pass the comprehensive Academy Final Exam (≥ 70%).',
    },
    target: 101,
  },
  {
    id: 'dokonaly-vysledok',
    icon: 'verified',
    title: { sk: 'Dokonalý výsledok', en: 'Perfect Score' },
    description: {
      sk: 'Dosiahnite 100 % skóre aspoň v 3 lekciách alebo na záverečnej skúške.',
      en: 'Achieve 100% score in at least 3 lessons or on the Final Exam.',
    },
    target: 3,
  },
  {
    id: 'prakticky-astronom',
    icon: 'explore',
    title: { sk: 'Praktický astronóm', en: 'Practical Astronomer' },
    description: {
      sk: 'Splňte aspoň 10 praktických pozorovacích alebo výpočtových úloh.',
      en: 'Complete at least 10 practical observing or calculation tasks.',
    },
    target: 10,
  },
  {
    id: 'tyzden-pod-hviezdami',
    icon: 'nights_stay',
    title: { sk: 'Týždeň pod hviezdami', en: 'Week Under the Stars' },
    description: {
      sk: 'Študujte v Orion Academy aspoň 7 dní po sebe.',
      en: 'Maintain a study streak of at least 7 consecutive days.',
    },
    target: 7,
  },
];

export interface EvaluatedBadge extends AcademyBadgeDefinition {
  unlocked: boolean;
  current: number;
  progressPct: number;
}

export interface AcademyDashboardStats {
  totalLessons: number;
  totalCourses: number;
  completedLessonsCount: number;
  inProgressLessonsCount: number;
  completionPct: number;
  attemptedQuizzesCount: number;
  passedQuizzesCount: number;
  quizPassRatePct: number;
  averageScorePct: number;
  bestScorePct: number;
  perfectScoreLessonsCount: number;
  completedTasksCount: number;
  completedCoursesCount: number;
  passedCourseExamsCount: number;
  finalExamScore: number | null;
  finalExamPassed: boolean;
  currentStreakDays: number;
  longestStreakDays: number;
  totalActiveDays: number;
  lastStudiedLessonId: number | null;
  recentActivity: StudyActivityItem[];
}

export function computeAcademyDashboardStats(
  progress: UserAcademyProgress,
  referenceDateStr: string = formatLocalDay()
): AcademyDashboardStats {
  const completedSet = new Set(progress.completedLessonIds || []);
  const inProgressRaw = progress.inProgressLessonIds || [];
  const inProgressSet = new Set(inProgressRaw.filter((id) => !completedSet.has(id)));
  const quizScores = progress.quizScores || {};
  const completedTasks = new Set(progress.completedTaskIds || []);
  const courseExamScores = progress.courseExamScores || {};

  // Kvízy pod 70 % automaticky považujeme za rozpracované lekcie, ak ešte nie sú splnené
  Object.entries(quizScores).forEach(([idStr, score]) => {
    const id = Number(idStr);
    if (!isNaN(id) && !completedSet.has(id) && score >= 0) {
      inProgressSet.add(id);
    }
  });

  const scoreValues = Object.values(quizScores).filter((s) => Number.isFinite(s));
  const attemptedQuizzesCount = scoreValues.length;
  const passedQuizzesCount = scoreValues.filter((s) => s >= ACADEMY_PASS_THRESHOLD).length;
  const quizPassRatePct =
    attemptedQuizzesCount > 0 ? Math.round((passedQuizzesCount / attemptedQuizzesCount) * 100) : 0;
  const averageScorePct =
    attemptedQuizzesCount > 0
      ? Math.round(scoreValues.reduce((sum, s) => sum + s, 0) / attemptedQuizzesCount)
      : 0;

  const allScoresIncludingExams = [
    ...scoreValues,
    ...Object.values(courseExamScores),
    ...(progress.finalExamScore !== undefined ? [progress.finalExamScore] : []),
  ].filter((s) => Number.isFinite(s));

  const bestScorePct = allScoresIncludingExams.length > 0 ? Math.max(...allScoresIncludingExams) : 0;
  const perfectScoreLessonsCount = scoreValues.filter((s) => s === 100).length;

  let completedCoursesCount = 0;
  for (const course of ACADEMY_COURSES) {
    const startId = (course.id - 1) * 10 + 1;
    let allDone = true;
    for (let id = startId; id < startId + 10; id++) {
      if (!completedSet.has(id)) {
        allDone = false;
        break;
      }
    }
    if (allDone) completedCoursesCount += 1;
  }

  const passedCourseExamsCount = Object.values(courseExamScores).filter(
    (s) => s >= ACADEMY_PASS_THRESHOLD
  ).length;
  const finalExamScore = progress.finalExamScore ?? null;
  const finalExamPassed = finalExamScore !== null && finalExamScore >= ACADEMY_PASS_THRESHOLD;

  const streak = computeStudyStreak(progress.activityDates || [], referenceDateStr);

  return {
    totalLessons: 100,
    totalCourses: ACADEMY_COURSES.length,
    completedLessonsCount: completedSet.size,
    inProgressLessonsCount: inProgressSet.size,
    completionPct: Math.round((completedSet.size / 100) * 100),
    attemptedQuizzesCount,
    passedQuizzesCount,
    quizPassRatePct,
    averageScorePct,
    bestScorePct,
    perfectScoreLessonsCount,
    completedTasksCount: completedTasks.size,
    completedCoursesCount,
    passedCourseExamsCount,
    finalExamScore,
    finalExamPassed,
    currentStreakDays: streak.currentStreak,
    longestStreakDays: streak.longestStreak,
    totalActiveDays: streak.totalActiveDays,
    lastStudiedLessonId: progress.lastStudiedLessonId ?? null,
    recentActivity: (progress.activityHistory || []).slice(0, 8),
  };
}

export function evaluateAcademyBadges(
  progress: UserAcademyProgress,
  referenceDateStr: string = formatLocalDay()
): EvaluatedBadge[] {
  const stats = computeAcademyDashboardStats(progress, referenceDateStr);

  return ACADEMY_BADGES.map((badge) => {
    let current = 0;
    let unlocked = false;

    switch (badge.id) {
      case 'prvy-krok':
        current = Math.min(1, stats.completedLessonsCount);
        unlocked = stats.completedLessonsCount >= 1;
        break;
      case 'absolvent-kurzu':
        current = Math.min(1, stats.completedCoursesCount);
        unlocked = stats.completedCoursesCount >= 1;
        break;
      case 'vytrvaly-student':
        current = Math.min(15, stats.completedLessonsCount);
        unlocked = stats.completedLessonsCount >= 15;
        break;
      case 'na-polceste':
        current = Math.min(50, stats.completedLessonsCount);
        unlocked = stats.completedLessonsCount >= 50;
        break;
      case 'majster-akademie':
        current = Math.min(100, stats.completedLessonsCount) + (stats.finalExamPassed ? 1 : 0);
        unlocked = stats.completedLessonsCount >= 100 && stats.finalExamPassed;
        break;
      case 'dokonaly-vysledok':
        current = stats.finalExamScore === 100 ? 3 : Math.min(3, stats.perfectScoreLessonsCount);
        unlocked = stats.perfectScoreLessonsCount >= 3 || stats.finalExamScore === 100;
        break;
      case 'prakticky-astronom':
        current = Math.min(10, stats.completedTasksCount);
        unlocked = stats.completedTasksCount >= 10;
        break;
      case 'tyzden-pod-hviezdami':
        current = Math.min(7, stats.longestStreakDays);
        unlocked = stats.longestStreakDays >= 7;
        break;
    }

    const progressPct = Math.min(100, Math.round((current / badge.target) * 100));

    return {
      ...badge,
      unlocked,
      current,
      progressPct,
    };
  });
}

/**
 * Deterministicky premieša možnosti otázky pre konkrétny pokus (ak treba rovnomerné rozloženie alebo opakovaný pokus),
 * pričom zachová presnú mapu správneho indexu.
 */
export function getBalancedOptionOrder(questionSeed: number, attemptSeed: number = 0): number[] {
  const base = [0, 1, 2, 3];
  const shift = Math.abs((questionSeed * 7 + attemptSeed * 3) % 4);
  if (shift === 0 && attemptSeed === 0) return base;
  const order: number[] = [];
  for (let i = 0; i < 4; i++) {
    order.push(base[(i + shift) % 4]);
  }
  return order;
}

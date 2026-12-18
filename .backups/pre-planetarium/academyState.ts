import {
  AcademyAgeGroup,
  AcademyCertificateRecord,
  AcademyDepthLevel,
  AcademyLanguage,
  AcademyResearchProject,
  AcademyStudyGoal,
  AcademyStudyPace,
  AcademyStudyPathId,
  AcademyV2State,
} from '../types/academy';
import { isStorageAllowed } from './cookieConsent';
import { getAcademyGrade } from './academyLogic';
import { ACADEMY_STUDY_FIELDS } from '../data/academy/fields';
import { ACADEMY_UI } from '../data/academy/i18n';

const V2_STORAGE_KEY = 'orion_academy_v2_state';

export const DEFAULT_GOALS: AcademyStudyGoal[] = [
  {
    id: 'goal-lessons-5',
    title: 'Dokončiť prvých 5 lekcií',
    targetCount: 5,
    currentCount: 0,
    unit: 'lessons',
    completed: false,
  },
  {
    id: 'goal-labs-3',
    title: 'Otestovať 3 simulácie v Laboratóriu Orion',
    targetCount: 3,
    currentCount: 0,
    unit: 'labs',
    completed: false,
  },
  {
    id: 'goal-tasks-2',
    title: 'Splniť 2 praktické astronomické úlohy',
    targetCount: 2,
    currentCount: 0,
    unit: 'tasks',
    completed: false,
  },
];

export function createInitialAcademyV2State(): AcademyV2State {
  return {
    language: 'sk',
    ageGroup: 'adult',
    studyPace: 'standard',
    defaultDepth: 'extended',
    activeStudyPaths: ['free', 'sequential'],
    selectedFieldIds: ['slnecna-sustava', 'pozorovacia-astronomia'],
    learnerName: 'Pozorovateľ oblohy',
    gamificationEnabled: true,
    xp: 0,
    collectedObjectIds: [],
    completedPracticalIds: [],
    completedLabIds: [],
    completedMissionIds: [],
    fieldScores: {},
    goals: DEFAULT_GOALS.map((g) => ({ ...g })),
    certificates: [],
    projects: [],
    examHistory: [],
  };
}

let volatileAcademyV2State: AcademyV2State = createInitialAcademyV2State();

export function loadAcademyV2State(): AcademyV2State {
  if (!isStorageAllowed() || typeof localStorage === 'undefined') {
    return volatileAcademyV2State;
  }
  try {
    const raw = localStorage.getItem(V2_STORAGE_KEY);
    if (!raw) return createInitialAcademyV2State();
    const parsed = JSON.parse(raw) as Partial<AcademyV2State>;
    return {
      ...createInitialAcademyV2State(),
      ...parsed,
      goals: Array.isArray(parsed.goals) && parsed.goals.length > 0 ? parsed.goals : DEFAULT_GOALS,
      certificates: Array.isArray(parsed.certificates) ? parsed.certificates : [],
      projects: Array.isArray(parsed.projects) ? parsed.projects : [],
      examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : [],
      fieldScores: parsed.fieldScores && typeof parsed.fieldScores === 'object' ? parsed.fieldScores : {},
    };
  } catch {
    return createInitialAcademyV2State();
  }
}

export function saveAcademyV2State(nextState: AcademyV2State): AcademyV2State {
  volatileAcademyV2State = nextState;
  if (isStorageAllowed()) {
    try {
      localStorage.setItem(V2_STORAGE_KEY, JSON.stringify(nextState));
    } catch {
      // ignore quota errors
    }
  }
  return nextState;
}

export function resetAcademyV2State(): AcademyV2State {
  volatileAcademyV2State = createInitialAcademyV2State();
  if (isStorageAllowed()) {
    try {
      localStorage.removeItem(V2_STORAGE_KEY);
      localStorage.removeItem('orion_academy_completed');
      localStorage.removeItem('orion_academy_quiz_scores');
    } catch {
      // ignore
    }
  }
  return volatileAcademyV2State;
}

export function getStudentRankFromXp(xp: number): {
  level: number;
  titleSk: string;
  titleEn: string;
  nextLevelXp: number;
} {
  const safeXp = Math.max(0, Math.round(xp));
  const level = Math.floor(safeXp / 150) + 1;
  const ranks = [
    { sk: 'Pozorovateľ začiatočník', en: 'Novice Stargazer' },
    { sk: 'Mapovateľ súhvezdí', en: 'Constellation Mapper' },
    { sk: 'Operátor teleskopu', en: 'Telescope Operator' },
    { sk: 'Astrofotograf & Analytik', en: 'Astrophotographer & Analyst' },
    { sk: 'Astrofyzikálny bádateľ', en: 'Astrophysics Researcher' },
    { sk: 'Senior akademik Orionu', en: 'Senior Orion Academic' },
  ];
  const rank = ranks[Math.min(ranks.length - 1, level - 1)];
  return {
    level,
    titleSk: rank.sk,
    titleEn: rank.en,
    nextLevelXp: level * 150,
  };
}

export function awardAcademyXp(state: AcademyV2State, amount: number): AcademyV2State {
  if (!state.gamificationEnabled || amount <= 0) return state;
  return saveAcademyV2State({
    ...state,
    xp: state.xp + Math.round(amount),
  });
}

export function computeFieldStrengthsAndWeaknesses(
  fieldScores: Record<string, number[]>
): {
  strongFields: { fieldId: string; titleSk: string; avgPct: number }[];
  weakFields: { fieldId: string; titleSk: string; avgPct: number }[];
  allSummaries: { fieldId: string; titleSk: string; avgPct: number | null; attempts: number }[];
} {
  const allSummaries = ACADEMY_STUDY_FIELDS.map((field) => {
    const scores = fieldScores[field.id] || [];
    const avgPct =
      scores.length > 0
        ? Math.round(scores.reduce((sum, v) => sum + v, 0) / scores.length)
        : null;
    return {
      fieldId: field.id,
      titleSk: field.title.sk,
      avgPct,
      attempts: scores.length,
    };
  });

  const attempted = allSummaries.filter((s) => s.avgPct !== null) as {
    fieldId: string;
    titleSk: string;
    avgPct: number;
    attempts: number;
  }[];

  const strongFields = [...attempted]
    .filter((s) => s.avgPct >= 75)
    .sort((a, b) => b.avgPct - a.avgPct)
    .slice(0, 4);

  const weakFields = [...attempted]
    .filter((s) => s.avgPct < 75)
    .sort((a, b) => a.avgPct - b.avgPct)
    .slice(0, 4);

  return { strongFields, weakFields, allSummaries };
}

export function issueInternalCertificate(
  state: AcademyV2State,
  params: {
    holderName: string;
    titleSk: string;
    titleEn: string;
    scopeType: AcademyCertificateRecord['scopeType'];
    scopeId: string;
    scorePct: number;
  }
): { state: AcademyV2State; certificate: AcademyCertificateRecord | null; reason?: string } {
  if (params.scorePct < 70) {
    return {
      state,
      certificate: null,
      reason: 'Na vydanie interného certifikátu je potrebné dosiahnuť aspoň 70 % v záverečnej skúške.',
    };
  }

  const grade = getAcademyGrade(params.scorePct);
  const nowIso = new Date().toISOString();
  const code = `ORION-${params.scopeId.toUpperCase().slice(0, 8)}-${nowIso.slice(0, 10).replace(/-/g, '')}`;

  const certificate: AcademyCertificateRecord = {
    id: `cert-${Date.now()}`,
    code,
    holderName: params.holderName.trim() || state.learnerName || 'Študent Akadémie Orion',
    title: { sk: params.titleSk, en: params.titleEn },
    scopeType: params.scopeType,
    scopeId: params.scopeId,
    scorePct: Math.round(params.scorePct),
    gradeLetter: grade.letter,
    issuedAtIso: nowIso,
    disclaimer: ACADEMY_UI.certificateDisclaimer,
  };

  const filtered = state.certificates.filter((c) => !(c.scopeType === params.scopeType && c.scopeId === params.scopeId));
  const nextState = saveAcademyV2State({
    ...state,
    certificates: [certificate, ...filtered],
  });

  return { state: nextState, certificate };
}

export function upsertResearchProject(
  state: AcademyV2State,
  project: Omit<AcademyResearchProject, 'updatedAtIso'>
): AcademyV2State {
  const nextProj: AcademyResearchProject = {
    ...project,
    updatedAtIso: new Date().toISOString(),
  };
  const existingIdx = state.projects.findIndex((p) => p.id === project.id);
  const nextProjects =
    existingIdx >= 0
      ? state.projects.map((p, idx) => (idx === existingIdx ? nextProj : p))
      : [nextProj, ...state.projects];

  return saveAcademyV2State({
    ...state,
    projects: nextProjects,
  });
}

export function setAcademyPreferences(
  state: AcademyV2State,
  patch: Partial<{
    language: AcademyLanguage;
    ageGroup: AcademyAgeGroup;
    studyPace: AcademyStudyPace;
    defaultDepth: AcademyDepthLevel;
    activeStudyPaths: AcademyStudyPathId[];
    selectedFieldIds: string[];
    learnerName: string;
    gamificationEnabled: boolean;
  }>
): AcademyV2State {
  return saveAcademyV2State({
    ...state,
    ...patch,
  });
}

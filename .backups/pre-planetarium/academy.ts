import { BilingualText } from './encyclopedia';
import { MainPageId, ObservingSubSection, SkySubSection } from './navigation';

export type AcademyGradeLetter = 'A' | 'B' | 'C' | 'D';

export type AcademyLanguage = 'sk' | 'cs' | 'en' | 'de' | 'pl' | (string & {});

export type LocalizedText = BilingualText | (BilingualText & {
  cs?: string;
  de?: string;
  pl?: string;
  [langCode: string]: string | undefined;
});

export type AcademyDepthLevel = 'basic' | 'extended' | 'expert';
export type AcademyAgeGroup = 'kids' | 'youth' | 'adult' | 'researcher';
export type AcademyStudyPace = 'relaxed' | 'standard' | 'intensive';

export type AcademyStudyPathId =
  | 'free'
  | 'sequential'
  | 'thematic'
  | 'individual'
  | 'specialized'
  | 'preparatory';

export type AcademySectionId =
  | 'overview'
  | 'fields'
  | 'courses'
  | 'my-study'
  | 'exams'
  | 'lab'
  | 'practical'
  | 'library'
  | 'ai-teacher'
  | 'projects'
  | 'certificates'
  | 'achievements'
  | 'settings';

export type AcademyDiagramType =
  | 'orbit'
  | 'spectrum'
  | 'hr-diagram'
  | 'eclipse'
  | 'telescope-optics'
  | 'black-hole'
  | 'transit'
  | 'expansion';

export type InteractiveQuestionType =
  | 'single-choice'
  | 'multi-select'
  | 'true-false'
  | 'fill-blank'
  | 'term-match'
  | 'image-match'
  | 'calculation'
  | 'open-ended'
  | 'scientific-problem'
  | 'simulation-based';

export interface InteractiveQuestionBase {
  id: string;
  type: InteractiveQuestionType;
  fieldId?: string;
  depth?: AcademyDepthLevel;
  prompt: LocalizedText;
  explanation: LocalizedText;
  wrongHint?: LocalizedText;
}

export interface SingleChoiceQuestion extends InteractiveQuestionBase {
  type: 'single-choice' | 'scientific-problem' | 'simulation-based';
  options: LocalizedText[];
  correctIndex: number;
  simulationContext?: LocalizedText;
}

export interface MultiSelectQuestion extends InteractiveQuestionBase {
  type: 'multi-select';
  options: LocalizedText[];
  correctIndices: number[];
}

export interface TrueFalseQuestion extends InteractiveQuestionBase {
  type: 'true-false';
  statement: LocalizedText;
  correctAnswer: boolean;
}

export interface FillBlankQuestion extends InteractiveQuestionBase {
  type: 'fill-blank';
  templateText: LocalizedText; // contains ____
  acceptedAnswers: string[];
  caseSensitive?: boolean;
}

export interface TermMatchPair {
  id: string;
  left: LocalizedText;
  right: LocalizedText;
}

export interface TermMatchQuestion extends InteractiveQuestionBase {
  type: 'term-match';
  pairs: TermMatchPair[];
}

export interface ImageMatchItem {
  id: string;
  visualKind: AcademyDiagramType | 'moon-phase' | 'constellation' | 'spectrum-band' | 'galaxy-type';
  label: LocalizedText;
  caption: LocalizedText;
}

export interface ImageMatchQuestion extends InteractiveQuestionBase {
  type: 'image-match';
  items: ImageMatchItem[];
  targetDescription: LocalizedText;
  correctItemId: string;
}

export interface CalculationQuestion extends InteractiveQuestionBase {
  type: 'calculation';
  formulaHint: string;
  unit: string;
  expectedValue: number;
  tolerancePercent: number;
  stepsSk: string;
  stepsEn: string;
}

export interface OpenEndedQuestion extends InteractiveQuestionBase {
  type: 'open-ended';
  rubricKeywords: string[];
  sampleAnswer: LocalizedText;
}

export type InteractiveQuestion =
  | SingleChoiceQuestion
  | MultiSelectQuestion
  | TrueFalseQuestion
  | FillBlankQuestion
  | TermMatchQuestion
  | ImageMatchQuestion
  | CalculationQuestion
  | OpenEndedQuestion;

export interface AcademyField {
  id: string;
  order: number;
  title: LocalizedText;
  subtitle: LocalizedText;
  description: LocalizedText;
  icon: string;
  difficultyRange: 'začiatočník – expert' | 'začiatočník – pokročilý' | 'pokročilý – expert';
  courseIds: number[];
  recommendedAgeGroups: AcademyAgeGroup[];
  keyFormulas: string[];
  prerequisites: string[];
  accentColor: 'gold' | 'electric' | 'amber' | 'emerald';
}

export interface AcademyPracticalTarget {
  page: MainPageId;
  label: BilingualText;
  skySection?: SkySubSection;
  observingSection?: ObservingSubSection;
  encyclopediaCategory?: string;
  encyclopediaHubMode?: 'catalog' | 'atlas' | 'science';
  academySection?: AcademySectionId;
}

export interface AcademyQuizQuestion {
  question: BilingualText;
  options: BilingualText[];
  correctIndex: number;
  explanation: BilingualText;
  lessonRefId?: number;
}

export interface AcademyLesson {
  id: number;
  courseId: number;
  fieldId?: string;
  title: BilingualText;
  intro: BilingualText;
  objectives: BilingualText[];
  content: BilingualText;
  uncertaintyNote?: BilingualText;
  isSolarSafetyRequired?: boolean;
  terms: { term: BilingualText; definition: BilingualText }[];
  facts: BilingualText[];
  practicalTask: BilingualText;
  practicalTaskTarget?: AcademyPracticalTarget;
  summary: BilingualText;
  nextConnection?: BilingualText;
  quiz: AcademyQuizQuestion[];
}

export interface LessonDepthLayer {
  level: AcademyDepthLevel;
  estimatedMinutes: number;
  explanation: LocalizedText;
  physicalLaws?: string[];
  formulas?: { name: LocalizedText; expression: string; variables: LocalizedText }[];
  diagramType: AcademyDiagramType;
  diagramCaption: LocalizedText;
  realExamples: LocalizedText[];
  scientificSources?: { label: string; url: string }[];
  practiceQuestions: InteractiveQuestion[];
}

export interface AcademyCourse {
  id: number;
  title: BilingualText;
  description: BilingualText;
  difficulty: 'začiatočník' | 'pokročilý' | 'expert';
  lessonsCount: number;
  icon: string;
  fieldId?: string;
}

export interface AcademyExam {
  id: string;
  courseId?: number;
  fieldId?: string;
  title: BilingualText;
  description: BilingualText;
  passThreshold: number;
  questions: AcademyQuizQuestion[];
  interactiveQuestions?: InteractiveQuestion[];
}

export interface StudyActivityItem {
  id: string;
  date: string; // YYYY-MM-DD
  timestamp: string; // ISO
  type:
    | 'lesson_started'
    | 'lesson_quiz'
    | 'practical_task'
    | 'course_exam'
    | 'final_exam'
    | 'lab_experiment'
    | 'project_update';
  lessonId?: number;
  courseId?: number;
  fieldId?: string;
  scorePct?: number;
  passed?: boolean;
  title: string;
}

export interface AcademyStudyGoal {
  id: string;
  title: string;
  targetCount: number;
  currentCount: number;
  unit: 'lessons' | 'quizzes' | 'labs' | 'tasks';
  completed: boolean;
}

export interface AcademyCertificateRecord {
  id: string;
  code: string;
  holderName: string;
  title: LocalizedText;
  scopeType: 'course' | 'field' | 'program' | 'academy';
  scopeId: string;
  scorePct: number;
  gradeLetter: AcademyGradeLetter;
  issuedAtIso: string;
  disclaimer: LocalizedText;
}

export interface AcademyResearchProject {
  id: string;
  title: string;
  fieldId: string;
  hypothesis: string;
  methodology: string;
  observations: string;
  measurements: string;
  conclusion: string;
  status: 'navrh' | 'prebieha' | 'dokonceny';
  updatedAtIso: string;
}

export interface AcademyV2State {
  language: AcademyLanguage;
  ageGroup: AcademyAgeGroup;
  studyPace: AcademyStudyPace;
  defaultDepth: AcademyDepthLevel;
  activeStudyPaths: AcademyStudyPathId[];
  selectedFieldIds: string[];
  learnerName: string;
  gamificationEnabled: boolean;
  xp: number;
  collectedObjectIds: string[];
  completedPracticalIds: string[];
  completedLabIds: string[];
  completedMissionIds: string[];
  fieldScores: Record<string, number[]>;
  goals: AcademyStudyGoal[];
  certificates: AcademyCertificateRecord[];
  projects: AcademyResearchProject[];
  examHistory: {
    id: string;
    examId: string;
    title: string;
    scorePct: number;
    passed: boolean;
    grade: AcademyGradeLetter;
    timestampIso: string;
  }[];
}

export interface UserAcademyProgress {
  completedLessonIds: number[];
  quizScores: Record<number, number>; // lessonId -> best score %
  inProgressLessonIds?: number[];
  lastStudiedLessonId?: number;
  completedTaskIds?: number[];
  lastAttemptScores?: Record<number, number>;
  courseExamScores?: Record<number, number>; // courseId (1..10) -> best score %
  finalExamScore?: number; // best score % on comprehensive final exam
  activityDates?: string[]; // sorted unique YYYY-MM-DD local dates
  activityHistory?: StudyActivityItem[]; // newest first, capped reasonably
}

export interface UserProfile {
  id: string;
  username: string;
  displayName: string;
  role?: 'member' | 'moderator' | 'admin';
  avatarUrl?: string;
  bio?: string;
  location?: string;
  equipment?: string;
  preferredUnits?: 'metric' | 'imperial';
  astronomyInterests?: string[];
  favoritePlanets?: string[];
  favoriteGalaxies?: string[];
  isPublic: boolean;
  createdAt: string;
}

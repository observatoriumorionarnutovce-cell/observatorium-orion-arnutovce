import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AcademyExam,
  AcademySectionId,
  AcademyStudyPathId,
  AcademyV2State,
  UserAcademyProgress,
} from '../types/academy';
import { WeatherState } from '../data/observatoryData';
import { NavigateFn } from '../types/navigation';
import { tUi } from '../data/academy/i18n';
import { getLocalAcademyProgress } from '../utils/academySyncService';
import { computeAcademyDashboardStats } from '../utils/academyLogic';
import { useCookieConsentStatus } from '../components/CookieConsentBanner';
import {
  awardAcademyXp,
  issueInternalCertificate,
  loadAcademyV2State,
  resetAcademyV2State,
  saveAcademyV2State,
  setAcademyPreferences,
  upsertResearchProject,
} from '../utils/academyState';
import {
  AcademyCoursesSection,
  AcademyFieldsSection,
  AcademyOverviewSection,
} from '../components/academy/AcademyCoursesAndFieldsSections';
import {
  AcademyExamsSection,
  AcademyMyStudySection,
} from '../components/academy/AcademyStudyAndExamsSections';
import { AcademyLabSection } from '../components/academy/AcademyLabSection';
import {
  AcademyLibrarySection,
  AcademyPracticalSection,
} from '../components/academy/AcademyPracticalAndLibrarySections';
import {
  AcademyAchievementsSection,
  AcademyAITeacherSection,
  AcademyCertificatesSection,
  AcademyProjectsSection,
  AcademySettingsSection,
} from '../components/academy/AcademyTutorProjectsCertsSections';

interface OrionAcademyPageProps {
  onNavigate: NavigateFn;
  onOpenLesson: (lessonId: number) => void;
  weather?: WeatherState;
}

const ACADEMY_NAV_ITEMS: { id: AcademySectionId; i18nKey: string; icon: string }[] = [
  { id: 'overview', i18nKey: 'nav_overview', icon: 'dashboard' },
  { id: 'fields', i18nKey: 'nav_fields', icon: 'school' },
  { id: 'courses', i18nKey: 'nav_courses', icon: 'menu_book' },
  { id: 'my-study', i18nKey: 'nav_my_study', icon: 'person_book' },
  { id: 'exams', i18nKey: 'nav_exams', icon: 'quiz' },
  { id: 'lab', i18nKey: 'nav_lab', icon: 'science' },
  { id: 'practical', i18nKey: 'nav_practical', icon: 'explore' },
  { id: 'library', i18nKey: 'nav_library', icon: 'local_library' },
  { id: 'ai-teacher', i18nKey: 'nav_ai_teacher', icon: 'psychology' },
  { id: 'projects', i18nKey: 'nav_projects', icon: 'biotech' },
  { id: 'certificates', i18nKey: 'nav_certificates', icon: 'workspace_premium' },
  { id: 'achievements', i18nKey: 'nav_achievements', icon: 'military_tech' },
  { id: 'settings', i18nKey: 'nav_settings', icon: 'tune' },
];

export function OrionAcademyPage({ onNavigate, onOpenLesson, weather }: OrionAcademyPageProps) {
  const consentStatus = useCookieConsentStatus();
  const storageAllowed = consentStatus === 'accepted';

  const [activeSection, setActiveSection] = useState<AcademySectionId>('overview');
  const [selectedFieldFilter, setSelectedFieldFilter] = useState<string>('all');
  const [progress, setProgress] = useState<UserAcademyProgress>(() => getLocalAcademyProgress());
  const [v2State, setV2State] = useState<AcademyV2State>(() => loadAcademyV2State());
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showNotice = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4500);
  }, []);

  const refreshState = useCallback(() => {
    setProgress(getLocalAcademyProgress());
    setV2State(loadAcademyV2State());
  }, []);

  useEffect(() => {
    refreshState();
  }, [refreshState, consentStatus]);

  const lang = v2State.language || 'sk';
  const stats = useMemo(() => computeAcademyDashboardStats(progress), [progress]);

  const updateV2 = useCallback((updater: (prev: AcademyV2State) => AcademyV2State) => {
    setV2State((prev) => {
      const next = updater(prev);
      saveAcademyV2State(next);
      return next;
    });
  }, []);

  const handleToggleFieldPlan = (fieldId: string) => {
    updateV2((prev) => {
      const exists = prev.selectedFieldIds.includes(fieldId);
      const selectedFieldIds = exists
        ? prev.selectedFieldIds.filter((id) => id !== fieldId)
        : [...prev.selectedFieldIds, fieldId];
      return { ...prev, selectedFieldIds };
    });
  };

  const handleToggleStudyPath = (pathId: AcademyStudyPathId) => {
    updateV2((prev) => {
      const exists = prev.activeStudyPaths.includes(pathId);
      const activeStudyPaths = exists
        ? prev.activeStudyPaths.filter((p) => p !== pathId)
        : [...prev.activeStudyPaths, pathId];
      return {
        ...prev,
        activeStudyPaths: activeStudyPaths.length > 0 ? activeStudyPaths : ['free'],
      };
    });
  };

  const handleSubmitExamResult = ({
    exam,
    scorePct,
    passed,
  }: {
    exam: AcademyExam;
    scorePct: number;
    passed: boolean;
  }) => {
    updateV2((prev) => {
      const nextHistory = [
        {
          id: `ex-${Date.now()}`,
          examId: exam.id,
          title: exam.title.sk,
          scorePct,
          passed,
          grade: (scorePct >= 90 ? 'A' : scorePct >= 80 ? 'B' : scorePct >= 70 ? 'C' : 'D') as 'A' | 'B' | 'C' | 'D',
          timestampIso: new Date().toISOString(),
        },
        ...prev.examHistory,
      ].slice(0, 30);

      const nextFieldScores = { ...prev.fieldScores };
      const targetField = exam.fieldId || 'astrofyzika';
      nextFieldScores[targetField] = [...(nextFieldScores[targetField] || []), scorePct];

      const xpGain = prev.gamificationEnabled ? (passed ? 80 : 25) : 0;
      return {
        ...prev,
        examHistory: nextHistory,
        fieldScores: nextFieldScores,
        xp: prev.xp + xpGain,
      };
    });
    showNotice(passed ? `Skúška úspešná (${scorePct}%).` : `Skúška zaznamenaná (${scorePct}%). Prejdite si vysvetlenia nižšie.`);
  };

  const handleRecordLabExperiment = (labId: string, label: string) => {
    updateV2((prev) => {
      const exists = prev.completedLabIds.includes(labId);
      const completedLabIds = exists ? prev.completedLabIds : [...prev.completedLabIds, labId];
      const xpGain = !exists && prev.gamificationEnabled ? 35 : 0;
      return { ...prev, completedLabIds, xp: prev.xp + xpGain };
    });
    showNotice(`Experiment „${label}“ bol zaznamenaný.`);
  };

  const handleTogglePracticalDone = (taskId: string) => {
    updateV2((prev) => {
      const exists = prev.completedPracticalIds.includes(taskId);
      const completedPracticalIds = exists
        ? prev.completedPracticalIds.filter((id) => id !== taskId)
        : [...prev.completedPracticalIds, taskId];
      const xpGain = !exists && prev.gamificationEnabled ? 45 : 0;
      return { ...prev, completedPracticalIds, xp: prev.xp + xpGain };
    });
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col pt-4 pb-16">
      {/* Academy Header Strip */}
      <header className="bg-surface-container-low border-b border-outline-variant/25 py-6 px-4 sm:px-6">
        <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono text-on-surface-variant">
              <span className="text-primary font-semibold uppercase tracking-wider">
                Observatórium Orion – Arnutovce
              </span>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <span>
                {storageAllowed
                  ? tUi('privacyBannerAccepted', lang)
                  : tUi('privacyBannerTemporary', lang)}
              </span>
            </div>
            <h1 className="font-headline-lg text-3xl sm:text-4xl text-starlight-white">
              {tUi('academyBrand', lang)}
            </h1>
            <p className="text-xs sm:text-sm text-on-surface-variant max-w-3xl">
              {tUi('academySubtitle', lang)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('encyklopedia')}
              className="px-3 py-2 rounded-xl bg-surface-container border border-outline-variant/40 text-xs font-medium text-on-surface-variant hover:text-primary hover:border-primary/50 cursor-pointer inline-flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-sm text-electric" aria-hidden="true">menu_book</span>
              <span>Encyklopédia</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('aktualne-na-oblohe')}
              className="px-3 py-2 rounded-xl bg-surface-container border border-outline-variant/40 text-xs font-medium text-on-surface-variant hover:text-primary hover:border-primary/50 cursor-pointer inline-flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-sm text-primary" aria-hidden="true">public</span>
              <span>Planetárium</span>
            </button>
            {v2State.gamificationEnabled && (
              <div className="bg-surface-container px-4 py-2 rounded-xl border border-outline-variant/35 text-xs font-mono tabular-nums">
                <span className="text-primary font-bold">{v2State.xp} XP</span>
              </div>
            )}
            <button
              type="button"
              onClick={() => setActiveSection('settings')}
              className="px-3.5 py-2 rounded-xl bg-surface-container border border-outline-variant/40 text-xs font-mono text-on-surface hover:border-primary/50 cursor-pointer uppercase"
            >
              {tUi('languageBadgePrefix', lang)}: {lang}
            </button>
          </div>
        </div>
      </header>

      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 pt-4"
        >
          <div className="bg-primary/15 border border-primary/40 text-primary px-4 py-2.5 rounded-xl text-xs font-mono">
            {toastMsg}
          </div>
        </div>
      )}

      {/* Main 13-Section Shell */}
      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-8 flex flex-col lg:flex-row gap-8">
        {/* Left Navigation (13 sections) */}
        <aside className="lg:w-64 shrink-0">
          {/* Mobile Section Select */}
          <div className="lg:hidden mb-4">
            <label className="flex flex-col gap-1 text-xs font-mono text-on-surface-variant">
              Sekcia Akadémie Orion:
              <select
                aria-label="Navigácia Akadémie Orion"
                value={activeSection}
                onChange={(e) => setActiveSection(e.target.value as AcademySectionId)}
                className="bg-surface-container border border-outline-variant/35 rounded-xl px-4 py-3 text-sm text-on-surface"
              >
                {ACADEMY_NAV_ITEMS.map((item, idx) => (
                  <option key={item.id} value={item.id}>
                    {idx + 1}. {tUi(item.i18nKey, lang)}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Desktop Vertical Navigation */}
          <nav
            aria-label="Sekcie Akadémie Orion"
            className="hidden lg:flex flex-col gap-0.5 bg-surface-container-low p-2.5 rounded-2xl border border-outline-variant/25 sticky top-20 max-h-[calc(100vh-5.5rem)] overflow-y-auto"
          >
            {ACADEMY_NAV_ITEMS.map((item, idx) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-2.5 transition-colors cursor-pointer ${
                    active
                      ? 'bg-primary text-on-primary font-semibold'
                      : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                  }`}
                >
                  <span className="material-symbols-outlined text-base shrink-0" aria-hidden="true">{item.icon}</span>
                  <span className="truncate">
                    {idx + 1}. {tUi(item.i18nKey, lang)}
                  </span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Active Section Body */}
        <main className="flex-1 min-w-0">
          {activeSection === 'overview' && (
            <AcademyOverviewSection
              lang={lang}
              v2State={v2State}
              stats={stats}
              storageAllowed={storageAllowed}
              onSelectSection={setActiveSection}
              onOpenLesson={onOpenLesson}
              onSelectDepth={(depth) =>
                updateV2((prev) => setAcademyPreferences(prev, { defaultDepth: depth }))
              }
            />
          )}

          {activeSection === 'fields' && (
            <AcademyFieldsSection
              lang={lang}
              selectedFieldIds={v2State.selectedFieldIds}
              onToggleFieldPlan={handleToggleFieldPlan}
              onFilterCoursesByField={(fieldId) => {
                setSelectedFieldFilter(fieldId);
                setActiveSection('courses');
              }}
            />
          )}

          {activeSection === 'courses' && (
            <AcademyCoursesSection
              lang={lang}
              completedLessons={progress.completedLessonIds}
              quizScores={progress.quizScores}
              selectedFieldFilter={selectedFieldFilter}
              onChangeFieldFilter={setSelectedFieldFilter}
              defaultDepth={v2State.defaultDepth}
              ageGroup={v2State.ageGroup}
              onOpenLesson={onOpenLesson}
            />
          )}

          {activeSection === 'my-study' && (
            <AcademyMyStudySection
              lang={lang}
              v2State={v2State}
              stats={stats}
              onToggleStudyPath={handleToggleStudyPath}
              onToggleGoalDone={(goalId) =>
                updateV2((prev) => ({
                  ...prev,
                  goals: prev.goals.map((g) => (g.id === goalId ? { ...g, completed: !g.completed } : g)),
                }))
              }
              onAddGoal={(title, targetCount) =>
                updateV2((prev) => ({
                  ...prev,
                  goals: [
                    ...prev.goals,
                    { id: `g-${Date.now()}`, title, targetCount, currentCount: 0, unit: 'lessons', completed: false },
                  ],
                }))
              }
              onOpenLesson={onOpenLesson}
            />
          )}

          {activeSection === 'exams' && (
            <AcademyExamsSection
              lang={lang}
              v2State={v2State}
              onSubmitExamResult={handleSubmitExamResult}
            />
          )}

          {activeSection === 'lab' && (
            <AcademyLabSection
              completedLabIds={v2State.completedLabIds}
              onRecordLabExperiment={handleRecordLabExperiment}
            />
          )}

          {activeSection === 'practical' && (
            <AcademyPracticalSection
              lang={lang}
              completedPracticalIds={v2State.completedPracticalIds}
              onTogglePracticalDone={handleTogglePracticalDone}
              onNavigate={onNavigate}
              onSelectAcademySection={setActiveSection}
            />
          )}

          {activeSection === 'library' && <AcademyLibrarySection lang={lang} />}

          {activeSection === 'ai-teacher' && (
            <AcademyAITeacherSection weather={weather} v2State={v2State} onNavigate={onNavigate} />
          )}

          {activeSection === 'projects' && (
            <AcademyProjectsSection
              v2State={v2State}
              onSaveProject={(proj) => {
                updateV2((prev) => upsertResearchProject(prev, proj));
                showNotice('Vedecký projekt bol uložený.');
              }}
            />
          )}

          {activeSection === 'certificates' && (
            <AcademyCertificatesSection
              lang={lang}
              v2State={v2State}
              stats={stats}
              onGenerateCertificate={(params) => {
                const res = issueInternalCertificate(v2State, params);
                if (res.certificate) {
                  setV2State(res.state);
                  showNotice(`Interný certifikát ${res.certificate.code} bol vygenerovaný.`);
                } else if (res.reason) {
                  showNotice(res.reason);
                }
              }}
            />
          )}

          {activeSection === 'achievements' && (
            <AcademyAchievementsSection
              v2State={v2State}
              stats={stats}
              progressRaw={progress}
              onToggleGamification={(enabled) =>
                updateV2((prev) => setAcademyPreferences(prev, { gamificationEnabled: enabled }))
              }
              onClaimMission={(missionId, xpReward) =>
                updateV2((prev) => {
                  if (prev.completedMissionIds.includes(missionId)) return prev;
                  const awarded = awardAcademyXp(
                    { ...prev, completedMissionIds: [...prev.completedMissionIds, missionId] },
                    xpReward
                  );
                  return awarded;
                })
              }
            />
          )}

          {activeSection === 'settings' && (
            <AcademySettingsSection
              v2State={v2State}
              storageAllowed={storageAllowed}
              onUpdatePrefs={(patch) => {
                updateV2((prev) => setAcademyPreferences(prev, patch));
                showNotice('Nastavenia Akadémie Orion boli aktualizované.');
              }}
              onResetAll={() => {
                const clean = resetAcademyV2State();
                setV2State(clean);
                setProgress({ completedLessonIds: [], quizScores: {} });
                showNotice('Lokálne študijné dáta Akadémie boli vymazané.');
              }}
            />
          )}
        </main>
      </div>
    </div>
  );
}

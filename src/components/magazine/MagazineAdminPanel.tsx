import { apiUrl } from '../../utils/apiBase';
import { lazy, Suspense, ChangeEvent, FormEvent, useMemo, useState, useEffect } from 'react';
import { IMAGES } from '../../data/observatoryData';
import {
  EditorialStatus,
  MagazineArticle,
  MagazineCategory,
  MagazineCategoryId,
  MagazineEvent,
  MagazineImageAsset,
  MagazineUserSession,
  VerificationLevel,
} from '../../types/magazine';
import { NavigateFn } from '../../types/navigation';
import {
  buildArticleSeoMeta,
  formatDateSk,
  slugifySk,
} from '../../utils/magazineLogic';
import { requestAiMagazineDraft } from '../../utils/magazineAiService';
import { AiScheduleConfig } from '../../utils/magazineStore';
import { preparePrivacySafeImageForUpload } from '../../utils/imagePrivacy';
import {
  MagazineDbStatus,
  searchAdminMagazineImages,
} from '../../utils/magazineApiClient';
import { DsoLibraryAdminSection } from './DsoLibraryAdminSection';
import { DsoVisibilityAdminSection } from './DsoVisibilityAdminSection';
import { EncyclopediaQualityAdminSection } from './EncyclopediaQualityAdminSection';
import { OrionBrandLogo } from '../OrionBrandLogo';

const OrionUniversePage = lazy(() =>
  import('../../pages/OrionUniversePage').then((m) => ({ default: m.OrionUniversePage }))
);

export interface AdminMutationOutcome {
  ok: boolean;
  error?: string;
  message?: string;
}

interface MagazineAdminPanelProps {
  articles: MagazineArticle[];
  categories: MagazineCategory[];
  events: MagazineEvent[];
  session: MagazineUserSession;
  aiSchedule: AiScheduleConfig;
  dbStatus?: MagazineDbStatus | null;
  onUpdateStatus: (
    articleId: string,
    status: EditorialStatus,
    options?: { scheduledPublishAt?: string; archived?: boolean }
  ) => Promise<AdminMutationOutcome> | void;
  onSaveArticle: (
    article: MagazineArticle,
    isNew?: boolean
  ) => Promise<AdminMutationOutcome> | void;
  onDeleteArticle?: (articleId: string) => Promise<AdminMutationOutcome> | void;
  onSyncSeed?: () => Promise<AdminMutationOutcome>;
  onUpdateAiSchedule: (patch: Partial<AiScheduleConfig>) => void;
  onSignInAdmin: () => void;
  onSignOutAdmin?: () => void;
  onOpenArticle: (slug: string) => void;
  onOpenEncyclopediaObject?: (articleId: string) => void;
  onNavigate?: NavigateFn;
  onBackHome: () => void;
}

const STATUS_TABS: (EditorialStatus | 'all' | 'archived')[] = [
  'Čaká na schválenie',
  'Rozpracované',
  'Schválené',
  'Publikované',
  'Odmietnuté',
  'archived',
  'all',
];

const HERO_PRESETS = [
  { label: 'JWST Stĺpy stvorenia (M16)', url: IMAGES.jwstPillars },
  { label: 'Hubble Hmlovina Orion (M42)', url: IMAGES.orionHubble },
  { label: 'ESO Sgr A* (Čierna diera)', url: 'https://cdn.eso.org/images/screen/eso2208-eht-mwa.jpg' },
  { label: 'ESO Hlboký vesmír / Euclid', url: 'https://cdn.eso.org/images/screen/eso2304a.jpg' },
  { label: 'NASA SDO Slnko a erupcie', url: IMAGES.sunSdoFlares },
  { label: 'ESO Observatórium La Silla', url: IMAGES.telescopeLaSillaEso },
  { label: 'ESO Nočná obloha', url: IMAGES.starrySkyEso },
  { label: 'Hubble Galaxia Andromeda (M31)', url: IMAGES.andromedaHubble },
];

export function MagazineAdminPanel({
  articles,
  categories,
  events,
  session,
  aiSchedule,
  dbStatus,
  onUpdateStatus,
  onSaveArticle,
  onDeleteArticle,
  onSyncSeed,
  onUpdateAiSchedule,
  onSignInAdmin,
  onSignOutAdmin,
  onOpenArticle,
  onOpenEncyclopediaObject,
  onNavigate,
  onBackHome,
}: MagazineAdminPanelProps) {
  // Server-side authentication check state
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [loginKeyInput, setLoginKeyInput] = useState<string>('');
  const [showKeyText, setShowKeyText] = useState<boolean>(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginBusy, setLoginBusy] = useState<boolean>(false);

  // Admin section navigation (15 sections)
  const [activeAdminTab, setActiveAdminTab] = useState<
    | 'overview'
    | 'articles-list'
    | 'article-new'
    | 'article-edit'
    | 'drafts'
    | 'published'
    | 'scheduled'
    | 'categories'
    | 'media'
    | 'seo'
    | 'settings'
    | 'security'
    | 'audit'
    | 'dso-visibility'
    | 'dso-library'
    | 'encyclopedia-quality'
    | 'orion-universe'
  >('overview');

  // Security / Key Change state
  const [oldKeyVal, setOldKeyVal] = useState('');
  const [newKeyVal, setNewKeyVal] = useState('');
  const [confirmKeyVal, setConfirmKeyVal] = useState('');
  const [securityMessage, setSecurityMessage] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  // Audit logs state
  const [auditLogs, setAuditLogs] = useState<Array<{ id: string; timestamp: string; action: string; details: string; ip: string }>>([]);

  // Delete article confirmation state
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  // Article filter & editing state
  const [statusFilter, setStatusFilter] = useState<EditorialStatus | 'all' | 'archived'>('Čaká na schválenie');
  const [aiTopic, setAiTopic] = useState('');
  const [aiPreferredOrg, setAiPreferredOrg] = useState('ESO');
  const [aiBusy, setAiBusy] = useState(false);
  const [aiMessage, setAiMessage] = useState<{ kind: 'info' | 'warn' | 'success'; text: string } | null>(null);

  const [editingArticle, setEditingArticle] = useState<MagazineArticle | null>(null);
  const [showArticlePreview, setShowArticlePreview] = useState(false);
  const [imageSearchQuery, setImageSearchQuery] = useState('');
  const [imageSearchBusy, setImageSearchBusy] = useState(false);
  const [imageSearchResults, setImageSearchResults] = useState<MagazineImageAsset[]>([]);
  const [imageSearchNote, setImageSearchNote] = useState<string | null>(null);
  const [lastAiDraftId, setLastAiDraftId] = useState<string | null>(null);
  const [crudBusyId, setCrudBusyId] = useState<string | null>(null);
  const [syncBusy, setSyncBusy] = useState(false);
  const [actionFeedback, setActionFeedback] = useState<{
    kind: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!showArticlePreview && !deleteTargetId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showArticlePreview) setShowArticlePreview(false);
        if (deleteTargetId) setDeleteTargetId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showArticlePreview, deleteTargetId]);

  // Verify server session on mount
  useEffect(() => {
    let mounted = true;
    async function verifySession() {
      try {
        const token = sessionStorage.getItem('orion_admin_jwt');
        const res = await fetch(apiUrl('/api/admin/session'), {
          method: 'GET',
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          credentials: 'include',
        });
        if (res.ok) {
          const data = await res.json();
          if (mounted && data.ok && data.authenticated) {
            setIsAuthenticated(true);
            onSignInAdmin();
            fetchAuditLogs(token);
          }
        }
      } catch {
        // Not authenticated
      } finally {
        if (mounted) setAuthLoading(false);
      }
    }
    verifySession();
    return () => {
      mounted = false;
    };
  }, []);

  const fetchAuditLogs = async (tokenOverride?: string | null) => {
    try {
      const token = tokenOverride || sessionStorage.getItem('orion_admin_jwt') || '';
      const res = await fetch(apiUrl('/api/admin/audit-logs'), {
        headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.logs)) {
          setAuditLogs(data.logs);
        }
      }
    } catch {
      // ignore
    }
  };

  const handleAdminLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!loginKeyInput.trim()) {
      setLoginError('Zadajte administrátorský kľúč.');
      return;
    }
    setLoginBusy(true);
    setLoginError(null);

    try {
      const res = await fetch(apiUrl('/api/admin/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ key: loginKeyInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || 'Prihlásenie zlyhalo.');
        setLoginBusy(false);
        return;
      }
      if (data.ok && data.token) {
        sessionStorage.setItem('orion_admin_jwt', data.token);
        setIsAuthenticated(true);
        onSignInAdmin();
        fetchAuditLogs(data.token);
      }
    } catch {
      setLoginError('Chyba sieťového pripojenia k serveru.');
    } finally {
      setLoginBusy(false);
    }
  };

  const handleAdminLogout = async () => {
    try {
      const token = sessionStorage.getItem('orion_admin_jwt') || '';
      await fetch(apiUrl('/api/admin/logout'), {
        method: 'POST',
        headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      });
    } catch {
      // ignore
    }
    sessionStorage.removeItem('orion_admin_jwt');
    setIsAuthenticated(false);
    if (onSignOutAdmin) onSignOutAdmin();
  };

  const handleChangeKeySubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSecurityMessage(null);
    const token = sessionStorage.getItem('orion_admin_jwt') || '';

    if (!oldKeyVal || !newKeyVal || !confirmKeyVal) {
      setSecurityMessage({ kind: 'error', text: 'Vyplňte všetky polia pre zmenu kľúča.' });
      return;
    }
    if (newKeyVal.length < 8) {
      setSecurityMessage({ kind: 'error', text: 'Nový kľúč musí mať aspoň 8 znakov.' });
      return;
    }
    if (newKeyVal !== confirmKeyVal) {
      setSecurityMessage({ kind: 'error', text: 'Nový a potvrdzujúci kľúč sa nezhodujú.' });
      return;
    }

    try {
      const res = await fetch(apiUrl('/api/admin/change-key'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ oldKey: oldKeyVal, newKey: newKeyVal, confirmKey: confirmKeyVal }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSecurityMessage({ kind: 'error', text: data.error || 'Zmena kľúča zlyhala.' });
        return;
      }
      setSecurityMessage({ kind: 'success', text: data.message || 'Kľúč úspešne zmenený.' });
      setOldKeyVal('');
      setNewKeyVal('');
      setConfirmKeyVal('');
      // Invalidate local session since server sessions were cleared
      window.setTimeout(() => {
        handleAdminLogout();
      }, 2000);
    } catch {
      setSecurityMessage({ kind: 'error', text: 'Chyba pri zmene kľúča.' });
    }
  };

  const filteredList = useMemo(() => {
    return articles.filter((a) => {
      if (statusFilter === 'archived') return Boolean(a.archived);
      if (statusFilter === 'all') return true;
      return !a.archived && a.status === statusFilter;
    });
  }, [articles, statusFilter]);

  const counts = useMemo(() => {
    const map: Record<string, number> = {
      'Čaká na schválenie': 0,
      Rozpracované: 0,
      Schválené: 0,
      Publikované: 0,
      Odmietnuté: 0,
      archived: 0,
      all: articles.length,
    };
    for (const a of articles) {
      if (a.archived) map.archived += 1;
      else map[a.status] = (map[a.status] || 0) + 1;
    }
    return map;
  }, [articles]);

  const openEditorFor = (art: MagazineArticle) => {
    const safeSections =
      art.sections && art.sections.length > 0
        ? art.sections.map((s) => ({ ...s, paragraphs: [...s.paragraphs] }))
        : [
            {
              id: `sec-1-${Date.now()}`,
              heading: 'Obsah článku',
              paragraphs: [art.intro || 'Text článku.'],
            },
          ];
    setEditingArticle({
      ...art,
      sections: safeSections,
      galleryImages: art.galleryImages ? [...art.galleryImages] : [],
      seo: {
        ...buildArticleSeoMeta(art),
        ...(art.seo || {}),
      },
    });
    setShowArticlePreview(false);
    setImageSearchQuery(
      (art.astronomicalObjects && art.astronomicalObjects.length > 0
        ? art.astronomicalObjects[0]
        : art.title
      ).slice(0, 120)
    );
    setImageSearchResults([]);
    setImageSearchNote(art.imageSearchStatus?.message || null);
    setActiveAdminTab('article-edit');
  };

  const openNewArticleEditor = () => {
    const newArt: MagazineArticle = {
      id: `art-custom-${Date.now()}`,
      slug: `novy-clanok-${Date.now()}`,
      title: 'Nový astronomický článok',
      categoryId: 'astronomicke-novinky',
      heroImage: IMAGES.jwstPillars,
      heroAlt: 'Astronomická fotografia k novému článku',
      intro: 'Stručný úvod a perex nového redakčného príspevku.',
      publishedAt: new Date().toISOString().slice(0, 10),
      createdAt: new Date().toISOString(),
      author: 'Observatórium Orion',
      sections: [
        {
          id: 'sec-1',
          heading: 'Hlavná téma pozorovania',
          paragraphs: ['Sem napíšte prvý odsek odborného výkladu.'],
        },
      ],
      multimedia: [],
      manualTags: ['Najnovšie'],
      astronomicalObjects: ['Vesmír'],
      sourceOrganizations: ['Observatórium Orion'],
      verificationLevel: 'Pozorovanie a prax',
      verificationSummary: 'Redakčný príspevok pripravený v administrácii.',
      status: 'Rozpracované',
      archived: false,
      isFeatured: false,
      cardVariant: 'medium',
      generatedByAi: false,
      approvedByAdmin: true,
      adminSourcesForReview: [],
      linkedEventSlugs: [],
      seo: buildArticleSeoMeta({
        title: 'Nový astronomický článok',
        intro: 'Stručný úvod a perex nového redakčného príspevku.',
        heroImage: IMAGES.jwstPillars,
      }),
    };
    setEditingArticle(newArt);
    setShowArticlePreview(false);
    setImageSearchQuery('');
    setImageSearchResults([]);
    setImageSearchNote(null);
    setActiveAdminTab('article-new');
  };

  const handleAddEditorSection = () => {
    if (!editingArticle) return;
    const nextIdx = editingArticle.sections.length + 1;
    setEditingArticle({
      ...editingArticle,
      sections: [
        ...editingArticle.sections,
        {
          id: `sec-${nextIdx}-${Date.now()}`,
          heading: `Nová sekcia ${nextIdx}`,
          paragraphs: ['Text novej sekcie článku.'],
        },
      ],
    });
  };

  const handleRemoveEditorSection = (sectionIndex: number) => {
    if (!editingArticle || editingArticle.sections.length <= 1) return;
    setEditingArticle({
      ...editingArticle,
      sections: editingArticle.sections.filter((_, idx) => idx !== sectionIndex),
    });
  };

  const saveEditorWithMode = async (asDraft: boolean) => {
    if (!editingArticle) return;
    setActionFeedback(null);

    const normalizedSections: MagazineArticle['sections'] = editingArticle.sections
      .map((sec, idx) => {
        const heading = (sec.heading || '').trim() || `Sekcia ${idx + 1}`;
        const paragraphs = sec.paragraphs
          .map((p) => p.trim())
          .filter(Boolean);
        return {
          ...sec,
          id: sec.id || `sec-${idx + 1}-${Date.now()}`,
          heading,
          paragraphs: paragraphs.length > 0 ? paragraphs : ['Odborný výklad k téme.'],
        };
      })
      .filter((s) => s.heading || s.paragraphs.length > 0);

    if (normalizedSections.length === 0) {
      normalizedSections.push({
        id: `sec-1-${Date.now()}`,
        heading: 'Obsah článku',
        paragraphs: [editingArticle.intro || 'Text článku.'],
      });
    }

    const cleanSlug = editingArticle.slug?.trim()
      ? slugifySk(editingArticle.slug)
      : slugifySk(editingArticle.title);
    const articleWithSlug: MagazineArticle = {
      ...editingArticle,
      slug: cleanSlug,
      author: editingArticle.author?.trim() || 'Observatórium Orion',
      publishedAt:
        editingArticle.publishedAt?.trim().slice(0, 10) ||
        new Date().toISOString().slice(0, 10),
      sections: normalizedSections,
    };
    const autoSeo = buildArticleSeoMeta(articleWithSlug);

    const updated: MagazineArticle = {
      ...articleWithSlug,
      status: asDraft
        ? editingArticle.generatedByAi
          ? 'Čaká na schválenie'
          : 'Rozpracované'
        : editingArticle.status,
      approvedByAdmin: asDraft ? false : editingArticle.approvedByAdmin,
      seo: {
        ...autoSeo,
        seoTitle: editingArticle.seo?.seoTitle?.trim() || autoSeo.seoTitle,
        metaDescription:
          editingArticle.seo?.metaDescription?.trim() || autoSeo.metaDescription,
        altText: editingArticle.heroAlt?.trim() || autoSeo.altText,
        ogImage: editingArticle.heroImage || autoSeo.ogImage,
      },
    };

    const isNew = activeAdminTab === 'article-new';
    setCrudBusyId(updated.id);
    const outcome = await onSaveArticle(updated, isNew);
    setCrudBusyId(null);

    if (outcome && !outcome.ok) {
      setActionFeedback({
        kind: 'error',
        text: outcome.error || 'Uloženie článku do databázy Supabase zlyhalo.',
      });
      return;
    }

    setActionFeedback({
      kind: 'success',
      text: asDraft
        ? `Koncept článku „${updated.title}“ bol uložený do databázy.`
        : `Článok „${updated.title}“ bol úspešne uložený do databázy.`,
    });
    setActiveAdminTab('articles-list');
    fetchAuditLogs();
  };

  const handleSaveEditor = (e: FormEvent) => {
    e.preventDefault();
    void saveEditorWithMode(false);
  };

  const handleStatusAction = async (
    articleId: string,
    status: EditorialStatus,
    options?: { scheduledPublishAt?: string; archived?: boolean },
    successLabel?: string
  ) => {
    setActionFeedback(null);
    setCrudBusyId(articleId);
    const outcome = await onUpdateStatus(articleId, status, options);
    setCrudBusyId(null);
    if (outcome && !outcome.ok) {
      setActionFeedback({
        kind: 'error',
        text: outcome.error || 'Aktualizácia stavu článku v Supabase zlyhala.',
      });
      return;
    }
    setActionFeedback({
      kind: 'success',
      text: successLabel || `Stav článku bol aktualizovaný (${status}).`,
    });
    fetchAuditLogs();
  };

  const handleSyncSeed = async () => {
    if (!onSyncSeed) return;
    setActionFeedback(null);
    setSyncBusy(true);
    const outcome = await onSyncSeed();
    setSyncBusy(false);
    if (!outcome.ok) {
      setActionFeedback({
        kind: 'error',
        text: outcome.error || 'Synchronizácia článkov do Supabase zlyhala.',
      });
      return;
    }
    setActionFeedback({
      kind: 'success',
      text: outcome.message || 'Články boli synchronizované do Supabase.',
    });
    fetchAuditLogs();
  };

  const handleRequestAiDraft = async () => {
    setAiBusy(true);
    setAiMessage(null);
    setActionFeedback(null);
    setLastAiDraftId(null);
    try {
      const token = sessionStorage.getItem('orion_admin_jwt') || undefined;
      const res = await requestAiMagazineDraft({
        focusTopic: aiTopic,
        preferredOrganization: aiPreferredOrg,
        adminToken: token,
      });
      if (res.error) {
        setAiMessage({ kind: 'warn', text: res.error });
        setAiBusy(false);
        return;
      }
      if (!res.shouldPublishProposal) {
        setAiMessage({
          kind: 'info',
          text: res.relevanceReason || 'AI nevyhodnotila dostatočný podklad na nový návrh.',
        });
        setAiBusy(false);
        return;
      }
      if (res.draftArticle) {
        const outcome = await onSaveArticle(res.draftArticle, true);
        if (outcome && !outcome.ok) {
          setAiMessage({
            kind: 'warn',
            text: `AI návrh bol vytvorený, ale zápis do Supabase zlyhal: ${outcome.error || 'databáza nedostupná'}`,
          });
          setAiBusy(false);
          return;
        }
        if (res.imageCandidates && res.imageCandidates.length > 0) {
          setImageSearchResults(res.imageCandidates);
        }
        const imgSummary = res.draftArticle.heroImage
          ? `Titulný obrázok (${res.draftArticle.heroImageMeta?.source || 'overený zdroj'}) + ${res.draftArticle.galleryImages?.length || 0} doplnkových obrázkov.`
          : 'Neboli vložené žiadne obrázky (nenašla sa dostatočne kvalitná licencovaná zhoda).';
        setStatusFilter('Čaká na schválenie');
        setLastAiDraftId(res.draftArticle.id);
        setAiMessage({
          kind: 'success',
          text: `AI pripravila návrh „${res.draftArticle.title}“ do fronty „Čaká na schválenie“. ${imgSummary} Bez vášho schválenia nebude publikovaný.`,
        });
        fetchAuditLogs();
      }
    } catch {
      setAiMessage({ kind: 'warn', text: 'AI rešerš zlyhala.' });
    } finally {
      setAiBusy(false);
    }
  };

  const handleEditorImageSearch = async () => {
    if (!editingArticle) return;
    const q = imageSearchQuery.trim() || editingArticle.title;
    setImageSearchBusy(true);
    setImageSearchNote(null);
    const token = sessionStorage.getItem('orion_admin_jwt') || undefined;
    const result = await searchAdminMagazineImages(
      {
        query: q,
        title: editingArticle.title,
        intro: editingArticle.intro,
        astronomicalObjects: editingArticle.astronomicalObjects,
        preferredOrganization: aiPreferredOrg,
      },
      token
    );
    setImageSearchBusy(false);
    if (!result.ok || !result.data) {
      setImageSearchNote(result.error || 'Vyhľadávanie obrázkov zlyhalo.');
      return;
    }
    setImageSearchResults(result.data.candidates);
    setImageSearchNote(
      result.data.candidates.length > 0
        ? `Nájdených ${result.data.candidates.length} overených astronomických snímok.`
        : result.data.status.message || 'Nenašli sa žiadne vyhovujúce overené snímky.'
    );
  };

  const applyCandidateAsHero = (asset: MagazineImageAsset) => {
    if (!editingArticle) return;
    setEditingArticle({
      ...editingArticle,
      heroImage: asset.url,
      heroAlt: asset.alt || asset.title,
      heroImageMeta: { ...asset },
      galleryImages: (editingArticle.galleryImages || []).filter((g) => g.url !== asset.url),
    });
  };

  const addCandidateToGallery = (asset: MagazineImageAsset) => {
    if (!editingArticle) return;
    const current = editingArticle.galleryImages || [];
    if (current.length >= 4) {
      setImageSearchNote('Galéria článku môže obsahovať maximálne 4 doplnkové obrázky.');
      return;
    }
    if (editingArticle.heroImage === asset.url || current.some((g) => g.url === asset.url)) {
      setImageSearchNote('Tento obrázok je už v článku použitý.');
      return;
    }
    setEditingArticle({
      ...editingArticle,
      galleryImages: [...current, { ...asset }],
    });
  };

  const handleCustomImageUpload = async (
    e: ChangeEvent<HTMLInputElement>,
    target: 'hero' | 'gallery'
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !editingArticle) return;
    setImageSearchNote(null);
    try {
      const prepared = await preparePrivacySafeImageForUpload(file, session.id || 'admin');
      const asset: MagazineImageAsset = {
        url: prepared.previewDataUrl,
        sourcePageUrl: '',
        title: file.name.replace(/\.[^.]+$/, '') || 'Vlastná astronomická snímka',
        author: 'Observatórium Orion',
        source: 'Vlastný redakčný upload',
        license: 'Redakčná licencia Observatórium Orion',
        attributionRequired: true,
        attribution: 'Foto: Observatórium Orion – Arnutovce',
        alt: editingArticle.title || 'Astronomická fotografia Observatória Orion',
        caption: 'Redakčná fotografia nahraná administrátorom.',
        width: prepared.width,
        height: prepared.height,
        verifiedAt: new Date().toISOString().slice(0, 10),
        origin: 'upload',
      };
      if (target === 'hero') {
        setEditingArticle({
          ...editingArticle,
          heroImage: asset.url,
          heroAlt: asset.alt,
          heroImageMeta: asset,
        });
      } else {
        const current = editingArticle.galleryImages || [];
        if (current.length >= 4) {
          setImageSearchNote('Galéria článku môže obsahovať maximálne 4 doplnkové obrázky.');
          return;
        }
        setEditingArticle({
          ...editingArticle,
          galleryImages: [...current, asset],
        });
      }
      setImageSearchNote('Vlastný obrázok bol bezpečne overený (EXIF odstránený) a pridaný.');
    } catch (err) {
      setImageSearchNote(
        err instanceof Error ? err.message : 'Nahranie obrázka zlyhalo.'
      );
    }
  };

  // If loading session
  if (authLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="inline-block w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-on-surface-variant text-sm">Overujem zabezpečenú reláciu administrátora…</p>
      </div>
    );
  }

  // 1. SECURE ADMIN LOGIN SCREEN (When not authenticated)
  if (!isAuthenticated) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-[#060913]">
        <div className="max-w-md w-full rounded-3xl bg-surface-container-low border border-outline-variant/50 p-8 shadow-2xl flex flex-col gap-6 relative overflow-hidden">
          {/* Subtle cosmic ambient glow */}
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/20 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-col items-center text-center gap-3">
            <button
              type="button"
              onClick={onBackHome}
              className="absolute top-4 left-4 text-xs text-on-surface-variant hover:text-primary transition-colors flex items-center gap-1 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
              <span>Späť</span>
            </button>

            <OrionBrandLogo
              variant="vertical"
              tone="light-on-dark"
              size="md"
              className="mt-3 mb-1"
            />
            <h1 className="font-display-md text-2xl sm:text-3xl text-white">
              Administrácia magazínu
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-sm">
              Zabezpečený prístup pre administrátora. Zadajte autorizačný kľúč pre vstup do redakčného systému.
            </p>
          </div>

          <form onSubmit={handleAdminLogin} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="admin-key-input" className="text-xs font-mono uppercase tracking-wider text-slate-300">
                Administrátorský kľúč
              </label>
              <div className="relative">
                <input
                  id="admin-key-input"
                  type={showKeyText ? 'text' : 'password'}
                  value={loginKeyInput}
                  onChange={(e) => setLoginKeyInput(e.target.value)}
                  placeholder="Zadajte prístupový kľúč..."
                  aria-label="Administrátorský kľúč"
                  className="w-full px-4 py-3 rounded-xl bg-surface-container-lowest border border-outline-variant/60 text-sm text-white font-mono pr-12 focus:outline-none focus:border-celestial-gold"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowKeyText((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1 cursor-pointer"
                  title={showKeyText ? 'Skryť kľúč' : 'Zobraziť kľúč'}
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    {showKeyText ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            {loginError && (
              <div className="p-3 rounded-xl bg-error/15 border border-error/40 text-xs text-error flex items-start gap-2">
                <span className="material-symbols-outlined text-[16px] shrink-0 mt-0.5" aria-hidden="true">error</span>
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loginBusy}
              className="w-full py-3.5 rounded-xl bg-primary text-on-primary font-semibold text-sm hover:bg-primary-container hover:text-on-primary-container transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-lg disabled:opacity-50"
            >
              {loginBusy ? (
                <>
                  <div className="w-4 h-4 border-2 border-on-primary border-t-transparent rounded-full animate-spin" />
                  <span>Overujem kľúč na serveri…</span>
                </>
              ) : (
                <>
                  <span>Odomknúť administráciu</span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">lock_open</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // 2. AUTHENTICATED ADMIN MANAGEMENT PANEL (All 15 sections)
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12 flex flex-col gap-8">
      {/* Admin Header & Sign Out */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-xs text-on-surface-variant hover:text-primary transition-colors mb-3 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
            <span>Späť na Astronomický magazín</span>
          </button>
          <div className="flex items-center gap-3.5 mt-1">
            <OrionBrandLogo variant="symbol" tone="auto" size="md" />
            <div>
              <span className="text-xs font-mono uppercase tracking-[0.16em] text-celestial-gold block">
                Zabezpečená redakčná administrácia · Observatórium Orion
              </span>
              <h1 className="font-display-md text-3xl sm:text-4xl text-on-surface mt-0.5">
                Administrácia magazínu
              </h1>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {dbStatus && (
            <span
              className={`px-3 py-1.5 rounded-xl text-xs font-mono border ${
                dbStatus.available
                  ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                  : 'bg-amber-950/60 border-amber-500/40 text-amber-200'
              }`}
              title={dbStatus.message}
            >
              {dbStatus.available ? 'Supabase pripojené' : 'Supabase nedostupné'}
            </span>
          )}
          {onSyncSeed && (
            <button
              type="button"
              onClick={handleSyncSeed}
              disabled={syncBusy}
              className="px-3.5 py-2.5 rounded-xl bg-surface-container-high border border-outline-variant/50 text-xs sm:text-sm text-on-surface hover:border-primary/60 transition-colors cursor-pointer disabled:opacity-50"
            >
              {syncBusy ? 'Synchronizujem…' : 'Synchronizovať do Supabase'}
            </button>
          )}
          <button
            type="button"
            onClick={openNewArticleEditor}
            className="px-4 py-2.5 rounded-xl bg-primary text-on-primary text-xs sm:text-sm font-semibold hover:bg-primary-container hover:text-on-primary-container transition-colors cursor-pointer inline-flex items-center gap-1.5 shadow-md"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
            <span>Nový článok</span>
          </button>
          <button
            type="button"
            onClick={handleAdminLogout}
            className="px-4 py-2.5 rounded-xl bg-surface-container-high border border-outline-variant/50 text-xs sm:text-sm text-error hover:border-error transition-colors cursor-pointer inline-flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">logout</span>
            <span>Odhlásiť sa</span>
          </button>
        </div>
      </div>

      {dbStatus && !dbStatus.available && (
        <div className="rounded-xl bg-amber-950/40 border border-amber-500/45 px-4 py-3 text-xs text-amber-200">
          <strong>Databáza Supabase nie je dostupná:</strong> {dbStatus.message} Zmeny sa nedajú trvalo zapísať do Supabase, kým sa databáza a serverové premenné nesprístupnia.
        </div>
      )}

      {actionFeedback && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs flex items-center justify-between gap-3 ${
            actionFeedback.kind === 'success'
              ? 'bg-emerald-950/45 border-emerald-500/50 text-emerald-200'
              : 'bg-error/15 border-error/45 text-error'
          }`}
        >
          <span>{actionFeedback.text}</span>
          <button
            type="button"
            onClick={() => setActionFeedback(null)}
            className="text-xs underline cursor-pointer shrink-0"
          >
            Zavrieť
          </button>
        </div>
      )}

      {/* Admin Section Tabs Navigation (15 sections representation) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-outline-variant/30 text-xs font-medium">
        {[
          { id: 'overview', label: '1. Prehľad & štatistiky', icon: 'dashboard' },
          { id: 'articles-list', label: '2. Správa článkov', icon: 'article' },
          { id: 'drafts', label: '6. Koncepty', icon: 'edit_note' },
          { id: 'published', label: '7. Publikované', icon: 'public' },
          { id: 'scheduled', label: '8. Naplánované', icon: 'schedule' },
          { id: 'categories', label: '9. Kategórie & štítky', icon: 'category' },
          { id: 'media', label: '10. Správa obrázkov', icon: 'image' },
          { id: 'seo', label: '11. SEO nastavenia', icon: 'search' },
          { id: 'settings', label: '12. Nastavenia magazínu', icon: 'settings' },
          { id: 'security', label: '13. Zmena kľúča (Bezpečnosť)', icon: 'security' },
          { id: 'audit', label: '14. História činností', icon: 'history' },
          { id: 'dso-visibility', label: '15. Správa DSO fotografií', icon: 'visibility' },
          { id: 'dso-library', label: '16. Knižnica DSO (TOP 150)', icon: 'photo_library' },
          { id: 'encyclopedia-quality', label: '17. Kvalita encyklopédie', icon: 'fact_check' },
          { id: 'orion-universe', label: '18. Orion Universe (3D)', icon: 'public' },
        ].map((tab) => {
          const active = activeAdminTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveAdminTab(tab.id as typeof activeAdminTab)}
              className={`shrink-0 px-3.5 py-2 rounded-xl transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                active
                  ? 'bg-primary text-on-primary font-semibold shadow'
                  : 'bg-surface-container text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* SECTION 1 & OVERVIEW / STATS */}
      {activeAdminTab === 'overview' && (
        <div className="flex flex-col gap-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-surface-container-low border border-outline-variant/45 p-5 flex flex-col gap-1">
              <span className="text-xs font-mono text-on-surface-variant">Celkom článkov</span>
              <span className="font-display-md text-3xl text-on-surface">{articles.length}</span>
              <span className="text-[11px] text-celestial-gold mt-1">10 kategórií poznania</span>
            </div>
            <div className="rounded-2xl bg-surface-container-low border border-outline-variant/45 p-5 flex flex-col gap-1">
              <span className="text-xs font-mono text-on-surface-variant">Publikované</span>
              <span className="font-display-md text-3xl text-emerald-400">{counts['Publikované'] || 0}</span>
              <span className="text-[11px] text-on-surface-variant mt-1">Aktívne na webe</span>
            </div>
            <div className="rounded-2xl bg-surface-container-low border border-outline-variant/45 p-5 flex flex-col gap-1">
              <span className="text-xs font-mono text-on-surface-variant">Čaká na schválenie (AI)</span>
              <span className="font-display-md text-3xl text-amber-400">{counts['Čaká na schválenie'] || 0}</span>
              <span className="text-[11px] text-on-surface-variant mt-1">Vyžaduje admin kontrolu</span>
            </div>
            <div className="rounded-2xl bg-surface-container-low border border-outline-variant/45 p-5 flex flex-col gap-1">
              <span className="text-xs font-mono text-on-surface-variant">Archivované / Rozpracované</span>
              <span className="font-display-md text-3xl text-slate-300">
                {(counts['Rozpracované'] || 0) + (counts['archived'] || 0)}
              </span>
              <span className="text-[11px] text-on-surface-variant mt-1">V redakčnom procese</span>
            </div>
          </div>

          {/* AI Weekly Research Generator Box */}
          <div className="rounded-2xl bg-surface-container-low border border-outline-variant/45 p-6 flex flex-col gap-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-celestial-gold flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">auto_awesome</span>
                  <span>Týždenná AI rešerš (ESO / NASA / ESA)</span>
                </span>
                <h2 className="font-headline-sm text-xl text-on-surface mt-0.5">
                  Generátor redakčných návrhov článkov
                </h2>
                <p className="text-xs sm:text-sm text-on-surface-variant mt-1 max-w-2xl">
                  AI overuje aktuálne vedecké dáta z oficiálnych observatórií, triedi fakty od hypotéz a ukladá návrhy výlučne do fronty „Čaká na schválenie“. Bez vášho schválenia sa na web nikdy nedostane žiaden obsah.
                </p>
              </div>
              <div className="text-xs font-mono text-on-surface-variant bg-surface-container p-3 rounded-xl border border-outline-variant/30">
                Stav: <strong className="text-emerald-400">Aktívny (7 dní)</strong>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                type="text"
                value={aiTopic}
                onChange={(e) => setAiTopic(e.target.value)}
                placeholder="Voliteľná téma (napr. ESO ELT, exoplanéty, čierne diery)…"
                aria-label="Téma pre AI rešerš"
                className="md:col-span-2 px-3.5 py-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/50 text-sm text-on-surface"
              />
              <select
                value={aiPreferredOrg}
                onChange={(e) => setAiPreferredOrg(e.target.value)}
                aria-label="Prioritný zdroj"
                className="px-3.5 py-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/50 text-sm text-on-surface"
              >
                <option value="ESO">Priorita: ESO</option>
                <option value="NASA">Priorita: NASA</option>
                <option value="ESA">Priorita: ESA</option>
                <option value="Kombinácia">Kombinácia ESO + NASA + ESA</option>
              </select>
            </div>

            {aiMessage && (
              <div
                className={`p-3.5 rounded-xl border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  aiMessage.kind === 'success'
                    ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-200'
                    : 'bg-amber-950/40 border-amber-500/50 text-amber-200'
                }`}
              >
                <span>{aiMessage.text}</span>
                {lastAiDraftId && (() => {
                  const foundDraft = articles.find((a) => a.id === lastAiDraftId);
                  return foundDraft ? (
                    <button
                      type="button"
                      onClick={() => openEditorFor(foundDraft)}
                      className="shrink-0 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold cursor-pointer"
                    >
                      Skontrolovať obrázky a text
                    </button>
                  ) : null;
                })()}
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleRequestAiDraft}
                disabled={aiBusy}
                className="px-5 py-2.5 rounded-xl bg-primary text-on-primary text-sm font-semibold hover:bg-primary-container hover:text-on-primary-container transition-colors cursor-pointer inline-flex items-center gap-2 disabled:opacity-50"
              >
                {aiBusy ? (
                  <>
                    <div className="w-4 h-4 border-2 border-on-primary border-t-transparent rounded-full animate-spin" />
                    <span>Prebieha overovanie zdrojov a generovanie…</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">psychology</span>
                    <span>Pripraviť AI návrh článku</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SECTIONS 2, 3, 4, 5, 6, 7, 8: ARTICLES MANAGEMENT & EDITORS */}
      {(activeAdminTab === 'articles-list' || activeAdminTab === 'drafts' || activeAdminTab === 'published' || activeAdminTab === 'scheduled') && (
        <div className="flex flex-col gap-6">
          <div className="flex flex-wrap items-center gap-2 border-b border-outline-variant/30 pb-3">
            {STATUS_TABS.map((tab) => {
              const active = statusFilter === tab;
              const count = counts[tab] ?? 0;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                    active
                      ? 'bg-primary text-on-primary font-semibold'
                      : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  <span>{tab === 'all' ? 'Všetky' : tab === 'archived' ? 'Archivované' : tab}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                      active ? 'bg-on-primary/20 text-on-primary' : 'bg-surface-container-high text-on-surface-variant'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-4">
            {filteredList.length === 0 ? (
              <div className="rounded-2xl bg-surface-container-low border border-outline-variant/45 p-8 text-center text-on-surface-variant">
                V tejto kategórii stavu sa nenachádzajú žiadne články.
              </div>
            ) : (
              filteredList.map((art) => {
                const cat = categories.find((c) => c.id === art.categoryId);
                return (
                  <div
                    key={art.id}
                    className="rounded-2xl bg-surface-container-low border border-outline-variant/45 p-5 flex flex-col gap-4 shadow"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex items-start gap-4">
                        <div className="w-20 h-20 rounded-xl overflow-hidden bg-surface-container border border-outline-variant/40 shrink-0 flex items-center justify-center">
                          {art.heroImage ? (
                            <img src={art.heroImage} alt={art.heroAlt} className="w-full h-full object-cover" />
                          ) : (
                            <span className="material-symbols-outlined text-on-surface-variant text-2xl" aria-hidden="true">
                              hide_image
                            </span>
                          )}
                        </div>
                        <div className="flex flex-col gap-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-celestial-gold">
                            <span>{cat?.title || art.categoryId}</span>
                            <span>·</span>
                            <span className="text-on-surface-variant">{formatDateSk(art.publishedAt)}</span>
                            <span>·</span>
                            <span className="px-2 py-0.5 rounded bg-surface-container text-on-surface font-semibold">
                              {art.status}
                            </span>
                            {art.generatedByAi && (
                              <span className="px-2 py-0.5 rounded bg-electric/15 text-electric">AI návrh</span>
                            )}
                            <span className="px-2 py-0.5 rounded bg-surface-container-high text-[11px] text-on-surface-variant">
                              {art.heroImage
                                ? `Snímky: 1 + ${art.galleryImages?.length || 0}`
                                : 'Bez obrázka'}
                            </span>
                          </div>
                          <h3 className="font-headline-sm text-lg text-on-surface">{art.title}</h3>
                          <p className="text-xs text-on-surface-variant line-clamp-2">{art.intro}</p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {!art.archived && (!art.approvedByAdmin || art.status === 'Čaká na schválenie' || art.status === 'Rozpracované' || art.status === 'Odmietnuté') && (
                          <button
                            type="button"
                            disabled={crudBusyId === art.id}
                            onClick={() =>
                              void handleStatusAction(
                                art.id,
                                'Schválené',
                                { archived: false },
                                `Článok „${art.title}“ bol schválený.`
                              )
                            }
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                          >
                            Schváliť
                          </button>
                        )}
                        {!art.archived && art.status !== 'Publikované' && (
                          <button
                            type="button"
                            disabled={crudBusyId === art.id}
                            onClick={() =>
                              void handleStatusAction(
                                art.id,
                                'Publikované',
                                { archived: false },
                                `Článok „${art.title}“ bol schválený a publikovaný.`
                              )
                            }
                            className="px-3 py-1.5 rounded-lg bg-primary text-on-primary text-xs font-semibold cursor-pointer disabled:opacity-50"
                          >
                            Publikovať
                          </button>
                        )}
                        {!art.archived && (art.approvedByAdmin || art.status === 'Publikované' || art.status === 'Schválené') && (
                          <button
                            type="button"
                            disabled={crudBusyId === art.id}
                            onClick={() =>
                              void handleStatusAction(
                                art.id,
                                art.generatedByAi ? 'Čaká na schválenie' : 'Rozpracované',
                                undefined,
                                `Schválenie článku „${art.title}“ bolo zrušené.`
                              )
                            }
                            className="px-3 py-1.5 rounded-lg bg-amber-950/60 hover:bg-amber-900/60 border border-amber-500/40 text-amber-200 text-xs font-medium cursor-pointer disabled:opacity-50"
                          >
                            Zrušiť schválenie
                          </button>
                        )}
                        {!art.archived ? (
                          <button
                            type="button"
                            disabled={crudBusyId === art.id}
                            onClick={() =>
                              void handleStatusAction(
                                art.id,
                                art.status,
                                { archived: true },
                                `Článok „${art.title}“ bol presunutý do archívu.`
                              )
                            }
                            className="px-3 py-1.5 rounded-lg bg-surface-container border border-outline-variant/50 text-xs font-medium text-on-surface-variant hover:text-on-surface cursor-pointer disabled:opacity-50"
                          >
                            Archivovať
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={crudBusyId === art.id}
                            onClick={() =>
                              void handleStatusAction(
                                art.id,
                                art.status,
                                { archived: false },
                                `Článok „${art.title}“ bol obnovený z archívu.`
                              )
                            }
                            className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                          >
                            Obnoviť
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openEditorFor(art)}
                          className="px-3 py-1.5 rounded-lg bg-surface-container-high border border-outline-variant/50 text-xs font-medium text-on-surface cursor-pointer"
                        >
                          Upraviť
                        </button>
                        {onDeleteArticle && (
                          <button
                            type="button"
                            onClick={() => setDeleteTargetId(art.id)}
                            className="px-3 py-1.5 rounded-lg bg-error/15 hover:bg-error/25 border border-error/45 text-xs font-semibold text-error cursor-pointer"
                          >
                            Zmazať
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* ARTICLE EDITOR MODAL / VIEW (Sections 3 & 4) */}
      {(activeAdminTab === 'article-new' || activeAdminTab === 'article-edit') && editingArticle && (
        <form onSubmit={handleSaveEditor} className="rounded-2xl bg-surface-container-low border border-outline-variant/45 p-6 sm:p-8 flex flex-col gap-6">
          <div className="flex items-center justify-between pb-4 border-b border-outline-variant/30">
            <div>
              <span className="text-xs font-mono uppercase tracking-wider text-celestial-gold">
                {activeAdminTab === 'article-new' ? 'Vytvorenie nového článku' : 'Úprava existujúceho článku'}
              </span>
              <h2 className="font-headline-md text-2xl text-on-surface mt-1">{editingArticle.title}</h2>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setActiveAdminTab('articles-list')}
                className="px-4 py-2 rounded-xl bg-surface-container text-xs font-medium text-on-surface cursor-pointer"
              >
                Zrušiť
              </button>
              <button
                type="button"
                onClick={() => setShowArticlePreview(true)}
                className="px-4 py-2 rounded-xl bg-surface-container-high border border-primary/40 text-xs font-medium text-primary hover:bg-primary/15 cursor-pointer inline-flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">visibility</span>
                <span>Náhľad článku</span>
              </button>
              <button
                type="button"
                disabled={crudBusyId === editingArticle.id}
                onClick={() => void saveEditorWithMode(true)}
                className="px-4 py-2 rounded-xl bg-surface-container-high border border-outline-variant/50 text-xs font-medium text-on-surface cursor-pointer disabled:opacity-50"
              >
                Uložiť koncept
              </button>
              <button
                type="submit"
                disabled={crudBusyId === editingArticle.id}
                className="px-5 py-2 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container hover:text-on-primary-container cursor-pointer shadow disabled:opacity-50"
              >
                {crudBusyId === editingArticle.id ? 'Ukladám…' : 'Uložiť článok'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="editor-title" className="text-xs font-mono text-on-surface-variant">Titulok článku</label>
              <input
                id="editor-title"
                type="text"
                value={editingArticle.title}
                onChange={(e) => setEditingArticle({ ...editingArticle, title: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/50 text-sm text-on-surface"
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="editor-category" className="text-xs font-mono text-on-surface-variant">Kategória</label>
              <select
                id="editor-category"
                value={editingArticle.categoryId}
                onChange={(e) => setEditingArticle({ ...editingArticle, categoryId: e.target.value as MagazineCategoryId })}
                className="px-3.5 py-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/50 text-sm text-on-surface"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.number}. {cat.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="editor-author" className="text-xs font-mono text-on-surface-variant">Autor článku</label>
              <input
                id="editor-author"
                type="text"
                value={editingArticle.author}
                onChange={(e) => setEditingArticle({ ...editingArticle, author: e.target.value })}
                placeholder="Observatórium Orion"
                className="px-3.5 py-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/50 text-sm text-on-surface"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="editor-published-at" className="text-xs font-mono text-on-surface-variant">Dátum publikovania</label>
                <input
                  id="editor-published-at"
                  type="date"
                  value={(editingArticle.publishedAt || '').slice(0, 10)}
                  onChange={(e) => setEditingArticle({ ...editingArticle, publishedAt: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/50 text-sm text-on-surface font-mono"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="editor-verification" className="text-xs font-mono text-on-surface-variant">Vedecké overenie</label>
                <select
                  id="editor-verification"
                  value={editingArticle.verificationLevel}
                  onChange={(e) =>
                    setEditingArticle({
                      ...editingArticle,
                      verificationLevel: e.target.value as VerificationLevel,
                    })
                  }
                  className="px-3.5 py-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/50 text-sm text-on-surface"
                >
                  <option value="Potvrdený objav">Potvrdený objav</option>
                  <option value="Pozorovanie a prax">Pozorovanie a prax</option>
                  <option value="Predbežný výsledok">Predbežný výsledok</option>
                  <option value="Vedecká hypotéza">Vedecká hypotéza</option>
                </select>
              </div>
            </div>
            <div className="md:col-span-2 flex flex-col gap-1.5">
              <label htmlFor="editor-slug" className="text-xs font-mono text-on-surface-variant">URL adresa článku (slug bez diakritiky)</label>
              <input
                id="editor-slug"
                type="text"
                value={editingArticle.slug}
                onChange={(e) => setEditingArticle({ ...editingArticle, slug: e.target.value })}
                placeholder="nazov-clanku-bez-diakritiky"
                className="px-3.5 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/50 text-xs sm:text-sm text-on-surface font-mono"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="editor-intro" className="text-xs font-mono text-on-surface-variant">Perex (krátky úvod)</label>
            <textarea
              id="editor-intro"
              rows={2}
              value={editingArticle.intro}
              onChange={(e) => setEditingArticle({ ...editingArticle, intro: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/50 text-sm text-on-surface"
            />
          </div>

          {/* SEO EDITOR FIELDS */}
          <div className="rounded-2xl bg-surface-container border border-outline-variant/45 p-4 sm:p-5 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-celestial-gold">
                SEO titulok a meta popis pre vyhľadávače
              </span>
              <button
                type="button"
                onClick={() =>
                  setEditingArticle({
                    ...editingArticle,
                    seo: buildArticleSeoMeta(editingArticle),
                  })
                }
                className="px-3 py-1 rounded-lg bg-surface-container-high border border-outline-variant/45 text-[11px] text-on-surface hover:border-primary/60 cursor-pointer"
              >
                Obnoviť SEO z titulku a perexu
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label htmlFor="editor-seo-title" className="text-xs font-mono text-on-surface-variant">SEO titulok</label>
                <input
                  id="editor-seo-title"
                  type="text"
                  value={editingArticle.seo?.seoTitle || ''}
                  onChange={(e) =>
                    setEditingArticle({
                      ...editingArticle,
                      seo: { ...editingArticle.seo, seoTitle: e.target.value },
                    })
                  }
                  placeholder="Názov článku | Astronomický magazín · Observatórium Orion"
                  className="px-3.5 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/50 text-xs sm:text-sm text-on-surface"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="editor-seo-desc" className="text-xs font-mono text-on-surface-variant">SEO meta popis (odporúčané do 160 znakov)</label>
                <input
                  id="editor-seo-desc"
                  type="text"
                  value={editingArticle.seo?.metaDescription || ''}
                  onChange={(e) =>
                    setEditingArticle({
                      ...editingArticle,
                      seo: { ...editingArticle.seo, metaDescription: e.target.value },
                    })
                  }
                  placeholder="Stručné vedecké zhrnutie pre Google a sociálne siete…"
                  className="px-3.5 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/50 text-xs sm:text-sm text-on-surface"
                />
              </div>
            </div>
          </div>

          {/* HERO IMAGE + LICENSE METADATA + SEARCH + GALLERY MANAGER */}
          <div className="rounded-2xl bg-surface-container border border-outline-variant/45 p-5 flex flex-col gap-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-outline-variant/30 pb-3">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-celestial-gold">
                  Titulný obrázok, galéria a licencie
                </span>
                <h3 className="font-headline-sm text-lg text-on-surface mt-0.5">
                  Vizuálne materiály a overené zdroje
                </h3>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <label className="px-3 py-1.5 rounded-lg bg-surface-container-high border border-outline-variant/50 text-xs font-medium text-on-surface hover:border-primary/60 cursor-pointer inline-flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">upload</span>
                  <span>Nahrať vlastný titulný</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => void handleCustomImageUpload(e, 'hero')}
                    className="hidden"
                  />
                </label>
                {editingArticle.heroImage && (
                  <button
                    type="button"
                    onClick={() =>
                      setEditingArticle({
                        ...editingArticle,
                        heroImage: '',
                        heroAlt: '',
                        heroImageMeta: undefined,
                      })
                    }
                    className="px-3 py-1.5 rounded-lg bg-error/15 border border-error/45 text-xs font-medium text-error cursor-pointer"
                  >
                    Odstrániť titulný
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-5 flex flex-col gap-2">
                <div className="aspect-[16/10] w-full rounded-xl overflow-hidden bg-surface-container-lowest border border-outline-variant/45 flex items-center justify-center">
                  {editingArticle.heroImage ? (
                    <img
                      src={editingArticle.heroImage}
                      alt={editingArticle.heroAlt || editingArticle.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="p-4 text-center text-xs text-on-surface-variant flex flex-col items-center gap-1.5">
                      <span className="material-symbols-outlined text-2xl text-slate-400" aria-hidden="true">
                        image_not_supported
                      </span>
                      <span>Žiadny titulný obrázok. Použite vyhľadávanie nižšie alebo nahrajte vlastný.</span>
                    </div>
                  )}
                </div>
                {editingArticle.heroImageMeta && (
                  <div className="rounded-xl bg-surface-container-lowest border border-outline-variant/35 p-3 text-[11px] flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-celestial-gold">
                        Zdroj: {editingArticle.heroImageMeta.source}
                      </span>
                      <span className="font-mono text-emerald-300">
                        {editingArticle.heroImageMeta.license}
                      </span>
                    </div>
                    <span className="text-on-surface-variant">
                      Autor / organizácia: <strong className="text-on-surface">{editingArticle.heroImageMeta.author}</strong>
                    </span>
                    <span className="text-on-surface-variant">
                      Atribúcia: {editingArticle.heroImageMeta.attribution}
                    </span>
                    {editingArticle.heroImageMeta.sourcePageUrl && (
                      <a
                        href={editingArticle.heroImageMeta.sourcePageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-electric hover:underline truncate"
                      >
                        Pôvodná stránka zdroja ↗
                      </a>
                    )}
                  </div>
                )}
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2 flex flex-col gap-1">
                  <label className="text-xs font-mono text-on-surface-variant">Titulný obrázok (URL)</label>
                  <input
                    type="text"
                    value={editingArticle.heroImage}
                    onChange={(e) => setEditingArticle({ ...editingArticle, heroImage: e.target.value })}
                    placeholder="https://... alebo ponechajte prázdne"
                    className="px-3.5 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/50 text-xs text-on-surface font-mono"
                  />
                </div>
                <div className="sm:col-span-2 flex flex-col gap-1">
                  <label className="text-xs font-mono text-on-surface-variant">Alternatívny text (alt)</label>
                  <input
                    type="text"
                    value={editingArticle.heroAlt}
                    onChange={(e) =>
                      setEditingArticle({
                        ...editingArticle,
                        heroAlt: e.target.value,
                        ...(editingArticle.heroImageMeta
                          ? { heroImageMeta: { ...editingArticle.heroImageMeta, alt: e.target.value } }
                          : {}),
                      })
                    }
                    className="px-3.5 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/50 text-xs sm:text-sm text-on-surface"
                  />
                </div>
                {editingArticle.heroImageMeta && (
                  <>
                    <div className="sm:col-span-2 flex flex-col gap-1">
                      <label className="text-xs font-mono text-on-surface-variant">Popis titulného obrázka (caption)</label>
                      <input
                        type="text"
                        value={editingArticle.heroImageMeta.caption}
                        onChange={(e) =>
                          setEditingArticle({
                            ...editingArticle,
                            heroImageMeta: {
                              ...editingArticle.heroImageMeta!,
                              caption: e.target.value,
                            },
                          })
                        }
                        className="px-3.5 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/50 text-xs text-on-surface"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-mono text-on-surface-variant">Autor / organizácia</label>
                      <input
                        type="text"
                        value={editingArticle.heroImageMeta.author}
                        onChange={(e) =>
                          setEditingArticle({
                            ...editingArticle,
                            heroImageMeta: {
                              ...editingArticle.heroImageMeta!,
                              author: e.target.value,
                            },
                          })
                        }
                        className="px-3 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/50 text-xs text-on-surface"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-mono text-on-surface-variant">Licencia</label>
                      <input
                        type="text"
                        value={editingArticle.heroImageMeta.license}
                        onChange={(e) =>
                          setEditingArticle({
                            ...editingArticle,
                            heroImageMeta: {
                              ...editingArticle.heroImageMeta!,
                              license: e.target.value,
                            },
                          })
                        }
                        className="px-3 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/50 text-xs text-on-surface"
                      />
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Verified Astronomical Image Search */}
            <div className="pt-4 border-t border-outline-variant/30 flex flex-col gap-3">
              <span className="text-xs font-mono text-on-surface-variant">
                Vyhľadať overené snímky (NASA Image Library &amp; Wikimedia Commons / ESA / ESO)
              </span>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  value={imageSearchQuery}
                  onChange={(e) => setImageSearchQuery(e.target.value)}
                  placeholder="Napr. Krabia hmlovina M1, prstence Saturnu, hmlovina Orion M42…"
                  aria-label="Hľadať overené astronomické obrázky"
                  className="flex-1 px-3.5 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/50 text-xs sm:text-sm text-on-surface"
                />
                <button
                  type="button"
                  disabled={imageSearchBusy}
                  onClick={() => void handleEditorImageSearch()}
                  className="px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-semibold cursor-pointer disabled:opacity-50 inline-flex items-center justify-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">image_search</span>
                  <span>{imageSearchBusy ? 'Vyhľadávam…' : 'Vyhľadať obrázky'}</span>
                </button>
              </div>
              {imageSearchNote && (
                <p className="text-xs text-celestial-gold">{imageSearchNote}</p>
              )}
              {imageSearchResults.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-1">
                  {imageSearchResults.map((cand, cIdx) => (
                    <div
                      key={`cand-${cIdx}-${cand.url}`}
                      className="rounded-xl bg-surface-container-lowest border border-outline-variant/40 overflow-hidden flex flex-col"
                    >
                      <div className="aspect-[16/10] w-full bg-black overflow-hidden">
                        <img src={cand.url} alt={cand.alt} className="w-full h-full object-cover" />
                      </div>
                      <div className="p-2.5 flex flex-col gap-1 text-[11px] flex-1">
                        <span className="font-semibold text-on-surface line-clamp-2">{cand.title}</span>
                        <span className="text-celestial-gold">{cand.source} · {cand.license}</span>
                        <span className="text-on-surface-variant line-clamp-1">{cand.author}</span>
                        <div className="mt-auto pt-2 flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => applyCandidateAsHero(cand)}
                            className="px-2 py-1 rounded bg-primary text-on-primary text-[10px] font-semibold cursor-pointer"
                          >
                            Titulný
                          </button>
                          <button
                            type="button"
                            onClick={() => addCandidateToGallery(cand)}
                            className="px-2 py-1 rounded bg-surface-container-high border border-outline-variant/45 text-[10px] text-on-surface cursor-pointer"
                          >
                            + Galéria
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Supplementary Gallery Manager (up to 4 images) */}
            <div className="pt-4 border-t border-outline-variant/30 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-mono text-on-surface-variant">
                  Doplnková galéria článku ({editingArticle.galleryImages?.length || 0} / 4)
                </span>
                <label className="px-3 py-1.5 rounded-lg bg-surface-container-high border border-outline-variant/50 text-xs font-medium text-on-surface hover:border-primary/60 cursor-pointer inline-flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">add_photo_alternate</span>
                  <span>Nahrať do galérie</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => void handleCustomImageUpload(e, 'gallery')}
                    className="hidden"
                  />
                </label>
              </div>

              {(editingArticle.galleryImages || []).length === 0 ? (
                <p className="text-xs text-on-surface-variant">
                  Článok zatiaľ nemá doplnkové obrázky v galérii. Môžete ich pridať z vyhľadávania vyššie alebo nahrať vlastné.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {(editingArticle.galleryImages || []).map((gImg, gIdx) => (
                    <div
                      key={`gal-${gIdx}-${gImg.url}`}
                      className="rounded-xl bg-surface-container-lowest border border-outline-variant/40 p-3 flex flex-col gap-2.5"
                    >
                      <div className="flex gap-3">
                        <div className="w-24 h-16 rounded-lg overflow-hidden bg-black shrink-0">
                          <img src={gImg.url} alt={gImg.alt} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex flex-col gap-0.5 min-w-0 text-[11px] flex-1">
                          <span className="font-semibold text-on-surface truncate">{gImg.title}</span>
                          <span className="text-celestial-gold truncate">{gImg.source} · {gImg.license}</span>
                          <span className="text-on-surface-variant truncate">{gImg.author}</span>
                          {gImg.sourcePageUrl && (
                            <a
                              href={gImg.sourcePageUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-electric hover:underline truncate"
                            >
                              Zdroj ↗
                            </a>
                          )}
                        </div>
                      </div>
                      <input
                        type="text"
                        value={gImg.alt}
                        onChange={(e) => {
                          const next = [...(editingArticle.galleryImages || [])];
                          next[gIdx] = { ...next[gIdx], alt: e.target.value };
                          setEditingArticle({ ...editingArticle, galleryImages: next });
                        }}
                        placeholder="Alternatívny text (alt)"
                        className="px-2.5 py-1.5 rounded-lg bg-surface-container border border-outline-variant/45 text-xs text-on-surface"
                      />
                      <input
                        type="text"
                        value={gImg.caption}
                        onChange={(e) => {
                          const next = [...(editingArticle.galleryImages || [])];
                          next[gIdx] = { ...next[gIdx], caption: e.target.value };
                          setEditingArticle({ ...editingArticle, galleryImages: next });
                        }}
                        placeholder="Popis obrázka pre čitateľov"
                        className="px-2.5 py-1.5 rounded-lg bg-surface-container border border-outline-variant/45 text-xs text-on-surface"
                      />
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => applyCandidateAsHero(gImg)}
                          className="px-2.5 py-1 rounded-lg bg-surface-container-high border border-outline-variant/45 text-[11px] text-on-surface cursor-pointer"
                        >
                          Nastaviť ako titulný
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const next = (editingArticle.galleryImages || []).filter((_, i) => i !== gIdx);
                            setEditingArticle({ ...editingArticle, galleryImages: next });
                          }}
                          className="px-2.5 py-1 rounded-lg bg-error/15 border border-error/40 text-[11px] text-error cursor-pointer"
                        >
                          Odstrániť
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* STRUCTURED ARTICLE SECTIONS EDITOR */}
          <div className="rounded-2xl bg-surface-container border border-outline-variant/45 p-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant/30 pb-3">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-celestial-gold">
                  Štruktúrovaný text článku ({editingArticle.sections.length}{' '}
                  {editingArticle.sections.length === 1 ? 'sekcia' : editingArticle.sections.length < 5 ? 'sekcie' : 'sekcií'})
                </span>
                <h3 className="font-headline-sm text-lg text-on-surface mt-0.5">
                  Sekcie a odseky odborného textu
                </h3>
              </div>
              <button
                type="button"
                onClick={handleAddEditorSection}
                className="px-3.5 py-1.5 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container hover:text-on-primary-container cursor-pointer inline-flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">add</span>
                <span>Pridať sekciu</span>
              </button>
            </div>

            <div className="flex flex-col gap-4">
              {editingArticle.sections.map((sec, sIdx) => (
                <div
                  key={sec.id || `sec-card-${sIdx}`}
                  className="rounded-xl bg-surface-container-lowest border border-outline-variant/45 p-4 flex flex-col gap-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-mono text-celestial-gold">
                      Sekcia #{sIdx + 1}
                    </span>
                    <button
                      type="button"
                      disabled={editingArticle.sections.length <= 1}
                      onClick={() => handleRemoveEditorSection(sIdx)}
                      className="px-2.5 py-1 rounded-lg bg-error/15 border border-error/40 text-[11px] text-error cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Odobrať sekciu
                    </button>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-mono text-on-surface-variant">Nadpis sekcie</label>
                    <input
                      type="text"
                      value={sec.heading}
                      onChange={(e) => {
                        const next = editingArticle.sections.map((item, i) =>
                          i === sIdx ? { ...item, heading: e.target.value } : item
                        );
                        setEditingArticle({ ...editingArticle, sections: next });
                      }}
                      className="px-3.5 py-2 rounded-xl bg-surface-container border border-outline-variant/50 text-sm text-on-surface font-medium"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-mono text-on-surface-variant">
                      Odseky sekcie (oddelené prázdnym riadkom)
                    </label>
                    <textarea
                      rows={4}
                      value={sec.paragraphs.join('\n\n')}
                      onChange={(e) => {
                        const nextParagraphs = e.target.value
                          .split(/\n{2,}/)
                          .map((p) => p.trim())
                          .filter(Boolean);
                        const next = editingArticle.sections.map((item, i) =>
                          i === sIdx
                            ? {
                                ...item,
                                paragraphs: nextParagraphs.length > 0 ? nextParagraphs : [e.target.value],
                              }
                            : item
                        );
                        setEditingArticle({ ...editingArticle, sections: next });
                      }}
                      className="px-3.5 py-2.5 rounded-xl bg-surface-container border border-outline-variant/50 text-sm text-on-surface leading-relaxed"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </form>
      )}

      {/* SECTION 9: CATEGORIES & TAGS MANAGEMENT */}
      {activeAdminTab === 'categories' && (
        <div className="rounded-2xl bg-surface-container-low border border-outline-variant/45 p-6 flex flex-col gap-6">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-celestial-gold">9. Správa kategórií a štítkov</span>
            <h2 className="font-headline-md text-2xl text-on-surface mt-1">Tematické okruhy magazínu</h2>
            <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
              Magazín Observatória Orion je pevne rozdelený do 10 kategórií s vlastnou vizuálnou náladou a vedeckým zameraním.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {categories.map((cat) => {
              const count = articles.filter((a) => a.categoryId === cat.id).length;
              return (
                <div key={cat.id} className="rounded-xl bg-surface-container border border-outline-variant/40 p-4 flex gap-4 items-start">
                  <div className="w-16 h-16 rounded-lg overflow-hidden bg-black shrink-0">
                    <img src={cat.heroImage} alt={cat.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex flex-col gap-1 flex-1">
                    <span className="text-xs font-mono" style={{ color: cat.accentHex }}>
                      {cat.number} · {cat.photoCredit}
                    </span>
                    <h3 className="font-headline-sm text-base text-on-surface">{cat.title}</h3>
                    <p className="text-xs text-on-surface-variant line-clamp-2">{cat.description}</p>
                    <span className="text-[11px] font-mono text-slate-300 mt-1">Publikovaných článkov: {count}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SECTION 10: MEDIA & HERO IMAGES */}
      {activeAdminTab === 'media' && (
        <div className="rounded-2xl bg-surface-container-low border border-outline-variant/45 p-6 flex flex-col gap-6">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-celestial-gold">10. Správa obrázkov a titulných fotografií</span>
            <h2 className="font-headline-md text-2xl text-on-surface mt-1">Overené astronomické zdroje fotografií</h2>
            <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
              Autentické snímky vo vysokom rozlíšení z archívov NASA, ESA, ESO a JWST pripravené na okamžité použitie v redakcii.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {HERO_PRESETS.map((preset, idx) => (
              <div key={`preset-${idx}`} className="rounded-xl bg-surface-container border border-outline-variant/40 overflow-hidden flex flex-col">
                <div className="aspect-[16/10] w-full bg-black">
                  <img src={preset.url} alt={preset.label} className="w-full h-full object-cover" />
                </div>
                <div className="p-3.5 flex flex-col gap-1.5 flex-1">
                  <span className="font-semibold text-xs text-on-surface">{preset.label}</span>
                  <span className="text-[10px] font-mono text-on-surface-variant break-all">{preset.url}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 11: SEO SETTINGS */}
      {activeAdminTab === 'seo' && (
        <div className="rounded-2xl bg-surface-container-low border border-outline-variant/45 p-6 flex flex-col gap-6">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-celestial-gold">11. SEO nastavenia</span>
            <h2 className="font-headline-md text-2xl text-on-surface mt-1">Vyhľadávače a Open Graph sociálne karty</h2>
            <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
              Každý článok automaticky generuje štruktúrované dáta Schema.org (Article JSON-LD), optimalizované meta popisy a kľúčové slová pre Google a sociálne siete.
            </p>
          </div>

          <div className="rounded-xl bg-surface-container border border-outline-variant/40 p-5 flex flex-col gap-3">
            <span className="text-xs font-mono text-electric">Globálne SEO parametre magazínu</span>
            <ul className="space-y-2 text-xs text-on-surface-variant">
              <li>• Hlavná URL: <code className="text-slate-200">https://observatorium-orion.sk/#magazin</code></li>
              <li>• Jazyk: <code className="text-slate-200">sk-SK</code></li>
              <li>• Vydavateľ: <code className="text-slate-200">Observatórium Orion – Arnutovce</code></li>
              <li>• Sociálne náhľady: <code className="text-slate-200">Aktívne (OpenGraph &amp; Twitter Cards)</code></li>
            </ul>
          </div>
        </div>
      )}

      {/* SECTION 12: MAGAZINE SETTINGS & AI SCHEDULE */}
      {activeAdminTab === 'settings' && (
        <div className="rounded-2xl bg-surface-container-low border border-outline-variant/45 p-6 flex flex-col gap-6">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-celestial-gold">12. Nastavenia magazínu</span>
            <h2 className="font-headline-md text-2xl text-on-surface mt-1">Redakčné a AI predvoľby</h2>
          </div>

          <div className="rounded-xl bg-surface-container border border-outline-variant/40 p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-sm text-on-surface">Pravidelná AI kontrola a rešerš</h3>
                <p className="text-xs text-on-surface-variant mt-0.5">Automaticky pripravené redakčné návrhy každých {aiSchedule.cadenceDays} dní.</p>
              </div>
              <button
                type="button"
                onClick={() => onUpdateAiSchedule({ enabled: !aiSchedule.enabled })}
                className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                  aiSchedule.enabled ? 'bg-emerald-600 text-white' : 'bg-surface-container-high text-on-surface-variant'
                }`}
              >
                {aiSchedule.enabled ? 'Zapnuté' : 'Vypnuté'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 13: CHANGE ADMIN KEY / SECURITY */}
      {activeAdminTab === 'security' && (
        <div className="rounded-2xl bg-surface-container-low border border-outline-variant/45 p-6 sm:p-8 flex flex-col gap-6 max-w-2xl">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-celestial-gold">13. Zmena administrátorského kľúča (Bezpečnosť)</span>
            <h2 className="font-headline-md text-2xl text-on-surface mt-1">Zabezpečenie prístupu</h2>
            <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
              Pre zmenu prístupového kľúča musíte najskôr overiť pôvodný kľúč. Po úspešnej zmene sa automaticky zneplatnia všetky existujúce administrátorské relácie (§6).
            </p>
          </div>

          <form onSubmit={handleChangeKeySubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-mono text-on-surface-variant">Pôvodný administrátorský kľúč</label>
              <input
                type="password"
                value={oldKeyVal}
                onChange={(e) => setOldKeyVal(e.target.value)}
                placeholder="Zadajte aktuálny kľúč…"
                className="px-3.5 py-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/50 text-sm text-on-surface font-mono"
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-mono text-on-surface-variant">Nový administrátorský kľúč (min. 8 znakov)</label>
              <input
                type="password"
                value={newKeyVal}
                onChange={(e) => setNewKeyVal(e.target.value)}
                placeholder="Zadajte nový bezpečný kľúč…"
                className="px-3.5 py-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/50 text-sm text-on-surface font-mono"
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-mono text-on-surface-variant">Potvrdenie nového kľúča</label>
              <input
                type="password"
                value={confirmKeyVal}
                onChange={(e) => setConfirmKeyVal(e.target.value)}
                placeholder="Zadajte nový kľúč ešte raz…"
                className="px-3.5 py-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/50 text-sm text-on-surface font-mono"
                required
              />
            </div>

            {securityMessage && (
              <div
                className={`p-3.5 rounded-xl border text-xs ${
                  securityMessage.kind === 'success'
                    ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-200'
                    : 'bg-error/15 border-error/40 text-error'
                }`}
              >
                {securityMessage.text}
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-primary text-on-primary text-sm font-semibold hover:bg-primary-container hover:text-on-primary-container transition-colors cursor-pointer"
              >
                Zmeniť administrátorský kľúč
              </button>
            </div>
          </form>
        </div>
      )}

      {/* SECTION 14: AUDIT LOG HISTORY */}
      {activeAdminTab === 'audit' && (
        <div className="rounded-2xl bg-surface-container-low border border-outline-variant/45 p-6 flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-mono uppercase tracking-wider text-celestial-gold">14. História administrátorských činností</span>
              <h2 className="font-headline-md text-2xl text-on-surface mt-1">Záznam bezpečnostných a redakčných operácií</h2>
            </div>
            <button
              type="button"
              onClick={() => fetchAuditLogs()}
              className="px-3.5 py-1.5 rounded-lg bg-surface-container border border-outline-variant/45 text-xs text-on-surface cursor-pointer"
            >
              Obnoviť logy
            </button>
          </div>

          <div className="flex flex-col gap-2.5">
            {auditLogs.length === 0 ? (
              <div className="rounded-xl bg-surface-container p-6 text-center text-xs text-on-surface-variant">
                Zatiaľ nie sú zaznamenané žiadne udalosti v audit logu.
              </div>
            ) : (
              auditLogs.map((log) => (
                <div key={log.id} className="rounded-xl bg-surface-container/70 border border-outline-variant/35 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-celestial-gold">{log.action}</span>
                    <span className="text-on-surface">{log.details}</span>
                  </div>
                  <div className="flex items-center gap-3 font-mono text-on-surface-variant">
                    <span>IP: {log.ip}</span>
                    <span>·</span>
                    <span>{new Date(log.timestamp).toLocaleString('sk-SK')}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* SECTION 15: DSO SKY PHOTO VISIBILITY ADMIN */}
      {activeAdminTab === 'dso-visibility' && (
        <DsoVisibilityAdminSection
          onAuditRefresh={fetchAuditLogs}
          onOpenLibrary={() => setActiveAdminTab('dso-library')}
        />
      )}

      {/* SECTION 16: DSO PHOTO LIBRARY ADMIN */}
      {activeAdminTab === 'dso-library' && (
        <DsoLibraryAdminSection
          onAuditRefresh={fetchAuditLogs}
          onOpenVisibilitySettings={() => setActiveAdminTab('dso-visibility')}
        />
      )}

      {/* SECTION 17: ENCYCLOPEDIA CONTENT & MEDIA QUALITY OVERVIEW */}
      {activeAdminTab === 'encyclopedia-quality' && (
        <EncyclopediaQualityAdminSection
          onOpenEncyclopediaObject={onOpenEncyclopediaObject}
        />
      )}

      {/* SECTION 18: ORION UNIVERSE (ADMIN-ONLY 3D ATLAS & MODEL LIBRARY) */}
      {activeAdminTab === 'orion-universe' && (
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl bg-surface-container-low border border-outline-variant/45 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-[0.16em] text-celestial-gold">
                18. Orion Universe · Interný 3D modul (Verejne deaktivované)
              </span>
              <h2 className="font-headline-sm text-xl text-on-surface mt-0.5">
                3D vesmírny atlas &amp; Knižnica astronomických 3D modelov
              </h2>
              <p className="text-xs text-on-surface-variant mt-0.5">
                Všetky funkcie Orion Universe (10 vesmírnych mierok, Knižnica 3D modelov, glTF/GLB štúdio a Audit dát) sú zachované a dostupné výlučne tu v administrácii.
              </p>
            </div>
            <span className="px-3 py-1.5 rounded-xl text-xs font-mono bg-amber-950/50 border border-amber-500/45 text-amber-200 shrink-0">
              Iba pre administrátora
            </span>
          </div>

          <div className="rounded-2xl overflow-hidden border border-outline-variant/50 shadow-2xl">
            <Suspense
              fallback={
                <div className="min-h-[480px] bg-[#060913] flex items-center justify-center text-xs font-mono text-slate-300">
                  Načítavam interný 3D vesmírny atlas Orion Universe…
                </div>
              }
            >
              <OrionUniversePage
                embeddedInAdmin={true}
                onNavigate={onNavigate || (() => onBackHome())}
              />
            </Suspense>
          </div>
        </div>
      )}

      {/* ARTICLE PREVIEW MODAL */}
      {showArticlePreview && editingArticle && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Náhľad článku pred publikovaním"
          onClick={() => setShowArticlePreview(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl w-full max-h-[88vh] overflow-y-auto rounded-2xl bg-surface-container-low border border-outline-variant/60 shadow-2xl flex flex-col"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-3.5 bg-surface-container border-b border-outline-variant/40">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono uppercase tracking-wider text-celestial-gold">
                  Náhľad článku pred publikovaním
                </span>
                <span className="px-2 py-0.5 rounded bg-surface-container-high text-[11px] text-on-surface-variant">
                  {editingArticle.status}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowArticlePreview(false)}
                aria-label="Zavrieť náhľad článku"
                className="w-8 h-8 rounded-lg bg-surface-container-high hover:bg-surface-container-highest flex items-center justify-center text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <div className="p-6 flex flex-col gap-6">
              {editingArticle.heroImage && (
                <div className="aspect-[16/9] w-full rounded-xl overflow-hidden bg-black">
                  <img
                    src={editingArticle.heroImage}
                    alt={editingArticle.heroAlt || editingArticle.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-celestial-gold">
                  <span>{categories.find((c) => c.id === editingArticle.categoryId)?.title || editingArticle.categoryId}</span>
                  <span>·</span>
                  <span>{formatDateSk(editingArticle.publishedAt)}</span>
                  <span>·</span>
                  <span>Autor: {editingArticle.author || 'Observatórium Orion'}</span>
                </div>
                <h2 className="font-display-md text-2xl sm:text-3xl text-on-surface">
                  {editingArticle.title}
                </h2>
                <p className="text-sm sm:text-base text-on-surface-variant leading-relaxed">
                  {editingArticle.intro}
                </p>
              </div>
              <div className="flex flex-col gap-5">
                {editingArticle.sections.map((sec, idx) => (
                  <div key={sec.id || `prev-${idx}`} className="flex flex-col gap-2">
                    <h3 className="font-headline-sm text-xl text-on-surface">{sec.heading}</h3>
                    {sec.paragraphs.map((p, pIdx) => (
                      <p key={`prev-p-${idx}-${pIdx}`} className="text-sm sm:text-base text-on-surface-variant leading-relaxed">
                        {p}
                      </p>
                    ))}
                  </div>
                ))}
              </div>
              <div className="rounded-xl bg-surface-container-lowest border border-outline-variant/40 p-4 text-xs flex flex-col gap-1">
                <span className="font-mono text-electric">Náhľad vo vyhľadávači (SEO)</span>
                <span className="font-semibold text-on-surface">
                  {editingArticle.seo?.seoTitle || `${editingArticle.title} | Astronomický magazín · Observatórium Orion`}
                </span>
                <span className="text-on-surface-variant">
                  {editingArticle.seo?.metaDescription || editingArticle.intro}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL (Section 5) */}
      {deleteTargetId && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Potvrdenie vymazania článku"
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="max-w-md w-full rounded-2xl bg-surface-container-low border border-error/50 p-6 flex flex-col gap-4 shadow-2xl">
            <h3 className="font-headline-sm text-lg text-on-surface">Potvrdenie vymazania článku</h3>
            <p className="text-xs sm:text-sm text-on-surface-variant">
              Naozaj chcete trvalo vymazať tento článok? Túto akciu nie je možné vziať späť.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTargetId(null)}
                className="px-4 py-2 rounded-xl bg-surface-container text-xs text-on-surface cursor-pointer"
              >
                Zrušiť
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (onDeleteArticle && deleteTargetId) {
                    const target = deleteTargetId;
                    setCrudBusyId(target);
                    const outcome = await onDeleteArticle(target);
                    setCrudBusyId(null);
                    if (outcome && !outcome.ok) {
                      setActionFeedback({
                        kind: 'error',
                        text: outcome.error || 'Odstránenie článku zo Supabase zlyhalo.',
                      });
                    } else {
                      setActionFeedback({
                        kind: 'success',
                        text: 'Článok bol trvalo odstránený z databázy.',
                      });
                      fetchAuditLogs();
                    }
                  }
                  setDeleteTargetId(null);
                }}
                className="px-4 py-2 rounded-xl bg-error text-on-error text-xs font-semibold cursor-pointer"
              >
                Áno, vymazať trvalo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

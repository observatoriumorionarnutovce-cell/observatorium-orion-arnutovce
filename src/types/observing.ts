export type SeeingQuality = 'Výborný (1–2")' | 'Dobrý (2–3")' | 'Priemerný (3–4")' | 'Slabý (> 4")';

export interface AstroLogEntry {
  id: string;
  date: string; // YYYY-MM-DD
  location: string;
  conditions: string;
  seeing: SeeingQuality;
  equipment: string;
  objects: string[];
  notes: string;
  isDemo?: boolean;
}

export type AstrophotoCategory = 'hmloviny' | 'planety-mesiac' | 'galaxie-kopy' | 'sirokouhle';

export interface AstrophotoItem {
  id: string;
  category: AstrophotoCategory;
  categoryLabel: string;
  objectName: string;
  designation: string;
  date: string;
  author: string;
  equipment: string;
  exposure: string;
  location: string;
  image: string;
  dataSourceNote: string;
  description: string;
  linkedArticleId?: string;
}

export interface LightPollutionZone {
  id: string;
  name: string;
  bortle: number;
  sqm: string; // mag/arcsec^2
  limitingMag: string;
  qualityLabel: string;
  description: string;
  recommendation: string;
  svgX: number;
  svgY: number;
  radius: number;
  tier: 'dark' | 'rural' | 'suburban';
}

export interface ObservationPlan {
  id: string;
  date: string;
  siteId: string;
  siteName: string;
  targetName: string;
  linkedArticleId?: string;
  equipment: string;
  timeWindow: string;
  notes: string;
  completed: boolean;
  createdAt: string;
}

export type CatalogStatus = 'Pozorované' | 'Odfotografované' | 'Plánované';

export interface CatalogObjectEntry {
  id: string;
  name: string;
  designation: string;
  type: 'Planéta' | 'Mesiac' | 'Hmlovina' | 'Galaxia' | 'Hviezdokopa' | 'Hviezda';
  constellation: string;
  observedDate: string;
  status: CatalogStatus;
  notes: string;
  linkedArticleId?: string;
  isDemo?: boolean;
}

export interface ObservingSite {
  id: string;
  name: string;
  region: string;
  coordinatesLabel: string;
  elevationM: number;
  bortle: string;
  suitabilityScore: number; // 1-5
  suitabilityLabel: string;
  bestFor: string;
  horizonNote: string;
  accessNote: string;
  description: string;
  svgX: number;
  svgY: number;
}

export interface GuideStage {
  id: string;
  stepNumber: string;
  title: string;
  subtitle: string;
  summary: string;
  checklist: string[];
  arnutovceTip: string;
}

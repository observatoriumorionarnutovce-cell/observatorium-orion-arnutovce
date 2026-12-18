export type Lang = 'sk' | 'en';

export interface BilingualText {
  sk: string;
  en: string;
}

export type EncyclopediaCategoryId =
  | 'slnecna-sustava'
  | 'trpaslicie-planety'
  | 'hviezdy'
  | 'suhvezdia'
  | 'galaxie'
  | 'hmloviny'
  | 'hviezdokopy'
  | 'cierne-diery'
  | 'kozmologia'
  | 'astronomicke-javy'
  | 'kozmicke-telesa'
  | 'kozmonautika'
  | 'astronomicke-pristroje'
  | 'astrofyzika';

export interface EncyclopediaSubcategory {
  id: string;
  categoryId: EncyclopediaCategoryId;
  title: BilingualText;
  description?: BilingualText;
}

export interface EncyclopediaCategory {
  id: EncyclopediaCategoryId;
  title: BilingualText;
  contentSummary: BilingualText;
  icon: string;
  targetPages: number;
  subcategories: EncyclopediaSubcategory[];
}

export interface ScientificParam {
  label: BilingualText;
  value: BilingualText;
  unit?: string;
}

export interface ScientificReference {
  source: 'NASA' | 'ESA' | 'ESO' | 'SIMBAD' | 'NED' | 'IAU';
  title: BilingualText;
  identifier?: string;
  url: string;
}

export interface DiscoveryEvent {
  year: string;
  title: BilingualText;
  detail: BilingualText;
}

export type ImageVerificationStatus =
  | 'verified'
  | 'scientific_visualization'
  | 'artistic_representation'
  | 'neutral_placeholder';

export interface EpistemicDistinction {
  confirmed: BilingualText;
  hypothesis: BilingualText;
  visualizationNote: BilingualText;
}

export interface ImageAttribution {
  status: ImageVerificationStatus;
  sourceName: string;
  sourcePageUrl: string;
  author: string;
  license: string;
  originalDescription: string;
  epistemicDistinction?: EpistemicDistinction;
}

export interface ExtendedThematicSection {
  id: string;
  title: BilingualText;
  content: BilingualText;
}

export interface EncyclopediaArticle {
  id: string;
  category: EncyclopediaCategoryId;
  subcategoryId?: string;
  subcategoryName?: BilingualText;
  name: BilingualText;
  scientificDesignation: string;
  objectType: BilingualText;
  image: string;
  imageCaption: BilingualText;
  imageAttribution?: ImageAttribution;
  // Coordinates & Atlas metadata
  raHours: number; // 0 - 24
  decDeg: number; // -90 to +90
  raFormatted: string;
  decFormatted: string;
  constellationId?: string;
  constellationName?: BilingualText;
  distanceLabel: BilingualText;
  distanceLySort: number; // Light years for distance sorting/atlas (Solar system objects ~ 0.00001)
  diameterKm?: number;
  apparentMag?: number;
  surfaceTempK?: number;
  visibleInBresser130: boolean;
  nakedEyeVisible: boolean;
  // 10-section unified article structure
  summary: BilingualText; // 2. Stručné zhrnutie
  scientificOverview: BilingualText; // 3. Podrobná vedecká charakteristika
  geologyOrStructure: BilingualText;
  atmosphereOrMedium: BilingualText;
  moonsAndRings?: BilingualText;
  parameters: ScientificParam[]; // 4. Fyzikálne a astronomické parametre
  originAndEvolution: BilingualText; // 5. Vznik a vývoj
  observabilityFromEarth: BilingualText; // 6. Pozorovateľnosť zo Zeme
  arnutovceTelescopeNote: BilingualText;
  extendedSections?: ExtendedThematicSection[]; // Rozšírené tematické odseky vedeckej analýzy
  discoveryHistory: DiscoveryEvent[]; // 7. História objavovania
  missions: BilingualText[]; // Výskumné misie
  curiosities: BilingualText[]; // Zaujímavosti
  relatedIds: string[]; // 8. Súvisiace objekty
  visualChartNote: BilingualText; // 9. Fotografie a vizualizácie
  references: ScientificReference[]; // 10. Odborné zdroje a literatúra
  keywords: string;
}

export type SkySeason = 'Zima' | 'Jar' | 'Leto' | 'Jeseň' | 'Cirkumpolárne' | 'Južná obloha';

export interface Constellation88 {
  id: string;
  iauCode: string;
  latinName: string;
  skName: string;
  enName: string;
  hemisphere: 'N' | 'S' | 'EQ';
  season: SkySeason;
  raHours: number;
  decDeg: number;
  areaSqDeg: number;
  brightestStar: string;
  brightestMag: number;
  notableObjects: string[];
  linkedArticleId?: string;
}

export interface ScopeTargetRow {
  area: BilingualText;
  targetPages: number;
  categories: EncyclopediaCategoryId[];
}

export type MainPageId =
  | 'domov'
  | 'aktualne-na-oblohe'
  | 'orion-universe'
  | 'encyklopedia'
  | 'magazin'
  | 'o-nas'
  | 'kontakt'
  | 'pozorovanie-astrofotografia'
  | 'pravidla'
  | 'profil'
  | 'ochrana-osobnych-udajov'
  | 'podmienky-pouzivania'
  | 'zasady-cookies'
  | 'pravidla-zrusenia-rezervacie'
  | 'pristupnost'
  | 'identifikacia-prevadzkovatela';

export type SkySubSection =
  | 'prehlad'
  | 'slnko'
  | 'mesiac'
  | 'planety'
  | 'astronomicke-ukazy'
  | 'pozorovacie-podmienky'
  | 'suhvezdia'
  | 'meteoricke-roje'
  | 'astronomicky-kalendar'
  | 'mapa-oblohy';

export type ObservingSubSection =
  | 'prehlad'
  | 'dennik'
  | 'galeria-astro'
  | 'svetelne-znecistenie'
  | 'podmienky'
  | 'planovac'
  | 'sprievodca'
  | 'katalog'
  | 'lokality';

export type CommunitySubSection =
  | 'prehlad'
  | 'siet-pozorovatelov'
  | 'vyzvy'
  | 'objekt-mesiaca'
  | 'otazka-tyzdna'
  | 'rekordy'
  | 'myty-fakty'
  | 'chyby'
  | 'ako-zacat'
  | 'vybava'
  | 'etika'
  | 'obcianska-veda';

export type ProgramId =
  | 'Naša najbližšia hviezda'
  | 'Keď sa zotmie'
  | 'Súkromný vesmír';

export interface NavigateOptions {
  skySection?: SkySubSection;
  observingSection?: ObservingSubSection;
  program?: ProgramId;
  encyclopediaCategory?: string;
  encyclopediaArticleId?: string;
  encyclopediaHubMode?: 'catalog' | 'atlas' | 'science';
  magazineView?: 'home' | 'category' | 'article' | 'events' | 'event-detail' | 'favorites' | 'admin';
  magazineSlug?: string;
  magazineCategorySlug?: string;
  magazineEventSlug?: string;
  skyTargetArticleId?: string;
  universeScale?: string;
  universeObjectId?: string;
  universeView?: 'atlas' | 'library';
  universeModelId?: string;
  username?: string;
  anchor?: string;
  authMode?: 'login' | 'register' | 'forgot' | 'recovery';
  scrollToTop?: boolean;
}

export type NavigateFn = (page: MainPageId, options?: NavigateOptions) => void;

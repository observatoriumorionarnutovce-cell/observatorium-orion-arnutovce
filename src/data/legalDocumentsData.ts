import { MainPageId } from '../types/navigation';

export type LegalPageId = Extract<
  MainPageId,
  | 'ochrana-osobnych-udajov'
  | 'podmienky-pouzivania'
  | 'zasady-cookies'
  | 'pravidla-zrusenia-rezervacie'
  | 'pristupnost'
  | 'identifikacia-prevadzkovatela'
>;

export const LEGAL_LAST_UPDATED = '11. decembra 2026';

export interface LegalNavItem {
  id: LegalPageId;
  title: string;
  shortTitle: string;
  subtitle: string;
  icon: string;
}

export const LEGAL_DOCUMENTS_NAV: LegalNavItem[] = [
  {
    id: 'ochrana-osobnych-udajov',
    title: 'Zásady ochrany osobných údajov (GDPR)',
    shortTitle: 'Ochrana osobných údajov',
    subtitle: 'Informácie podľa čl. 13 nariadenia GDPR (EÚ) 2016/679 a zákona č. 18/2018 Z. z.',
    icon: 'privacy_tip',
  },
  {
    id: 'podmienky-pouzivania',
    title: 'Podmienky používania webu a programov',
    shortTitle: 'Podmienky používania',
    subtitle: 'Pravidlá používania digitálneho obsahu, účtov a rezervácií návštev.',
    icon: 'gavel',
  },
  {
    id: 'zasady-cookies',
    title: 'Zásady používania cookies a úložiska prehliadača',
    shortTitle: 'Zásady cookies',
    subtitle: 'Prehľad skutočných cookies, localStorage a sessionStorage podľa § 109 ods. 8 zákona č. 452/2021 Z. z.',
    icon: 'cookie',
  },
  {
    id: 'pravidla-zrusenia-rezervacie',
    title: 'Pravidlá zrušenia rezervácie a prípadného vrátenia platieb',
    shortTitle: 'Zrušenie rezervácie',
    subtitle: 'Postup pri zmene počasia, odhlásení termínu a hotovostnom príspevku na mieste.',
    icon: 'event_busy',
  },
  {
    id: 'pristupnost',
    title: 'Informácie o prístupnosti (WCAG 2.2 & areál)',
    shortTitle: 'Prístupnosť',
    subtitle: 'Stav digitálnej prístupnosti webu a úprimný opis fyzického terénu na dvore v Arnutovciach.',
    icon: 'accessibility_new',
  },
  {
    id: 'identifikacia-prevadzkovatela',
    title: 'Kontaktné a identifikačné údaje prevádzkovateľa',
    shortTitle: 'Údaje prevádzkovateľa',
    subtitle: 'Overené údaje projektu a otvorené zákonné údaje vyznačené na potvrdenie prevádzkovateľom.',
    icon: 'badge',
  },
];

export interface StorageKeyEntry {
  key: string;
  mechanism: 'localStorage' | 'sessionStorage' | 'Cookie (HttpOnly)';
  category: 'Nevyhnutné (technické)' | 'Funkčné a vzdelávacie preferencie';
  purpose: string;
  retention: string;
}

export const REAL_STORAGE_INVENTORY: StorageKeyEntry[] = [
  {
    key: 'orion_cookie_consent_v1',
    mechanism: 'localStorage',
    category: 'Nevyhnutné (technické)',
    purpose: 'Uchováva vašu voľbu ohľadom súhlasu s cookies a ukladaním dát v prehliadači.',
    retention: 'Do zmeny voľby alebo vymazania dát prehliadača.',
  },
  {
    key: 'orion_admin_token',
    mechanism: 'Cookie (HttpOnly)',
    category: 'Nevyhnutné (technické)',
    purpose: 'Bezpečnostný prístupový token výhradne pre prihláseného administrátora redakcie magazínu (pre bežných návštevníkov sa nevytvára).',
    retention: '30 minút alebo do odhlásenia.',
  },
  {
    key: 'orion_admin_jwt',
    mechanism: 'sessionStorage',
    category: 'Nevyhnutné (technické)',
    purpose: 'Dočasná relácia prihláseného redakčného administrátora počas otvorenej karty prehliadača.',
    retention: 'Do zatvorenia karty alebo odhlásenia.',
  },
  {
    key: 'orion_local_user_v1 / orion_current_user',
    mechanism: 'localStorage',
    category: 'Funkčné a vzdelávacie preferencie',
    purpose: 'Lokálny profil pozorovateľa (meno, prezývka, výbava) alebo lokálna synchronizácia profilu.',
    retention: 'Do vymazania používateľom alebo odvolania súhlasu.',
  },
  {
    key: 'orion_arnutovce_astro_logs_v2 / _plans_v2 / _catalog_v1 / orion_journal_v1 / orion_catalog_status_v1',
    mechanism: 'localStorage',
    category: 'Funkčné a vzdelávacie preferencie',
    purpose: 'Osobný pozorovací denník, plánovač pozorovacích nocí a zoznam pozorovaných objektov.',
    retention: 'Do vymazania používateľom alebo odvolania súhlasu.',
  },
  {
    key: 'orion_ai_chat_history_v1',
    mechanism: 'localStorage',
    category: 'Funkčné a vzdelávacie preferencie',
    purpose: 'Lokálne uchovanie histórie otázok a odpovedí v asistentovi Orion AI vo vašom prehliadači.',
    retention: 'Do vymazania histórie alebo odvolania súhlasu.',
  },
  {
    key: 'orion_magazin_dec2026_v2',
    mechanism: 'localStorage',
    category: 'Funkčné a vzdelávacie preferencie',
    purpose: 'Uložené záložky obľúbených článkov v Astronomickom magazíne.',
    retention: 'Do odstránenia záložky alebo odvolania súhlasu.',
  },
  {
    key: 'orion_sky_monitor_weather_v1 / orion_sky_history_v1',
    mechanism: 'localStorage',
    category: 'Funkčné a vzdelávacie preferencie',
    purpose: 'Lokálna vyrovnávacia pamäť meteorologických dát Open-Meteo pre rýchle zobrazenie podmienok v Arnutovciach.',
    retention: 'Priebežne prepisované novými dátami.',
  },
  {
    key: 'orion_arnutovce_challenges_v1 / orion_network_sandbox_v1 / orion_presync_backup_v1 / orion_network_rate_limits_v1',
    mechanism: 'localStorage',
    category: 'Funkčné a vzdelávacie preferencie',
    purpose: 'Stav splnených pozorovacích výziev a ochrana proti zahlteniu pri lokálnych komunitných akciách.',
    retention: 'Do resetu dát alebo odvolania súhlasu.',
  },
];

export interface ThirdPartyProcessor {
  name: string;
  purpose: string;
  dataProcessed: string;
  regionNote: string;
}

export const REAL_THIRD_PARTY_PROCESSORS: ThirdPartyProcessor[] = [
  {
    name: 'FormSubmit (formsubmit.co)',
    purpose: 'Technické preposlanie správ z kontaktného formulára a žiadostí o pozorovanie do e-mailovej schránky observatória.',
    dataProcessed: 'Meno, e-mailová adresa, vybraný program, preferovaný dátum, počet osôb, text správy (alternatívne môžete vždy použiť priamy odkaz mailto: bez FormSubmit).',
    regionNote: 'Externá služba tretej strany (spracúvanie na základe vášho odoslania formulára).',
  },
  {
    name: 'Google LLC – Gemini API (cez zabezpečený serverový proxy)',
    purpose: 'Generovanie odpovedí v module Orion AI a redakčných návrhov magazínu na základe vami zadaného textu alebo príloh.',
    dataProcessed: 'Text dopytu a dobrovoľne nahrané súbory; API kľúč sa nikdy nevystavuje v prehliadači. Do chatu nevkladajte osobné ani citlivé údaje.',
    regionNote: 'Prenos do infraštruktúry Google mimo EÚ/EHP sa môže uskutočniť podľa podmienok Google Cloud / Gemini API.',
  },
  {
    name: 'Google Fonts & Material Symbols',
    purpose: 'Načítanie typografie a ikonografického písma rozhrania.',
    dataProcessed: 'Technické sieťové požiadavky prehliadača (IP adresa, User-Agent).',
    regionNote: 'Služba spoločnosti Google LLC.',
  },
  {
    name: 'Open-Meteo (api.open-meteo.com)',
    purpose: 'Získavanie meteorologickej predpovede a oblačnosti pre geografickú polohu Arnutovce (48.99° N, 20.53° E).',
    dataProcessed: 'Neodosielajú sa žiadne osobné údaje návštevníkov; posielajú sa iba pevné súradnice observatória.',
    regionNote: 'Verejné meteorologické API v EÚ/EHP.',
  },
  {
    name: 'Supabase (PostgreSQL / Auth / Storage)',
    purpose: 'Databázové uloženie článkov Astronomického magazínu, auditných záznamov administrácie a voliteľných komunitných profilov.',
    dataProcessed: 'Obsah redakčných článkov a hashovaný identifikátor IP pri administrátorskom prihlásení; pri dobrovoľnej registrácii profilu e-mail a zvolený profil.',
    regionNote: 'Cloudová databázová infraštruktúra Supabase.',
  },
  {
    name: 'GitHub Pages & Render',
    purpose: 'Hosting statickej webovej stránky (GitHub Pages) a backendového API servera (Render).',
    dataProcessed: 'Štandardné technické prístupové protokoly webového servera (IP adresa, čas, požiadavka).',
    regionNote: 'Poskytovatelia cloudového hostingu (GitHub Inc., Render Services, Inc.).',
  },
];

export const OPERATOR_VERIFIED_FACTS = [
  { label: 'Názov projektu / pracoviska', value: 'Observatórium Orion – Arnutovce' },
  { label: 'Miesto pozorovania a kontaktná adresa', value: 'Arnutovce 7, 053 13 Arnutovce, Okres Spišská Nová Ves, Slovenská republika' },
  { label: 'E-mailová adresa', value: 'observatoriumorionarnutovce@gmail.com' },
  { label: 'Webová stránka', value: 'https://dgio45355.github.io/observatorium-orion/' },
  { label: 'API služba', value: 'https://observatorium-orion-api.onrender.com' },
  { label: 'Charakter podľa aktuálneho webu', value: 'Amatérsky astronomický projekt (projekt je ešte vo vývoji)' },
];

export const OPERATOR_FIELDS_TO_CONFIRM = [
  {
    field: 'Právna forma a identita prevádzkovateľa',
    note: '[ÚDAJ NA DOPLNENIE PREVÁDZKOVATEĽOM] – Uveďte presné obchodné meno (SZČO / s. r. o. / OZ) alebo meno a priezvisko fyzickej osoby zodpovednej za prevádzku webu a pozorovaní.',
  },
  {
    field: 'IČO, DIČ a zápis v registri (ak ide o podnikanie)',
    note: '[ÚDAJ NA DOPLNENIE PREVÁDZKOVATEĽOM] – Podľa § 4 zákona č. 22/2004 Z. z. o elektronickom obchode a zákona č. 108/2024 Z. z., ak ide o pravidelnú podnikateľskú činnosť, musia byť zverejnené IČO, prípadne IČ DPH a označenie registra.',
  },
  {
    field: 'Právny charakter príspevku 1 € / osoba a súkromných programov',
    note: '[ÚDAJ NA DOPLNENIE PREVÁDZKOVATEĽOM] – Potvrďte s právnikom/účtovníkom, či ide o nekomerčný príspevok na náklady fyzickej osoby alebo o regulovanú službu s povinnosťou evidencie tržieb.',
  },
  {
    field: 'Orgán dozoru (ak sa uplatňuje spotrebiteľská legislatíva)',
    note: '[ÚDAJ NA DOPLNENIE PREVÁDZKOVATEĽOM] – Pri komerčnom poskytovaní služieb je orgánom dozoru Inšpektorát SOI pre Košický kraj (Vrátna 3, 043 79 Košice 1); pre ochranu osobných údajov je dozorným orgánom Úrad na ochranu osobných údajov SR.',
  },
  {
    field: 'Konkrétna lehota archivácie prijatých rezervačných e-mailov',
    note: '[ÚDAJ NA DOPLNENIE PREVÁDZKOVATEĽOM] – V schránke observatoriumorionarnutovce@gmail.com odporúčame stanoviť konkrétnu lehotu (napr. 12 mesiacov od termínu návštevy alebo ukončenia komunikácie).',
  },
];

import { useState } from 'react';
import { MainPageId, ProgramId, SkySubSection } from '../types/navigation';
import { getActiveCalendarEvents } from '../utils/astronomicalEventsCalendar';

export const IMAGES = {
  brandLogo: `${((import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL || './')}brand/orion-logo-symbol.svg`,
  // Verified NASA / ESA / ESO / JWST authentic astronomical photographs
  heroOrionM42:
    'https://esahubble.org/media/archives/images/screen/heic0601a.jpg',
  orionHubble:
    'https://esahubble.org/media/archives/images/screen/heic0601a.jpg',
  andromedaHubble:
    'https://esahubble.org/media/archives/images/screen/heic1502a.jpg',
  whirlpoolHubble:
    'https://esahubble.org/media/archives/images/screen/heic0506a.jpg',
  crabNebulaHubble:
    'https://esahubble.org/media/archives/images/screen/heic0515a.jpg',
  jwstPillars:
    'https://esawebb.org/media/archives/images/screen/weic2216b.jpg',
  jwstDeepField:
    'https://esawebb.org/media/archives/images/screen/weic2209a.jpg',
  jwstCarina:
    'https://esawebb.org/media/archives/images/screen/weic2205a.jpg',
  jwstTarantula:
    'https://esawebb.org/media/archives/images/screen/weic2212a.jpg',
  jwstStephansQuintet:
    'https://esawebb.org/media/archives/images/screen/weic2208a.jpg',
  milkyWayEso:
    'https://cdn.eso.org/images/screen/eso0932a.jpg',
  milkyWayVista:
    'https://cdn.eso.org/images/screen/eso1242a.jpg',
  starrySkyEso:
    'https://cdn.eso.org/images/screen/eso1018a.jpg',
  telescopeLaSillaEso:
    'https://cdn.eso.org/images/screen/potw1415a.jpg',
  telescopeAlmaEso:
    'https://cdn.eso.org/images/screen/potw1924a.jpg',
  telescopeDuoEso:
    'https://cdn.eso.org/images/screen/potw2042a.jpg',
  sunSdoFlares:
    'https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e001435/GSFC_20171208_Archive_e001435~large.jpg',
  moonFullReal:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/FullMoon2010.jpg/1280px-FullMoon2010.jpg',
  moonWaxingGibbous:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/FullMoon2010.jpg/1280px-FullMoon2010.jpg',
  pleiadesWiki:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Pleiades_large.jpg/1280px-Pleiades_large.jpg',
  saturnWiki:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c7/Saturn_during_Equinox.jpg/1280px-Saturn_during_Equinox.jpg',
  jupiterHubble:
    'https://esahubble.org/media/archives/images/large/heic1410a.jpg',
  backyardDusk:
    'https://cdn.eso.org/images/screen/potw2042a.jpg',
  skyTonightHero:
    'https://esahubble.org/media/archives/images/screen/heic0601a.jpg',
  moonCrescent:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/FullMoon2010.jpg/1280px-FullMoon2010.jpg',
  jupiterMoons:
    'https://esahubble.org/media/archives/images/large/heic1410a.jpg',
  pleiadesSky:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Pleiades_large.jpg/1280px-Pleiades_large.jpg',
  saturnSky:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c7/Saturn_during_Equinox.jpg/1280px-Saturn_during_Equinox.jpg',
  moonTerminator:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/FullMoon2010.jpg/1280px-FullMoon2010.jpg',
  milkyWaySpis:
    'https://cdn.eso.org/images/screen/eso0932a.jpg',
  contactNightSky:
    'https://cdn.eso.org/images/screen/eso1018a.jpg',
  contactMapArnutovce:
    'https://cdn.eso.org/images/screen/eso0932a.jpg',
  aboutTelescope:
    'https://cdn.eso.org/images/screen/potw2042a.jpg',
  aboutMilkyWay:
    'https://cdn.eso.org/images/screen/eso1242a.jpg',
  programHero: '/src/assets/images/program_hero_1796327634248.jpg',
  programSolar: '/src/assets/images/program_solar_1796327633999.jpg',
  programNight: '/src/assets/images/program_night_1796327634701.jpg',
  programVip: '/src/assets/images/program_vip_1796327634621.jpg',
  bookingHero:
    'https://cdn.eso.org/images/screen/eso1018a.jpg',
  bookingYard:
    'https://cdn.eso.org/images/screen/potw1924a.jpg',
  techHero:
    'https://cdn.eso.org/images/screen/potw1415a.jpg',
  techStudio:
    'https://cdn.eso.org/images/screen/potw2042a.jpg',
  techEyepieces:
    'https://cdn.eso.org/images/screen/potw1924a.jpg',
  techSolarFilter:
    'https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e001435/GSFC_20171208_Archive_e001435~large.jpg',
  techLedFinder:
    'https://cdn.eso.org/images/screen/potw1924a.jpg',
  encSun:
    'https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e001435/GSFC_20171208_Archive_e001435~large.jpg',
  encPlanets:
    'https://esahubble.org/media/archives/images/large/heic1410a.jpg',
  encMoons:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/FullMoon2010.jpg/1280px-FullMoon2010.jpg',
  encDwarfPlanets:
    'https://images-assets.nasa.gov/image/PIA21906/PIA21906~medium.jpg',
  encComets:
    'https://images-assets.nasa.gov/image/NHQ202007120001/NHQ202007120001~medium.jpg',
  encMeteors:
    'https://cdn.eso.org/images/screen/eso1018a.jpg',
  encStars:
    'https://esahubble.org/media/archives/images/screen/heic0516a.jpg',
  encNebulae:
    'https://esawebb.org/media/archives/images/screen/weic2209a.jpg',
  encPhenomena:
    'https://cdn.eso.org/images/screen/eso0932a.jpg',
  encMissions:
    'https://esawebb.org/media/archives/images/screen/weic2216b.jpg',
  encGlossary:
    'https://esawebb.org/media/archives/images/screen/weic2205a.jpg',
  encHistory:
    'https://esahubble.org/media/archives/images/screen/heic1502a.jpg',
} as const;

export interface GalleryItem {
  id: string;
  category: 'hmloviny' | 'planety' | 'mesiac' | 'hviezdokopy';
  catLabel: string;
  title: string;
  subtitle: string;
  desc: string;
  distance: string;
  visibility: string;
  honest: string;
  note: string;
  image: string;
  colSpan: string;
  heightClass: string;
  horizontal?: boolean;
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'm42',
    category: 'hmloviny',
    catLabel: 'Hmloviny',
    title: 'M42 · Veľká hmlovina v Orióne',
    subtitle: 'Ilustračná snímka · Hlboký vesmír',
    desc: 'Najjasnejšia emisná hmlovina na zimnej oblohe a oblasť aktívnej tvorby nových hviezd. Cez náš ďalekohľad Bresser Spica 130/650 ju vidíme ako jemný striebristý obláčik obklopujúci štvoricu hviezd Trapéz.',
    distance: '1 344 svetelných rokov',
    visibility: 'Zima · Juh',
    honest: 'Ilustračná snímka',
    note: 'M42 · VEĽKÁ HMLOVINA V ORIÓNE / ILUSTRAČNÁ SNÍMKA, NIE Z ARNUTOVIEC',
    image: IMAGES.orionHubble,
    colSpan: 'lg:col-span-7',
    heightClass: 'h-80',
  },
  {
    id: 'mesiac',
    category: 'mesiac',
    catLabel: 'Mesiac',
    title: 'Mesiac · Krátery a mesačné moria',
    subtitle: 'Ilustračná snímka · Povrch Mesiaca',
    desc: 'Detailný pohľad na terminátor Mesiaca, kde šikmé slnečné lúče vrhajú dlhé tiene do kráterov Tycho a Copernicus. Jeden z najvďačnejších objektov pre prvé pozorovanie na našom dvore.',
    distance: '384 400 km',
    visibility: 'Celoročne',
    honest: 'Ilustračná snímka',
    note: 'MESIAC · KRÁTERY A MESAČNÉ MORIA / ILUSTRAČNÁ SNÍMKA',
    image: IMAGES.moonTerminator,
    colSpan: 'lg:col-span-5',
    heightClass: 'h-80',
  },
  {
    id: 'saturn',
    category: 'planety',
    catLabel: 'Planéty',
    title: 'Saturn · Prstence plynného obra',
    subtitle: 'Ilustračná snímka · Slnečná sústava',
    desc: 'Moment, keď návštevník prvýkrát uvidí Saturnove prstence na vlastné oči, patrí k najkrajším zážitkom v Arnutovciach. Aj v menšom teleskope je prstenec jasne oddelený od kotúčika planéty.',
    distance: '1,4 miliardy km',
    visibility: 'Leto – Jeseň',
    honest: 'Ilustračná snímka',
    note: 'SATURN · PRSTENCE PLYNNÉHO OBRA / ILUSTRAČNÁ SNÍMKA',
    image: IMAGES.saturnWiki,
    colSpan: 'lg:col-span-4',
    heightClass: 'h-72',
  },
  {
    id: 'plejady',
    category: 'hviezdokopy',
    catLabel: 'Hviezdokopy',
    title: 'Plejády (M45) · Sedem sestier',
    subtitle: 'Ilustračná snímka · Otvorená hviezdokopa',
    desc: 'Otvorená hviezdokopa v súhvezdí Býka, ktorú voľným okom vidíme ako malý zhluk siedmich hviezd. V ďalekohľade sa rozžiaria desiatky modrobielych mladých hviezd.',
    distance: '444 svetelných rokov',
    visibility: 'Jeseň – Zima',
    honest: 'Ilustračná snímka',
    note: 'M45 · PLEJÁDY (SEDEM SESTIER) / ILUSTRAČNÁ SNÍMKA',
    image: IMAGES.pleiadesWiki,
    colSpan: 'lg:col-span-4',
    heightClass: 'h-72',
  },
  {
    id: 'jupiter',
    category: 'planety',
    catLabel: 'Planéty',
    title: 'Jupiter · Oblačné pásy a mesiace',
    subtitle: 'Ilustračná snímka · Slnečná sústava',
    desc: 'Najväčšia planéta slnečnej sústavy. Spolu s Jupiterom pravidelne sledujeme aj štyri Galileove mesiace – Io, Európu, Ganymedes a Kallisto, ktoré každý večer menia svoju polohu.',
    distance: '778 miliónov km',
    visibility: 'Jeseň – Zima',
    honest: 'Ilustračná snímka',
    note: 'JUPITER · OBLAČNÉ PÁSY A MESIACE / ILUSTRAČNÁ SNÍMKA',
    image: IMAGES.jupiterHubble,
    colSpan: 'lg:col-span-4',
    heightClass: 'h-72',
  },
  {
    id: 'mliecna-draha',
    category: 'hmloviny',
    catLabel: 'Hmloviny',
    title: 'Mliečna dráha · Letná obloha nad Spišom',
    subtitle: 'Ilustračná snímka · Širokouhlý pohľad',
    desc: 'Počas jasných letných nocí mimo pouličného osvetlenia sa nad Arnutovcami klenie pás našej domovskej galaxie. Ideálny čas na pozorovanie bez ďalekohľadu aj s triédrom.',
    distance: '26 000 svetelných rokov (jadro)',
    visibility: 'Leto',
    honest: 'Ilustračná snímka',
    note: 'MLIEČNA DRÁHA · LETNÁ OBLOHA / ILUSTRAČNÁ SNÍMKA',
    image: IMAGES.milkyWaySpis,
    colSpan: 'lg:col-span-12',
    heightClass: 'h-72 lg:h-80',
    horizontal: true,
  },
];

export interface SkyObjectCard {
  id: string;
  category: 'planets' | 'deepsky';
  badge: string;
  badgeTone: 'primary' | 'tertiary' | 'secondary';
  title: string;
  timeWindow: string;
  desc: string;
  eyepiece: string;
  targetPath: SkySubSection;
  image: string;
}

export const SKY_TONIGHT_OBJECTS: SkyObjectCard[] = [
  {
    id: 'moon',
    category: 'planets',
    badge: 'Planéty a Mesiac',
    badgeTone: 'primary',
    title: 'Mesiac',
    timeWindow: '19:15 – 23:40',
    desc: 'Náš prirodzený satelit. Dnes večer vyniknú tieňové reliéfy kráterov pozdĺž terminátora a morské oblasti.',
    eyepiece: 'Okulár 10 mm (65×)',
    targetPath: 'mesiac',
    image: IMAGES.moonCrescent,
  },
  {
    id: 'jupiter',
    category: 'planets',
    badge: 'Planéta · -2.4 mag',
    badgeTone: 'primary',
    title: 'Jupiter',
    timeWindow: '20:00 – 01:30',
    desc: 'Plynný obor s výraznými oblačnými pásmi a sústavou štyroch veľkých Galileových mesiacov viditeľných v jednej línii.',
    eyepiece: 'Okulár 10 mm + 3× Barlow (195×)',
    targetPath: 'planety',
    image: IMAGES.jupiterMoons,
  },
  {
    id: 'm42',
    category: 'deepsky',
    badge: 'Hmlovina · M42',
    badgeTone: 'tertiary',
    title: 'Veľká hmlovina v Orióne',
    timeWindow: '20:30 – 00:45',
    desc: 'Oblasť tvorby hviezd v súhvezdí Orión. V 130 mm zrkadle krásne rozoznáte štyri hviezdy Trapézu a jemné závoje plynu.',
    eyepiece: 'Okulár 20 mm (32,5×)',
    targetPath: 'mapa-oblohy',
    image: IMAGES.skyTonightHero,
  },
  {
    id: 'm45',
    category: 'deepsky',
    badge: 'Hviezdokopa · M45',
    badgeTone: 'secondary',
    title: 'Plejády',
    timeWindow: '19:45 – 01:15',
    desc: 'Otvorená hviezdokopa v súhvezdí Býka. Najlepšie vynikne pri širokom zornom poli s najmenším zväčšením.',
    eyepiece: 'Okulár 20 mm (32,5×)',
    targetPath: 'mapa-oblohy',
    image: IMAGES.pleiadesSky,
  },
  {
    id: 'saturn',
    category: 'planets',
    badge: 'Planéta · +0.9 mag',
    badgeTone: 'primary',
    title: 'Saturn',
    timeWindow: '19:15 – 21:10',
    desc: 'Plynný obor s výraznými prstencami, ktoré možno pozorovať hneď po zotmení nízko nad juhozápadným obzorom.',
    eyepiece: 'Okulár 10 mm + 3× Barlow (195×)',
    targetPath: 'planety',
    image: IMAGES.saturnSky,
  },
];

export interface SkyHubSection {
  id: SkySubSection;
  title: string;
  subtitle: string;
  icon: string;
  tone: 'primary' | 'tertiary' | 'secondary';
  summary: string;
  highlights: { name: string; detail: string; eyepiece: string }[];
}

export const SKY_HUB_SECTIONS: SkyHubSection[] = [
  {
    id: 'mapa-oblohy',
    title: 'Interaktívna mapa oblohy',
    subtitle: 'Prehľad objektov a súradníc nad Arnutovcami',
    icon: 'travel_explore',
    tone: 'primary',
    summary:
      'Interaktívna projekcia oblohy s filtrami cieľov vhodných pre amatérsky reflektor Bresser Spica 130/650 EQ3 z nášho dvora v Arnutovciach.',
    highlights: [
      { name: 'Mesiac (Terminátor)', detail: 'Krátery Tycho, Copernicus a pohorie Apeniny', eyepiece: '10 mm (65×)' },
      { name: 'Jupiter a 4 mesiace', detail: 'Oblačné pásy a tanec Io, Europy, Ganymeda a Kallisto', eyepiece: '4 mm / 10 mm (65–162×)' },
      { name: 'M42 Hmlovina v Orióne', detail: 'Najjasnejšia difúzna hmlovina zimnej oblohy', eyepiece: '20 mm (32,5×)' },
    ],
  },
  {
    id: 'planety',
    title: 'Planéty',
    subtitle: 'Merkúr, Venuša, Mars, Jupiter, Saturn, Urán, Neptún',
    icon: 'public',
    tone: 'primary',
    summary:
      'Najjasnejšie planéty slnečnej sústavy, ktoré spoľahlivo odolávajú aj miernemu svetelnému znečisteniu a prinášajú okamžitý efekt úžasu.',
    highlights: [
      { name: 'Jupiter · oblačné pásy', detail: 'Štyri Galileove mesiace a rovníkové pásy priamo v 130 mm reflektore.', eyepiece: '10 mm + 2× Barlow (130×)' },
      { name: 'Saturn · prstence a Titan', detail: 'Prstence sú zreteľné už od malého zväčšenia nad južným obzorom.', eyepiece: '10 mm + 2× Barlow (130×)' },
      { name: 'Venuša a Mars', detail: 'Zreteľné fázy Venuše a polárne čiapočky Marsu počas opozícií.', eyepiece: '10 mm (65×)' },
    ],
  },
  {
    id: 'mesiac',
    title: 'Mesiac',
    subtitle: 'Aktuálna fáza, krátery a lunárny kalendár',
    icon: 'dark_mode',
    tone: 'secondary',
    summary:
      'Aktuálna fáza, osvetlenie kotúča, vek Mesiaca, presný čas východu a západu pre Arnutovce a kalendár štyroch hlavných lunárnych fáz.',
    highlights: [
      { name: 'Prvá a posledná štvrť', detail: 'Najplastickejšie tiene kráterov pozdĺž mesačného terminátora.', eyepiece: '10 mm (65×)' },
      { name: 'Mesačné moria a pohoria', detail: 'More Pokoja, more Jasu a pohorie Apeniny.', eyepiece: '20 mm (32,5×)' },
      { name: 'Plánovanie tmy bez Mesiaca', detail: 'Okolo Novu sú najlepšie podmienky na slabé hmloviny a galaxie.', eyepiece: 'Voľným okom' },
    ],
  },
  {
    id: 'slnko',
    title: 'Slnko',
    subtitle: 'Slnečné škvrny, súmraky a bezpečný filter',
    icon: 'wb_sunny',
    tone: 'tertiary',
    summary:
      'Naša najbližšia hviezda sa pozoruje výhradne cez certifikovanú slnečnú fóliu Baader AstroSolar umiestnenú na prednom otvore tubusu.',
    highlights: [
      { name: 'Aktívne slnečné škvrny', detail: 'Chladnejšie oblasti v fotosfére s temnou umbrou a penumbrou.', eyepiece: '20 mm + Solar filter' },
      { name: 'Občiansky a astronomický súmrak', detail: 'Presné časy prechodu do hlbokej tmy pre Arnutovce.', eyepiece: 'Prepočet pre 48.99° N' },
      { name: 'Bezpečnosť na prvom mieste', detail: 'Hľadáčik vždy zakrytý krytkou; nikdy nepozeráme bez filtra.', eyepiece: 'Sobota 13:00 – 15:00' },
    ],
  },
  {
    id: 'suhvezdia',
    title: 'Súhvezdia',
    subtitle: 'Orión, Býk a orientácia na oblohe',
    icon: 'star',
    tone: 'secondary',
    summary:
      'Orientácia na nočnej oblohe je základom každého večera. Prehľad súhvezdí aktuálne viditeľných nad Arnutovcami s prepojením na atlas 88 súhvezdí.',
    highlights: [
      { name: 'Súhvezdie Orión', detail: 'Betelgeuze (červený nadobor), Rigel (modrobiely obor) a trojhviezdny pás.', eyepiece: 'Voľným okom / 20 mm' },
      { name: 'Albireo (β Cygni)', detail: 'Ikonická farebná dvojhviezda — zlatistá a zafírovo modrá zložka.', eyepiece: '10 mm (65×)' },
      { name: 'Mizar a Alcor', detail: 'Dvojitý systém v oji Veľkého voza viditeľný aj v malom zväčšení.', eyepiece: '20 mm (32,5×)' },
    ],
  },
  {
    id: 'meteoricke-roje',
    title: 'Meteorické roje',
    subtitle: 'Perzeidy, Geminidy, Kvadrantidy a ZHR',
    icon: 'auto_awesome',
    tone: 'tertiary',
    summary:
      'Ročný prehľad najbohatších meteorických rojov viditeľných z nášho územia vrátane maximálnej frekvencie ZHR, rýchlosti meteorov a vplyvu Mesiaca.',
    highlights: [
      { name: 'Perzeidy (August)', detail: 'Najpopulárnejší letný roj z kométy 109P/Swift-Tuttle.', eyepiece: 'Voľným okom' },
      { name: 'Geminidy (December)', detail: 'Najbohatší zimný roj s jasnými pomalými meteormi.', eyepiece: 'Voľným okom' },
      { name: 'Kvadrantidy a Lyridy', detail: 'Ostré maximá na prelome zimy a jari.', eyepiece: 'Voľným okom' },
    ],
  },
  {
    id: 'astronomicke-ukazy',
    title: 'Astronomické úkazy',
    subtitle: 'Konjunkcie, opozície a zatmenia',
    icon: 'flare',
    tone: 'primary',
    summary:
      'Blízke stretnutia Mesiaca s planétami, opozície planét a zatmenia, ktoré stoja za pozornosť aj bez ďalekohľadu.',
    highlights: [
      { name: 'Aktuálne výstrahy a tipy noci', detail: 'Automatické vyhodnotenie výnimočných nocí pre Spiš.', eyepiece: 'Live prepočet' },
      { name: 'Konjunkcie a opozície', detail: 'Overené dáta z katalógu udalostí observatória.', eyepiece: 'Voľným okom / 20 mm' },
      { name: 'Prepojenie s magazínom', detail: 'Detailné sprievodné články ku kľúčovým úkazom.', eyepiece: 'Archív magazínu' },
    ],
  },
];

export interface ChapterDetail {
  id: number;
  number: string;
  category: 'slnecna-sustava' | 'hlboky-vesmir' | 'javy-a-veda' | 'historia-a-pojmy';
  categoryLabel: string;
  countLabel: string;
  title: string;
  desc: string;
  keywords: string;
  image: string;
  longIntro: string;
  keyObjects: { name: string; distance: string; note: string }[];
  telescopeTip: string;
}

export const ENCYCLOPEDIA_CHAPTERS: ChapterDetail[] = [
  {
    id: 1,
    number: '01',
    category: 'slnecna-sustava',
    categoryLabel: 'Slnečná sústava',
    countLabel: '8 objektov',
    title: 'Slnko',
    desc: 'Naša najbližšia hviezda, jej fotosféra, slnečné škvrny, protuberancie a bezpečné pozorovanie cez H-alfa filtre.',
    keywords: 'slnko hviezda koróna slnečné škvrny erupcie fúzia',
    image: IMAGES.encSun,
    longIntro:
      'Slnko tvorí 99,86 % hmotnosti celej slnečnej sústavy. V Arnutovciach ho pozorujeme výhradne v sobotu popoludní cez certifikovanú fóliu Baader AstroSolar.',
    keyObjects: [
      { name: 'Fotosféra', distance: '149,6 mil. km', note: 'Viditeľný povrch s teplotou približne 5 500 °C.' },
      { name: 'Slnečné škvrny', distance: '1 AU', note: 'Chladnejšie oblasti intenzívneho magnetického poľa.' },
      { name: 'Granulácia', distance: '1 AU', note: 'Konvekčné bunky plazmy pripomínajúce zrnká ryže.' },
    ],
    telescopeTip: 'Vždy používajte certifikovaný slnečný filter na prednom otvore tubusu a zakryte hľadáčik.',
  },
  {
    id: 2,
    number: '02',
    category: 'slnecna-sustava',
    categoryLabel: 'Slnečná sústava',
    countLabel: '8 objektov',
    title: 'Planéty',
    desc: 'Od skalnatého Merkúra po plynné obry Jupiter a Saturn. Kedy sú v opozícii a čo na nich uvidíte v okulári.',
    keywords: 'planéty merkúr venuša zem mars jupiter saturn urán neptún',
    image: IMAGES.encPlanets,
    longIntro:
      'Planéty putujú po ekliptike na pozadí zvieratníkových súhvezdí. V našom 130 mm reflektore patria medzi najpútavejšie ciele večerných pozorovaní.',
    keyObjects: [
      { name: 'Jupiter', distance: '778 mil. km', note: 'Viditeľné dva hlavné rovníkové pásy a štyri Galileove mesiace.' },
      { name: 'Saturn', distance: '1,4 mld. km', note: 'Jasný prstenec oddelený od kotúčika a najväčší mesiac Titan.' },
      { name: 'Venuša', distance: '108 mil. km', note: 'Výrazné fázy podobné Mesiacu počas večerného alebo ranného zobrazenia.' },
    ],
    telescopeTip: 'Pre planéty použite 10 mm alebo 4 mm okulár po tom, čo sa zrkadlo ďalekohľadu prispôsobí vonkajšej teplote.',
  },
  {
    id: 3,
    number: '03',
    category: 'slnecna-sustava',
    categoryLabel: 'Slnečná sústava',
    countLabel: '19 objektov',
    title: 'Mesiace',
    desc: 'Náš Mesiac v detailoch kráterov a morí, ale aj ľadové svety Europy, Titanu či sopečné Io okolo Jupitera.',
    keywords: 'mesiace mesiac kráter europa titan io ganymedes enceladus',
    image: IMAGES.encMoons,
    longIntro:
      'Okrem nášho Mesiaca dokážeme na dvore v Arnutovciach pravidelne sledovať aj najväčšie mesiace Jupitera a Saturnov Titan.',
    keyObjects: [
      { name: 'Mesiac (Zem)', distance: '384 400 km', note: 'Najlepšie pozorovaný v prvej a poslednej štvrti pozdĺž terminátora.' },
      { name: 'Galileove mesiace', distance: '628 mil. km', note: 'Io, Európa, Ganymedes a Kallisto menia polohu z hodiny na hodinu.' },
      { name: 'Titan', distance: '1,2 mld. km', note: 'Jediný mesiac s hustou atmosférou, viditeľný ako oranžová bodka pri Saturne.' },
    ],
    telescopeTip: 'Pri splne je Mesiac veľmi jasný — najostrejšie tiene uvidíte medzi 4. a 10. dňom lunárneho cyklu.',
  },
  {
    id: 4,
    number: '04',
    category: 'slnecna-sustava',
    categoryLabel: 'Slnečná sústava',
    countLabel: '6 objektov',
    title: 'Trpasličie planéty',
    desc: 'Pluto, Ceres, Eris a ďalšie tiché svety na okraji slnečnej sústavy, ktoré prepísali definíciu planét.',
    keywords: 'trpasličie planéty pluto ceres eris makemake haumea kuiperov pás',
    image: IMAGES.encDwarfPlanets,
    longIntro:
      'Medzinárodná astronomická únia uznáva päť hlavných trpasličích planét. Najjasnejšou a v našom teleskope dosiahnuteľnou je Ceres v páse asteroidov.',
    keyObjects: [
      { name: '1 Ceres', distance: '414 mil. km', note: 'Najväčšie teleso hlavného pásu asteroidov, dosiahnuteľné ako slabá hviezdička.' },
      { name: 'Pluto', distance: '5,9 mld. km', note: 'Ľadový svet Kuiperovho pásu so srdcovitou nížinou Tombaugh Regio.' },
      { name: 'Eris', distance: '10,1 mld. km', note: 'Hmotnostne takmer dvojča Pluta v hlbokom vonkajšom páse.' },
    ],
    telescopeTip: 'Ceres možno sledovať podľa hviezdnej mapy porovnaním jej posunu počas dvoch po sebe idúcich nocí.',
  },
  {
    id: 5,
    number: '05',
    category: 'slnecna-sustava',
    categoryLabel: 'Slnečná sústava',
    countLabel: '14 objektov',
    title: 'Asteroidy a kométy',
    desc: 'Kamenné pozostatky zrodu sústavy a ľadoví pútnici s jasnými chvostmi, ktorí občas zavítajú na našu oblohu.',
    keywords: 'asteroidy kométy halley neowise vesta chvost ľad',
    image: IMAGES.encComets,
    longIntro:
      'Malé telesá slnečnej sústavy uchovávajú materiál starý 4,6 miliardy rokov. Kométy pri priblížení k Slnku vytvárajú prachový aj iónový chvost.',
    keyObjects: [
      { name: '4 Vesta', distance: '353 mil. km', note: 'Najjasnejší asteroid oblohy, občas na hranici viditeľnosti voľným okom.' },
      { name: 'Halleyho kométa', distance: 'Periodická (76 r.)', note: 'Najznámejšia periodická kométa, najbližší návrat v roku 2061.' },
      { name: 'Kométy z Oortovho oblaku', distance: 'Nepravidelné', note: 'Nečakané návštevníčky, ktoré vyžadujú široké zorné pole.' },
    ],
    telescopeTip: 'Pre kométy vždy začnite 20 mm okulárom (32,5×), aby ste zachytili celú komu aj náznak chvosta.',
  },
  {
    id: 6,
    number: '06',
    category: 'javy-a-veda',
    categoryLabel: 'Javy & Veda',
    countLabel: '11 objektov',
    title: 'Meteoroidy a meteority',
    desc: 'Padajúce hviezdy, meteorické roje Perzeidy či Geminidy a vzácne kamene, ktoré dopadli až na zemský povrch.',
    keywords: 'meteoroidy meteority meteory perzeidy geminidy bolid padajúca hviezda',
    image: IMAGES.encMeteors,
    longIntro:
      'Keď drobná prachová častica vletí do atmosféry rýchlosťou desiatok kilometrov za sekundu, zohreje vzduch a vytvorí svetelnú stopu — meteor.',
    keyObjects: [
      { name: 'Perzeidy (August)', distance: 'Materská kométa 109P/Swift-Tuttle', note: 'Až 60–100 meteorov za hodinu za jasných augustových nocí.' },
      { name: 'Geminidy (December)', distance: 'Asteroid 3200 Phaethon', note: 'Najspoľahlivejší zimný roj s jasnými, pomalšími meteormi.' },
      { name: 'Bolidy', distance: 'Zemská atmosféra', note: 'Mimoriadne jasné meteory jasnejšie ako planéta Venuša.' },
    ],
    telescopeTip: 'Meteorické roje sa najlepšie pozorujú bez ďalekohľadu — len teplá deka, termoska a čo najširší výhľad na oblohu.',
  },
  {
    id: 7,
    number: '07',
    category: 'hlboky-vesmir',
    categoryLabel: 'Hlboký vesmír',
    countLabel: '26 objektov',
    title: 'Hviezdy',
    desc: 'Životný cyklus hviezd od modrých obrov po biele trpaslíky, farebné dvojhviezdy a najjasnejšie stálice oblohy.',
    keywords: 'hviezdy sírius betelgeuze polárka dvojhviezdy červený obor biely trpaslík',
    image: IMAGES.encStars,
    longIntro:
      'Farba hviezdy prezrádza jej povrchovú teplotu: modrobiele hviezdy ako Rigel majú vyše 11 000 K, oranžovo-červený Betelgeuze len okolo 3 500 K.',
    keyObjects: [
      { name: 'Sírius (α Canis Majoris)', distance: '8,6 sv. roka', note: 'Najjasnejšia hviezda nočnej oblohy s výraznou iskrou nízko nad juhom.' },
      { name: 'Albireo (β Cygni)', distance: '430 sv. rokov', note: 'Jedna z najkrajších farebných dvojhviezd pre amatérsky teleskop.' },
      { name: 'Polárka (α Ursae Minoris)', distance: '433 sv. rokov', note: 'Smerový bod pre ustavenie našej paralaktickej montáže EQ3.' },
    ],
    telescopeTip: 'Všimnite si jemné farebné kontrasty dvojhviezd ako Albireo alebo γ Andromedae pri zväčšení 65×.',
  },
  {
    id: 8,
    number: '08',
    category: 'hlboky-vesmir',
    categoryLabel: 'Hlboký vesmír',
    countLabel: '32 objektov',
    title: 'Galaxie a hmloviny',
    desc: 'Hmlovina v Orióne, galaxia v Andromede a vzdialené ostrovy hviezd, ktoré zachytávame dlhou expozíciou.',
    keywords: 'galaxie hmloviny orion m42 andromeda m31 mliečna dráha messier',
    image: IMAGES.encNebulae,
    longIntro:
      'Objekty Messierovho katalógu sú najlepšími cieľmi pre nočné pozorovanie mimo mesta. Naše oči ich vidia v odtieňoch striebristej sivej, no s jemnou štruktúrou.',
    keyObjects: [
      { name: 'M42 · Veľká hmlovina v Orióne', distance: '1 344 sv. rokov', note: 'Hviezdna pôrodnica viditeľná aj v malom triédri.' },
      { name: 'M31 · Galaxia v Andromede', distance: '2,54 mil. sv. rokov', note: 'Náš najbližší veľký špirálový sused viditeľný na jesennej oblohe.' },
      { name: 'M57 · Prstencová hmlovina', distance: '2 570 sv. rokov', note: 'Planetárna hmlovina v súhvezdí Lýra.' },
    ],
    telescopeTip: 'Použite techniku bočného videnia (pozerajte mierne vedľa objektu), tyčinky v oku zachytia slabé hmloviny oveľa citlivejšie.',
  },
  {
    id: 9,
    number: '09',
    category: 'javy-a-veda',
    categoryLabel: 'Javy & Veda',
    countLabel: '15 objektov',
    title: 'Astronomické javy',
    desc: 'Zatmenia Slnka a Mesiaca, vzácne konjunkcie planét, prechody cez slnečný disk aj polárne žiary.',
    keywords: 'astronomické javy zatmenie mesiaca zatmenie slnka konjunkcia polárna žiara',
    image: IMAGES.encPhenomena,
    longIntro:
      'Nebeská mechanika prináša pravidelné aj vzácne úkazy. Od mesačných zatmení, keď Mesiac nadobudne medeno-červený odtieň, až po vzácne silné polárne žiary nad Spišom.',
    keyObjects: [
      { name: 'Úplné zatmenie Mesiaca', distance: 'Zemský tieň', note: 'Zem vrhá tieň na Mesiac, atmosféra láme červené svetlo.' },
      { name: 'Konjunkcie planét', distance: 'Zdanlivé priblíženie', note: 'Dve planéty alebo Mesiac a planéta v jednom zornom poli okulára.' },
      { name: 'Polárna žiara (Aurora)', distance: '100–300 km výška', note: 'Pri silných geomagnetických búrkach viditeľná nízko nad severným obzorom.' },
    ],
    telescopeTip: 'Zatmenie Mesiaca sa najkrajšie sleduje v najmenšom zväčšení (20 mm), aby sa celý kotúč zmestil do zorného poľa.',
  },
  {
    id: 10,
    number: '10',
    category: 'javy-a-veda',
    categoryLabel: 'Javy & Veda',
    countLabel: '12 objektov',
    title: 'Vesmírne misie',
    desc: 'Sondy Voyager, ďalekohľady Hubble a James Webb či návrat na Mesiac – príbehy strojov, ktoré rozširujú náš obzor.',
    keywords: 'vesmírne misie webb hubble voyager apollo artemis sonda',
    image: IMAGES.encMissions,
    longIntro:
      'To, čo vidíme na dvore ako drobný bod svetla, skúmajú zblízka robotické sondy a vesmírne teleskopy na obežnej dráhe či v bode L2.',
    keyObjects: [
      { name: 'James Webb (JWST)', distance: '1,5 mil. km (L2)', note: 'Infračervený pohľad do prvých galaxií a atmosfér exoplanét.' },
      { name: 'Voyager 1 a 2', distance: '> 20 mld. km', note: 'Jediné ľudské sondy v medzihviezdnom priestore od roku 1977.' },
      { name: 'Program Artemis', distance: '384 400 km', note: 'Súčasný návrat ľudstva k Mesiacu a jeho južnému pólu.' },
    ],
    telescopeTip: 'Počas večerných pozorovaní často sledujeme aj prelet Medzinárodnej vesmírnej stanice (ISS) nad Tatrami a Spišom.',
  },
  {
    id: 11,
    number: '11',
    category: 'historia-a-pojmy',
    categoryLabel: 'História & Pojmy',
    countLabel: '24 pojmov',
    title: 'Astronomický slovník',
    desc: 'Čo znamená magnitúda, svetelný rok, ekliptika či Bortleova stupnica? Vysvetlené ľudsky a bez zložitej matematiky.',
    keywords: 'astronomický slovník pojmy magnitúda svetelný rok parsec ekliptika zenit',
    image: IMAGES.encGlossary,
    longIntro:
      'Základné pojmy amatérskej astronómie, s ktorými sa stretnete pri plánovaní pozorovania alebo čítaní máp oblohy.',
    keyObjects: [
      { name: 'Magnitúda (mag)', distance: 'Stupnica jasnosti', note: 'Čím menšie (alebo zápornejšie) číslo, tým je objekt na oblohe jasnejší.' },
      { name: 'Bortleova stupnica', distance: '1 – 9', note: 'Hodnotí tmavosť oblohy. Arnutovce patria do triedy 4 (vidiecka obloha).' },
      { name: 'Seeing', distance: 'Stabilita vzduchu', note: 'Miera chvenia atmosféry — kľúčová pre ostrý pohľad na planéty.' },
    ],
    telescopeTip: 'Pri slabom seeingu sa obraz planét vlní ako nad rozhorúčeným asfaltom; vtedy radšej zvoľte nižšie zväčšenie (10 mm).',
  },
  {
    id: 12,
    number: '12',
    category: 'historia-a-pojmy',
    categoryLabel: 'História & Pojmy',
    countLabel: '9 míľnikov',
    title: 'Astronomické objavy a dejiny',
    desc: 'Od prvého Galileovho ďalekohľadu až po objavy exoplanét. Ako sa menil náš pohľad na miesto človeka vo vesmíre.',
    keywords: 'dejiny objavy galileo kopernik kepler hubble história',
    image: IMAGES.encHistory,
    longIntro:
      'V roku 1609 namieril Galileo Galilei na oblohu jednoduchý ďalekohľad s 30 mm šošovkou. Náš 130 mm reflektor má viac než 18-násobne väčšiu zbernú plochu.',
    keyObjects: [
      { name: '1610 · Galileove objavy', distance: 'Padova, Taliansko', note: 'Krátery na Mesiaci, štyri mesiace Jupitera a fázy Venuše.' },
      { name: '1668 · Newtonov reflektor', distance: 'Cambridge, Anglicko', note: 'Princíp zrkadlového ďalekohľadu, ktorý dodnes používame v Arnutovciach.' },
      { name: '1995 · Prvá exoplanéta', distance: '51 Pegasi b', note: 'Začiatok éry objavovania svetov okolo iných hviezd.' },
    ],
    telescopeTip: 'Keď sa pozriete na Jupiterove mesiace naším ďalekohľadom, pozeráte sa na rovnaký zázrak, ktorý v roku 1610 zmenil dejiny vedy.',
  },
];

export const CALENDAR_EVENTS = getActiveCalendarEvents();

export const OBSERVATION_SPOTS = [
  {
    name: 'Lúka pred domom (Arnutovce)',
    bortle: 'Bortle 4 · 515 m n. m.',
    horizon: 'Dobrý výhľad na juh smerom k lesom Slovenského raja',
    desc: 'Naše domovské stanovište na lúke pred domom s prívodom elektriny, teplým mätovým čajom a zázemím (nerovný terén – individuálnu prístupnosť dohadujeme vopred).',
  },
  {
    name: 'Vyšný kraj Arnutoviec',
    bortle: 'Bortle 4 · 535 m n. m.',
    horizon: 'Otvorený výhľad nad celým obzorom',
    desc: 'Pokojný vyšný kraj obce Arnutovce vhodný na letné meteorické roje Perzeidy a širokouhlé zábery.',
  },
  {
    name: 'Dolný kraj Arnutoviec',
    bortle: 'Bortle 4 · 522 m n. m.',
    horizon: 'Tmavý južný obzor mimo lámp',
    desc: 'Krátka pešia prechádzka na dolný kraj Arnutoviec pre nerušené pozorovanie hmlovín a Mliečnej dráhy.',
  },
];

export const NAV_ITEMS: { id: MainPageId; label: string }[] = [
  { id: 'domov', label: 'Domov' },
  { id: 'aktualne-na-oblohe', label: 'Obloha dnes' },
  { id: 'encyklopedia', label: 'Encyklopédia' },
  { id: 'magazin', label: 'Magazín' },
  { id: 'o-nas', label: 'O nás' },
  { id: 'kontakt', label: 'Kontakt' },
];

export const PROGRAMS_LIST: {
  id: ProgramId;
  code: string;
  schedule: string;
  badge: string;
  title: string;
  shortDesc: string;
  longDesc: string;
  durationOrCapacity: string;
  maxVisitors: number;
  defaultSlot: string;
  bookingNote: string;
  image: string;
  specs: { label: string; value: string; accent?: boolean }[];
  ctaLabel: string;
  footnote: string;
}[] = [
  {
    id: 'Naša najbližšia hviezda',
    code: '01 / SOBOTA · 13:00 – 15:00',
    schedule: 'SOBOTA · 13:00 – 15:00',
    badge: 'Denný program',
    title: 'Naša najbližšia hviezda',
    shortDesc: 'Bezpečné pozorovanie Slnka cez určený slnečný filter. Denný program pre zvedavých.',
    longDesc:
      'Bezpečné pozorovanie Slnka cez určený slnečný filter (iba v sobotu). Denný program pre zvedavých, ktorí chcú vidieť slnečné škvrny a granuláciu na vlastné oči.',
    durationOrCapacity: 'Max 6 osôb',
    maxVisitors: 6,
    defaultSlot: '13:00 – 15:00',
    bookingNote: 'Sobota · Denné pozorovanie',
    image: IMAGES.programSolar,
    specs: [
      { label: 'Trvanie', value: '60 – 90 min' },
      { label: 'Bezpečnosť', value: 'Certifikovaný filter', accent: true },
      { label: 'Vhodné pre', value: 'Rodiny a deti' },
    ],
    ctaLabel: 'Rezervovať denný termín',
    footnote: 'Iba sobota · Za jasna',
  },
  {
    id: 'Keď sa zotmie',
    code: '02 / PIATOK – SOBOTA',
    schedule: 'PIATOK – SOBOTA',
    badge: 'Večerné pozorovanie',
    title: 'Keď sa zotmie',
    shortDesc: 'Mesiac, planéty aj vzdialené objekty podľa aktuálnej oblohy. Najviac šesť návštevníkov.',
    longDesc:
      'Mesiac, planéty aj vzdialené objekty podľa aktuálnej oblohy (iba v piatok a v sobotu). Najviac šesť návštevníkov, aby mal každý dosť času pri okulári a priestor na otázky.',
    durationOrCapacity: 'Max 6 osôb',
    maxVisitors: 6,
    defaultSlot: '20:30 – 22:30',
    bookingNote: 'Piatok – Sobota · Večerné pozorovanie',
    image: IMAGES.programNight,
    specs: [
      { label: 'Kapacita', value: 'Max. 6 osôb', accent: true },
      { label: 'Ciele', value: 'Mesiac, planéty, DSO' },
      { label: 'Začiatok', value: 'Po zotmení' },
    ],
    ctaLabel: 'Rezervovať večerný termín',
    footnote: 'Iba piatok a sobota · Bortle 4',
  },
  {
    id: 'Súkromný vesmír',
    code: '03 / PIATOK – SOBOTA · LEN VY DVAJA',
    schedule: 'PIATOK – SOBOTA · LEN VY DVAJA',
    badge: 'VIP · Individuálne',
    title: 'Súkromný vesmír',
    shortDesc: 'Komorné VIP pozorovanie pre dvoch v piatok alebo v sobotu podľa dohody.',
    longDesc:
      'Komorné VIP pozorovanie pre dvoch v piatok alebo v sobotu s individuálne dohodnutým časom. Celý ďalekohľad, výber objektov aj tempo večera patria iba vám.',
    durationOrCapacity: 'Presne 2 osoby',
    maxVisitors: 2,
    defaultSlot: 'Individuálne (po zotmení)',
    bookingNote: 'Piatok – Sobota · VIP termín',
    image: IMAGES.programVip,
    specs: [
      { label: 'Kapacita', value: 'Presne 2 osoby', accent: true },
      { label: 'Termín', value: 'Iba piatok a sobota' },
      { label: 'Atmosféra', value: 'Úplné súkromie' },
    ],
    ctaLabel: 'Dohodnúť súkromný termín',
    footnote: 'Iba piatok a sobota · Pre dvoch',
  },
];

export interface WeatherNumericSnapshot {
  tempC: number;
  dewPointC: number;
  cloudsPct: number;
  precipProbPct: number;
  precipMm: number;
  humidityPct: number;
  windMs: number;
  windDirDeg: number;
  pressureHpa: number;
  visibilityKm: number;
}

export interface HourlyWeatherPoint {
  timeIso: string;
  hourLabel: string;
  dayLabel: string;
  tempC: number;
  dewPointC: number;
  cloudsPct: number;
  precipProbPct: number;
  precipMm: number;
  humidityPct: number;
  windMs: number;
  windDirDeg: number;
  windDirCompass: string;
  pressureHpa: number;
  visibilityKm: number;
}

export interface DailyWeatherPoint {
  dateYmd: string;
  dayNameSk: string;
  tempMaxC: number;
  tempMinC: number;
  precipSumMm: number;
  precipProbMaxPct: number;
  windMsMax: number;
  windDirDegDominant: number;
  windDirCompass: string;
  nightScore: number;
  nightRatingSk: string;
  moonPhaseNameSk: string;
  moonIllumPct: number;
}

export interface SeeingModelInfo {
  pickeringScale: number; // 1 to 10
  fwhmArcsec: number; // e.g. 1.5
  ratingSk: string;
  descriptionSk: string;
  sourceDisclaimer: string;
}

export interface TransparencyModelInfo {
  ratingSk: string;
  visibilityKm: number;
  descriptionSk: string;
  sourceDisclaimer: string;
}

export interface WeatherState {
  temperature: string;
  dewPoint: string;
  clouds: string;
  precipitationProb: string;
  precipitationMm: string;
  humidity: string;
  wind: string;
  windDirection: string;
  windDirectionDeg: number | null;
  pressure: string;
  visibility: string;
  statusLabel: string;
  isGood: boolean;
  sourceNote: string;
  loading: boolean;
  isFallback: boolean;
  isStale: boolean;
  lastUpdated: string | null;
  lastUpdatedIso: string | null;
  error?: string;
  raw?: WeatherNumericSnapshot;
  hourly: HourlyWeatherPoint[];
  daily: DailyWeatherPoint[];
  seeing?: SeeingModelInfo;
  transparency?: TransparencyModelInfo;
}

export const DEFAULT_WEATHER: WeatherState = {
  temperature: '—',
  dewPoint: '—',
  clouds: '—',
  precipitationProb: '—',
  precipitationMm: '—',
  humidity: '—',
  wind: '—',
  windDirection: '—',
  windDirectionDeg: null,
  pressure: '—',
  visibility: '—',
  statusLabel: 'Meranie nedostupné',
  isGood: false,
  sourceNote:
    'Meteorologická predpoveď Open-Meteo pre Arnutovce (48,99° N, 20,53° E · Europe/Bratislava) zatiaľ nie je dostupná.',
  loading: false,
  isFallback: true,
  isStale: false,
  lastUpdated: null,
  lastUpdatedIso: null,
  hourly: [],
  daily: [],
};

export function useScrollTopOnMount() {
  const [mounted] = useState(true);
  return mounted;
}

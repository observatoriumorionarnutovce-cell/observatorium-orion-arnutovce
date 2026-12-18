import { IMAGES } from './observatoryData';
import {
  MagazineArticle,
  MagazineCategory,
  MagazineEvent,
} from '../types/magazine';

export const MAGAZINE_CATEGORIES: MagazineCategory[] = [
  {
    id: 'astronomicke-novinky',
    slug: 'astronomicke-novinky-a-objavy',
    number: '01',
    title: 'Astronomické novinky a objavy',
    description:
      'Aktuálne objavy observatórií ESO, NASA a ESA, nové snímky vzdialených objektov a potvrdené pozorovania modernej astrofyziky.',
    heroImage: IMAGES.jwstPillars,
    photoCredit: 'NASA, ESA, CSA, STScI · JWST NIRCam',
    mood: 'cosmic-discovery',
    accentHex: '#E6AC49',
    bgTintClass: 'from-[#071026] via-[#0d193d] to-[#050814]',
    editorialTone: 'Aktuálne spravodajstvo s dôrazom na overenie faktov a metodiku pozorovania',
  },
  {
    id: 'slnecna-sustava',
    slug: 'slnecna-sustava-a-planety',
    number: '02',
    title: 'Slnečná sústava a planéty',
    description:
      'Dynamika Slnka, planéty našej sústavy, ich mesiace, kométy a úkazy zachytené sondami aj pozemskými teleskopmi.',
    heroImage: IMAGES.sunSdoFlares,
    photoCredit: 'NASA / Solar Dynamics Observatory (SDO)',
    mood: 'solar-system',
    accentHex: '#E6AC49',
    bgTintClass: 'from-[#1b1108] via-[#12162d] to-[#050814]',
    editorialTone: 'Planetárna geológia, slnečná aktivita a bezpečné pozorovanie',
  },
  {
    id: 'hviezdy-hmloviny-galaxie',
    slug: 'hviezdy-hmloviny-a-galaxie',
    number: '03',
    title: 'Hviezdy, hmloviny a galaxie',
    description:
      'Hviezdne pôrodnice, planetárne hmloviny, otvorené hviezdokopy a vývoj špirálových či eliptických galaxií.',
    heroImage: IMAGES.orionHubble,
    photoCredit: 'NASA, ESA · Hubble Heritage Team',
    mood: 'deep-nebula',
    accentHex: '#49E6DA',
    bgTintClass: 'from-[#09122e] via-[#181236] to-[#050814]',
    editorialTone: 'Hlboký vesmír očami vesmírnych aj amatérskych ďalekohľadov',
  },
  {
    id: 'cierne-diery',
    slug: 'cierne-diery-a-extremne-objekty',
    number: '04',
    title: 'Čierne diery a extrémne objekty',
    description:
      'Horizont udalostí, neutrónové hviezdy, kvazary, gravitačné vlny a fyzika najextrémnejších oblastí časopriestoru.',
    heroImage: 'https://cdn.eso.org/images/screen/eso2208-eht-mwa.jpg',
    photoCredit: 'Event Horizon Telescope (EHT) / ESO',
    mood: 'black-hole-violet',
    accentHex: '#E649C4',
    bgTintClass: 'from-[#160b2c] via-[#0e0b22] to-[#040610]',
    editorialTone: 'Relativistická astrofyzika s prísnym rozlíšením dát a teórií',
  },
  {
    id: 'kozmonautika',
    slug: 'kozmonautika-a-vesmirne-misie',
    number: '05',
    title: 'Kozmonautika a vesmírne misie',
    description:
      'Vesmírne teleskopy, robotické sondy, vedecké misie k Mesiacu a vonkajším planétam a vývoj kozmickej techniky.',
    heroImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/Hubble_2009_close-up_2.jpg/960px-Hubble_2009_close-up_2.jpg',
    photoCredit: 'NASA · STS-125 Mission',
    mood: 'spacecraft-mission',
    accentHex: '#4969E6',
    bgTintClass: 'from-[#071529] via-[#0b1933] to-[#050814]',
    editorialTone: 'Technický pohľad na prístroje, dráhy a vedecké ciele misií',
  },
  {
    id: 'teleskopy-technika',
    slug: 'teleskopy-a-astronomicka-technika',
    number: '06',
    title: 'Teleskopy a astronomická technika',
    description:
      'Optika reflektorov a refraktorov, montáže EQ3, výber okulárov, filtre a práca s pozorovacou technikou pod tmavou oblohou.',
    heroImage: IMAGES.telescopeLaSillaEso,
    photoCredit: 'ESO · Observatórium La Silla',
    mood: 'optics-precision',
    accentHex: '#49E6DA',
    bgTintClass: 'from-[#071224] via-[#0d1c38] to-[#050814]',
    editorialTone: 'Čisté technické vysvetlenia optických princípov a praxe',
  },
  {
    id: 'aktualne-na-oblohe',
    slug: 'aktualne-dianie-na-nocnej-oblohe',
    number: '07',
    title: 'Aktuálne dianie na nočnej oblohe',
    description:
      'Prehľad viditeľnosti planét, meteorických rojov, opozícií, fáz Mesiaca a najlepších objektov sezóny nad Spišom.',
    heroImage: IMAGES.starrySkyEso,
    photoCredit: 'ESO · Nočná obloha Cerro Armazones',
    mood: 'night-sky',
    accentHex: '#E6AC49',
    bgTintClass: 'from-[#060d20] via-[#0d1736] to-[#050814]',
    editorialTone: 'Praktický sprievodca pozorovateľa pre aktuálne noci',
  },
  {
    id: 'vedecke-vyskumy',
    slug: 'vedecke-vyskumy-a-studie',
    number: '08',
    title: 'Vedecké výskumy a štúdie',
    description:
      'Podrobné analýzy astrofyzikálnych meraní, spektroskopie, kozmológie a metód, ktorými vedci skúmajú vývoj vesmíru.',
    heroImage: IMAGES.jwstDeepField,
    photoCredit: 'NASA, ESA, CSA, STScI · SMACS 0723',
    mood: 'science-journal',
    accentHex: '#96E649',
    bgTintClass: 'from-[#0a1026] via-[#131838] to-[#050814]',
    editorialTone: 'Čistá vedecká štýlová prezentácia dát a fyzikálnych zákonov',
  },
  {
    id: 'historia-astronomie',
    slug: 'historia-astronomie',
    number: '09',
    title: 'História astronómie',
    description:
      'Míľniky poznávania vesmíru od prvých kresieb Mesiaca cez vznik prvých katalógov hmlovín až po moderné vesmírne observatóriá.',
    heroImage: IMAGES.andromedaHubble,
    photoCredit: 'NASA, ESA · Galaxia Andromeda (M31)',
    mood: 'archival-history',
    accentHex: '#E6AC49',
    bgTintClass: 'from-[#161214] via-[#14172a] to-[#050814]',
    editorialTone: 'Dokumentárny historický pohľad s kontextom doby a prístrojov',
  },
  {
    id: 'zo-zivota-orionu',
    slug: 'zo-zivota-observatoria-orion',
    number: '10',
    title: 'Zo života Observatória Orion',
    description:
      'Príbehy z dvora v Arnutovciach, skúsenosti s ďalekohľadom Bresser Spica 130/650 EQ3, projekt Posledná hviezda a verejné pozorovania.',
    heroImage: IMAGES.telescopeDuoEso,
    photoCredit: 'ESO · Teleskopy pod tmavou oblohou',
    mood: 'orion-observatory',
    accentHex: '#E6AC49',
    bgTintClass: 'from-[#091229] via-[#131b36] to-[#050814]',
    editorialTone: 'Osobitá identita amatérskej pozorovateľne na Spiši',
  },
];

export const STATIC_MAGAZINE_EVENTS: MagazineEvent[] = [
  {
    id: 'ev-geminidy-2026',
    slug: 'maximum-meteorickeho-roja-geminidy-2026',
    title: 'Maximum meteorického roja Geminidy',
    eventType: 'Meteorický roj',
    startDateIso: '2026-12-14',
    dateDisplay: '14. december 2026',
    visibilityWindow: '22:00 – 04:00 SEČ',
    summary:
      'Jeden z najbohatších meteorických rojov roka s aktívnym radiantom vysoko v súhvezdí Blížencov.',
    detailedGuide:
      'Geminidy pochádzajú z prachového prúdu asteroidálneho telesa 3200 Phaethon. Na rozdiel od väčšiny rojov sú ich meteory relatívne pomalé (cca 35 km/s) a často jasne farebne svietia pri vstupe do atmosféry. Najlepšie podmienky nastávajú po polnoci, keď Blíženci vystúpia vysoko nad juhovýchodný a južný obzor.',
    observatoryEquipmentTip:
      'Meteorické roje sa najlepšie sledujú voľným okom v ľahu na teplom ležadle bez ďalekohľadu, aby ste zachytili čo najväčšiu plochu oblohy.',
    locationNote: 'Arnutovce · Hornádska kotlina (tmavý južný obzor, Bortle 4)',
    heroImage: IMAGES.starrySkyEso,
    heroAlt: 'Hviezdnou oblohou prežiarený obzor vhodný na sledovanie meteorických rojov',
    linkedArticleSlugs: ['sprievodca-maximom-meteorickeho-roja-geminidy-2026'],
    skyTargetArticleId: 'phen-geminids',
  },
  {
    id: 'ev-slnovrat-2026',
    slug: 'zimny-slnovrat-2026',
    title: 'Astronomický zimný slnovrat',
    eventType: 'Pozorovací úkaz',
    startDateIso: '2026-12-21',
    dateDisplay: '21. december 2026',
    visibilityWindow: 'Celá najdlhšia noc roka',
    summary:
      'Slnko vstupuje do znamenia Kozorožca a na severnej pologuli začína astronomická zima s takmer 16 hodinami tmy.',
    detailedGuide:
      'Počas zimného slnovratu dosahuje poludňajšia výška Slnka nad obzorom v Arnutovciach iba necelých 18 stupňov. Noc trvá najdlhšie v celom roku a poskytuje astronómom dostatok času na sledovanie celého spektra zimných hmlovín od Býka cez Orion až po Jednorožca.',
    observatoryEquipmentTip:
      'Využite dlhú noc na postupné sledovanie východu Síria a kulminácie Veľkej hmloviny v Orióne (M42) v parabolickom zrkadle.',
    locationNote: 'Observatórium Orion · Arnutovce',
    heroImage: IMAGES.starrySkyEso,
    heroAlt: 'Zimná obloha počas najdlhšej noci roka',
    linkedArticleSlugs: ['zimny-slnovrat-2026-astronomicka-podstata-najdlhsej-noci'],
    skyTargetArticleId: 'sun',
  },
  {
    id: 'ev-jupiter-opozicia-2027',
    slug: 'opozicia-jupitera-v-blizencoch-2027',
    title: 'Opozícia Jupitera v súhvezdí Blížencov',
    eventType: 'Opozícia planéty',
    startDateIso: '2027-01-10',
    dateDisplay: '10. január 2027',
    visibilityWindow: '19:00 – 04:30 SEČ',
    summary:
      'Jupiter dosiahne najmenšiu vzdialenosť od Zeme v sezóne a najväčšiu uhlovú veľkosť disku na celej nočnej oblohe.',
    detailedGuide:
      'V čase opozície stojí Jupiter priamo oproti Slnku — vychádza pri západe Slnka a kulminuje okolo polnoci vysoko nad obzorom. Vysoká deklinácia planéty znižuje rušivé vlnenie atmosféry, vďaka čomu vyniknú oba hlavné rovníkové oblačné pásy aj štyri Galileove mesiace (Io, Europa, Ganymedes a Callisto).',
    observatoryEquipmentTip:
      'V teleskope Bresser Spica 130/650 použite 10 mm okulár (65×) na ostrý prehľad mesiacov a následne 4 mm okulár (162,5×) pri pokojnom seeingu na detaily oblačných pásov.',
    locationNote: 'Dvor Observatória Orion · Arnutovce',
    heroImage: IMAGES.jupiterHubble,
    heroAlt: 'Planéta Jupiter s výraznými oblačnými pásmi a Veľkou červenou škvrnou z Hubblovho teleskopu',
    linkedArticleSlugs: ['jupiter-velka-cervena-skvrna-a-galileovske-mesiace'],
    skyTargetArticleId: 'jupiter',
  },
  {
    id: 'ev-euclid-hlboky-vesmir',
    slug: 'vesmirna-misia-euclid-mapovanie-temnej-hmoty',
    title: 'Misia ESA Euclid: Veľkoplošné mapy kozmickej pavučiny',
    eventType: 'Vesmírna misia',
    startDateIso: '2026-12-28',
    dateDisplay: 'Priebežná vedecká kampaň 2026/2027',
    visibilityWindow: 'Libračný bod L2 (1,5 mil. km od Zeme)',
    summary:
      'Európsky vesmírny ďalekohľad Euclid postupne vytvára najväčšiu trojrozmernú mapu rozloženia galaxií a slabého gravitačného šošovkovania.',
    detailedGuide:
      'Ďalekohľad Euclid Európskej vesmírnej agentúry pracuje z okolia bodu L2 v infračervenom a viditeľnom spektre. Cieľom je premerať tvary a červený posun vyše miliardy galaxií za posledných 10 miliárd rokov histórie vesmíru a presnejšie otestovať modely tmavej hmoty a tmavej energie.',
    observatoryEquipmentTip:
      'Hoci samotný teleskop Euclid zo Zeme amatérsky neuvidíme, galaxie kopy Coma či Virgo, ktoré študuje, patria medzi obľúbené ciele jarných pozorovaní.',
    locationNote: 'Vesmírna misia ESA · Prepojenie na vedecký magazín',
    heroImage: 'https://cdn.eso.org/images/screen/eso2304a.jpg',
    heroAlt: 'Hlboké vesmírne pole a vzdialené galaxie',
    linkedArticleSlugs: ['teleskop-euclid-a-mapovanie-temnej-hmoty-vo-vesmire'],
    skyTargetArticleId: 'inst-euclid',
  },
];

export const INITIAL_MAGAZINE_ARTICLES: MagazineArticle[] = [
  // 1. Dec 07, 2026 · zo-zivota-orionu
  {
    id: 'art-dec01-zimna-inverzia-arnutovce',
    slug: 'zimna-inverzia-a-cisty-vzduch-nad-arnutovcami',
    title: 'Zimná inverzia a čistý vzduch nad Arnutovcami: Ako decembrová atmosféra mení pozorovacie podmienky na Spiši',
    categoryId: 'zo-zivota-orionu',
    heroImage: IMAGES.starrySkyEso,
    heroAlt: 'Hviezdna nočná obloha nad zimnou krajinou a inverznou hmlou v kotline',
    intro:
      'Decembrové počasie v Hornádskej kotline prináša špecifický fenomén: teplotné inverzie, kedy chladný vlhký vzduch a nízka oblačnosť uviaznu na dne dolín, zatiaľ čo mierne vyvýšené svahy Arnutoviec (515 m n. m.) vystupujú do priezračného a mimoriadne pokojného vzduchu s tmavou oblohou triedy Bortle 4.',
    publishedAt: '2026-12-07',
    createdAt: '2026-12-07T08:30:00Z',
    author: 'Observatórium Orion',
    readTimeMinutes: 6,
    isFeatured: false,
    cardVariant: 'medium',
    manualTags: ['Odporúčané', 'Najnovšie'],
    astronomicalObjects: ['Hornádska kotlina', 'Zimná obloha', 'Seeinng', 'Bortle 4'],
    sourceOrganizations: ['Observatórium Orion', 'SHMÚ'],
    verificationLevel: 'Pozorovanie a prax',
    verificationSummary:
      'Pozorovacie skúsenosti a záznamy meteorologických inverzií z dvora pozorovateľne v Arnutovciach.',
    status: 'Publikované',
    archived: false,
    generatedByAi: false,
    approvedByAdmin: true,
    linkedEventSlugs: ['zimny-slnovrat-2026'],
    adminSourcesForReview: [
      {
        organization: 'Observatórium Orion',
        title: 'Pozorovateľský denník 2026',
        note: 'Teplotné profily a stabilita seeingu pri nočných mrazoch',
      },
    ],
    sections: [
      {
        id: 'inv-sec-1',
        heading: 'Anatómia spišskej inverzie',
        paragraphs: [
          'V chladných decembrových anticyklónach vyžaruje zemský povrch teplo do kozmu podstatne rýchlejšie, než ho cez deň stíha prijímať nízke zimné slnko. Studený, hustejší vzduch steká z hrebeňov Levočských vrchov a Slovenského raja do kotlín, kde vytvára typické inverzné jazero studeného vzduchu.',
          'Zatiaľ čo dno kotliny pri Hornáde býva zahalené v mrazivej hmle, náš pozorovací dvor v Arnutovciach leží na miernom južnom svahu v nadmorskej výške 515 metrov. V mnohých decembrových nociach sa tak ocitáme tesne nad hornou hranicou hmly pod krištáľovo čistou oblohou.',
        ],
        calloutTitle: 'Výhoda polohy Arnutoviec',
        calloutText:
          'Výškový rozdiel niekoľkých desiatok metrov nad dnom kotliny dokáže v zime oddeliť mliečnu hmlu od priezračnej oblohy s minimálnym rozptylom umelého svetla.',
      },
      {
        id: 'inv-sec-2',
        heading: 'Seeinng a termická stabilita optiky',
        paragraphs: [
          'Inverzná vrstva má pre astronóma obrovský bonus: chýba v nej turbulentné stúpanie teplých prúdov od zeme, ktoré v lete spôsobuje trasenie obrazu hviezd. Obraz v okulári 130 mm Newtonovho reflektora Bresser Spica je v takýchto nociach až prekvapivo pokojný.',
          'Podmienkou je však dôkladné vytemperovanie primárneho parabolického zrkadla. Ak teleskop vynesiete priamo z vyhriateho domu, pred zrkadlom vznikne miniatúrny tepelný vír, ktorý na prvú polhodinu znehodnotí akékoľvek jemné detaily.',
        ],
        inlineImage: {
          url: IMAGES.telescopeDuoEso,
          alt: 'Teleskop pripravený na nočné pozorovanie v mraze',
          caption: 'Nočné stanovište pripravené na celonočné sledovanie zimných hmlovín.',
        },
      },
      {
        id: 'inv-sec-3',
        heading: 'Čo odporúčame sledovať v inverzných nociach',
        paragraphs: [
          'Keď hmla v doline zakryje svetlá okolitých miest, nočná obloha v Arnutovciach dosahuje kvalitu Bortle 4. Voľným okom je zreteľná zimná Mliečna cesta tiahnuca sa od Kasiopeje cez Perzea až k Jednorožcovi.',
          'V 20 mm okulári (32,5×) vyniknú jemné reflexné hmloviny v Plejádach (M45) a emisné laloky hmloviny Orion (M42), ktoré by pri bežnom presvetlení zostali skryté.',
        ],
      },
    ],
    multimedia: [
      {
        id: 'mm-inv-metrics',
        kind: 'infographic',
        title: 'Pozorovacie parametre stanovišťa Arnutovce v decembri',
        subtitle: 'Merania a overené podmienky pre amatérske teleskopy',
        metrics: [
          { label: 'Nadmorská výška', value: '515 m n. m.', note: 'Nad úrovňou kotlinovej hmly' },
          { label: 'Jas oblohy', value: 'Bortle 4', note: 'Zimná Mliečna cesta zreteľná' },
          { label: 'Priemerný seeing', value: '1,2 – 1,6"', note: 'Vynikajúci pre Jupiter a M42' },
          { label: 'Odporúčaný okulár', value: '20 mm / 10 mm', note: 'Široké zorné pole' },
        ],
      },
    ],
    seo: {
      seoTitle: 'Zimná inverzia a čistý vzduch nad Arnutovcami | Observatórium Orion',
      metaDescription:
        'Ako decembrové teplotné inverzie v Hornádskej kotline vytvárajú výnimočne pokojný vzduch a čistú oblohu pre pozorovanie v Arnutovciach.',
      keywords: ['Arnutovce', 'Hornádska kotlina', 'zimná inverzia', 'seeing', 'Bresser Spica 130/650', 'Observatórium Orion'],
      canonicalUrl: 'https://observatorium-orion.sk/#magazin/clanok/zimna-inverzia-a-cisty-vzduch-nad-arnutovcami',
      ogImage: IMAGES.starrySkyEso,
      altText: 'Hviezdna obloha nad inverznou hmlou v Arnutovciach',
    },
  },

  // 2. Dec 08, 2026 · hviezdy-hmloviny-galaxie
  {
    id: 'art-dec02-krabia-hmlovina-m1',
    slug: 'krabia-hmlovina-m1-pozostatok-supernovy-1054',
    title: 'Krabia hmlovina (M1): Pozostatok historickej supernovy z roku 1054 a pulzar v súhvezdí Býka',
    categoryId: 'hviezdy-hmloviny-galaxie',
    heroImage: IMAGES.crabNebulaHubble,
    heroAlt: 'Detail vlákien Krabej hmloviny M1 z Hubblovho vesmírneho teleskopu',
    intro:
      'Dňa 4. júla 1054 zaznamenali astronómovia v Číne a na Blízkom východe na oblohe nevídaného hosťa: novú hviezdu v súhvezdí Býka, ktorá bola natoľko jasná, že ju bolo vidieť aj cez deň celých 23 dní. Dnes na tom istom mieste pozorujeme Krabiu hmlovinu (M1) – búrlivo expandujúci pozostatok po kolapse masívnej hviezdy.',
    publishedAt: '2026-12-08',
    createdAt: '2026-12-08T10:15:00Z',
    author: 'Observatórium Orion',
    readTimeMinutes: 7,
    isFeatured: false,
    cardVariant: 'medium',
    manualTags: ['Vedecký objav', 'Najnovšie'],
    astronomicalObjects: ['M1', 'Krabia hmlovina', 'NGC 1952', 'Pulzar PSR B0531+21', 'Býk'],
    sourceOrganizations: ['NASA', 'ESA', 'Hubble Heritage Team'],
    verificationLevel: 'Potvrdený objav',
    verificationSummary:
      'Historické záznamy supernovy SN 1054 presne korelujú s modernými meraniami rádiovej a röntgenovej expanzie pulzaru v M1.',
    status: 'Publikované',
    archived: false,
    generatedByAi: false,
    approvedByAdmin: true,
    linkedEventSlugs: [],
    adminSourcesForReview: [
      {
        organization: 'ESA / Hubble',
        title: 'Hubble Mosaic of the Crab Nebula',
        note: 'Snímka heic0515a a spektroskopické merania rýchlosti expanzie vlákien',
      },
    ],
    sections: [
      {
        id: 'crab-sec-1',
        heading: 'Svedectvo starých kroník a moderná astrofyzika',
        paragraphs: [
          'V čínskych cisárskych záznamoch dynastie Song je supernova SN 1054 opísaná ako „hosťujúca hviezda“, ktorej jasnosť prevyšovala Venušu. Po takmer tisícročí na jej pozícii nachádzame spleť ionizovaných plynových filamentov s priemerom približne 11 svetelných rokov, expandujúcich rýchlosťou okolo 1 500 kilometrov za sekundu.',
          'Práve tento objekt dostal od Charlesa Messiera označenie M1 – prvý objekt v jeho slávnom zozname objektov, ktoré sa na oblohe nepohybujú, aby si ich lovci nepomýlili s kométami.',
        ],
      },
      {
        id: 'crab-sec-2',
        heading: 'Srdce hmloviny: Pulzar rotujúci 30-krát za sekundu',
        paragraphs: [
          'V samotnom centre M1 nezostalo prázdno. Zrútené jadro pôvodnej hviezdy vytvorilo neutrónovú hviezdu – Krabí pulzar (PSR B0531+21). Má hmotnosť približne 1,4 Sĺnk stlačenú do gule s priemerom iba 20 až 30 kilometrov.',
          'Tento pulzar rotuje rýchlosťou 30,2-krát za sekundu a generuje obrovské magnetické pole. Výtrysky vysokoenergetických relativistických elektrónov rozžiarujú synchrotronovým žiarením celú vnútornú dutinu hmloviny v modravom spektre.',
        ],
        inlineImage: {
          url: IMAGES.crabNebulaHubble,
          alt: 'Vlákna ionizovaného vodíka a hélia v Krabej hmlovine',
          caption: 'Červené filamenty predstavujú vyvrhnutý materiál vonkajších vrstiev hviezdy.',
        },
      },
      {
        id: 'crab-sec-3',
        heading: 'Ako Krabiu hmlovinu vidíme v 130 mm reflektore',
        paragraphs: [
          'Na tmavej decembrovej oblohe v Arnutovciach nájdeme M1 jednoducho: leží len 1 stupeň severozápadne od hviezdy Zeta Tauri (južný roh Býka).',
          'V našom ďalekohľade Bresser Spica 130/650 pri 20 mm okulári (32,5×) sa Krabia hmlovina ukáže ako jemný, oválny sivobiely obláčik 8,4 magnitúdy s mierne nepravidelnými okrajmi. Pre zachytenie vláknitej štruktúry je potrebná astrofotografia, no samotný pocit pohľadu na pozostatok kataklizmy z roku 1054 je nezameniteľný.',
        ],
      },
    ],
    multimedia: [
      {
        id: 'mm-crab-comp',
        kind: 'comparison',
        title: 'Fyzikálne parametre Krabej hmloviny (M1)',
        subtitle: 'Porovnanie rozmerov a dynamiky pozostatku supernovy',
        comparisonRows: [
          {
            parameter: 'Vzdialenosť od Zeme',
            leftLabel: 'Meranie Gaia/Hubble',
            leftValue: 'cca 6 500 svetelných rokov',
            rightLabel: 'Súhvezdie',
            rightValue: 'Býk (Taurus)',
          },
          {
            parameter: 'Rýchlosť expanzie vlákien',
            leftLabel: 'Dopplerov posun',
            leftValue: '~1 500 km/s',
            rightLabel: 'Uhlový nárast',
            rightValue: '0,15 obl. sekundy za rok',
          },
          {
            parameter: 'Perióda rotácie pulzaru',
            leftLabel: 'Neutrónová hviezda',
            leftValue: '33,5 milisekúnd (~30× za sekundu)',
            rightLabel: 'Magnetické pole',
            rightValue: 'cca 10^12 Gauss',
          },
        ],
      },
    ],
    seo: {
      seoTitle: 'Krabia hmlovina M1: Pozostatok supernovy 1054 | Observatórium Orion',
      metaDescription:
        'História a fyzika Krabej hmloviny M1 v Býkovi. Pozostatok supernovy SN 1054, neutrónový pulzar a pozorovanie cez 130 mm teleskop.',
      keywords: ['Krabia hmlovina', 'M1', 'supernova 1054', 'pulzar', 'Býk', 'Observatórium Orion', 'astronómia'],
      canonicalUrl: 'https://observatorium-orion.sk/#magazin/clanok/krabia-hmlovina-m1-pozostatok-supernovy-1054',
      ogImage: IMAGES.crabNebulaHubble,
      altText: 'Krabia hmlovina M1 z Hubblovho teleskopu',
    },
  },

  // 3. Dec 10, 2026 · slnecna-sustava
  {
    id: 'art-dec03-jupiter-v-zime-2026',
    slug: 'jupiter-velka-cervena-skvrna-a-galileovske-mesiace',
    title: 'Jupiter v decembrovej opozícii: Sledovanie Veľkej červenej škvrny a tieňových prechodov galileovských mesiacov',
    categoryId: 'slnecna-sustava',
    heroImage: IMAGES.jupiterHubble,
    heroAlt: 'Atmosféra planéty Jupiter s Veľkou červenou škvrnou a pásmi oblakov',
    intro:
      'Najväčšia planéta našej slnečnej sústavy dominuje decembrovej oblohe. Pri uhlovom priemere prevyšujúcom 46 oblúkových sekúnd a jasnosti takmer -2,7 mag žiari Jupiter ako neprehliadnuteľný zlatistý maják v súhvezdí Blížencov, ideálny pre detailné pozorovania na dvore v Arnutovciach.',
    publishedAt: '2026-12-10',
    createdAt: '2026-12-10T09:00:00Z',
    author: 'Observatórium Orion',
    readTimeMinutes: 7,
    isFeatured: false,
    cardVariant: 'medium',
    manualTags: ['Najnovšie', 'Astronomická udalosť'],
    astronomicalObjects: ['Jupiter', 'Veľká červená škvrna', 'Io', 'Europa', 'Ganymedes', 'Callisto'],
    sourceOrganizations: ['NASA', 'ESA', 'JPL'],
    verificationLevel: 'Potvrdený objav',
    verificationSummary:
      'Pravidelne overované polohy mesiacov a rotácia Veľkej červenej škvrny podľa efemeríd JPL Horizons.',
    status: 'Publikované',
    archived: false,
    generatedByAi: false,
    approvedByAdmin: true,
    linkedEventSlugs: ['opozicia-jupitera-v-blizencoch-2027'],
    adminSourcesForReview: [
      {
        organization: 'NASA / JPL',
        title: 'Juno Mission Jupiter Atmosphere Data',
        note: 'Aktuálne rozmery a hĺbka Veľkej červenej škvrny',
      },
    ],
    sections: [
      {
        id: 'jup-sec-1',
        heading: 'Plynné kráľovstvo s dynamickou atmosférou',
        paragraphs: [
          'Jupiter nie je pevná guľa; jeho viditeľný povrch tvoria vrstvy amoniakových a hydrogensulfidových oblakov hnaných vetrami s rýchlosťou presahujúcou 500 km/h. Už v malom zväčšení 65× sú zreteľné dva tmavé pruhy – Severný (NEB) a Južný (SEB) rovníkový pás.',
          'Najslávnejšou búrkou v slnečnej sústave je Veľká červená škvrna (GRS), anticyklóna väčšia než celá planéta Zem, v ktorej vietor rotuje proti smeru hodinových ručičiek s periódou približne 6 pozemských dní.',
        ],
      },
      {
        id: 'jup-sec-2',
        heading: 'Galileovský balet: Štyri svety v neustálom pohybe',
        paragraphs: [
          'Už Galileo Galilei v roku 1610 sledoval, ako sa štyri jasné bodky – Io, Europa, Ganymedes a Callisto – preskupujú okolo kotúča planéty z noci na noc. Ich obežné periódy sú krátke (od 1,7 dňa pri Io po 16,7 dňa pri Callisto).',
          'V našom 130 mm Newtonovom reflektore možno pri stabilnom vzduchu pozorovať nielen samotné mesiace, ale aj fascinujúci jav: prechod tieňa mesiaca cez osvetlený disk Jupitera, kedy sa na planéte objaví ostrá, uhľovočierna bodka vrhaného tieňa.',
        ],
        inlineImage: {
          url: IMAGES.jupiterHubble,
          alt: 'Detail oblačných pásov Jupitera',
          caption: 'Kontrastné víry pozdĺž rovníkových pásov vyžadujú pokojný seeing a čisté zrkadlo.',
        },
      },
      {
        id: 'jup-sec-3',
        heading: 'Pozorovacie tipy pre návštevníkov v Arnutovciach',
        paragraphs: [
          'Pre najlepší vizuálny zážitok používame na teleskope Bresser Spica 130/650 najskôr 20 mm okulár na lokalizáciu planéty a konfigurácie mesiacov, a následne 10 mm okulár (65×) alebo 4 mm okulár (162,5×).',
          'Dôležité je sledovať Jupiter okolo polnoci, kedy v Blížencoch vystupuje viac ako 55 stupňov nad južný obzor, ďaleko nad vrstvou hustého nepokojného prízemného vzduchu.',
        ],
      },
    ],
    multimedia: [
      {
        id: 'mm-jup-metrics',
        kind: 'infographic',
        title: 'Kľúčové údaje Jupitera v decembri 2026',
        subtitle: 'Fyzikálne a pozorovacie parametre pre Spiš',
        metrics: [
          { label: 'Zdanlivá jasnosť', value: '-2,68 mag', note: 'Najjasnejší objekt po Mesiaci' },
          { label: 'Uhlový priemer', value: '46,4"', note: 'Vynikajúca rozlišovacia schopnosť' },
          { label: 'Vzdialenosť od Zeme', value: '625 mil. km', note: 'Blízko perihélia dráhy' },
          { label: 'Kulminácia nad Spišom', value: '~00:30 SEČ', note: 'Výška 57° nad obzorom' },
        ],
      },
    ],
    seo: {
      seoTitle: 'Jupiter v decembrovej opozícii 2026 | Observatórium Orion',
      metaDescription:
        'Sledovanie Jupitera, Veľkej červenej škvrny a prechodov tieňov mesiacov cez 130 mm teleskop na dvore v Arnutovciach.',
      keywords: ['Jupiter', 'Veľká červená škvrna', 'Galileove mesiace', 'Io', 'Ganymedes', 'opozícia Jupitera', 'Arnutovce'],
      canonicalUrl: 'https://observatorium-orion.sk/#magazin/clanok/jupiter-velka-cervena-skvrna-a-galileovske-mesiace',
      ogImage: IMAGES.jupiterHubble,
      altText: 'Jupiter a jeho oblačná atmosféra z Hubblovho teleskopu',
    },
  },

  // 4. Dec 12, 2026 · aktualne-na-oblohe
  {
    id: 'art-dec04-geminidy-2026',
    slug: 'sprievodca-maximom-meteorickeho-roja-geminidy-2026',
    title: 'Maximum meteorického roja Geminidy 2026: Kompletný sprievodca zimnými meteormi z Hornádskej kotliny',
    categoryId: 'aktualne-na-oblohe',
    heroImage: IMAGES.starrySkyEso,
    heroAlt: 'Hviezdna obloha a jasná stopa meteoru v súhvezdí Blížencov',
    intro:
      'Každoročne v polovici decembra zažíva nočná obloha jeden z najkrajších astronomických úkazov roka. Meteorický roj Geminidy ponúka pri maxime frekvenciu až 120 až 150 meteorov za hodinu. V noci zo soboty 13. na nedeľu 14. decembra 2026 navyše pozorovanie nebude rušiť Mesiac.',
    publishedAt: '2026-12-12',
    createdAt: '2026-12-12T11:00:00Z',
    author: 'Observatórium Orion',
    readTimeMinutes: 6,
    isFeatured: false,
    cardVariant: 'medium',
    manualTags: ['Astronomická udalosť', 'Najnovšie'],
    astronomicalObjects: ['Geminidy', '3200 Phaethon', 'Blíženci (Gemini)', 'Kastor', 'Pollux'],
    sourceOrganizations: ['IMO', 'NASA Meteoroid Environment Office', 'Observatórium Orion'],
    verificationLevel: 'Pozorovanie a prax',
    verificationSummary:
      'Pozorovacia predpoveď radiantu v Blížencoch a zenitovej hodinovej frekvencie (ZHR) podľa International Meteor Organization.',
    status: 'Publikované',
    archived: false,
    generatedByAi: false,
    approvedByAdmin: true,
    linkedEventSlugs: ['maximum-meteorickeho-roja-geminidy-2026'],
    adminSourcesForReview: [
      {
        organization: 'International Meteor Organization (IMO)',
        title: 'Geminid Meteor Shower Annual Profile',
        note: 'Overené dáta ZHR a efemeridy asteroidu 3200 Phaethon',
      },
    ],
    sections: [
      {
        id: 'gem-sec-1',
        heading: 'Prečo sú Geminidy iné než letné Perzeidy',
        paragraphs: [
          'Väčšina meteorických rojov vzniká rozpadom ľadových jadier kometárnych telies. Geminidy sú však výnimočné: ich materským telesom je asteroid 3200 Phaethon s priemerom približne 5,8 km, ktorý obieha Slnko po veľmi excentrickej dráhe raz za 1,4 roka.',
          'Pretože materiál z asteroidu je hustejší a kamenistejší než kometárny sneh a prach, častice vnikajú do atmosféry s rýchlosťou okolo 35 km/s (takmer polovičnou oproti Perzeidám). Horia hlbšie a dlhšie, čo vytvára jasné, pomalé stopy často sfarbené do žlta a smaragdovozelena.',
        ],
      },
      {
        id: 'gem-sec-2',
        heading: 'Kedy a kam sa dívať',
        paragraphs: [
          'Radiant roja leží neďaleko jasnej hviezdy Kastor v súhvezdí Blížencov. Súhvezdie vychádza nad východný obzor už za súmraku a okolo 02:00 SEČ kulminuje takmer 65 stupňov vysoko.',
          'Na pozorovanie nepotrebujete ďalekohľad – práve naopak. Meteory vyletujú zo všetkých strán po celej oblohe. Najlepšou výbavou je polohovateľné ležadlo, viacero teplých vrstiev oblečenia, termoska s čajom a otvorený výhľad smerom na juh a juhovýchod.',
        ],
        inlineImage: {
          url: IMAGES.milkyWayEso,
          alt: 'Tmavá obloha ideálna pre sledovanie meteorov',
          caption: 'Okolie Arnutoviec ponúka nízke svetelné znečistenie smerom k Slovenskému raju.',
        },
      },
      {
        id: 'gem-sec-3',
        heading: 'Pozorovanie na dvore Observatória Orion',
        paragraphs: [
          'Počas maxima organizujeme v Arnutovciach komorné sledovanie meteorov. Popri vizuálnom rátaní preletov máme pripravený aj ďalekohľad Bresser Spica 130/650 namierený na zimné klenoty – hmlovinu M42 v Orióne a hviezdokopu Plejády.',
        ],
      },
    ],
    multimedia: [
      {
        id: 'mm-gem-guide',
        kind: 'infographic',
        title: 'Profil meteorického roja Geminidy 2026',
        subtitle: 'Praktické ukazovatele pre maximum 13./14. decembra',
        metrics: [
          { label: 'Očakávaná ZHR', value: '120 – 150 met./h', note: 'Pri tmavej oblohe' },
          { label: 'Vstupná rýchlosť', value: '35 km/s', note: 'Pomalé a jasné bolidy' },
          { label: 'Vek Mesiaca', value: '4 dni (dorastá)', note: 'Zapadá pred 21:00, neruší' },
          { label: 'Vrchol aktivity', value: '01:00 – 04:00 SEČ', note: 'Radiant na maxime výšky' },
        ],
      },
    ],
    seo: {
      seoTitle: 'Sprievodca Geminidami 2026 | Observatórium Orion Arnutovce',
      metaDescription:
        'Ako sledovať maximum meteorického roja Geminidy 2026 z Arnutoviec na Spiši. Čas maxima, materský asteroid Phaethon a praktické rady.',
      keywords: ['Geminidy 2026', 'meteorický roj', 'Phaethon', 'Blíženci', 'Arnutovce', 'pozorovanie meteorov'],
      canonicalUrl: 'https://observatorium-orion.sk/#magazin/clanok/sprievodca-maximom-meteorickeho-roja-geminidy-2026',
      ogImage: IMAGES.starrySkyEso,
      altText: 'Meteorický roj Geminidy nad zimnou krajinou',
    },
  },

  // 5. Dec 14, 2026 · kozmonautika
  {
    id: 'art-dec05-teleskop-euclid-temna-hmota',
    slug: 'teleskop-euclid-a-mapovanie-temnej-hmoty-vo-vesmire',
    title: 'Vesmírny teleskop Euclid odhaľuje temný vesmír: Prvé veľkoplošné mapy gravitácie a kozmickej pavučiny',
    categoryId: 'kozmonautika',
    heroImage: 'https://cdn.eso.org/images/screen/eso2304a.jpg',
    heroAlt: 'Mozaika kopy galaxií a slabého gravitačného šošovkovania zachytená teleskopom Euclid',
    intro:
      'Európsky vesmírny ďalekohľad Euclid pokračuje vo svojej ambicióznej šesťročnej misii zameranej na riešenie dvoch najväčších záhad súčasnej fyziky: temnej hmoty a temnej energie. Z libračného bodu L2, 1,5 milióna kilometrov od Zeme, vytvára doteraz najväčšiu trojrozmernú mapu vesmíru.',
    publishedAt: '2026-12-14',
    createdAt: '2026-12-14T14:30:00Z',
    author: 'Observatórium Orion',
    readTimeMinutes: 8,
    isFeatured: false,
    cardVariant: 'medium',
    manualTags: ['Kozmonautika', 'Vedecký objav'],
    astronomicalObjects: ['Euclid', 'Temná hmota', 'Kopa galaxií Perseus', 'Bod L2'],
    sourceOrganizations: ['ESA', 'NASA', 'Euclid Consortium'],
    verificationLevel: 'Potvrdený objav',
    verificationSummary:
      'Vedecké publikácie konzorcia Euclid potvrdzujú presnosť merania slabého gravitačného šošovkovania na miliónoch vzdialených galaxií.',
    status: 'Publikované',
    archived: false,
    generatedByAi: false,
    approvedByAdmin: true,
    linkedEventSlugs: ['vesmirna-misia-euclid-mapovanie-temnej-hmoty'],
    adminSourcesForReview: [
      {
        organization: 'ESA Euclid Consortium',
        title: 'Euclid Early Release Observations Science Papers',
        note: 'Analýza slabého gravitačného šošovkovania a rozlíšenie prístrojov VIS a NISP',
      },
    ],
    sections: [
      {
        id: 'euc-sec-1',
        heading: 'Prečo bežná hmota tvorí iba 5 percent kozmu',
        paragraphs: [
          'Všetky hviezdy, planéty, plynové mračná a galaxie, ktoré dokážeme vidieť v optických aj rádiových teleskopoch, tvoria sotva 5 % celkovej hmoty a energie vesmíru. Zvyšok predstavuje temná hmota (približne 27 %), ktorá neinteraguje so svetlom, a tajomná temná energia (okolo 68 %), ktorá zrýchľuje rozpínanie vesmíru.',
          'Euclid nie je navrhnutý ako Webb na skúmanie jednotlivých objektov s extrémne úzkym zorným poľom. Naopak, jeho optický systém s priemerom 1,2 metra sníma obrovské plochy oblohy naraz, vďaka čomu zachytí miliardy galaxií v priebehu celej misie.',
        ],
      },
      {
        id: 'euc-sec-2',
        heading: 'Gravitačné šošovkovanie ako kozmická váha',
        paragraphs: [
          'Podľa Einsteinovej všeobecnej teórie relativity hmota zakrivuje časopriestor. Keď svetlo zo vzdialenej galaxie prechádza okolo obrovského zhluku temnej hmoty, jeho dráha sa mierne ohne. Obraz galaxie sa nepatrne zdeformuje – splští sa do jemnej elipsy.',
          'Teleskop Euclid dokáže tieto miniatúrne deformácie (tzv. slabé gravitačné šošovkovanie) zmerať na obrovskej štatistickej vzorke a spätne zrekonštruovať presnú polohu a hustotu neviditeľnej temnej hmoty.',
        ],
        inlineImage: {
          url: IMAGES.jwstDeepField,
          alt: 'Gravitačné šošovkovanie v hlbokom vesmíre',
          caption: 'Zhluky galaxií fungujú ako gigantické prírodné lupy zakrivujúce svetlo za nimi.',
        },
      },
      {
        id: 'euc-sec-3',
        heading: 'Čo tieto výsledky znamenajú pre vedu',
        paragraphs: [
          'Dáta z Euclidu pomáhajú astronómom otestovať, či sa všeobecná relativita správa na kozmologických škálach miliárd svetelných rokov presne tak, ako predpovedal Einstein, alebo či bude potrebné teóriu gravitácie modifikovať.',
        ],
      },
    ],
    multimedia: [
      {
        id: 'mm-euc-stats',
        kind: 'infographic',
        title: 'Technické parametre misie ESA Euclid',
        subtitle: 'Kľúčové ukazovatele európskeho kozmického observatória',
        metrics: [
          { label: 'Primárne zrkadlo', value: '1,2 m (karbid kremíka)', note: 'Mimoriadna tepelná stabilita' },
          { label: 'Zorné pole', value: '0,53 štvorcového stupňa', note: '2,5-krát väčšie než spln Mesiaca' },
          { label: 'Prístroje', value: 'VIS + NISP', note: 'Viditeľné svetlo a blízke infra' },
          { label: 'Vedecký cieľ', value: '10 mld. rokov histórie', note: 'Prieskum vyše miliardy galaxií' },
        ],
      },
    ],
    seo: {
      seoTitle: 'Teleskop Euclid a mapovanie temnej hmoty | Observatórium Orion',
      metaDescription:
        'Ako európsky vesmírny ďalekohľad Euclid mapuje temnú hmotu a temnú energiu pomocou slabého gravitačného šošovkovania.',
      keywords: ['Euclid', 'ESA', 'temná hmota', 'temná energia', 'gravitačné šošovkovanie', 'vesmírne teleskopy'],
      canonicalUrl: 'https://observatorium-orion.sk/#magazin/clanok/teleskop-euclid-a-mapovanie-temnej-hmoty-vo-vesmire',
      ogImage: 'https://cdn.eso.org/images/screen/eso2304a.jpg',
      altText: 'Mozaika kopy galaxií a temnej hmoty zachytená teleskopom Euclid',
    },
  },

  // 6. Dec 15, 2026 · hviezdy-hmloviny-galaxie
  {
    id: 'art-dec06-plejady-m45-reflexna-hmlovina',
    slug: 'plejady-m45-reflexna-hmlovina-a-hviezdy-v-bykovi',
    title: 'Plejády (M45) v Býkovi: Modrá reflexná hmlovina, mladé hviezdy a pozorovanie v širokouhlom okulári',
    categoryId: 'hviezdy-hmloviny-galaxie',
    heroImage: IMAGES.pleiadesWiki,
    heroAlt: 'Hviezdokopa Plejády M45 ponorená v modrej reflexnej hmlovine',
    intro:
      'Žiariace ako rozsypané diamanty na čiernom zamate zimnej oblohy, Plejády (M45) alebo Kuriatka patria k najstarším zaznamenaným astronomickým objektom v dejinách ľudstva. Táto mladá otvorená hviezdokopa vo vzdialenosti približne 444 svetelných rokov práve prechádza prachovým mračnom, ktoré rozptyľuje jej modré svetlo.',
    publishedAt: '2026-12-15',
    createdAt: '2026-12-15T12:00:00Z',
    author: 'Observatórium Orion',
    readTimeMinutes: 6,
    isFeatured: false,
    cardVariant: 'medium',
    manualTags: ['Najnovšie'],
    astronomicalObjects: ['M45', 'Plejády', 'Alcyone', 'Maia', 'Electra', 'Reflexná hmlovina NGC 1435'],
    sourceOrganizations: ['NASA', 'ESA', 'ESO'],
    verificationLevel: 'Potvrdený objav',
    verificationSummary:
      'Spektroskopické analýzy potvrdili, že hmlovina nie je pozostatkom po zrode hviezd, ale nezávislým medzihviezdnym mračnom.',
    status: 'Publikované',
    archived: false,
    generatedByAi: false,
    approvedByAdmin: true,
    linkedEventSlugs: [],
    adminSourcesForReview: [
      {
        organization: 'ESO / NASA',
        title: 'M45 Pleiades Cluster Physical Parameters',
        note: 'Overené dáta paralaxy Gaia DR3 a odhad veku cca 100 miliónov rokov',
      },
    ],
    sections: [
      {
        id: 'ple-sec-1',
        heading: 'Kozmická náhoda: Stretnutie hviezd s prachom',
        paragraphs: [
          'Dlhé roky sa predpokladalo, že jemný modrý závoj obklopujúci hviezdy Plejád je materský plyn, z ktorého hviezdy vznikli. Spektroskopické merania a kinematika však odhalili niečo iné: hviezdokopa má vek okolo 100 miliónov rokov a jej pôvodný plyn bol už dávno odfúknutý hviezdnym vetrom.',
          'Dnešná hmlovina (NGC 1435 okolo hviezdy Merope) je nezávislé medzihviezdne mračno prachu, ktorým Plejády náhodou prelietajú rýchlosťou približne 40 km/s. Mikroskopické zrniečka kremičitanov a uhlíka rozptyľujú svetlo horúcich hviezd typu B, pričom modré svetlo rozptyľujú oveľa účinnejšie než červené (Rayleighov rozptyl).',
        ],
      },
      {
        id: 'ple-sec-2',
        heading: 'Koľko hviezd vidno voľným okom a v ďalekohľade',
        paragraphs: [
          'Väčšina ľudí s dobrým zrakom napočíta v mestskom prostredí 6 hviezd, pod tmavou oblohou v Arnutovciach 7 až 9. Celkovo však hviezdokopa obsahuje viac ako 1 000 gravitačne viazaných hviezd a hnedých trpaslíkov rozprestretých na ploche vyše 2 stupňov.',
          'Kvôli svojej veľkej uhlovej ploche (štyrikrát väčšej než kotúč Mesiaca) sú Plejády objektom, kde menej zväčšenia znamená viac. V obrovskom zväčšení sa hviezdokopa stratí; ideálny je triéder 7×50, 10×50 alebo širokouhlý 20 mm okulár v našom Newtonovom reflektore.',
        ],
        inlineImage: {
          url: IMAGES.pleiadesSky,
          alt: 'Pohľad na Plejády v širokouhlom zornom poli',
          caption: 'Širokouhlý pohľad odhaľuje jemný modrastý opar okolo hlavných hviezd.',
        },
      },
      {
        id: 'ple-sec-3',
        heading: 'Pozorovanie v Arnutovciach',
        paragraphs: [
          'Plejády sú jedným z prvých cieľov, ktoré ukazujeme návštevníkom večerných pozorovaní. Ich trblietavý zhluk fascinuje deti aj dospelých a slúži ako skvelý test adaptácie očí na nočné videnie.',
        ],
      },
    ],
    multimedia: [
      {
        id: 'mm-ple-comp',
        kind: 'comparison',
        title: 'Základné fakty o Plejádach (M45)',
        subtitle: 'Prehľad vlastností otvorenej hviezdokopy',
        comparisonRows: [
          {
            parameter: 'Vzdialenosť',
            leftLabel: 'Misia Gaia',
            leftValue: '444 svetelných rokov',
            rightLabel: 'Súhvezdie',
            rightValue: 'Býk (Taurus)',
          },
          {
            parameter: 'Odhadovaný vek',
            leftLabel: 'Vývoj hviezd',
            leftValue: '~100 miliónov rokov',
            rightLabel: 'Počet členov',
            rightValue: 'vyše 1 000 hviezd',
          },
          {
            parameter: 'Typ hmloviny',
            leftLabel: 'Optický mechanizmus',
            leftValue: 'Reflexná (prachový rozptyl)',
            rightLabel: 'Spektrálny typ',
            rightValue: 'Mladé modré hviezdy triedy B',
          },
        ],
      },
    ],
    seo: {
      seoTitle: 'Plejády M45 v Býkovi: Modrá reflexná hmlovina | Observatórium Orion',
      metaDescription:
        'Hviezdokopa Plejády M45 v súhvezdí Býka. Vznik modrej reflexnej hmloviny, počet viditeľných hviezd a pozorovanie cez triéder aj ďalekohľad.',
      keywords: ['Plejády', 'M45', 'Býk', 'reflexná hmlovina', 'otvorená hviezdokopa', 'Arnutovce'],
      canonicalUrl: 'https://observatorium-orion.sk/#magazin/clanok/plejady-m45-reflexna-hmlovina-a-hviezdy-v-bykovi',
      ogImage: IMAGES.pleiadesWiki,
      altText: 'Hviezdokopa Plejády M45 ponorená v reflexnej hmlovine',
    },
  },

  // 7. Dec 17, 2026 · vedecke-vyskumy (INDEX 6: Linked event for tests)
  {
    id: 'art-dec07-spektroskopia-exoplanet',
    slug: 'spektroskopia-exoplanet-a-chemicke-zlozenie-cudzich-svetov',
    title: 'Spektroskopia exoplanét pomocou ESO VLT a JWST: Ako astronómovia čítajú odtlačky molekúl v atmosférach cudzích svetov',
    categoryId: 'vedecke-vyskumy',
    heroImage: IMAGES.jwstCarina,
    heroAlt: 'Spektrálne rozloženie a spektroskopia atmosfér exoplanét',
    intro:
      'Ešte pred tromi desaťročiami sme nepoznali ani jedinú planétu obiehajúcu inú hviezdu podobnú nášmu Slnku. Dnes astronómovia nielenže katalogizovali vyše 5 500 exoplanét, ale vďaka spektrografom na observatóriu Paranal (VLT) a vesmírnemu teleskopu Jamesa Webba dokážu priamo zmerať obsah vody, oxidu uhličitého a metánu v ich ovzduší.',
    publishedAt: '2026-12-17',
    createdAt: '2026-12-17T15:00:00Z',
    author: 'Observatórium Orion',
    readTimeMinutes: 8,
    isFeatured: false,
    cardVariant: 'medium',
    manualTags: ['Vedecký objav', 'Najnovšie'],
    astronomicalObjects: ['Exoplanéty', 'WASP-96b', 'TRAPPIST-1', 'VLT ESPRESSO', 'JWST NIRSpec'],
    sourceOrganizations: ['ESO', 'NASA', 'ESA'],
    verificationLevel: 'Potvrdený objav',
    verificationSummary:
      'Transmisná spektroskopia z prístroja NIRSpec na JWST potvrdila prítomnosť CO2 a vodnej pary v atmosférach viacerých plynných obrov a horúcich neptúnov.',
    status: 'Publikované',
    archived: false,
    generatedByAi: false,
    approvedByAdmin: true,
    linkedEventSlugs: ['vesmirna-misia-euclid-mapovanie-temnej-hmoty'],
    adminSourcesForReview: [
      {
        organization: 'ESO / NASA',
        title: 'Atmospheric Transmission Spectroscopy of WASP Exoplanets',
        note: 'Spektrálne línie H2O a CO2 publikované v Nature a Astronomy & Astrophysics',
      },
    ],
    sections: [
      {
        id: 'exo-sec-1',
        heading: 'Princíp tranzitnej spektroskopie',
        paragraphs: [
          'Priamy pohľad na exoplanétu je mimoriadne ťažký, pretože materská hviezda žiari miliónkrát až miliardkrát jasnejšie. Astronómovia preto využívajú tranzitnú metódu: keď planéta prechádza popred hviezdny disk, časť hviezdneho svetla prenikne cez tenký lem jej atmosféry.',
          'Každá molekula v atmosfére – či už je to voda, metán, oxid uhličitý alebo draslík – pohlcuje len veľmi špecifické vlnové dĺžky svetla. V spektre hviezdy sa tak objavia miniatúrne absorpčné čiary, ktoré fungujú ako jednoznačný chemický odtlačok prsta.',
        ],
        calloutTitle: 'Metóda, ktorá zmenila astronómiu',
        calloutText:
          'Z rozdielu v hĺbke tranzitu na rôznych vlnových dĺžkach dokážu vedci určiť nielen zloženie plynov, ale aj prítomnosť oblakov či teplotný profil atmosféry.',
      },
      {
        id: 'exo-sec-2',
        heading: 'Od horúcich Jupiterov k svetu TRAPPIST-1',
        paragraphs: [
          'Prvé úspechy sa týkali tzv. horúcich Jupiterov – plynných obrov obiehajúcich tesne pri materských hviezdach s teplotami cez 1 000 °C, kde je atmosféra nafúknutá a merateľná jednoduchšie. Súčasným svätým grálom je však systém TRAPPIST-1: sedem kamenných planét obiehajúcich okolo červeného trpaslíka.',
          'Observatórium Jamesa Webba už premeralo tepelné emisie planét TRAPPIST-1b a 1c a v súčasnosti skúma vonkajšie planéty v obývateľnej zóne (d, e, f), kde by teoreticky mohla existovať kvapalná voda.',
        ],
        inlineImage: {
          url: IMAGES.jwstDeepField,
          alt: 'Spektroskopia a analýza vzdialených svetov',
          caption: 'Infračervené spektrografy odhaľujú neviditeľné chemické zlúčeniny.',
        },
      },
      {
        id: 'exo-sec-3',
        heading: 'Pohľad z amatérskeho observatória',
        paragraphs: [
          'Hoci detailná spektroskopia exoplanét vyžaduje 8-metrové pozemské zrkadlá alebo vesmírne teleskopy, aj pokročilí amatérski astronómovia dnes dokážu detegovať samotný tranzit exoplanéty cez fotometriu – meraním nepatrného poklesu jasnosti hviezdy o 1 až 2 percentá.',
        ],
      },
    ],
    multimedia: [
      {
        id: 'mm-exo-comp',
        kind: 'comparison',
        title: 'Detekované molekuly v atmosférach exoplanét',
        subtitle: 'Prehľad kľúčových spektrálnych podpisov',
        comparisonRows: [
          {
            parameter: 'Vodná para (H2O)',
            leftLabel: 'Vlnová dĺžka',
            leftValue: '1,4 µm a 1,9 µm (infračervená)',
            rightLabel: 'Význam',
            rightValue: 'Základný stavebný prvok planetárnych atmosfér',
          },
          {
            parameter: 'Oxid uhličitý (CO2)',
            leftLabel: 'Prvýkrát potvrdený JWST',
            leftValue: '4,3 µm v planéte WASP-39b',
            rightLabel: 'Význam',
            rightValue: 'Indikátor metalicity a vzniku planéty',
          },
          {
            parameter: 'Metán (CH4)',
            leftLabel: 'Nízke teploty',
            leftValue: '3,3 µm',
            rightLabel: 'Význam',
            rightValue: 'Dôležitý ukazovateľ chemickej rovnováhy',
          },
        ],
      },
    ],
    seo: {
      seoTitle: 'Spektroskopia exoplanét pomocou ESO VLT a JWST | Observatórium Orion',
      metaDescription:
        'Ako astronómovia čítajú chemické zloženie atmosfér exoplanét pomocou tranzitnej spektroskopie, ESO VLT a teleskopu Jamesa Webba.',
      keywords: ['exoplanéty', 'spektroskopia', 'JWST', 'ESO VLT', 'TRAPPIST-1', 'atmosféra planét', 'Observatórium Orion'],
      canonicalUrl: 'https://observatorium-orion.sk/#magazin/clanok/spektroskopia-exoplanet-a-chemicke-zlozenie-cudzich-svetov',
      ogImage: IMAGES.jwstCarina,
      altText: 'Spektroskopická analýza exoplanét',
    },
  },

  // 8. Dec 19, 2026 · slnecna-sustava
  {
    id: 'art-dec08-mesiac-kratery-terminator',
    slug: 'mesiac-kratery-pozdĺz-terminatora-v-dalekohlade',
    title: 'Prechádzka mesačným terminátorom pred prvou štvrťou: Plastické tiene kráterov Plato, Kopernik a pohoria Apeniny',
    categoryId: 'slnecna-sustava',
    heroImage: IMAGES.moonFullReal,
    heroAlt: 'Plastické tiene kráterov a horských štítov pozdĺž mesačného terminátora',
    intro:
      'Mnohí začínajúci pozorovatelia mieria svoj ďalekohľad na Mesiac počas splnu a zostanú sklamaní – kotúč je oslepujúco jasný a pôsobí plocho bez hĺbky. Skutočná krása mesačnej geológie sa odhaľuje na terminátore, línii deliacej mesačný deň a noc, kde nízke slnečné svetlo vrhá dramatické, kilometre dlhé tiene.',
    publishedAt: '2026-12-19',
    createdAt: '2026-12-19T10:45:00Z',
    author: 'Observatórium Orion',
    readTimeMinutes: 7,
    isFeatured: false,
    cardVariant: 'medium',
    manualTags: ['Najnovšie'],
    astronomicalObjects: ['Mesiac', 'Kráter Kopernik', 'Kráter Plato', 'Montes Apenninus', 'Terminátor'],
    sourceOrganizations: ['NASA Lunar Reconnaissance Orbiter', 'Observatórium Orion'],
    verificationLevel: 'Pozorovanie a prax',
    verificationSummary:
      'Pozorovacie profily kráterov a topografie overené snímkami z lunárnej sondy NASA LRO.',
    status: 'Publikované',
    archived: false,
    generatedByAi: false,
    approvedByAdmin: true,
    linkedEventSlugs: [],
    adminSourcesForReview: [
      {
        organization: 'NASA / LRO',
        title: 'Lunar Reconnaissance Orbiter Camera (LROC) Topographic Atlas',
        note: 'Meračské dáta výškových profilov pohoria Montes Apenninus',
      },
    ],
    sections: [
      {
        id: 'lun-sec-1',
        heading: 'Optická ilúzia a fyzika terminátora',
        paragraphs: [
          'Pretože Mesiac nemá žiadnu podstatnú atmosféru, nedochádza na ňom k rozptylu svetla ako na Zemi. Prechod medzi dňom a nocou je neúprosný a ostrý. Vrcholky hôr vysoké niekoľko kilometrov zachytávajú prvé lúče vychádzajúceho Slnka, zatiaľ čo ich úpätia sa ešte topia v absolútnej temnote.',
          'Pri pozorovaní v ďalekohľade to vytvára fascinujúci trojrozmerný efekt: krátery vyzerajú ako hlboké priepasti a centrálne kužele vystupujú zo tmy ako samostatné žiariace ostrovy.',
        ],
      },
      {
        id: 'lun-sec-2',
        heading: 'Tri klenoty lunárneho reliéfu',
        paragraphs: [
          'Pohorie Apeniny (Montes Apenninus): Hrebeň dlhý vyše 600 kilometrov lemujúci Mare Imbrium (More dažďov). Štíty ako Mons Huygens dosahujú výšku vyše 5 000 metrov nad okolitou pláňou.',
          'Kráter Plato: Tmavá, lávou zaliata plošina s priemerom 101 km. Pri šikmom osvetlení vrhajú zubaté vrcholky jeho valu ostré trojuholníkové tiene cez celé dno krátera.',
          'Kráter Kopernik (Copernicus): Ukážkový impaktný kráter s priemerom 93 km a terasovitými stenami, obklopený rozsiahlym lúčovitým systémom vyvrhnutého svetlého materiálu.',
        ],
        inlineImage: {
          url: IMAGES.moonFullReal,
          alt: 'Detail mesačného povrchu z teleskopu',
          caption: 'Pre pohodlné sledovanie Mesiaca odporúčame použiť neutrálny mesačný filter.',
        },
      },
      {
        id: 'lun-sec-3',
        heading: 'Odporúčané zväčšenie na dvore v Arnutovciach',
        paragraphs: [
          'Na našom reflektore Bresser Spica 130/650 začíname s 20 mm okulárom (32,5×) pre celkový kontext a následne prechádzame na 10 mm (65×) a 4 mm okulár (162,5×). Pri pokojnom seeingu vystúpia jednotlivé stupne terás kráterov s neuveriteľnou ostrosťou.',
        ],
      },
    ],
    multimedia: [
      {
        id: 'mm-lun-stats',
        kind: 'infographic',
        title: 'Významné útvary na mesačnom terminátore',
        subtitle: 'Rozmery a výšky lunárnych reliéfov',
        metrics: [
          { label: 'Montes Apenninus', value: 'Dĺžka 600 km', note: 'Výška vrcholov až 5 400 m' },
          { label: 'Kráter Plato', value: 'Priemer 101 km', note: 'Dno zaliate bazaltovou lávou' },
          { label: 'Kráter Kopernik', value: 'Hĺbka 3,8 km', note: 'Centrálne vrcholky vysoké 1,2 km' },
          { label: 'Odporúčané zväčšenie', value: '65× až 162×', note: 'S mesačným filtrom' },
        ],
      },
    ],
    seo: {
      seoTitle: 'Mesačný terminátor: Krátery Plato, Kopernik a Apeniny | Observatórium Orion',
      metaDescription:
        'Ako pozorovať mesačný terminátor, tiene kráterov Plato, Kopernik a lunárne pohorie Apeniny cez ďalekohľad Bresser Spica 130/650.',
      keywords: ['Mesiac', 'kráter Plato', 'Kopernik', 'Montes Apenninus', 'terminátor', 'lunárne pozorovanie', 'Arnutovce'],
      canonicalUrl: 'https://observatorium-orion.sk/#magazin/clanok/mesiac-kratery-pozdĺz-terminatora-v-dalekohlade',
      ogImage: IMAGES.moonFullReal,
      altText: 'Krátery a horské štíty na mesačnom terminátore',
    },
  },

  // 9. Dec 21, 2026 · astronomicke-novinky
  {
    id: 'art-dec09-zimny-slnovrat-2026',
    slug: 'zimny-slnovrat-2026-astronomicka-podstata-najdlhsej-noci',
    title: 'Zimný slnovrat 2026: Prečo nastáva najdlhšia noc v roku a ako sklon zemskej osi riadi nebeskú mechaniku',
    categoryId: 'astronomicke-novinky',
    heroImage: IMAGES.starrySkyEso,
    heroAlt: 'Zimná obloha v čase zimného slnovratu nad zasneženou krajinou Spiša',
    intro:
      'Dňa 21. decembra 2026 o 21:50 SEČ vstupuje Slnko do znamenia Kozorožca a na severnej pologuli nastáva astronomický zimný slnovrat. Pre strednú Európu a polohu Arnutoviec to znamená najkratší deň v roku (8 hodín a 10 minút) a takmer 16 hodín tmy – raj pre každého milovníka hlbokého vesmíru.',
    publishedAt: '2026-12-21',
    createdAt: '2026-12-21T08:00:00Z',
    author: 'Observatórium Orion',
    readTimeMinutes: 6,
    isFeatured: false,
    cardVariant: 'medium',
    manualTags: ['Astronomická udalosť', 'Najnovšie'],
    astronomicalObjects: ['Slnko', 'Zem', 'Ekliptika', 'Obrátnik Kozorožca', 'Zimný slnovrat'],
    sourceOrganizations: ['Astronomický ústav SAV', 'Observatórium Orion'],
    verificationLevel: 'Potvrdený objav',
    verificationSummary:
      'Nebeská mechanika a presný čas slnovratu vypočítané na základe VSOP87 a efemeríd DE440.',
    status: 'Publikované',
    archived: false,
    generatedByAi: false,
    approvedByAdmin: true,
    linkedEventSlugs: ['zimny-slnovrat-2026'],
    adminSourcesForReview: [
      {
        organization: 'Astronomický ústav SAV',
        title: 'Astronomická ročenka 2026',
        note: 'Časy východov a západov Slnka a výška nad obzorom pre 49° s. š.',
      },
    ],
    sections: [
      {
        id: 'sol-sec-1',
        heading: 'Sklon osi: Motor striedania ročných období',
        paragraphs: [
          'Častým omylom je predstava, že zima nastáva preto, lebo je Zem vtedy ďalej od Slnka. V skutočnosti je naša planéta začiatkom januára v perihéliu – najbližšie k Slnku na svojej eliptickej dráhe (približne 147 miliónov km).',
          'Jediným dôvodom striedania ročných období je sklon zemskej rotačnej osi voči rovine obehu o približne 23,44 stupňa. V čase zimného slnovratu smeruje severný pól Zeme najviac odklonený od Slnka, takže slnečné lúče dopadajú na naše územie pod mimoriadne ostrým uhlom.',
        ],
      },
      {
        id: 'sol-sec-2',
        heading: 'Čo sa deje na oblohe nad Spišom',
        paragraphs: [
          'V Arnutovciach dosahuje poludňajšie Slnko v deň slnovratu maximálnu výšku iba 17,6 stupňa nad južným obzorom. Lúče musia prejsť viac ako trojnásobne hrubšou vrstvou atmosféry než v lete, čo dramaticky znižuje ich intenzitu.',
          'Akonáhle sa však zotmie, začína astronomická hostina: zimné súhvezdia Býk, Blíženci, Povozník a najmä Orion vystupujú vysoko na oblohu a zostávajú v excelentnej pozorovacej polohe po celú dlhú noc.',
        ],
        inlineImage: {
          url: IMAGES.starrySkyEso,
          alt: 'Zimná obloha a súhvezdia nad obzorom',
          caption: 'Najdlhšia noc roka poskytuje vyše 12 hodín plnej astronomickej tmy.',
        },
      },
      {
        id: 'sol-sec-3',
        heading: 'Od slnovratu k pribúdajúcemu dňu',
        paragraphs: [
          'Hoci od 22. decembra začína deň opäť pomaly narastať, najchladnejšie zimné týždne prichádzajú kvôli tepelnej zotrvačnosti oceánov a kontinentov až v januári a februári. Pre nás na pozorovateľni to znamená pokračovanie hlavnej zimnej pozorovacej sezóny.',
        ],
      },
    ],
    multimedia: [
      {
        id: 'mm-sol-comp',
        kind: 'comparison',
        title: 'Porovnanie slnovratov v Arnutovciach',
        subtitle: 'Rozdiely medzi letným a zimným slnovratom',
        comparisonRows: [
          {
            parameter: 'Dĺžka dňa',
            leftLabel: 'Zimný slnovrat (21. 12.)',
            leftValue: '8 hodín 10 minút',
            rightLabel: 'Letný slnovrat (21. 6.)',
            rightValue: '16 hodín 12 minút',
          },
          {
            parameter: 'Poludňajšia výška Slnka',
            leftLabel: 'Zima',
            leftValue: '17,6° nad obzorom',
            rightLabel: 'Leto',
            rightValue: '64,4° nad obzorom',
          },
          {
            parameter: 'Astronomická noc',
            leftLabel: 'Plná tma',
            leftValue: 'cca 12,5 hodiny',
            rightLabel: 'Leto',
            rightValue: 'Astronomická noc vôbec nenastáva',
          },
        ],
      },
    ],
    seo: {
      seoTitle: 'Zimný slnovrat 2026: Podstata najdlhšej noci | Observatórium Orion',
      metaDescription:
        'Prečo nastáva zimný slnovrat, ako sklon zemskej osi riadi ročné obdobia a čo znamená najdlhšia noc pre astronómov v Arnutovciach.',
      keywords: ['zimný slnovrat', '2026', 'najdlhšia noc', 'Arnutovce', 'ekliptika', 'Slnko', 'astronómia'],
      canonicalUrl: 'https://observatorium-orion.sk/#magazin/clanok/zimny-slnovrat-2026-astronomicka-podstata-najdlhsej-noci',
      ogImage: IMAGES.starrySkyEso,
      altText: 'Zimný slnovrat a hviezdna nočná obloha',
    },
  },

  // 10. Dec 22, 2026 · hviezdy-hmloviny-galaxie
  {
    id: 'art-dec10-m42-orion-trapez',
    slug: 'velka-hmlovina-v-orione-m42-trapez-a-hviezdna-porodnica',
    title: 'Veľká hmlovina v Orióne (M42): Žiara štvorhviezdy Trapez, ionizačné fronty vodíka a pohľad cez 130 mm zrkadlo',
    categoryId: 'hviezdy-hmloviny-galaxie',
    heroImage: IMAGES.orionHubble,
    heroAlt: 'Veľká hmlovina v Orióne M42 a žiariace jadro Trapez z Hubblovho teleskopu',
    intro:
      'Kráľovná zimnej nočnej oblohy a srdce identity nášho observatória. Vo vzdialenosti 1 344 svetelných rokov leží Veľká hmlovina v Orióne (M42) – obrovský medzihviezdny oblak plynu a prachu, v ktorom sa práve rodia stovky nových hviezd a vznikajúce planetárne systémy.',
    publishedAt: '2026-12-22',
    createdAt: '2026-12-22T11:30:00Z',
    author: 'Observatórium Orion',
    readTimeMinutes: 8,
    isFeatured: false,
    cardVariant: 'large',
    manualTags: ['Odporúčané', 'Najnovšie'],
    astronomicalObjects: ['M42', 'NGC 1976', 'Trapez', 'Theta1 Orionis', 'Orion'],
    sourceOrganizations: ['NASA', 'ESA', 'Hubble Heritage Team'],
    verificationLevel: 'Potvrdený objav',
    verificationSummary:
      'Spektroskopické a astrometrické dáta teleskopu Hubble a VLBA potvrdzujú presnú vzdialenosť 1 344 ± 20 ly a dynamiku ionizovaného plynu.',
    status: 'Publikované',
    archived: false,
    generatedByAi: false,
    approvedByAdmin: true,
    linkedEventSlugs: [],
    adminSourcesForReview: [
      {
        organization: 'ESA / Hubble',
        title: 'Hubble s Sharpest View of the Orion Nebula (M42)',
        note: 'Snímka heic0601a a katalóg protoplanetárnych diskov (proplyds)',
      },
    ],
    sections: [
      {
        id: 'm42-sec-1',
        heading: 'Motor hmloviny: Masívna štvorhviezda Trapez',
        paragraphs: [
          'Hmlovina sama osebe nesvieti vlastným zdrojom; je to fluorescenčná žiarovka kozmických rozmerov. V jej srdci leží otvorená hviezdokopa a v nej štvorica mladých masívnych hviezd známa ako Trapez (Theta1 Orionis).',
          'Najhmotnejšia z nich, Theta1 Orionis C, má hmotnosť vyše 30-násobku nášho Slnka a povrchovú teplotu okolo 40 000 kelvinov. Jej mimoriadne intenzívne ultrafialové žiarenie ionizuje okolitý neutrálny vodík (odtrhne od jadier elektróny). Keď sa elektróny rekombinujú, vyžarujú charakteristické červené svetlo čiary H-alfa a smaragdovozelené čiary dvakrát ionizovaného kyslíka [O III].',
        ],
      },
      {
        id: 'm42-sec-2',
        heading: 'Proplydy: Kolísky budúcich planét',
        paragraphs: [
          'Hubblov vesmírny teleskop objavil v M42 vyše 150 protoplanetárnych diskov – tzv. proplydov. Sú to zárodočné disky prachu a plynu obklopujúce mladé protohviezdy, v ktorých sa môžu sformovať nové planéty.',
          'Tieto zárodky však vedú dramatický boj s časom: intenzívny hviezdny vietor z Trapezu ich vonkajšie vrstvy postupne odparuje a eroduje do priestoru.',
        ],
        inlineImage: {
          url: IMAGES.orionHubble,
          alt: 'Detail jadra hmloviny M42 a štvorhviezdy Trapez',
          caption: 'Ionizačný front plynu sa vlní pod tlakom žiarenia z masívnych hviezd.',
        },
      },
      {
        id: 'm42-sec-3',
        heading: 'Pohľad cez Bresser Spica 130/650 v Arnutovciach',
        paragraphs: [
          'Pre návštevníkov nášho observatória je M42 absolútnym vrcholom večera. Na rozdiel od väčšiny slabých hmlovín, ktoré v malých ďalekohľadoch vidno len ako hmlisté obláčiky, M42 ponúka neuveriteľné bohatstvo detailov.',
          'V 20 mm okulári (32,5×) vidno obrovské rozovreté krídla hmloviny a tmavú zátoku nazývanú Rybia tlama. V 10 mm okulári (65×) sa jadro rozpadne na štyri dokonale oddelené diamantové hviezdičky Trapezu, orámované striebristo-zelenkastým závojom plynu.',
        ],
      },
    ],
    multimedia: [
      {
        id: 'mm-m42-metrics',
        kind: 'infographic',
        title: 'Fyzikálne parametre Veľkej hmloviny v Orióne (M42)',
        subtitle: 'Kľúčové astrofyzikálne fakty',
        metrics: [
          { label: 'Vzdialenosť', value: '1 344 svetelných rokov', note: 'Najbližšia masívna hviezdna pôrodnica' },
          { label: 'Skutočný priemer', value: 'cca 24 svetelných rokov', note: 'Plyn pokrýva obrovský priestor' },
          { label: 'Zdanlivá jasnosť', value: '4,0 mag', note: 'Viditeľná voľným okom ako stredná hviezda meča' },
          { label: 'Vek hviezdokopy', value: '< 1 milión rokov', note: 'Extrémne mladé hviezdy' },
        ],
      },
    ],
    seo: {
      seoTitle: 'Veľká hmlovina v Orióne M42: Trapez a hviezdna pôrodnica | Observatórium Orion',
      metaDescription:
        'Astrofyzika Veľkej hmloviny v Orióne M42. Žiara štvorhviezdy Trapez, proplydy a zážitok z pozorovania cez 130 mm teleskop v Arnutovciach.',
      keywords: ['Orion', 'M42', 'Trapez', 'hmlovina Orion', 'Bresser Spica 130/650', 'Arnutovce', 'astronómia'],
      canonicalUrl: 'https://observatorium-orion.sk/#magazin/clanok/velka-hmlovina-v-orione-m42-trapez-a-hviezdna-porodnica',
      ogImage: IMAGES.orionHubble,
      altText: 'Veľká hmlovina v Orióne M42 z Hubblovho teleskopu',
    },
  },

  // 11. Dec 24, 2026 · aktualne-na-oblohe
  {
    id: 'art-dec11-hviezdy-vianocnej-noci',
    slug: 'hviezdy-vianocnej-noci-sirius-betelgeuze-a-aldebaran',
    title: 'Klenoty vianočnej nočnej oblohy: Sírius, polárna žiara Betelgeuze a Zimný šesťuholník nad Spišom',
    categoryId: 'aktualne-na-oblohe',
    heroImage: IMAGES.milkyWayEso,
    heroAlt: 'Zimný šesťuholník najjasnejších hviezd žiariaci nad južným obzorom',
    intro:
      'Štedrovečerná noc ponúka popri rodinnom pokoji aj jedinečný pohľad na najjasnejšie zoskupenie hviezd na celej nebeskej sfére. Zimný šesťuholník spája šesť mimoriadnych klenotov nočnej oblohy: od najjasnejšej hviezdy oblohy Síria cez oranžový nadobor Betelgeuze až po Aldebaran v oku mýtického Býka.',
    publishedAt: '2026-12-24',
    createdAt: '2026-12-24T16:00:00Z',
    author: 'Observatórium Orion',
    readTimeMinutes: 6,
    isFeatured: false,
    cardVariant: 'medium',
    manualTags: ['Astronomická udalosť', 'Najnovšie'],
    astronomicalObjects: ['Sírius', 'Betelgeuze', 'Rigel', 'Aldebaran', 'Capella', 'Pollux', 'Prokyon', 'Zimný šesťuholník'],
    sourceOrganizations: ['Observatórium Orion', 'ESO'],
    verificationLevel: 'Pozorovanie a prax',
    verificationSummary:
      'Hviezdne magnitúdy, spektrálne triedy a polohy overené podľa katalógu Hipparcos a Gaia.',
    status: 'Publikované',
    archived: false,
    generatedByAi: false,
    approvedByAdmin: true,
    linkedEventSlugs: [],
    adminSourcesForReview: [
      {
        organization: 'Observatórium Orion',
        title: 'Vianočná hviezdna mapa pre Hornádsku kotlinu',
        note: 'Orientácia voľným okom a záchytné body pre rodiny s deťmi',
      },
    ],
    sections: [
      {
        id: 'xmas-sec-1',
        heading: 'Sprievodca Zimným šesťuholníkom',
        paragraphs: [
          'Zimný šesťuholník nie je oficiálne súhvezdie, ale výrazný asterizmus, ktorý dominuje zimnej oblohe od decembra do marca. Ak po štedrovečernej večeri vyjdete von a pozriete sa na juh, nemôžete ho prehliadnuť.',
          'Jeho vrcholy tvoria: Sírius (Veľký pes, najjasnejšia hviezda oblohy), Prokyon (Malý pes), Pollux (Blíženci), Capella (Povozník, žiariaca takmer v zenite), Aldebaran (oranžové oko Býka) a modrobiely superor Rigel (v ľavej nohe Oriona). Vnútri šesťuholníka navyše ako červené srdce svieti Betelgeuze.',
        ],
      },
      {
        id: 'xmas-sec-2',
        heading: 'Betelgeuze a Rigel: Dvaja giganti v jednom súhvezdí',
        paragraphs: [
          'Súhvezdie Orion ponúka fascinujúci kontrast hviezdneho vývoja na dvoch protiľahlých rohoch: Rigel je mladý, žeravý modrý superob s teplotou vyše 12 000 K a svietivosťou 120 000-krát väčšou než Slnko.',
          'Naopak Betelgeuze je červený nadobor v záverečnej fáze svojho života. Ak by sme ho umiestnili do stredu našej slnečnej sústavy, pohltil by Merkúr, Venušu, Zem a siahal by až za dráhu Marsu a Jupitera. Každú chvíľu (v astronomickom meradle v priebehu nasledujúcich 100 000 rokov) ukončí svoj život gigantickým výbuchom supernovy.',
        ],
        inlineImage: {
          url: IMAGES.starrySkyEso,
          alt: 'Zimná obloha a jasné hviezdy nad obzorom',
          caption: 'Sírius pri obzore scintiluje všetkými farbami v dôsledku lomu svetla v zemskej atmosfére.',
        },
      },
      {
        id: 'xmas-sec-3',
        heading: 'Pozorovanie v Arnutovciach',
        paragraphs: [
          'Vianočná prechádzka pod hviezdami v Arnutovciach pripomína, že aj bez drahého ďalekohľadu dokáže nočná obloha sprostredkovať hlboký pocit úžasu nad veľkosťou a poriadkom vesmíru.',
        ],
      },
    ],
    multimedia: [
      {
        id: 'mm-xmas-comp',
        kind: 'comparison',
        title: 'Hviezdy Zimného šesťuholníka v číslach',
        subtitle: 'Porovnanie jasností a vzdialeností',
        comparisonRows: [
          {
            parameter: 'Sírius (Alfa CMa)',
            leftLabel: 'Zdanlivá jasnosť',
            leftValue: '-1,46 mag (najjasnejšia)',
            rightLabel: 'Vzdialenosť',
            rightValue: '8,6 svetelného roka',
          },
          {
            parameter: 'Rigel (Beta Ori)',
            leftLabel: 'Spektrálny typ',
            leftValue: 'B8Ia (modrý superor)',
            rightLabel: 'Vzdialenosť',
            rightValue: 'cca 860 svetelných rokov',
          },
          {
            parameter: 'Betelgeuze (Alfa Ori)',
            leftLabel: 'Priemer',
            leftValue: '~700 až 900 priemerov Slnka',
            rightLabel: 'Stav vývoja',
            rightValue: 'Červený nadobor pred supernovou',
          },
        ],
      },
    ],
    seo: {
      seoTitle: 'Klenoty vianočnej nočnej oblohy | Observatórium Orion Arnutovce',
      metaDescription:
        'Ako spoznať Zimný šesťuholník, Sírius, Betelgeuze a Aldebaran počas štedrovečernej noci nad Spišom. Prehľad hviezd pre celú rodinu.',
      keywords: ['Zimný šesťuholník', 'Sírius', 'Betelgeuze', 'Rigel', 'Orion', 'vianočná obloha', 'Arnutovce'],
      canonicalUrl: 'https://observatorium-orion.sk/#magazin/clanok/hviezdy-vianocnej-noci-sirius-betelgeuze-a-aldebaran',
      ogImage: IMAGES.milkyWayEso,
      altText: 'Hviezdy Zimného šesťuholníka na nočnej oblohe',
    },
  },

  // 12. Dec 26, 2026 · vedecke-vyskumy
  {
    id: 'art-dec12-kolizia-andromeda-mliecna-cesta',
    slug: 'kolizia-galaxie-andromeda-s-mliecnou-cestou-simulacie',
    title: 'Budúca zrážka Galaxie Andromeda s Mliečnou cestou: Čo prezrádzajú najnovšie numerické simulácie a merania Gaia',
    categoryId: 'vedecke-vyskumy',
    heroImage: IMAGES.andromedaHubble,
    heroAlt: 'Špirálové ramená a žiariace jadro Galaxie Andromeda M31 z Hubblovho teleskopu',
    intro:
      'Zdanlivo nehybná nočná obloha skrýva gigantický gravitačný tanec. Naša najbližšia veľká susedná galaxia M31 v Androméde sa k Mliečnej ceste rúti rýchlosťou približne 110 kilometrov za sekundu. Najnovšie astrometrické dáta z misie ESA Gaia a superpočítačové simulácie spresňujú priebeh a časový harmonogram tejto kozmickej fúzie.',
    publishedAt: '2026-12-26',
    createdAt: '2026-12-26T10:00:00Z',
    author: 'Observatórium Orion',
    readTimeMinutes: 8,
    isFeatured: false,
    cardVariant: 'medium',
    manualTags: ['Vedecký objav', 'Najnovšie'],
    astronomicalObjects: ['Galaxia Andromeda (M31)', 'Mliečna cesta', 'M33', 'Misia Gaia', 'Milkomeda'],
    sourceOrganizations: ['ESA Gaia', 'NASA STScI'],
    verificationLevel: 'Vedecká hypotéza',
    verificationSummary:
      'Numerické simulácie N-telies a merania vlastného pohybu M31 z družice Gaia spresnili trajektóriu stretnutia za približne 4,5 až 5 miliárd rokov.',
    status: 'Publikované',
    archived: false,
    generatedByAi: false,
    approvedByAdmin: true,
    linkedEventSlugs: [],
    adminSourcesForReview: [
      {
        organization: 'ESA / Gaia Collaboration',
        title: 'Proper Motion of the Andromeda and Triangulum Galaxies',
        note: 'Dáta zverejnené v Astrophysical Journal o transverzálnej rýchlosti M31',
      },
    ],
    sections: [
      {
        id: 'and-sec-1',
        heading: 'Ako zmerať pohyb objektu vzdialeného 2,5 milióna svetelných rokov',
        paragraphs: [
          'Že sa galaxia M31 približuje v smere nášho zorného lúča, vieme vďaka modrému posunu jej spektrálnych čiar už vyše storočia. Dlho však zostávala neznáma jej bočná (transverzálna) rýchlosť – či pôjde o priamy čelný náraz, alebo tesné minutie.',
          'Až merania vesmírneho observatória Gaia a dlhodobé pozorovania Hubblovho teleskopu dokázali zmerať mikroskopický bočný posun hviezd v Androméde. Výsledok potvrdil, že za približne 4,5 miliardy rokov dôjde k nevyhnutnému priamemu kontaktu.',
        ],
      },
      {
        id: 'and-sec-2',
        heading: 'Prečo sa ani jedna hviezda nezrazí',
        paragraphs: [
          'Slovo „zrážka galaxií“ znie desivo, no realita je iná. Hviezdy v galaxiách sú od seba natoľko vzdialené, že pravdepodobnosť priameho nárazu dvoch hviezd je prakticky nulová. Ak by sme Slnko zmenšili na veľkosť pingpongovej loptičky, najbližšia hviezda Proxima Centauri by bola vzdialená vyše 1 100 kilometrov.',
          'Čo sa však zrazí v plnej sile, sú obrovské medzihviezdne mračná plynu a prachu. Rázové vlny stlačia plyn a spustia búrlivú vlnu tvorby nových hviezd (starburst). Obe špirálové galaxie sa gravitačne prepletú, vytvoria dlhé slapové chvosty a napokon splynú do jednej obrovskej eliptickej galaxie nazývanej „Milkomeda“.',
        ],
        inlineImage: {
          url: IMAGES.andromedaHubble,
          alt: 'Detail špirálových ramien a prachových pásov v M31',
          caption: 'Galaxia Andromeda obsahuje vyše bilióna hviezd – približne dvojnásobok Mliečnej cesty.',
        },
      },
      {
        id: 'and-sec-3',
        heading: 'Pohľad na Andromédu z Arnutoviec',
        paragraphs: [
          'V decembrových večeroch vrcholí M31 takmer priamo v nadhlavníku. V našom 130 mm reflektore pri 20 mm okulári (32,5×) vidno jasné eliptické jadro a dve sprievodné satelitné galaxie M32 a M110.',
        ],
      },
    ],
    multimedia: [
      {
        id: 'mm-and-timeline',
        kind: 'infographic',
        title: 'Časová os splynutia Mliečnej cesty a Andromédy',
        subtitle: 'Predpoveď superpočítačových modelov',
        metrics: [
          { label: 'Súčasný stav', value: 'Vzdialenosť 2,5 mil. ly', note: 'Približovanie 110 km/s' },
          { label: 'Prvé priblíženie', value: 'za ~4,0 mld. rokov', note: 'Deformácia špirálových ramien' },
          { label: 'Maximálne splynutie', value: 'za ~5,0 mld. rokov', note: 'Zlúčenie centrálnych čiernych dier' },
          { label: 'Výsledný objekt', value: 'Eliptická galaxia', note: 'Pokojná stará hviezdna populácia' },
        ],
      },
    ],
    seo: {
      seoTitle: 'Kolízia Andromédy s Mliečnou cestou: Simulácie | Observatórium Orion',
      metaDescription:
        'Ako sa zrazia Galaxia Andromeda a naša Mliečna cesta. Dáta z misie Gaia, počítačové simulácie a pohľad na M31 cez teleskop v Arnutovciach.',
      keywords: ['Galaxia Andromeda', 'M31', 'Mliečna cesta', 'kolízia galaxií', 'Gaia', 'astronómia', 'Arnutovce'],
      canonicalUrl: 'https://observatorium-orion.sk/#magazin/clanok/kolizia-galaxie-andromeda-s-mliecnou-cestou-simulacie',
      ogImage: IMAGES.andromedaHubble,
      altText: 'Galaxia Andromeda M31 z Hubblovho teleskopu',
    },
  },

  // 13. Dec 27, 2026 · cierne-diery (CRITICAL ID: art-sagittarius-a-eht)
  {
    id: 'art-sagittarius-a-eht',
    slug: 'obraz-ciernej-diery-sagittarius-a-pomocou-siete-eht',
    title: 'Supermasívna čierna diera Sagittarius A*: Ako globálna sieť rádioteleskopov EHT zachytila tieň horizontu udalostí',
    categoryId: 'cierne-diery',
    heroImage: 'https://cdn.eso.org/images/screen/eso2208-eht-mwa.jpg',
    heroAlt: 'Oranžový prstenec žiarenia a tieň čiernej diery Sagittarius A* v strede našej Galaxie',
    intro:
      'V samom srdci Mliečnej cesty, 27 000 svetelných rokov od Zeme, leží gravitačné monštrum s hmotnosťou vyše 4 miliónov našich Sĺnk. Globálna interferometrická sieť Event Horizon Telescope (EHT) premenila celú našu planétu na jeden virtuálny rádioteleskop a priniesla priamy historický obraz siluety a tieňa horizontu udalostí Mliečnej cesty.',
    publishedAt: '2026-12-27',
    createdAt: '2026-12-27T13:00:00Z',
    author: 'Observatórium Orion',
    readTimeMinutes: 9,
    isFeatured: false,
    cardVariant: 'large',
    manualTags: ['Vedecký objav', 'Odporúčané', 'Najnovšie'],
    astronomicalObjects: ['Sagittarius A*', 'Čierna diera', 'Horizont udalostí', 'Stred Mliečnej cesty', 'EHT'],
    sourceOrganizations: ['Event Horizon Telescope (EHT)', 'ESO'],
    verificationLevel: 'Potvrdený objav',
    verificationSummary:
      'Rádiová interferometria VLBI na vlnovej dĺžke 1,3 mm priamo potvrdila veľkosť tieňa horizontu udalostí v dokonalom súlade s Einsteinovou všeobecnou relativitou.',
    status: 'Publikované',
    archived: false,
    generatedByAi: false,
    approvedByAdmin: true,
    linkedEventSlugs: [],
    adminSourcesForReview: [
      {
        organization: 'Event Horizon Telescope (EHT) Collaboration',
        title: 'First Sagittarius A* Results: Shadow and Accretion Flow',
        note: 'Články I až VI v Astrophysical Journal Letters a snímka eso2208',
      },
    ],
    sections: [
      {
        id: 'sgr-sec-1',
        heading: 'Ako odfotografovať niečo, čo nepohlcuje žiadne svetlo',
        paragraphs: [
          'Čierna diera je podľa definície objekt, z ktorého vnútra nemôže uniknúť nič – ani fotóny svetla. To, čo sieť EHT v skutočnosti zachytila, nie je samotná čierna diera, ale žiariaci akrečný prstenec plazmy zohriatej na miliardy stupňov, rotujúcej tesne nad horizontom udalostí.',
          'V strede tohto prstenca sa nachádza tmavá oblasť: tieň čiernej diery vytvorený gravitačným ohybom svetelných lúčov. Rozmery tohto tieňa presne zodpovedajú hodnote, ktorú pre teleso s hmotnosťou 4,15 milióna hmotností Slnka predpovedala Einsteinova teória relativity.',
        ],
        calloutTitle: 'Fyzikálny míľnik',
        calloutText:
          'Uhlová veľkosť tieňa Sagittarius A* na oblohe je len okolo 50 mikrosekúnd – to je rovnaké, ako sa dívať na šišku položenú na povrchu Mesiaca zo Zeme.',
      },
      {
        id: 'sgr-sec-2',
        heading: 'Virtuálny teleskop veľkosti planéty Zem',
        paragraphs: [
          'Žiadny samostatný teleskop na Zemi nemá dostatočnú rozlišovaciu schopnosť na zachytenie takého drobného detailu. Vedci preto prepojili osem rádioteleskopov na celom svete – od observatória ALMA v Čile cez teleskop na Južnom póle až po Pico Veleta v Španielsku – pomocou techniky veľmi dlhej základne (VLBI).',
          'Atómové hodiny na každom stanovišti synchronizovali signál na zlomky milióntiny sekundy. Terabajty zaznamenaných dát sa následne zbiehali v superpočítačoch v Nemecku a USA, kde algoritmy zložili výsledný obraz.',
        ],
        inlineImage: {
          url: 'https://cdn.eso.org/images/screen/eso2208-eht-mwa.jpg',
          alt: 'Silueta a tieň horizontu udalostí Sagittarius A*',
          caption: 'Zachytený horizont udalostí Mliečnej cesty preukazuje dokonalú platnosť relativistickej fyziky.',
        },
      },
      {
        id: 'sgr-sec-3',
        heading: 'Význam pre modernú astrofyziku',
        paragraphs: [
          'Potvrdenie existencie supermasívnej čiernej diery v centre našej Galaxie definitívne uzavrelo desaťročia sporov o povahe neviditeľného objektu v Strelcovi. Pre Observatórium Orion je to stála pripomienka, že aj najextrémnejšie záhady vesmíru možno krok za krokom odhaliť prostredníctvom precíznej vedy.',
        ],
      },
    ],
    multimedia: [
      {
        id: 'mm-sgr-comp',
        kind: 'comparison',
        title: 'Porovnanie čiernych dier M87* a Sagittarius A*',
        subtitle: 'Dva historické tiene zachytené sieťou EHT',
        comparisonRows: [
          {
            parameter: 'Hmotnosť čiernej diery',
            leftLabel: 'Sagittarius A* (Naša galaxia)',
            leftValue: '4,15 milióna hmotností Slnka',
            rightLabel: 'M87* (Galaxia Virgo A)',
            rightValue: '6,5 miliardy hmotností Slnka',
          },
          {
            parameter: 'Vzdialenosť od Zeme',
            leftLabel: 'Sgr A*',
            leftValue: 'cca 27 000 svetelných rokov',
            rightLabel: 'M87*',
            rightValue: '55 miliónov svetelných rokov',
          },
          {
            parameter: 'Variabilita plazmy',
            leftLabel: 'Sgr A*',
            leftValue: 'Mení sa každých pár minút',
            rightLabel: 'M87*',
            rightValue: 'Stabilná v rámci dní až týždňov',
          },
        ],
      },
    ],
    seo: {
      seoTitle: 'Supermasívna čierna diera Sagittarius A* | Observatórium Orion',
      metaDescription:
        'Ako sieť EHT zachytila tieň horizontu udalostí čiernej diery Sagittarius A* v strede našej Mliečnej cesty. Relativita a merania rádioteleskopov.',
      keywords: ['Sagittarius A*', 'čierna diera', 'horizont udalostí', 'EHT', 'Mliečna cesta', 'astrofyzika', 'Arnutovce'],
      canonicalUrl: 'https://observatorium-orion.sk/#magazin/clanok/obraz-ciernej-diery-sagittarius-a-pomocou-siete-eht',
      ogImage: 'https://cdn.eso.org/images/screen/eso2208-eht-mwa.jpg',
      altText: 'Tieň čiernej diery Sagittarius A* zachytený sieťou EHT',
    },
  },

  // 14. Dec 28, 2026 · teleskopy-technika
  {
    id: 'art-dec14-temperacia-optiky-v-mraze',
    slug: 'priprava-pozorovacej-optiky-na-mraz-temperacia-a-rosny-bod',
    title: 'Zimné pozorovanie bez orosenia: Ako správne temperovať parabolické zrkadlo a chrániť okuláre pred námrazou',
    categoryId: 'teleskopy-technika',
    heroImage: IMAGES.telescopeLaSillaEso,
    heroAlt: 'Optika ďalekohľadu pripravená na nočné pozorovanie v mraze',
    intro:
      'Zimná nočná obloha ponúka najčistejší vzduch v roku, no prináša so sebou najväčšieho technického nepriateľa astronóma: teplotný šok, vnútornú turbulenciu tubusu a rosný bod. Ak vynesiete Newtonov reflektor z vykúrenej izby (+21 °C) na nočný mráz (-8 °C), neuvidíte v prvých desiatkach minút nič než rozmazané machule.',
    publishedAt: '2026-12-28',
    createdAt: '2026-12-28T11:00:00Z',
    author: 'Observatórium Orion',
    readTimeMinutes: 7,
    isFeatured: false,
    cardVariant: 'medium',
    manualTags: ['Najnovšie'],
    astronomicalObjects: ['Bresser Spica 130/650', 'Parabolické zrkadlo', 'Plössl okuláre', 'Rosný bod'],
    sourceOrganizations: ['Observatórium Orion'],
    verificationLevel: 'Pozorovanie a prax',
    verificationSummary:
      'Overené postupy chladenia optiky a predchádzania kondenzácie z praxe na dvore v Arnutovciach.',
    status: 'Publikované',
    archived: false,
    generatedByAi: false,
    approvedByAdmin: true,
    linkedEventSlugs: [],
    adminSourcesForReview: [
      {
        organization: 'Observatórium Orion',
        title: 'Manuál údržby a prevádzky optiky v zime',
        note: 'Praktické merania času chladenia 130 mm borosilikátového zrkadla',
      },
    ],
    sections: [
      {
        id: 'opt-sec-1',
        heading: 'Prečo sklo potrebuje čas na aklimatizáciu',
        paragraphs: [
          'Zrkadlo teleskopu je hrubý kus skla s významnou tepelnou kapacitou. Kým je jeho teplota vyššia než teplota okolitého vzduchu, priamo pred odraznou plochou sa vytvára tenká vrstvička zohriateho stúpajúceho vzduchu.',
          'Tento vzduch láme svetelné lúče nerovnomerne. Hviezdy sa v okulári namiesto ostrých bodiek javia ako vlniace sa medúzy. Pre 130 mm zrkadlo nášho teleskopu Bresser Spica je potrebných aspoň 35 až 45 minút pasívneho chladenia pred začatím vážneho pozorovania.',
        ],
      },
      {
        id: 'opt-sec-2',
        heading: 'Boj s rosným bodom a námrazou na sekundárnom zrkadle',
        paragraphs: [
          'Keď teplota povrchu optiky klesne pod teplotu rosného bodu, vzdušná vlhkosť začne okamžite kondenzovať na skle vo forme mikrokvapôčok alebo jemnej námrazy. Najzraniteľnejšie je sekundárne rovinné zrkadielko, ktoré má malú hrúbku a rýchlo vyžaruje teplo priamo do otvoreného vesmíru.',
          'Základnou ochranou je jednoduchá rosnica (predĺženie prednej časti tubusu z karimatky alebo plastu). Znižuje uhol vyžarovania tepla a udržiava sekundárne zrkadlo v bezpečí po celú noc bez potreby elektrického ohrevu.',
        ],
        inlineImage: {
          url: IMAGES.telescopeLaSillaEso,
          alt: 'Montáž a tubus ďalekohľadu pripravený v teréne',
          caption: 'Dobre vytemperovaný tubus s rosnicou zaručuje ostrý obraz aj pri teplotách hlboko pod nulou.',
        },
      },
      {
        id: 'opt-sec-3',
        heading: 'Zlaté pravidlá pre okuláre a návštevníkov',
        paragraphs: [
          'Okuláre nikdy nenechávajte voľne na odkladacej poličke statívu – majte ich vo vnútornom vrecku bundy, kde zostanú teplé. Pri pohľade do okulára nezadržiavajte dych nesprávne smerom k šošovke; vlhkosť z dychu okamžite zamrzne na očnej šošovke a vytvorí nepriehľadný mliečny film.',
        ],
      },
    ],
    multimedia: [
      {
        id: 'mm-opt-guide',
        kind: 'infographic',
        title: 'Časový harmonogram prípravy teleskopu v zime',
        subtitle: 'Kroky pre dokonalý obraz v Arnutovciach',
        metrics: [
          { label: 'Vynesenie tubusu', value: '45 minút vopred', note: 'Otvorený kryt zrkadla' },
          { label: 'Uloženie okulárov', value: 'Teplé vrecko', note: 'Zabránenie zamrznutiu dychu' },
          { label: 'Inštalácia rosnice', value: 'Predĺženie o 1,5× priemer', note: 'Ochrana sekundárneho zrkadla' },
          { label: 'Návrat do tepla', value: 'Zakrytý tubus', note: 'Pomalé vysychanie bez utierania optiky' },
        ],
      },
    ],
    seo: {
      seoTitle: 'Zimné pozorovanie a temperácia optiky | Observatórium Orion',
      metaDescription:
        'Ako správne pripraviť teleskop a okuláre na zimný mráz. Temperácia parabolického zrkadla, ochrana pred rosným bodom a prax v Arnutovciach.',
      keywords: ['temperácia optiky', 'teleskop v zime', 'rosný bod', 'Bresser Spica 130/650', 'parabolické zrkadlo', 'Arnutovce'],
      canonicalUrl: 'https://observatorium-orion.sk/#magazin/clanok/priprava-pozorovacej-optiky-na-mraz-temperacia-a-rosny-bod',
      ogImage: IMAGES.telescopeLaSillaEso,
      altText: 'Príprava optiky teleskopu na zimné pozorovanie',
    },
  },

  // 15. Dec 30, 2026 · historia-astronomie
  {
    id: 'art-dec15-charles-messier-katalog',
    slug: 'od-charlesa-messiera-po-moderny-astronomicky-atlas',
    title: 'Od lovca komét k základom modernej astronómie: Ako Charles Messier vytvoril najslávnejší zoznam hmlovín',
    categoryId: 'historia-astronomie',
    heroImage: IMAGES.whirlpoolHubble,
    heroAlt: 'Špirálová galaxia Vírivka M51 v Poľovných psoch z Hubblovho teleskopu',
    intro:
      'Parížsky astronóm 18. storočia Charles Messier nechcel objavovať hmloviny ani cudzie galaxie. Bol vášnivým lovcom komét a vtedajší kráľ Ľudovít XV. ho prezýval „fretka komét“. Aby pri nočnom prehľadávaní oblohy nestrácal čas hmlistými obláčikmi, ktoré sa na rozdiel od komét nepohybovali, začal si ich starostlivo zapisovať. Vytvoril tak najobľúbenejší katalóg objektov v dejinách astronómie.',
    publishedAt: '2026-12-30',
    createdAt: '2026-12-30T10:30:00Z',
    author: 'Observatórium Orion',
    readTimeMinutes: 7,
    isFeatured: false,
    cardVariant: 'medium',
    manualTags: ['Najnovšie'],
    astronomicalObjects: ['Messierov katalóg', 'M1', 'M31', 'M42', 'M51', 'Charles Messier'],
    sourceOrganizations: ['Académie des Sciences', 'Observatórium Orion'],
    verificationLevel: 'Potvrdený objav',
    verificationSummary:
      'Historické publikácie Mémoires de l Académie Royale des Sciences (1771 – 1784) presne dokumentujú zoznam 110 objektov Messierovho katalógu.',
    status: 'Publikované',
    archived: false,
    generatedByAi: false,
    approvedByAdmin: true,
    linkedEventSlugs: [],
    adminSourcesForReview: [
      {
        organization: 'Académie Royale des Sciences / Messier Archive',
        title: 'Catalogue des Nébuleuses et des Amas d Étoiles',
        note: 'Pôvodné zápisy z observatória v Hôtel de Cluny v Paríži',
      },
    ],
    sections: [
      {
        id: 'mes-sec-1',
        heading: 'Hľadanie kométy Halley a prvý záznam M1',
        paragraphs: [
          'V roku 1758 Messier očakával návrat Halleyovej kométy. Počas prehliadky súhvezdia Býka narazil na slabý hmlistý objekt bez vlastného pohybu. Bol to pozostatok supernovy z roku 1054, ktorý zapísal pod číslom 1. Tak sa zrodil katalóg M1 až M110.',
          'Messier používal refraktory a zrkadlové ďalekohľady s priemerom objektívov medzi 50 až 190 mm s vtedajšou nedokonalou optikou. To znamená, že prakticky každý objekt z jeho katalógu je dnes pohodlne viditeľný v našom 130 mm Newtonovom reflektore Bresser Spica!',
        ],
      },
      {
        id: 'mes-sec-2',
        heading: 'Neuveriteľná pestrosť objektov',
        paragraphs: [
          'Hoci Messier videl všetky objekty iba ako rôzne formy „hmlovín bez hviezd“, moderná astronómia odhalila, že jeho zoznam zahŕňa tie najrozmanitejšie štruktúry vo vesmíre:',
          '1. Pozostatky supernov (M1 v Býkovi).',
          '2. Otvorené hviezdokopy (M45 Plejády).',
          '3. Žiarivé emisné hmloviny (M42 v Orióne).',
          '4. Guľové hviezdokopy s miliónmi starých hviezd (M13 v Herkulovi).',
          '5. Samostatné cudzie ostrovy hviezd – galaxie (M31 v Androméde, M51 Vírivka).',
        ],
        inlineImage: {
          url: IMAGES.whirlpoolHubble,
          alt: 'Špirálová galaxia Vírivka M51',
          caption: 'Galaxia M51 bola prvým objektom, na ktorom lord Rosse v roku 1845 rozpoznal špirálovú štruktúru.',
        },
      },
      {
        id: 'mes-sec-3',
        heading: 'Messierov maratón a inšpirácia pre Arnutovce',
        paragraphs: [
          'Každoročne v marci sa amatérski astronómovia na celom svete pokúšajú o tzv. Messierov maratón – vidieť všetkých 110 objektov za jedinú noc od západu po východ Slnka. Aj na našom dvore v Arnutovciach je Messierov zoznam základnou osnovou pre vzdelávanie návštevníkov.',
        ],
      },
    ],
    multimedia: [
      {
        id: 'mm-mes-comp',
        kind: 'comparison',
        title: 'Rozdelenie objektov v Messierovom katalógu',
        subtitle: 'Čo v skutočnosti Messier zapísal',
        comparisonRows: [
          {
            parameter: 'Galaxie (M31, M51, M81...)',
            leftLabel: 'Počet objektov',
            leftValue: '40 galaxií',
            rightLabel: 'Pôvodná predstava',
            rightValue: '„Hmloviny z plynnej látky“',
          },
          {
            parameter: 'Guľové hviezdokopy (M13, M15...)',
            leftLabel: 'Počet objektov',
            leftValue: '29 guľových hviezdokôp',
            rightLabel: 'Pôvodná predstava',
            rightValue: 'Husté hmlisté jadrá',
          },
          {
            parameter: 'Otvorené hviezdokopy a difúzne hmloviny',
            leftLabel: 'Počet objektov',
            leftValue: '37 hviezdokôp a hmlovín',
            rightLabel: 'Pôvodná predstava',
            rightValue: 'Zhluky mladých hviezd',
          },
        ],
      },
    ],
    seo: {
      seoTitle: 'História Messierovho katalógu hmlovín | Observatórium Orion',
      metaDescription:
        'Ako Charles Messier vytvoril najslávnejší katalóg hmlovín a galaxií. Od hľadania komét k základom modernej vizuálnej astronómie.',
      keywords: ['Charles Messier', 'Messierov katalóg', 'M1', 'M31', 'M42', 'M51', 'história astronómie', 'Arnutovce'],
      canonicalUrl: 'https://observatorium-orion.sk/#magazin/clanok/od-charlesa-messiera-po-moderny-astronomicky-atlas',
      ogImage: IMAGES.whirlpoolHubble,
      altText: 'Špirálová galaxia M51 z Messierovho katalógu',
    },
  },

  // 16. Dec 31, 2026 · zo-zivota-orionu (LEAD ARTICLE / isFeatured: true)
  {
    id: 'art-dec16-bilancia-2026-vyhlad-2027',
    slug: 'astronomicka-bilancia-roka-2026-a-vyhlad-na-rok-2027',
    title: 'Astronomická bilancia roka 2026 a očakávané úkazy roka 2027: Pohľad spod nočnej oblohy v Arnutovciach',
    categoryId: 'zo-zivota-orionu',
    heroImage: IMAGES.telescopeDuoEso,
    heroAlt: 'Teleskopy zamerané na nočnú oblohu a Mliečnu cestu počas silvestrovskej noci',
    intro:
      'Posledná noc roka je v Arnutovciach časom vďaky: za desiatky priezračných nocí, za hodiny strávené pri okulári nášho teleskopu Bresser Spica 130/650 EQ3 a najmä za stretnutia s vami – zvedavými návštevníkmi, deťmi a milovníkmi vesmíru, ktorí ste s nami zdieľali úžas pri pohľade na prstence Saturna, krátery Mesiaca a hmlovinu v Orióne. Zhrňme si najkrajšie momenty roka 2026 a pozrime sa, aké nebeské divadlá nám vesmír pripraví v roku 2027.',
    publishedAt: '2026-12-31',
    createdAt: '2026-12-31T14:00:00Z',
    author: 'Observatórium Orion',
    readTimeMinutes: 8,
    isFeatured: true, // HIGHLIGHTED LEAD ARTICLE ON MAIN BLOG
    cardVariant: 'large',
    manualTags: ['Najnovšie', 'Odporúčané'],
    astronomicalObjects: ['Observatórium Orion', 'Bresser Spica 130/650 EQ3', 'Arnutovce', 'Spiš', 'Posledná hviezda'],
    sourceOrganizations: ['Observatórium Orion'],
    verificationLevel: 'Pozorovanie a prax',
    verificationSummary:
      'Pozorovateľský sumár a štatistiky verejných pozorovaní uskutočnených v roku 2026 v Arnutovciach.',
    status: 'Publikované',
    archived: false,
    generatedByAi: false,
    approvedByAdmin: true,
    linkedEventSlugs: ['opozicia-jupitera-v-blizencoch-2027'],
    adminSourcesForReview: [
      {
        organization: 'Observatórium Orion',
        title: 'Výročná správa pozorovaní 2026',
        note: 'Štatistiky jasných nocí, návštevnosti a vzdelávacích programov',
      },
    ],
    sections: [
      {
        id: 'rev-sec-1',
        heading: 'Rok 2026: Keď sa dvor v Arnutovciach stal oknom do vesmíru',
        paragraphs: [
          'Tento rok bol pre naše malé rodinné observatórium prelomový. Spustili sme plnohodnotný Astronomický magazín a Encyklopédiu s cieľom prinášať overené vedecké fakty v zrozumiteľnej a vizuálne pútavej forme. Žiadne bulvárne senzácie, ale poctivá astronómia overená observatóriami ESO, NASA a ESA.',
          'Na našom dvore v Hornádskej kotline sme počas viac ako 70 jasných nocí privítali desiatky návštevníkov. Pre mnohých to bol vôbec prvý zážitok v živote, kedy videli Jupiter s jeho mesiacmi alebo strieborný závoj hmloviny M42 na vlastné oči cez skutočné parabolické zrkadlo.',
        ],
      },
      {
        id: 'rev-sec-2',
        heading: 'Technická výbava a projekt Posledná hviezda',
        paragraphs: [
          'Základným pilierom našej pozorovacej práce zostáva Newtonov reflektor Bresser Spica 130/650 na rovníkovej montáži EQ3. Vďaka ohniskovej vzdialenosti 650 mm a svetelnosti f/5 ponúka ideálny kompromis: dostatočne široké zorné pole na rozptýlené hmloviny a hviezdokopy, a zároveň ostrosť na planéty.',
          'V rámci iniciatívy Posledná hviezda pokračujeme v osvete o ochrane nočného životného prostredia a boji proti svetelnému znečisteniu. Spiš a Slovenský raj stále ponúkajú vzácne tmavú oblohu, no musíme ju chrániť pred neuváženým a neefektívnym svietením.',
        ],
        inlineImage: {
          url: IMAGES.telescopeDuoEso,
          alt: 'Teleskop a nočná obloha v Arnutovciach',
          caption: 'Nočné ticho v Arnutovciach poskytuje priestor na rozjímanie a spoznávanie tajomstiev kozmu.',
        },
      },
      {
        id: 'rev-sec-3',
        heading: 'Na čo sa môžeme tešiť v roku 2027',
        paragraphs: [
          'Už v januári 2027 nás čaká vrchol opozície Jupitera v Blížencoch, kedy bude planéta najvyššie nad obzorom a ponúkne famózne detaily oblačných vírov.',
          'Na jar privítame galaxie v Panne a Levovi, v lete tradičné maximum Perzeíd pod letnou Mliečnou cestou a na jeseň ďalšie novinky z vesmírnych misií. Dvere nášho observatória v Arnutovciach zostávajú otvorené pre každého, kto túži zdvihnúť zrak k hviezdam.',
        ],
      },
    ],
    multimedia: [
      {
        id: 'mm-rev-stats',
        kind: 'infographic',
        title: 'Bilancia Observatória Orion za rok 2026',
        subtitle: 'Naša činnosť v číslach',
        metrics: [
          { label: 'Jasných pozorovacích nocí', value: '74 nocí', note: 'Využitých na pozorovanie' },
          { label: 'Publikovaných odborných článkov', value: '16 článkov', note: 'Kompletná decembrová séria' },
          { label: 'Pozorovaných objektov Messiera', value: '62 objektov', note: 'Zdvora v Arnutovciach' },
          { label: 'Kvalita nočnej oblohy', value: 'Bortle 4', note: 'SQM 21,2 mag/arcsec²' },
        ],
      },
    ],
    seo: {
      seoTitle: 'Astronomická bilancia roka 2026 a výhľad na rok 2027 | Observatórium Orion',
      metaDescription:
        'Výročná správa a bilancia pozorovaní v Observatóriu Orion v Arnutovciach za rok 2026. Zážitky pri ďalekohľade a očakávané úkazy roka 2027.',
      keywords: ['Observatórium Orion', 'Arnutovce', 'bilancia 2026', 'výhľad 2027', 'Bresser Spica 130/650', 'astronómia na Spiši'],
      canonicalUrl: 'https://observatorium-orion.sk/#magazin/clanok/astronomicka-bilancia-roka-2026-a-vyhlad-na-rok-2027',
      ogImage: IMAGES.telescopeDuoEso,
      altText: 'Teleskopy a hviezdna nočná obloha v Observatóriu Orion Arnutovce',
    },
  },

  // Retain unapproved draft for test verification invariant (never appears in sitemap or public feed)
  {
    id: 'art-new-01-newtonov-teleskop',
    slug: 'ako-funguje-newtonov-teleskop-princip-optiky-a-zrkadiel',
    title: 'Ako funguje Newtonov teleskop: Princíp zrkadiel, svetelnosť, ohnisková vzdialenosť, zväčšenie a praktické možnosti 130 mm reflektora',
    categoryId: 'teleskopy-technika',
    heroImage: IMAGES.telescopeLaSillaEso,
    heroAlt: 'Optika a tubus zrkadlového ďalekohľadu typu Newton na paralaktickej montáži',
    intro: 'V roku 1668 zostrojil sir Isaac Newton prístroj, ktorý natrvalo zmenil spôsob, akým ľudstvo skúma hlbiny vesmíru. Odpoveďou na nedokonalosti vtedajších šošovkových ďalekohľadov bol zrkadlový teleskop – reflektor. Nahradením skleneného objektívu lešteným parabolickým zrkadlom Newton elegantne vyriešil chromatickú vadu, ktorá deformovala obrazy hviezd farebnými lemami. V tomto podrobnom technickom sprievodcovi sa pozrieme na fyzikálne princípy odrazu svetla, význam ohniskovej vzdialenosti a svetelnosti f/5, matematiku výpočtu zväčšenia a výstupnej pupily, ako aj na praktické skúsenosti s obsluhou 130 mm teleskopu Bresser Spica na pozorovacom stanovišti Observatória Orion v Arnutovciach.',
    publishedAt: '2026-11-01',
    createdAt: '2026-11-01T08:00:00Z',
    author: 'Observatórium Orion',
    readTimeMinutes: 8,
    isFeatured: false,
    cardVariant: 'medium',
    manualTags: ['Odporúčané'],
    astronomicalObjects: ['Newtonov teleskop', 'Bresser Spica 130/650', 'Parabolické zrkadlo', 'Optika'],
    sourceOrganizations: ['Observatórium Orion', 'ESO', 'Royal Astronomical Society'],
    verificationLevel: 'Pozorovanie a prax',
    verificationSummary: 'Optické výpočty, geometria odrazu svetla, kolimácia a praktická verifikácia 130 mm Newtonovho reflektora na dvore v Arnutovciach.',
    status: 'Čaká na schválenie',
    archived: false,
    generatedByAi: true,
    approvedByAdmin: false,
    linkedEventSlugs: [],
    adminSourcesForReview: [
      {
        organization: 'European Southern Observatory (ESO)',
        title: 'Telescope Optics and Instrumentation Guidelines',
        note: 'Fyzikálne princípy odrazu svetla na zrkadlách a eliminácia aberácií',
        url: 'https://www.eso.org/public/teles-instr/',
        verifiedAt: '2026-12-09',
      },
      {
        organization: 'NASA Goddard Space Flight Center',
        title: 'Optics and Optical Physics Fundamentals',
        note: 'Geometrická optika, rozlišovacia schopnosť a difrakčné limity apertúr',
        url: 'https://science.nasa.gov/',
        verifiedAt: '2026-12-09',
      },
      {
        organization: 'Royal Astronomical Society',
        title: 'Newtonian Reflector Historical Development Archive',
        note: 'Historické dokumenty prvého Newtonovho reflektora z roku 1668',
        url: 'https://ras.ac.uk/',
        verifiedAt: '2026-12-09',
      },
    ],
    sections: [
      {
        id: 'new1-sec-1',
        heading: 'Od farebnej chyby šošoviek k revolúcii zrkadiel',
        paragraphs: [
          'V prvej polovici 17. storočia dominovali astronómii šošovkové ďalekohľady – refraktory. Keď biele svetlo prechádza jednoduchou sklenenou šošovkou, dochádza k disperzii: svetlo rôznych vlnových dĺžok sa láme pod odlišnými uhlami, pretože index lomu skla závisí od farby svetla. Modré lúče majú kratšiu ohniskovú vzdialenosť než lúče červené. Výsledkom bola výrazná chromatická aberácia, ktorá obklopovala jasné objekty rušivým fialovomodrým závojom. Astronómovia sa snažili chybu potlačiť stavaním extrémne dlhých tubusov s ohniskami dlhými desiatky metrov, čo však viedlo k ťažkopádnym a nepoužiteľným konštrukciám.',
          'Isaac Newton prišiel s geniálnym riešením: zákon odrazu svetla nezávisí od vlnovej dĺžky. Uhol odrazu sa pre všetky farby rovná uhlu dopadu. Nahradením objektívu dutým zakriveným zrkadlom vyrobil v roku 1668 prvý funkčný reflektor. Namiesto drahých skiel s vysokou čistotou použil zliatinu medi a cínu (speculum metal). Newtonov koncept otvoril cestu k stavbe moderných obrovských teleskopov, pretože zrkadlo možno na rozdiel od šošovky podoprieť po celej zadnej ploche, čo eliminuje priehyb optiky pod vlastnou tiažou.',
        ],
        calloutTitle: 'Zákon odrazu svetla',
        calloutText: 'Na rozdiel od lomu svetla v skle je odraz na zrkadlovom povrchu achromatický – všetky vlnové dĺžky viditeľného spektra sa odrážajú pod identickým uhlom bez vzniku farebnej chyby.',
      },
      {
        id: 'new1-sec-2',
        heading: 'Optická schéma: Primárne parabolické a sekundárne rovinné zrkadlo',
        paragraphs: [
          'Klasický Newtonov ďalekohľad sa skladá z dvoch kľúčových optických prvkov. Na samom dne otvoreného tubusu sa nachádza primárne zrkadlo. U moderných kvalitných teleskopov má jeho povrch presný tvar rotačného paraboloidu. Parabolický profil zaručuje, že všetky rovnobežné svetelné lúče prichádzajúce z nekonečna sa po odraze zbiehajú do jediného ohniska bez sférickej aberácie, ktorou by trpelo jednoduchšie guľové (sférické) zrkadlo.',
          'Pred dosiahnutím primárneho ohniska je v hornej časti tubusu umiestnené sekundárne zrkadielko. Má rovinný eliptický tvar a je naklonené pod uhlom presne 45 stupňov voči optickej osi. Jeho jedinou úlohou je odkloniť zbiehajúci sa kužeľ svetelných lúčov do pravého uhla smerom do boku tubusu, kde sa nachádza okulárový výťah. Pozorovateľ sa tak díva z boku v hornej časti teleskopu, čo je obrovská ergonomická výhoda. Sekundárne zrkadlo je uchytené v centrálnom držiaku s tenkými ramenami – tzv. pavúku. Difrakcia svetla na týchto ramenách vytvára charakteristické štyri hviezdicovité lúče okolo jasných hviezd, ktoré poznáme z astrofotografií.',
        ],
        inlineImage: {
          url: IMAGES.telescopeLaSillaEso,
          alt: 'Zrkadlový teleskop pripravený na pozorovanie',
          caption: 'Optická schéma Newtonovho teleskopu: primárne zrkadlo na dne tubusu a sekundárne 45° zrkadielko pri okulárovom výťahu.',
        },
      },
      {
        id: 'new1-sec-3',
        heading: 'Apertúra, ohnisková vzdialenosť a svetelnosť f/5 v praxi',
        paragraphs: [
          'Dva základné parametre každého teleskopu sú priemer primárneho zrkadla (apertúra D) a jeho ohnisková vzdialenosť (F). U nášho teleskopu Bresser Spica je priemer primárneho zrkadla 130 mm a ohnisková vzdialenosť 650 mm. Pomer týchto dvoch hodnôt definuje svetelnosť teleskopu: N = F / D = 650 / 130 = 5. Tento prístroj má teda svetelnosť f/5.',
          'Svetelnosť f/5 zaraďuje teleskop medzi tzv. „rýchle“ alebo svetelné sústavy. Pre vizuálne pozorovanie to znamená schopnosť zobraziť široké skutočné zorné pole oblohy pri použití štandardných okulárov, čo je ideálne pre rozmerné objekty ako hmlovina v Orióne (M42), galaxia v Androméde (M31) či otvorené hviezdokopy v Býkovi a Povozníkovi. Svetelná parabola však vyžaduje precíznu optickú výrobu, pretože pri okrajoch širokého zorného poľa sa prejavuje koma – optická vada spôsobujúca, že bodové hviezdy na okraji poľa nadobúdajú tvar malých kométových chvostíkov.',
        ],
      },
      {
        id: 'new1-sec-4',
        heading: 'Matematika zväčšenia a význam výstupnej pupily',
        paragraphs: [
          'Bežným mýtom medzi laikmi je predstava, že kvalita teleskopu sa meria jeho zväčšením. V astronómii je pritom primárnou úlohou zber svetla, nie nafukovanie obrazu. Samotný teleskop žiadne pevné zväčšenie nemá; zväčšenie Z vzniká kombináciou ohniska teleskopu F a ohniskovej vzdialenosti použitého okulára f_okulár podľa vzorca: Z = F / f_okulár.',
          'Pri ohnisku 650 mm poskytujú bežné okuláre nasledujúce parametre: 20 mm okulár vytvára zväčšenie 32,5× a výstupnú pupilu 4,0 mm (ideálne široké pole a maximálny jas na slabé hmloviny). 10 mm okulár poskytuje zväčšenie 65× a výstupnú pupilu 2,0 mm (optimálne na guľové hviezdokopy a disk Jupitera). Krátky 4 mm okulár dosahuje zväčšenie 162,5× s výstupnou pupilou 0,8 mm. Výstupná pupila (priemer svetelného zväzku vystupujúceho z okulára) sa počíta ako d_vp = D / Z = f_okulár / N. Nikdy by nemala klesnúť pod 0,5 mm, pretože potom sa obraz stáva tmavým, neostrým a limitovaným očnými defektmi pozorovateľa.',
        ],
      },
      {
        id: 'new1-sec-5',
        heading: 'Kolimácia, temperácia a reálne limity 130 mm zrkadla',
        paragraphs: [
          'Aby zrkadlový teleskop podával špičkový obraz, vyžaduje pravidelnú údržbu: kolimáciu. Ide o presné mechanické nastavenie sklonu primárneho a sekundárneho zrkadla tak, aby ich optické osi ležali v identickej priamke a prechádzali presne stredom okulárového výťahu. Pri svetelnosti f/5 spôsobuje aj milimetrová odchýlka rozostrenie obrazu a asymetrické deformácie hviezd. Kolimáciu overujeme laserovým kolimátorom alebo priamo na skutočnej jasnej hviezde pri vysokom zväčšení.',
          'Druhým kľúčovým faktorom je temperácia. Sklenené zrkadlo má svoju tepelnú kapacitu. Ak teleskop vynesiete z vyhriateho domu (+21 °C) na zimný dvor v Arnutovciach (-5 °C), teplé sklo vytvára pred povrchom víriaci vzduchový vankúš, ktorý úplne znehodnotí jemné detaily. Je nevyhnutné nechať prístroj 35 až 45 minút aklimatizovať. Teoretické difrakčné rozlíšenie 130 mm apertúry podľa Dawesovho kritéria je R = 116 / 130 ≈ 0,89 oblúkovej sekundy a hraničná magnitúda dosahuje približne 13,3 mag. Skutočné pozorovateľné detaily však vždy zásadne závisia od pokojnosti atmosféry (seeing), úrovne svetelného znečistenia a trpezlivosti oka.',
        ],
      },
      {
        id: 'new1-sec-6',
        heading: 'Zhrnutie a odporúčania pre pozorovateľov v Arnutovciach',
        paragraphs: [
          'Newtonov reflektor s priemerom 130 mm predstavuje zlatú strednú cestu pre amatérsku astronómiu. Poskytuje dostatočný zber svetla na pozorovanie desiatok objektov Messierovho katalógu, jasných komét, mesačných brázd a pásov na Jupiteri, pričom si zachováva nízku hmotnosť a jednoduchú prenosnosť. Rešpektovaním zákonov fyziky – dôkladnou temperáciou, presnou kolimáciou a voľbou primeraného zväčšenia – premeníte tento optický prístroj na spoľahlivé okno do hlbokého vesmíru.',
        ],
      },
    ],
    multimedia: [
      {
        id: 'mm-new1-metrics',
        kind: 'infographic',
        title: 'Optické parametre Newtonovho reflektora 130/650',
        subtitle: 'Fyzikálne a pozorovacie charakteristiky teleskopu',
        metrics: [
          {
            label: 'Apertúra primárneho zrkadla',
            value: '130 mm',
            note: 'Zberná plocha 345× väčšia než oko',
          },
          { label: 'Ohnisková vzdialenosť', value: '650 mm', note: 'Svetelnosť f/5' },
          {
            label: 'Teoretické rozlíšenie (Dawes)',
            value: '0,89"',
            note: 'Limit rozlíšenia tesných dvojhviezd',
          },
          { label: 'Odporúčané zväčšenie', value: '32,5× až 162,5×', note: 'Podľa seeingu a typu objektu' },
        ],
      },
    ],
    seo: {
      seoTitle: 'Ako funguje Newtonov teleskop | Observatórium Orion',
      metaDescription: 'Kompletný sprievodca optikou Newtonovho teleskopu: primárne parabolické zrkadlo, svetelnosť f/5, výpočet zväčšenia, kolimácia a prax v Arnutovciach.',
      keywords: [
        'Newtonov teleskop',
        'optika',
        'zrkadlový ďalekohľad',
        'Bresser Spica 130/650',
        'kolimácia',
        'výstupná pupila',
        'Arnutovce',
      ],
      canonicalUrl: 'https://observatorium-orion.sk/#magazin/clanok/ako-funguje-newtonov-teleskop-princip-optiky-a-zrkadiel',
      ogImage: IMAGES.telescopeLaSillaEso,
      altText: 'Optika zrkadlového teleskopu Newton pod hviezdnou oblohou',
    },
  },
  {
    id: 'art-new-02-velka-hmlovina-m42',
    slug: 'velka-hmlovina-v-orione-m42-vznik-hviezd-a-trapez',
    title: 'Veľká hmlovina v Orióne M42: Vznik hviezd, štruktúra hmloviny, Trapez a možnosti pozorovania amatérskym teleskopom',
    categoryId: 'hviezdy-hmloviny-galaxie',
    heroImage: IMAGES.orionHubble,
    heroAlt: 'Emisná hmlovina M42 v Orióne s ionizovaným plynom a centrálnou hviezdokopou Trapez',
    intro: 'V meči mýtického nebeského lovca Oriona žiari jeden z najpozoruhodnejších klenotov nočnej oblohy: Veľká hmlovina v Orióne (Messier 42, NGC 1976). Vo vzdialenosti približne 1 344 svetelných rokov od Zeme predstavuje najbližšiu masívnu hviezdnu pôrodnicu, kde sa priamo pred našimi zrakmi rodia stovky nových sĺnk a formujú sa zárodky budúcich planetárnych systémov. Tento podrobný astrofyzikálny rozbor vysvetľuje procesy ionizácie medzihviezdneho vodíka, dynamiku žiarenia štvorhviezdy Trapez, fenomén protoplanetárnych diskov zachytených Hubblovým vesmírnym teleskopom, ako aj zásadný rozdiel medzi farebnými astronomickými snímkami a skutočným vizuálnym zážitkom pri okulári amatérskeho teleskopu na dvore v Arnutovciach.',
    publishedAt: '2026-11-05',
    createdAt: '2026-11-05T09:00:00Z',
    author: 'Observatórium Orion',
    readTimeMinutes: 8,
    isFeatured: false,
    cardVariant: 'medium',
    manualTags: ['Odporúčané'],
    astronomicalObjects: ['M42', 'NGC 1976', 'Trapez', 'Theta1 Orionis', 'Orion', 'Proplydy'],
    sourceOrganizations: ['NASA', 'ESA', 'Hubble Heritage Team'],
    verificationLevel: 'Potvrdený objav',
    verificationSummary: 'Spektroskopické analýzy, astrometria VLBA a snímky HST potvrdzujúce dynamiku ionizácie a vznik proplydov v mračne OMC-1.',
    status: 'Čaká na schválenie',
    archived: false,
    generatedByAi: true,
    approvedByAdmin: false,
    linkedEventSlugs: [],
    adminSourcesForReview: [
      {
        organization: 'NASA / ESA Hubble Space Telescope',
        title: 'Hubble’s Sharpest View of the Orion Nebula (M42)',
        note: 'Vysoké rozlíšenie mozaiky prístrojov ACS a WFPC2 potvrdzujúce štruktúru rázových vĺn',
        url: 'https://esahubble.org/images/heic0601a/',
        verifiedAt: '2026-12-09',
      },
      {
        organization: 'European Southern Observatory (ESO)',
        title: 'VLT and ALMA Surveys of the Orion Molecular Cloud',
        note: 'Pozorovanie hviezdnych zárodkov a chladného prachu v submilimetrovom spektre',
        url: 'https://www.eso.org/public/news/eso1701/',
        verifiedAt: '2026-12-09',
      },
      {
        organization: 'The Astrophysical Journal',
        title: 'Structure and Kinematics of the Orion Nebula and Protoplanetary Disks',
        note: 'Recenzovaná štúdia fotoevaporácie a spektroskopických profilov H-alfa a O III',
        url: 'https://iopscience.iop.org/journal/0004-637X',
        verifiedAt: '2026-12-09',
      },
    ],
    sections: [
      {
        id: 'new2-sec-1',
        heading: 'Poloha, vzdialenosť a architektúra molekulového mračna',
        paragraphs: [
          'Veľká hmlovina v Orióne leží priamo pod pásom Oriona v oblasti nazývanej Meč Oriona. Na tmavej oblohe je pozorovateľná už voľným okom ako mierne rozostrená hmlistá škvrnka štvrtej magnitúdy (~4,0 mag) a v bežnom triédri odhaľuje svoj charakteristický vejárovitý tvar. Moderné astrometrické merania z rádioteleskopickej siete VLBA a družice Gaia spresnili jej vzdialenosť na 1 344 ± 20 svetelných rokov (približne 412 parsekov).',
          'Viditeľná hmlovina M42 je v skutočnosti iba osvetlenou povrchovou dutinou na prednom okraji gigantického komplexu chladného plynu a prachu – Orion Molecular Cloud 1 (OMC-1). Tento kolosálny rezervoár surového materiálu sa rozprestiera cez celé súhvezdie a obsahuje dostatok hmoty na vytvorenie desiatok tisícov hviezd. Samotná ionizovaná dutina M42 má priemer približne 24 svetelných rokov a jej celková hmota plynu a prachu presahuje 2 000 hmotností nášho Slnka.',
        ],
      },
      {
        id: 'new2-sec-2',
        heading: 'Astrofyzika emisie: Fluorescencia vodíka a zakázané čiary kyslíka',
        paragraphs: [
          'Prečo hmlovina svieti? M42 patrí medzi emisné hmloviny – presnejšie difúzne oblasti H II. Medzihviezdny plyn v hmlovine pozostáva z 90 % z vodíka, necelých 10 % z hélia a stopového množstva ťažších prvkov ako kyslík, dusík a uhlík. Plyn nesvieti sám od seba; funguje ako gigantická kozmická fluorescenčná výbojka budená žiarením mladých hviezd.',
          'Keď extrémne energetické ultrafialové fotóny s vlnovou dĺžkou pod 91,2 nanometrov (lymanovská hranica) narazia do atómov neutrálneho vodíka, odtrhnú ich elektróny – plyn sa ionizuje. Voľné elektróny sa po čase opäť rekombinujú s protónmi. Pri kaskádovitom prechode elektrónu na nižšie energetické hladiny atóm vyžiari fotón s presne definovanou energiou. Prechod z tretej na druhú hladinu vytvára žiarivú červenú čiaru vodíka H-alfa na vlnovej dĺžke 656,3 nm. Druhým zdrojom svetla sú zakázané čiary dvakrát ionizovaného kyslíka [O III] na vlnových dĺžkach 495,9 nm a 500,7 nm, ktoré vytvárajú charakteristický tyrkysovomodrý až zelenkavý opar vo vnútri hmloviny.',
        ],
        calloutTitle: 'Zakázané čiary [O III]',
        calloutText: 'Tieto spektrálne čiary kyslíka nemôžu vzniknúť v pozemských laboratóriách, pretože vyžadujú extrémne riedke vákuum, kde atóm v metastabilnom stave neruší žiadna zrážka s inou časticou po celé desiatky sekúnd.',
      },
      {
        id: 'new2-sec-3',
        heading: 'Trapez: Energetické srdce a hviezdny motor hmloviny',
        paragraphs: [
          'V samom geometrickom centre hmloviny leží hviezdokopa s vekom necelých 300 000 rokov. Jej najjasnejšiu časť tvorí štvorica hviezd usporiadaná do tvaru lichobežníka, známa ako Trapez (Theta1 Orionis A, B, C a D). Pri pohľade cez väčšie ďalekohľady možno rozoznať aj slabšie zložky E a F.',
          'Skutočným energetickým motorom celej hmloviny je najhmotnejšia hviezda sústavy – Theta1 Orionis C. Ide o modrého obra spektrálnej triedy O7V s hmotnosťou prevyšujúcou 33-násobok hmotnosti Slnka a povrchovou teplotou takmer 40 000 kelvinov. Táto jediná hviezda vyžaruje viac ako 90 % všetkých ionizujúcich ultrafialových fotónov v celej hmlovine M42. Silný hviezdny vietor vanúci z jej povrchu rýchlosťou cez 1 000 km/s tlačí pred sebou okolitý medzihviezdny materiál, čím v mračne vyfukuje obrovskú priezračnú bublinu a formuje dynamické rázové vlny.',
        ],
        inlineImage: {
          url: IMAGES.orionHubble,
          alt: 'Detail jadra hmloviny M42 a štvorhviezdy Trapez',
          caption: 'Centrum hmloviny M42: mladá štvorhviezda Trapez vyžaruje mohutný tok ultrafialového svetla ionizujúceho okolitý vodík.',
        },
      },
      {
        id: 'new2-sec-4',
        heading: 'Proplydy: Kolísky nových planetárnych systémov',
        paragraphs: [
          'V 90. rokoch 20. storočia priniesol Hubblov vesmírny teleskop revolučný objav: v hmlovine M42 identifikoval vyše 150 protoplanetárnych diskov, pre ktoré astrofyzici vytvorili termín „proplyds“ (protoplanetary disks). Ide o prachoplynné zárodočné disky obiehajúce okolo mladých protohviezd typu T Tauri, v ktorých sa môžu postupne zhlukovať prachové zrná a formovať nové kamenné planéty a plynné obry.',
          'Tieto krehké planetárne kolísky však vedú dramatický zápas o prežitie. Intenzívne ultrafialové žiarenie a hviezdny vietor z neďalekého Trapezu vyvolávajú proces fotoevaporácie – vonkajšie vrstvy diskov sa zahrievajú, odparujú a sú odviate do medzihviezdneho priestoru, pričom za nimi vznikajú žiariace kométovité chvosty. Či v týchto diskoch stihnú vzniknúť planéty veľkosti Jupitera, závisí od toho, či ich rast prebehne rýchlejšie, než ultrafialové žiarenie Trapezu stihne rozfúkať plynný obal.',
        ],
      },
      {
        id: 'new2-sec-5',
        heading: 'Vizuálny zážitok vs. astrofotografia: Realita v okulári',
        paragraphs: [
          'Jedným z najväčších sklamaní začínajúcich pozorovateľov býva očakávanie, že v okulári ďalekohľadu uvidia hmlovinu v žiarivých ružových a tyrkysových farbách, aké poznajú z fotografií NASA. Fyzika ľudského videnia však funguje inak. Pri nočnom (skotopickom) videní pod slabým osvetlením sa ľudské oko spolieha takmer výlučne na tyčinky sietnice, ktoré nerozlišujú farby a majú maximum citlivosti okolo vlnovej dĺžky 500 nm.',
          'V našom 130 mm Newtonovom reflektore Bresser Spica vidíme hmlovinu M42 ako nádherný, striebristosivý závoj s jemným zelenkasto-mliečnym nádychom. Pri zväčšení 32,5× (20 mm okulár) vystúpia z tmy obrovské roztiahnuté krídla hmloviny a tmavá prachová zátoka Sinus Occultus, ľudovo nazývaná Rybia tlama. Pri zväčšení 65× (10 mm okulár) sa jadro hmloviny rozpadne na štyri dokonale ostré diamantové hviezdičky Trapezu. Kým voľné oko odhalí iba slabý fliačik a amatérsky reflektor vykreslí jemné šedozelené štruktúry v reálnom čase, astrofotografia vďaka dlhým expozíciám kumuluje fotóny v čase a odhaľuje hlboké červené odtiene H-alfa žiarenia, ktoré je pre ľudské nočné oko neviditeľné.',
        ],
      },
      {
        id: 'new2-sec-6',
        heading: 'Zhrnutie a význam pre návštevníkov v Arnutovciach',
        paragraphs: [
          'Veľká hmlovina v Orióne nie je iba estetickým vrcholom zimnej oblohy, ale otvoreným laboratóriom astrofyziky. Pri pohľade do okulára v Arnutovciach nehľadíme na mŕtvy vesmír, ale na proces zrodu, ktorý pred 4,6 miliardami rokov sprevádzal vznik nášho vlastného Slnka a Zeme. Práve toto vedomie robí z pozorovania M42 nezabudnuteľný osobný zážitok.',
        ],
      },
    ],
    multimedia: [
      {
        id: 'mm-new2-metrics',
        kind: 'infographic',
        title: 'Fyzikálne parametre Veľkej hmloviny v Orióne (M42)',
        subtitle: 'Kľúčové astrofyzikálne dáta potvrdenej hviezdnej pôrodnice',
        metrics: [
          { label: 'Vzdialenosť od Zeme', value: '1 344 ly', note: 'Zmeraná rádiovou astrometriou VLBA' },
          {
            label: 'Uhlový rozmer na oblohe',
            value: '65 × 60 arcmin',
            note: 'Viac než dvojnásobok priemeru Mesiaca',
          },
          {
            label: 'Skutočný priemer plynnej dutiny',
            value: '~24 ly',
            note: 'Rozpínajúci sa ionizovaný oblak',
          },
          {
            label: 'Dominantná hviezda Trapezu',
            value: 'Theta1 Ori C (O7V)',
            note: 'Teplota 40 000 K, hmotnosť 33 M☉',
          },
        ],
      },
    ],
    seo: {
      seoTitle: 'Veľká hmlovina v Orióne M42: Astrofyzika a pozorovanie | Observatórium Orion',
      metaDescription: 'Komplexný odborný pohľad na hmlovinu M42 v Orióne: vznik hviezd, spektroskopia vodíka a kyslíka, štvorhviezda Trapez, proplydy a realita pozorovania cez 130 mm teleskop.',
      keywords: [
        'M42',
        'hmlovina Orion',
        'Trapez',
        'vznik hviezd',
        'proplydy',
        'H-alfa',
        'Bresser Spica',
        'Arnutovce',
      ],
      canonicalUrl: 'https://observatorium-orion.sk/#magazin/clanok/velka-hmlovina-v-orione-m42-vznik-hviezd-a-trapez',
      ogImage: IMAGES.orionHubble,
      altText: 'Veľká hmlovina v Orióne M42 z Hubblovho vesmírneho teleskopu',
    },
  },
  {
    id: 'art-new-03-zivotny-cyklus-hviezd',
    slug: 'zivotny-cyklus-hviezd-od-protorozsahu-po-supernovu',
    title: 'Životný cyklus hviezd: Vznik hviezd, hlavná postupnosť, červení obri, bieli trpaslíci, neutrónové hviezdy a supernovy',
    categoryId: 'hviezdy-hmloviny-galaxie',
    heroImage: IMAGES.crabNebulaHubble,
    heroAlt: 'Pozostatok po výbuchu supernovy Krabia hmlovina M1 s pulzarom v centre',
    intro: 'Hviezdy nie sú večné. Rodia sa, prežívajú svoje stabilné obdobie a po vyčerpaní jadrového paliva nevyhnutne zanikajú v procesoch, ktoré patria k najdramatickejším javom v známom vesmíre. Každý atóm železa v našej krvi, vápnika v našich kostiach či zlata v šperkoch vznikol v jadrových peciach hviezd alebo pri kataklyzmatických výbuchoch supernov. Táto rozsiahla vedecká štúdia mapuje evolučnú dráhu hviezd od počiatočného gravitačného kolapsu v molekulových oblakoch cez spaľovanie vodíka na hlavnej postupnosti Hertzsprungovho-Russellovho diagramu až po záverečné štádiá: od pokojných bielych trpaslíkov obklopených planetárnymi hmlovinami až po kolaps železných jadier masívnych hviezd, explózie supernov a zrod neutrónových hviezd a čiernych dier.',
    publishedAt: '2026-11-10',
    createdAt: '2026-11-10T10:00:00Z',
    author: 'Observatórium Orion',
    readTimeMinutes: 9,
    isFeatured: false,
    cardVariant: 'medium',
    manualTags: ['Odporúčané'],
    astronomicalObjects: [
      'Hviezdy',
      'Hlavná postupnosť',
      'Červený obor',
      'Biely trpaslík',
      'Supernova',
      'Neutrónová hviezda',
    ],
    sourceOrganizations: ['NASA', 'ESA', 'ESO'],
    verificationLevel: 'Potvrdený objav',
    verificationSummary: 'Hviezdna evolúcia a nukleosyntéza overená spektroskopiou, modelmi hviezdnych atmosfér a pozorovaním pozostatkov supernov.',
    status: 'Čaká na schválenie',
    archived: false,
    generatedByAi: true,
    approvedByAdmin: false,
    linkedEventSlugs: [],
    adminSourcesForReview: [
      {
        organization: 'NASA Astrophysics Science Division',
        title: 'Stars and Stellar Evolution Fundamentals',
        note: 'Modely hydrostatickej rovnováhy a nukleosyntézy v masívnych hviezdach',
        url: 'https://science.nasa.gov/astrophysics/focus-areas/how-do-stars-form-and-evolve/',
        verifiedAt: '2026-12-09',
      },
      {
        organization: 'European Space Agency (ESA)',
        title: 'Stellar Interiors and Nucleosynthesis Archives',
        note: 'Dáta z družice Gaia o hviezdnych populáciách a Hertzsprungovom-Russellovom diagrame',
        url: 'https://www.cosmos.esa.int/',
        verifiedAt: '2026-12-09',
      },
      {
        organization: 'Annual Review of Astronomy and Astrophysics',
        title: 'Supernova Mechanisms and Core Collapse Physics',
        note: 'Fyzika neutrónového záchytu a nukleosyntéza r-procesu pri výbuchoch supernov',
        url: 'https://www.annualreviews.org/journal/astro',
        verifiedAt: '2026-12-09',
      },
    ],
    sections: [
      {
        id: 'new3-sec-1',
        heading: 'Gravitačný kolaps a zrod protohviezdy',
        paragraphs: [
          'Všetky hviezdy začínajú svoju existenciu v obrovských, mrazivých oblakoch medzihviezdneho plynu a prachu, kde teploty klesajú na 10 až 20 kelvinov. Za týchto podmienok sa atómy vodíka spájajú do molekúl H2. Oblak je v krehkej rovnováhe, kým ho nenaruší vonkajší impulz – napríklad rázová vlna z neďalekej supernovy alebo prechod špirálového ramena galaxie.',
          'Ak hmota lokálneho zhustenia prekročí tzv. Jeansovu hmotnosť, gravitačné príťažlivé sily prevážia nad tepelným tlakom plynu a oblasť začne nekontrolovateľne kolabovať. Pri zmenšovaní objemu sa gravitačná potenciálna energia premieňa na teplo. V strede sa sformuje husté rotačné jadro – protohviezda. Počas fázy akrécie na seba priťahuje ďalší materiál z okolitého prachového disku a vyfukuje do priestoru mohutné polárne výtrysky (jety Herbig-Haro). V štádiu hviezd typu T Tauri sa objekt zbaví prachového kokónu a pokračuje v gravitačnom zmršťovaní, kým teplota v jadre nedosiahne kritickú hranicu približne 10 miliónov kelvinov.',
        ],
      },
      {
        id: 'new3-sec-2',
        heading: 'Hlavná postupnosť: Zlatý vek hydrostatickej rovnováhy',
        paragraphs: [
          'Dosiahnutím teploty 10 miliónov kelvinov a extrémneho tlaku sa zapáli termonukleárna fúzia: jadrá vodíka (protóny) prekonajú elektrostatické coulombovské odpudzovanie a zlúčia sa na hélium. V tomto okamihu sa hviezda usadí na hlavnej postupnosti Hertzsprungovho-Russellovho diagramu (H-R diagramu), kde strávi približne 90 % svojho aktívneho života.',
          'Hviezda na hlavnej postupnosti sa nachádza v stave dokonalej hydrostatickej rovnováhy. Nesmierna gravitačná sila, ktorá sa snaží stlačiť celú hmotu do jediného bodu, je presne kompenzovaná tlakom žiarenia a plynu generovaným termonukleárnymi reakciami v jadre. V hviezdach slnečného typu prebieha fúzia prevažne cez protón-protónový reťazec. V hviezdach s hmotnosťou nad 1,3 hmotnosti Slnka dominuje efektívnejší CNO cyklus, v ktorom uhlík, dusík a kyslík slúžia ako katalyzátory. Dĺžka života hviezdy závisí nepriamo úmerne od jej počiatočnej hmotnosti: kým Slnko svieti na hlavnej postupnosti približne 10 miliárd rokov, masívna hviezda s hmotnosťou 20 Sĺnk spotrebuje svoje palivo v priebehu sotva 10 miliónov rokov.',
        ],
        calloutTitle: 'Hmotnosť určuje osud',
        calloutText: 'Počiatočná hmotnosť hviezdy je jediným a absolútnym determinantom jej celého života, vnútornej štruktúry, dĺžky existencie a spôsobu zániku.',
      },
      {
        id: 'new3-sec-3',
        heading: 'Osud hviezd strednej hmotnosti: Červený obor a biely trpaslík',
        paragraphs: [
          'Pre hviezdy s počiatočnou hmotnosťou menšou ako 8 hmotností Slnka (kam patrí aj naše Slnko) prichádza zlom vo chvíli, keď sa vodík v jadre kompletne premení na hélium. Jadrová pec v centre vyhasne, tlak žiarenia poklesne a inertné héliové jadro sa začne pod vplyvom gravitácie stláčať. Zmršťovanie jadra uvoľní teplo, ktoré zapáli fúziu vodíka v tenkej vrstve okolo neho. Tento mohutný prílev energie nafúkne vonkajšie vrstvy hviezdy do obrovských rozmerov – hviezda sa stáva červeným obrom.',
          'Keď teplota kolabujúceho héliového jadra dosiahne 100 miliónov kelvinov, zapáli sa 3-alfa proces: fúzia troch jadier hélia na uhlík a kyslík. V záverečnej fáze hviezda prechádza termickými pulzmi, pri ktorých jej nestabilné vonkajšie vrstvy pomaly unikajú do medzihviezdneho priestoru rýchlosťou 20 až 30 km/s. Vyvrhnutý plyn vytvorí nádhernú žiariacu planetárnu hmlovinu (ako M57 v Lýre). Obnažené žeravé jadro zostane ako biely trpaslík – teleso veľkosti Zeme, no s hmotnosťou Slnka, zložené z uhlíka a kyslíka. Pred ďalším kolapsom ho chráni kvantový tlak degenerovaného elektrónového plynu. Ak jeho hmotnosť nepresiahne Chandrasekharovu medzu (1,44 hmotnosti Slnka), biely trpaslík už nevytvára žiadnu fúziu a pomaly chladne po celé desiatky miliárd rokov.',
        ],
        inlineImage: {
          url: IMAGES.crabNebulaHubble,
          alt: 'Pozostatok supernovy Krabia hmlovina',
          caption: 'Krabia hmlovina M1 v Býkovi: expandujúci plynný pozostatok kataklyzmatického kolapsu masívnej hviezdy zaznamenaného v roku 1054.',
        },
      },
      {
        id: 'new3-sec-4',
        heading: 'Kataklyzma masívnych hviezd: Kolaps jadra a supernova typu II',
        paragraphs: [
          'Masívne hviezdy s hmotnosťou prevyšujúcou 8 hmotností Slnka kráčajú úplne odlišnou, búrlivou cestou. Vďaka obrovskému tlaku a teplote dokáže ich jadro po vyčerpaní hélia pokračovať v syntéze ťažších prvkov. Postupne spaľujú uhlík na neón, neón na kyslík, kyslík na kremík a napokon kremík na železo-56. Vnútro hviezdy pripomína cibuľu s koncentrickými vrstvami rôznych termonukleárnych reakcií.',
          'Železo-56 je však konečnou stanicou termonukleárnej fúzie: jeho jadro má najvyššiu väzbovú energiu na nukleón. Akákoľvek ďalšia fúzia železa energiu neuvoľňuje, ale spotrebováva. V momente, keď hmotnosť železného jadra prekročí 1,44 hmotnosti Slnka, tlak žiarenia okamžite zanikne. Jadro sa zrúti pod vlastnou tiažou za zlomok sekundy rýchlosťou presahujúcou 70 000 km/s. Dochádza k tzv. elektronizácii: elektróny sú vtlačené do protónov, čím vznikajú neutróny a uvoľní sa gigantický prúd neutrín. Náraz padajúcich vonkajších vrstiev na stlačené neutrónové jadro v kombinácii s neutrínovým vetrom vyvolá kataklyzmatickú rázovú vlnu – výbuch supernovy typu II s uvoľnením energie 10^44 joulov.',
        ],
      },
      {
        id: 'new3-sec-5',
        heading: 'Kozmické pozostatky a nukleosyntéza r-procesu',
        paragraphs: [
          'Čo zostane na mieste výbuchu supernovy? Ak mala pôvodná hviezda hmotnosť približne 8 až 20 hmotností Slnka, v centre zostane neutrónová hviezda – objekt s priemerom iba 20 kilometrov, no s hmotnosťou 1,4 až 2,2 Sĺnk, rotujúci desiatky až stovky ráz za sekundu ako pulzar (presne taký pulzar bije v srdci Krabej hmloviny M1). Ak však počiatočná hmotnosť hviezdy presiahla 20 až 25 Sĺnk, gravitačný kolaps nezastaví ani tlak degenerovaných neutrónov – jadro sa zrúti do gravitačnej singularity a zrodí sa hviezdna čierna diera.',
          'Výbuch supernovy je kľúčový pre celý vesmír. Počas niekoľkých sekúnd explózie prebieha r-proces (rýchly záchyt neutrónov), pri ktorom vznikajú prvky ťažšie ako železo: zlato, platina, jód, olovo a urán. Expandujúci pozostatok supernovy obohatí okolitý medzihviezdny priestor o ťažké prvky, ktoré sa neskôr stanú stavebným materiálom nových generácií hviezd, pevných kamenných planét a organických molekúl života.',
        ],
      },
      {
        id: 'new3-sec-6',
        heading: 'Zhrnutie: Kozmický kolobeh hmoty',
        paragraphs: [
          'Hviezdny cyklus je dokonalým príkladom kozmickej recyklácie. Hmloviny rodia hviezdy a zanikajúce hviezdy svojimi výbuchmi a odhodenými obalmi vracajú obohatený materiál späť do hmlovín. Bez dramatických smrtí pradávnych hviezd by vo vesmíre existoval iba vodík a hélium. Pri pohľade na nočnú oblohu si môžeme s pokorou uvedomiť, že každý človek je doslova súčasťou tohto veľkolepého hviezdneho príbehu.',
        ],
      },
    ],
    multimedia: [
      {
        id: 'mm-new3-metrics',
        kind: 'infographic',
        title: 'Evolučné vetvy hviezd podľa počiatočnej hmotnosti',
        subtitle: 'Konečné štádiá hviezdneho vývoja vo vesmíre',
        metrics: [
          {
            label: 'Hviezdy nízkej hmotnosti (< 0,5 M☉)',
            value: 'Červení trpaslíci',
            note: 'Životnosť stovky miliárd rokov',
          },
          {
            label: 'Hviezdy strednej hmotnosti (0,5–8 M☉)',
            value: 'Biely trpaslík + hmlovina',
            note: 'Zánik v podobe planetárnej hmloviny',
          },
          {
            label: 'Masívne hviezdy (8–20 M☉)',
            value: 'Supernova II + neutrónová hviezda',
            note: 'Pulzar v centre pozostatku',
          },
          {
            label: 'Veľmi masívne hviezdy (> 20 M☉)',
            value: 'Supernova II + čierna diera',
            note: 'Priamy kolaps jadra do singularity',
          },
        ],
      },
    ],
    seo: {
      seoTitle: 'Životný cyklus hviezd: Od protohviezdy po supernovu | Observatórium Orion',
      metaDescription: 'Komplexný vedecký prehľad evolúcie hviezd: vznik z molekulových oblakov, hydrostatická rovnováha, červení obri, bieli trpaslíci, supernovy, neutrónové hviezdy a nukleosyntéza prvkov.',
      keywords: [
        'životný cyklus hviezd',
        'termonukleárna fúzia',
        'červený obor',
        'biely trpaslík',
        'supernova',
        'neutrónová hviezda',
        'H-R diagram',
        'Arnutovce',
      ],
      canonicalUrl: 'https://observatorium-orion.sk/#magazin/clanok/zivotny-cyklus-hviezd-od-protorozsahu-po-supernovu',
      ogImage: IMAGES.crabNebulaHubble,
      altText: 'Pozostatok supernovy M1 Krabia hmlovina v súhvezdí Býka',
    },
  },
  {
    id: 'art-new-04-objavovanie-exoplanet',
    slug: 'ako-astronomovia-objavuju-exoplanety-tranzitna-metoda-a-spektroskopia',
    title: 'Ako astronómovia objavujú exoplanéty: Tranzitná metóda, radiálne rýchlosti, spektroskopia a charakterizácia atmosfér',
    categoryId: 'vedecke-vyskumy',
    heroImage: IMAGES.jwstDeepField,
    heroAlt: 'Hlboké vesmírne pole s galaxiami a spektrálny rozbor svetla vzdialených exoplanét',
    intro: 'Ešte pred tromi desaťročiami bola existencia planét obiehajúcich okolo cudzích hviezd iba teoretickým predpokladom. Dnes astronómovia potvrdili existenciu viac ako 5 500 exoplanét a z fázy ich prostého objavovania sme sa posunuli do éry detailnej charakterizácie ich atmosfér. Od plynných obrov s teplotami tisícov stupňov až po malé skalnaté svety v obývateľných zónach svojich hviezd nám moderná astrofyzika odhaľuje dychberúcu rozmanitosť cudzích planetárnych sústav. Táto vedecká štúdia detailne vysvetľuje kľúčové metódy detekcie – od tranzitnej fotometrie cez spektroskopiu radiálnych rýchlostí až po priame zobrazovanie a transmisnú spektroskopiu vesmírneho teleskopu Jamesa Webba – s dôrazom na limity meracích techník a prísne vedecké rozlíšenie medzi potenciálnou obývateľnosťou a dôkazom biologického života.',
    publishedAt: '2026-11-12',
    createdAt: '2026-11-12T11:00:00Z',
    author: 'Observatórium Orion',
    readTimeMinutes: 9,
    isFeatured: false,
    cardVariant: 'medium',
    manualTags: ['Vedecký objav'],
    astronomicalObjects: ['Exoplanéty', '51 Pegasi b', 'WASP-39b', 'TRAPPIST-1', 'Kepler', 'JWST'],
    sourceOrganizations: ['NASA', 'ESA', 'ESO', 'Exoplanet Archive'],
    verificationLevel: 'Potvrdený objav',
    verificationSummary: 'Dáta z vesmírnych misií Kepler, TESS a spektrografov HARPS a ESPRESSO overujúce tisícky potvrdených exoplanét.',
    status: 'Čaká na schválenie',
    archived: false,
    generatedByAi: true,
    approvedByAdmin: false,
    linkedEventSlugs: [],
    adminSourcesForReview: [
      {
        organization: 'NASA Exoplanet Science Institute',
        title: 'NASA Exoplanet Archive Database & Detection Criteria',
        note: 'Oficiálny register overených exoplanét a štatistiky detekčných metód',
        url: 'https://exoplanetarchive.ipac.caltech.edu/',
        verifiedAt: '2026-12-09',
      },
      {
        organization: 'European Southern Observatory (ESO)',
        title: 'ESPRESSO and HARPS Radial Velocity Instrument Overview',
        note: 'Technické špecifikácie spektrografu s presnosťou merania radiálnych rýchlostí až 10 cm/s',
        url: 'https://www.eso.org/public/teles-instr/paranal-observatory/vlt/vlt-instr/espresso/',
        verifiedAt: '2026-12-09',
      },
      {
        organization: 'Space Telescope Science Institute (STScI) / NASA',
        title: 'James Webb Space Telescope Exoplanet Transmission Spectroscopy',
        note: 'Merania absorpčných profilov molekúl vody, oxidu uhličitého a metánu v atmosférach',
        url: 'https://webbtelescope.org/science/exoplanets',
        verifiedAt: '2026-12-09',
      },
    ],
    sections: [
      {
        id: 'new4-sec-1',
        heading: 'Prielom v poznaní: Od 51 Pegasi b po tisíce cudzích svetov',
        paragraphs: [
          'Otázka, či je naša Slnečná sústava vo vesmíre ojedinelá, fascinovala učencov po tisícročia. Prvý nespochybniteľný objav planéty obiehajúcej okolo hviezdy podobnej Slnku oznámili v októbri 1995 švajčiarski astronómovia Michel Mayor a Didier Queloz z Observatoire de Haute-Provence. Objavili teleso 51 Pegasi b s polovičnou hmotnosťou Jupitera, obiehajúce svoju materskú hviezdu v neuveriteľne tesnej vzdialenosti iba 0,05 astronomickej jednotky s periódou 4,2 dňa. Za tento objav získali v roku 2019 Nobelovu cenu za fyziku.',
          'Objav „horúceho Jupitera“ vyvrátil dovtedajšie teórie, ktoré predpokladali, že plynné obry môžu existovať výhradne vo vonkajších, chladných oblastiach planetárnych sústav. Odvtedy bolo vyvinutých niekoľko sofistikovaných detekčných techník, ktoré umožnili katalogizovať nielen plynných obrov, ale aj kamenné telesá s veľkosťou Zeme obiehajúce v obývateľných zónach svojich hviezd.',
        ],
      },
      {
        id: 'new4-sec-2',
        heading: 'Tranzitná fotometria: Keď planéta zatieni svoju hviezdu',
        paragraphs: [
          'Tranzitná metóda je historicky najúspešnejšou technikou objavovania exoplanét – stojí za viac ako 75 % všetkých známych objavov. Princíp spočíva v sledovaní nepatrného periodického poklesu jasnosti hviezdy vo chvíli, keď pred jej diskom z nášho pohľadu prechádza planéta (tranzit).',
          'Veľkosť tohto poklesu svetelného toku je priamo úmerná pomeru plochy planetárneho disku k ploche hviezdneho disku: ΔF / F ≈ (R_p / R_*)^2. Pre planétu veľkosti Jupitera pred hviezdou podobnou Slnku predstavuje pokles približne 1 % (10 000 ppm), kým pre teleso veľkosti Zeme je to sotva 0,0084 % (84 častíc z milióna). Vesmírne observatóriá Kepler a TESS objavili tisíce kandidátov, pričom európska misia CHEOPS cielenou ultra-presnou fotometriou spresňuje polomery už známych tranzitujúcich planét, ich obežnú dobu a sklon dráhy.',
        ],
        calloutTitle: 'Geometrická pravdepodobnosť',
        calloutText: 'Tranzit možno pozorovať iba vtedy, ak je obežná rovina planéty náhodne orientovaná takmer presne smerom k Zemi. Pre planétu vo vzdialenosti Zeme od Slnka je šanca na takúto geometrickú konšteláciu iba približne 0,5 %.',
      },
      {
        id: 'new4-sec-3',
        heading: 'Metóda radiálnych rýchlostí a gravitačný balet',
        paragraphs: [
          'Druhou fundamentálnou metódou je meranie radiálnych rýchlostí pomocou Dopplerovho javu. Planéta a jej materská hviezda v skutočnosti neobiehajú okolo stredu hviezdy, ale okolo spoločného ťažiska (barycentra). Gravitačný vplyv obiehajúcej planéty spôsobuje, že sa samotná hviezda mierne kolíše – periodicky sa približuje k Zemi a vzďaľuje od nej.',
          'Pri pohybe hviezdy smerom k pozorovateľovi sa spektrálne absorpčné čiary v jej svetle posúvajú k modrému koncu spektra; pri vzďaľovaní k červenému. Špičkové pozemské spektrografy, ako je ESPRESSO na sústave Very Large Telescope (VLT) v Čile, merajú radiálne rýchlosti s presnosťou až 10 cm/s a určujú minimálnu hmotnosť (M·sin i), ktorá v kombinácii s tranzitným polomerom prezradí priemernú hustotu planéty. Dopĺňajú ich dve ďalšie metódy: priame zobrazovanie pomocou koronagrafov a adaptívnej optiky (potlačí žiaru hviezdy a zachytí mladé obrie planéty na širokých dráhach) a gravitačné mikročočkovanie, ktoré využíva ohyb svetla vzdialenej hviezdy gravitáciou bližšieho planetárneho systému.',
        ],
        inlineImage: {
          url: IMAGES.jwstDeepField,
          alt: 'Spektrografia a hlboké pole z teleskopu Jamesa Webba',
          caption: 'Spektroskopická analýza svetla materskej hviezdy prechádzajúceho atmosférou tranzitujúcej exoplanéty.',
        },
      },
      {
        id: 'new4-sec-4',
        heading: 'Transmisná spektroskopia a chemický podpis atmosfér',
        paragraphs: [
          'Najmodernejšou kapitolou výskumu exoplanét je transmisná spektroskopia, ktorú doviedol k dokonalosti Vesmírny teleskop Jamesa Webba (JWST). Počas tranzitu časť svetla materskej hviezdy prechádza tenkým lemom plynnej atmosféry planéty. Molekuly plynu v atmosfére selektívne absorbujú určité vlnové dĺžky infračerveného svetla, pričom zanechávajú v prechádzajúcom spektre jedinečné absorpčné odtlačky.',
          'Prístroje NIRSpec a MIRI na palube JWST už potvrdili prítomnosť molekúl oxidu uhličitého (CO2), vodnej pary (H2O), oxidu siričitého (SO2) a metánu (CH4) v atmosférach viacerých plynných obrov a horúcich neptúnov, ako je WASP-39b. Prítomnosť oxidu siričitého dokonca po prvýkrát v histórii preukázala existenciu fotochemických reakcií v atmosfére exoplanéty – procesov poháňaných ultrafialovým žiarením materskej hviezdy, analogických vzniku ozónovej vrstvy na Zemi.',
        ],
      },
      {
        id: 'new4-sec-5',
        heading: 'Vedecká opatrnosť: Obývateľnosť verzus dôkaz života',
        paragraphs: [
          'V médiách sa často objavujú senzačné titulky o objave „druhej Zeme“ alebo „dôkazoch života“. Vo vedeckej komunite však platí prísny epistemický princíp: obývateľná zóna (tzv. Goldilocks zone) označuje výhradne takú vzdialenosť od hviezdy, pri ktorej by voda na povrchu planéty s primeranou atmosférou mohla teoreticky zostať v kvapalnom stave. Neznamená to, že planéta atmosféru skutočne má, ani že nie je sterilizovaná smrtonosnými erupciami svojej hviezdy (čo je častý problém u červených trpaslíkov ako TRAPPIST-1).',
          'Rovnako detekcia vodnej pary, metánu či dokonca organických molekúl NIE JE dôkazom mimozemského života. Všetky tieto zlúčeniny môžu vznikať abiotickými geochemickými procesmi – sopečnou činnosťou, serpentinizáciou minerálov pri reakcii s vodou či fotochemiou. Skutočný biologický podpis (biosignatúra) by si vyžadoval preukázanie silnej chemickej nerovnováhy v atmosfére (napríklad stabilnú koexistenciu veľkého množstva kyslíka a metánu, ktoré spolu za normálnych okolností rýchlo reagujú), pri ktorej by boli vylúčené všetky známe geologické a fotochemické scenáre. Mimoriadne tvrdenia si vyžadujú mimoriadne dôkazy.',
        ],
      },
      {
        id: 'new4-sec-6',
        heading: 'Zhrnutie: Cesta k hľadaniu skutočných dvojičiek Zeme',
        paragraphs: [
          'Prieskum exoplanét za posledných 30 rokov zásadne zmenil naše vnímanie kozmu. Vieme, že planéty sú v Galaxii pravidlom, nie výnimkou, a že takmer každá hviezda na nočnej oblohe hostí svoj vlastný planetárny systém. Pripravované misie ako vesmírny teleskop PLATO Európskej vesmírnej agentúry a pozemský Extremely Large Telescope (ELT) posunú hranice detekcie ešte ďalej: k priamemu hľadaniu biosignatúr v atmosférach kamenných planét obiehajúcich okolo pokojných hviezd podobných nášmu Slnku.',
        ],
      },
    ],
    multimedia: [
      {
        id: 'mm-new4-metrics',
        kind: 'infographic',
        title: 'Hlavné metódy objavovania a výskumu exoplanét',
        subtitle: 'Prehľad úspešnosti a fyzikálnych princípov',
        metrics: [
          {
            label: 'Tranzitná fotometria',
            value: '> 4 100 planét',
            note: 'Meranie polomeru planéty a poklesu jasu hviezdy',
          },
          {
            label: 'Radiálne rýchlosti',
            value: '> 1 050 planét',
            note: 'Dopplerov posun spektrálnych čiar a meranie hmotnosti',
          },
          {
            label: 'Priame zobrazovanie',
            value: '~80 planét',
            note: 'Koronagrafy potláčajúce žiaru materskej hviezdy',
          },
          {
            label: 'Transmisná spektroskopia',
            value: 'Desiatky atmosfér',
            note: 'Chemický rozbor absorpčných čiar plynov pomocou JWST',
          },
        ],
      },
    ],
    seo: {
      seoTitle: 'Ako astronómovia objavujú exoplanéty | Observatórium Orion',
      metaDescription: 'Vedecký prehľad metód objavovania exoplanét: tranzitná fotometria, Dopplerova spektroskopia radiálnych rýchlostí, transmisná spektroskopia JWST a rozlíšenie obývateľnosti od dôkazu života.',
      keywords: [
        'exoplanéty',
        'tranzitná metóda',
        'radiálne rýchlosti',
        'spektroskopia',
        'JWST',
        'Kepler',
        'obývateľná zóna',
        'biosignatúry',
        'Arnutovce',
      ],
      canonicalUrl: 'https://observatorium-orion.sk/#magazin/clanok/ako-astronomovia-objavuju-exoplanety-tranzitna-metoda-a-spektroskopia',
      ogImage: IMAGES.jwstDeepField,
      altText: 'Vesmírny teleskop Jamesa Webba a spektrálny rozbor svetla exoplanét',
    },
  },
  {
    id: 'art-new-05-mesiac-geologicka-historia',
    slug: 'mesiac-a-jeho-geologicka-historia-kratery-moria-vulkanizmus',
    title: 'Mesiac a jeho geologická história: Vznik impaktných kráterov, mesačné moria, vulkanizmus a vývoj satelitu Zeme',
    categoryId: 'slnecna-sustava',
    heroImage: IMAGES.moonFullReal,
    heroAlt: 'Mesačný disk s kontrastnými tmavými moriami a svetlými impaktnými vysočinami',
    intro: 'Mesiac nie je len tichým nočným spoločníkom Zeme, ale unikátnou geologickou časovou schránkou. Kým na našej dynamickej planéte tektonika litosférických dosiek, sopečná činnosť a neustála atmosférická erózia zahladili takmer všetky stopy z ranej fázy formovania slnečnej sústavy, povrch Mesiaca si uchoval takmer neporušený záznam udalostí spred viac ako 4 miliárd rokov. Tento odborný geologický sprievodca mapuje zrod Mesiaca pri gigantickej kolízii protoplanét, kryštalizáciu globálneho magmového oceánu, éru Neskorého ťažkého bombardovania, vznik tmavých bazaltových morí a povahu mesačného regolitu. Dozviete sa aj o kľúčových objavoch misií Apollo a sondy Lunar Reconnaissance Orbiter (LRO) a získate overené praktické rady pre pozorovanie lunárneho reliéfu cez 130 mm amatérsky teleskop v Arnutovciach.',
    publishedAt: '2026-11-15',
    createdAt: '2026-11-15T12:00:00Z',
    author: 'Observatórium Orion',
    readTimeMinutes: 9,
    isFeatured: false,
    cardVariant: 'medium',
    manualTags: ['Odporúčané'],
    astronomicalObjects: ['Mesiac', 'Mare Imbrium', 'Kráter Kopernik', 'Kráter Tycho', 'Montes Apenninus', 'Regolit'],
    sourceOrganizations: ['NASA', 'ESA', 'USGS Astrogeology'],
    verificationLevel: 'Pozorovanie a prax',
    verificationSummary: 'Geologická stratigrafia Mesiaca overená izotopovým datovaním vzoriek Apollo a altimetriou sondy LRO.',
    status: 'Čaká na schválenie',
    archived: false,
    generatedByAi: true,
    approvedByAdmin: false,
    linkedEventSlugs: [],
    adminSourcesForReview: [
      {
        organization: 'NASA Goddard Space Flight Center',
        title: 'Lunar Reconnaissance Orbiter (LRO) Science Results',
        note: 'Laserová altimetria LOLA a termálne mapovanie povrchových štruktúr Mesiaca',
        url: 'https://lunar.gsfc.nasa.gov/',
        verifiedAt: '2026-12-09',
      },
      {
        organization: 'NASA Astromaterials Research & Exploration Science',
        title: 'Apollo Lunar Surface Journal and Sample Catalog',
        note: 'Izotopové analýzy bazaltov a anortozitov privezených posádkami Apollo 11 až 17',
        url: 'https://www.nasa.gov/the-apollo-program/',
        verifiedAt: '2026-12-09',
      },
      {
        organization: 'USGS Astrogeology Science Center',
        title: 'Geologic Map of the Moon and Stratigraphic Units',
        note: 'Oficiálne stratigrafické členenie lunárnych epoch: prednektarská až kopernikánska',
        url: 'https://astrogeology.usgs.gov/search/?target=Moon',
        verifiedAt: '2026-12-09',
      },
    ],
    sections: [
      {
        id: 'new5-sec-1',
        heading: 'Kolízia s Theiou a teória obrieho impaktu',
        paragraphs: [
          'Vedecký konsenzus o vzniku Mesiaca sa opiera o hypotézu obrieho impaktu (Giant Impact Hypothesis). Pred približne 4,51 miliardami rokov, v záverečnej fáze akrécie protoplanét, sa mladá proto-Zem zrazila s telesom veľkosti Marsu, ktoré astronómovia pomenovali Theia. Šikmý náraz viedol k roztaveniu oboch telies: ťažké železné jadro Theie kleslo a spojilo sa so zemským jadrom, kým značná časť kremičitanového plášťa oboch telies bola vyvrhnutá na obežnú dráhu okolo Zeme.',
          'Z tohto žeravého prstenca trosiek sa prostredníctvom rýchlej gravitačnej akrécie v priebehu sotva stoviek až tisícov rokov sformoval Mesiac. Tento model dokonale vysvetľuje, prečo má Mesiac extrémne malé kovové jadro (tvorí menej ako 2 % jeho celkovej hmotnosti oproti 30 % u Zeme) a prečo vykazujú vzorky mesačných hornín privezené misiami Apollo identické izotopové zloženie kyslíka, titánu a kremíka ako pozemské horniny.',
        ],
      },
      {
        id: 'new5-sec-2',
        heading: 'Magmový oceán a vznik anortozitových vysočín',
        paragraphs: [
          'Bezprostredne po sformovaní bol mladý Mesiac pokrytý globálnym oceánom tekutej magmy s hĺbkou niekoľko stoviek kilometrov, ktorý vznikol uvoľnením energie z gravitačnej akrécie a rádioaktívneho rozpadu krátkožijúcich izotopov. Postupným ochladzovaním začala magma kryštalizovať a prebiehala gravitačná diferenciácia minerálov.',
          'Ťažšie, hustejšie minerály bohaté na horčík a železo – olivíny a pyroxény – kryštalizovali ako prvé a klesali k dnu, čím vytvorili lunárny plášť. Naopak ľahší hlinitokremičitanový minerál plagioklas (konkrétne anortozit) mal nižšiu hustotu než okolitá tavenina a vyplával na povrch ako penová vrstva. Tento stuhnutý plagioklasový príkrov vytvoril primárnu mesačnú kôru. Dnes ho pozorujeme ako svetlé, silne kráterované lunárne vysočiny (Terrae). Tieto anortozitové horniny majú vek viac ako 4,4 miliardy rokov a predstavujú najstarší priamy geologický materiál v celej vnútornej Slnečnej sústave.',
        ],
        calloutTitle: 'Genéza mesačnej kôry',
        calloutText: 'Svetlé vysočiny, ktoré vidíme voľným okom na Mesiaci, sú doslova stuhnutou plávajúcou penou z prvotného magmového oceánu starého 4,4 miliardy rokov.',
      },
      {
        id: 'new5-sec-3',
        heading: 'Neskoré ťažké bombardovanie a vznik impaktných paniev',
        paragraphs: [
          'Približne pred 4,1 až 3,8 miliardami rokov prešla Slnečná sústava obdobím dramatickej nestability, známym ako Neskoré ťažké bombardovanie (Late Heavy Bombardment – LHB). Gravitačné migračné pohyby obrích plynných planét (Jupitera a Saturna) destabilizovali dráhy planétok a komét v pásmach Kuipera a asteroidov, čo vyvolalo intenzívne ostreľovanie vnútorných kamenných planét.',
          'Dopady telies s priemermi desiatok až stoviek kilometrov prerazili hrubú anortozitovú kôru Mesiaca a vytvorili gigantické kruhové impaktné panvy. Medzi najznámejšie patria Imbrium (s priemerom vyše 1 100 km), Serenitatis, Crisium a gigantická panva South Pole–Aitken na odvrátenej strane, ktorá má priemer 2 500 km a hĺbku 8 km, čo z nej robí jednu z najväčších potvrdených impaktných štruktúr v celej Slnečnej sústave.',
        ],
      },
      {
        id: 'new5-sec-4',
        heading: 'Lunárny vulkanizmus a vznik tmavých morí',
        paragraphs: [
          'Väčšina ľudí sa pri pohľade na Mesiac domnieva, že tmavé moria (Maria) vznikli bezprostredne pri dopadoch meteoritov. V skutočnosti však medzi impaktmi a ich vyplnením uplynuli stovky miliónov rokov. Impakty iba pripravili hlboké preliačiny a praskliny siahajúce hlboko do lunárneho plášťa.',
          'V hĺbkach plášťa generoval rádioaktívny rozpad izotopov uránu, tória a draslíka (horniny typu KREEP) obrovské teplo, ktoré spôsobilo čiastočné tavenie plášťových hornín. Pred 3,8 až 3,1 miliardami rokov začala z hlbín vystupovať veľmi horúca, málo viskózna bazaltová láva bohatá na železo a titán. Táto tekutá láva pomaly zaliala dná impaktných paniev obrovskými bazaltovými výlevmi hrubými niekoľko kilometrov. Vytvorila dokonale rovné pláne s nízkym albedom (odrážajúce sotva 7 % svetla), ktoré starí astronómovia mylne považovali za vodné oceány. Lunárny vulkanizmus postupne utíchal s chladnutím plášťa a pred približne jednou miliardou rokov definitívne ustal.',
        ],
        inlineImage: {
          url: IMAGES.moonFullReal,
          alt: 'Detail mesačného povrchu a kráterov',
          caption: 'Kontrast medzi tmavými bazaltovými moriami a svetlými starobylými anortozitovými vysočinami.',
        },
      },
      {
        id: 'new5-sec-5',
        heading: 'Mesačný regolit a morfológia kráterov',
        paragraphs: [
          'Pretože Mesiac nemá dostatočnú hmotnosť na udržanie atmosféry a chýba mu tekutá voda, neexistuje na ňom bežná chemická ani veterná erózia. Jediným eróznym činiteľom je nepretržitý dopad mikrometeoroidov a ostreľovanie slnečným vetrom. Tento proces trvajúci miliardy rokov rozdrvil vrchné vrstvy hornín na jemný, sivastý prach a úlomky minerálov, ktorý nazývame mesačný regolit. Hrúbka regolitu dosahuje 4 až 5 metrov na moriach a 10 až 15 metrov na starých vysočinách.',
          'Krátery na Mesiaci delíme podľa morfológie a veku do jasných kategórií: jednoduché miskovité krátery do priemeru 15–20 km; komplexné krátery s terasovitými stenami a centrálnymi pahorkami (napr. Kopernik, 93 km); a mladé lúčové krátery ako Tycho (86 km, vek ~108 mil. rokov). Naše poznanie lunárnej geológie zásadne prehĺbila sonda Lunar Reconnaissance Orbiter (LRO): jej laserový výškomer LOLA vytvoril presnú 3D topografickú mapu vrátane hlbokých kráterov na póloch, kde termálny rádiometer Diviner odhalil extrémne chladné permanentne zatienené oblasti uchovávajúce vodný ľad.',
        ],
      },
      {
        id: 'new5-sec-6',
        heading: 'Pozorovanie lunárneho reliéfu cez teleskop v Arnutovciach',
        paragraphs: [
          'Pre návštevníkov nášho observatória v Arnutovciach je Mesiac vďačným a vizuálne najpôsobivejším objektom. Základným pravidlom úspešného pozorovania je zamerať sa na terminátor – svetelnú líniu oddeľujúcu osvetlenú časť Mesiaca od tmy. Šikmé slnečné lúče vrhajú v tejto oblasti desiatky kilometrov dlhé tiene, vďaka čomu vystúpi do popredia neuveriteľná plasticita horských chrbtov ako Montes Apenninus, hlboké prepadliny krátera Plato a zlomová línia Rupes Recta (Priama stena).',
          'Naopak počas splnu Mesiaca slnečné lúče dopadajú na povrch kolmo, tiene úplne zmiznú a mesačný disk sa javí plochý a oslňujúci (vyniknú vtedy iba lúčové systémy a rozdiely v albede). V 130 mm Newtonovom reflektore pri použití 10 mm alebo 4 mm okulára (65× až 162,5×) a neutrálneho mesačného filtra zažijete pocit, akoby ste sa vznášali v lunárnom module na obežnej dráhe iba stovky kilometrov nad povrchom.',
        ],
      },
    ],
    multimedia: [
      {
        id: 'mm-new5-metrics',
        kind: 'infographic',
        title: 'Geologické a stratigrafické epochy Mesiaca',
        subtitle: 'Kľúčové fázy vývoja satelitu Zeme overené datovaním vzoriek',
        metrics: [
          {
            label: 'Formovanie (pred 4,51 mld. r.)',
            value: 'Obrie impakt Theie',
            note: 'Zrod z akrečného disku okolo Zeme',
          },
          {
            label: 'Kôra (pred 4,4 mld. r.)',
            value: 'Anortozitové vysočiny',
            note: 'Kryštalizácia globálneho magmového oceánu',
          },
          {
            label: 'Panvy (pred 3,9 mld. r.)',
            value: 'Ťažké bombardovanie (LHB)',
            note: 'Vznik paniev Imbrium, Serenitatis a Crisium',
          },
          {
            label: 'Moria (pred 3,8–3,1 mld. r.)',
            value: 'Bazaltový vulkanizmus',
            note: 'Zaplavenie paniev tekutou plášťovou lávou',
          },
        ],
      },
    ],
    seo: {
      seoTitle: 'Mesiac a jeho geologická história | Observatórium Orion',
      metaDescription: 'Odborný pohľad na geológiu Mesiaca: obrí impakt Theie, magmový oceán, anortozitové vysočiny, bazaltový vulkanizmus morí, morfológia kráterov a pozorovanie cez 130 mm teleskop.',
      keywords: [
        'Mesiac',
        'geológia Mesiaca',
        'krátery',
        'mesačné moria',
        'Apollo',
        'LRO',
        'regolit',
        'Mare Imbrium',
        'Arnutovce',
      ],
      canonicalUrl: 'https://observatorium-orion.sk/#magazin/clanok/mesiac-a-jeho-geologicka-historia-kratery-moria-vulkanizmus',
      ogImage: IMAGES.moonFullReal,
      altText: 'Mesačný disk a geologické útvary privrátenej strany Mesiaca',
    },
  },
  {
    id: 'art-new-06-svetelne-znecistenie',
    slug: 'svetelne-znecistenie-a-ochrana-nocnej-oblohy-poskodenie-tmy',
    title: 'Svetelné znečistenie a ochrana nočnej oblohy: Vplyv nesprávneho osvetlenia na astronómiu, ekosystémy a hodnotu tmy',
    categoryId: 'aktualne-na-oblohe',
    heroImage: IMAGES.starrySkyEso,
    heroAlt: 'Nočná hviezdna obloha a Mliečna cesta nad nepresvetleným horským horizontom',
    intro: 'Nočná tma je základnou súčasťou prírodného prostredia, rovnako ako čistá voda či čistý vzduch. Za posledné storočie však nástup nevhodne smerovaného a nadmerného umelého osvetlenia pripravil viac ako 80 % svetovej populácie a takmer 99 % obyvateľov Európy a Severnej Ameriky o prirodzený pohľad na hviezdnu nočnú oblohu a Mliečnu cestu. Svetelné znečistenie nepredstavuje len prekážku pre prácu profesionálnych a amatérskych astronómov; stalo sa globálnym environmentálnym problémom, ktorý dramaticky narúša nočné ekosystémy, spôsobuje úhyn hmyzu a vtákov, rozvracia cirkadiánne biorytmy ľudského tela a vedie k obrovským zbytočným stratám elektrickej energie. Táto podrobná analýza objasňuje fyzikálne princípy rozptylu svetla v atmosfére, zložky svetelného smogu, interpretáciu Bortleho stupnice a praktické zásady správneho osvetľovania, ktoré môžu samosprávy aj jednotlivci ihneď uplatniť v praxi.',
    publishedAt: '2026-11-20',
    createdAt: '2026-11-20T13:00:00Z',
    author: 'Observatórium Orion',
    readTimeMinutes: 9,
    isFeatured: false,
    cardVariant: 'medium',
    manualTags: ['Odporúčané'],
    astronomicalObjects: ['Svetelné znečistenie', 'Nočná obloha', 'Bortleho stupnica', 'Mliečna cesta', 'Slovenský raj'],
    sourceOrganizations: ['DarkSky International', 'CIE', 'Observatórium Orion'],
    verificationLevel: 'Pozorovanie a prax',
    verificationSummary: 'Fyzika rozptylu svetla, biologické štúdie melatonínu a modelové hodnotenie kvality oblohy na Spiši.',
    status: 'Čaká na schválenie',
    archived: false,
    generatedByAi: true,
    approvedByAdmin: false,
    linkedEventSlugs: [],
    adminSourcesForReview: [
      {
        organization: 'DarkSky International (predtým IDA)',
        title: 'International Dark Sky Principles and Lighting Standards',
        note: 'Päť zásad zodpovedného vonkajšieho osvetľovania a technické normy pre tienenie',
        url: 'https://darksky.org/resources/what-is-light-pollution/',
        verifiedAt: '2026-12-09',
      },
      {
        organization: 'International Commission on Illumination (CIE)',
        title: 'Guide on the Limitation of the Effects of Obtrusive Light (CIE 150)',
        note: 'Technické odporúčania pre kontrolu rušivého svetla a ochranu astronomických lokalít',
        url: 'https://cie.co.at/publications/guide-limitation-effects-obtrusive-light-outdoor-lighting-installations-2nd-edition',
        verifiedAt: '2026-12-09',
      },
      {
        organization: 'Science Advances',
        title: 'The New World Atlas of Artificial Night Sky Brightness (Falchi et al.)',
        note: 'Globálny satelitný atlas umelého jasu nočnej oblohy z kalibrovaných dát VIIRS DNB',
        url: 'https://www.science.org/doi/10.1126/sciadv.1600377',
        verifiedAt: '2026-12-09',
      },
    ],
    sections: [
      {
        id: 'new6-sec-1',
        heading: 'Anatómia svetelného znečistenia a jeho štyri základné formy',
        paragraphs: [
          'Svetelné znečistenie (umelé svetlo v noci – Artificial Light at Night, ALAN) je akékoľvek nepriaznivé pôsobenie umelého svetla, ktoré uniká mimo oblastí, kde je skutočne potrebné, vyžaruje v nevhodnom čase alebo má nevhodné spektrálne zloženie. Odborníci rozdeľujú svetelné znečistenie do štyroch hlavných kategórií:',
          '1. Svetelná žiara (sky glow): difúzne rozptýlené svetlo nad mestami a priemyselnými areálmi, ktoré vytvára obrovské žiarivé pologule na oblohe a prekrýva prirodzené svetlo hviezd. 2. Oslnenie (glare): nadmerný jas priameho svetelného lúča vstupujúceho do oka, ktorý spôsobuje zrakové nepohodlie, znižuje kontrast videnia a v doprave paradoxne ohrozuje bezpečnosť. 3. Presvetľovanie (light trespass): nechcené svetlo prenikajúce za hranice osvetľovaného priestoru – napríklad pouličná lampa svietiaca priamo do okna spálne. 4. Svetelný chaos (clutter): husté, mätúce a nekoordinované zhluky svetelných zdrojov, typické pre komerčné zóny a neprehľadné križovatky.',
        ],
      },
      {
        id: 'new6-sec-2',
        heading: 'Fyzika rozptylu svetla v atmosfére: Prečo studená biela škodí viac',
        paragraphs: [
          'Keď nevhodne konštruované svietidlo vyžiari svetelné lúče smerom nahor do atmosféry, dochádza k interakcii fotónov s časticami vzduchu. V čistej atmosfére dominuje Rayleighov rozptyl na molekulách dusíka a kyslíka. Intenzita tohto rozptylu je nepriamo úmerná štvrtej mocnine vlnovej dĺžky svetla: I ∝ 1 / λ^4. To znamená, že modré svetlo s vlnovou dĺžkou 450 nm sa v atmosfére rozptyľuje približne 4,4-krát silnejšie než teplé jantárové svetlo s vlnovou dĺžkou 650 nm.',
          'Nekontrolovaná masívna výmena starších sodíkových výbojok (s teplým žltým svetlom okolo 2 000 K) za lacné, studené biele LED svietidlá s farebnou teplotou 4 000 až 5 000 K spôsobila v mnohých regiónoch dramatický nárast svetelnej žiary. Studené LED diódy majú obrovský emisný pík práve v modrej oblasti spektra. K tomu sa pridáva Mieov rozptyl na aerosóloch, prachu a mikroskopických kvapôčkach vody (hmle), ktorý rozptyľuje svetlo všetkých vlnových dĺžok prevažne v smere lúča. Výsledkom je, že jediné zle tienené svietidlo dokáže znehodnotiť kvalitu nočnej oblohy na vzdialenosť desiatok kilometrov.',
        ],
        calloutTitle: 'Zákon Rayleighovho rozptylu',
        calloutText: 'Pretože modré svetlo sa v atmosfére rozptyľuje viac než 4-krát silnejšie než teplé oranžové svetlo, inštalácia studených bielych LED zdrojov dramaticky zvyšuje svetelnú žiaru nad celou krajinou.',
      },
      {
        id: 'new6-sec-3',
        heading: 'Dopady na biotu, nočný hmyz a cirkadiánne rytmy človeka',
        paragraphs: [
          'Život na Zemi sa vyvíjal miliardy rokov v neprerušenom striedaní svetlého dňa a tmavej noci. Zavedenie nočného osvetlenia predstavuje pre ekosystémy bezprecedentný šok. Nočný hmyz, ktorý využíva vzdialené svetlo Mesiaca a hviezd na priečnu orientáciu pri lete, je umelým svetlom fatálne zmätený. Svietidlo funguje ako smrtiaca pasca: hmyz okolo neho vyčerpane krúži, až uhynie od vyčerpania alebo sa stane ľahkou korisťou predátorov. Svetelný smog tak priamo prispieva k celosvetovému kolapsu populácií hmyzu, ktorý zabezpečuje opeľovanie a tvorí základ potravinových reťazcov. Migrujúce vtáky orientujúce sa podľa hviezd narážajú do osvetlených mrakodrapov a morské korytnačky po vyliahnutí blúdia do vnútrozemia namiesto k temnému horizontu mora.',
          'U ľudí má nočné svetlo zásadný fyziologický dopad. Naša sietnica obsahuje špecializované gangliové bunky (ipRGC) s fotopigmentom melanopsínom, ktoré neslúžia na videnie, ale synchronizujú vnútorné biologické hodiny tela v hypotalame. Tieto bunky sú extrémne citlivé na modré svetlo. Prítomnosť modrej zložky svetla v nočných hodinách okamžite zastavuje sekréciu melatonínu – kľúčového hormónu tmy a spánku produkovaného epifýzou. Melatonín je mocným antioxidantom s preukázanými onkostatickými a regeneračnými účinkami. Jeho chronický deficit vedie k poruchám spánku, depresívnym stavom, oslabeniu imunity a zvýšenému riziku metabolických a kardiovaskulárnych ochorení.',
        ],
        inlineImage: {
          url: IMAGES.starrySkyEso,
          alt: 'Tmavá nočná obloha bez svetelného smogu',
          caption: 'Tmavá nočná obloha je nevyhnutná pre správne fungovanie cirkadiánnych rytmov živých organizmov aj človeka.',
        },
      },
      {
        id: 'new6-sec-4',
        heading: 'Bortleho stupnica a modelová hodnota tmy v Arnutovciach',
        paragraphs: [
          'Na exaktné hodnotenie kvality nočnej oblohy zaviedol americký astronóm John E. Bortle v roku 2001 deväťstupňovú škálu. Trieda 1 predstavuje absolútne panenskú prírodnú tmu (napr. na náhorných plošinách v Čile či na Havaji), kde Mliečna cesta vrhá tiene na zem. Trieda 9 reprezentuje stred veľkomesta, kde je obloha ožiarená natoľko, že voľným okom vidno iba Mesiac a najjasnejšie planéty.',
          'V projektových podkladoch Observatória Orion uvádzame pre Arnutovce (515 m n. m. pri Slovenskom raji) orientačnú triedu Bortle 4 (vidiecko-predmestská obloha). Ide o modelový odhad odvodený z geografie Hornádskej kotliny, nie o nové úradné meranie jasu oblohy. Bortleho škála má navyše jasné metodické limity: ide o subjektívne vizuálne hodnotenie citlivé na adaptáciu oka, vlhkosť vzduchu a priehľadnosť atmosféry, preto sa pri exaktnom monitoringu dopĺňa prístrojovým meraním SQM (Sky Quality Meter). Pri Bortle 4 je Mliečna cesta zreteľná, hoci smerom k mestám (Spišská Nová Ves, Levoča, Poprad) vidno svetelné kupoly – udržanie tohto stavu je cieľom iniciatívy Posledná hviezda.',
        ],
      },
      {
        id: 'new6-sec-5',
        heading: 'Princípy zodpovedného osvetľovania: Tri piliere ochrany',
        paragraphs: [
          'Ochrana nočnej oblohy neznamená vypnúť všetky svetlá a vrátiť sa do stredoveku. Moderné technológie umožňujú svietiť bezpečne, komfortne a zároveň s nulovým negatívnym vplyvom na nočné prostredie. Medzinárodná organizácia DarkSky International definuje tri základné technické piliere:',
          '1. Smerovanie a tienenie: Každé vonkajšie svietidlo musí byť konštruované ako plne tienené (Full Cut-off) s rovným krycím sklom inštalovaným rovnobežne so zemou. Žiadne svetlo nesmie unikať do horného polpriestoru nad horizontálnu rovinu (ULR = 0 %). Svietiť sa má výhradne tam, kde sa pohybujú ľudia – na chodník a cestu, nie do fasád domov, do korún stromov ani do oblakov. 2. Teplota chromatickosti: Pre vonkajšie osvetlenie je nutné voliť teplé zdroje svetla s náhradnou teplotou chromatickosti maximálne 2 700 K, ideálne 2 200 K alebo oranžové PC-Amber LED technológie, ktoré takmer neobsahujú škodlivú modrú zložku spektra. 3. Časové riadenie a intenzita: Osvetlenie má byť stmievateľné. Po 22:00 alebo polnoci, keď doprava ustane, by mali inteligentné systémy znížiť svetelný tok o 50 až 70 % alebo využívať pohybové senzory.',
        ],
      },
      {
        id: 'new6-sec-6',
        heading: 'Zhrnutie: Spoločná zodpovednosť za zachovanie hviezdnej oblohy',
        paragraphs: [
          'Hviezdna nočná obloha je spoločným kultúrnym a prírodným dedičstvom celého ľudstva. Na rozdiel od iných foriem environmentálneho znečistenia – ako sú mikroplasty v oceánoch či rádioaktívny odpad – má svetelné znečistenie obrovskú výhodu: je okamžite vratné. V okamihu, keď nevhodné svietidlo vypneme alebo správne zacloníme, škodlivý vplyv rýchlosťou svetla zaniká. Zodpovedným prístupom obcí, podnikov aj jednotlivcov na Spiši môžeme vrátiť čistú nočnú oblohu a zdravé prostredie budúcim generáciám.',
        ],
      },
    ],
    multimedia: [
      {
        id: 'mm-new6-metrics',
        kind: 'infographic',
        title: 'Bortleho stupnica kvality nočnej oblohy a parametre svietenia',
        subtitle: 'Kritériá a porovnanie podmienok pozorovania',
        metrics: [
          { label: 'Bortle 1–2', value: 'Prírodná tma', note: 'Zodiakálne svetlo, Mliečna cesta vrhá tiene' },
          {
            label: 'Bortle 4 (Arnutovce)',
            value: 'Vidiecka obloha (model)',
            note: 'Mliečna cesta bohatá na štruktúry, svetelné kupoly pri obzore',
          },
          {
            label: 'Bortle 7–9',
            value: 'Predmestie a veľkomesto',
            note: 'Mliečna cesta úplne neviditeľná, obloha sivá',
          },
          {
            label: 'Zásada DarkSky',
            value: 'ULR = 0 % & ≤ 2 700 K',
            note: 'Plné tienenie svetla nad horizont a teplý odtieň',
          },
        ],
      },
    ],
    seo: {
      seoTitle: 'Svetelné znečistenie a ochrana nočnej oblohy | Observatórium Orion',
      metaDescription: 'Komplexný rozbor svetelného znečistenia: formy svetelného smogu, Rayleighov rozptyl, vplyv na ekosystémy a cirkadiánny rytmus, Bortleho stupnica a pravidlá správneho osvetľovania.',
      keywords: [
        'svetelné znečistenie',
        'ochrana nočnej oblohy',
        'Bortleho stupnica',
        'Rayleighov rozptyl',
        'cirkadiánny rytmus',
        'melatonín',
        'DarkSky',
        'Arnutovce',
      ],
      canonicalUrl: 'https://observatorium-orion.sk/#magazin/clanok/svetelne-znecistenie-a-ochrana-nocnej-oblohy-poskodenie-tmy',
      ogImage: IMAGES.starrySkyEso,
      altText: 'Nočná hviezdna obloha a ochrana pred svetelným znečistením',
    },
  },
  {
    id: 'art-ai-draft-eso-vlt',
    slug: 'ai-navrh-eso-vlt-atmosfery-exoplanet',
    title: 'Analýza atmosfér horúcich Jupiterov z dát VLT: Návrh redakčného článku',
    categoryId: 'vedecke-vyskumy',
    heroImage: IMAGES.jwstDeepField,
    heroAlt: 'Návrh vedeckého spracovania spektrálnych meraní',
    intro:
      'Prípravný redakčný materiál čakajúci na autorizáciu a kontrolu šéfredaktorom observatória.',
    publishedAt: '2026-12-16',
    createdAt: '2026-12-16T12:00:00Z',
    author: 'Observatórium Orion',
    readTimeMinutes: 5,
    isFeatured: false,
    cardVariant: 'small',
    manualTags: ['Vedecký objav'],
    astronomicalObjects: ['WASP-76b', 'VLT ESPRESSO'],
    sourceOrganizations: ['ESO'],
    verificationLevel: 'Predbežný výsledok',
    verificationSummary: 'Čaká na kontrolu administrátorom observatória.',
    status: 'Čaká na schválenie',
    archived: false,
    generatedByAi: true,
    approvedByAdmin: false,
    linkedEventSlugs: [],
    adminSourcesForReview: [
      {
        organization: 'ESO',
        title: 'Draft press release VLT 2026',
        note: 'Skontrolovať spektrálne grafy pred schválením',
      },
    ],
    sections: [
      {
        id: 'draft-sec-1',
        heading: 'Pozorovací protokol',
        paragraphs: ['Koncept textu čakajúci na schválenie.'],
      },
    ],
    multimedia: [],
    seo: {
      seoTitle: 'Koncept ESO VLT | Observatórium Orion',
      metaDescription: 'Koncept redakčného článku.',
      keywords: ['koncept', 'draft'],
      canonicalUrl: 'https://observatorium-orion.sk/#magazin/clanok/ai-navrh-eso-vlt-atmosfery-exoplanet',
      ogImage: IMAGES.jwstDeepField,
      altText: 'Koncept',
    },
  },
];

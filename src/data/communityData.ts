import { IMAGES } from './observatoryData';

export interface CommunityChallenge {
  id: string;
  level: 'Voľným okom' | 'Triéder / malý ďalekohľad' | 'Arnutovce';
  title: string;
  goal: string;
  tip: string;
  estimatedMinutes: string;
}

export interface ObjectOfMonthTemplate {
  id: string;
  editionLabel: string;
  name: string;
  designation: string;
  type: string;
  constellation: string;
  image: string;
  summary: string;
  inBresser130: string;
  specs: { label: string; value: string }[];
  linkedArticleId: string;
}

export interface WeeklyQuizQuestion {
  id: string;
  editionLabel: string;
  question: string;
  options: { id: string; text: string }[];
  correctOptionId: string;
  explanation: string;
}

export interface CosmicRecordItem {
  id: string;
  category: 'Slnečná sústava' | 'Hviezdy' | 'Hlboký vesmír';
  title: string;
  metricValue: string;
  objectName: string;
  detail: string;
  linkedArticleId?: string;
}

export interface MythFactItem {
  id: string;
  topic: 'Optika' | 'Pozorovanie' | 'Vesmír';
  myth: string;
  fact: string;
  beginnerTakeaway: string;
}

export interface ObservingMistakeItem {
  id: string;
  symptom: string;
  mistakeTitle: string;
  whyItHappens: string;
  fixAction: string;
}

export interface RoadmapStepItem {
  step: string;
  title: string;
  budgetHint: string;
  summary: string;
  checklist: string[];
}

export interface BeginnerGearTier {
  id: 'zero' | 'binoculars' | 'telescope';
  label: string;
  title: string;
  budgetLabel: string;
  recommendation: string;
  items: { name: string; purpose: string }[];
  avoidWarning: string;
}

export interface SafetyRuleItem {
  id: string;
  priority: 'Kritická bezpečnosť' | 'Ochrana tmy a techniky';
  title: string;
  description: string;
}

export interface CitizenScienceActivity {
  id: string;
  typeLabel: 'Praktická pomoc tme' | 'Globálna občianska veda (externé iniciatívy)';
  title: string;
  description: string;
  howToStart: string;
  honestyNote: string;
}

export const COMMUNITY_CHALLENGES: CommunityChallenge[] = [
  {
    id: 'ch-dark-adapt',
    level: 'Voľným okom',
    title: '20 minút tmy bez obrazovky mobilu',
    goal: 'Doprajte očiam čas prispôsobiť sa nočnej tme na dvore alebo lúke bez jediného pohľadu na jasný displej.',
    tip: 'Po približne 20 minútach uvidíte aj slabšie hviezdy, ktoré sa pri príchode z izby zdali neviditeľné.',
    estimatedMinutes: '20 min',
  },
  {
    id: 'ch-orion-belt',
    level: 'Voľným okom',
    title: 'Nájdi Oriónov pás a orientuj sa na oblohe',
    goal: 'Počas jasného zimného večera vyhľadajte tri charakteristické hviezdy Oriónovho pásu v jednej línii nad južným obzorom.',
    tip: 'Predĺžením línie pásu smerom doľava nadol narazíte na najjasnejšiu hviezdu nočnej oblohy – Sírius.',
    estimatedMinutes: '10 min',
  },
  {
    id: 'ch-moon-terminator',
    level: 'Triéder / malý ďalekohľad',
    title: 'Preskúmaj tieň na hranici mesačného svetla a tmy',
    goal: 'Pozrite sa na Mesiac mimo splnu (ideálne okolo prvej alebo poslednej štvrte) a sledujte dlhé tiene kráterov.',
    tip: 'V splne je svetlo príliš ploché – najviac detailov vidieť práve pri rozhraní dňa a noci (terminátore).',
    estimatedMinutes: '15 min',
  },
  {
    id: 'ch-jupiter-moons',
    level: 'Triéder / malý ďalekohľad',
    title: 'Spočítaj Galileove mesiace pri Jupiteri',
    goal: 'Cez statívový triéder alebo náš Bresser Spica 130/650 nájdite drobné bodky vedľa kotúčika Jupitera.',
    tip: 'Mesiace Io, Európa, Ganymedes a Kallisto menia vzájomnú polohu každú noc, niekedy už v priebehu hodín.',
    estimatedMinutes: '15 min',
  },
  {
    id: 'ch-arnutovce-layers',
    level: 'Arnutovce',
    title: 'Zimný test trpezlivosti a vrstvenia v Arnutovciach',
    goal: 'Príďte na lúku pred domom alebo dolný kraj Arnutoviec teplejšie oblečení, než sa vám zdá potrebné, a doprajte ďalekohľadu čas vychladnúť.',
    tip: 'Nezabudnite teplú čiapku, hrubé ponožky a horúci mätový čaj v termoske – pri statíve telo chladne rýchlo.',
    estimatedMinutes: '45 min',
  },
];

export const OBJECT_OF_MONTH_SAMPLES: ObjectOfMonthTemplate[] = [
  {
    id: 'oom-m42',
    editionLabel: 'Ukážkový obsahový vzor č. 1 · Zimná dominanta',
    name: 'Veľká hmlovina v Orióne',
    designation: 'M42 / NGC 1976',
    type: 'Emisná hmlovina (hviezdna pôrodnica)',
    constellation: 'Orión',
    image: IMAGES.orionHubble,
    summary:
      'Práve pohľad na jadro M42 cez 20 mm okulár rozhodol o názve nášho amatérskeho projektu. Ide o oblasť zrodu nových hviezd viditeľnú za dobrých podmienok aj ako hmlistá hviezdička v „meči“ Orióna.',
    inBresser130:
      'V ďalekohľade Bresser Spica 130/650 EQ3 sa ukáže ako jemný striebristosivý závoj v tvare rozprestretých krídel so štvoricou mladých hviezd Trapézu v samotnom jadre.',
    specs: [
      { label: 'Vzdialenosť', value: 'cca 1 344 svet. rokov' },
      { label: 'Odporúčaný okulár', value: '20 mm (32,5×) a 10 mm' },
      { label: 'Ako vyzerá naživo', value: 'Čiernobielo, jemný obláčik' },
    ],
    linkedArticleId: 'm42-orion',
  },
  {
    id: 'oom-m45',
    editionLabel: 'Ukážkový obsahový vzor č. 2 · Jesenná a zimná klasika',
    name: 'Plejády (Sedem sestier)',
    designation: 'M45',
    type: 'Otvorená hviezdokopa',
    constellation: 'Býk',
    image: IMAGES.pleiadesWiki,
    summary:
      'Skupina mladých horúcich hviezd, ktoré pozná takmer každý na prvý pohľad voľným okom ako malý zhluk pripomínajúci miniatúrny vozík.',
    inBresser130:
      'Najkrajší obraz poskytuje nízke zväčšenie (20 mm okulár alebo širokouhlý triéder), keď sa do jedného zorného poľa zmestia desiatky jasných modrobielych hviezd naraz.',
    specs: [
      { label: 'Vzdialenosť', value: 'cca 444 svet. rokov' },
      { label: 'Odporúčaný okulár', value: '20 mm alebo triéder 10×50' },
      { label: 'Ako vyzerá naživo', value: 'Ostré drahokamové body' },
    ],
    linkedArticleId: 'pleiades-m45',
  },
];

export const WEEKLY_QUIZ_SAMPLES: WeeklyQuizQuestion[] = [
  {
    id: 'q-colors',
    editionLabel: 'Ukážkový príklad otázky č. 1',
    question:
      'Prečo v okulári amatérskeho ďalekohľadu nevidíme hmloviny žiarivo červené alebo modré ako na fotografiách?',
    options: [
      { id: 'a', text: 'Ďalekohľad má čiernobiely filter na zvýšenie ostrosti' },
      { id: 'b', text: 'Ľudské oko pri slabom svetle v noci prepína na tyčinky, ktoré farby nerozoznávajú' },
      { id: 'c', text: 'Zemská atmosféra pohltí všetky farby okrem bielej' },
    ],
    correctOptionId: 'b',
    explanation:
      'Správne. Ľudská sietnica používa v tme citlivejšie tyčinky namiesto čapíkov, takže slabé objekty hlbokého vesmíru vnímame v odtieňoch sivej. Farby zachytí až dlhá expozícia fotoaparátom alebo kamerou.',
  },
  {
    id: 'q-numbers',
    editionLabel: 'Ukážkový príklad otázky č. 2',
    question:
      'Čo znamenajú čísla 130/650 v názve nášho ďalekohľadu Bresser Spica 130/650 EQ3?',
    options: [
      { id: 'a', text: 'Maximálne zväčšenie 130× a hmotnosť 650 gramov' },
      { id: 'b', text: 'Priemer hlavného zrkadla 130 mm a ohniskovú vzdialenosť 650 mm' },
      { id: 'c', text: 'Počet hviezd v katalógu a rok výroby modelu' },
    ],
    correctOptionId: 'b',
    explanation:
      'Správne. Priemer optiky (130 mm) určuje, koľko svetla prístroj zachytí, a ohnisková vzdialenosť (650 mm) spolu s okulárom určuje výsledné zväčšenie.',
  },
  {
    id: 'q-redlight',
    editionLabel: 'Ukážkový príklad otázky č. 3',
    question:
      'Prečo amatérski astronómovia v noci pri mapách a montáži používajú slabú červenú čelovku?',
    options: [
      { id: 'a', text: 'Aby červené svetlo nenarušilo adaptáciu zraku na tmu' },
      { id: 'b', text: 'Lebo červené svetlo priťahuje menej oblačnosti' },
      { id: 'c', text: 'Aby zrkadlo ďalekohľadu lepšie odrážalo planéty' },
    ],
    correctOptionId: 'a',
    explanation:
      'Správne. Tlmené červené svetlo minimálne narúša zrakovú adaptáciu na tmu, kým jediný pohľad do jasnej bielej baterky alebo mobilu vás vráti o desiatky minút späť.',
  },
];

export const COSMIC_RECORDS: CosmicRecordItem[] = [
  {
    id: 'rec-olympus',
    category: 'Slnečná sústava',
    title: 'Najvyššia známa hora Slnečnej sústavy',
    metricValue: 'cca 21,9 km',
    objectName: 'Olympus Mons (Mars)',
    detail:
      'Obrovská štítová sopka na Marse prevyšuje Mount Everest takmer dvaapollkrát. Vďaka nižšej gravitácii Marsu a absencii posunu litosférických dosiek mohla láva rásť na jednom mieste do extrémnej výšky.',
    linkedArticleId: 'mars',
  },
  {
    id: 'rec-venus',
    category: 'Slnečná sústava',
    title: 'Najteplejšia planéta (napriek 2. miestu od Slnka)',
    metricValue: 'cca +465 °C',
    objectName: 'Venuša',
    detail:
      'Hoci je Merkúr bližšie k Slnku, hustá atmosféra Venuše tvorená prevažne oxidom uhličitým vytvára extrémny skleníkový efekt, ktorý udržuje povrch teplejší než v rozpálenej peci.',
    linkedArticleId: 'venus',
  },
  {
    id: 'rec-sirius',
    category: 'Hviezdy',
    title: 'Najjasnejšia hviezda nočnej oblohy',
    metricValue: '-1,46 mag',
    objectName: 'Sírius (Veľký pes)',
    detail:
      'V zime žiari nízko vľavo pod súhvezdím Orión. Jeho výrazná jasnosť vyplýva z kombinácie vysokej svietivosti a relatívne malej vzdialenosti približne 8,6 svetelného roka od Zeme.',
    linkedArticleId: 'sirius',
  },
  {
    id: 'rec-m31',
    category: 'Hlboký vesmír',
    title: 'Najvzdialenejší bežný cieľ viditeľný voľným okom',
    metricValue: 'cca 2,5 mil. ly',
    objectName: 'Galaxia v Andromede (M31)',
    detail:
      'Za tmavej bezmesačnej noci mimo pouličných lámp (napríklad na dolnom kraji Arnutoviec) dokáže ľudské oko zachytiť svetlo celej susednej špirálovej galaxie, ktoré cestovalo približne 2,5 milióna rokov.',
    linkedArticleId: 'm31-andromeda',
  },
];

export const MYTHS_VS_FACTS: MythFactItem[] = [
  {
    id: 'mf-hubble-colors',
    topic: 'Pozorovanie',
    myth: '„Cez ďalekohľad uvidím hmloviny rovnako farebne a detailne ako na záberoch z Hubblovho teleskopu.“',
    fact: 'Naživo v okulári uvidíte hmloviny a galaxie takmer vždy čiernobielo, ako jemné striebristosivé obláčiky.',
    beginnerTakeaway:
      'Nie je to chyba ďalekohľadu ani zraku – priame svetlo z hmloviny je príliš slabé na farebné videnie, no pohľad na fotóny prichádzajúce priamo z vesmíru má neopakovateľné čaro.',
  },
  {
    id: 'mf-magnification',
    topic: 'Optika',
    myth: '„Dobrý ďalekohľad sa spozná podľa čo najväčšieho zväčšenia na krabici (napr. 600×).“',
    fact: 'Najdôležitejší parameter ďalekohľadu je priemer zrkadla alebo šošovky, ktorý zbiera svetlo – nie maximálne zväčšenie.',
    beginnerTakeaway:
      'Užitočné zväčšenie bežného 130 mm ďalekohľadu sa končí približne okolo 200×–260× pri ideálnom ovzduší; na väčšinu nocí stačí 32× až 130×.',
  },
  {
    id: 'mf-polaris',
    topic: 'Vesmír',
    myth: '„Polárka je najjasnejšia hviezda na nočnej oblohe.“',
    fact: 'Polárka je stredne jasná hviezda (okolo 48. miesta v jasnosti), výnimočná je svojou polohou takmer presne nad severným zemským pólom.',
    beginnerTakeaway:
      'Práve preto sa nehýbe ako ostatné hviezdy a slúži na rýchle zorientovanie ručnej paralaktickej montáže EQ3 na sever.',
  },
  {
    id: 'mf-winter-sun',
    topic: 'Vesmír',
    myth: '„V zime je mráz preto, že Zem je na svojej dráhe najďalej od Slnka.“',
    fact: 'Ročné obdobia spôsobuje sklon zemskej osi (cca 23,4°). V januári je Zem v skutočnosti Slnku najbližšie v celom roku (perihélium).',
    beginnerTakeaway:
      'Zimné mrazy na severe Slovenska sú dané nízkym uhlom dopadu slnečných lúčov a krátkym dňom, nie väčšou vzdialenosťou od Slnka.',
  },
];

export const COMMON_OBSERVING_MISTAKES: ObservingMistakeItem[] = [
  {
    id: 'err-window',
    symptom: 'Hviezdy sa vlnia a obraz je neostrý aj pri malom zväčšení.',
    mistakeTitle: 'Pozorovanie cez okno alebo z vyhriateho balkóna',
    whyItHappens:
      'Sklo okna láme svetlo a teplý vzduch unikajúci z miestnosti vytvára pred objektívom silnú turbulenciu.',
    fixAction:
      'Ďalekohľad vždy vyneste von na otvorenú plochu (dvor alebo lúku), kde má okolitý vzduch rovnomernú teplotu.',
  },
  {
    id: 'err-cooldown',
    symptom: 'Planéty ako Jupiter vyzerajú rozmazane ako pod vodou.',
    mistakeTitle: 'Chýbajúca tepelná stabilizácia zrkadla',
    whyItHappens:
      'Teplé zrkadlo z izby v mrazivom vzduchu vytvára priamo v tubuse prúdy vzduchu, kým nevyrovná teplotu s okolím.',
    fixAction:
      'Vyneste ďalekohľad von 30 až 45 minút pred pozorovaním, aby sa zrkadlo pokojne prispôsobilo vonkajšej teplote.',
  },
  {
    id: 'err-phone',
    symptom: 'V okulári zrazu nevidíte slabú hmlovinu ani hviezdokopu.',
    mistakeTitle: 'Pozeranie do jasného telefónu alebo bielej baterky',
    whyItHappens:
      'Biele svetlo v zlomku sekundy zruší nočnú adaptáciu očí, ktorá sa potom obnovuje ďalších 20 až 30 minút.',
    fixAction:
      'Používajte iba tlmenú červenú čelovku namierenú k zemi a vytlačené mapy alebo nočný červený režim obrazovky.',
  },
  {
    id: 'err-zoom',
    symptom: 'Objekt neviete nájsť a zorné pole je tmavé a roztrasené.',
    mistakeTitle: 'Hľadanie s najsilnejším okulárom hneď na začiatku',
    whyItHappens:
      'Krátky okulár (napr. 4 mm) zobrazuje len miniatúrny kúsok oblohy a znásobuje každé zachvenie montáže.',
    fixAction:
      'Začnite vždy najdlhším okulárom (u nás 20 mm), objekt vycentrujte a až potom prejdite na väčšie zväčšenie.',
  },
  {
    id: 'err-clothes',
    symptom: 'Po dvadsiatich minútach musíte pozorovanie predčasne ukončiť pre chlad.',
    mistakeTitle: 'Podcenenie zimného oblečenia',
    whyItHappens:
      'Pri chôdzi sa zahrejete, no pri státí vedľa ďalekohľadu v bezvetrí klesá pocitová teplota prekvapivo rýchlo.',
    fixAction:
      'Oblečte sa dvakrát teplejšie, než plánujete na prechádzku: termo vrstva, zateplené topánky, rukavice a teplý čaj.',
  },
];

export const BEGINNER_ROADMAP_STEPS: RoadmapStepItem[] = [
  {
    step: '01',
    title: 'Spoznajte oblohu vlastnými očami',
    budgetHint: 'Náklady: 0 €',
    summary:
      'Najlepší začiatok nepotrebuje žiadnu techniku. Naučte sa rozpoznať niekoľko základných súhvezdí podľa ročného obdobia.',
    checklist: [
      'Zorientujte sa podľa Veľkého voza a Polárky na severe.',
      'V zime si nájdite Orión, Býka s Plejádami a jasný Sírius.',
      'Vyskúšajte si 20 minút bez mobilu a sledujte rozdiel v počte hviezd.',
    ],
  },
  {
    step: '02',
    title: 'Vezmite si obyčajný triéder (ďalekohľad do ruky)',
    budgetHint: 'Často už máte doma (7×50 alebo 10×50)',
    summary:
      'Široké zorné pole triédra je najjednoduchšia cesta k desiatkam nových detailov bez zložitého nastavovania.',
    checklist: [
      'Prezerajte si mesačné moria a krátery pozdĺž terminátora.',
      'Objavte desiatky hviezd v Plejádach a prvé Galileove mesiace pri Jupiteri.',
      'Opierajte si ruky alebo použite jednoduchý fotostatív pre stabilný obraz.',
    ],
  },
  {
    step: '03',
    title: 'Naučte sa ručnú montáž a prvé okuláre',
    budgetHint: 'Prvý skutočný teleskop (napr. reflektor 130/650)',
    summary:
      'Bez elektroniky, ktorá všetko nájde sama, si vytvoríte vlastnú „vesmírnu detektívku“ a pochopíte pohyb oblohy.',
    checklist: [
      'Nacvičte si cez deň zosúladenie hľadáčika s hlavným tubusom na vzdialenom komíne či strome.',
      'Vyskúšajte ručné sledovanie objektov na paralaktickej montáži EQ3.',
      'Pochopte rozdiel medzi prehľadovým 20 mm a detailným 10 mm okulárom.',
    ],
  },
  {
    step: '04',
    title: 'Zapisujte si zážitky a pýtajte sa',
    budgetHint: 'Dlhodobá radosť',
    summary:
      'Krátke poznámky z každej noci vám ukážu, koľko ste sa naučili – a ak chcete, príďte si pohľad vyskúšať aj k nám na lúku.',
    checklist: [
      'Zaznamenajte si dátum, miesto a objekty v Astronomickom denníku.',
      'Porovnajte si očakávania a reálny vzhľad v okulári.',
      'Podeľte sa o pohľad s rodinou alebo priateľmi pod jasnou oblohou.',
    ],
  },
];

export const BEGINNER_GEAR_TIERS: BeginnerGearTier[] = [
  {
    id: 'zero',
    label: 'Úplný základ',
    title: 'Čo stačí na prvý večer pod hviezdami',
    budgetLabel: 'Do 30 € / často už doma',
    recommendation:
      'Skôr než kúpite prvý ďalekohľad, otestujte svoju trpezlivosť v noci s niekoľkými drobnosťami.',
    items: [
      { name: 'Teplé vrstvené oblečenie a čiapka', purpose: 'Najdôležitejšia „výbava“ – bez tepla nevydržíte pri oblohe dlho.' },
      { name: 'Červená čelovka (tlmené svetlo)', purpose: 'Čítanie mapy oblohy bez straty adaptácie zraku na tmu.' },
      { name: 'Vytlačená otočná mapka oblohy', purpose: 'Prehľad súhvezdí bez oslňujúcej obrazovky mobilu.' },
      { name: 'Termoska horúceho čaju a stolička', purpose: 'Pohodlie pri čakaní na ustálenie vzduchu a vyhľadávanie objektov.' },
    ],
    avoidWarning:
      'Nepoužívajte na začiatku silné LED baterky ani drahé sady farebných filtrov skôr, než spoznáte základné súhvezdia.',
  },
  {
    id: 'binoculars',
    label: 'Triéder (10×50)',
    title: 'Najlepší medzikrok bez zložitej montáže',
    budgetLabel: 'Orientačne 70 – 150 €',
    recommendation:
      'Poľovnícky alebo turistický triéder 10×50 (priblíženie 10×, priemer šošoviek 50 mm) ukáže prekvapivo veľa a ostane užitočný celý život.',
    items: [
      { name: 'Triéder 8×42 alebo 10×50', purpose: 'Veľké zorné pole pre Mliečnu dráhu, Plejády, M31 a Mesiac.' },
      { name: 'L-adaptér na bežný fotostatív', purpose: 'Pri 10× zväčšení udrží ruky bez chvenia.' },
      { name: 'Handrička z mikrovlákna a krytky', purpose: 'Ochrana pred večernou rosou pri prenášaní.' },
    ],
    avoidWarning:
      'Vyhnite sa lacným triédrom s červenými/oranžovými „rubínovými“ sklami a extrémnym zoomom typu 20–120×.',
  },
  {
    id: 'telescope',
    label: 'Prvý teleskop',
    title: 'Čo hľadať pri prvom skutočnom ďalekohľade',
    budgetLabel: 'Orientačne 250 – 450 €',
    recommendation:
      'Namiesto plastovej hračky na roztrasenej trojnožke sľubujúcej nereálne zväčšenie hľadajte stabilnú montáž a poctivé zrkadlo aspoň 114–130 mm (napr. náš Bresser Spica 130/650 EQ3 alebo stolný Dobson).',
    items: [
      { name: 'Optický priemer aspoň 130 mm', purpose: 'Dostatok svetla na hmlovinu M42, prstence Saturnu a pásy Jupitera.' },
      { name: 'Dva základné okuláre (napr. 20 mm a 10 mm)', purpose: 'Prehľadový pohľad aj stredné detailné zväčšenie.' },
      { name: 'Stabilná montáž (EQ3 alebo Dobsonova debnička)', purpose: 'Aby objekt pri dotyku ruky neutiekol zo zorného poľa.' },
    ],
    avoidWarning:
      'Pozor na hypermarketové teleskopy na tenkých hliníkových nohách označené lákavým nápisom „Zväčšenie 675×“.',
  },
];

export const SAFETY_AND_ETHICS_RULES: SafetyRuleItem[] = [
  {
    id: 'safe-sun',
    priority: 'Kritická bezpečnosť',
    title: 'Nikdy nemierte na Slnko bez certifikovaného objektívového filtra',
    description:
      'Pohľad na Slnko cez akýkoľvek ďalekohľad, triéder alebo hľadáčik bez riadne upevneného certifikovaného slnečného filtra vpredu pred objektívom vedie k okamžitému a nezvratnému poškodeniu zraku. Nepoužívajte malé sklíčka skrutkované priamo do okulára.',
  },
  {
    id: 'safe-dark-terrain',
    priority: 'Kritická bezpečnosť',
    title: 'Pohyb v tme a mraze na lúke',
    description:
      'Na nerovnom teréne lúky kráčajte pokojne so slabým červeným svetlom k zemi. Dávajte pozor na nohy statívu, káble napájania kamery a v zime na námrazu.',
  },
  {
    id: 'ethic-light',
    priority: 'Ochrana tmy a techniky',
    title: 'Rešpektujte adaptáciu očí ostatných pozorovateľov',
    description:
      'Pri príchode autom zhasnite diaľkové aj stretávacie svetlá čo najskôr. Na mieste nepoužívajte blesk fotoaparátu, silné čelovky ani jasnú obrazovku telefónu.',
  },
  {
    id: 'ethic-village',
    priority: 'Ochrana tmy a techniky',
    title: 'Pokoj dedinskej noci a šetrenie svetlom doma',
    description:
      'V Arnutovciach pozorujeme v blízkosti susedov – udržiavame nočný pokoj a sami sa snažíme minimalizovať zbytočné vonkajšie svietenie smerujúce do oblohy.',
  },
];

export const CITIZEN_SCIENCE_OPTIONS: CitizenScienceActivity[] = [
  {
    id: 'cs-light-pollution',
    typeLabel: 'Praktická pomoc tme',
    title: 'Meranie a znižovanie svetelného znečistenia v okolí',
    description:
      'Najpriamejšia pomoc je rozumné osvetlenie vlastného dvora: teplé svetlo nasmerované nadol, spínané iba vtedy, keď ho reálne potrebujete.',
    howToStart:
      'Sledujte, koľko hviezd v Orióne či Malom voze dokážete napočítať zo svojej ulice a porovnajte si to s tmavšou časťou obce.',
    honestyNote:
      'Observatórium Orion neprevádzkuje automatizovanú sieť senzorov; osvete o svetelnom smogu sa venujeme amatérsky aj v dokumentárnom projekte Posledná hviezda.',
  },
  {
    id: 'cs-globe-at-night',
    typeLabel: 'Globálna občianska veda (externé iniciatívy)',
    title: 'Zapojenie do medzinárodných kampaní sledovania jasu oblohy',
    description:
      'Medzinárodné dobrovoľnícke programy (napr. celosvetové kampane na odhad limitnej magnitúdy súhvezdí voľným okom) zbierajú jednoduché pozorovania kvality nočnej oblohy od bežných ľudí.',
    howToStart:
      'Vyhľadajte si oficiálne portály občianskej vedy ako Globe at Night a zadajte svoj odhad jasu oblohy priamo do ich formulára.',
    honestyNote:
      'Ide o samostatné externé iniciatívy; náš web tieto vedecké údaje nezhromažďuje ani neodovzdáva žiadnemu ústavu.',
  },
  {
    id: 'cs-galaxy-zoo',
    typeLabel: 'Globálna občianska veda (externé iniciatívy)',
    title: 'Online klasifikácia snímok galaxií a kráterov z pohodlia domova',
    description:
      'Keď je zamračené, verejnosť môže cez overené platformy občianskej vedy (napr. Zooniverse / Galaxy Zoo) pomáhať astronómom triediť tvary galaxií alebo mesačné útvary na skutočných snímkach.',
    howToStart:
      'Stačí počítač alebo tablet, krátke zaškolenie na portáli projektu a chuť prezerať reálne astronomické fotografie.',
    honestyNote:
      'Bezpečná aktivita z domu – nevyžaduje vlastný teleskop ani predchádzajúce odborné vzdelanie.',
  },
  {
    id: 'cs-meteors',
    typeLabel: 'Praktická pomoc tme',
    title: 'Vizuálne počítanie meteorov počas rojov (napr. Perzeidy)',
    description:
      'Ležadlová astronómia bez ďalekohľadu: zaznamenávanie počtu videných meteorov, času okna a smeru poľa počas letných alebo zimných meteorických rojov.',
    howToStart:
      'Zapisujte si presné časy a orientačnú oblačnosť počas pozorovania v Astronomickom denníku pre vlastné dlhodobé porovnanie.',
    honestyNote:
      'Záznamy v našom denníku slúžia výhradne pre vašu osobnú radosť v prehliadači, nejde o vedeckú databázu.',
  },
];

import { EncyclopediaArticle } from '../types/encyclopedia';

export const DEEP_SPACE_AND_SCIENCE_ARTICLES: EncyclopediaArticle[] = [
  {
    id: 'sirius',
    category: 'hviezdy',
    name: { sk: 'Sírius (α Canis Majoris)', en: 'Sirius (α Canis Majoris)' },
    scientificDesignation: 'HD 48915 · HIP 32349 · α CMa',
    objectType: { sk: 'Dvojhviezda (A1V + DA2)', en: 'Binary Star (A1V + DA2)' },
    image: '',
    imageCaption: {
      sk: 'Najjasnejšia hviezda nočnej oblohy v súhvezdí Veľkého psa.',
      en: 'The brightest star in Earth’s night sky located in Canis Major.',
    },
    raHours: 6.75,
    decDeg: -16.72,
    raFormatted: '06h 45m 09s',
    decFormatted: '-16° 42′ 58″',
    constellationId: 'cma',
    constellationName: { sk: 'Veľký pes', en: 'Canis Major' },
    distanceLabel: { sk: '8,60 svetelného roka (2,64 pc)', en: '8.60 light-years (2.64 pc)' },
    distanceLySort: 8.6,
    diameterKm: 2380000,
    apparentMag: -1.46,
    surfaceTempK: 9940,
    visibleInBresser130: true,
    nakedEyeVisible: true,
    summary: {
      sk: 'Najjasnejšia hviezda pozemskej nočnej oblohy (magnitúda -1,46). Ide o dvojhviezdny systém tvorený jasnou bielou hviezdou Sírius A a hustým bielym trpaslíkom Sírius B, ktorý ju obehne raz za 50,1 roka.',
      en: 'The brightest star in the night sky (-1.46 mag), actually a binary system consisting of the luminous A1V star Sirius A and the dense white dwarf companion Sirius B orbiting every 50.1 years.',
    },
    scientificOverview: {
      sk: 'Sírius A má dvojnásobok hmotnosti Slnka a vyžaruje 25,4-krát viac energie. Jeho mimoriadna zdanlivá jasnosť je kombináciou vysokej svietivosti a veľmi malej vzdialenosti — len 8,6 svetelného roka od Zeme.',
      en: 'Sirius A has twice the Sun’s mass and 25.4 times its luminosity. Its brilliance in our sky stems from both high intrinsic output and its proximity at just 8.6 light-years.',
    },
    geologyOrStructure: {
      sk: 'Sírius B má hmotnosť takmer rovnakú ako Slnko (1,02 M☉), no stlačenú do objemu približne veľkosti planéty Zem.',
      en: 'Sirius B packs 1.02 solar masses into a degenerate carbon-oxygen sphere roughly the diameter of Earth.',
    },
    atmosphereOrMedium: {
      sk: 'Spektrum Síria A vykazuje obohatenie o ťažšie prvky ako železo oproti Slnku.',
      en: 'Sirius A displays elevated iron-group metal abundances in its radiative atmosphere.',
    },
    parameters: [
      { label: { sk: 'Vzdialenosť', en: 'Distance' }, value: { sk: '8,60 ± 0,04', en: '8.60 ± 0.04' }, unit: 'sv. roka / ly' },
      { label: { sk: 'Zdanlivá magnitúda', en: 'Apparent Mag' }, value: { sk: '-1,46', en: '-1.46' }, unit: 'mag' },
      { label: { sk: 'Teplota (Sírius A)', en: 'Temperature (Sirius A)' }, value: { sk: '9 940', en: '9,940' }, unit: 'K' },
      { label: { sk: 'Teplota (Sírius B)', en: 'Temperature (Sirius B)' }, value: { sk: '25 200', en: '25,200' }, unit: 'K' },
    ],
    originAndEvolution: {
      sk: 'Vek systému je asi 230 miliónov rokov. Pôvodne hmotnejší Sírius B už prešiel štádiom červeného obra a stal sa bielym trpaslíkom pred ~120 miliónmi rokov.',
      en: 'Roughly 230 Myr old; the originally more massive Sirius B evolved into a red giant and collapsed into a white dwarf ~120 Myr ago.',
    },
    observabilityFromEarth: {
      sk: 'Na zimnej večernej oblohe na Slovensku žiari nízko nad juhom v predĺžení Oriónovho pásu. Pre nízku výšku často bliká všetkými farbami v dôsledku atmosférickej refrakcie.',
      en: 'Visible low in the southern winter sky by following Orion’s Belt downward. Atmospheric turbulence often makes it scintillation-flash in rainbow hues.',
    },
    arnutovceTelescopeNote: {
      sk: 'V Arnutovciach je Sírius oslnivý diamant v okulári. Rozlíšenie slabého sprievodcu Síria B (+8,4 mag) je v 130 mm reflektore veľmi náročné pre silný jas primárnej zložky.',
      en: 'Dazzling white jewel in our 130/650 telescope; splitting faint Sirius B (+8.4 mag) is challenging in 130 mm optics due to glare.',
    },
    discoveryHistory: [
      { year: '1844', title: { sk: 'Predpoveď neviditeľného sprievodcu', en: 'Astrometric Prediction' }, detail: { sk: 'Friedrich Bessel odvodil existenciu Síria B z vlnenia dráhy Síria A.', en: 'Friedrich Bessel deduced Sirius B from wobbles in Sirius A’s proper motion.' } },
      { year: '1862', title: { sk: 'Vizuálny objav Alvanom Clarkom', en: 'Visual Discovery' }, detail: { sk: 'Alvan Graham Clark prvýkrát zbadal Síria B pri testovaní nového refraktora.', en: 'Alvan Graham Clark first spotted Sirius B while testing an 18.5-inch lens.' } },
    ],
    missions: [
      { sk: 'ESA Gaia & HST (presná astrometria a hmotnosť Síria B)', en: 'ESA Gaia & Hubble Space Telescope (precision astrometry)' },
    ],
    curiosities: [
      { sk: 'V starovekom Egypte ohlasoval heliakálny východ Síria každoročné záplavy Nílu.', en: 'In ancient Egypt, Sirius’s heliacal rising heralded the annual flooding of the Nile.' },
    ],
    relatedIds: ['orion-constellation', 'betelgeuse', 'sun'],
    visualChartNote: {
      sk: 'Jedna z najbližších hviezd viditeľných voľným okom (8,6 ly).',
      en: 'One of the closest naked-eye stars to Earth at 8.6 ly.',
    },
    references: [
      { source: 'SIMBAD', title: { sk: 'SIMBAD Astronomical Database: * alf CMa', en: 'SIMBAD Astronomical Database: * alf CMa' }, identifier: 'alf CMa', url: 'https://simbad.idia.ac.za/simbad/sim-id?Ident=Sirius' },
      { source: 'ESA', title: { sk: 'ESA Hubble Portrait of Sirius A & B', en: 'ESA Hubble Portrait of Sirius A & B' }, url: 'https://esahubble.org/images/heic0516a/' },
    ],
    keywords: 'sírius sirius hviezda biely trpaslík veľký pes dvojhviezda',
  },
  {
    id: 'betelgeuse',
    category: 'hviezdy',
    name: { sk: 'Betelgeuze (α Orionis)', en: 'Betelgeuse (α Orionis)' },
    scientificDesignation: 'HD 39801 · HIP 27989 · α Ori',
    objectType: { sk: 'Červený nadobor (M1–M2 Ia-ab)', en: 'Red Supergiant (M1–M2 Ia-ab)' },
    image: '',
    imageCaption: {
      sk: 'Oranžovo-červený nadobor tvoriaci ľavé rameno súhvezdia Orión.',
      en: 'The orange-red supergiant marking the shoulder of Orion.',
    },
    raHours: 5.92,
    decDeg: 7.41,
    raFormatted: '05h 55m 10s',
    decFormatted: '+07° 24′ 25″',
    constellationId: 'ori',
    constellationName: { sk: 'Orión', en: 'Orion' },
    distanceLabel: { sk: 'cca 548 svetelných rokov', en: '~548 light-years' },
    distanceLySort: 548,
    diameterKm: 1060000000,
    apparentMag: 0.42,
    surfaceTempK: 3600,
    visibleInBresser130: true,
    nakedEyeVisible: true,
    summary: {
      sk: 'Masívny červený nadobor v súhvezdí Orión, ktorý je taký obrovský, že keby bol v strede našej slnečnej sústavy, pohltil by Merkúr, Venušu, Zem, Mars a siahal by takmer až k Jupiteru.',
      en: 'A colossal red supergiant in Orion; placed at the center of our Solar System, its surface would engulf Mercury, Venus, Earth, Mars, and reach toward Jupiter.',
    },
    scientificOverview: {
      sk: 'Betelgeuze je polopravidelná premenná hviezda v záverečnom štádiu života. V rokoch 2019–2020 výrazne zoslabla („Veľké stmievanie“) v dôsledku vyvrhnutia obrovského oblaku prachu, ktorý dočasne zatienil jej južnú pologuľu.',
      en: 'Betelgeuse is a semiregular variable star nearing the end of its life. During the 2019–2020 Great Dimming, it ejected a massive surface dust cloud that temporarily obscured part of its photosphere.',
    },
    geologyOrStructure: {
      sk: 'Obrovské konvekčné bunky na povrchu môžu dosahovať veľkosť celej zemskej obežnej dráhy.',
      en: 'Gigantic convective cells boiling on its surface rival the diameter of Earth’s orbit.',
    },
    atmosphereOrMedium: {
      sk: 'Obklopená rozľahlou obálkou strácaného plynu a prachu.',
      en: 'Surrounded by an extended, dusty circumstellar envelope from strong mass loss.',
    },
    parameters: [
      { label: { sk: 'Polomer', en: 'Radius' }, value: { sk: '~764', en: '~764' }, unit: 'R☉' },
      { label: { sk: 'Hmotnosť', en: 'Mass' }, value: { sk: '16,5 – 19', en: '16.5 – 19' }, unit: 'M☉' },
      { label: { sk: 'Teplota povrchu', en: 'Surface Temp' }, value: { sk: '3 600', en: '3,600' }, unit: 'K' },
      { label: { sk: 'Magnitúda', en: 'Apparent Mag' }, value: { sk: '0,0 až +1,6', en: '0.0 to +1.6' }, unit: 'mag' },
    ],
    originAndEvolution: {
      sk: 'Napriek veku len ~8–10 miliónov rokov už vyčerpala vodík v jadre a v priebehu nasledujúcich 100 000 rokov vybuchne ako supernova typu II.',
      en: 'Only ~8–10 million years old yet already evolved; expected to explode as a Type II supernova within the next ~100,000 years.',
    },
    observabilityFromEarth: {
      sk: 'Jedna z najľahšie rozpoznateľných hviezd zimnej oblohy vďaka teplému jantárovo-červenému odtieňu.',
      en: 'Unmistakable in the winter sky due to its deep amber-red hue.',
    },
    arnutovceTelescopeNote: {
      sk: 'Cez Bresser Spica 130/650 zaujme sýto oranžová farba v kontraste s modrým Rigelom v tom istom súhvezdí.',
      en: 'Striking warm orange hue in our 130/650 telescope, providing vivid color contrast against blue Rigel.',
    },
    discoveryHistory: [
      { year: '1920', title: { sk: 'Prvé interferometrické zmeranie priemeru hviezdy', en: 'First Interferometric Stellar Diameter' }, detail: { sk: 'Michelson a Pease zmerali uhlový priemer Betelgeuze ako prvej hviezdy okrem Slnka.', en: 'Michelson and Pease measured Betelgeuse as the first star beyond the Sun to have its diameter resolved.' } },
    ],
    missions: [
      { sk: 'ESO VLT (priame zobrazenie povrchu) a HST', en: 'ESO Very Large Telescope (surface imaging) & Hubble' },
    ],
    curiosities: [
      { sk: 'Keď Betelgeuze vybuchne ako supernova, bude niekoľko týždňov svietiť na oblohe tak jasne ako polmesiac a bude viditeľná aj cez deň.', en: 'When Betelgeuse goes supernova, it will shine as brightly as a half-moon and be visible in broad daylight.' },
    ],
    relatedIds: ['orion-constellation', 'm42-orion', 'sirius', 'sun'],
    visualChartNote: {
      sk: 'Priemer vyše 760-krát väčší ako Slnko.',
      en: 'Diameter over 760 times larger than the Sun.',
    },
    references: [
      { source: 'SIMBAD', title: { sk: 'SIMBAD: * alf Ori', en: 'SIMBAD: * alf Ori' }, identifier: 'alf Ori', url: 'https://simbad.idia.ac.za/simbad/sim-id?Ident=Betelgeuse' },
      { source: 'ESO', title: { sk: 'ESO VLT Great Dimming Study', en: 'ESO VLT Great Dimming Study' }, url: 'https://www.eso.org/public/news/eso2109/' },
    ],
    keywords: 'betelgeuze orion červený nadobor supernova',
  },
  {
    id: 'polaris',
    category: 'hviezdy',
    name: { sk: 'Polárka (α Ursae Minoris)', en: 'Polaris (α Ursae Minoris)' },
    scientificDesignation: 'HD 8890 · HIP 11767 · α UMi',
    objectType: { sk: 'Trojhviezda · Cefeida (F7Ib)', en: 'Triple Star · Cepheid Variable' },
    image: '',
    imageCaption: {
      sk: 'Severka na konci oja Malého voza — kľúčový orientačný bod pre paralaktickú montáž EQ3.',
      en: 'The North Star anchoring the tip of the Little Dipper and equatorial mount alignment.',
    },
    raHours: 2.53,
    decDeg: 89.26,
    raFormatted: '02h 31m 49s',
    decFormatted: '+89° 15′ 51″',
    constellationId: 'umi',
    constellationName: { sk: 'Malá medvedica', en: 'Ursa Minor' },
    distanceLabel: { sk: '433 svetelných rokov', en: '433 light-years' },
    distanceLySort: 433,
    diameterKm: 64000000,
    apparentMag: 1.98,
    surfaceTempK: 6015,
    visibleInBresser130: true,
    nakedEyeVisible: true,
    summary: {
      sk: 'Hviezda ležiaca menej ako 0,7° od severného svetového pólu. Preto sa počas noci prakticky nepohybuje a všetky ostatné hviezdy severnej oblohy zdanlivo krúžia okolo nej.',
      en: 'Located within 0.7° of the north celestial pole, Polaris appears nearly stationary all night while northern stars wheel around it.',
    },
    scientificOverview: {
      sk: 'Polárka nie je najjasnejšia hviezda oblohy (je až okolo 48. miesta), no je najdôležitejším navigačným bodom. Ide o trojhviezdu, ktorej hlavná zložka Polárka Aa je pulzujúca žltá nadobria cefeida.',
      en: 'Ranking ~48th in brightness, Polaris is a triple star system whose primary component, Polaris Aa, is a classic Cepheid variable supergiant.',
    },
    geologyOrStructure: {
      sk: 'Žltý nadobor s polomerom približne 46 Sĺnk sprevádzaný dvoma menšími zložkami hlavnej postupnosti.',
      en: 'Yellow supergiant (~46 solar radii) orbited by two main-sequence companions (Ab and B).',
    },
    atmosphereOrMedium: {
      sk: 'Pulzujúca vonkajšia vrstva mení jasnosť v perióde 3,97 dňa.',
      en: 'Pulsating stellar envelope cycling in brightness every 3.97 days.',
    },
    parameters: [
      { label: { sk: 'Vzdialenosť', en: 'Distance' }, value: { sk: '433', en: '433' }, unit: 'sv. rokov / ly' },
      { label: { sk: 'Deklinácia', en: 'Declination' }, value: { sk: '+89° 15′ 51″', en: '+89° 15′ 51″' }, unit: 'severný pól' },
      { label: { sk: 'Zdanlivá magnitúda', en: 'Apparent Mag' }, value: { sk: '+1,98', en: '+1.98' }, unit: 'mag' },
    ],
    originAndEvolution: {
      sk: 'V dôsledku precesie zemskej osi (25 772-ročný cyklus) nebude Polárka navždy polárnou hviezdou — okolo roku 14 000 n. l. túto úlohu prevezme Vega.',
      en: 'Due to Earth’s 25,772-year axial precession, Polaris only holds the pole role temporarily; Vega will become the North Star around AD 14,000.',
    },
    observabilityFromEarth: {
      sk: 'Na Slovensku (49° s. š.) leží celoročne vo výške približne 49° nad severným obzorom.',
      en: 'From Slovakia (~49° N), Polaris sits permanently 49° above the northern horizon.',
    },
    arnutovceTelescopeNote: {
      sk: 'Každé pozorovanie na dvore v Arnutovciach začíname namierením polárnej osi našej montáže EQ3 práve na Polárku. V okulári vidno aj jej slabšieho sprievodcu Polárku B (+9,1 mag).',
      en: 'Every observing night in Arnutovce starts by aligning our EQ3 mount on Polaris; its +9.1 mag companion Polaris B is easy to split in our 130/650.',
    },
    discoveryHistory: [
      { year: '1780', title: { sk: 'Objav dvojhviezdneho sprievodcu', en: 'Companion Discovered' }, detail: { sk: 'William Herschel objavil sprievodcu Polárku B.', en: 'William Herschel resolved the visual companion Polaris B.' } },
    ],
    missions: [
      { sk: 'ESA Gaia & HST (meranie vzdialenosti cefeíd)', en: 'ESA Gaia & Hubble (Cepheid distance calibration)' },
    ],
    curiosities: [
      { sk: 'Výška Polárky nad horizontom v stupňoch priamo udáva vašu severnú zemepisnú šírku.', en: 'Polaris’s altitude above the horizon directly equals your northern latitude.' },
    ],
    relatedIds: ['bresser-optics', 'orion-constellation', 'sirius'],
    visualChartNote: {
      sk: 'Deklinácia +89,26° v nebeskom atlase.',
      en: 'Positioned at +89.26° declination in the celestial atlas.',
    },
    references: [
      { source: 'SIMBAD', title: { sk: 'SIMBAD: * alf UMi', en: 'SIMBAD: * alf UMi' }, identifier: 'alf UMi', url: 'https://simbad.idia.ac.za/simbad/sim-id?Ident=Polaris' },
    ],
    keywords: 'polárka polaris severka malá medvedica cefeida eq3',
  },
  {
    id: 'orion-constellation',
    category: 'suhvezdia',
    name: { sk: 'Súhvezdie Orión', en: 'Constellation Orion' },
    scientificDesignation: 'IAU: Ori · Orion (Lovec)',
    objectType: { sk: 'Rovníkové súhvezdie (88 IAU)', en: 'Equatorial Constellation' },
    image: '',
    imageCaption: {
      sk: 'Najvýraznejšie súhvezdie zimnej oblohy s pásom troch hviezd a hmlovinou M42.',
      en: 'The signature constellation of winter skies featuring Orion’s Belt and M42.',
    },
    raHours: 5.6,
    decDeg: 5.9,
    raFormatted: '05h 36m',
    decFormatted: '+05° 54′',
    constellationId: 'ori',
    constellationName: { sk: 'Orión (Ori)', en: 'Orion (Ori)' },
    distanceLabel: { sk: '594 štvorcových stupňov (plocha)', en: '594 sq degrees (sky area)' },
    distanceLySort: 548,
    apparentMag: 0.18,
    visibleInBresser130: true,
    nakedEyeVisible: true,
    summary: {
      sk: 'Ikonické rovníkové súhvezdie viditeľné zo všetkých obývaných miest Zeme a menovec nášho observatória v Arnutovciach. Dominuje mu trojica modrobielych nadobrov Alnitak, Alnilam a Mintaka (Oriónov pás).',
      en: 'The iconic equatorial constellation visible worldwide and namesake of our Arnutovce observatory, anchored by the three supergiants of Orion’s Belt.',
    },
    scientificOverview: {
      sk: 'Oblasť Orióna tvorí obrovský molekulárny komplex (Orion Molecular Cloud Complex) vzdialený 1 300–1 500 svetelných rokov, kde vznikajú tisíce mladých horúcich hviezd.',
      en: 'Orion hosts the nearby Orion Molecular Cloud Complex (~1,300–1,500 ly away), an active stellar nursery producing thousands of massive young stars.',
    },
    geologyOrStructure: {
      sk: 'Medzi najvýznamnejšie objekty patria jasné hviezdy Rigel (β Ori) a Betelgeuze (α Ori), Veľká hmlovina M42, M43, hmlovina Plamienok a Konská hlava.',
      en: 'Major landmarks include Rigel (β Ori), Betelgeuse (α Ori), the Great Orion Nebula (M42), M43, the Flame Nebula, and the Horsehead Nebula.',
    },
    atmosphereOrMedium: {
      sk: 'Rozsiahle mračná ionizovaného vodíka (H II) a tmavého kozmického prachu.',
      en: 'Vast ionized hydrogen (H II) regions and dark molecular dust lanes.',
    },
    parameters: [
      { label: { sk: 'IAU skratka', en: 'IAU Abbreviation' }, value: { sk: 'Ori', en: 'Ori' } },
      { label: { sk: 'Plocha na oblohe', en: 'Sky Area' }, value: { sk: '594', en: '594' }, unit: 'deg² (26. miesto)' },
      { label: { sk: 'Najjasnejšia hviezda', en: 'Brightest Star' }, value: { sk: 'Rigel (0,18 mag)', en: 'Rigel (0.18 mag)' } },
    ],
    originAndEvolution: {
      sk: 'Hviezdy v Orióne nepatria fyzicky do jednej vzdialenosti, hoci väčšina modrých hviezd pochádza z asociácie Orion OB1.',
      en: 'While constellation patterns are line-of-sight alignments, most of Orion’s bright blue stars belong to the young Orion OB1 association.',
    },
    observabilityFromEarth: {
      sk: 'Na Slovensku vrcholí na južnej oblohe od decembra do februára okolo polnoci.',
      en: 'Culminates high in the southern winter sky from December through February.',
    },
    arnutovceTelescopeNote: {
      sk: 'Zimný program v Arnutovciach vždy zahŕňa prechádzku Oriónom: od Betelgeuze cez pás až po hmlovinu M42 v Oriónovom meči.',
      en: 'Winter sessions in Arnutovce always tour Orion from Betelgeuse through the Belt down to M42 in the Sword.',
    },
    discoveryHistory: [
      { year: '2. stor.', title: { sk: 'Klaudios Ptolemaios', en: 'Ptolemy’s Almagest' }, detail: { sk: 'Zaradené medzi 48 pôvodných antických súhvezdí.', en: 'Cataloged among the 48 classical constellations.' } },
    ],
    missions: [
      { sk: 'ESA Gaia (3D mapovanie asociácie Orion OB1)', en: 'ESA Gaia (3D mapping of Orion OB1)' },
    ],
    curiosities: [
      { sk: 'Oriónov pás slúži ako ukazovateľ: smerom dole ukazuje na Sírius, smerom hore na Aldebaran a Plejády.', en: 'Orion’s Belt points downward to Sirius and upward to Aldebaran and the Pleiades.' },
    ],
    relatedIds: ['m42-orion', 'betelgeuse', 'sirius', 'pleiades-m45'],
    visualChartNote: {
      sk: 'Všetkých 88 súhvezdí vrátane Orióna nájdete v záložke Astronomický atlas.',
      en: 'All 88 IAU constellations including Orion are mapped in the Astronomical Atlas tab.',
    },
    references: [
      { source: 'IAU', title: { sk: 'IAU Constellations: Orion', en: 'IAU Constellations: Orion' }, url: 'https://iau.org/' },
    ],
    keywords: 'orión orion súhvezdie rigel betelgeuze pás m42',
  },
  {
    id: 'm42-orion',
    category: 'hmloviny',
    name: { sk: 'Veľká hmlovina v Orióne (M42)', en: 'Great Orion Nebula (M42)' },
    scientificDesignation: 'M42 · NGC 1976 · LBN 974',
    objectType: { sk: 'Emisná a reflexná hmlovina', en: 'Diffuse Emission Nebula' },
    image: '',
    imageCaption: {
      sk: 'M42 — najjasnejšia difúzna hmlovina na oblohe, oblasť aktívneho zrodu hviezd.',
      en: 'M42 — the brightest diffuse emission nebula in the sky and active star-forming nursery.',
    },
    raHours: 5.59,
    decDeg: -5.39,
    raFormatted: '05h 35m 17s',
    decFormatted: '-05° 23′ 28″',
    constellationId: 'ori',
    constellationName: { sk: 'Orión', en: 'Orion' },
    distanceLabel: { sk: '1 344 ± 20 svetelných rokov', en: '1,344 ± 20 light-years' },
    distanceLySort: 1344,
    apparentMag: 4.0,
    visibleInBresser130: true,
    nakedEyeVisible: true,
    summary: {
      sk: 'Najbližšia oblasť masívneho zrodu hviezd k Zemi. Aj voľným okom ju pod tmavou oblohou vidno ako zahmlenú „hviezdičku“ uprostred Oriónovho meča.',
      en: 'The closest region of massive star formation to Earth, faintly visible to the naked eye as a misty patch in Orion’s Sword.',
    },
    scientificOverview: {
      sk: 'V srdci hmloviny žiari otvorená kopa mladých horúcich hviezd známa ako Trapéz (θ¹ Orionis). Ich intenzívne ultrafialové žiarenie ionizuje okolitý vodík a kyslík, čím hmlovina svetielkuje.',
      en: 'At its core lies the Trapezium cluster (θ¹ Orionis), whose young O- and B-type stars emit intense UV radiation that ionizes the surrounding gas.',
    },
    geologyOrStructure: {
      sk: 'Rozpína sa v priemere 24 svetelných rokov a obsahuje stovky protoplanetárnych diskov (proplydov), z ktorých vznikajú nové planetárne sústavy.',
      en: 'Spanning ~24 light-years across, M42 harbors hundreds of protoplanetary disks (proplyds) forming new solar systems.',
    },
    atmosphereOrMedium: {
      sk: 'Ionizovaný vodík (Hα), dvakrát ionizovaný kyslík [O III] a kozmický prach.',
      en: 'Ionized hydrogen, doubly ionized oxygen [O III], and silhouette dust filaments.',
    },
    parameters: [
      { label: { sk: 'Vzdialenosť', en: 'Distance' }, value: { sk: '1 344', en: '1,344' }, unit: 'sv. rokov / ly' },
      { label: { sk: 'Skutočný priemer', en: 'Physical Diameter' }, value: { sk: '~24', en: '~24' }, unit: 'sv. rokov / ly' },
      { label: { sk: 'Zdanlivá magnitúda', en: 'Apparent Mag' }, value: { sk: '+4,0', en: '+4.0' }, unit: 'mag' },
    ],
    originAndEvolution: {
      sk: 'Vznikla v obrovskom molekulárnom mračne Orióna; mladé hviezdy postupne tlakom žiarenia rozfúkajú zvyšky plynu v priebehu niekoľkých miliónov rokov.',
      en: 'Formed inside the Orion Molecular Cloud; stellar winds and radiation will disperse the natal gas over the next few million years.',
    },
    observabilityFromEarth: {
      sk: 'Najvďačnejšia hmlovina pre začiatočníkov aj skúsených pozorovateľov od novembra do marca.',
      en: 'The most rewarding deep-sky nebula for binoculars and telescopes from November through March.',
    },
    arnutovceTelescopeNote: {
      sk: 'V Bresser Spica 130/650 s 20 mm okulárom (32,5×) vidíte rozprestierajúce sa krídla striebristosivého oblaku a s 10 mm (65×) krásne rozlíšite všetky štyri hlavné hviezdy Trapézu.',
      en: 'In our 130/650 at 32.5× (20 mm), sweeping silvery wings appear; at 65× (10 mm), all four Trapezium stars stand out cleanly.',
    },
    discoveryHistory: [
      { year: '1610', title: { sk: 'Objav Nicolas-Claude Fabri de Peiresc', en: 'Discovery by Peiresc' }, detail: { sk: 'Prvý písomný záznam hmlovitej povahy M42 ďalekohľadom.', en: 'First documented telescopic observation of M42’s nebulous nature.' } },
      { year: '1769', title: { sk: 'Messierov katalóg', en: 'Messier Catalog' }, detail: { sk: 'Charles Messier ju zaradil pod číslom 42.', en: 'Cataloged as entry 42 by Charles Messier.' } },
    ],
    missions: [
      { sk: 'NASA / ESA JWST & Hubble (snímky proplydov v infračervenom spektre)', en: 'JWST & Hubble Space Telescope (infrared imaging of proplyds)' },
    ],
    curiosities: [
      { sk: 'Ľudské oko vidí M42 v ďalekohľade v sivo-zelenkastých tónoch, pretože tyčinky v tme nevnímajú červenú farbu H-alfa.', en: 'To human eyes in a telescope, M42 looks silvery-gray or pale green because dark-adapted rods are insensitive to red H-alpha light.' },
    ],
    relatedIds: ['orion-constellation', 'm43', 'betelgeuse', 'pleiades-m45', 'jwst'],
    visualChartNote: {
      sk: 'Hlavný vizuál úvodnej obrazovky Observatória Orion.',
      en: 'Featured hero nebula of Observatórium Orion.',
    },
    references: [
      { source: 'SIMBAD', title: { sk: 'SIMBAD: M 42', en: 'SIMBAD: M 42' }, identifier: 'M 42', url: 'https://simbad.idia.ac.za/simbad/sim-id?Ident=M42' },
      { source: 'ESA', title: { sk: 'ESA Hubble Orion Nebula Panorama', en: 'ESA Hubble Orion Nebula Panorama' }, url: 'https://esahubble.org/images/heic0601a/' },
    ],
    keywords: 'm42 hmlovina orion trapéz emisná ngc 1976',
  },
  {
    id: 'm31-andromeda',
    category: 'galaxie',
    name: { sk: 'Galaxia v Andromede (M31)', en: 'Andromeda Galaxy (M31)' },
    scientificDesignation: 'M31 · NGC 224 · PGC 2557',
    objectType: { sk: 'Špirálová galaxia (SA(s)b)', en: 'Spiral Galaxy (SA(s)b)' },
    image: '',
    imageCaption: {
      sk: 'Najbližšia veľká špirálová galaxia k Mliečnej dráhe vo vzdialenosti 2,54 milióna svetelných rokov.',
      en: 'The nearest major spiral galaxy to the Milky Way at 2.54 million light-years.',
    },
    raHours: 0.71,
    decDeg: 41.27,
    raFormatted: '00h 42m 44s',
    decFormatted: '+41° 16′ 09″',
    constellationId: 'and',
    constellationName: { sk: 'Androméda', en: 'Andromeda' },
    distanceLabel: { sk: '2,54 milióna svetelných rokov', en: '2.54 million light-years' },
    distanceLySort: 2540000,
    apparentMag: 3.44,
    visibleInBresser130: true,
    nakedEyeVisible: true,
    summary: {
      sk: 'Najväčšia galaxia našej Miestnej skupiny (obsahuje približne 1 bilión hviezd) a najvzdialenejší objekt viditeľný ľudským okom bez ďalekohľadu pod tmavou vidieckou oblohou.',
      en: 'The largest galaxy of the Local Group (~1 trillion stars) and the farthest object routinely visible to the unaided human eye under dark skies.',
    },
    scientificOverview: {
      sk: 'Galaxia v Andromede má priemer vyše 152 000 svetelných rokov a sprevádzajú ju satelitné galaxie M32 a M110. Pohybuje sa smerom k Mliečnej dráhe rýchlosťou asi 110 km/s.',
      en: 'Spanning ~152,000 light-years, Andromeda is accompanied by dwarf elliptical satellites M32 and M110 and is approaching the Milky Way at ~110 km/s.',
    },
    geologyOrStructure: {
      sk: 'Husté jasné galaktické jadro so supermasívnou čiernou dierou, prachové ramená a halo starých hviezd.',
      en: 'Dense central bulge hosting a supermassive black hole, dusty spiral arms, and an extended stellar halo.',
    },
    atmosphereOrMedium: {
      sk: 'Medzihviezdny plyn a prach tvoriaci sústredné prstence tvorby hviezd.',
      en: 'Cold interstellar dust and molecular gas forming star-forming rings.',
    },
    parameters: [
      { label: { sk: 'Vzdialenosť', en: 'Distance' }, value: { sk: '2,54 ± 0,11', en: '2.54 ± 0.11' }, unit: 'mil. ly / Mly' },
      { label: { sk: 'Priemer', en: 'Diameter' }, value: { sk: '~152 000', en: '~152,000' }, unit: 'sv. rokov / ly' },
      { label: { sk: 'Počet hviezd', en: 'Estimated Stars' }, value: { sk: '~10¹²', en: '~10¹²' }, unit: '(1 bilión)' },
      { label: { sk: 'Zdanlivá magnitúda', en: 'Apparent Mag' }, value: { sk: '+3,44', en: '+3.44' }, unit: 'mag' },
    ],
    originAndEvolution: {
      sk: 'Vznikla postupným zlučovaním menších protogalaxií pred viac ako 10 miliardami rokov. Približne o 4,5 miliardy rokov dôjde ku gravitačnému splynutiu Andromedy a Mliečnej dráhy.',
      en: 'Assembled through galactic mergers >10 billion years ago; slated to merge with the Milky Way in ~4.5 billion years.',
    },
    observabilityFromEarth: {
      sk: 'Od augusta do decembra sa na Slovensku nachádza vysoko na oblohe. Zdanlivý rozmer na oblohe dosahuje šírku 6 splnov Mesiaca.',
      en: 'High overhead from August through December in Slovakia, spanning six full-Moon widths in deep images.',
    },
    arnutovceTelescopeNote: {
      sk: 'V Bresser Spica 130/650 (20 mm okulár) uvidíte jasné oválne jadro obklopené jemným hmlistým halom spolu so satelitnou galaxiou M32 v tom istom zornom poli.',
      en: 'In our 130/650 at 32.5×, M31 reveals a bright oval core with a soft halo alongside satellite galaxy M32.',
    },
    discoveryHistory: [
      { year: '964', title: { sk: 'Al-Súfího „Malý oblak“', en: 'Al-Sufi’s "Little Cloud"' }, detail: { sk: 'Perzský astronóm Abd al-Rahmán al-Súfí ju opísal v Knihe stálic.', en: 'Persian astronomer Al-Sufi recorded it in his Book of Fixed Stars.' } },
      { year: '1923', title: { sk: 'Edwin Hubble dokázal, že ide o inú galaxiu', en: 'Hubble Proves Extragalactic Nature' }, detail: { sk: 'Objavom cefeíd v M31 ukázal, že vesmír je omnoho väčší ako Mliečna dráha.', en: 'Edwin Hubble measured Cepheid variables in M31, proving it lies far beyond the Milky Way.' } },
    ],
    missions: [
      { sk: 'HST (Panchromatic Hubble Andromeda Treasury) & ESA Gaia', en: 'Hubble PHAT Survey & ESA Gaia' },
    ],
    curiosities: [
      { sk: 'Fotóny z M31, ktoré dopadnú na vaše oko dnes večer, opustili Andromedu v čase, keď po Zemi chodili prví hominidi.', en: 'Light reaching your eye from M31 tonight left Andromeda 2.5 million years ago.' },
    ],
    relatedIds: ['m32', 'm110', 'constellation-and', 'milky-way', 'sgr-a-star', 'big-bang'],
    visualChartNote: {
      sk: 'Najvzdialenejší voľným okom viditeľný objekt (2,54 mil. ly).',
      en: 'Farthest naked-eye object at 2.54 million light-years.',
    },
    references: [
      { source: 'NED', title: { sk: 'NASA/IPAC Extragalactic Database: MESSIER 031', en: 'NASA/IPAC Extragalactic Database: MESSIER 031' }, identifier: 'MESSIER 031', url: 'https://ned.ipac.caltech.edu/' },
      { source: 'SIMBAD', title: { sk: 'SIMBAD: M 31', en: 'SIMBAD: M 31' }, identifier: 'M 31', url: 'https://simbad.idia.ac.za/simbad/sim-id?Ident=M31' },
    ],
    keywords: 'm31 andromeda galaxia ngc 224 špirálová miestna skupina',
  },
  {
    id: 'milky-way',
    category: 'galaxie',
    name: { sk: 'Mliečna dráha', en: 'Milky Way' },
    scientificDesignation: 'Naša domovská galaxia · SBbc (Špirálová s priečkou)',
    objectType: { sk: 'Špirálová galaxia s priečkou', en: 'Barred Spiral Galaxy' },
    image: '',
    imageCaption: {
      sk: 'Naša domovská galaxia rozprestierajúca sa nad vidieckou oblohou Spiša.',
      en: 'Our home galaxy arching above the rural Spiš night sky.',
    },
    raHours: 17.76,
    decDeg: -29.0,
    raFormatted: '17h 45m 40s (jadro)',
    decFormatted: '-29° 00′ 28″',
    constellationId: 'sgr',
    constellationName: { sk: 'Strelec (smer k jadru)', en: 'Sagittarius (galactic center)' },
    distanceLabel: { sk: '26 670 sv. rokov k jadru', en: '26,670 ly to galactic center' },
    distanceLySort: 26670,
    apparentMag: -6.5,
    visibleInBresser130: true,
    nakedEyeVisible: true,
    summary: {
      sk: 'Špirálová galaxia s priečkou obsahujúca 100 až 400 miliárd hviezd vrátane nášho Slnka. Slnko obieha okolo galaktického jadra rýchlosťou ~230 km/s a jeden obeh trvá približne 225–250 miliónov rokov.',
      en: 'A barred spiral galaxy containing 100–400 billion stars including the Sun, which orbits the galactic center every 225–250 million years at ~230 km/s.',
    },
    scientificOverview: {
      sk: 'Priemer disku Mliečnej dráhy je okolo 105 700 svetelných rokov. V jej strede leží kompaktný rádiový zdroj a supermasívna čierna diera Sagittarius A*.',
      en: 'The stellar disk spans ~105,700 light-years, anchored at its heart by the supermassive black hole Sagittarius A*.',
    },
    geologyOrStructure: {
      sk: 'Centrálna priečka, štyri hlavné špirálové ramená (Perzeovo, Štítovo-Kentaurské, Normovo, Strelcovo), Slnko leží v vedľajšom ramene Orióna.',
      en: 'Central bar, major spiral arms (Perseus, Scutum-Centaurus), with our Sun residing in the local Orion Spur.',
    },
    atmosphereOrMedium: {
      sk: 'Pásy temného medzihviezdneho prachu vytvárajú tzv. Veľkú trhlinu viditeľnú na letnej oblohe.',
      en: 'Dark interstellar dust lanes form the Great Rift visible across summer skies.',
    },
    parameters: [
      { label: { sk: 'Priemer disku', en: 'Disk Diameter' }, value: { sk: '~105 700', en: '~105,700' }, unit: 'sv. rokov / ly' },
      { label: { sk: 'Počet hviezd', en: 'Star Count' }, value: { sk: '100 – 400', en: '100 – 400' }, unit: 'miliárd / billion' },
      { label: { sk: 'Vzdialenosť Slnka od stredu', en: 'Sun Galactocentric Radius' }, value: { sk: '26 670', en: '26,670' }, unit: 'sv. rokov / ly' },
    ],
    originAndEvolution: {
      sk: 'Sformovaná krátko po Veľkom tresku pred ~13,6 miliardami rokov pohltením desiatok menších trpasličích galaxií.',
      en: 'Assembled ~13.6 billion years ago through hierarchical accretion of early dwarf galaxies.',
    },
    observabilityFromEarth: {
      sk: 'Najkrajší pohľad na jasný pás Mliečnej dráhy ponúkajú bezmesačné letné noci od júna do septembra mimo miest.',
      en: 'Best seen as a luminous band arching overhead on moonless summer nights away from city lights.',
    },
    arnutovceTelescopeNote: {
      sk: 'Pod oblohou Bortle 4 v Arnutovciach vidno pás Mliečnej dráhy voľným okom; 20 mm okulár odhalí stovky drobných hviezd v každom zornom poli.',
      en: 'Under Arnutovce’s Bortle 4 skies, the Milky Way is visible naked-eye; sweeping with a 20 mm eyepiece reveals rich star clouds.',
    },
    discoveryHistory: [
      { year: '1610', title: { sk: 'Galileo rozložil Mliečnu dráhu na hviezdy', en: 'Galileo Resolves Individual Stars' }, detail: { sk: 'Zistil, že belavý pás tvoria milióny nerozlíšených hviezd.', en: 'Galileo proved the milky band consists of countless faint stars.' } },
    ],
    missions: [
      { sk: 'ESA Gaia (presné 3D mapovanie takmer 2 miliárd hviezd)', en: 'ESA Gaia (3D mapping of ~2 billion Milky Way stars)' },
    ],
    curiosities: [
      { sk: 'Jeden obeh Slnka okolo stredu galaxie sa nazýva galaktický rok.', en: 'One solar orbit around the Milky Way core is called a cosmic or galactic year.' },
    ],
    relatedIds: ['sgr-a-star', 'm31-andromeda', 'sun', 'big-bang'],
    visualChartNote: {
      sk: 'Domovská sústava všetkých hviezd a hmlovín nášho katalógu okrem M31.',
      en: 'Host galaxy for all stars and nebulae in our catalog except M31.',
    },
    references: [
      { source: 'ESA', title: { sk: 'ESA Gaia Milky Way Map', en: 'ESA Gaia Milky Way Map' }, url: 'https://www.esa.int/missions/about-us/directorates/science/gaia' },
    ],
    keywords: 'mliečna dráha galaxia gaia letná obloha strelec',
  },
  {
    id: 'pleiades-m45',
    category: 'hviezdokopy',
    name: { sk: 'Plejády (M45)', en: 'Pleiades (M45)' },
    scientificDesignation: 'M45 · Melotte 22 · Sedem sestier',
    objectType: { sk: 'Otvorená hviezdokopa', en: 'Open Star Cluster' },
    image: '',
    imageCaption: {
      sk: 'Mladé modrobiele hviezdy Plejád obklopené jemným reflexným závojom prachu.',
      en: 'Young blue-white stars of the Pleiades veiled in reflection nebulosity.',
    },
    raHours: 3.79,
    decDeg: 24.12,
    raFormatted: '03h 47m 24s',
    decFormatted: '+24° 07′ 00″',
    constellationId: 'tau',
    constellationName: { sk: 'Býk', en: 'Taurus' },
    distanceLabel: { sk: '444 svetelných rokov', en: '444 light-years' },
    distanceLySort: 444,
    apparentMag: 1.6,
    visibleInBresser130: true,
    nakedEyeVisible: true,
    summary: {
      sk: 'Najznámejšia otvorená hviezdokopa na severnej oblohe v súhvezdí Býka. Obsahuje vyše 1 000 gravitačne viazaných mladých hviezd starých len približne 100 miliónov rokov.',
      en: 'The most famous open star cluster in the northern sky, containing over 1,000 gravitationally bound young stars roughly 100 million years old.',
    },
    scientificOverview: {
      sk: 'Dominujú jej horúce modrobiele hviezdy spektrálnej triedy B (Alcyone, Atlas, Electra, Maia, Merope, Taygeta, Pleione). Na dlhých expozíciách vidno okolo nich modrú reflexnú hmlovinu — medzihviezdny prach, cez ktorý kopa práve prechádza.',
      en: 'Dominated by luminous B-type stars (the Seven Sisters), the cluster currently plows through an unrelated interstellar dust cloud, creating delicate blue reflection nebulae.',
    },
    geologyOrStructure: {
      sk: 'Jadro hviezdokopy má priemer približne 8 svetelných rokov, celkové gravitačné halo až 43 ly.',
      en: 'Cluster core spans ~8 ly, with tidal halo extending ~43 ly.',
    },
    atmosphereOrMedium: {
      sk: 'Reflexný prach rozptyľujúci modré svetlo horúcich hviezd.',
      en: 'Interstellar silicate dust scattering blue starlight.',
    },
    parameters: [
      { label: { sk: 'Vzdialenosť', en: 'Distance' }, value: { sk: '444', en: '444' }, unit: 'sv. rokov / ly' },
      { label: { sk: 'Vek', en: 'Age' }, value: { sk: '~115', en: '~115' }, unit: 'mil. rokov / Myr' },
      { label: { sk: 'Zdanlivá magnitúda', en: 'Apparent Mag' }, value: { sk: '+1,6', en: '+1.6' }, unit: 'mag' },
    ],
    originAndEvolution: {
      sk: 'Vznikli spoločne z jedného molekulárneho oblaku; o 250 miliónov rokov sa jednotlivé hviezdy postupne rozptýlia v Mliečnej dráhe.',
      en: 'Born together from a single molecular cloud; galactic tides will gradually disperse the stars over the next ~250 million years.',
    },
    observabilityFromEarth: {
      sk: 'Voľným okom pripomínajú malý zhluk 6–7 hviezd (často zamieňaný s Malým vozom). Najkrajšie sú v širokouhlom triédri alebo pri nízkom zväčšení.',
      en: 'Visible naked-eye as a tight cluster of 6–7 stars in Taurus; breathtaking through binoculars or wide-field eyepieces.',
    },
    arnutovceTelescopeNote: {
      sk: 'V Bresser Spica 130/650 zásadne používame náš najširší 20 mm okulár (32,5×), aby sa celá kopa modrých drahokamov zmestila do zorného poľa.',
      en: 'In Arnutovce we always view the Pleiades with our widest 20 mm eyepiece (32.5×) to frame the entire glittering cluster.',
    },
    discoveryHistory: [
      { year: 'Antika', title: { sk: 'Známe od praveku', en: 'Known Since Antiquity' }, detail: { sk: 'Spomínané u Homéra, Hésioda aj na nebeskom disku z Nebry.', en: 'Recorded by Homer, Hesiod, and across ancient sky cultures worldwide.' } },
    ],
    missions: [
      { sk: 'ESA Gaia & NASA Kepler K2 (presné určenie veku a paralaxy)', en: 'ESA Gaia & Kepler K2 (precision parallax and age)' },
    ],
    curiosities: [
      { sk: 'V Japonsku sa Plejády nazývajú Subaru — rovnomenná automobilka ich má vo svojom logu.', en: 'Known as Subaru in Japan, inspiring the automaker’s six-star emblem.' },
    ],
    relatedIds: ['m13-hercules', 'constellation-tau', 'orion-constellation', 'm42-orion'],
    visualChartNote: {
      sk: 'Najbližšia jasná otvorená hviezdokopa v katalógu.',
      en: 'Closest bright open cluster in our catalog.',
    },
    references: [
      { source: 'SIMBAD', title: { sk: 'SIMBAD: M 45', en: 'SIMBAD: M 45' }, identifier: 'M 45', url: 'https://simbad.idia.ac.za/simbad/sim-id?Ident=M45' },
    ],
    keywords: 'plejády m45 býk otvorená hviezdokopa sedem sestier',
  },
  {
    id: 'm13-hercules',
    category: 'hviezdokopy',
    name: { sk: 'Veľká guľová hviezdokopa v Herkulovi (M13)', en: 'Great Hercules Globular Cluster (M13)' },
    scientificDesignation: 'M13 · NGC 6205',
    objectType: { sk: 'Guľová hviezdokopa', en: 'Globular Star Cluster' },
    image: '',
    imageCaption: {
      sk: 'Vyše 300 000 prastarých hviezd sústredených do žiarivej gule na okraji galaxie.',
      en: 'Over 300,000 ancient stars packed into a luminous sphere orbiting our galaxy.',
    },
    raHours: 16.69,
    decDeg: 36.46,
    raFormatted: '16h 41m 41s',
    decFormatted: '+36° 27′ 36″',
    constellationId: 'her',
    constellationName: { sk: 'Herkules', en: 'Hercules' },
    distanceLabel: { sk: '22 200 svetelných rokov', en: '22,200 light-years' },
    distanceLySort: 22200,
    apparentMag: 5.8,
    visibleInBresser130: true,
    nakedEyeVisible: true,
    summary: {
      sk: 'Najjasnejšia guľová hviezdokopa na severnej pologuli oblohy. V priemere ~145 svetelných rokov sústreďuje vyše 300 000 starých hviezd chudobných na ťažké prvky.',
      en: 'The brightest globular cluster in the northern sky, packing over 300,000 ancient metal-poor stars within a 145 light-year sphere.',
    },
    scientificOverview: {
      sk: 'Hviezdy v jadre M13 sú približne 500-krát hustejšie nahustené než v okolí nášho Slnka. Kopa je stará zhruba 11,65 miliardy rokov — je takmer taká stará ako samotný vesmír.',
      en: 'Stars near M13’s core are packed ~500 times more densely than in the solar neighborhood. At 11.65 billion years old, it dates back to the dawn of the Milky Way.',
    },
    geologyOrStructure: {
      sk: 'Husté centrálne jadro starých červených obrov a tzv. modrých opozdilcov vzniknutých kolíziami hviezd.',
      en: 'Dense core of ancient red giants and collision-formed blue stragglers.',
    },
    atmosphereOrMedium: {
      sk: 'Takmer bez voľného plynu a prachu — všetok materiál sa dávno premenil na hviezdy.',
      en: 'Nearly devoid of interstellar gas and dust, long consumed by early star formation.',
    },
    parameters: [
      { label: { sk: 'Vzdialenosť', en: 'Distance' }, value: { sk: '22 200', en: '22,200' }, unit: 'sv. rokov / ly' },
      { label: { sk: 'Vek', en: 'Age' }, value: { sk: '11,65', en: '11.65' }, unit: 'mld. rokov / Gyr' },
      { label: { sk: 'Magnitúda', en: 'Apparent Mag' }, value: { sk: '+5,8', en: '+5.8' }, unit: 'mag' },
    ],
    originAndEvolution: {
      sk: 'Pozostatok ranej epochy formovania galaktického hala pred vznikom tenkého disku Mliečnej dráhy.',
      en: 'Relic of the Milky Way’s earliest halo-assembly phase.',
    },
    observabilityFromEarth: {
      sk: 'Dominanta letnej a jarnej oblohy v lichobežníku Herkula; pod veľmi tmavou oblohou ju možno zbadať ako jemnú hviezdičku aj voľným okom.',
      en: 'Highlight of spring/summer skies in the Hercules Keystone; faintly visible naked-eye under dark skies.',
    },
    arnutovceTelescopeNote: {
      sk: 'V 130 mm reflektore pri 65× (10 mm okulár) sa okraje guľovej kopy rozpadávajú na desiatky jemných hviezdnych iskričiek obklopujúcich žiarivé jadro.',
      en: 'At 65× in our 130/650 telescope, M13’s outer edges resolve into dozens of pinpoint stars around a bright core.',
    },
    discoveryHistory: [
      { year: '1714', title: { sk: 'Objav Edmondom Halleym', en: 'Discovered by Edmond Halley' }, detail: { sk: 'Halley ju zaznamenal ako jasnú hmlistú škvrnku.', en: 'Edmond Halley noted it as a glowing patch to the unaided eye.' } },
      { year: '1974', title: { sk: 'Správa z Areciba', en: 'Arecibo Message' }, detail: { sk: 'Slávny rádiový signál ľudstva bol nasmerovaný práve k M13.', en: 'Humanity’s famous 1974 interstellar radio broadcast was aimed at M13.' } },
    ],
    missions: [
      { sk: 'HST (štúdium populácií hviezd v guľových kopách)', en: 'Hubble Space Telescope (globular cluster stellar populations)' },
    ],
    curiosities: [
      { sk: 'Na planéte uprostred M13 by nočná obloha nikdy nebola tmavá — tisíce hviezd by svietili jasnejšie než Venuša.', en: 'From a planet inside M13, thousands of nearby stars would outshine Venus, turning night into twilight.' },
    ],
    relatedIds: ['m92', 'constellation-her', 'pleiades-m45', 'milky-way'],
    visualChartNote: {
      sk: 'Príklad najstaršej triedy hviezdnych zoskupení (11,65 mld. rokov).',
      en: 'Archetypal ancient globular cluster (11.65 Gyr).',
    },
    references: [
      { source: 'SIMBAD', title: { sk: 'SIMBAD: M 13', en: 'SIMBAD: M 13' }, identifier: 'M 13', url: 'https://simbad.idia.ac.za/simbad/sim-id?Ident=M13' },
    ],
    keywords: 'm13 herkules guľová hviezdokopa arecibo',
  },
  {
    id: 'sgr-a-star',
    category: 'cierne-diery',
    name: { sk: 'Sagittarius A* (Sgr A*)', en: 'Sagittarius A* (Sgr A*)' },
    scientificDesignation: 'Sgr A* · Supermasívna čierna diera',
    objectType: { sk: 'Supermasívna čierna diera', en: 'Supermassive Black Hole' },
    image: '',
    imageCaption: {
      sk: 'Supermasívna čierna diera v samom srdci Mliečnej dráhy (hmotnosť 4,3 milióna Sĺnk).',
      en: 'The 4.3-million-solar-mass supermassive black hole at the center of the Milky Way.',
    },
    raHours: 17.76,
    decDeg: -29.01,
    raFormatted: '17h 45m 40s',
    decFormatted: '-29° 00′ 28″',
    constellationId: 'sgr',
    constellationName: { sk: 'Strelec', en: 'Sagittarius' },
    distanceLabel: { sk: '26 670 svetelných rokov', en: '26,670 light-years' },
    distanceLySort: 26670,
    diameterKm: 24000000,
    visibleInBresser130: false,
    nakedEyeVisible: false,
    summary: {
      sk: 'Supermasívna čierna diera s hmotnosťou 4,3 milióna Sĺnk v dynamickom strede Mliečnej dráhy. Jej tieň prvýkrát priamo zobrazila spolupráca Event Horizon Telescope (EHT) v roku 2022.',
      en: 'A 4.3-million-solar-mass supermassive black hole anchoring the Milky Way’s center, directly imaged by the Event Horizon Telescope collaboration in 2022.',
    },
    scientificOverview: {
      sk: 'Horizont udalostí Sgr A* má polomer približne 12 miliónov km (asi pätina obežnej dráhy Merkúra). Okolo neho obiehajú hviezdy tzv. S-skupiny (najmä S2) závratnými rýchlosťami až 7 600 km/s, čo prinieslo Nobelovu cenu za fyziku v roku 2020.',
      en: 'Its event horizon radius (~12 million km) is smaller than Mercury’s orbit. Monitoring the orbit of star S2—accelerating up to 7,600 km/s near Sgr A*—earned the 2020 Nobel Prize in Physics.',
    },
    geologyOrStructure: {
      sk: 'Singularita obklopená horizontom udalostí (Schwarzschildov polomer) a horúcim akréčnym diskom z magnetizovanej plazmy.',
      en: 'Spacetime singularity bounded by an event horizon and surrounded by a magnetized accretion torus.',
    },
    atmosphereOrMedium: {
      sk: 'Relativistický akréčny tok žiariaci v rádiovom a röntgenovom pásme.',
      en: 'Relativistic plasma emitting synchrotron radiation in radio and X-ray bands.',
    },
    parameters: [
      { label: { sk: 'Hmotnosť', en: 'Mass' }, value: { sk: '4,297 × 10⁶', en: '4.297 × 10⁶' }, unit: 'M☉' },
      { label: { sk: 'Priemer horizontu udalostí', en: 'Event Horizon Diameter' }, value: { sk: '~24', en: '~24' }, unit: 'mil. km' },
      { label: { sk: 'Vzdialenosť', en: 'Distance' }, value: { sk: '26 670', en: '26,670' }, unit: 'sv. rokov / ly' },
    ],
    originAndEvolution: {
      sk: 'Narástla postupným pohlcovaním plynu, hviezd a spájaním čiernych dier počas vývoja jadra Mliečnej dráhy.',
      en: 'Grew through accretion of surrounding gas, stars, and black hole mergers during early galactic evolution.',
    },
    observabilityFromEarth: {
      sk: 'Opticky je úplne zakrytá hustými mračnami prachu v disku galaxie; skúma sa v rádiovom, infračervenom a röntgenovom spektre.',
      en: 'Completely obscured in visible light by galactic dust; observed in radio, infrared, and X-ray wavelengths.',
    },
    arnutovceTelescopeNote: {
      sk: 'Smer na Sgr A* leží v súhvezdí Strelca nízko nad južným letným obzorom; samotnú čiernu dieru však nevidno ani veľkými optickými teleskopmi.',
      en: 'Its position lies low in southern summer Sagittarius; invisible optically due to galactic dust.',
    },
    discoveryHistory: [
      { year: '1974', title: { sk: 'Objav rádiového zdroja', en: 'Radio Discovery' }, detail: { sk: 'Bruce Balick a Robert Brown objavili kompaktný zdroj v strede galaxie.', en: 'Balick and Brown identified the compact radio source.' } },
      { year: '2022', title: { sk: 'Prvá snímka z EHT', en: 'First EHT Image' }, detail: { sk: 'Globálna sieť rádioteleskopov zachytila žiariaci prstenec okolo tieňa Sgr A*.', en: 'The Event Horizon Telescope released the first direct image of Sgr A*’s shadow.' } },
    ],
    missions: [
      { sk: 'Event Horizon Telescope (EHT) & ESO VLT GRAVITY', en: 'Event Horizon Telescope (EHT) & ESO VLT GRAVITY' },
    ],
    curiosities: [
      { sk: 'Napriek obrovským rozmerom sa celá Sgr A* zdanlivo zmestí na oblohe do veľkosti šišky na Mesiaci pri pohľade zo Zeme.', en: 'On the sky, Sgr A* spans roughly the angular size of a donut on the surface of the Moon.' },
    ],
    relatedIds: ['milky-way', 'gravity-relativity', 'm31-andromeda'],
    visualChartNote: {
      sk: 'Prepojenie s astrofyzikou všeobecnej relativity a štruktúrou Mliečnej dráhy.',
      en: 'Linked directly to General Relativity and Milky Way dynamics.',
    },
    references: [
      { source: 'ESO', title: { sk: 'ESO & EHT Image of Sagittarius A*', en: 'ESO & EHT Image of Sagittarius A*' }, url: 'https://www.eso.org/public/news/eso2208-eht-mw/' },
      { source: 'SIMBAD', title: { sk: 'SIMBAD: Sgr A*', en: 'SIMBAD: Sgr A*' }, identifier: 'Sgr A*', url: 'https://simbad.idia.ac.za/simbad/sim-id?Ident=Sgr+A*' },
    ],
    keywords: 'čierna diera sagittarius a* eht relativita mliečna dráha strelec',
  },
  {
    id: 'big-bang',
    category: 'kozmologia',
    name: { sk: 'Veľký tresk a vývoj vesmíru', en: 'Big Bang & Cosmic Evolution' },
    scientificDesignation: 'Štandardný kozmologický model ΛCDM',
    objectType: { sk: 'Kozmologický model', en: 'Cosmological Framework' },
    image: '',
    imageCaption: {
      sk: 'Od horúceho hustého počiatku spred 13,8 miliardy rokov po sieť dnešných galaxií.',
      en: 'From a hot dense early state 13.8 billion years ago to today’s cosmic web.',
    },
    raHours: 0.0,
    decDeg: 0.0,
    raFormatted: 'Celooblohový jav',
    decFormatted: 'Izotropné pozadie',
    distanceLabel: { sk: '13,80 miliardy rokov (vek vesmíru)', en: '13.80 billion years (age)' },
    distanceLySort: 13800000000,
    visibleInBresser130: false,
    nakedEyeVisible: false,
    summary: {
      sk: 'Štandardný vedecký model opisujúci vznik a rozpínanie priestoročasu z extrémne horúceho a hustého stavu pred približne 13,80 miliardami rokov.',
      en: 'The prevailing cosmological model describing the expansion of spacetime from an ultra-hot, dense initial state approximately 13.80 billion years ago.',
    },
    scientificOverview: {
      sk: 'Model sa opiera o tri kľúčové piliere dôkazov: Hubblovo rozpínanie galaxií, reliktové kozmické mikrovlnné pozadie (CMB, teplota 2,725 K) a presné zastúpenie ľahkých prvkov (vodík a hélium).',
      en: 'Anchored by three observational pillars: cosmic expansion (Hubble–Lemaître law), the 2.725 K Cosmic Microwave Background (CMB), and primordial nucleosynthesis abundances.',
    },
    geologyOrStructure: {
      sk: 'Zloženie vesmíru podľa ΛCDM: ~68 % tmavá energia, ~27 % tmavá hmota, iba ~5 % bežná baryónová hmota.',
      en: 'Cosmic energy budget: ~68% dark energy, ~27% dark matter, and ~5% ordinary baryonic matter.',
    },
    atmosphereOrMedium: {
      sk: 'Kozmické mikrovlnné pozadie uvoľnené 380 000 rokov po Veľkom tresku pri rekombinácii.',
      en: 'Cosmic Microwave Background released 380,000 years post-Big Bang during recombination.',
    },
    parameters: [
      { label: { sk: 'Vek vesmíru', en: 'Age of Universe' }, value: { sk: '13,799 ± 0,021', en: '13.799 ± 0.021' }, unit: 'mld. rokov / Gyr' },
      { label: { sk: 'Teplota CMB dnes', en: 'CMB Temperature' }, value: { sk: '2,7255', en: '2.7255' }, unit: 'K' },
      { label: { sk: 'Hubblova konštanta H₀', en: 'Hubble Constant H₀' }, value: { sk: '67,4 – 73,0', en: '67.4 – 73.0' }, unit: 'km/s/Mpc' },
    ],
    originAndEvolution: {
      sk: 'Kozmická inflácia → nukleosyntéza ľahkých prvkov → éra rekombinácie → kozmický temný vek → vznik prvých hviezd a galaxií (pozorovaných JWST).',
      en: 'Cosmic inflation → primordial nucleosynthesis → recombination → cosmic dark ages → first stars & galaxies.',
    },
    observabilityFromEarth: {
      sk: 'Rozpínanie sa meria červeným posunom spektier vzdialených galaxií; reliktové žiarenie v mikrovlnnom pásme.',
      en: 'Expansion measured via galactic redshifts; CMB mapped by microwave space observatories.',
    },
    arnutovceTelescopeNote: {
      sk: 'Hoci priamo CMB nevidíme, pri pohľade na galaxiu M31 sledujeme svetlo, ktoré k nám putovalo 2,5 milióna rokov — každý pohľad do ďalekohľadu je pohľadom do minulosti.',
      en: 'Every telescopic look into deep space is a look back in time; M31’s light left 2.5 million years ago.',
    },
    discoveryHistory: [
      { year: '1929', title: { sk: 'Hubblov zákon rozpínania', en: 'Hubble’s Expansion Law' }, detail: { sk: 'Vzdialené galaxie sa vzďaľujú tým rýchlejšie, čím sú ďalej.', en: 'Galaxies recede at velocities proportional to their distance.' } },
      { year: '1965', title: { sk: 'Objav CMB (Penzias & Wilson)', en: 'CMB Discovery' }, detail: { sk: 'Nájdená rovnomerná mikrovlnná ozvena raného vesmíru.', en: 'Penzias and Wilson detected the uniform microwave afterglow of the Big Bang.' } },
    ],
    missions: [
      { sk: 'ESA Planck, NASA WMAP & COBE, NASA/ESA/CSA JWST', en: 'ESA Planck, NASA WMAP & COBE, JWST' },
    ],
    curiosities: [
      { sk: 'Veľký tresk nebol výbuchom v existujúcom priestore, ale rozpínaním samotného priestoru všade naraz.', en: 'The Big Bang was not an explosion in space, but the expansion of space itself everywhere at once.' },
    ],
    relatedIds: ['gravity-relativity', 'jwst', 'm31-andromeda', 'sgr-a-star'],
    visualChartNote: {
      sk: 'Najvzdialenejší časový horizont nášho atlasu (13,8 miliardy rokov).',
      en: 'Outermost cosmic horizon in our atlas (13.8 billion years).',
    },
    references: [
      { source: 'ESA', title: { sk: 'ESA Planck Cosmological Results', en: 'ESA Planck Cosmological Results' }, url: 'https://sci.esa.int/web/planck' },
      { source: 'NASA', title: { sk: 'NASA WMAP Universe Overview', en: 'NASA WMAP Universe Overview' }, url: 'https://science.nasa.gov/universe/' },
    ],
    keywords: 'veľký tresk kozmológia cmb tmavá energia tmavá hmota hubble planck',
  },
  {
    id: 'perseids-phenomena',
    category: 'astronomicke-javy',
    name: { sk: 'Perzeidy a zatmenia Mesiaca', en: 'Perseids & Lunar Eclipses' },
    scientificDesignation: 'Meteorický roj PER · 109P/Swift-Tuttle & Zatmenie Mesiaca',
    objectType: { sk: 'Pravidelné astronomické javy', en: 'Celestial Phenomena' },
    image: '',
    imageCaption: {
      sk: 'Úplné zatmenie Mesiaca s typickým medeno-červeným odtieňom v zemskom tieni.',
      en: 'Total lunar eclipse displaying the copper-red glow inside Earth’s umbra.',
    },
    raHours: 3.2,
    decDeg: 58.0,
    raFormatted: '03h 12m (radiant)',
    decFormatted: '+58° 00′',
    constellationId: 'per',
    constellationName: { sk: 'Perzeus', en: 'Perseus' },
    distanceLabel: { sk: '80–120 km (atmosféra Zeme)', en: '80–120 km (Earth atmosphere)' },
    distanceLySort: 0.000001,
    visibleInBresser130: true,
    nakedEyeVisible: true,
    summary: {
      sk: 'Najpútavejšie javy dostupné bez drahej techniky: augustový meteorický roj Perzeidy z prachu kométy 109P/Swift-Tuttle a mesačné zatmenia, keď Zem vrhne svoj tieň priamo na spln.',
      en: 'Accessible sky phenomena requiring no heavy gear: the annual August Perseid meteor shower from comet 109P/Swift-Tuttle and total lunar eclipses.',
    },
    scientificOverview: {
      sk: 'Zrnká prachu Perzeíd vstupujú do atmosféry rýchlosťou 59 km/s a ionizujú vzduch vo výške ~100 km. Počas úplného zatmenia Mesiaca prechádza slnečné svetlo okrajom zemskej atmosféry, kde sa modré lúče rozptýlia a červené osvetlia Mesiac.',
      en: 'Perseid dust grains strike Earth’s upper atmosphere at 59 km/s, creating ionized trails at ~100 km altitude. During lunar eclipses, Earth’s atmosphere refracts red sunlight onto the Moon.',
    },
    geologyOrStructure: {
      sk: 'Meteorický prúd kométy 109P/Swift-Tuttle a geometria sústavy Slnko–Zem–Mesiac.',
      en: 'Debris stream of Comet 109P/Swift-Tuttle and Sun–Earth–Moon alignment geometry.',
    },
    atmosphereOrMedium: {
      sk: 'Mezosféra a spodná termosféra Zeme (ionizácia pri meteoroch).',
      en: 'Earth’s mesosphere and lower thermosphere.',
    },
    parameters: [
      { label: { sk: 'Rýchlosť Perzeíd', en: 'Perseid Velocity' }, value: { sk: '59', en: '59' }, unit: 'km/s' },
      { label: { sk: 'ZHR v maxime', en: 'Peak ZHR' }, value: { sk: '60 – 100', en: '60 – 100' }, unit: 'meteorov/h' },
      { label: { sk: 'Maximum roja', en: 'Peak Dates' }, value: { sk: '12. – 13. august', en: 'Aug 12–13' } },
    ],
    originAndEvolution: {
      sk: 'Pri každom návrate kométy ku Slnku sa uvoľnia nové prachové častice, ktoré dopĺňajú dráhu meteorického prúdu.',
      en: 'Each perihelion passage of Comet 109P/Swift-Tuttle replenishes the dust trail.',
    },
    observabilityFromEarth: {
      sk: 'Perzeidy sledujeme zásadne voľným okom v ľahu; zatmenia Mesiaca vyniknú tak voľným okom, ako aj cez širokouhlý okulár.',
      en: 'Perseids are best watched naked-eye lying back; lunar eclipses shine both naked-eye and in low-power telescopes.',
    },
    arnutovceTelescopeNote: {
      sk: 'Počas augusta organizujeme pozorovania na lúke nad Arnutovcami s termoskou čaju. Pri zatmení Mesiaca používame 20 mm okulár (32,5×), aby sme videli celý medený kotúč naraz.',
      en: 'In August we gather on the meadow above Arnutovce for Perseids; during lunar eclipses we use our 20 mm eyepiece (32.5×) to frame the full disc.',
    },
    discoveryHistory: [
      { year: '1866', title: { sk: 'Spojenie meteorov s kométou', en: 'Comet–Meteor Link' }, detail: { sk: 'Giovanni Schiaparelli preukázal, že Perzeidy pochádzajú z kométy 109P/Swift-Tuttle.', en: 'Schiaparelli linked the Perseid stream to Comet 109P/Swift-Tuttle.' } },
    ],
    missions: [
      { sk: 'Celosvetové meteorické kamerové siete (IMO / Slovak Video Meteor Network)', en: 'International Meteor Organization & Video Meteor Networks' },
    ],
    curiosities: [
      { sk: 'Väčšina meteorov Perzeíd nie je väčšia ako zrnko piesku alebo hrášku.', en: 'Most Perseid meteors are caused by particles no larger than a grain of sand.' },
    ],
    relatedIds: ['vesta-halley', 'earth', 'orion-constellation'],
    visualChartNote: {
      sk: 'Sezónne úkazy zahrnuté v kalendári sekcie Aktuálne na oblohe.',
      en: 'Featured in our seasonal events calendar.',
    },
    references: [
      { source: 'NASA', title: { sk: 'NASA Perseids & Lunar Eclipses', en: 'NASA Perseids & Lunar Eclipses' }, url: 'https://science.nasa.gov/solar-system/meteors-meteorites/perseids/' },
    ],
    keywords: 'perzeidy meteory zatmenie mesiaca astronomické javy 109p',
  },
  {
    id: 'vesta-halley',
    category: 'kozmicke-telesa',
    name: { sk: '4 Vesta a Halleyho kométa', en: '4 Vesta & Halley’s Comet' },
    scientificDesignation: '4 Vesta · 1P/Halley',
    objectType: { sk: 'Asteroid a periodická kométa', en: 'Asteroid & Periodic Comet' },
    image: '',
    imageCaption: {
      sk: 'Malé telesá slnečnej sústavy: skalnatá protoplanéta 4 Vesta a slávna ľadová kométa 1P/Halley.',
      en: 'Small Solar System bodies: rocky protoplanet 4 Vesta and iconic periodic comet 1P/Halley.',
    },
    raHours: 10.5,
    decDeg: 14.0,
    raFormatted: 'Pohyblivé (ekliptika)',
    decFormatted: '+14° 00′',
    distanceLabel: { sk: '2,36 AU (Vesta) / 0,59–35 AU (Halley)', en: '2.36 AU (Vesta) / 0.59–35 AU (Halley)' },
    distanceLySort: 0.000037,
    diameterKm: 525,
    apparentMag: 5.4,
    visibleInBresser130: true,
    nakedEyeVisible: true,
    summary: {
      sk: 'Dva archetypy malých kozmických telies: 4 Vesta ako druhý najhmotnejší skalnatý svet pásu asteroidov a 1P/Halley ako najznámejšia jasná periodická kométa s návratom každých ~76 rokov.',
      en: 'Two archetypes of small Solar System bodies: 4 Vesta, the second-most-massive rocky protoplanet in the Asteroid Belt, and 1P/Halley, the famous bright short-period comet returning every ~76 years.',
    },
    scientificOverview: {
      sk: 'Vesta má diferencované železné jadro a obrovský kráter Rheasilvia s centrálnym vrcholom vysokým 22 km. Halleyho kométa má tmavé pórovité jadro z ľadu a prachu (15 × 8 km), ktoré pri priblížení k Slnku vytvára žiarivú komu a dva chvosty.',
      en: 'Vesta possesses an iron-nickel core and the 22 km tall central peak of Rheasilvia basin. Halley’s 15 × 8 km nucleus outgasses a bright coma and twin dust/ion tails near perihelion.',
    },
    geologyOrStructure: {
      sk: 'Vesta: čadičová kôra a kovové jadro. Halley: zmes vodného ľadu, oxidu uhoľnatého, metánu a kremičitanového prachu.',
      en: 'Vesta: differentiated basaltic crust and iron core. Halley: loosely bound water ice, CO, and silicate dust.',
    },
    atmosphereOrMedium: {
      sk: 'Kométy pri prelete vnútornou sústavou tvoria rozsiahlu dočasnú atmosféru (komu) s priemerom až 100 000 km.',
      en: 'Comets develop a transient coma spanning up to 100,000 km when heated near the Sun.',
    },
    parameters: [
      { label: { sk: 'Priemer 4 Vesta', en: '4 Vesta Diameter' }, value: { sk: '525,4', en: '525.4' }, unit: 'km' },
      { label: { sk: 'Perióda 1P/Halley', en: '1P/Halley Period' }, value: { sk: '75,3', en: '75.3' }, unit: 'roka / years' },
      { label: { sk: 'Najbližší návrat Halley', en: 'Next Halley Perihelion' }, value: { sk: 'júl 2061', en: 'July 2061' } },
    ],
    originAndEvolution: {
      sk: 'Asteroidy hlavného pásu sú pozostatkom medzi Marsom a Jupiterom; krátkoperiodické kométy pochádzajú z Kuiperovho pásu a rozptýleného disku.',
      en: 'Main-belt asteroids formed between Mars and Jupiter; short-period comets originate in the outer Kuiper Belt.',
    },
    observabilityFromEarth: {
      sk: 'Vesta v priaznivej opozícii dosahuje +5,4 mag a možno ju zbadať voľným okom; jasné kométy sú ozdobou oblohy každých niekoľko rokov.',
      en: 'Vesta reaches +5.4 mag at favorable oppositions; bright comets appear unpredictably every few years.',
    },
    arnutovceTelescopeNote: {
      sk: 'Pre sledovanie asteroidov a komét v Bresser Spica 130/650 používame 20 mm okulár s mapkou okolia, kde sledujeme posun telesa voči hviezdam.',
      en: 'We track asteroids and comets at 32.5× (20 mm) by comparing star-field positions across evenings.',
    },
    discoveryHistory: [
      { year: '1705', title: { sk: 'Predpoveď Edmonda Halleyho', en: 'Halley’s Prediction' }, detail: { sk: 'Dokázal, že kométy z rokov 1531, 1607 a 1682 sú totožné teleso.', en: 'Edmond Halley proved periodic comet returns in 1758.' } },
      { year: '1807', title: { sk: 'Objav 4 Vesta', en: 'Discovery of 4 Vesta' }, detail: { sk: 'Objavená Heinrichom Wilhelmom Olbersom v Brémach.', en: 'Discovered by Heinrich Wilhelm Olbers in 1807.' } },
    ],
    missions: [
      { sk: 'NASA Dawn (orbiter pri Veste 2011–2012) & ESA Giotto (Halley 1986)', en: 'NASA Dawn at Vesta (2011–2012) & ESA Giotto at Halley (1986)' },
    ],
    curiosities: [
      { sk: 'Prach z Halleyho kométy spôsobuje každý rok hneď dva meteorické roje: Eta Aquaridy a Orionidy.', en: 'Dust shed by Halley’s Comet produces two annual meteor showers: the Eta Aquariids and Orionids.' },
    ],
    relatedIds: ['ceres', 'perseids-phenomena', 'mars'],
    visualChartNote: {
      sk: 'Porovnanie Vesty (525 km) a Cerery (939 km) v páse asteroidov.',
      en: 'Size comparison of 4 Vesta (525 km) and 1 Ceres (939 km).',
    },
    references: [
      { source: 'NASA', title: { sk: 'NASA Small Bodies: Vesta & Halley', en: 'NASA Small Bodies: Vesta & Halley' }, url: 'https://science.nasa.gov/solar-system/asteroids/4-vesta/' },
      { source: 'ESA', title: { sk: 'ESA Giotto Mission to Halley', en: 'ESA Giotto Mission to Halley' }, url: 'https://www.esa.int/missions/about-us/directorates/science/giotto-overview' },
    ],
    keywords: 'vesta halley kométa asteroid kozmické telesá dawn giotto',
  },
  {
    id: 'jwst',
    category: 'kozmonautika',
    name: { sk: 'Vesmírny ďalekohľad Jamesa Webba (JWST)', en: 'James Webb Space Telescope (JWST)' },
    scientificDesignation: 'JWST · NASA / ESA / CSA · Lagrangeov bod L2',
    objectType: { sk: 'Infračervené vesmírne observatórium', en: 'Infrared Space Observatory' },
    image: '',
    imageCaption: {
      sk: '18 pozlátených berýliových segmentov hlavného zrkadla s priemerom 6,5 metra.',
      en: '18 gold-coated hexagonal beryllium mirror segments spanning 6.5 meters.',
    },
    raHours: 14.0,
    decDeg: 0.0,
    raFormatted: 'Bod Slnko–Zem L2',
    decFormatted: '1,5 mil. km od Zeme',
    distanceLabel: { sk: '1,5 milióna km (L2)', en: '1.5 million km (Sun–Earth L2)' },
    distanceLySort: 0.000001,
    visibleInBresser130: false,
    nakedEyeVisible: false,
    summary: {
      sk: 'Najvýkonnejší vesmírny teleskop v histórii ľudstva vypustený 25. decembra 2021 na európskej rakete Ariane 5. Pracuje v infračervenom spektre v bode L2, chránený päťvrstvovým slnečným štítom veľkosti tenisového kurtu.',
      en: 'The largest and most sensitive space telescope ever launched (Dec 25, 2021 aboard Ariane 5), operating in the infrared from the Sun–Earth L2 point behind a five-layer sunshield.',
    },
    scientificOverview: {
      sk: 'Infračervené detektory chladené na -233 °C prenikajú cez husté mračná prachu v hmlovinách (napr. M42) a zachytávajú extrémne vzdialené prvé galaxie z raného vesmíru i spektrá atmosfér exoplanét.',
      en: 'Passively and actively cooled infrared instruments peer through dusty stellar nurseries like M42, measure exoplanet atmospheric chemistry, and detect the earliest galaxies after the Big Bang.',
    },
    geologyOrStructure: {
      sk: '6,5-metrové segmentované berýliové zrkadlo potiahnuté tenkou vrstvou zlata (100 nm) pre dokonalý odraz infračerveného žiarenia.',
      en: '6.5 m segmented beryllium primary mirror coated with 100 nm of gold for maximum infrared reflectivity.',
    },
    atmosphereOrMedium: {
      sk: 'Otvorený kozmický priestor v halo orbite okolo bodu L2.',
      en: 'Halo orbit around the Sun–Earth L2 Lagrange point.',
    },
    parameters: [
      { label: { sk: 'Priemer zrkadla', en: 'Primary Mirror' }, value: { sk: '6,5', en: '6.5' }, unit: 'm (25,4 m²)' },
      { label: { sk: 'Vzdialenosť od Zeme', en: 'Orbit Distance' }, value: { sk: '1,5', en: '1.5' }, unit: 'mil. km (L2)' },
      { label: { sk: 'Spektrálny rozsah', en: 'Wavelength Range' }, value: { sk: '0,6 – 28,5', en: '0.6 – 28.5' }, unit: 'μm (IR)' },
    ],
    originAndEvolution: {
      sk: 'Nástupca Hubblovho a Spitzerovho vesmírneho ďalekohľadu v spolupráci NASA, ESA a CSA.',
      en: 'Scientific successor to Hubble and Spitzer built jointly by NASA, ESA, and CSA.',
    },
    observabilityFromEarth: {
      sk: 'V ďalekohľade sa javí len ako extrémne slabý pohybujúci sa bod (+15 až +17 mag) vo vzdialenosti 1,5 mil. km.',
      en: 'Requires large-aperture telescopes and CCD tracking to detect at ~+15 to +17 mag.',
    },
    arnutovceTelescopeNote: {
      sk: 'Zatiaľ čo naše zrkadlo v Arnutovciach má priemer 130 mm (0,13 m), zrkadlo JWST má 6,5 m — teda 2 500-krát väčšiu zbernú plochu!',
      en: 'Our Arnutovce mirror measures 0.13 m across, whereas JWST’s 6.5 m mirror collects 2,500 times more light.',
    },
    discoveryHistory: [
      { year: '2021', title: { sk: 'Štart raketou Ariane 5 z Kourou', en: 'Ariane 5 Launch' }, detail: { sk: 'Bezchybný štart 25. decembra 2021 predĺžil životnosť paliva na vyše 20 rokov.', en: 'Precision launch on Dec 25, 2021 doubled expected fuel lifetime past 20 years.' } },
    ],
    missions: [
      { sk: 'Aktívna vedecká prevádzka od júla 2022 (NIRCam, NIRSpec, MIRI, FGS/NIRISS)', en: 'Active science operations since July 2022' },
    ],
    curiosities: [
      { sk: 'Na celej 6,5-metrovej zlatej ploche zrkadla JWST je použitých len približne 48 gramov čistého zlata.', en: 'The entire 6.5-meter mirror array is coated with only about 48 grams of gold.' },
    ],
    relatedIds: ['bresser-optics', 'big-bang', 'm42-orion'],
    visualChartNote: {
      sk: 'Porovnanie plochy zrkadiel v sekcii Technika a Vedecké údaje.',
      en: 'Mirror collecting-area comparison with ground-based reflectors.',
    },
    references: [
      { source: 'NASA', title: { sk: 'NASA James Webb Space Telescope', en: 'NASA James Webb Space Telescope' }, url: 'https://science.nasa.gov/mission/webb/' },
      { source: 'ESA', title: { sk: 'ESA Webb Science', en: 'ESA Webb Science' }, url: 'https://www.esa.int/missions/about-us/directorates/science/webb' },
    ],
    keywords: 'jwst james webb kozmonautika ariane l2 infračervený teleskop',
  },
  {
    id: 'bresser-optics',
    category: 'astronomicke-pristroje',
    name: { sk: 'Newtonov reflektor a Bresser Spica 130/650', en: 'Newtonian Reflectors & Bresser Spica 130/650' },
    scientificDesignation: 'Optická sústava Newton f/5 · Paralaktická montáž EQ3',
    objectType: { sk: 'Astronomický prístroj', en: 'Astronomical Instrument' },
    image: '',
    imageCaption: {
      sk: 'Hlavný prístroj nášho observatória v Arnutovciach — parabolický Newtonov reflektor 130/650 mm.',
      en: 'The workhorse instrument of Observatórium Orion — a 130/650 mm parabolic Newtonian reflector.',
    },
    raHours: 2.53,
    decDeg: 89.26,
    raFormatted: 'Ustavenie na Polárku',
    decFormatted: '+89° 15′',
    distanceLabel: { sk: 'Dvor Arnutovce 7 (515 m n. m.)', en: 'Arnutovce Yard (515 m)' },
    distanceLySort: 0.000001,
    visibleInBresser130: true,
    nakedEyeVisible: true,
    summary: {
      sk: 'Princíp zrkadlového ďalekohľadu, ktorý v roku 1668 zostrojil Isaac Newton. Hlavné parabolické zrkadlo na dne tubusu sústreďuje svetlo cez rovinné sekundárne zrkadielko do bočného okulárového výťahu bez farebnej chyby.',
      en: 'Invented by Isaac Newton in 1668, the Newtonian reflector gathers light via a parabolic primary mirror and redirects it via a flat secondary mirror to a side focuser with zero chromatic aberration.',
    },
    scientificOverview: {
      sk: 'Kľúčové veličiny každého ďalekohľadu sú priemer objektívu D (určuje množstvo svetla a rozlišovaciu schopnosť) a ohnisková vzdialenosť F (spolu s okulárom f určuje zväčšenie M = F / f).',
      en: 'Aperture D dictates light-gathering power and angular resolution, while focal length F divided by eyepiece focal length f gives magnification (M = F / f).',
    },
    geologyOrStructure: {
      sk: 'Parabolické primárne zrkadlo (130 mm), štvorramenný pavúk so sekundárnym zrkadlom, hrebeňový výťah 1,25" a nemecká paralaktická montáž EQ3.',
      en: '130 mm parabolic primary mirror, 4-vane spider secondary, 1.25" focuser, and German equatorial EQ3 mount.',
    },
    atmosphereOrMedium: {
      sk: 'Otvorený tubus vyžaduje pred pozorovaním 20–30 minút tepelnej stabilizácie na teplotu nočného vzduchu.',
      en: 'Open optical tube requires 20–30 minutes of thermal equilibration to ambient air temperature.',
    },
    parameters: [
      { label: { sk: 'Priemer zrkadla (D)', en: 'Aperture (D)' }, value: { sk: '130', en: '130' }, unit: 'mm (345× svetla oka)' },
      { label: { sk: 'Ohnisková vzdialenosť (F)', en: 'Focal Length (F)' }, value: { sk: '650', en: '650' }, unit: 'mm (f/5)' },
      { label: { sk: 'Rozlišovacia schopnosť', en: 'Dawes Resolution' }, value: { sk: '0,89″', en: '0.89″' }, unit: 'uhlových sekúnd' },
      { label: { sk: 'Hraničná magnitúda', en: 'Limiting Magnitude' }, value: { sk: '~13,1', en: '~13.1' }, unit: 'mag' },
    ],
    originAndEvolution: {
      sk: 'Od Newtonovho 3,3 cm kovového zrkadielka z roku 1668 sa princíp vyvinul až po dnešné segmentované observatóriá ako ELT či JWST.',
      en: 'Evolved from Newton’s 1.3-inch speculum mirror in 1668 into today’s 39 m ELT and space telescopes.',
    },
    observabilityFromEarth: {
      sk: 'Univerzálny amatérsky prístroj spájajúci široké zorné pole pre hmloviny s dostatočným rozlíšením na planéty.',
      en: 'Versatile amateur instrument balancing wide-field deep-sky views with crisp planetary detail.',
    },
    arnutovceTelescopeNote: {
      sk: 'Naše jediné vybavenie v Arnutovciach: Bresser Spica 130/650 EQ3 so sadou okulárov 20 mm, 10 mm, 4 mm, 3× Barlow šošovkou a certifikovaným slnečným filtrom.',
      en: 'Our sole instrument in Arnutovce, paired with 20 mm, 10 mm, 4 mm eyepieces, a 3× Barlow lens, and solar filter.',
    },
    discoveryHistory: [
      { year: '1668', title: { sk: 'Prvý Newtonov reflektor', en: 'First Newtonian Reflector' }, detail: { sk: 'Isaac Newton predstavil prvý funkčný zrkadlový teleskop Kráľovskej spoločnosti.', en: 'Isaac Newton built the first working reflecting telescope to eliminate chromatic aberration.' } },
    ],
    missions: [
      { sk: 'Pozemné observatóriá ESO VLT & ELT (Čile)', en: 'Ground observatories ESO VLT & ELT (Chile)' },
    ],
    curiosities: [
      { sk: '130 mm zrkadlo zachytí približne 345-krát viac fotónov než zrenica ľudského oka rozšírená v tme na 7 mm.', en: 'A 130 mm mirror gathers ~345 times more light than a dark-adapted 7 mm human pupil.' },
    ],
    relatedIds: ['jwst', 'polaris', 'm42-orion', 'saturn'],
    visualChartNote: {
      sk: 'Vyskúšajte interaktívnu kalkulačku zväčšenia aj na stránke Technika.',
      en: 'Try the interactive magnification calculator on the Equipment page.',
    },
    references: [
      { source: 'ESO', title: { sk: 'ESO Telescope Optics & ELT', en: 'ESO Telescope Optics & ELT' }, url: 'https://www.eso.org/public/teles-instr/technology/' },
    ],
    keywords: 'bresser spica reflektor newton eq3 ďalekohľad okulár prístroje',
  },
  {
    id: 'gravity-relativity',
    category: 'astrofyzika',
    name: { sk: 'Gravitácia a všeobecná relativita', en: 'Gravity & General Relativity' },
    scientificDesignation: 'Fyzikálny zákon · Einsteinove rovnice poľa (1915)',
    objectType: { sk: 'Zákon astrofyziky', en: 'Astrophysical Principle' },
    image: '',
    imageCaption: {
      sk: 'Gravitácia nie je len neviditeľná sila, ale zakrivenie štvorrozmerného priestoročasu hmotou a energiou.',
      en: 'Gravity is the curvature of four-dimensional spacetime produced by mass and energy.',
    },
    raHours: 17.76,
    decDeg: -29.01,
    raFormatted: 'Univerzálny zákon',
    decFormatted: 'Všade vo vesmíre',
    distanceLabel: { sk: 'Celovesmírna platnosť', en: 'Universal physical law' },
    distanceLySort: 13800000000,
    visibleInBresser130: false,
    nakedEyeVisible: false,
    summary: {
      sk: 'Teória Alberta Einsteina z roku 1915, ktorá vysvetľuje gravitáciu ako geometrické zakrivenie priestoročasu. Predpovedala čierne diery, gravitačné šošovky, dilatáciu času aj gravitačné vlny.',
      en: 'Albert Einstein’s 1915 geometric theory of gravitation describing gravity as curvature of spacetime, predicting black holes, gravitational lensing, time dilation, and gravitational waves.',
    },
    scientificOverview: {
      sk: 'V bežných podmienkach (obežné dráhy planét) dáva takmer rovnaké výsledky ako Newtonov gravitačný zákon, no vysvetľuje presné stáčanie perihélia Merkúra a správanie hmoty pri extrémnej hustote.',
      en: 'Reduces to Newtonian gravity in weak fields while accurately explaining Mercury’s perihelion precession, GPS relativistic corrections, and black hole horizons.',
    },
    geologyOrStructure: {
      sk: 'Rovnica G_μν = (8πG / c⁴) T_μν spája zakrivenie geometrie priestoročasu s hustotou energie a hybnosti.',
      en: 'Einstein’s field equation G_μν = (8πG / c⁴) T_μν equates spacetime curvature to energy-momentum.',
    },
    atmosphereOrMedium: {
      sk: 'Gravitačné vlny šíriace sa rýchlosťou svetla c (299 792 458 m/s).',
      en: 'Gravitational waves propagating across spacetime at the speed of light c.',
    },
    parameters: [
      { label: { sk: 'Gravitačná konštanta G', en: 'Gravitational Constant G' }, value: { sk: '6,674 × 10⁻¹¹', en: '6.674 × 10⁻¹¹' }, unit: 'm³·kg⁻¹·s⁻²' },
      { label: { sk: 'Rýchlosť svetla c', en: 'Speed of Light c' }, value: { sk: '299 792 458', en: '299,792,458' }, unit: 'm/s' },
    ],
    originAndEvolution: {
      sk: 'Zjednotenie špeciálnej relativity (1905) a gravitácie otvorilo modernú kozmológiu aj štúdium čiernych dier.',
      en: 'Unified special relativity and gravitation, launching modern relativistic cosmology.',
    },
    observabilityFromEarth: {
      sk: 'Overovaná gravitačnými šošovkami vzdialených galaxií (HST/JWST) a detektormi gravitačných vĺn LIGO/Virgo.',
      en: 'Observed daily via gravitational lensing arcs in JWST/Hubble images and LIGO/Virgo gravitational-wave detections.',
    },
    arnutovceTelescopeNote: {
      sk: 'Bez všeobecnej relativity by nefungovali ani satelity GPS, ktoré presne určujú polohu a čas pre naše pozorovanie v Arnutovciach.',
      en: 'Without general relativistic clock corrections, GPS timing and coordinates for our observatory would drift by ~11 km per day.',
    },
    discoveryHistory: [
      { year: '1919', title: { sk: 'Eddingtonova expedícia pri zatmení Slnka', en: '1919 Solar Eclipse Test' }, detail: { sk: 'Potvrdený ohyb svetla hviezd v gravitačnom poli Slnka.', en: 'Arthur Eddington measured starlight deflection during a total solar eclipse.' } },
      { year: '2015', title: { sk: 'Prvá detekcia gravitačných vĺn (LIGO)', en: 'First Gravitational Wave Detection' }, detail: { sk: 'Zaznamenané zrážkou dvoch čiernych dier 1,3 mld. ly od Zeme.', en: 'LIGO detected spacetime ripples from two merging black holes 1.3 B ly away.' } },
    ],
    missions: [
      { sk: 'LIGO / Virgo / KAGRA & ESA LISA (plánovaný vesmírny interferometer)', en: 'LIGO / Virgo / KAGRA & ESA LISA' },
    ],
    curiosities: [
      { sk: 'Čas plynie na vrchole Tatier o nepatrný zlomok sekundy rýchlejšie ako na hladine mora v dôsledku slabšej gravitácie.', en: 'Time ticks slightly faster on mountaintops than at sea level due to gravitational time dilation.' },
    ],
    relatedIds: ['sgr-a-star', 'big-bang', 'jwst'],
    visualChartNote: {
      sk: 'Základný pilier astrofyziky a kozmológie.',
      en: 'Foundational pillar of modern astrophysics and cosmology.',
    },
    references: [
      { source: 'ESA', title: { sk: 'ESA LISA Gravitational Wave Observatory', en: 'ESA LISA Gravitational Wave Observatory' }, url: 'https://sci.esa.int/web/lisa' },
    ],
    keywords: 'gravitácia relativita einstein priestoročas čierne diery gravitačné vlny ligo',
  },
];

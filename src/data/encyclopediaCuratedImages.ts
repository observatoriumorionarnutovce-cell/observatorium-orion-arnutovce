import { BilingualText } from '../types/encyclopedia';
import { VERIFIED_ENCYCLOPEDIA_MEDIA } from './encyclopediaVerifiedMedia';

/**
 * Curated bilingual captions for prominent celestial targets in the
 * Orion Arnutovce Observatory encyclopedia, backed strictly by verified
 * URLs and institutional metadata in `VERIFIED_ENCYCLOPEDIA_MEDIA`.
 */

export interface CuratedImageData {
  image: string;
  caption: BilingualText;
}

const VERIFIED_CAPTIONS: Record<string, BilingualText> = {
  slnko: {
    sk: 'Slnko – pozorovanie slnečnej erupcie triedy X družicou NASA Solar Dynamics Observatory (SDO).',
    en: 'The Sun – X-class solar flare observed by NASA’s Solar Dynamics Observatory (SDO).',
  },
  merkur: {
    sk: 'Planéta Merkúr – globálna farebná mozaika povrchu zo sondy NASA MESSENGER.',
    en: 'Planet Mercury – enhanced global color view captured by NASA’s MESSENGER spacecraft.',
  },
  venusa: {
    sk: 'Planéta Venuša – globálna radarová mozaika povrchu vytvorená sondou Magellan.',
    en: 'Planet Venus – global radar mosaic mapped by NASA’s Magellan spacecraft.',
  },
  'zem-a-mesiac': {
    sk: 'Zem – ikonická fotografia „Modrá sklenená guľôčka“ (The Blue Marble) zachytená posádkou Apolla 17.',
    en: 'Earth – the iconic "Blue Marble" photograph captured by the Apollo 17 crew.',
  },
  mesiac: {
    sk: 'Mesiac – detailná multispektrálna mozaika mesačných morí a kráterov zo sondy Galileo.',
    en: 'The Moon – multispectral mosaic showing lunar maria and impact craters by Galileo.',
  },
  mars: {
    sk: 'Planéta Mars – portrét červenej planéty počas priblíženia z Hubblovho vesmírneho ďalekohľadu.',
    en: 'Planet Mars – global portrait near close approach captured by the Hubble Space Telescope.',
  },
  fobos: {
    sk: 'Fobos – farebný záber krátera Stickney na povrchu mesiaca Marsu zo sondy MRO (HiRISE).',
    en: 'Phobos – color view of Stickney crater from Mars Reconnaissance Orbiter (HiRISE).',
  },
  deimos: {
    sk: 'Deimos – detailný záber menšieho mesiaca Marsu kamerou HiRISE (NASA MRO).',
    en: 'Deimos – detailed view of Mars’s outer moon imaged by NASA MRO HiRISE.',
  },
  jupiter: {
    sk: 'Planéta Jupiter – detailný portrét oblačných pásov a Veľkej červenej škvrny z Hubblovho ďalekohľadu.',
    en: 'Planet Jupiter – full-disk portrait of cloud belts and Great Red Spot by Hubble Space Telescope.',
  },
  europa: {
    sk: 'Európa – ľadový povrch s trhlinami nad podpovrchovým oceánom zachytený sondou Galileo.',
    en: 'Europa – fractured water-ice crust over a subsurface ocean imaged by NASA’s Galileo.',
  },
  io: {
    sk: 'Io – vulkanicky najaktívnejšie teleso v slnečnej sústave zachytené sondou Galileo.',
    en: 'Io – volcanically active Jovian moon imaged by NASA’s Galileo.',
  },
  ganymedes: {
    sk: 'Ganymedes – najväčší mesiac v slnečnej sústave, záber zo sondy NASA Juno.',
    en: 'Ganymede – largest moon in the Solar System, captured by NASA’s Juno spacecraft.',
  },
  kallisto: {
    sk: 'Kallisto – krátermi posiaty ľadový povrch s Jupiterom v pozadí zo sondy Juno.',
    en: 'Callisto – heavily cratered icy moon imaged by NASA’s Juno mission.',
  },
  saturn: {
    sk: 'Planéta Saturn – pohľad na prstence planéty zo sondy NASA/ESA Cassini.',
    en: 'Planet Saturn – panoramic view of the ring system captured by NASA/ESA Cassini.',
  },
  titan: {
    sk: 'Titan – najväčší mesiac Saturna v prirodzených farbách s prstencami v pozadí (Cassini).',
    en: 'Titan – Saturn’s largest moon in true color ahead of the ring plane (NASA Cassini).',
  },
  enceladus: {
    sk: 'Enceladus – detailný pohľad na mesiac Saturna zo sondy Cassini.',
    en: 'Enceladus – close flyby portrait of Saturn’s icy moon captured by NASA Cassini.',
  },
  mimas: {
    sk: 'Mimas – ľadový mesiac Saturna s dominantným kráterom Herschel (NASA Cassini).',
    en: 'Mimas – Saturnian moon dominated by the giant Herschel crater (NASA Cassini).',
  },
  uran: {
    sk: 'Planéta Urán – ľadový obor zachytený sondou Voyager 2.',
    en: 'Planet Uranus – color-calibrated view of the ice giant by Voyager 2.',
  },
  neptun: {
    sk: 'Planéta Neptún – modrý ľadový obor zachytený sondou Voyager 2.',
    en: 'Planet Neptune – azure ice giant imaged by NASA’s Voyager 2.',
  },
  triton: {
    sk: 'Triton – najväčší mesiac Neptúna zachytený sondou Voyager 2.',
    en: 'Triton – Neptune’s largest moon imaged during the Voyager 2 flyby.',
  },
  pluto: {
    sk: 'Pluto – záber oblasti Tombaugh Regio („Srdce Pluta“) vo vysokom rozlíšení zo sondy New Horizons.',
    en: 'Pluto – high-resolution enhanced color view featuring Tombaugh Regio (New Horizons).',
  },
  ceres: {
    sk: 'Ceres – trpasličia planéta s jasnými ložiskami solí v kráteri Occator zo sondy Dawn.',
    en: 'Dwarf planet Ceres – bright carbonate deposits inside Occator Crater imaged by NASA Dawn.',
  },
  'ast-vesta': {
    sk: 'Asteroid 4 Vesta – diferencovaná protoplanéta v prirodzených farbách zo sondy Dawn.',
    en: 'Asteroid 4 Vesta – natural color global mosaic captured by NASA’s Dawn spacecraft.',
  },
  'kometa-hale-bopp': {
    sk: 'Kométa Hale-Bopp (C/1995 O1) – dvojitý prachový a iónový chvost z roku 1997.',
    en: 'Comet Hale-Bopp (C/1995 O1) – 1997 apparition showing distinct dust and ion tails.',
  },
  'kometa-neowise': {
    sk: 'Kométa NEOWISE (C/2020 F3) – jasná kométa júla 2020 na rannej oblohe.',
    en: 'Comet NEOWISE (C/2020 F3) – bright naked-eye comet photographed in July 2020.',
  },
  'kometa-67p': {
    sk: 'Kométa 67P/Čurjumov-Gerasimenko – jadro kométy zachytené kamerou OSIRIS na sonde ESA Rosetta.',
    en: 'Comet 67P/Churyumov–Gerasimenko – nucleus imaged by the OSIRIS camera on ESA’s Rosetta.',
  },
  m1: {
    sk: 'Krabia hmlovina (M1) – pozostatok supernovy z roku 1054 zachytený Hubblovým teleskopom.',
    en: 'Crab Nebula (M1) – supernova remnant of 1054 CE imaged by the Hubble Space Telescope.',
  },
  m8: {
    sk: 'Hmlovina Lagúna (M8) – mohutná hviezdotvorná oblasť zachytená prehliadkovým teleskopom ESO VST.',
    en: 'Lagoon Nebula (M8) – giant star-forming complex imaged by the ESO VLT Survey Telescope.',
  },
  m13: {
    sk: 'Veľká guľová hviezdokopa v Herkulovi (M13) – hlboká snímka státisícov starých hviezd.',
    en: 'Great Globular Cluster in Hercules (M13) – deep optical portrait of the dense cluster.',
  },
  m16: {
    sk: 'Orlia hmlovina (M16) – prachové stĺpy „Piliere stvorenia“ v blízkej infračervenej oblasti (Hubble).',
    en: 'Eagle Nebula (M16) – near-infrared Hubble view of the Pillars of Creation.',
  },
  m20: {
    sk: 'Hmlovina Trifid (M20) – emisná, reflexná a prachová hmlovina v Strelcovi (NSF–DOE Rubin Observatory).',
    en: 'Trifid Nebula (M20) – emission, reflection, and dark nebula complex (Rubin Observatory / NOIRLab).',
  },
  m27: {
    sk: 'Hmlovina Činka (M27) – ikonická planetárna hmlovina v súhvezdí Líšky zachytená teleskopom ESO VLT.',
    en: 'Dumbbell Nebula (M27) – classic planetary nebula in Vulpecula imaged by ESO VLT.',
  },
  m31: {
    sk: 'Galaxia v Androméde (M31) – panoramatický záber z Hubblovho vesmírneho ďalekohľadu.',
    en: 'Andromeda Galaxy (M31) – sweeping Hubble Space Telescope mosaic of our neighbor galaxy.',
  },
  m33: {
    sk: 'Galaxia v Trojuholníku (M33) – špirálová galaxia zachytená prehliadkovým ďalekohľadom ESO VST.',
    en: 'Triangulum Galaxy (M33) – spiral galaxy imaged in detail by the ESO VLT Survey Telescope.',
  },
  m42: {
    sk: 'Veľká hmlovina v Orióne (M42) – najpodrobnejší portrét hmloviny z Hubblovho ďalekohľadu.',
    en: 'Great Orion Nebula (M42) – sharpest optical mosaic from the Hubble Space Telescope.',
  },
  m45: {
    sk: 'Plejády (M45 / Kuriatka) – mladá otvorená hviezdokopa s modrou reflexnou hmlovinou.',
    en: 'The Pleiades (M45) – young open cluster enveloped in blue reflection nebulosity.',
  },
  m51: {
    sk: 'Vírová galaxia (M51) – špirálová galaxia interagujúca s NGC 5195 (Hubble).',
    en: 'Whirlpool Galaxy (M51) – grand-design spiral interacting with companion NGC 5195 (Hubble).',
  },
  m57: {
    sk: 'Prstencová hmlovina (M57) – žiariaca plynná obálka v Lýre zachytená Hubblovým ďalekohľadom.',
    en: 'Ring Nebula (M57) – expanding glowing gas shell in Lyra imaged by Hubble.',
  },
  m63: {
    sk: 'Galaxia Slnečnica (M63 / NGC 5055) – archívna snímka z Hubblovho ďalekohľadu (HLA).',
    en: 'Sunflower Galaxy (M63 / NGC 5055) – Hubble Legacy Archive spiral galaxy portrait.',
  },
  m64: {
    sk: 'Galaxia Čierne oko (M64 / NGC 4826) – spracovanie dát Hubblovho teleskopu s výrazným prachovým pásom.',
    en: 'Black Eye Galaxy (M64 / NGC 4826) – Hubble optical view showing its dark absorbing dust band.',
  },
  m74: {
    sk: 'Fantómová galaxia (M74 / NGC 628) – kombinácia pozorovaní teleskopov JWST a Hubble.',
    en: 'Phantom Galaxy (M74 / NGC 628) – combined multi-wavelength view from JWST and Hubble.',
  },
  m78: {
    sk: 'Hmlovina M78 – difúzna reflexná hmlovina v súhvezdí Orión zachytená na observatóriu ESO La Silla.',
    en: 'Messier 78 – diffuse reflection nebula in Orion imaged at ESO La Silla.',
  },
  m81: {
    sk: 'Bodeho galaxia (M81) – veľkolepá špirálová galaxia vo Veľkej medvedici (Hubble).',
    en: 'Bode’s Galaxy (M81) – grand-design spiral galaxy in Ursa Major imaged by Hubble.',
  },
  m82: {
    sk: 'Galaxia Cigara (M82) – hviezdotvorná galaxia s výtryskami vodíka zachytená Hubblovým ďalekohľadom.',
    en: 'Cigar Galaxy (M82) – starburst galaxy with hydrogen filaments imaged by Hubble.',
  },
  m87: {
    sk: 'Galaxia Messier 87 (Virgo A) – infračervený pohľad teleskopu Spitzer s projekciou tieňa EHT.',
    en: 'Messier 87 (Virgo A) – NASA Spitzer and Event Horizon Telescope multi-scale study.',
  },
  m101: {
    sk: 'Galaxia Veterník (M101) – obrovská čelná špirála zachytená Hubblovým vesmírnym ďalekohľadom.',
    en: 'Pinwheel Galaxy (M101) – massive face-on spiral galaxy mosaic by the Hubble Space Telescope.',
  },
  m104: {
    sk: 'Galaxia Sombrero (M104) – prachový prstenec a jasné jadro zachytené Hubblovým teleskopom.',
    en: 'Sombrero Galaxy (M104) – bright bulge and dark dust ring imaged by the Hubble Space Telescope.',
  },
  'ngc-7000': {
    sk: 'Hmlovina Severná Amerika (NGC 7000) – rozľahlá emisná hmlovina v súhvezdí Labute.',
    en: 'North America Nebula (NGC 7000) – vast emission nebula complex in Cygnus.',
  },
  'ic-434-horsehead': {
    sk: 'Hmlovina Konská hlava (Barnard 33 / IC 434) – infračervený záber Hubblovho ďalekohľadu.',
    en: 'Horsehead Nebula (Barnard 33) – near-infrared Hubble portrait.',
  },
  'ngc-7293': {
    sk: 'Hmlovina Slimák (NGC 7293 / Helix) – jedna z najbližších planetárnych hmlovín (ESO).',
    en: 'Helix Nebula (NGC 7293) – nearby planetary nebula in Aquarius imaged by ESO.',
  },
  'ngc-2237': {
    sk: 'Hmlovina Rozeta (NGC 2237 / NGC 2244) – úzkopásmová fotografia emisnej hmloviny v Jednorožcovi.',
    en: 'Rosette Nebula (NGC 2237 / NGC 2244) – narrowband optical photograph in Monoceros.',
  },
  'ngc-6960': {
    sk: 'Západná časť hmloviny Riasy (NGC 6960) – vláknitý pozostatok supernovy v Labuti.',
    en: 'Western Veil Nebula (NGC 6960) – filamentary supernova remnant in Cygnus.',
  },
  'ngc-3372': {
    sk: 'Hmlovina Carina (NGC 3372) – rozsiahla hviezdna pôrodnica na južnej oblohe.',
    en: 'Great Carina Nebula (NGC 3372) – vast southern star-forming nebula complex.',
  },
  'ngc-5128': {
    sk: 'Centaurus A (NGC 5128) – aktívna galaxia s výrazným prachovým pásom zachytená teleskopom GALEX.',
    en: 'Centaurus A (NGC 5128) – active galaxy bisected by a dust lane (NASA GALEX).',
  },
  'ngc-253': {
    sk: 'Galaxia Sochár (NGC 253) – jasná hviezdotvorná špirálová galaxia (ESO VLT).',
    en: 'Sculptor Galaxy (NGC 253) – dust-streaked starburst spiral galaxy (ESO VLT).',
  },
  'ngc-4565': {
    sk: 'Ihlová galaxia (NGC 4565) – z boku orientovaná špirálová galaxia vo Vlasoch Bereniky.',
    en: 'Needle Galaxy (NGC 4565) – edge-on spiral galaxy in Coma Berenices.',
  },
  'ngc-6543': {
    sk: 'Hmlovina Mačacie oko (NGC 6543) – koncentrické plynné štruktúry planetárnej hmloviny (Hubble).',
    en: 'Cat’s Eye Nebula (NGC 6543) – intricate concentric gas shells (Hubble Space Telescope).',
  },
  'ngc-6302': {
    sk: 'Motýlia hmlovina (NGC 6302) – bipolárna planetárna hmlovina v Škorpiónovi.',
    en: 'Butterfly Nebula (NGC 6302) – bipolar planetary nebula in Scorpius.',
  },
  'ngc-7635': {
    sk: 'Hmlovina Bublina (NGC 7635) – plynná bublina vyfukovaná masívnou hviezdou (Hubble).',
    en: 'Bubble Nebula (NGC 7635) – expanding interstellar bubble imaged by Hubble.',
  },
  'ngc-5139': {
    sk: 'Omega Centauri (NGC 5139) – najhmotnejšia guľová hviezdokopa našej Galaxie (ESO).',
    en: 'Omega Centauri (NGC 5139) – most massive globular cluster in the Milky Way (ESO).',
  },
  sirius: {
    sk: 'Sírius (α CMa) – najjasnejšia hviezda nočnej oblohy so spoločníkom bielym trpaslíkom Síriom B (Hubble).',
    en: 'Sirius (Alpha Canis Majoris) – night sky’s brightest star with white dwarf Sirius B (Hubble).',
  },
  betelgeuse: {
    sk: 'Betelgeuze (α Ori) – priamy pohľad na fotosféru červeného nadobra prístrojom ESO VLT SPHERE.',
    en: 'Betelgeuse (Alpha Orionis) – resolved surface imaging by ESO VLT SPHERE.',
  },
  rigel: {
    sk: 'Rigel (β Ori) a reflexná hmlovina Hlava čarodejnice (IC 2118) v súhvezdí Orión.',
    en: 'Rigel (Beta Orionis) illuminating the Witch Head Reflection Nebula (IC 2118).',
  },
  vega: {
    sk: 'Vega (α Lyr) – infračervený prachový disk okolo jasnej hviezdy z teleskopu NASA Spitzer.',
    en: 'Vega (Alpha Lyrae) – circumstellar debris disk observed by NASA Spitzer.',
  },
  polaris: {
    sk: 'Severka / Polárka (α UMi) – optický záber trojnásobného hviezdneho systému v Malej medvedici.',
    en: 'Polaris (North Star / Alpha Ursae Minoris) – deep optical frame of the pole star system.',
  },
  'eta-carinae': {
    sk: 'Eta Carinae – gigantická hviezda obklopená erupčnou hmlovinou Homunculus (Hubble).',
    en: 'Eta Carinae – luminous hypergiant encased in the expanding Homunculus Nebula (Hubble).',
  },
  'bh-sgra': {
    sk: 'Sagittarius A* – prvý priamy obraz supermasívnej čiernej diery v centre Mliečnej dráhy (EHT Collaboration).',
    en: 'Sagittarius A* – first direct Event Horizon Telescope reconstruction of the Milky Way’s central black hole.',
  },
  'bh-m87-star': {
    sk: 'Čierna diera M87* – historický prvý záber tieňa horizontu udalostí spoluprácou Event Horizon Telescope.',
    en: 'Supermassive Black Hole M87* – first direct event horizon shadow imaged by the Event Horizon Telescope.',
  },
  'bh-cyg-x1': {
    sk: 'Cygnus X-1 – röntgenové pozorovanie hviezdnej čiernej diery z observatória Einstein (HEAO-2).',
    en: 'Cygnus X-1 – X-ray observation of the stellar-mass black hole by HEAO-2 (Einstein Observatory).',
  },
  'inst-hst': {
    sk: 'Hubblov vesmírny ďalekohľad (HST) – orbitálna fotografia z servisnej misie v roku 2009.',
    en: 'Hubble Space Telescope (HST) – photographed in orbit during Servicing Mission 4 (2009).',
  },
  'inst-jwst': {
    sk: 'Vesmírny ďalekohľad Jamesa Webba (JWST) – primárne berýliové zrkadlá v čistej hale NASA Goddard.',
    en: 'James Webb Space Telescope (JWST) – primary mirror segments during assembly at NASA Goddard.',
  },
  'inst-vlt': {
    sk: 'ESO VLT (Paranal) – štyri hlavné 8,2 m ďalekohľady na hore Cerro Paranal v Čile.',
    en: 'ESO Very Large Telescope (Paranal) – 8.2-meter unit telescopes atop Cerro Paranal, Chile.',
  },
  'inst-alma': {
    sk: 'Rádioastronomická sieť ALMA – antény na náhornej plošine Chajnantor v nadmorskej výške 5 000 m.',
    en: 'ALMA Array – submillimeter radio antennas on the Chajnantor plateau at 5,000 meters.',
  },
  'sonda-voyager-1': {
    sk: 'Sonda Voyager 1 – štart na rakete Titan IIIE/Centaur v roku 1977 (NASA KSC).',
    en: 'Voyager 1 – launch aboard Titan IIIE/Centaur from Cape Canaveral in 1977 (NASA KSC).',
  },
  'stanica-iss': {
    sk: 'Medzinárodná vesmírna stanica (ISS) – pohľad z kozmickej lode Crew Dragon na obežnej dráhe.',
    en: 'International Space Station (ISS) – orbital photograph taken from Crew Dragon.',
  },
};

export const EXACT_OBJECT_IMAGES: Record<string, CuratedImageData> = {};

for (const [id, entry] of Object.entries(VERIFIED_ENCYCLOPEDIA_MEDIA)) {
  const caption = VERIFIED_CAPTIONS[id];
  if (caption) {
    EXACT_OBJECT_IMAGES[id] = {
      image: entry.image,
      caption,
    };
  }
}

// Preserve canonical lookup keys for aliases mapped in encyclopediaDatabase.ts
for (const [aliasKey, caption] of Object.entries(VERIFIED_CAPTIONS)) {
  if (!EXACT_OBJECT_IMAGES[aliasKey]) {
    EXACT_OBJECT_IMAGES[aliasKey] = {
      image: '',
      caption,
    };
  }
}

/**
 * Curated list of prominent astronomical objects
 * for the dedicated "Top 100 klenotov" feature filter.
 */
export const FEATURED_TOP_100_IDS: string[] = [
  'slnko',
  'merkur',
  'venusa',
  'zem-a-mesiac',
  'mesiac',
  'mars',
  'fobos',
  'deimos',
  'jupiter',
  'saturn',
  'io',
  'europa',
  'ganymedes',
  'kallisto',
  'titan',
  'enceladus',
  'mimas',
  'uran',
  'neptun',
  'triton',
  'pluto',
  'ceres',
  'ast-vesta',
  'kometa-halley',
  'kometa-hale-bopp',
  'kometa-neowise',
  'kometa-67p',
  'trappist-1',
  'bh-sgra',
  'bh-cyg-x1',
  'm1',
  'm8',
  'm13',
  'm15',
  'm16',
  'm20',
  'm22',
  'm27',
  'm31',
  'm33',
  'm42',
  'm44',
  'm45',
  'm51',
  'm57',
  'm63',
  'm64',
  'm74',
  'm78',
  'm81',
  'm82',
  'm87',
  'm94',
  'm97',
  'm101',
  'm104',
  'm105',
  'm106',
  'm2',
  'm3',
  'm4',
  'm5',
  'm7',
  'm11',
  'm17',
  'm35',
  'm41',
  'm46',
  'm47',
  'm50',
  'ngc-7000',
  'ic-434-horsehead',
  'ngc-7293',
  'ngc-2237',
  'ngc-6960',
  'ngc-3372',
  'ngc-5128',
  'ngc-253',
  'ngc-4565',
  'ngc-6543',
  'ngc-6302',
  'ngc-7635',
  'ngc-5139',
  'ngc-869',
  'ngc-884',
  'sirius',
  'betelgeuse',
  'rigel',
  'vega',
  'polaris',
  'eta-carinae',
  'alfa-centauri',
  'aldebaran',
  'antares',
  'arcturus',
  'inst-hst',
  'inst-jwst',
  'inst-vlt',
  'inst-alma',
  'sonda-voyager-1',
  'stanica-iss',
];

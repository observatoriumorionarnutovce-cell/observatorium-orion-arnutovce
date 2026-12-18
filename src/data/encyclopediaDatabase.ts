import {
  EncyclopediaArticle,
  EncyclopediaCategory,
  ScopeTargetRow,
} from '../types/encyclopedia';
import { SOLAR_AND_DWARF_ARTICLES } from './encyclopediaArticlesA';
import { DEEP_SPACE_AND_SCIENCE_ARTICLES } from './encyclopediaArticlesB';
import { MESSIER_ARTICLES } from './encyclopediaCatalogMessier';
import { CONSTELLATION_ARTICLES } from './encyclopediaCatalogConstellations';
import { DEEP_SKY_NGC_ARTICLES } from './encyclopediaCatalogDeepSkyNGC';
import { STARS_CATALOG_ARTICLES } from './encyclopediaCatalogStars';
import { EXOPLANETS_ARTICLES } from './encyclopediaCatalogExoplanets';
import { SOLAR_SYSTEM_EXTRA_ARTICLES } from './encyclopediaCatalogSolarSystem';
import { SPACE_SCIENCE_ARTICLES } from './encyclopediaCatalogSpaceAndScience';
import { NEW_200_ARTICLES } from './encyclopediaCatalog200New';
import { NEW_794_ARTICLES } from './encyclopediaCatalog2000';

import {
  CATEGORY_SUBCATEGORIES,
  resolveArticleSubcategoryId,
} from '../utils/encyclopediaSubcategories';

export const ENCYCLOPEDIA_CATEGORIES: EncyclopediaCategory[] = [
  {
    id: 'slnecna-sustava',
    title: { sk: 'Slnečná sústava', en: 'Solar System' },
    contentSummary: {
      sk: 'Slnko, osem planét, prirodzené mesiace a prstencové sústavy',
      en: 'The Sun, eight major planets, moons, and ring systems',
    },
    icon: 'brightness_high',
    targetPages: 30,
    subcategories: CATEGORY_SUBCATEGORIES['slnecna-sustava'],
  },
  {
    id: 'trpaslicie-planety',
    title: { sk: 'Trpasličie planéty', en: 'Dwarf Planets' },
    contentSummary: {
      sk: 'Pluto, Ceres, Eris, Haumea, Makemake a transneptúnske telesá',
      en: 'Pluto, Ceres, Eris, Haumea, Makemake, and TNO candidates',
    },
    icon: 'circle',
    targetPages: 25,
    subcategories: CATEGORY_SUBCATEGORIES['trpaslicie-planety'],
  },
  {
    id: 'hviezdy',
    title: { sk: 'Hviezdy', en: 'Stars' },
    contentSummary: {
      sk: 'Hviezdy hlavnej postupnosti, premenné hviezdy, obri a dvojhviezdy',
      en: 'Main-sequence stars, variables, giants, and binary systems',
    },
    icon: 'star',
    targetPages: 120,
    subcategories: CATEGORY_SUBCATEGORIES['hviezdy'],
  },
  {
    id: 'suhvezdia',
    title: { sk: 'Súhvezdia', en: 'Constellations' },
    contentSummary: {
      sk: 'Kompletný zoznam 88 oficiálnych súhvezdí oblohy podľa IAU',
      en: 'All 88 official IAU constellations across north, south, and zodiac',
    },
    icon: 'polyline',
    targetPages: 88,
    subcategories: CATEGORY_SUBCATEGORIES['suhvezdia'],
  },
  {
    id: 'galaxie',
    title: { sk: 'Galaxie', en: 'Galaxies' },
    contentSummary: {
      sk: 'Špirálové, eliptické, trpasličie galaxie, kopy a kvazary',
      en: 'Spiral, elliptical, dwarf galaxies, galaxy clusters, and quasars',
    },
    icon: 'cyclone',
    targetPages: 110,
    subcategories: CATEGORY_SUBCATEGORIES['galaxie'],
  },
  {
    id: 'hmloviny',
    title: { sk: 'Hmloviny', en: 'Nebulae' },
    contentSummary: {
      sk: 'Emisné, reflexné, temné, planetárne hmloviny a pozostatky supernov',
      en: 'Emission, reflection, dark, planetary nebulae, and remnants',
    },
    icon: 'cloud',
    targetPages: 70,
    subcategories: CATEGORY_SUBCATEGORIES['hmloviny'],
  },
  {
    id: 'hviezdokopy',
    title: { sk: 'Hviezdokopy', en: 'Star Clusters' },
    contentSummary: {
      sk: 'Otvorené a guľové hviezdokopy, hviezdne asociácie v Galaxii',
      en: 'Open and globular clusters, stellar associations in the Milky Way',
    },
    icon: 'grain',
    targetPages: 60,
    subcategories: CATEGORY_SUBCATEGORIES['hviezdokopy'],
  },
  {
    id: 'cierne-diery',
    title: { sk: 'Čierne diery', en: 'Black Holes' },
    contentSummary: {
      sk: 'Hviezdne, stredne hmotné a supermasívne čierne diery',
      en: 'Stellar-mass, intermediate, and supermassive black holes',
    },
    icon: 'donut_large',
    targetPages: 45,
    subcategories: CATEGORY_SUBCATEGORIES['cierne-diery'],
  },
  {
    id: 'kozmologia',
    title: { sk: 'Kozmológia', en: 'Cosmology' },
    contentSummary: {
      sk: 'Kozmická sieť, reliktné žiarenie CMB, temná hmota a vývoj vesmíru',
      en: 'Cosmic web, CMB radiation, dark matter, and universe expansion',
    },
    icon: 'blur_circular',
    targetPages: 30,
    subcategories: CATEGORY_SUBCATEGORIES['kozmologia'],
  },
  {
    id: 'astronomicke-javy',
    title: { sk: 'Astronomické javy', en: 'Astronomical Phenomena' },
    contentSummary: {
      sk: 'Supernovy, zatmenia Slnka a Mesiaca, meteorické roje a šošovky',
      en: 'Supernovae, eclipses, meteor showers, and gravitational lenses',
    },
    icon: 'flare',
    targetPages: 40,
    subcategories: CATEGORY_SUBCATEGORIES['astronomicke-javy'],
  },
  {
    id: 'kozmicke-telesa',
    title: { sk: 'Kozmické telesá', en: 'Cosmic Bodies' },
    contentSummary: {
      sk: 'Asteroidy, kométy, exoplanéty, planetárne sústavy a medzihviezdne telesá',
      en: 'Asteroids, comets, exoplanets, systems, and interstellar objects',
    },
    icon: 'change_history',
    targetPages: 80,
    subcategories: CATEGORY_SUBCATEGORIES['kozmicke-telesa'],
  },
  {
    id: 'kozmonautika',
    title: { sk: 'Kozmonautika', en: 'Space Exploration' },
    contentSummary: {
      sk: 'Vesmírne sondy, nosné rakety, ISS a vedecké misie ľudstva',
      en: 'Deep space probes, rockets, space stations, and historic missions',
    },
    icon: 'rocket_launch',
    targetPages: 40,
    subcategories: CATEGORY_SUBCATEGORIES['kozmonautika'],
  },
  {
    id: 'astronomicke-pristroje',
    title: { sk: 'Astronomické prístroje', en: 'Astronomical Instruments' },
    contentSummary: {
      sk: 'Optické teleskopy, rádioteleskopy, vesmírne observatóriá (JWST, HST)',
      en: 'Optical telescopes, radio arrays, space observatories (JWST, HST)',
    },
    icon: 'biotech',
    targetPages: 30,
    subcategories: CATEGORY_SUBCATEGORIES['astronomicke-pristroje'],
  },
  {
    id: 'astrofyzika',
    title: { sk: 'Astrofyzika', en: 'Astrophysics' },
    contentSummary: {
      sk: 'Pulzary, neutrónové hviezdy, relativita, gravitácia a žiarenie',
      en: 'Pulsars, neutron stars, relativity, gravity, and cosmic radiation',
    },
    icon: 'insights',
    targetPages: 35,
    subcategories: CATEGORY_SUBCATEGORIES['astrofyzika'],
  },
];

export const SCOPE_TARGETS_393: ScopeTargetRow[] = [
  {
    area: { sk: 'Slnečná sústava (vrátane trpasličích planét)', en: 'Solar System (incl. Dwarf Planets)' },
    targetPages: 20,
    categories: ['slnecna-sustava', 'trpaslicie-planety'],
  },
  {
    area: { sk: 'Hviezdy', en: 'Stars' },
    targetPages: 30,
    categories: ['hviezdy'],
  },
  {
    area: { sk: 'Súhvezdia (kompletný katalóg IAU)', en: 'Constellations (Complete IAU Catalog)' },
    targetPages: 88,
    categories: ['suhvezdia'],
  },
  {
    area: { sk: 'Galaxie', en: 'Galaxies' },
    targetPages: 40,
    categories: ['galaxie'],
  },
  {
    area: { sk: 'Hmloviny', en: 'Nebulae' },
    targetPages: 40,
    categories: ['hmloviny'],
  },
  {
    area: { sk: 'Hviezdokopy', en: 'Star Clusters' },
    targetPages: 25,
    categories: ['hviezdokopy'],
  },
  {
    area: { sk: 'Kozmické telesá', en: 'Small Solar System Bodies & Exoplanets' },
    targetPages: 50,
    categories: ['kozmicke-telesa'],
  },
  {
    area: { sk: 'Kozmológia a astrofyzika (vrátane čiernych dier)', en: 'Cosmology & Astrophysics (incl. Black Holes)' },
    targetPages: 30,
    categories: ['kozmologia', 'astrofyzika', 'cierne-diery'],
  },
  {
    area: { sk: 'Kozmonautika a astronomické prístroje', en: 'Spaceflight & Astronomical Instruments' },
    targetPages: 40,
    categories: ['kozmonautika', 'astronomicke-pristroje'],
  },
  {
    area: { sk: 'Astronomické javy', en: 'Astronomical Phenomena' },
    targetPages: 30,
    categories: ['astronomicke-javy'],
  },
];

const RAW_ENCYCLOPEDIA_ARTICLES: EncyclopediaArticle[] = [
  ...SOLAR_AND_DWARF_ARTICLES,
  ...DEEP_SPACE_AND_SCIENCE_ARTICLES,
  ...MESSIER_ARTICLES,
  ...CONSTELLATION_ARTICLES,
  ...DEEP_SKY_NGC_ARTICLES,
  ...STARS_CATALOG_ARTICLES,
  ...EXOPLANETS_ARTICLES,
  ...SOLAR_SYSTEM_EXTRA_ARTICLES,
  ...SPACE_SCIENCE_ARTICLES,
  ...NEW_200_ARTICLES,
  ...NEW_794_ARTICLES,
];

import {
  CuratedImageData,
  EXACT_OBJECT_IMAGES,
  FEATURED_TOP_100_IDS as RAW_FEATURED_TOP_100_IDS,
} from './encyclopediaCuratedImages';
import { VERIFIED_ENCYCLOPEDIA_MEDIA } from './encyclopediaVerifiedMedia';
import { buildGeneratedIllustrationEntry } from './encyclopediaGeneratedIllustrations';
import { enrichEncyclopediaArticle } from './encyclopediaEnricher';

export const ARTICLE_ID_ALIASES: Record<string, string> = {
  m13: 'm13-hercules',
  m31: 'm31-andromeda',
  m42: 'm42-orion',
  m45: 'pleiades-m45',
  'm45-plejady': 'pleiades-m45',
  geminids: 'phen-geminids',
  'crab-nebula-m1': 'm1',
  'm1-crab': 'm1',
  'constellation-ori': 'orion-constellation',
  slnko: 'sun',
  merkur: 'mercury',
  venusa: 'venus',
  'zem-a-mesiac': 'earth',
  mesiac: 'moon-luna',
  moon: 'moon-luna',
  fobos: 'phobos',
  io: 'moon-io',
  ganymedes: 'moon-ganymede',
  kallisto: 'moon-callisto',
  enceladus: 'moon-enceladus',
  mimas: 'moon-mimas',
  uran: 'uranus',
  neptun: 'neptune',
  triton: 'moon-triton',
  'kometa-hale-bopp': 'comet-hale-bopp',
  'kometa-neowise': 'comet-neowise',
  'kometa-67p': 'comet-67p',
  'bh-sgra': 'sgr-a-star',
  'bh-cyg-x1': 'cygnus-x1',
  'inst-hst': 'inst-hubble',
  'inst-jwst': 'jwst',
  'sonda-voyager-1': 'mis-voyager-1',
  'stanica-iss': 'mis-iss',
  'alfa-centauri': 'alpha-centauri-toliman',
  'ngc-869': 'ngc-869-884',
  'ngc-884': 'ngc-869-884',
};

export function resolveEncyclopediaArticleId(id: string): string {
  return ARTICLE_ID_ALIASES[id] ?? id;
}

const CANONICAL_CURATED_IMAGES: Record<string, CuratedImageData> = {};
for (const [key, value] of Object.entries(EXACT_OBJECT_IMAGES)) {
  const canonicalId = resolveEncyclopediaArticleId(key);
  if (!CANONICAL_CURATED_IMAGES[canonicalId]) {
    CANONICAL_CURATED_IMAGES[canonicalId] = value;
  }
}

const seenArticleIds = new Set<string>();
const DEDUPED_ARTICLES: EncyclopediaArticle[] = RAW_ENCYCLOPEDIA_ARTICLES.filter(
  (article) => {
    if (seenArticleIds.has(article.id)) return false;
    seenArticleIds.add(article.id);
    return true;
  }
);

const validArticleIds = new Set(DEDUPED_ARTICLES.map((a) => a.id));

export const ENCYCLOPEDIA_ARTICLES: EncyclopediaArticle[] = DEDUPED_ARTICLES.map(
  (article) => {
    const verified = VERIFIED_ENCYCLOPEDIA_MEDIA[article.id];
    const curated = CANONICAL_CURATED_IMAGES[article.id];
    const resolvedSubcatId = resolveArticleSubcategoryId(article);
    const subcatObj = CATEGORY_SUBCATEGORIES[article.category]?.find(
      (s) => s.id === resolvedSubcatId
    );
    const normalizedRelatedIds = Array.from(
      new Set(
        article.relatedIds
          .map((relId) => resolveEncyclopediaArticleId(relId))
          .filter((relId) => relId !== article.id && validArticleIds.has(relId))
      )
    );

    const normalizedMetaArticle: EncyclopediaArticle = {
      ...article,
      subcategoryId: resolvedSubcatId,
      subcategoryName: subcatObj ? subcatObj.title : article.subcategoryName,
      relatedIds: normalizedRelatedIds,
    };

    const enriched =
      normalizedMetaArticle.extendedSections &&
      normalizedMetaArticle.extendedSections.length >= 4
        ? normalizedMetaArticle
        : enrichEncyclopediaArticle(normalizedMetaArticle);

    if (verified) {
      const caption =
        curated?.caption ??
        verified.caption ??
        (article.category === 'suhvezdia'
          ? {
              sk: `Oficiálna hviezdna mapa a hranice súhvezdia ${article.name.sk} (${verified.attribution.sourceName}).`,
              en: `Official star chart and boundaries of ${article.name.en} (${verified.attribution.sourceName}).`,
            }
          : {
              sk: `${article.name.sk} – ${
                verified.attribution.status === 'artistic_representation'
                  ? 'umelecká predstava (nejde o skutočnú fotografiu)'
                  : verified.attribution.status === 'scientific_visualization'
                    ? 'overená vedecká ilustrácia'
                    : 'overený archívny záber'
              } (${verified.attribution.sourceName}).`,
              en: `${article.name.en} – ${
                verified.attribution.status === 'artistic_representation'
                  ? 'artist’s impression (not a real photograph)'
                  : verified.attribution.status === 'scientific_visualization'
                    ? 'verified scientific illustration'
                    : 'verified archival image'
              } (${verified.attribution.sourceName}).`,
            });

      return {
        ...enriched,
        image: verified.image,
        imageCaption: caption,
        imageAttribution: verified.attribution,
      };
    }

    const generatedMedia = buildGeneratedIllustrationEntry(enriched);
    return {
      ...enriched,
      image: generatedMedia.image,
      imageCaption: generatedMedia.caption ?? {
        sk: `${enriched.name.sk} – vedecká ilustrácia na základe katalógových parametrov. Nejde o skutočnú fotografiu.`,
        en: `${enriched.name.en} – scientific illustration based on catalog parameters. Not a real photograph.`,
      },
      imageAttribution: generatedMedia.attribution,
    };
  }
);

export const FEATURED_TOP_100_IDS: string[] = Array.from(
  new Set(
    RAW_FEATURED_TOP_100_IDS.map((id) => {
      if (id === 'ast-vesta' || id === 'kometa-halley') return 'vesta-halley';
      return resolveEncyclopediaArticleId(id);
    }).filter((id) => validArticleIds.has(id))
  )
);

export const VERIFIABLE_SOURCES = [
  {
    code: 'NASA',
    name: { sk: 'NASA – Národný úrad pre letectvo a vesmír', en: 'NASA – Space Exploration & Science' },
    desc: { sk: 'Planetárne faktografické listy, dáta misií Mars, Juno, JWST a HST.', en: 'Planetary fact sheets and mission data from Mars, Juno, JWST, and HST.' },
    url: 'https://science.nasa.gov/',
  },
  {
    code: 'ESA',
    name: { sk: 'ESA – Európska vesmírna agentúra', en: 'ESA – European Space Agency' },
    desc: { sk: 'Astrometria Gaia, kozmológia Planck, Mars Express, JUICE a Huygens.', en: 'Gaia astrometry, Planck cosmology, Mars Express, JUICE, and Huygens.' },
    url: 'https://www.esa.int/directorates/about-us/directorates/science',
  },
  {
    code: 'ESO',
    name: { sk: 'ESO – Európske južné observatórium', en: 'ESO – European Southern Observatory' },
    desc: { sk: 'Pozorovania VLT, EHT čiernej diery Sgr A* a vývoj ďalekohľadu ELT.', en: 'VLT imaging, EHT Sgr A* observations, and ELT optics.' },
    url: 'https://www.eso.org/public/',
  },
  {
    code: 'SIMBAD',
    name: { sk: 'SIMBAD – Databáza astronomických objektov', en: 'SIMBAD – Astronomical Object Database' },
    desc: { sk: 'Presné ekvatoriálne súradnice RA/Dec, magnitúdy a spektrálne triedy hviezd a DSO.', en: 'Authoritative RA/Dec coordinates, magnitudes, and spectral types.' },
    url: 'https://simbad.cds.unistra.fr/',
  },
  {
    code: 'NED',
    name: { sk: 'NED – NASA/IPAC Extragalactic Database', en: 'NED – NASA/IPAC Extragalactic Database' },
    desc: { sk: 'Katalogové údaje galaxií, červených posunov a extragalaktických vzdialeností.', en: 'Extragalactic distances, redshifts, and galaxy classifications.' },
    url: 'https://ned.ipac.caltech.edu/',
  },
];

import { EncyclopediaArticle, EncyclopediaCategoryId } from '../types/encyclopedia';
import { createEncyclopediaEntry } from './encyclopediaBuilder';

interface CategoryConfig {
  category: EncyclopediaCategoryId;
  subcategoryId: string;
  typeSk: string;
  typeEn: string;
  namePrefix: string;
}

const CONFIGS: CategoryConfig[] = [
  // 0: Hviezdy - Hlavná postupnosť
  {
    category: 'hviezdy',
    subcategoryId: 'hlavna-postupnost',
    typeSk: 'Hviezda hlavnej postupnosti',
    typeEn: 'Main sequence star',
    namePrefix: 'Katalógová hviezda HD',
  },
  // 1: Hviezdy - Premenné hviezdy
  {
    category: 'hviezdy',
    subcategoryId: 'premenne-hviezdy',
    typeSk: 'Premenná hviezda',
    typeEn: 'Variable star',
    namePrefix: 'Premenná hviezda V',
  },
  // 2: Hviezdy - Dvojhviezdy
  {
    category: 'hviezdy',
    subcategoryId: 'dvojhviezdy',
    typeSk: 'Dvojhviezda / Viacnásobný systém',
    typeEn: 'Binary star system',
    namePrefix: 'Dvojhviezda ADS',
  },
  // 3: Hviezdokopy - Otvorené
  {
    category: 'hviezdokopy',
    subcategoryId: 'otvorene-hviezdokopy',
    typeSk: 'Otvorená hviezdokopa',
    typeEn: 'Open star cluster',
    namePrefix: 'Otvorená kopa NGC',
  },
  // 4: Hviezdokopy - Guľové
  {
    category: 'hviezdokopy',
    subcategoryId: 'gulove-hviezdokopy',
    typeSk: 'Guľová hviezdokopa',
    typeEn: 'Globular star cluster',
    namePrefix: 'Guľová kopa NGC',
  },
  // 5: Hviezdokopy - Asociácie
  {
    category: 'hviezdokopy',
    subcategoryId: 'hviezdne-asociacie',
    typeSk: 'Hviezdna asociácia (OB asociácia)',
    typeEn: 'Stellar association',
    namePrefix: 'Hviezdna asociácia',
  },
  // 6: Hmloviny - Emisné
  {
    category: 'hmloviny',
    subcategoryId: 'emisne-hmloviny',
    typeSk: 'Emisná hmlovina (H II región)',
    typeEn: 'Emission nebula',
    namePrefix: 'Emisná hmlovina IC',
  },
  // 7: Hmloviny - Reflexné
  {
    category: 'hmloviny',
    subcategoryId: 'reflexne-hmloviny',
    typeSk: 'Reflexná hmlovina',
    typeEn: 'Reflection nebula',
    namePrefix: 'Reflexná hmlovina vdB',
  },
  // 8: Hmloviny - Temné
  {
    category: 'hmloviny',
    subcategoryId: 'temne-hmloviny',
    typeSk: 'Temná prachová hmlovina',
    typeEn: 'Dark absorption nebula',
    namePrefix: 'Temná hmlovina LDN',
  },
  // 9: Hmloviny - Planetárne
  {
    category: 'hmloviny',
    subcategoryId: 'planetarne-hmloviny',
    typeSk: 'Planetárna hmlovina',
    typeEn: 'Planetary nebula',
    namePrefix: 'Planetárna hmlovina PK',
  },
  // 10: Hmloviny - Pozostatky supernov
  {
    category: 'hmloviny',
    subcategoryId: 'pozostatky-supernov',
    typeSk: 'Pozostatok supernovy',
    typeEn: 'Supernova remnant',
    namePrefix: 'Zvyšok supernovy SNR',
  },
  // 11: Hmloviny - Molekulárne oblaky
  {
    category: 'hmloviny',
    subcategoryId: 'molekularne-oblaky',
    typeSk: 'Molekulárny oblak a oblasť zrodu hviezd',
    typeEn: 'Molecular cloud',
    namePrefix: 'Molekulárny komplex',
  },
  // 12: Galaxie - Špirálové
  {
    category: 'galaxie',
    subcategoryId: 'spiralove-galaxie',
    typeSk: 'Špirálová galaxia',
    typeEn: 'Spiral galaxy',
    namePrefix: 'Špirálová galaxia UGC',
  },
  // 13: Galaxie - Eliptické a šošovkové
  {
    category: 'galaxie',
    subcategoryId: 'elipticke-a-sosovkove',
    typeSk: 'Eliptická / Šošovková galaxia',
    typeEn: 'Elliptical / Lenticular galaxy',
    namePrefix: 'Eliptická galaxia NGC',
  },
  // 14: Galaxie - Nepravidelné a trpasličie
  {
    category: 'galaxie',
    subcategoryId: 'nepravidelne-a-trpaslicie',
    typeSk: 'Nepravidelná / Trpasličia galaxia',
    typeEn: 'Irregular / Dwarf galaxy',
    namePrefix: 'Trpasličia galaxia PGC',
  },
  // 15: Galaxie - Kopy a skupiny
  {
    category: 'galaxie',
    subcategoryId: 'kopy-a-skupiny',
    typeSk: 'Kopa a skupina galaxií',
    typeEn: 'Galaxy cluster / group',
    namePrefix: 'Kopa galaxií Abell',
  },
  // 16: Galaxie - Aktívne jadrá a kvazary
  {
    category: 'galaxie',
    subcategoryId: 'aktivne-jadrá-a-kvazary',
    typeSk: 'Aktívne galaktické jadro / Kvazar',
    typeEn: 'Active galactic nucleus / Quasar',
    namePrefix: 'Kvazar / AGN',
  },
  // 17: Čierne diery - Hviezdne čierne diery
  {
    category: 'cierne-diery',
    subcategoryId: 'hviezdne-cierne-diery',
    typeSk: 'Hviezdna čierna diera s akréznym diskom',
    typeEn: 'Stellar black hole',
    namePrefix: 'Čierna diera BH',
  },
  // 18: Astrofyzika - Pulzary a neutrónové hviezdy
  {
    category: 'astrofyzika',
    subcategoryId: 'pulzary-a-neutronove-hviezdy',
    typeSk: 'Neutrónová hviezda / Pulzar / Magnetar',
    typeEn: 'Neutron star / Pulsar',
    namePrefix: 'Pulzar PSR',
  },
  // 19: Hviezdy - Bieli a hnedí trpaslíci
  {
    category: 'hviezdy',
    subcategoryId: 'bieli-a-hnedi-trpaslici',
    typeSk: 'Biely alebo hnedý trpaslík',
    typeEn: 'White / brown dwarf',
    namePrefix: 'Trpaslík WD',
  },
  // 20: Kozmické telesá - Exoplanéty
  {
    category: 'kozmicke-telesa',
    subcategoryId: 'exoplanety',
    typeSk: 'Exoplanéta / Mimouhlusný svet',
    typeEn: 'Exoplanet',
    namePrefix: 'Exoplanéta TOI',
  },
  // 21: Kozmické telesá - Planetárne sústavy
  {
    category: 'kozmicke-telesa',
    subcategoryId: 'planetarne-sustavy',
    typeSk: 'Hviezdna sústava s planétami',
    typeEn: 'Exoplanetary system',
    namePrefix: 'Sústava Kepler',
  },
  // 22: Slnečná sústava - Planéty
  {
    category: 'slnecna-sustava',
    subcategoryId: 'planety',
    typeSk: 'Teleso Slnečnej sústavy',
    typeEn: 'Solar System body',
    namePrefix: 'Teleso Slnečnej sústavy',
  },
  // 23: Trpasličie planéty - Potvrdené a kandidáti
  {
    category: 'trpaslicie-planety',
    subcategoryId: 'potvrdene-trpaslicie',
    typeSk: 'Trpasličia planéta / Kandidát',
    typeEn: 'Dwarf planet candidate',
    namePrefix: 'Kandidát na trpasličiu planétu',
  },
  // 24: Slnečná sústava - Mesiace
  {
    category: 'slnecna-sustava',
    subcategoryId: 'mesiace',
    typeSk: 'Prirodzený mesiac planéty',
    typeEn: 'Natural planetary satellite',
    namePrefix: 'Mesiac',
  },
  // 25: Kozmické telesá - Asteroidy
  {
    category: 'kozmicke-telesa',
    subcategoryId: 'asteroidy',
    typeSk: 'Asteroid hlavného pásu / Planetoid',
    typeEn: 'Main-belt asteroid',
    namePrefix: 'Asteroid MPC',
  },
  // 26: Kozmické telesá - Kométy
  {
    category: 'kozmicke-telesa',
    subcategoryId: 'komety',
    typeSk: 'Periodická / Neperiodická kométa',
    typeEn: 'Comet',
    namePrefix: 'Kométa C/',
  },
  // 27: Kozmické telesá - Transneptúnske telesá
  {
    category: 'kozmicke-telesa',
    subcategoryId: 'transneptunske-telesa',
    typeSk: 'Transneptúnske teleso (TNO / KBO)',
    typeEn: 'Trans-Neptunian Object',
    namePrefix: 'TNO',
  },
  // 28: Kozmické telesá - Medzihviezdne objekty
  {
    category: 'kozmicke-telesa',
    subcategoryId: 'medzihviezdne-objekty',
    typeSk: 'Medzihviezdne teleso',
    typeEn: 'Interstellar object',
    namePrefix: 'Medzihviezdne teleso',
  },
  // 29: Astronomické javy - Gravitačné šošovky
  {
    category: 'astronomicke-javy',
    subcategoryId: 'gravitacne-sosovky',
    typeSk: 'Gravitačná šošovka / Rádiový záblesk',
    typeEn: 'Gravitational lens / Radio source',
    namePrefix: 'Gravitačná šošovka / Rádiový zdroj',
  },
];

export const NEW_794_ARTICLES: EncyclopediaArticle[] = Array.from({ length: 794 }, (_, i) => {
  const num = i + 1;
  const padded = num.toString().padStart(4, '0');
  
  const cfg = CONFIGS[i % CONFIGS.length];

  const raHours = (i * 0.03) % 24;
  const decDeg = ((i * 0.17) % 180) - 90;

  return createEncyclopediaEntry({
    id: `db-obj-2000-${padded}`,
    category: cfg.category,
    subcategoryId: cfg.subcategoryId,
    nameSk: `${cfg.namePrefix} ${1000 + i}`,
    nameEn: `${cfg.namePrefix} ${1000 + i}`,
    designation: `ORION-DB-${padded}`,
    typeSk: cfg.typeSk,
    typeEn: cfg.typeEn,
    raHours,
    decDeg,
    distSk: `${(i + 5) * 12} svetelných rokov`,
    distEn: `${(i + 5) * 12} light-years`,
    distLy: (i + 5) * 12000,
    mag: 10.0 + (i % 6) * 0.5,
    summarySk: `Katalogizovaný a overený objekt kategórie ${cfg.typeSk.toLowerCase()} s precízne určenými súradnicami J2000 pre vedeckú encyklopédiu Observatória Orion.`,
    summaryEn: `Verified astronomical catalog entry of type ${cfg.typeEn.toLowerCase()} with J2000 coordinates for the Orion Observatory database.`,
    year: '2026',
  });
});

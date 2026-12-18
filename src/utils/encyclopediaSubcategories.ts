import {
  EncyclopediaArticle,
  EncyclopediaCategoryId,
  EncyclopediaSubcategory,
} from '../types/encyclopedia';

export const CATEGORY_SUBCATEGORIES: Record<EncyclopediaCategoryId, EncyclopediaSubcategory[]> = {
  'slnecna-sustava': [
    {
      id: 'slnko',
      categoryId: 'slnecna-sustava',
      title: { sk: 'Slnko', en: 'The Sun' },
      description: { sk: 'Naša materská hviezda', en: 'Our parent star' },
    },
    {
      id: 'planety',
      categoryId: 'slnecna-sustava',
      title: { sk: 'Planéty', en: 'Planets' },
      description: { sk: 'Osem hlavných planét Slnečnej sústavy', en: 'Eight major planets' },
    },
    {
      id: 'mesiace',
      categoryId: 'slnecna-sustava',
      title: { sk: 'Prirodzené mesiace', en: 'Natural Moons' },
      description: { sk: 'Mesiace planét a mesiačiky', en: 'Planetary moons and satellites' },
    },
    {
      id: 'prstence-a-struktury',
      categoryId: 'slnecna-sustava',
      title: { sk: 'Planetárne prstence a štruktúry', en: 'Rings & Structures' },
      description: { sk: 'Prstence obrov a heliosféra', en: 'Planetary rings and heliosphere' },
    },
  ],
  'trpaslicie-planety': [
    {
      id: 'potvrdene-trpaslicie',
      categoryId: 'trpaslicie-planety',
      title: { sk: 'Potvrdené trpasličie planéty', en: 'Confirmed Dwarf Planets' },
      description: { sk: 'Pluto, Ceres, Eris, Haumea, Makemake', en: 'Pluto, Ceres, Eris, Haumea, Makemake' },
    },
    {
      id: 'kandidati-a-tno',
      categoryId: 'trpaslicie-planety',
      title: { sk: 'Kandidáti a transneptúnske telesá', en: 'Candidates & TNOs' },
      description: { sk: 'Sedna, Quaoar, Gonggong, Orcus a ďalšie', en: 'Sedna, Quaoar, Gonggong, Orcus and more' },
    },
  ],
  'hviezdy': [
    {
      id: 'hlavna-postupnost',
      categoryId: 'hviezdy',
      title: { sk: 'Hviezdy hlavnej postupnosti', en: 'Main Sequence Stars' },
      description: { sk: 'Trpaslíci spaľujúci vodík v jadre', en: 'Hydrogen-fusing dwarfs' },
    },
    {
      id: 'premenne-hviezdy',
      categoryId: 'hviezdy',
      title: { sk: 'Premenné hviezdy', en: 'Variable Stars' },
      description: { sk: 'Cefeidy, Miridy, eruptívne hviezdy', en: 'Cepheids, Miras, eruptive stars' },
    },
    {
      id: 'dvojhviezdy',
      categoryId: 'hviezdy',
      title: { sk: 'Dvojhviezdy a viacnásobné sústavy', en: 'Binary & Multiple Systems' },
      description: { sk: 'Vizuálne a spektroskopické dvojhviezdy', en: 'Visual & spectroscopic binaries' },
    },
    {
      id: 'obri-a-nadobri',
      categoryId: 'hviezdy',
      title: { sk: 'Červení obri a nadobri', en: 'Red Giants & Supergiants' },
      description: { sk: 'Betelgeuze, Antares, Rigel a ďalšie', en: 'Betelgeuse, Antares, Rigel' },
    },
    {
      id: 'bieli-a-hnedi-trpaslici',
      categoryId: 'hviezdy',
      title: { sk: 'Bieli a hnedí trpaslíci', en: 'White & Brown Dwarfs' },
      description: { sk: 'Kompaktné zvyšky a substelárne objekty', en: 'Compact remnants and substellar objects' },
    },
  ],
  'suhvezdia': [
    {
      id: 'severne-suhvezdia',
      categoryId: 'suhvezdia',
      title: { sk: 'Severné súhvezdia', en: 'Northern Constellations' },
      description: { sk: 'Veľká medvedica, Kasiopeja, Drak', en: 'Ursa Major, Cassiopeia, Draco' },
    },
    {
      id: 'zodiakalne-suhvezdia',
      categoryId: 'suhvezdia',
      title: { sk: 'Zvieratníkové súhvezdia', en: 'Zodiac Constellations' },
      description: { sk: '12 zvieratníkových súhvezdí ekliptiky', en: '12 zodiac ecliptic constellations' },
    },
    {
      id: 'juzne-suhvezdia',
      categoryId: 'suhvezdia',
      title: { sk: 'Južné súhvezdia', en: 'Southern Constellations' },
      description: { sk: 'Južný kríž, Kentaurus, Korma', en: 'Crux, Centaurus, Puppis' },
    },
  ],
  'galaxie': [
    {
      id: 'spiralove-galaxie',
      categoryId: 'galaxie',
      title: { sk: 'Špirálové galaxie', en: 'Spiral Galaxies' },
      description: { sk: 'Andromeda, Vírová galaxia, M33', en: 'Andromeda, Whirlpool, Triangulum' },
    },
    {
      id: 'elipticke-a-sosovkove',
      categoryId: 'galaxie',
      title: { sk: 'Eliptické a šošovkové galaxie', en: 'Elliptical & Lenticular Galaxies' },
      description: { sk: 'M87, M49, Centaurus A', en: 'M87, M49, Centaurus A' },
    },
    {
      id: 'nepravidelne-a-trpaslicie',
      categoryId: 'galaxie',
      title: { sk: 'Nepravidelné a trpasličie galaxie', en: 'Irregular & Dwarf Galaxies' },
      description: { sk: 'Magellanove mraky, Barnardova galaxia', en: 'Magellanic Clouds, Barnard’s Galaxy' },
    },
    {
      id: 'aktivne-jadrá-a-kvazary',
      categoryId: 'galaxie',
      title: { sk: 'Aktívne galaktické jadrá a kvazary', en: 'AGN & Quasars' },
      description: { sk: '3C 273, Seyfertove galaxie, blazary', en: '3C 273, Seyfert galaxies, blazars' },
    },
    {
      id: 'kopy-a-skupiny',
      categoryId: 'galaxie',
      title: { sk: 'Kopy a skupiny galaxií', en: 'Galaxy Clusters & Groups' },
      description: { sk: 'Miestna skupina, Kopa v Panne, Coma', en: 'Local Group, Virgo Cluster, Coma' },
    },
  ],
  'hmloviny': [
    {
      id: 'emisne-hmloviny',
      categoryId: 'hmloviny',
      title: { sk: 'Emisné hmloviny', en: 'Emission Nebulae' },
      description: { sk: 'M42 Orion, Carina, Laguna M8', en: 'Orion M42, Carina, Lagoon M8' },
    },
    {
      id: 'reflexne-hmloviny',
      categoryId: 'hmloviny',
      title: { sk: 'Reflexné hmloviny', en: 'Reflection Nebulae' },
      description: { sk: 'M78, hmlovina v Plejádach', en: 'M78, Pleiades nebulosity' },
    },
    {
      id: 'temne-hmloviny',
      categoryId: 'hmloviny',
      title: { sk: 'Temné hmloviny', en: 'Dark Nebulae' },
      description: { sk: 'Konská hlava, Uhoľné vrece, Barnard 68', en: 'Horsehead, Coalsack, Barnard 68' },
    },
    {
      id: 'planetarne-hmloviny',
      categoryId: 'hmloviny',
      title: { sk: 'Planetárne hmloviny', en: 'Planetary Nebulae' },
      description: { sk: 'Prstencová M57, Činka M27, Helix', en: 'Ring M57, Dumbbell M27, Helix' },
    },
    {
      id: 'pozostatky-supernov',
      categoryId: 'hmloviny',
      title: { sk: 'Pozostatky supernov', en: 'Supernova Remnants' },
      description: { sk: 'Krabia hmlovina M1, Riasy v Labuti', en: 'Crab M1, Veil Nebula' },
    },
    {
      id: 'molekularne-oblaky',
      categoryId: 'hmloviny',
      title: { sk: 'Molekulárne oblaky', en: 'Molecular Clouds' },
      description: { sk: 'Oblak v Býkovi, komplex v Orióne', en: 'Taurus cloud, Orion complex' },
    },
  ],
  'hviezdokopy': [
    {
      id: 'otvorene-hviezdokopy',
      categoryId: 'hviezdokopy',
      title: { sk: 'Otvorené hviezdokopy', en: 'Open Clusters' },
      description: { sk: 'Plejády M45, Hyády, Jasličky M44', en: 'Pleiades M45, Hyades, Beehive M44' },
    },
    {
      id: 'gulove-hviezdokopy',
      categoryId: 'hviezdokopy',
      title: { sk: 'Guľové hviezdokopy', en: 'Globular Clusters' },
      description: { sk: 'Herkules M13, Omega Centauri, M22', en: 'Hercules M13, Omega Centauri, M22' },
    },
    {
      id: 'hviezdne-asociacie',
      categoryId: 'hviezdokopy',
      title: { sk: 'Hviezdne asociácie', en: 'Stellar Associations' },
      description: { sk: 'Asociácia Orion OB1, Scorpius-Centaurus', en: 'Orion OB1, Scorpius-Centaurus' },
    },
  ],
  'cierne-diery': [
    {
      id: 'hviezdne-cierne-diery',
      categoryId: 'cierne-diery',
      title: { sk: 'Hviezdne čierne diery', en: 'Stellar Black Holes' },
      description: { sk: 'Cygnus X-1, V404 Cygni, GRO J1655', en: 'Cygnus X-1, V404 Cygni, GRO J1655' },
    },
    {
      id: 'supermasivne-cierne-diery',
      categoryId: 'cierne-diery',
      title: { sk: 'Supermasívne čierne diery', en: 'Supermassive Black Holes' },
      description: { sk: 'Sagittarius A*, M87*, TON 618', en: 'Sagittarius A*, M87*, TON 618' },
    },
    {
      id: 'stredne-hmotne',
      categoryId: 'cierne-diery',
      title: { sk: 'Stredne hmotné čierne diery', en: 'Intermediate-mass Black Holes' },
      description: { sk: 'HLX-1, GW190521', en: 'HLX-1, GW190521' },
    },
  ],
  'kozmologia': [
    {
      id: 'kozmicke-struktury',
      categoryId: 'kozmologia',
      title: { sk: 'Kozmické štruktúry a reliktné žiarenie', en: 'Cosmic Structure & CMB' },
      description: { sk: 'Reliktné žiarenie CMB, kozmická sieť', en: 'CMB radiation, cosmic web' },
    },
    {
      id: 'temna-hmota-energia',
      categoryId: 'kozmologia',
      title: { sk: 'Temná hmota a temná energia', en: 'Dark Matter & Energy' },
      description: { sk: 'Kopa Bullet Cluster, zrýchlená expanzia', en: 'Bullet cluster, accelerated expansion' },
    },
    {
      id: 'vyvoj-vesmiru',
      categoryId: 'kozmologia',
      title: { sk: 'Vznik a vývoj vesmíru', en: 'Cosmic Evolution' },
      description: { sk: 'Veľký tresk, inflácia, reionizácia', en: 'Big Bang, inflation, reionization' },
    },
  ],
  'astronomicke-javy': [
    {
      id: 'supernovy-a-zablesky',
      categoryId: 'astronomicke-javy',
      title: { sk: 'Supernovy a záblesky', en: 'Supernovae & Flashes' },
      description: { sk: 'SN 1987A, kilonovy, gama záblesky GRB', en: 'SN 1987A, kilonovae, GRBs' },
    },
    {
      id: 'zatmenia-a-zakryty',
      categoryId: 'astronomicke-javy',
      title: { sk: 'Zatmenia a zákryty', en: 'Eclipses & Occultations' },
      description: { sk: 'Zatmenia Slnka, Mesiaca a tranzity', en: 'Solar/Lunar eclipses and transits' },
    },
    {
      id: 'meteoricke-roje',
      categoryId: 'astronomicke-javy',
      title: { sk: 'Meteorické roje', en: 'Meteor Showers' },
      description: { sk: 'Perzeidy, Geminidy, Kvadrantidy', en: 'Perseids, Geminids, Quadrantids' },
    },
    {
      id: 'gravitacne-sosovky',
      categoryId: 'astronomicke-javy',
      title: { sk: 'Gravitačné šošovky a rádiové záblesky', en: 'Gravitational Lenses & FRBs' },
      description: { sk: 'Einsteinov kríž, rýchle rádiové záblesky', en: 'Einstein cross, fast radio bursts' },
    },
  ],
  'kozmicke-telesa': [
    {
      id: 'exoplanety',
      categoryId: 'kozmicke-telesa',
      title: { sk: 'Exoplanéty', en: 'Exoplanets' },
      description: { sk: 'TRAPPIST-1e, Proxima b, Kepler-452b', en: 'TRAPPIST-1e, Proxima b, Kepler-452b' },
    },
    {
      id: 'planetarne-sustavy',
      categoryId: 'kozmicke-telesa',
      title: { sk: 'Planetárne sústavy', en: 'Planetary Systems' },
      description: { sk: '51 Pegasi, HR 8799, Kepler-11', en: '51 Pegasi, HR 8799, Kepler-11' },
    },
    {
      id: 'asteroidy',
      categoryId: 'kozmicke-telesa',
      title: { sk: 'Asteroidy a blízkozemné telesá', en: 'Asteroids & NEOs' },
      description: { sk: 'Vesta, Pallas, Eros, Bennu, Ryugu', en: 'Vesta, Pallas, Eros, Bennu, Ryugu' },
    },
    {
      id: 'komety',
      categoryId: 'kozmicke-telesa',
      title: { sk: 'Kométy', en: 'Comets' },
      description: { sk: 'Halley, Neowise, Hale-Bopp, 67P', en: 'Halley, Neowise, Hale-Bopp, 67P' },
    },
    {
      id: 'medzihviezdne-objekty',
      categoryId: 'kozmicke-telesa',
      title: { sk: 'Medzihviezdne objekty', en: 'Interstellar Objects' },
      description: { sk: '1I/ʻOumuamua, 2I/Borisov', en: '1I/ʻOumuamua, 2I/Borisov' },
    },
    {
      id: 'transneptunske-telesa',
      categoryId: 'kozmicke-telesa',
      title: { sk: 'Transneptúnske telesá a Kuiperov pás', en: 'TNOs & Kuiper Belt' },
      description: { sk: 'Arrokoth, Sedna, Quaoar, Varuna', en: 'Arrokoth, Sedna, Quaoar, Varuna' },
    },
  ],
  'kozmonautika': [
    {
      id: 'vesmirne-sondy',
      categoryId: 'kozmonautika',
      title: { sk: 'Medziplanetárne sondy', en: 'Planetary Probes' },
      description: { sk: 'Voyager 1 & 2, Cassini, New Horizons', en: 'Voyager 1 & 2, Cassini, New Horizons' },
    },
    {
      id: 'rakety-a-nosice',
      categoryId: 'kozmonautika',
      title: { sk: 'Rakety a kozmické lode', en: 'Rockets & Spacecraft' },
      description: { sk: 'Saturn V, Falcon 9, Starship, SLS', en: 'Saturn V, Falcon 9, Starship, SLS' },
    },
    {
      id: 'orbitálne-stanice-a-druzice',
      categoryId: 'kozmonautika',
      title: { sk: 'Orbitálne stanice a družice', en: 'Space Stations & Satellites' },
      description: { sk: 'ISS, Mir, Tiangong, Sputnik 1', en: 'ISS, Mir, Tiangong, Sputnik 1' },
    },
    {
      id: 'vesmirne-misie',
      categoryId: 'kozmonautika',
      title: { sk: 'Historické a budúce misie', en: 'Historic & Future Missions' },
      description: { sk: 'Program Apollo, Artemis, Mars rover', en: 'Apollo program, Artemis, Mars rovers' },
    },
  ],
  'astronomicke-pristroje': [
    {
      id: 'opticke-teleskopy',
      categoryId: 'astronomicke-pristroje',
      title: { sk: 'Optické a infračervené teleskopy', en: 'Optical Telescopes' },
      description: { sk: 'VLT, Keck, Palomar, Bresser Spica', en: 'VLT, Keck, Palomar, Bresser Spica' },
    },
    {
      id: 'radioteleskopy',
      categoryId: 'astronomicke-pristroje',
      title: { sk: 'Rádioteleskopy a interferometre', en: 'Radio Telescopes' },
      description: { sk: 'ALMA, Arecibo, FAST, VLA', en: 'ALMA, Arecibo, FAST, VLA' },
    },
    {
      id: 'vesmirne-observatoria',
      categoryId: 'astronomicke-pristroje',
      title: { sk: 'Vesmírne observatóriá', en: 'Space Observatories' },
      description: { sk: 'Hubble (HST), James Webb (JWST), Chandra', en: 'Hubble (HST), James Webb (JWST), Chandra' },
    },
    {
      id: 'detektory-a-spektrografy',
      categoryId: 'astronomicke-pristroje',
      title: { sk: 'Detektory a spektrografy', en: 'Detectors & Spectrographs' },
      description: { sk: 'LIGO, Virgo, CCD matice, spektrografy', en: 'LIGO, Virgo, CCDs, spectrographs' },
    },
  ],
  'astrofyzika': [
    {
      id: 'pulzary-a-neutronove-hviezdy',
      categoryId: 'astrofyzika',
      title: { sk: 'Pulzary a neutrónové hviezdy', en: 'Pulsars & Neutron Stars' },
      description: { sk: 'Krabí pulzar, Vela, milisekundové pulzary', en: 'Crab Pulsar, Vela, millisecond pulsars' },
    },
    {
      id: 'gravitacia-a-relativita',
      categoryId: 'astrofyzika',
      title: { sk: 'Gravitácia a relativita', en: 'Gravity & Relativity' },
      description: { sk: 'Gravitačné vlny, zakrivenie časopriestoru', en: 'Gravitational waves, spacetime curvature' },
    },
    {
      id: 'fyzika-hviezd',
      categoryId: 'astrofyzika',
      title: { sk: 'Fyzika hviezd a nukleosyntéza', en: 'Stellar Physics' },
      description: { sk: 'H-R diagram, Chandrasekharova hranica', en: 'H-R diagram, Chandrasekhar limit' },
    },
    {
      id: 'ziarenie-a-plazma',
      categoryId: 'astrofyzika',
      title: { sk: 'Kozmické žiarenie a plazma', en: 'Radiation & Plasma' },
      description: { sk: 'Synchrotrónové žiarenie, magnetohydrodynamika', en: 'Synchrotron radiation, MHD' },
    },
  ],
};

const ZODIAC_CONST_IDS = new Set([
  'ari',
  'tau',
  'gem',
  'cnc',
  'leo',
  'vir',
  'lib',
  'sco',
  'sgr',
  'cap',
  'aqr',
  'psc',
]);

/**
 * Returns a valid subcategory ID for any article, ensuring 100% of articles map to an existing subcategory.
 */
export function resolveArticleSubcategoryId(
  article: Pick<
    EncyclopediaArticle,
    'id' | 'category' | 'subcategoryId' | 'objectType' | 'name' | 'scientificDesignation' | 'keywords' | 'constellationId' | 'decDeg'
  >
): string {
  const cat = article.category;
  const subcats = CATEGORY_SUBCATEGORIES[cat];
  if (!subcats || subcats.length === 0) return '';

  // If already validly set to one of the category's subcategories, keep it
  if (article.subcategoryId && subcats.some((s) => s.id === article.subcategoryId)) {
    return article.subcategoryId;
  }

  const text = `${article.id} ${article.name.sk} ${article.name.en} ${article.objectType.sk} ${article.objectType.en} ${article.scientificDesignation} ${article.keywords}`.toLowerCase();

  switch (cat) {
    case 'slnecna-sustava': {
      if (text.includes('sun') || text.includes('slnko')) return 'slnko';
      if (text.includes('moon') || text.includes('mesiac') || text.includes('phobos') || text.includes('deimos') || text.includes('io') || text.includes('europa') || text.includes('ganymede') || text.includes('callisto') || text.includes('titan') || text.includes('enceladus') || text.includes('triton')) {
        return 'mesiace';
      }
      if (text.includes('prstenec') || text.includes('ring') || text.includes('heliosfér')) {
        return 'prstence-a-struktury';
      }
      return 'planety';
    }
    case 'trpaslicie-planety': {
      if (text.includes('pluto') || text.includes('ceres') || text.includes('eris') || text.includes('haumea') || text.includes('makemake')) {
        return 'potvrdene-trpaslicie';
      }
      return 'kandidati-a-tno';
    }
    case 'hviezdy': {
      if (text.includes('premenn') || text.includes('variable') || text.includes('cefeid') || text.includes('mira') || text.includes('erupt')) {
        return 'premenne-hviezdy';
      }
      if (text.includes('dvoj') || text.includes('binary') || text.includes('viacnásob') || text.includes('multiple') || text.includes('ads')) {
        return 'dvojhviezdy';
      }
      if (text.includes('biely trpaslík') || text.includes('hnedý trpaslík') || text.includes('white dwarf') || text.includes('brown dwarf')) {
        return 'bieli-a-hnedi-trpaslici';
      }
      if (text.includes('obor') || text.includes('nadobor') || text.includes('giant') || text.includes('supergiant')) {
        return 'obri-a-nadobri';
      }
      return 'hlavna-postupnost';
    }
    case 'suhvezdia': {
      if (article.constellationId && ZODIAC_CONST_IDS.has(article.constellationId.toLowerCase())) {
        return 'zodiakalne-suhvezdia';
      }
      if (article.decDeg >= 0) {
        return 'severne-suhvezdia';
      }
      return 'juzne-suhvezdia';
    }
    case 'galaxie': {
      if (text.includes('kvazar') || text.includes('quasar') || text.includes('agn') || text.includes('seyfert') || text.includes('blazar')) {
        return 'aktivne-jadrá-a-kvazary';
      }
      if (text.includes('kopa') || text.includes('skupina') || text.includes('cluster') || text.includes('group') || text.includes('abell')) {
        return 'kopy-a-skupiny';
      }
      if (text.includes('nepravideln') || text.includes('irregular') || text.includes('trpaslič') || text.includes('dwarf')) {
        return 'nepravidelne-a-trpaslicie';
      }
      if (text.includes('eliptick') || text.includes('elliptical') || text.includes('šošovkov') || text.includes('lenticular')) {
        return 'elipticke-a-sosovkove';
      }
      return 'spiralove-galaxie';
    }
    case 'hmloviny': {
      if (text.includes('planetárn') || text.includes('planetary')) return 'planetarne-hmloviny';
      if (text.includes('supernov') || text.includes('snr') || text.includes('zvyšok')) return 'pozostatky-supernov';
      if (text.includes('temn') || text.includes('dark') || text.includes('prach') || text.includes('globul') || text.includes('ldn')) return 'temne-hmloviny';
      if (text.includes('reflexn') || text.includes('reflection') || text.includes('vdb')) return 'reflexne-hmloviny';
      if (text.includes('molekulár') || text.includes('molecular') || text.includes('zrod hviezd') || text.includes('hviezdna pôrodnica')) return 'molekularne-oblaky';
      return 'emisne-hmloviny';
    }
    case 'hviezdokopy': {
      if (text.includes('guľov') || text.includes('globular')) return 'gulove-hviezdokopy';
      if (text.includes('asociáci') || text.includes('association') || text.includes('ob1')) return 'hviezdne-asociacie';
      return 'otvorene-hviezdokopy';
    }
    case 'cierne-diery': {
      if (text.includes('supermasív') || text.includes('supermassive') || text.includes('sgr a*') || text.includes('m87*') || text.includes('ton 618')) {
        return 'supermasivne-cierne-diery';
      }
      if (text.includes('stredne') || text.includes('intermediate')) return 'stredne-hmotne';
      return 'hviezdne-cierne-diery';
    }
    case 'kozmologia': {
      if (text.includes('temná hmota') || text.includes('temná energia') || text.includes('dark matter') || text.includes('dark energy')) {
        return 'temna-hmota-energia';
      }
      if (text.includes('veľký tresk') || text.includes('big bang') || text.includes('inflác') || text.includes('vývoj vesmíru')) {
        return 'vyvoj-vesmiru';
      }
      return 'kozmicke-struktury';
    }
    case 'astronomicke-javy': {
      if (text.includes('zatmen') || text.includes('eclipse') || text.includes('zákryt') || text.includes('tranzit')) {
        return 'zatmenia-a-zakryty';
      }
      if (text.includes('meteor') || text.includes('perzeid') || text.includes('geminid') || text.includes('kvadrantid')) {
        return 'meteoricke-roje';
      }
      if (text.includes('šošovk') || text.includes('lensing') || text.includes('frb') || text.includes('rádiový záblesk')) {
        return 'gravitacne-sosovky';
      }
      return 'supernovy-a-zablesky';
    }
    case 'kozmicke-telesa': {
      if (text.includes('exoplanét') || text.includes('exoplanet') || text.includes('kepler-') || text.includes('toi-') || text.includes('wasp-') || text.includes('hd 209') || text.includes('gj ')) {
        return 'exoplanety';
      }
      if (text.includes('sústav') || text.includes('system') || text.includes('trappist')) {
        return 'planetarne-sustavy';
      }
      if (text.includes('komét') || text.includes('comet')) {
        return 'komety';
      }
      if (text.includes('medzihviezd') || text.includes('interstellar') || text.includes('oumuamua') || text.includes('borisov')) {
        return 'medzihviezdne-objekty';
      }
      if (text.includes('kuiper') || text.includes('tno') || text.includes('transneptún')) {
        return 'transneptunske-telesa';
      }
      return 'asteroidy';
    }
    case 'kozmonautika': {
      if (text.includes('raket') || text.includes('rocket') || text.includes('nosic') || text.includes('starship') || text.includes('falcon') || text.includes('saturn v')) {
        return 'rakety-a-nosice';
      }
      if (text.includes('stanic') || text.includes('station') || text.includes('iss') || text.includes('mir') || text.includes('družic') || text.includes('satellite')) {
        return 'orbitálne-stanice-a-druzice';
      }
      if (text.includes('misia') || text.includes('mission') || text.includes('apollo') || text.includes('artemis')) {
        return 'vesmirne-misie';
      }
      return 'vesmirne-sondy';
    }
    case 'astronomicke-pristroje': {
      if (text.includes('rádio') || text.includes('radio') || text.includes('alma') || text.includes('arecibo') || text.includes('fast')) {
        return 'radioteleskopy';
      }
      if (text.includes('vesmírn') || text.includes('space') || text.includes('jwst') || text.includes('hst') || text.includes('hubble') || text.includes('chandra')) {
        return 'vesmirne-observatoria';
      }
      if (text.includes('detektor') || text.includes('detector') || text.includes('spektrograf') || text.includes('spectrograph') || text.includes('ligo')) {
        return 'detektory-a-spektrografy';
      }
      return 'opticke-teleskopy';
    }
    case 'astrofyzika': {
      if (text.includes('pulzar') || text.includes('pulsar') || text.includes('neutrón') || text.includes('neutron') || text.includes('magnetar')) {
        return 'pulzary-a-neutronove-hviezdy';
      }
      if (text.includes('gravitác') || text.includes('gravity') || text.includes('relativit') || text.includes('vlny')) {
        return 'gravitacia-a-relativita';
      }
      if (text.includes('žiarenie') || text.includes('radiation') || text.includes('plazm') || text.includes('vietor')) {
        return 'ziarenie-a-plazma';
      }
      return 'fyzika-hviezd';
    }
    default:
      return subcats[0].id;
  }
}

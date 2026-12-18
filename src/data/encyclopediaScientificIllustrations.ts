import { BilingualText, ImageAttribution } from '../types/encyclopedia';

export interface ScientificIllustrationEntry {
  image: string;
  caption?: BilingualText;
  attribution: ImageAttribution;
}

/**
 * Verified scientific illustrations ("Vedecká ilustrácia") and artistic
 * impressions ("Umelecká predstava") for theoretical, cosmological,
 * relativistic, and spatially unresolvable encyclopedia entries that lack
 * a direct optical photograph of the object or phenomenon itself.
 */
export const SCIENTIFIC_ILLUSTRATIONS_MEDIA: Record<string, ScientificIllustrationEntry> = {
  // ---------------------------------------------------------------------------
  // 1. KOZMOLÓGIA (9 doteraz neilustrovaných teoretických a veľkorozmerových tém)
  // ---------------------------------------------------------------------------
  'big-bang': {
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6f/CMB_Timeline300_no_WMAP.jpg/960px-CMB_Timeline300_no_WMAP.jpg',
    caption: {
      sk: 'Vedecká ilustrácia vývoja vesmíru počas 13,77 miliardy rokov – od kvantových fluktuácií a inflácie cez CMB po dnešné galaxie (NASA/WMAP).',
      en: 'Scientific visualization of cosmic evolution over 13.77 billion years from quantum fluctuations and inflation through the CMB to modern galaxies (NASA/WMAP).',
    },
    attribution: {
      status: 'scientific_visualization',
      sourceName: 'Wikimedia Commons (NASA / WMAP)',
      sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:CMB_Timeline300_no_WMAP.jpg',
      author: 'NASA / WMAP Science Team',
      license: 'Public domain',
      originalDescription:
        'Timeline of the universe: a representation of the evolution of the universe over 13.77 billion years from quantum fluctuations and inflation to dark energy acceleration.',
      epistemicDistinction: {
        confirmed: {
          sk: 'Rozpínanie priestoru (Hubblov zákon), 2,725 K reliktové mikrovlnné pozadie (CMB) a prvotné zastúpenie vodíka a hélia.',
          en: 'Space expansion (Hubble–Lemaître law), 2.725 K Cosmic Microwave Background, and primordial H/He abundances.',
        },
        hypothesis: {
          sk: 'Fyzika prvých zlomkov sekundy pred infláciou, kvantová gravitácia a podstata prvotného vákua.',
          en: 'Physics of the earliest instants prior to inflation, quantum gravity, and vacuum origin.',
        },
        visualizationNote: {
          sk: 'Časová os je schematická vedecká ilustrácia NASA/WMAP (nejde o priamu fotografiu celého vesmíru zvonku).',
          en: 'This timeline is a schematic NASA/WMAP scientific visualization, not an external photograph of the universe.',
        },
      },
    },
  },
  'cosmo-dark-matter': {
    image: 'https://images-assets.nasa.gov/image/PIA26702/PIA26702~large.jpg',
    caption: {
      sk: 'Vedecká ilustrácia rozloženia neviditeľnej temnej hmoty (modrá mapa z gravitačného šošovkovania) prekrytá na snímke poľa galaxií z JWST.',
      en: 'Scientific visualization of invisible dark matter mass density (blue weak-lensing map) overlaid on a JWST galaxy field.',
    },
    attribution: {
      status: 'scientific_visualization',
      sourceName: 'NASA Image and Video Library',
      sourcePageUrl: 'https://images.nasa.gov/details/PIA26702',
      author: 'NASA / STScI / J. DePasquale / A. Pagan',
      license: 'Public Domain / NASA Media Usage Guidelines',
      originalDescription:
        'Webb Data Reveals Dark Matter: JWST galaxy field overlaid with an inferred dark matter density map (blue) derived from weak gravitational lensing.',
      epistemicDistinction: {
        confirmed: {
          sk: 'Gravitačné anomálie v rotačných krivkách galaxií, dynamike kôp galaxií a silnom/slabom gravitačnom šošovkovaní (~27 % hustoty vesmíru).',
          en: 'Gravitational anomalies in galaxy rotation curves, cluster dynamics, and gravitational lensing (~27% of cosmic energy budget).',
        },
        hypothesis: {
          sk: 'Mikroskopická povaha častíc (WIMP, axióny, sterilné neutrína alebo iné nebaryónové kandidáty zatiaľ neboli v laboratóriu zachytené).',
          en: 'Particle identity (WIMPs, axions, sterile neutrinos, or alternatives remain undetected directly in laboratories).',
        },
        visualizationNote: {
          sk: 'Modré zafarbenie je matematická vedecká rekonštrukcia gravitačného poľa, pretože temná hmota nevyžaruje ani nepohlcuje svetlo.',
          en: 'The blue overlay is an analytical lensing reconstruction; dark matter itself emits and absorbs no light.',
        },
      },
    },
  },
  'cosmo-dark-energy': {
    image: 'https://images-assets.nasa.gov/image/PIA14094/PIA14094~medium.jpg',
    caption: {
      sk: 'Umelecká predstava súboja gravitácie (modrá mriežka) a temnej energie urýchľujúcej rozpínanie vesmíru (fialová) od NASA/JPL-Caltech.',
      en: 'Artist’s concept contrasting cosmic gravity (blue grid) against dark energy accelerating expansion (purple) by NASA/JPL-Caltech.',
    },
    attribution: {
      status: 'artistic_representation',
      sourceName: 'NASA Image and Video Library',
      sourcePageUrl: 'https://images.nasa.gov/details/PIA14094',
      author: 'NASA / JPL-Caltech',
      license: 'Public Domain / NASA Media Usage Guidelines',
      originalDescription:
        'Dark Energy and Gravity: Yin and Yang of the Universe Artist Concept illustrating the balance between gravitational pull and dark energy expansion.',
      epistemicDistinction: {
        confirmed: {
          sk: 'Zrýchlené rozpínanie vesmíru za posledných ~5 miliárd rokov potvrdené supernovami typu Ia, BAO a CMB (~68 % energetického rozpočtu).',
          en: 'Accelerated cosmic expansion over the last ~5 billion years confirmed via Type Ia supernovae, BAO, and CMB (~68% energy density).',
        },
        hypothesis: {
          sk: 'Či ide o konštantnú kozmologickú konštantu Λ, dynamické skalárne pole (kvintesenciu) alebo modifikáciu Einsteinovej gravitácie.',
          en: 'Whether dark energy is a static cosmological constant Λ, evolving quintessence field, or modified gravity.',
        },
        visualizationNote: {
          sk: 'Umelecká predstava NASA/JPL-Caltech vizuálne symbolizuje pôsobenie odpudivej energie na priestorovú mriežku.',
          en: 'Official NASA/JPL-Caltech artistic concept symbolically depicting dark energy against cosmic gravitational wells.',
        },
      },
    },
  },
  'cosmo-reionization': {
    image: 'https://images-assets.nasa.gov/image/0203045/0203045~medium.jpg',
    caption: {
      sk: 'Umelecká predstava kozmického úsvitu a prvých krátkožijúcich hviezd Populácie III rozptyľujúcich pravekú vodíkovú hmlu (NASA/MSFC).',
      en: 'Artist’s impression of Cosmic Dawn and early short-lived Population III stars ionizing primordial hydrogen fog (NASA/MSFC).',
    },
    attribution: {
      status: 'artistic_representation',
      sourceName: 'NASA Image and Video Library',
      sourcePageUrl: 'https://images.nasa.gov/details/0203045',
      author: 'NASA / Marshall Space Flight Center (MSFC)',
      license: 'Public Domain / NASA Media Usage Guidelines',
      originalDescription:
        'Artist impression of the very early universe less than one billion years old undergoing intense star formation and reionization of primordial hydrogen.',
      epistemicDistinction: {
        confirmed: {
          sk: 'Spektroskopické dôkazy (Gunn-Petersonov pokles a pozorovania JWST pri z > 10), že neutrálny vodík bol medzi z ~ 15 a z ~ 6 opätovne ionizovaný.',
          en: 'Spectroscopic Gunn–Peterson troughs and JWST high-z galaxies confirming reionization completed by z ~ 6.',
        },
        hypothesis: {
          sk: 'Presný podiel bezkovových hviezd Populácie III vs. prvých aktívnych čiernych dier na ionizujúcich fotónoch.',
          en: 'Exact relative contribution of metal-free Population III stars versus early accreting black holes.',
        },
        visualizationNote: {
          sk: 'Umelecká predstava NASA/MSFC — samotné jednotlivé hviezdy Populácie III zatiaľ neboli opticky rozlíšené.',
          en: 'NASA/MSFC artist’s impression — individual Population III stars have not yet been directly resolved.',
        },
      },
    },
  },
  'cosmo-hubble-tension': {
    image: '/images/illustrations/hubble_tension.svg',
    caption: {
      sk: 'Vedecká ilustrácia Hubblovho napätia (>5σ): porovnanie predpovede z CMB (67,4 km/s/Mpc) s lokálnym rebríčkom vzdialeností (73,0 km/s/Mpc).',
      en: 'Scientific diagram illustrating the >5σ Hubble tension between early CMB inference (67.4 km/s/Mpc) and local Cepheid/SN Ia measurements (73.0 km/s/Mpc).',
    },
    attribution: {
      status: 'scientific_visualization',
      sourceName: 'Observatórium Orion – Arnutovce (dáta Planck 2018 & SH0ES)',
      sourcePageUrl: 'https://github.com/dgio45355/observatorium-orion',
      author: 'Observatórium Orion – Arnutovce (podľa ESA Planck & Riess et al.)',
      license: 'CC BY 4.0',
      originalDescription:
        'Custom statistical distribution diagram comparing early-universe ΛCDM Hubble constant inference from ESA Planck CMB data against late-universe Cepheid and Type Ia supernova measurements.',
      epistemicDistinction: {
        confirmed: {
          sk: 'Obe nezávislé metódy merania dosahujú vysokú vnútornú presnosť (~67,4 vs. ~73,0 km/s/Mpc) a rozchádzajú sa nad úrovňou 5σ.',
          en: 'Both independent pipelines yield high internal precision (~67.4 vs ~73.0 km/s/Mpc) with >5σ discrepancy.',
        },
        hypothesis: {
          sk: 'Raná tmavá energia (EDE), interagujúce neutrína, variácie fundamentálnych konštánt alebo zatiaľ neobjavená kalibračná systematika.',
          en: 'Early dark energy, self-interacting neutrinos, or subtle unmodeled calibration systematics.',
        },
        visualizationNote: {
          sk: 'Kvantitatívny vedecký graf pravdepodobnostných rozdelení zostavený podľa publikovaných meraní Planck a SH0ES.',
          en: 'Quantitative scientific probability-distribution plot synthesized from published Planck and SH0ES values.',
        },
      },
    },
  },
  'cosmo-nucleosynthesis': {
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2f/Epjconf_ena2018_01002_fig1.svg/960px-Epjconf_ena2018_01002_fig1.svg.png',
    caption: {
      sk: 'Vedecká ilustrácia priebehu veľkotreskovej nukleosyntézy: vývoj zastúpenia H, D, ³He, ⁴He a ⁷Li v prvých minútach po Veľkom tresku.',
      en: 'Scientific plot of Big Bang nucleosynthesis showing evolving primordial abundances of H, D, ³He, ⁴He, and ⁷Li in the first minutes.',
    },
    attribution: {
      status: 'scientific_visualization',
      sourceName: 'Wikimedia Commons (EPJ Web of Conferences)',
      sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:Epjconf_ena2018_01002_fig1.svg',
      author: 'C. A. Bertulani, Shubhchintak & A. M. Mukhamedzhanov',
      license: 'CC BY-SA 4.0',
      originalDescription:
        'Calculated Big Bang Nucleosynthesis abundances of H, D, 3H, 3He, 4He, 6Li, 7Li and 7Be as a function of time in early cosmic expansion.',
      epistemicDistinction: {
        confirmed: {
          sk: 'Pozorovaný pomer ~75 % vodíka a ~25 % hélia-4 a deutéria v pravekých oblakoch plynu presne zodpovedá jadrovej fyzike raného vesmíru.',
          en: 'Observed ~75% H, ~25% 4He, and deuterium ratios in pristine gas clouds match BBN predictions with high fidelity.',
        },
        hypothesis: {
          sk: 'Kozmologický problém lítia-7 (namerané zastúpenie v starých hviezdach je približne 3× nižšie než štandardná predpoveď BBN).',
          en: 'The primordial Lithium-7 problem (observed stellar 7Li is ~3x lower than standard BBN predictions).',
        },
        visualizationNote: {
          sk: 'Vedecký jadrovofyzikálny graf časového vývoja prvkov (BBN nie je možné spätne priamo odfotografovať).',
          en: 'Peer-reviewed nuclear abundance curve; primordial nucleosynthesis occurred prior to recombination.',
        },
      },
    },
  },
  'cosmo-inflation': {
    image: '/images/illustrations/cosmic_inflation.svg',
    caption: {
      sk: 'Vedecká ilustrácia kozmickej inflácie: exponenciálny skok mierkového faktora a(t) v čase 10⁻³⁶ až 10⁻³² s a natiahnutie kvantových fluktuácií.',
      en: 'Scientific diagram of cosmic inflation illustrating exponential expansion of scale factor a(t) between 10⁻³⁶ and 10⁻³² s and quantum seed stretching.',
    },
    attribution: {
      status: 'scientific_visualization',
      sourceName: 'Observatórium Orion – Arnutovce (model A. Gutha / Planck)',
      sourcePageUrl: 'https://github.com/dgio45355/observatorium-orion',
      author: 'Observatórium Orion – Arnutovce (podľa inflačného modelu a dát NASA WMAP/Planck)',
      license: 'CC BY 4.0',
      originalDescription:
        'Logarithmic spacetime expansion diagram contrasting exponential cosmic inflation (10^-36 to 10^-32 s) with standard radiation-era expansion and quantum seed stretching.',
      epistemicDistinction: {
        confirmed: {
          sk: 'Takmer presná priestorová plochosť vesmíru, tepelná homogenita CMB a takmer škálovo invariantné spektrum fluktuácií (n_s ≈ 0,965).',
          en: 'Spatial flatness, CMB thermal isotropy across disconnected horizons, and slightly tilted scalar power spectrum (n_s ≈ 0.965).',
        },
        hypothesis: {
          sk: 'Samotné inflatónové pole, tvar jeho potenciálu aj očakávané prvotné gravitačné vlny (B-módy polarizácie CMB) zatiaľ neboli priamo zachytené.',
          en: 'The inflaton particle/field and primordial B-mode gravitational wave polarization remain unconfirmed.',
        },
        visualizationNote: {
          sk: 'Logaritmická vedecká schéma zobrazujúca teoretický mechanizmus inflácie, keďže obdobie pred rekombináciou je pre fotóny nepriehľadné.',
          en: 'Logarithmic theoretical diagram illustrating inflation, as epochs before recombination are opaque to light.',
        },
      },
    },
  },
  'cosmo-laniakea': {
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/80/LaniakeaBoundaries.jpg/960px-LaniakeaBoundaries.jpg',
    caption: {
      sk: 'Vedecká vizualizácia prúdenia galaxií v našej domovskej nadkope Laniakea s priemerom ~520 mil. ly (Tully et al. / SDvision / CEA Saclay).',
      en: 'Scientific 3D streamline visualization of galaxy flows inside our 520-million-ly Laniakea Supercluster (Tully et al. / CEA Saclay).',
    },
    attribution: {
      status: 'scientific_visualization',
      sourceName: 'Wikimedia Commons (University of Hawaii / CEA Saclay)',
      sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:LaniakeaBoundaries.jpg',
      author: 'R. Brent Tully (U. Hawaii) et al., SDvision, DP, CEA/Saclay',
      license: 'CC BY 4.0',
      originalDescription:
        '3D velocity-field reconstruction of the Laniakea Supercluster showing galactic peculiar flow streamlines converging inside our local gravitational watershed.',
      epistemicDistinction: {
        confirmed: {
          sk: 'Peculiárne rýchlosti tisícov okolitých galaxií z katalógu Cosmicflows jednoznačne vymedzujú spoločné gravitačné povodie Laniakey.',
          en: 'Peculiar velocity catalogs (Cosmicflows) empirically trace coherent inward galaxy flows bounding Laniakea.',
        },
        hypothesis: {
          sk: 'Presná celková hmotnosť neviditeľných haló temnej hmoty na okrajoch nadkopy a jej budúce prepojenie s nadkopou Shapley.',
          en: 'Exact outer dark-matter halo mass budget and boundary interactions with neighboring superclusters.',
        },
        visualizationNote: {
          sk: '3D vedecká rekonštrukcia vektorov rýchlostí z katalógových meraní vzdialeností — takto rozsiahlu štruktúru nemožno odfotografovať v jednom zábere.',
          en: '3D velocity-field data visualization reconstructed from galaxy catalogs; impossible to photograph externally.',
        },
      },
    },
  },
  'cosmo-great-attractor': {
    image: '/images/illustrations/great_attractor_flow.svg',
    caption: {
      sk: 'Vedecká ilustrácia gravitačného prúdenia smerom k Veľkému atraktoru (kopa Pravítko / Abell 3627 za prachovým diskom Mliečnej dráhy) a nadkope Shapley.',
      en: 'Scientific schematic of galactic peculiar flows toward the Great Attractor (Norma Cluster behind the Zone of Avoidance) and Shapley Supercluster.',
    },
    attribution: {
      status: 'scientific_visualization',
      sourceName: 'Observatórium Orion – Arnutovce (podľa Tully et al. & Cosmicflows)',
      sourcePageUrl: 'https://github.com/dgio45355/observatorium-orion',
      author: 'Observatórium Orion – Arnutovce (na základe máp Cosmicflows / ESO Norma)',
      license: 'CC BY 4.0',
      originalDescription:
        'Explanatory cosmic flow diagram illustrating the Milky Way (~600 km/s motion), Virgo Cluster, Galactic Zone of Avoidance, Norma Cluster (Great Attractor core), and Shapley Supercluster.',
      epistemicDistinction: {
        confirmed: {
          sk: 'Miestna skupina galaxií sa pohybuje rýchlosťou ~600 km/s voči CMB smerom k súhvezdiam Centaurus/Norma a kope Abell 3627 (~220 mil. ly).',
          en: 'The Local Group moves at ~600 km/s relative to the CMB toward Centaurus/Norma and Abell 3627 (~220 Mly).',
        },
        hypothesis: {
          sk: 'Skrytá časť hmoty v Pásme vyhýbania za hustým prachom Mliečnej dráhy a pomer gravitačného vplyvu kopy Pravítko vs. vzdialenejšej nadkopy Shapley.',
          en: 'Exact hidden mass obscured inside the Galactic Zone of Avoidance and relative pull of Norma vs Shapley.',
        },
        visualizationNote: {
          sk: 'Názorná vedecká schéma gravitačných prúdov — samotná oblasť leží čiastočne skrytá za prachovým diskom našej Galaxie.',
          en: 'Explanatory gravitational streamline diagram; the region is partially obscured optically behind Milky Way dust.',
        },
      },
    },
  },

  // ---------------------------------------------------------------------------
  // 2. ASTROFYZIKA (8 doteraz chýbajúcich fyzikálnych zákonov a procesov)
  // ---------------------------------------------------------------------------
  'gravity-relativity': {
    image: 'https://upload.wikimedia.org/wikipedia/commons/7/7b/Gpb_effects.jpg',
    caption: {
      sk: 'Vedecká ilustrácia zakrivenia a strhávania priestoročasu okolo rotujúcej Zeme overená experimentom NASA Gravity Probe B.',
      en: 'Scientific visualization of geodetic spacetime curvature and relativistic frame-dragging tested by NASA Gravity Probe B.',
    },
    attribution: {
      status: 'scientific_visualization',
      sourceName: 'Wikimedia Commons (NASA / York University / Stanford)',
      sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:Gpb_effects.jpg',
      author: 'Dr. Norbert Bartel (York University) / NASA Gravity Probe B',
      license: 'Public domain',
      originalDescription:
        'Visualization depicting Gravity Probe B measurement of the geodetic effect and frame-dragging of spacetime predicted by Einstein’s General Relativity.',
      epistemicDistinction: {
        confirmed: {
          sk: 'Geodetické zakrivenie, strhávanie priestoročasu (Gravity Probe B), dilatácia času v GPS, gravitačné šošovky aj gravitačné vlny LIGO.',
          en: 'Geodetic curvature, frame-dragging (Gravity Probe B), GPS relativistic time dilation, lensing, and gravitational waves.',
        },
        hypothesis: {
          sk: 'Spojenie všeobecnej relativity s kvantovou mechanikou do jednotnej kvantovej gravitácie pri singularitách čiernych dier a Planckovej škále.',
          en: 'Unifying General Relativity with quantum mechanics into quantum gravity inside black hole singularities.',
        },
        visualizationNote: {
          sk: 'Vedecká ilustrácia zobrazujúca 4D geometriu priestoročasu ako zakrivenú mriežku — samotný priestoročas nemožno priamo odfotografovať.',
          en: 'Scientific visualization projecting 4D spacetime curvature onto a deformed lattice; spacetime geometry itself is invisible.',
        },
      },
    },
  },
  'phys-nuclear-fusion': {
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/56/Proton-proton_reaction_chain.svg/960px-Proton-proton_reaction_chain.svg.png',
    caption: {
      sk: 'Vedecká ilustrácia protón-protónového cyklu termojadrovej fúzie, ktorý premieňa vodík na hélium v jadrách hviezd typu Slnka.',
      en: 'Scientific nuclear reaction diagram of the proton–proton fusion chain converting hydrogen into helium in solar-type stellar cores.',
    },
    attribution: {
      status: 'scientific_visualization',
      sourceName: 'Wikimedia Commons',
      sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:Proton-proton_reaction_chain.svg',
      author: 'Doctor C',
      license: 'CC BY-SA 4.0',
      originalDescription:
        'Schematic diagram of the proton-proton nuclear fusion chain reaction powering stars like the Sun.',
      epistemicDistinction: {
        confirmed: {
          sk: 'Reakcie p-p reťazca a CNO cyklu sú priamo potvrdené pozemskými detektormi slnečných neutrín (Super-Kamiokande, SNO, Borexino).',
          en: 'The p–p chain and CNO cycle are directly confirmed by terrestrial solar neutrino observatories (SNO, Borexino).',
        },
        hypothesis: {
          sk: 'Presné rýchlosti niektorých vzácnych jadrových vetiev pri nízkych energiách v jadrách veľmi hmotných a bezkovových hviezd.',
          en: 'Exact low-energy cross-sections of rare fusion branches inside massive metal-free stars.',
        },
        visualizationNote: {
          sk: 'Schéma subatomárnych jadrových reakcií — prebiehajú hlboko v nepriehľadnom jadre Slnka pri 15 mil. K.',
          en: 'Subatomic reaction schematic depicting processes deep inside opaque 15-million-K stellar cores.',
        },
      },
    },
  },
  'phys-chandrasekhar': {
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d8/Chandrasekhar2.png/960px-Chandrasekhar2.png',
    caption: {
      sk: 'Vedecká ilustrácia Chandrasekharovej hranice (~1,44 M☉): graf vzťahu polomeru a hmotnosti bieleho trpaslíka až ku kolapsu elektrónovej degenerácie.',
      en: 'Scientific mass–radius diagram illustrating the ~1.44 M☉ Chandrasekhar limit where relativistic electron degeneracy collapses.',
    },
    attribution: {
      status: 'scientific_visualization',
      sourceName: 'Wikimedia Commons',
      sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:Chandrasekhar2.png',
      author: 'Spacepotato',
      license: 'Public domain',
      originalDescription:
        'Graph plotting radius (in solar radii) against mass (in solar masses) for a model white dwarf up to the Chandrasekhar limit.',
      epistemicDistinction: {
        confirmed: {
          sk: 'Biele trpaslíky do ~1,4 M☉ udržuje tlak degenerovaných elektrónov; pri prekročení prahu nasleduje termojadrová explózia supernovy Ia alebo kolaps.',
          en: 'White dwarfs up to ~1.4 M☉ are supported by electron degeneracy pressure; exceeding the limit triggers collapse or Type Ia detonation.',
        },
        hypothesis: {
          sk: 'Úloha rýchlej rotácie, silných magnetických polí a zlúčení dvoch bielych trpaslíkov (super-Chandrasekharovské supernovy Ia).',
          en: 'Role of rapid differential rotation, strong magnetic fields, and double-degenerate mergers in super-Chandrasekhar Ia explosions.',
        },
        visualizationNote: {
          sk: 'Kvantitatívny teoretický graf kvantovo-relativistickej stavovej rovnice degenerovanej hmoty.',
          en: 'Quantitative theoretical graph of the quantum-relativistic equation of state for degenerate matter.',
        },
      },
    },
  },
  'phys-hawking-radiation': {
    image: '/images/illustrations/hawking_radiation.svg',
    caption: {
      sk: 'Vedecká ilustrácia Hawkingovho žiarenia: vznik párových kvantových módov pri horizonte udalostí a postupné vyparovanie čiernej diery.',
      en: 'Scientific diagram of Hawking radiation depicting vacuum pair modes across the event horizon and thermal black hole evaporation.',
    },
    attribution: {
      status: 'scientific_visualization',
      sourceName: 'Observatórium Orion – Arnutovce (podľa S. Hawkinga, 1974)',
      sourcePageUrl: 'https://github.com/dgio45355/observatorium-orion',
      author: 'Observatórium Orion – Arnutovce (kvantová teória poľa na zakrivenom pozadí)',
      license: 'CC BY 4.0',
      originalDescription:
        'Explanatory physics diagram illustrating Hawking radiation: positive-energy outgoing thermal quanta and negative-energy infalling modes across the Schwarzschild horizon.',
      epistemicDistinction: {
        confirmed: {
          sk: 'Matematická konzistentnosť výpočtu v semiklasickej kvantovej teórii poľa a laboratórne akustické analógy horizontov.',
          en: 'Mathematical robustness in semiclassical quantum field theory and laboratory analog acoustic horizons.',
        },
        hypothesis: {
          sk: 'Priame astronomické pozorovanie Hawkingovho žiarenia chýba (teplota hviezdnych čiernych dier je ~10⁻⁷ K, oveľa menej než 2,7 K CMB); otvorený je aj informačný paradox.',
          en: 'No astrophysical detection yet (stellar black hole Hawking temp ~10⁻⁷ K << 2.7 K CMB); the information paradox remains under active study.',
        },
        visualizationNote: {
          sk: 'Teoretická vedecká ilustrácia kvantového procesu na horizonte — pár častíc je didaktickým znázornením poľa vákua.',
          en: 'Theoretical scientific illustration of quantum horizon effects; particle-pair depiction is a didactic field representation.',
        },
      },
    },
  },
  'phys-goldilocks-zone': {
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/af/HZ-by-size.jpeg/960px-HZ-by-size.jpeg',
    caption: {
      sk: 'Vedecká ilustrácia obývateľnej zóny („Zlatovláskina zóna“) v závislosti od svietivosti a teploty materskej hviezdy (NASA).',
      en: 'Scientific diagram illustrating the circumstellar habitable zone distance across stellar types and luminosities (NASA).',
    },
    attribution: {
      status: 'scientific_visualization',
      sourceName: 'Wikimedia Commons (NASA)',
      sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:HZ-by-size.jpeg',
      author: 'NASA',
      license: 'Public domain',
      originalDescription:
        'Diagram showing how the distance and width of the circumstellar habitable zone shift depending on host star size and luminosity.',
      epistemicDistinction: {
        confirmed: {
          sk: 'Pásmo rovnovážneho toku žiarenia umožňujúceho kvapalnú vodu na povrchu planéty s atmosférou (napr. Zem v našej sústave).',
          en: 'Radiative flux band allowing stable liquid surface water on rocky planets with suitable atmospheres.',
        },
        hypothesis: {
          sk: 'Skutočná obývateľnosť závisí aj od magnetického poľa, udržania atmosféry pri erupciách M-trpaslíkov a slapového viazania rotácie.',
          en: 'True habitability also depends on planetary magnetospheres, atmospheric retention under M-dwarf flares, and tidal locking.',
        },
        visualizationNote: {
          sk: 'Modelový astronomický diagram porovnávajúci polohy obývateľných pásiem okolo chladnejších a teplejších hviezd.',
          en: 'Comparative radiative-flux model diagram showing habitable orbital bands for different stellar classes.',
        },
      },
    },
  },
  'phys-roche-limit': {
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/31/Roche_Limit_Diagram.svg/960px-Roche_Limit_Diagram.svg.png',
    caption: {
      sk: 'Vedecká ilustrácia Rocheovej hranice: slapové roztrhnutie mesiaca pod kritickou vzdialenosťou na prstenec úlomkov.',
      en: 'Scientific mechanics diagram of the Roche limit showing tidal disruption of an orbiting satellite into a planetary ring.',
    },
    attribution: {
      status: 'scientific_visualization',
      sourceName: 'Wikimedia Commons',
      sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:Roche_Limit_Diagram.svg',
      author: 'Lwphillips',
      license: 'CC BY-SA 4.0',
      originalDescription:
        'Diagram illustrating how a moon orbiting inside the Roche limit breaks apart under tidal forces from its host planet to form rings.',
      epistemicDistinction: {
        confirmed: {
          sk: 'Gravitačný gradient trhá telesá držané vlastnou gravitáciou pod ~2,44 R planéty — potvrdené prstencami Saturnu a rozpadom kométy Shoemaker–Levy 9.',
          en: 'Tidal gravity gradient disrupts gravity-bound bodies inside ~2.44 planetary radii—confirmed by Saturn’s rings and Comet Shoemaker–Levy 9.',
        },
        hypothesis: {
          sk: 'Presný vek a pôvod Saturnových ľadových prstencov (dávne roztrhnutie ľadového mesiaca pred 100–400 miliónmi rokov vs. prvotný pôvod).',
          en: 'Exact age and progenitor mass of Saturn’s bright icy rings (recent moon disruption vs primordial remnant).',
        },
        visualizationNote: {
          sk: 'Fyzikálno-mechanická schéma slapového gradientu pôsobiaceho na teleso pozdĺž obežnej dráhy.',
          en: 'Orbital mechanics diagram illustrating differential tidal forces along an inward-spiraling orbit.',
        },
      },
    },
  },
  'phys-kepler-laws': {
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/98/Kepler_laws_diagram.svg/960px-Kepler_laws_diagram.svg.png',
    caption: {
      sk: 'Vedecká ilustrácia Keplerových zákonov: eliptické dráhy s ohniskami, veľké polosi a zákon rovnakých plôch opísaných sprievodičom.',
      en: 'Scientific geometric diagram illustrating Kepler’s laws: elliptical foci, semi-major axes, and equal swept orbital areas.',
    },
    attribution: {
      status: 'scientific_visualization',
      sourceName: 'Wikimedia Commons',
      sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:Kepler_laws_diagram.svg',
      author: 'Hankwang',
      license: 'CC BY 2.5',
      originalDescription:
        'Geometric diagram illustrating Kepler’s first and second laws of planetary motion with two elliptical orbits, focal points, and equal swept areas.',
      epistemicDistinction: {
        confirmed: {
          sk: 'Všetky tri Keplerove zákony presne vyplývajú z Newtonovej mechaniky a zachovania momentu hybnosti pre dvojteliesové dráhy planét a exoplanét.',
          en: 'All three Keplerian laws follow rigorously from Newtonian gravitation and angular momentum conservation across planets and exoplanets.',
        },
        hypothesis: {
          sk: 'V extrémne silných gravitačných poliach (Merkúr, pulzary, S-hviezdy pri Sgr A*) je potrebné pridať relativistickú korekciu precesie perihélia.',
          en: 'In strong gravitational fields (Mercury, pulsars, Sgr A* stars), General Relativity adds apsidal precession corrections.',
        },
        visualizationNote: {
          sk: 'Geometrický diagram zákonov nebeskej mechaniky.',
          en: 'Geometric orbital mechanics diagram.',
        },
      },
    },
  },
  'phys-cosmic-rays': {
    image: '/images/illustrations/cosmic_ray_shower.svg',
    caption: {
      sk: 'Vedecká ilustrácia kozmického žiarenia: interakcia relativistického protónu/jadra s hornou atmosférou a vznik časticovej spršky.',
      en: 'Scientific particle-physics diagram of an ultra-relativistic cosmic ray initiating an atmospheric extensive air shower.',
    },
    attribution: {
      status: 'scientific_visualization',
      sourceName: 'Observatórium Orion – Arnutovce (model kaskády častíc)',
      sourcePageUrl: 'https://github.com/dgio45355/observatorium-orion',
      author: 'Observatórium Orion – Arnutovce (fyzika astročastíc)',
      license: 'CC BY 4.0',
      originalDescription:
        'Diagram illustrating a high-energy primary cosmic-ray nucleus colliding with Earth’s upper atmosphere and generating hadronic, electromagnetic, and muonic air showers.',
      epistemicDistinction: {
        confirmed: {
          sk: 'Dopad relativistických protónov a jadier s energiami až 10²⁰ eV aj sekundárnych miónov na povrch Zeme (Pierre Auger, Fermi, AMS-02).',
          en: 'Relativistic cosmic protons/nuclei up to 10²⁰ eV and secondary atmospheric muon cascades directly detected by Pierre Auger and AMS-02.',
        },
        hypothesis: {
          sk: 'Presné extragalaktické zdroje najenergetickejších častíc nad 10¹⁹ eV (aktívne galaktické jadrá vs. magnetary či gama záblesky).',
          en: 'Exact extragalactic acceleration sites of ultra-high-energy cosmic rays above 10¹⁹ eV.',
        },
        visualizationNote: {
          sk: 'Didaktická časticová schéma atmosférickej spŕšky (jednotlivé subatomárne dráhy nemožno vidieť voľným okom).',
          en: 'Didactic subatomic cascade diagram; individual cosmic-ray particle tracks require specialized detectors.',
        },
      },
    },
  },

  // ---------------------------------------------------------------------------
  // 3. ČIERNE DIERY (13 doteraz neilustrovaných systémov a javov)
  // ---------------------------------------------------------------------------
  'bh-ton-618': {
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9f/Phoenix_A_compared_to_Ton_618_and_the_Orbit_of_Neptune.svg/960px-Phoenix_A_compared_to_Ton_618_and_the_Orbit_of_Neptune.svg.png',
    caption: {
      sk: 'Vedecká ilustrácia mierky ultramasívnych čiernych dier TON 618 (~40–66 mld. M☉) a Phoenix A* v porovnaní s celou obežnou dráhou Neptúna.',
      en: 'Scientific scale comparison of ultramassive black holes TON 618 and Phoenix A* against the entire orbit of Neptune.',
    },
    attribution: {
      status: 'scientific_visualization',
      sourceName: 'Wikimedia Commons',
      sourcePageUrl:
        'https://commons.wikimedia.org/wiki/File:Phoenix_A_compared_to_Ton_618_and_the_Orbit_of_Neptune.svg',
      author: 'Faren29 / vektorizácia Dabmasterars',
      license: 'CC BY-SA 4.0',
      originalDescription:
        'Scale comparison diagram contrasting the Schwarzschild event horizon diameters of Phoenix A* and TON 618 against Neptune’s 60 AU orbit.',
      epistemicDistinction: {
        confirmed: {
          sk: 'Extrémna žiarivosť a šírka emisných čiar kvazaru TON 618 vo vzdialenosti 10,4 mld. ly potvrdzujú ultramasívnu čiernu dieru desiatok miliárd Sĺnk.',
          en: 'Extreme bolometric luminosity and broad emission lines of quasar TON 618 confirm a multi-billion-solar-mass central black hole.',
        },
        hypothesis: {
          sk: 'Presný odhad hmotnosti (~40 vs. 66 mld. M☉) závisí od kalibrácie geometrie širokej emisnej oblasti (BLR); horizont udalostí zatiaľ nemožno priamo zobraziť.',
          en: 'Exact mass estimate (~40–66 billion M☉) depends on broad-line region geometry; the event horizon cannot yet be directly resolved.',
        },
        visualizationNote: {
          sk: 'Mierkový diagram porovnávajúci vypočítaný Schwarzschildov polomer s dráhou Neptúna (nejde o priamu snímku tieňa TON 618).',
          en: 'Calculated Schwarzschild-radius scale comparison against Neptune’s orbit, not a resolved shadow photograph.',
        },
      },
    },
  },
  'bh-phoenix-a': {
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5b/Phoenix_Cluster_%28Hubble%2C_Chandra%2C_VLA_Annotated%29_%282025-107%29.jpg/960px-Phoenix_Cluster_%28Hubble%2C_Chandra%2C_VLA_Annotated%29_%282025-107%29.jpg',
    caption: {
      sk: 'Viacpásmová vedecká vizualizácia jadra kopy Fénix (Chandra X-ray, VLA rádio, Hubble, JWST) — samotná ultramasívna diera Phoenix A* v strede je nerozlíšiteľná.',
      en: 'Multi-wavelength scientific composite of the Phoenix Cluster core (Chandra X-ray, VLA radio, Hubble, JWST); central Phoenix A* itself is unresolved.',
    },
    attribution: {
      status: 'scientific_visualization',
      sourceName: 'Wikimedia Commons (NASA / CXC / ESA / NRAO / STScI)',
      sourcePageUrl:
        'https://commons.wikimedia.org/wiki/File:Phoenix_Cluster_(Hubble,_Chandra,_VLA_Annotated)_(2025-107).jpg',
      author: 'NASA / CXC / NRAO / ESA / M. McDonald & M. Reefe (MIT)',
      license: 'Public domain',
      originalDescription:
        'Multi-wavelength composite tracing superheated X-ray gas, radio jets, optical galaxies, and JWST cooling gas inside the Phoenix Cluster hosting Phoenix A*.',
      epistemicDistinction: {
        confirmed: {
          sk: 'Búrlivá tvorba hviezd, röntgenové dutiny vyhĺbené výtryskami a chladiaci sa plyn v centre kopy Fénix (5,8 mld. ly).',
          en: 'Extreme cooling-flow star formation, radio jet cavities, and multi-phase gas observed around the Phoenix Cluster core.',
        },
        hypothesis: {
          sk: 'Odhad hmotnosti ~100 miliárd M☉ pre Phoenix A* je odvodený nepriamo z modelu spätnej väzby a dynamiky kopy.',
          en: 'The ~100 billion M☉ mass estimate for Phoenix A* is inferred indirectly from feedback energetics and cluster scaling.',
        },
        visualizationNote: {
          sk: 'Falošne kolorovaná viacspektrálna vedecká mapa (röntgen + rádio + IR + optika) zachytávajúca okolitý plyn, nie samotný horizont čiernej diery.',
          en: 'False-color multi-wavelength data map tracing host-cluster gas and jets; the central black hole itself is far smaller than one pixel.',
        },
      },
    },
  },
  'bh-oj-287': {
    image: 'https://images-assets.nasa.gov/image/PIA23687/PIA23687~medium.jpg',
    caption: {
      sk: 'Umelecká predstava dvojitej supermasívnej čiernej diery OJ 287: menšia zložka každých ~12 rokov preráža akrečný disk primárnej (NASA/JPL-Caltech).',
      en: 'Artist’s concept of the OJ 287 supermassive black hole binary showing the secondary black hole piercing the primary’s disk every ~12 years (NASA/JPL-Caltech).',
    },
    attribution: {
      status: 'artistic_representation',
      sourceName: 'NASA Image and Video Library',
      sourcePageUrl: 'https://images.nasa.gov/details/PIA23687',
      author: 'NASA / JPL-Caltech',
      license: 'Public Domain / NASA Media Usage Guidelines',
      originalDescription:
        'Animation still showing two massive black holes in the OJ 287 galaxy as the smaller partner orbits and pierces the primary’s accretion disk.',
      epistemicDistinction: {
        confirmed: {
          sk: 'Pravidelné dvojité optické vzplanutia blazaru OJ 287 každých ~12 rokov s presne predpovedaným časovaním vrátane precesie dráhy (Spitzer, TESS, pozemné siete).',
          en: 'Periodic double-peaked optical outbursts repeating every ~12 years with relativistic orbital precession confirmed by Spitzer and optical monitoring.',
        },
        hypothesis: {
          sk: 'Detailná štruktúra akrečného disku a presné rozlíšenie oboch jadier pomocou budúcich interferometrov VLBI vo vesmíre.',
          en: 'Direct spatial resolution of the two orbiting black holes awaits space-VLBI baselines.',
        },
        visualizationNote: {
          sk: 'Umelecká predstava NASA/JPL-Caltech na základe orbitálneho modelu — opticky sa OJ 287 javí len ako bodový blazar.',
          en: 'NASA/JPL-Caltech artistic visualization of the binary orbit; optically OJ 287 appears strictly point-like.',
        },
      },
    },
  },
  'bh-gaia-bh1': {
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3a/Comparison_of_several_stellar_black_holes_in_our_galaxy_%28eso2408b%29.jpg/960px-Comparison_of_several_stellar_black_holes_in_our_galaxy_%28eso2408b%29.jpg',
    caption: {
      sk: 'Umelecká predstava porovnávajúca hviezdne čierne diery v Mliečnej dráhe: Gaia BH1 (9,6 M☉), Cygnus X-1 a Gaia BH3 (ESO/M. Kornmesser).',
      en: 'ESO artist’s impression comparing Galactic stellar-mass black holes Gaia BH1 (9.6 M☉), Cygnus X-1, and Gaia BH3 (ESO/M. Kornmesser).',
    },
    attribution: {
      status: 'artistic_representation',
      sourceName: 'Wikimedia Commons (ESO)',
      sourcePageUrl:
        'https://commons.wikimedia.org/wiki/File:Comparison_of_several_stellar_black_holes_in_our_galaxy_(eso2408b).jpg',
      author: 'ESO / M. Kornmesser',
      license: 'CC BY 4.0',
      originalDescription:
        'Artist’s impression comparing side-by-side three stellar-mass black holes in the Milky Way: Gaia BH1, Cygnus X-1, and Gaia BH3.',
      epistemicDistinction: {
        confirmed: {
          sk: 'Astrometrické kmitanie sprievodnej slnečnej hviezdy zo sondy ESA Gaia a radiálne rýchlosti potvrdzujú neviditeľného partnera s hmotnosťou 9,6 M☉ vo vzdialenosti 1 560 ly.',
          en: 'ESA Gaia astrometric wobble and spectroscopy of its G-star companion prove an unseen 9.6 M☉ dark remnant 1,560 ly away.',
        },
        hypothesis: {
          sk: 'Pôvod širokého páru bez zničenia dráhy pri explózii supernovy predchodcu (dynamický záchyt v hviezdokope vs. evolúcia tesného páru).',
          en: 'Formation pathway preserving a wide orbit (dynamical capture in a cluster vs unusual binary common-envelope evolution).',
        },
        visualizationNote: {
          sk: 'Umelecká predstava ESO — spiaca čierna diera Gaia BH1 nepohlcuje hmotu, a preto nevyžaruje svetlo ani röntgenové žiarenie.',
          en: 'ESO artist’s impression — dormant Gaia BH1 has no bright accretion disk and is completely dark in telescopes.',
        },
      },
    },
  },
  'bh-gaia-bh3': {
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ed/Artist%E2%80%99s_impression_of_the_system_with_the_most_massive_stellar_black_hole_in_our_galaxy_%28eso2408a%29.tiff/lossy-page1-960px-Artist%E2%80%99s_impression_of_the_system_with_the_most_massive_stellar_black_hole_in_our_galaxy_%28eso2408a%29.tiff.jpg',
    caption: {
      sk: 'Umelecká predstava sústavy Gaia BH3: sprievodná prastará hviezda chudobná na kovy obiehajúca 33-slnečnú čiernu dieru (ESO/L. Calçada).',
      en: 'ESO artist’s impression of Gaia BH3 showing the metal-poor companion star orbiting a 33-solar-mass dormant black hole (ESO/L. Calçada).',
    },
    attribution: {
      status: 'artistic_representation',
      sourceName: 'Wikimedia Commons (ESO)',
      sourcePageUrl:
        'https://commons.wikimedia.org/wiki/File:Artist%E2%80%99s_impression_of_the_system_with_the_most_massive_stellar_black_hole_in_our_galaxy_(eso2408a).tiff',
      author: 'ESO / L. Calçada',
      license: 'CC BY 4.0',
      originalDescription:
        'Artist’s impression of the Gaia BH3 binary system featuring the most massive known stellar-origin black hole in the Milky Way (33 solar masses).',
      epistemicDistinction: {
        confirmed: {
          sk: 'Presná astrometria ESA Gaia DR4-predbežných dát a spektrá ESO VLT/UVES potvrdzujú neviditeľnú hmotnosť ~33 M☉ v súhvezdí Orla (1 926 ly).',
          en: 'ESA Gaia astrometry and ESO VLT/UVES spectroscopy confirm a ~33 M☉ dark companion 1,926 ly away in Aquila.',
        },
        hypothesis: {
          sk: 'Presný mechanizmus priameho kolapsu prastarej masívnej hviezdy s nízkou metalicitou bez výraznej straty hmoty hviezdnym vetrom.',
          en: 'Exact direct-collapse pathway of its massive metal-poor progenitor star without strong stellar-wind mass loss.',
        },
        visualizationNote: {
          sk: 'Umelecká predstava ESO — v ďalekohľade vidíme iba sprievodnú hviezdu; samotná čierna diera je opticky neviditeľná.',
          en: 'ESO artist’s impression — only the companion star is visible in telescopes; the black hole emits no light.',
        },
      },
    },
  },
  'bh-gw150914': {
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/db/LIGO_measurement_of_gravitational_waves.svg/960px-LIGO_measurement_of_gravitational_waves.svg.png',
    caption: {
      sk: 'Vedecká vizualizácia prvého priameho signálu gravitačných vĺn GW150914 v detektoroch LIGO Hanford a Livingston vrátane numerickej relativity.',
      en: 'Scientific waveform visualization of the first LIGO gravitational-wave detection GW150914 matched against numerical relativity.',
    },
    attribution: {
      status: 'scientific_visualization',
      sourceName: 'Wikimedia Commons (LIGO / Virgo Collaboration)',
      sourcePageUrl:
        'https://commons.wikimedia.org/wiki/File:LIGO_measurement_of_gravitational_waves.svg',
      author: 'B. P. Abbott et al. (LIGO Scientific & Virgo Collaborations)',
      license: 'CC BY 3.0',
      originalDescription:
        'First observation of gravitational waves by LIGO (signal GW150914) showing strain time series from Hanford and Livingston matched to numerical relativity models.',
      epistemicDistinction: {
        confirmed: {
          sk: 'Laserové interferometre LIGO zachytili 14. septembra 2015 chirp signál zrážky dvoch čiernych dier (~36 + 29 M☉ → 62 M☉) s vyžiarením ~3 M☉c² do priestoročasu.',
          en: 'LIGO interferometers recorded the Sep 14, 2015 gravitational-wave chirp from ~36 + 29 M☉ black holes merging into 62 M☉.',
        },
        hypothesis: {
          sk: 'Spôsob vzniku takto ťažkého hviezdneho páru (izolovaný vývoj dvojhviezdy s nízkou metalicitou vs. dynamické párovanie v hustých hviezdokopách).',
          en: 'Astrophysical formation channel of heavy stellar binary black holes (isolated low-metallicity binary vs dynamical cluster capture).',
        },
        visualizationNote: {
          sk: 'Vedecký graf deformácie priestoročasu (strain ~10⁻²¹) — zrážka nevyžiarila žiadne svetlo, zachytená bola výlučne v gravitačných vlnách.',
          en: 'Scientific spacetime-strain plot (~10⁻²¹ amplitude); binary black hole mergers emit no light and are measured purely via gravitational waves.',
        },
      },
    },
  },
  'bh-gw170817': {
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4d/Artist%27s_impression_of_a_kilonova_explosion_%28eso1733p%29.tiff/lossy-page1-960px-Artist%27s_impression_of_a_kilonova_explosion_%28eso1733p%29.tiff.jpg',
    caption: {
      sk: 'Umelecká predstava kilonovy GW170817: splynutie dvoch neutrónových hviezd s r-procesom tvorby zlata a platiny a gama výtryskom (ESO).',
      en: 'ESO artist’s impression of the GW170817 kilonova illustrating two merging neutron stars synthesizing heavy r-process elements.',
    },
    attribution: {
      status: 'artistic_representation',
      sourceName: 'Wikimedia Commons (ESO)',
      sourcePageUrl:
        'https://commons.wikimedia.org/wiki/File:Artist%27s_impression_of_a_kilonova_explosion_(eso1733p).tiff',
      author: 'ESO / L. Calçada / M. Kornmesser',
      license: 'CC BY 4.0',
      originalDescription:
        'Artist’s impression of two merging neutron stars triggering a kilonova explosion and synthesizing heavy r-process elements.',
      epistemicDistinction: {
        confirmed: {
          sk: 'Simultánny záchyt gravitačných vĺn (LIGO/Virgo), gama záblesku (Fermi) a opticko-IR kilonovy v galaxii NGC 4993 so spektrom ťažkých prvkov (lantanoidy, stroncium).',
          en: 'Joint gravitational-wave (LIGO/Virgo), gamma-ray (Fermi), and optical/IR kilonova detection in NGC 4993 confirming r-process nucleosynthesis.',
        },
        hypothesis: {
          sk: 'Či bezprostredne po splynutí vznikla na zlomok sekundy hypermasívna neutrónová hviezda skôr než sa zrútila na čiernu dieru.',
          en: 'Whether the remnant formed a short-lived hypermassive neutron star prior to collapsing into a black hole.',
        },
        visualizationNote: {
          sk: 'Umelecká predstava ESO zobrazujúca detailnú dynamiku splynutia, keďže vo vzdialenosti 130 mil. ly bolo opticky vidno len bodový záblesk.',
          en: 'ESO artist’s impression depicting the close-in merger geometry; telescope images show only an unresolved optical transient in NGC 4993.',
        },
      },
    },
  },
  'bh-j0439': {
    image: 'https://storage.noirlab.edu/media/archives/images/screen/noirlab2102a.jpg',
    caption: {
      sk: 'Umelecká predstava prastarého kvazaru J0313−1806 s hmotnosťou 1,6 mld. Sĺnk už 670 mil. rokov po Veľkom tresku (NOIRLab/NSF/AURA).',
      en: 'Artist’s impression of primordial quasar J0313−1806 powered by a 1.6-billion-solar-mass black hole 670 Myr after the Big Bang (NOIRLab).',
    },
    attribution: {
      status: 'artistic_representation',
      sourceName: 'NSF NOIRLab',
      sourcePageUrl: 'https://noirlab.edu/public/images/noirlab2102a/',
      author: 'NOIRLab / NSF / AURA / J. da Silva (Spaceengine)',
      license: 'CC BY 4.0',
      originalDescription:
        'Artist’s impression of quasar J0313-1806, the earliest known supermassive black hole at redshift z = 7.64, driving high-velocity winds.',
      epistemicDistinction: {
        confirmed: {
          sk: 'Spektrum z Gemini/Keck (z = 7,64) potvrdzuje akreujúcu supermasívnu čiernu dieru ~1,6 mld. M☉ a rýchle výtrysky plynu (0,2 c) v ranom vesmíre.',
          en: 'Gemini/Keck spectroscopy at z = 7.64 confirms a ~1.6 billion M☉ accreting black hole launching 0.2c winds.',
        },
        hypothesis: {
          sk: 'Ako dokázala narásť na vyše miliardu Sĺnk za menej než 670 miliónov rokov (priamy kolaps ťažkého zárodku vs. super-Eddingtonova akrécia).',
          en: 'How it grew past 1.6 billion M☉ within 670 Myr (heavy direct-collapse seed vs sustained super-Eddington accretion).',
        },
        visualizationNote: {
          sk: 'Umelecká predstava NSF NOIRLab — vo veľkých ďalekohľadoch je kvazar vo vzdialenosti 13 mld. ly len extrémne slabým infračerveným bodom.',
          en: 'NSF NOIRLab artist’s impression; across 13 billion ly, the quasar appears only as an unresolved faint infrared point source.',
        },
      },
    },
  },
  'bh-v616-mon': {
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/15/Black_Hole_X-ray_binaries.jpg/960px-Black_Hole_X-ray_binaries.jpg',
    caption: {
      sk: 'Vedecká vizualizácia NASA/GSFC porovnávajúca 22 známych röntgenových binárnych sústav s čiernou dierou vrátane A0620−00 (V616 Monocerotis).',
      en: 'NASA/GSFC scientific visualization comparing 22 known Galactic black hole X-ray binary systems including A0620−00 (V616 Monocerotis).',
    },
    attribution: {
      status: 'scientific_visualization',
      sourceName: 'Wikimedia Commons (NASA GSFC / Scientific Visualization Studio)',
      sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:Black_Hole_X-ray_binaries.jpg',
      author: 'NASA Goddard Space Flight Center / Scientific Visualization Studio',
      license: 'Public domain',
      originalDescription:
        'Scientific comparative visualization presenting 22 black hole X-ray binary systems in the Milky Way and LMC with orbit sizes and companion star scales.',
      epistemicDistinction: {
        confirmed: {
          sk: 'Dynamické merania obežnej rýchlosti oranžovej hviezdy v sústave A0620−00 a jej historické röntgenové vzplanutie z roku 1975 potvrdzujú čiernu dieru (~6,6 M☉).',
          en: 'Orbital kinematics of the K-dwarf companion and the 1975 X-ray nova outburst confirm a ~6.6 M☉ black hole.',
        },
        hypothesis: {
          sk: 'Presný sklon obežnej dráhy voči Zemi a dynamika magnetických polí v poklesnutom stave akrécie.',
          en: 'Precise orbital inclination refinement and magnetic turbulence physics during quiescent accretion states.',
        },
        visualizationNote: {
          sk: 'Mierková vedecká vizualizácia NASA SVS zobrazujúca porovnanie obežných dráh a spoločníkov, ktoré nemožno opticky rozlíšiť zo Zeme.',
          en: 'NASA SVS scientific scale comparison diagram; individual binary orbits at 3,300 ly cannot be spatially resolved optically.',
        },
      },
    },
  },
  'bh-hlx-1': {
    image:
      'https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e001779/GSFC_20171208_Archive_e001779~small.jpg',
    caption: {
      sk: 'Vedecká lokalizácia kandidáta na stredne hmotnú čiernu dieru HLX-1 (zelený krúžok) v kope mladých hviezd na okraji galaxie ESO 243-49 (Hubble).',
      en: 'Annotated Hubble localization of intermediate-mass black hole candidate HLX-1 inside a young star cluster orbiting galaxy ESO 243-49.',
    },
    attribution: {
      status: 'scientific_visualization',
      sourceName: 'NASA Image and Video Library',
      sourcePageUrl: 'https://images.nasa.gov/details/GSFC_20171208_Archive_e001779',
      author: 'NASA / ESA / STScI / S. Farrell (University of Sydney)',
      license: 'Public Domain / NASA Media Usage Guidelines',
      originalDescription:
        'Hubble Space Telescope annotated view locating young blue stars surrounding intermediate-mass black hole candidate HLX-1 outside galaxy ESO 243-49.',
      epistemicDistinction: {
        confirmed: {
          sk: 'Extrémna röntgenová svietivosť HLX-1 (Chandra/Swift) ďaleko mimo jadra galaxie ESO 243-49 sprevádzaná modrou hviezdokopou.',
          en: 'Hyper-luminous off-nuclear X-ray source (Chandra/Swift) spatially coincident with a compact young blue star cluster.',
        },
        hypothesis: {
          sk: 'Či ide definitívne o stredne hmotnú čiernu dieru (~20 000 M☉) z jadra pohlcenej trpasličej galaxie alebo o zriedkavú super-Eddingtonovu akréciu.',
          en: 'Definitive mass confirmation (~20,000 M☉ stripped dwarf galaxy core vs extreme beamed X-ray binary).',
        },
        visualizationNote: {
          sk: 'Anotovaná Hubblova snímka lokalizuje okolitú hviezdokopu v materskej galaxii; samotná stredne hmotná čierna diera je neviditeľná.',
          en: 'Annotated Hubble observation highlights the surrounding star cluster; the black hole itself cannot be optically resolved.',
        },
      },
    },
  },
  'bh-grs-1915': {
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e9/DSS_Optical-Infrared_%26_Chandra_X-ray_Images_of_GRS_1915%2B105_%282009-g1915-more-2_-_zoom1%29.jpg/960px-DSS_Optical-Infrared_%26_Chandra_X-ray_Images_of_GRS_1915%2B105_%282009-g1915-more-2_-_zoom1%29.jpg',
    caption: {
      sk: 'Vedecká kompozitná vizualizácia mikrokvazaru GRS 1915+105: röntgenové jadro Chandra prekryté na opticko-IR poli cez prach Galaxie.',
      en: 'Chandra X-ray and Palomar optical/infrared localization visualization of Galactic microquasar GRS 1915+105 behind galactic dust.',
    },
    attribution: {
      status: 'scientific_visualization',
      sourceName: 'Wikimedia Commons (NASA Chandra X-ray Center)',
      sourcePageUrl:
        'https://commons.wikimedia.org/wiki/File:DSS_Optical-Infrared_%26_Chandra_X-ray_Images_of_GRS_1915%2B105_(2009-g1915-more-2_-_zoom1).jpg',
      author: 'NASA / CXC / Harvard / J. Neilsen; Optical/IR: Palomar DSS',
      license: 'Public domain',
      originalDescription:
        'DSS Optical/Infrared and Chandra X-ray zoom composite pinpointing microquasar GRS 1915+105 obscured behind Galactic plane dust.',
      epistemicDistinction: {
        confirmed: {
          sk: 'Rýchlo rotujúca hviezdna čierna diera (~12 M☉) s relativistickými rádiovými výtryskami a pravidelným röntgenovým "tlkotom srdca".',
          en: 'Rapidly spinning ~12 M☉ black hole launching relativistic radio jets and quasi-periodic X-ray heartbeat oscillations.',
        },
        hypothesis: {
          sk: 'Detailný mechanizmus prepínania medzi röntgenovým vetrom akrečného disku a spúšťaním výtryskov v extrémnom režime rotácie.',
          en: 'Detailed magnetohydrodynamic switching between disk winds and relativistic jet launching near maximal Kerr spin.',
        },
        visualizationNote: {
          sk: 'Vedecká röntgenovo-optická lokalizácia bodového zdroja za prachom Galaxie (samotný disk a výtrysky pri 36 000 ly rozlišuje len rádiová interferometria VLBI).',
          en: 'Multi-band X-ray/IR localization map; inner relativistic jets are far smaller than an optical pixel.',
        },
      },
    },
  },
  'bh-tidal-at2018hyz': {
    image: 'https://images-assets.nasa.gov/image/PIA22355/PIA22355~medium.jpg',
    caption: {
      sk: 'Umelecká predstava slapového roztrhnutia hviezdy (TDE): natiahnutie hviezdy do prúdu plazmy a spustenie výtrysku čiernou dierou (NRAO/NASA).',
      en: 'Artist’s concept of a Tidal Disruption Event (TDE) showing stellar spaghettification and relativistic jet launch (NRAO/NASA).',
    },
    attribution: {
      status: 'artistic_representation',
      sourceName: 'NASA Image and Video Library',
      sourcePageUrl: 'https://images.nasa.gov/details/PIA22355',
      author: 'NRAO / AUI / NSF / NASA',
      license: 'Public Domain / NASA Media Usage Guidelines',
      originalDescription:
        'Artist’s concept of a tidal disruption event (TDE) occurring when a star passes too close to a supermassive black hole and is shredded into an accretion stream.',
      epistemicDistinction: {
        confirmed: {
          sk: 'Desiatky pozorovaných röntgenových, UV a rádiových vzplanutí v dovtedy tichých jadrách galaxií s typickým poklesom jasnosti t⁻⁵/³.',
          en: 'Dozens of observed transient UV/X-ray/radio flares in quiescent galactic nuclei following characteristic t⁻⁵/³ decay.',
        },
        hypothesis: {
          sk: 'Prečo iba malá časť TDE udalostí spúšťa oneskorené úzke rádiové výtrysky mesiace až roky po roztrhnutí hviezdy.',
          en: 'Why only a subset of TDEs launch delayed relativistic radio outflows months to years post-disruption.',
        },
        visualizationNote: {
          sk: 'Umelecká predstava NRAO/NASA vysvetľujúca mechanizmus „špagetizácie“ — na oblohe je TDE len bodový prechodný záblesk v jadre galaxie.',
          en: 'NRAO/NASA artist’s concept explaining stellar spaghettification; telescopic data capture only unresolved nuclear transients.',
        },
      },
    },
  },
  'bh-uhz1': {
    image: 'https://chandra.harvard.edu/photo/2023/uhz1/uhz1_illus_525.jpg',
    caption: {
      sk: 'Vedecká ilustrácia vzniku prvotnej čiernej diery UHZ1 priamym gravitačným kolapsom obrieho oblaku plynu na tzv. ťažký zárodok (NASA/STScI).',
      en: 'Scientific illustration depicting direct collapse of a massive primordial gas cloud into the heavy-seed black hole in UHZ1 (NASA/STScI).',
    },
    attribution: {
      status: 'scientific_visualization',
      sourceName: 'NASA Chandra X-ray Center / STScI',
      sourcePageUrl: 'https://chandra.harvard.edu/photo/2023/uhz1/',
      author: 'NASA / STScI / Leah Hustak',
      license: 'Public Domain / NASA Media Usage Guidelines',
      originalDescription:
        'Illustration explaining the formation of a Heavy Seed Black Hole from Direct Collapse of a Massive Cloud of Gas as supported by Chandra and JWST observations of UHZ1.',
      epistemicDistinction: {
        confirmed: {
          sk: 'Kombinácia dát JWST a Chandra cez gravitačnú šošovku Abell 2744 potvrdila silný röntgenový zdroj v galaxii UHZ1 pri z = 10,1 (470 mil. r. po VT).',
          en: 'Joint JWST and Chandra observations lensed by Abell 2744 confirm an accreting X-ray black hole in UHZ1 at z = 10.1 (470 Myr post-Big Bang).',
        },
        hypothesis: {
          sk: 'Priamy kolaps obrieho mračna plynu na „ťažký zárodok“ (10⁴–10⁵ M☉) ako hlavný mechanizmus vzniku takto hmotných raných dier.',
          en: 'Direct collapse of pristine gas clouds into 10⁴–10⁵ M☉ "heavy seeds" to explain over-massive early black holes.',
        },
        visualizationNote: {
          sk: 'Odborná vedecká ilustrácia NASA/STScI znázorňujúca hypotézu priameho kolapsu ťažkého zárodku v ranom vesmíre.',
          en: 'Official NASA/STScI scientific concept diagram illustrating the heavy-seed direct-collapse hypothesis.',
        },
      },
    },
  },

  // ---------------------------------------------------------------------------
  // 4. VYBRANÉ KĽÚČOVÉ RELATIVISTICKÉ A MEDZIHVIEZDNE OBJEKTY BEZ FOTO
  // ---------------------------------------------------------------------------
  'comet-oumuamua': {
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/69/1I-%27Oumuamua_%28Illustration%29_%282022-008-01FSZ5BWGCSTZFZ9YZ3RJQG0MK%29.png/960px-1I-%27Oumuamua_%28Illustration%29_%282022-008-01FSZ5BWGCSTZFZ9YZ3RJQG0MK%29.png',
    caption: {
      sk: 'Umelecká predstava prvého medzihviezdneho objektu 1I/ʻOumuamua podľa svetelnej krivky a hyperbolickej dráhy (NASA/ESA/STScI).',
      en: 'Artist’s illustration of interstellar visitor 1I/ʻOumuamua inferred from its lightcurve and hyperbolic trajectory (NASA/ESA/STScI).',
    },
    attribution: {
      status: 'artistic_representation',
      sourceName: 'Wikimedia Commons (NASA / ESA / STScI)',
      sourcePageUrl:
        'https://commons.wikimedia.org/wiki/File:1I-%27Oumuamua_(Illustration)_(2022-008-01FSZ5BWGCSTZFZ9YZ3RJQG0MK).png',
      author: 'NASA, ESA, Joseph Olmsted & Frank Summers (STScI)',
      license: 'Public domain',
      originalDescription:
        'Artist’s illustration of the first identified interstellar object 1I/ʻOumuamua discovered in 2017; shape and surface appearance are modeled from light variations.',
      epistemicDistinction: {
        confirmed: {
          sk: 'Hyperbolická excentricita e ≈ 1,20 potvrdzujúca medzihviezdny pôvod, výrazné periodické zmeny jasnosti a malé negravitačné zrýchlenie.',
          en: 'Hyperbolic orbit (e ≈ 1.20) proving extrasolar origin, extreme brightness modulation, and subtle non-gravitational acceleration.',
        },
        hypothesis: {
          sk: 'Presný tvar (pretiahnutá cigara vs. sploštený disk), zloženie (dusíkový ľad, vodíkom obohatený ľad či prachový agregát) a zdroj pohonu.',
          en: 'Exact 3D geometry (cigar vs pancake) and volatile composition (N₂ ice, trapped H₂ outgassing) behind its non-gravitational push.',
        },
        visualizationNote: {
          sk: 'Umelecká predstava NASA/ESA/STScI — na žiadnej skutočnej fotografii sa nepodarilo rozlíšiť tvar ani povrch ʻOumuamuy (bola vždy len svetelnou bodkou).',
          en: 'NASA/ESA/STScI artist’s illustration — ʻOumuamua remained an unresolved point of light in every real telescope exposure.',
        },
      },
    },
  },
  'psr-b1913': {
    image: '/images/illustrations/hulse_taylor_decay.svg',
    caption: {
      sk: 'Vedecká ilustrácia kumulatívneho skracovania obežnej periódy binárneho pulzaru PSR B1913+16 (1975–2005) v zhode s vyžarovaním gravitačných vĺn.',
      en: 'Scientific data curve of cumulative periastron shift in binary pulsar PSR B1913+16 (1975–2005) matching General Relativity gravitational-wave damping.',
    },
    attribution: {
      status: 'scientific_visualization',
      sourceName: 'Observatórium Orion – Arnutovce (dáta Weisberg & Taylor 2005)',
      sourcePageUrl: 'https://github.com/dgio45355/observatorium-orion',
      author: 'Observatórium Orion – Arnutovce (podľa meraní Hulse–Taylor / Arecibo)',
      license: 'CC BY 4.0',
      originalDescription:
        'Scientific orbital decay curve comparing 30 years of radio timing measurements of PSR B1913+16 against General Relativity quadrupole gravitational radiation prediction.',
      epistemicDistinction: {
        confirmed: {
          sk: 'Presné merania rádiových impulzov z Areciba počas desaťročí dokazujú úbytok orbitálnej energie s presnosťou 99,8 % podľa Einsteinovej teórie.',
          en: 'Multi-decade Arecibo radio pulse timing matches General Relativity’s quadrupole energy loss prediction to 99.8%.',
        },
        hypothesis: {
          sk: 'Vnútorná stavová rovnica superhustej jadrovej hmoty (kvarky, hyperóny) v samotných neutrónových hviezdach.',
          en: 'Exact equation of state of ultra-dense nuclear matter inside the neutron star interiors.',
        },
        visualizationNote: {
          sk: 'Vedecký graf časovania rádiopulzov — dve neutrónové hviezdy vo vzdialenosti 21 000 ly sú na optickej oblohe nerozlíšiteľné.',
          en: 'Scientific radio-timing data visualization; the two 20-km neutron stars at 21,000 ly cannot be optically photographed.',
        },
      },
    },
  },
  'psr-j0737': {
    image: '/images/illustrations/double_pulsar_j0737.svg',
    caption: {
      sk: 'Vedecká ilustrácia relatívnej dráhy a magnetosfér oboch aktívnych neutrónových hviezd v dvojitom pulzare PSR J0737−3039A/B.',
      en: 'Scientific orbital and magnetospheric diagram of both active radio pulsars in binary system PSR J0737−3039A/B.',
    },
    attribution: {
      status: 'scientific_visualization',
      sourceName: 'Observatórium Orion – Arnutovce (relativistický dvojitý pulzar)',
      sourcePageUrl: 'https://github.com/dgio45355/observatorium-orion',
      author: 'Observatórium Orion – Arnutovce (na základe dát Parkes / MeerKAT)',
      license: 'CC BY 4.0',
      originalDescription:
        'Orbital geometry and magnetospheric beam illustration of the double pulsar system PSR J0737-3039A/B exhibiting 16.9°/year relativistic periastron advance.',
      epistemicDistinction: {
        confirmed: {
          sk: 'Obe zložky sú aktívne rádiové pulzary s orbitálnou periódou 2,45 hodiny, vzájomným zatmievaním a precesiou periastra 16,9°/rok.',
          en: 'Both components are observed radio pulsars in a 2.45-hour orbit showing relativistic eclipses and 16.9°/yr precession.',
        },
        hypothesis: {
          sk: 'Vysvetlenie, prečo zväzok pomalšieho pulzaru B vplyvom geodetickej precesie osi rotácie dočasne zmizol zo zorného poľa Zeme.',
          en: 'Exact magnetospheric wind interaction and long-term spin-precession reappearance timeline of pulsar B.',
        },
        visualizationNote: {
          sk: 'Vedecká orbitálna schéma dvojitého pulzaru zostrojená z presného rádiového časovania.',
          en: 'Scientific orbital mechanics schematic derived from radio pulse timing parameters.',
        },
      },
    },
  },
  'magnetar-sgr1806': {
    image: 'https://images-assets.nasa.gov/image/PIA26274/PIA26274~medium.jpg',
    caption: {
      sk: 'Umelecká predstava magnetaru so skrútenými magnetickými siločiarami (10¹¹ T) a výronom hmoty pri obrom magnetickom vzplanutí (NASA/JPL-Caltech).',
      en: 'Artist’s concept of a highly magnetized neutron star (magnetar) with twisted magnetic field lines and outburst ejecta (NASA/JPL-Caltech).',
    },
    attribution: {
      status: 'artistic_representation',
      sourceName: 'NASA Image and Video Library',
      sourcePageUrl: 'https://images.nasa.gov/details/PIA26274',
      author: 'NASA / JPL-Caltech',
      license: 'Public Domain / NASA Media Usage Guidelines',
      originalDescription:
        'Artist’s concept depicting a magnetar — an ultra-magnetized neutron star — releasing material and intense energy into space along twisted magnetic field lines.',
      epistemicDistinction: {
        confirmed: {
          sk: 'Gigantické röntgenové a gama vzplanutie SGR 1806−20 z decembra 2004, ktoré na zlomok sekundy ionizovalo zemskú atmosféru, aj magnetické polia ~10¹⁵ G.',
          en: 'The Dec 2004 giant gamma-ray flare from SGR 1806−20 measurable across Earth’s ionosphere and ~10¹⁵ G magnetic fields.',
        },
        hypothesis: {
          sk: 'Presný mechanizmus lámania a zemetrasenia kôry neutrónovej hviezdy ("starquake") spúšťajúceho gigantické erupcie a rýchle rádiové záblesky (FRB).',
          en: 'Exact crustal fracture ("starquake") and magnetospheric reconnection physics powering giant flares and FRBs.',
        },
        visualizationNote: {
          sk: 'Umelecká predstava NASA/JPL-Caltech — 20 km široký magnetar vo vzdialenosti ~50 000 ly nemožno priamo odfotografovať.',
          en: 'NASA/JPL-Caltech artist’s concept — a 20-km neutron star at 50,000 ly cannot be spatially imaged.',
        },
      },
    },
  },
  'psr-b1257': {
    image: 'https://images-assets.nasa.gov/image/PIA08042/PIA08042~medium.jpg',
    caption: {
      sk: 'Umelecká predstava sústavy planét Draugr, Poltergeist a Phobetor obiehajúcich milisekundový pulzar PSR B1257+12 (NASA/JPL-Caltech).',
      en: 'Artist’s concept of pulsar planets orbiting millisecond pulsar PSR B1257+12 discovered via radio pulse timing (NASA/JPL-Caltech).',
    },
    attribution: {
      status: 'artistic_representation',
      sourceName: 'NASA Image and Video Library',
      sourcePageUrl: 'https://images.nasa.gov/details/PIA08042',
      author: 'NASA / JPL-Caltech',
      license: 'Public Domain / NASA Media Usage Guidelines',
      originalDescription:
        'Artist concept depicting the extreme pulsar planet system PSR B1257+12 discovered by Aleksander Wolszczan using the Arecibo radio telescope.',
      epistemicDistinction: {
        confirmed: {
          sk: 'Prvé potvrdené exoplanéty v histórii (1992) objavené z periodických posunov rádiových impulzov milisekundového pulzaru PSR B1257+12.',
          en: 'First confirmed exoplanets in history (1992) proven by periodic Arecibo radio pulse-timing variations.',
        },
        hypothesis: {
          sk: 'Ako planéty vznikli po výbuchu supernovy (druhotný vznik z disku trosiek po zničení sprievodnej hviezdy alebo prežitie výbuchu).',
          en: 'Post-supernova formation pathway (second-generation fallback debris disk vs disrupted companion).',
        },
        visualizationNote: {
          sk: 'Umelecká predstava NASA/JPL-Caltech — vzhľad povrchu týchto planét nebol nikdy priamo odfotografovaný.',
          en: 'NASA/JPL-Caltech artist’s concept — the surfaces and appearance of pulsar planets have never been directly imaged.',
        },
      },
    },
  },
};

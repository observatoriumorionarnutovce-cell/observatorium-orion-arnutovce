import { EncyclopediaArticle } from '../types/encyclopedia';
import type { VerifiedMediaEntry } from './encyclopediaVerifiedMedia';

/**
 * Generates deterministic, scientifically accurate SVG illustration metadata
 * ("Vedecká ilustrácia") for encyclopedia objects that lack a verified
 * real astronomical photograph or pre-assigned institutional illustration.
 */
export function buildGeneratedIllustrationEntry(
  article: EncyclopediaArticle
): VerifiedMediaEntry {
  const image = `/images/illustrations/obj/${article.id}.svg`;
  const subTitleSk = article.subcategoryName?.sk ?? article.objectType.sk;
  const subTitleEn = article.subcategoryName?.en ?? article.objectType.en;

  const confirmedFactsSk = [
    `Katalógové označenie ${article.scientificDesignation} v kategórii ${subTitleSk}`,
    `ekvatoriálne súradnice J2000 (RA ${article.raFormatted}, Dec ${article.decFormatted})`,
    `vzdialenosť ${article.distanceLabel.sk}`,
  ];
  if (article.apparentMag !== undefined) {
    confirmedFactsSk.push(
      `zdanlivá jasnosť ${article.apparentMag > 0 ? '+' : ''}${article.apparentMag.toFixed(1)} mag`
    );
  }
  if (article.surfaceTempK !== undefined) {
    confirmedFactsSk.push(`efektívna teplota približne ${article.surfaceTempK.toLocaleString('sk-SK')} K`);
  }

  const confirmedFactsEn = [
    `Catalog designation ${article.scientificDesignation} (${subTitleEn})`,
    `J2000 equatorial coordinates (RA ${article.raFormatted}, Dec ${article.decFormatted})`,
    `distance ${article.distanceLabel.en}`,
  ];
  if (article.apparentMag !== undefined) {
    confirmedFactsEn.push(
      `apparent magnitude ${article.apparentMag > 0 ? '+' : ''}${article.apparentMag.toFixed(1)} mag`
    );
  }
  if (article.surfaceTempK !== undefined) {
    confirmedFactsEn.push(`effective temperature ~${article.surfaceTempK.toLocaleString('en-US')} K`);
  }

  const hypothesisSk = getHypothesisByCategorySk(article);
  const hypothesisEn = getHypothesisByCategoryEn(article);

  return {
    image,
    caption: {
      sk: `Vedecká ilustrácia objektu ${article.name.sk} (${article.scientificDesignation}) – schematické astrofyzikálne znázornenie na základe katalógových parametrov. Nejde o skutočnú fotografiu.`,
      en: `Scientific illustration of ${article.name.en} (${article.scientificDesignation}) – schematic astrophysical visualization derived from catalog parameters. Not a real photograph.`,
    },
    attribution: {
      status: 'scientific_visualization',
      sourceName: 'Observatórium Orion – Vedecká vizualizácia (SIMBAD / NASA / ESA)',
      sourcePageUrl: 'https://github.com/dgio45355/observatorium-orion',
      author: 'Observatórium Orion – Arnutovce (generovaná vedecká schéma)',
      license: 'CC BY 4.0',
      originalDescription: `Schematic scientific illustration for ${article.name.en} (${article.scientificDesignation}), ${article.objectType.en}, located at RA ${article.raFormatted}, Dec ${article.decFormatted}, distance ${article.distanceLabel.en}.`,
      epistemicDistinction: {
        confirmed: {
          sk: confirmedFactsSk.join(', ') + '.',
          en: confirmedFactsEn.join(', ') + '.',
        },
        hypothesis: {
          sk: hypothesisSk,
          en: hypothesisEn,
        },
        visualizationNote: {
          sk: 'Vedecká ilustrácia – schematické vizuálne znázornenie fyzikálnej triedy, spektrálneho profilu a polohy objektu. Nejde o skutočnú optickú fotografiu.',
          en: 'Scientific illustration – schematic visualization of object class, physical profile, and celestial coordinates. Not a direct optical photograph.',
        },
      },
    },
  };
}

function getHypothesisByCategorySk(article: EncyclopediaArticle): string {
  switch (article.category) {
    case 'slnecna-sustava':
    case 'trpaslicie-planety':
      return 'Detailná vnútorná diferenciácia plášťa, presné zastúpenie prchavých ľadov a vývoj povrchu bez priameho pristátia kozmickej sondy zostávajú predmetom modelovania.';
    case 'hviezdy':
      return 'Presný vek, vnútorné konvekčné profily, vývoj magnetickej aktivity a prípadní neobjavení nízko-hmotní planetárni sprievodcovia vyžadujú ďalšiu spektroskopiu a astrometriu Gaia DR4.';
    case 'galaxie':
      return 'Trojrozmerná distribúcia haló temnej hmoty, detailná história zrážok s okolitými galaxiami a dlhodobý cyklus aktivity jadra sa určujú nepriamo z dynamických modelov.';
    case 'hmloviny':
      return 'Presná trojrozmerná hĺbková geometria vlákien, lokálna hustota prachových zŕn a dlhodobá miera vzniku nových hviezd podliehajú ďalším submilimetrovým meraniam.';
    case 'hviezdokopy':
      return 'Presná pôvodná hmotnostná funkcia, dynamické vyparovanie slabších hviezd a prípadná prítomnosť kompaktných zvyškov v jadre vyžadujú dlhodobé merania vlastných pohybov.';
    case 'cierne-diery':
      return 'Presný bezrozmerný spin horizontu udalostí, vnútorná geometria akrečného disku a kvantovogravitačná povaha singularity sa nedajú priamo zobraziť a zostávajú predmetom výskumu.';
    case 'astronomicke-javy':
      return 'Detailný mechanizmus spúšťania krátkodobých energetických výronov a presná štruktúra rázového čela v ranej fáze sa spresňujú simultánnymi pozorovaniami vo viacerých spektrách.';
    case 'kozmicke-telesa':
      return 'Chemické zloženie atmosféry alebo povrchu, vnútorná pórovitosť a prítomnosť tenkých prstencov či mesiačikov sa pri vzdialených telesách skúmajú nepriamo spektroskopiou a tranzitmi.';
    case 'astrofyzika':
      return 'Stavová rovnica extrémne hustej hmoty, konfigurácia magnetosféry a pôvod vysokoenergetických impulzov zostávajú aktívnym poľom modernej teoretickej astrofyziky.';
    default:
      return 'Jemná priestorová štruktúra a okrajové fyzikálne parametre mimo priameho rozlíšenia ďalekohľadov sú znázornené modelovo podľa súčasných astrofyzikálnych poznatkov.';
  }
}

function getHypothesisByCategoryEn(article: EncyclopediaArticle): string {
  switch (article.category) {
    case 'slnecna-sustava':
    case 'trpaslicie-planety':
      return 'Detailed interior mantle differentiation, volatile ice ratios, and local surface micro-topography remain modeled rather than directly sampled.';
    case 'hviezdy':
      return 'Precise stellar age, deep convective mixing profiles, and undetected low-mass companions await higher-precision spectroscopy and Gaia DR4 astrometry.';
    case 'galaxie':
      return 'Three-dimensional dark matter halo geometry, past merger history, and long-term nuclear duty cycles are inferred from dynamical modeling.';
    case 'hmloviny':
      return 'Full 3D filamentary depth, grain size distribution, and localized star-formation efficiency remain under active submillimeter investigation.';
    case 'hviezdokopy':
      return 'Initial mass function completeness, dynamical tidal stripping rates, and unseen compact remnants require extended proper-motion baselines.';
    case 'cierne-diery':
      return 'Dimensionless spin parameter, inner accretion turbulence, and quantum-gravity physics near the singularity remain active research frontiers.';
    case 'astronomicke-javy':
      return 'Exact trigger instabilities and early shock-breakout microphysics continue to be refined by rapid multi-messenger campaigns.';
    case 'kozmicke-telesa':
      return 'Surface albedo heterogeneity, interior porosity, atmospheric chemistry, and potential small satellites are constrained via indirect spectroscopy and photometry.';
    case 'astrofyzika':
      return 'Ultra-dense equation of state, magnetospheric plasma reconnection, and relativistic particle acceleration remain active theoretical questions.';
    default:
      return 'Fine spatial structures beyond direct optical resolution are rendered schematically according to current astrophysical models.';
  }
}

import { ENCYCLOPEDIA_ARTICLES } from '../data/encyclopediaDatabase';
import { EncyclopediaArticle } from '../types/encyclopedia';
import {
  computeEquatorialToHorizontal,
  computeMoonPosition,
} from './astronomy';

export type InstrumentType =
  | 'all'
  | 'naked_eye'
  | 'binoculars'
  | 'bresser_130'
  | 'astrophoto';

export type TargetCategory =
  | 'all'
  | 'planets_moon'
  | 'galaxies'
  | 'nebulae'
  | 'clusters'
  | 'stars_doubles';

export interface RecommendedSkyObject {
  article: EncyclopediaArticle;
  altitudeDeg: number;
  azimuthDeg: number;
  compassSk: string;
  suitabilityScore: number; // 0 - 100
  suitabilityRatingSk: string;
  recommendationReasonSk: string;
  eyepieceTipSk: string;
  culminationNoteSk: string;
}

export interface RecommenderOptions {
  date?: Date;
  instrument?: InstrumentType;
  category?: TargetCategory;
  minAltitudeDeg?: number;
  maxResults?: number;
  searchQuery?: string;
}

const NON_OBSERVABLE_CATEGORIES = new Set([
  'kozmologia',
  'kozmonautika',
  'astronomicke-pristroje',
  'astrofyzika',
]);

function getCategoryMatch(article: EncyclopediaArticle, cat: TargetCategory): boolean {
  if (cat === 'all') return true;
  if (cat === 'planets_moon') {
    return (
      article.category === 'slnecna-sustava' ||
      article.category === 'trpaslicie-planety'
    );
  }
  if (cat === 'galaxies') return article.category === 'galaxie';
  if (cat === 'nebulae') return article.category === 'hmloviny';
  if (cat === 'clusters') return article.category === 'hviezdokopy';
  if (cat === 'stars_doubles') return article.category === 'hviezdy';
  return true;
}

function getSuitabilityRatingSk(score: number): string {
  if (score >= 88) return 'Výborné';
  if (score >= 72) return 'Veľmi vhodné';
  if (score >= 55) return 'Vhodné';
  if (score >= 40) return 'Podmienené';
  return 'Nízky kontrast';
}

function determineEyepieceTip(article: EncyclopediaArticle): string {
  const cat = article.category;
  const name = article.name.sk.toLowerCase();

  if (cat === 'slnecna-sustava' || cat === 'trpaslicie-planety') {
    if (name.includes('slnko')) {
      return 'Okulár 20 mm + certifikovaný slnečný filter Baader AstroSolar.';
    }
    if (name.includes('mesiac')) {
      return 'Okulár 10 mm (65×) pre reliéf kráterov alebo 20 mm pre celý disk.';
    }
    return 'Okulár 10 mm (65×) alebo 4 mm (162,5×) pre pásy a prstence.';
  }
  if (cat === 'hmloviny') {
    if (name.includes('m57') || name.includes('prstencová')) {
      return 'Okulár 10 mm (65×) pre rozoznanie dymového krúžka.';
    }
    return 'Okulár 20 mm (32,5×) pre maximálne zorné pole a kontrast plynu.';
  }
  if (cat === 'galaxie') {
    return 'Okulár 20 mm (32,5×) s využitím techniky bočného videnia.';
  }
  if (cat === 'hviezdokopy') {
    if (name.includes('m13') || name.includes('guľová')) {
      return 'Okulár 10 mm (65×) pre rozlíšenie okrajových hviezd klbka.';
    }
    return 'Okulár 20 mm (32,5×) – široký pohľad na hviezdne polia.';
  }
  if (cat === 'hviezdy') {
    return 'Okulár 10 mm (65×) pre kontrastné farebné zložky dvojhviezd.';
  }
  return 'Okulár 20 mm (32,5×) pre základnú orientáciu v Bresser 130/650.';
}

export function recommendSkyObjects(options: RecommenderOptions = {}): RecommendedSkyObject[] {
  const {
    date = new Date(),
    instrument = 'all',
    category = 'all',
    minAltitudeDeg = 18,
    maxResults = 24,
    searchQuery = '',
  } = options;

  const moon = computeMoonPosition(date);
  const moonIsUp = moon.altitudeDeg > 0;
  const moonGlare = moonIsUp && moon.illuminationPct > 45;

  const queryClean = searchQuery.trim().toLowerCase();

  const candidates: RecommendedSkyObject[] = [];

  for (const article of ENCYCLOPEDIA_ARTICLES) {
    if (NON_OBSERVABLE_CATEGORIES.has(article.category)) continue;
    if (typeof article.raHours !== 'number' || typeof article.decDeg !== 'number') continue;
    if (!getCategoryMatch(article, category)) continue;

    if (queryClean) {
      const matchName =
        article.name.sk.toLowerCase().includes(queryClean) ||
        article.name.en.toLowerCase().includes(queryClean) ||
        article.scientificDesignation.toLowerCase().includes(queryClean) ||
        (article.constellationName?.sk.toLowerCase().includes(queryClean) ?? false);
      if (!matchName) continue;
    }

    const { altitudeDeg, azimuthDeg, compassSk } = computeEquatorialToHorizontal(
      article.raHours,
      article.decDeg,
      date
    );

    if (altitudeDeg < minAltitudeDeg) continue;

    // Base scoring 40..95 based on altitude and atmospheric extinction
    // Zenith / high altitude (45°–75°) gives minimum extinction
    let score = 55;
    if (altitudeDeg >= 40 && altitudeDeg <= 75) {
      score += 26;
    } else if (altitudeDeg > 75) {
      score += 20; // Near zenith, great extinction but slight dobsonian/equatorial zenith-hole handling
    } else if (altitudeDeg >= 25) {
      score += 14;
    } else {
      score += 4;
    }

    // Instrument match bonus / penalty
    if (instrument === 'naked_eye') {
      if (!article.nakedEyeVisible) score -= 35;
      else score += 20;
    } else if (instrument === 'bresser_130') {
      if (article.visibleInBresser130) score += 15;
      else score -= 25;
    } else if (instrument === 'binoculars') {
      if (
        article.category === 'hviezdokopy' ||
        article.nakedEyeVisible ||
        article.id === 'andromeda-m31' ||
        article.id === 'm42-orion'
      ) {
        score += 18;
      }
    } else if (instrument === 'astrophoto') {
      if (
        article.category === 'hmloviny' ||
        article.category === 'galaxie' ||
        article.category === 'hviezdokopy'
      ) {
        score += 15;
      }
    }

    // Moon interference logic
    const isFaintDSO =
      article.category === 'galaxie' ||
      (article.category === 'hmloviny' && !article.name.sk.includes('M42'));
    const isTolerant =
      article.category === 'slnecna-sustava' ||
      article.category === 'hviezdy' ||
      article.name.sk.includes('Plejády') ||
      article.name.sk.includes('Dvojitá');

    if (moonGlare) {
      if (isFaintDSO) {
        score -= 25; // moonlight washes out faint galaxies and faint nebulae
      } else if (isTolerant) {
        score += 12; // double stars and planets contrast well even in moonlight
      }
    } else {
      // Dark sky (no moon glare) gives prime boost to deep sky
      if (isFaintDSO) score += 14;
    }

    // Brightness / catalog prominence
    if (typeof article.apparentMag === 'number') {
      if (article.apparentMag <= 4.5) score += 10;
      else if (article.apparentMag <= 7.0) score += 6;
      else if (article.apparentMag > 11.5) score -= 8;
    }

    score = Math.max(10, Math.min(100, Math.round(score)));

    // Recommendation explanation in Slovak
    let reason = `Výška ${altitudeDeg.toFixed(0)}° nad obzorom (${compassSk}) poskytuje dobrý kontrast.`;
    if (altitudeDeg >= 50) {
      reason = `Objekt kulminuje vysoko nad obzorom (${altitudeDeg.toFixed(0)}° · ${compassSk}) s minimálnou atmosférickou extinkciou.`;
    }
    if (moonGlare && isTolerant) {
      reason += ' Odoláva mesačnému svitu a poskytuje ostrý pohľad v okulári.';
    } else if (!moonIsUp && isFaintDSO) {
      reason += ' Bezmesačná tma je ideálna na zachytenie slabých okrajových štruktúr.';
    }

    const culminationNoteSk = `Súradnice: RA ${article.raFormatted}, Dec ${article.decFormatted} · Súhvezdie: ${
      article.constellationName?.sk ?? '—'
    }`;

    candidates.push({
      article,
      altitudeDeg,
      azimuthDeg,
      compassSk,
      suitabilityScore: score,
      suitabilityRatingSk: getSuitabilityRatingSk(score),
      recommendationReasonSk: reason,
      eyepieceTipSk: determineEyepieceTip(article),
      culminationNoteSk,
    });
  }

  candidates.sort((a, b) => b.suitabilityScore - a.suitabilityScore);
  return candidates.slice(0, maxResults);
}

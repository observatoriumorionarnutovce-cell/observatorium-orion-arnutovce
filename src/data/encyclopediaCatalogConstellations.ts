import { CONSTELLATIONS_88 } from './constellations88';
import { buildConstellationArticle } from './encyclopediaBuilder';
import { EncyclopediaArticle } from '../types/encyclopedia';

export const CONSTELLATION_ARTICLES: EncyclopediaArticle[] = CONSTELLATIONS_88.filter(
  (c) => c.id !== 'ori'
).map((c, idx) => buildConstellationArticle(c, idx));

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  CONSTELLATION_ASTERISMS,
  SKY_OBSERVING_SITES,
  computeConstellationStickLines,
  computeSkyMapProjections,
} from './skyMapProjection';
import { normalizeTextForSearch } from './orionAiKnowledge';
import {
  ENCYCLOPEDIA_ARTICLES,
  resolveEncyclopediaArticleId,
} from '../data/encyclopediaDatabase';
import { SKY_TONIGHT_OBJECTS } from '../data/observatoryData';

describe('Projekt Orion 2.0 – Sky Map, Search & Cross-Link Integrity', () => {
  it('computes distinct topocentric sky projections across Slovak observing sites', () => {
    const epoch = new Date('2026-12-06T21:00:00Z');
    const arnutovce = SKY_OBSERVING_SITES.find((s) => s.id === 'arnutovce');
    const bratislava = SKY_OBSERVING_SITES.find((s) => s.id === 'bratislava');
    assert.ok(arnutovce && bratislava, 'Arnutovce and Bratislava sites must exist');

    const projArn = computeSkyMapProjections(
      epoch,
      700,
      700,
      'all',
      arnutovce.latitude,
      arnutovce.longitude
    );
    const projBa = computeSkyMapProjections(
      epoch,
      700,
      700,
      'all',
      bratislava.latitude,
      bratislava.longitude
    );

    assert.equal(projArn.length, projBa.length);
    assert.ok(projArn.length > 900, 'Most encyclopedia entries should have RA/Dec coordinates');

    const m42Arn = projArn.find((p) => p.article.id === 'm42-orion');
    const m42Ba = projBa.find((p) => p.article.id === 'm42-orion');
    assert.ok(m42Arn && m42Ba);
    assert.notEqual(
      m42Arn.azimuthDeg,
      m42Ba.azimuthDeg,
      'Different Slovak longitudes must produce distinct azimuths'
    );
  });

  it('computes bounded constellation stick-lines for major winter constellations', () => {
    // Late evening in December: Orion, Cassiopeia, Taurus, Ursa Major are all high above horizon
    const decNight = new Date('2026-12-06T22:00:00Z');
    const lines = computeConstellationStickLines(decNight, 700, 700);
    assert.ok(CONSTELLATION_ASTERISMS.length >= 5);
    assert.ok(lines.length > 10, 'Expected visible winter asterism stick-lines');
    for (const seg of lines) {
      assert.ok(seg.x1 >= 0 && seg.x1 <= 700);
      assert.ok(seg.y1 >= 0 && seg.y1 <= 700);
      assert.ok(seg.x2 >= 0 && seg.x2 <= 700);
      assert.ok(seg.y2 >= 0 && seg.y2 <= 700);
    }
  });

  it('supports diacritics-insensitive search across all 2,000 encyclopedia entries', () => {
    assert.equal(ENCYCLOPEDIA_ARTICLES.length, 2000);

    const search = (raw: string) => {
      const q = normalizeTextForSearch(raw);
      return ENCYCLOPEDIA_ARTICLES.filter(
        (art) =>
          normalizeTextForSearch(art.name.sk).includes(q) ||
          normalizeTextForSearch(art.name.en).includes(q) ||
          normalizeTextForSearch(art.scientificDesignation).includes(q) ||
          normalizeTextForSearch(art.keywords).includes(q)
      );
    };

    assert.ok(search('andromeda').some((a) => a.id === 'm31-andromeda'));
    assert.ok(search('orion').some((a) => a.id === 'm42-orion'));
    assert.ok(search('plejady').some((a) => a.id === 'pleiades-m45'));
    assert.ok(search('mesiac').some((a) => a.id === 'moon-luna'));
  });

  it('resolves every Sky Tonight object card ID to a valid encyclopedia article', () => {
    const validIds = new Set(ENCYCLOPEDIA_ARTICLES.map((a) => a.id));
    for (const card of SKY_TONIGHT_OBJECTS) {
      const resolved = resolveEncyclopediaArticleId(card.id);
      assert.ok(
        validIds.has(resolved),
        `SKY_TONIGHT_OBJECTS card "${card.id}" resolved to missing encyclopedia ID "${resolved}"`
      );
    }
  });
});

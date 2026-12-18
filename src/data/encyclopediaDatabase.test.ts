import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { CONSTELLATIONS_88 } from './constellations88';
import { SCIENTIFIC_ILLUSTRATIONS_MEDIA } from './encyclopediaScientificIllustrations';
import {
  ARTICLE_ID_ALIASES,
  ENCYCLOPEDIA_ARTICLES,
  ENCYCLOPEDIA_CATEGORIES,
  FEATURED_TOP_100_IDS,
  resolveEncyclopediaArticleId,
} from './encyclopediaDatabase';
import { createEncyclopediaEntry } from './encyclopediaBuilder';
import {
  analyzeArticleQuality,
  auditEncyclopediaDatabase,
  MIN_SCIENTIFIC_SENTENCES,
} from '../utils/encyclopediaQuality';
import { buildArticleSvg } from '../utils/encyclopediaSvgGenerator';

test('encyclopedia database contains exact 2,000 unique articles with verified attribution or neutral placeholder', () => {
  assert.equal(ENCYCLOPEDIA_ARTICLES.length, 2000);
  const ids = new Set<string>();
  const seenUrls = new Map<string, string>();

  for (const article of ENCYCLOPEDIA_ARTICLES) {
    assert.ok(article.id, 'Article must have an ID');
    assert.ok(!ids.has(article.id), `Duplicate ID found: ${article.id}`);
    ids.add(article.id);

    assert.ok(article.name.sk, `Article ${article.id} missing sk name`);
    assert.ok(article.name.en, `Article ${article.id} missing en name`);
    assert.ok(article.summary.sk, `Article ${article.id} missing sk summary`);
    assert.ok(article.summary.en, `Article ${article.id} missing en summary`);
    assert.ok(article.category, `Article ${article.id} missing category`);
    assert.ok(article.parameters.length > 0, `Article ${article.id} missing parameters`);

    const attr = article.imageAttribution;
    assert.ok(attr, `Article ${article.id} missing imageAttribution`);
    assert.ok(
      ['verified', 'scientific_visualization', 'artistic_representation', 'neutral_placeholder'].includes(
        attr.status
      ),
      `Article ${article.id} has invalid attribution status: ${attr.status}`
    );

    // Zero AI-generated or local unverified regenerated images
    assert.ok(
      !article.image.includes('lh3.googleusercontent.com'),
      `Article ${article.id} still uses AI URL`
    );
    assert.ok(
      !article.image.includes('regenerated_image'),
      `Article ${article.id} still uses unverified local regenerated image`
    );

    if (attr.status === 'neutral_placeholder') {
      assert.equal(article.image, '', `Neutral placeholder ${article.id} must have empty image string`);
    } else {
      const isLocalIllustration =
        attr.status === 'scientific_visualization' &&
        article.image.startsWith('/images/illustrations/') &&
        article.image.endsWith('.svg');

      if (isLocalIllustration) {
        const diskPath = path.resolve(process.cwd(), 'public', article.image.slice(1));
        if (article.image.startsWith('/images/illustrations/obj/')) {
          if (fs.existsSync(diskPath)) {
            assert.ok(fs.statSync(diskPath).size > 0, `Generated illustration is empty: ${diskPath}`);
          } else {
            const generatedSvg = buildArticleSvg(article);
            assert.ok(
              generatedSvg.startsWith('<svg') && generatedSvg.trimEnd().endsWith('</svg>'),
              `Generated SVG invalid for ${article.id}`
            );
          }
        } else {
          assert.ok(fs.existsSync(diskPath), `Local scientific illustration missing on disk: ${diskPath}`);
        }
      } else {
        assert.ok(article.image.startsWith('https://'), `Verified article ${article.id} image must use HTTPS`);
      }

      assert.ok(attr.sourceName.trim().length > 0, `Article ${article.id} missing sourceName`);
      assert.ok(
        attr.sourcePageUrl.startsWith('https://'),
        `Article ${article.id} missing valid sourcePageUrl`
      );
      assert.ok(attr.author.trim().length > 0, `Article ${article.id} missing author`);
      assert.ok(attr.license.trim().length > 0, `Article ${article.id} missing license`);
      assert.ok(
        attr.originalDescription.trim().length > 0,
        `Article ${article.id} missing originalDescription`
      );
      assert.ok(
        !seenUrls.has(article.image),
        `Duplicate image URL between ${seenUrls.get(article.image)} and ${article.id}: ${article.image}`
      );
      seenUrls.set(article.image, article.id);
    }
  }
});

test('all 35 un-photographed theoretical topics have labeled illustrations with epistemic distinction and existing official photos remain untouched', () => {
  const articleMap = new Map(ENCYCLOPEDIA_ARTICLES.map((a) => [a.id, a]));
  const expectedIds = Object.keys(SCIENTIFIC_ILLUSTRATIONS_MEDIA);
  assert.equal(expectedIds.length, 35);

  for (const id of expectedIds) {
    const article = articleMap.get(id);
    assert.ok(article, `Missing illustrated article in database: ${id}`);
    assert.ok(
      article.imageAttribution?.status === 'scientific_visualization' ||
        article.imageAttribution?.status === 'artistic_representation',
      `Illustrated topic ${id} must never be marked as verified photo`
    );
    const epistemic = article.imageAttribution?.epistemicDistinction;
    assert.ok(epistemic, `Illustrated topic ${id} missing epistemicDistinction`);
    assert.ok(epistemic.confirmed.sk.trim().length > 0 && epistemic.confirmed.en.trim().length > 0);
    assert.ok(epistemic.hypothesis.sk.trim().length > 0 && epistemic.hypothesis.en.trim().length > 0);
    assert.ok(
      epistemic.visualizationNote.sk.trim().length > 0 &&
        epistemic.visualizationNote.en.trim().length > 0
    );
  }

  // Ensure existing official photographs and existing verified charts remain untouched
  const preservedPhotoIds = [
    'bh-m87-star',
    'bh-3c273',
    'cosmo-cosmic-web',
    'phys-doppler-redshift',
    'phys-gravitational-lensing',
    'sun',
    'earth',
    'mars',
    'm31-andromeda',
  ];
  for (const id of preservedPhotoIds) {
    const art = articleMap.get(id);
    assert.ok(art, `Preserved article ${id} missing`);
    assert.equal(art.imageAttribution?.status, 'verified', `Preserved photo ${id} status changed`);
  }

  const preservedVizIds = [
    'sgr-a-star',
    'cosmo-cmb',
    'phys-hr-diagram',
  ];
  for (const id of preservedVizIds) {
    const art = articleMap.get(id);
    assert.ok(art, `Preserved visualization ${id} missing`);
    assert.equal(
      art.imageAttribution?.status,
      'scientific_visualization',
      `Preserved visualization ${id} status changed`
    );
  }
});

test('all 14 encyclopedia categories have matching articles', () => {
  const categoryIds = ENCYCLOPEDIA_CATEGORIES.map((c) => c.id);
  const presentCategories = new Set(ENCYCLOPEDIA_ARTICLES.map((a) => a.category));

  for (const catId of categoryIds) {
    assert.ok(presentCategories.has(catId), `Category ${catId} has no articles in database`);
  }
});

test('all 88 IAU constellations have a standalone article without ID collisions', () => {
  const constellationArticles = ENCYCLOPEDIA_ARTICLES.filter((a) => a.category === 'suhvezdia');
  assert.equal(constellationArticles.length, 88);

  const idSet = new Set(constellationArticles.map((a) => a.id));
  for (const c of CONSTELLATIONS_88) {
    const expectedId = c.id === 'ori' ? 'orion-constellation' : `constellation-${c.id}`;
    assert.ok(idSet.has(expectedId), `Missing standalone constellation article: ${expectedId}`);
  }
});

test('Messier duplicates (M13, M31, M42, M45) are consolidated and aliases resolve cleanly', () => {
  const canonicalIds = ['m13-hercules', 'm31-andromeda', 'm42-orion', 'pleiades-m45'];
  const duplicateIds = ['m13', 'm31', 'm42', 'm45'];

  const allIds = new Set(ENCYCLOPEDIA_ARTICLES.map((a) => a.id));
  for (const id of canonicalIds) {
    assert.ok(allIds.has(id), `Missing canonical Messier article: ${id}`);
  }
  for (const dup of duplicateIds) {
    assert.equal(allIds.has(dup), false, `Duplicate article ID should not exist: ${dup}`);
    assert.ok(allIds.has(resolveEncyclopediaArticleId(dup)), `Alias ${dup} must resolve cleanly`);
  }
});

test('all relatedIds and featured IDs point to valid existing articles and moon-luna is intact', () => {
  const idSet = new Set(ENCYCLOPEDIA_ARTICLES.map((a) => a.id));

  const moon = ENCYCLOPEDIA_ARTICLES.find((a) => a.id === 'moon-luna');
  assert.ok(moon, 'moon-luna article must exist');
  assert.equal(resolveEncyclopediaArticleId('mesiac'), 'moon-luna');
  assert.equal(resolveEncyclopediaArticleId('moon'), 'moon-luna');
  assert.equal(resolveEncyclopediaArticleId('slnko'), 'sun');
  assert.equal(resolveEncyclopediaArticleId('constellation-ori'), 'orion-constellation');

  for (const [alias, target] of Object.entries(ARTICLE_ID_ALIASES)) {
    assert.ok(idSet.has(target), `Alias ${alias} -> ${target} points to missing article`);
  }

  for (const featuredId of FEATURED_TOP_100_IDS) {
    assert.ok(idSet.has(featuredId), `Featured ID ${featuredId} points to missing article`);
  }

  for (const art of ENCYCLOPEDIA_ARTICLES) {
    for (const rel of art.relatedIds) {
      assert.notEqual(rel, 'slnko', `Article ${art.id} still uses invalid fallback "slnko"`);
      assert.ok(idSet.has(rel), `Article ${art.id} has broken relatedId "${rel}"`);
    }
  }
});

test('exactly 14 categories exist with valid collapsible subcategories and 2000 articles have subcategory assignments', () => {
  assert.equal(ENCYCLOPEDIA_CATEGORIES.length, 14, 'Must have strictly 14 main categories');
  assert.equal(ENCYCLOPEDIA_ARTICLES.length, 2000, 'Must have strictly 2,000 articles');

  const categoryMap = new Map(ENCYCLOPEDIA_CATEGORIES.map((c) => [c.id, c]));

  for (const cat of ENCYCLOPEDIA_CATEGORIES) {
    assert.ok(cat.subcategories && cat.subcategories.length > 0, `Category ${cat.id} must have subcategories`);
    for (const sub of cat.subcategories) {
      assert.equal(sub.categoryId, cat.id, `Subcategory ${sub.id} categoryId must match ${cat.id}`);
      assert.ok(sub.title.sk.length > 0, `Subcategory ${sub.id} must have Slovak title`);
      assert.ok(sub.title.en.length > 0, `Subcategory ${sub.id} must have English title`);
    }
  }

  for (const article of ENCYCLOPEDIA_ARTICLES) {
    assert.ok(article.subcategoryId, `Article ${article.id} missing subcategoryId`);
    assert.ok(article.subcategoryName, `Article ${article.id} missing subcategoryName`);
    assert.ok(article.subcategoryName.sk.length > 0, `Article ${article.id} missing subcategoryName.sk`);

    const cat = categoryMap.get(article.category);
    assert.ok(cat, `Article ${article.id} category ${article.category} not found in 14 categories`);
    const validSubIds = new Set(cat.subcategories.map((s) => s.id));
    assert.ok(
      validSubIds.has(article.subcategoryId),
      `Article ${article.id} subcategoryId ${article.subcategoryId} not in category ${cat.id} subcategories`
    );
  }
});

test('all 2,000 articles have zero neutral placeholders and contain at least 30 unique prose sentences in SK and EN', () => {
  const auditSk = auditEncyclopediaDatabase(ENCYCLOPEDIA_ARTICLES, 'sk');
  const auditEn = auditEncyclopediaDatabase(ENCYCLOPEDIA_ARTICLES, 'en');

  assert.equal(auditSk.totalCount, 2000);
  assert.equal(auditSk.withPlaceholderCount, 0, 'No neutral_placeholder articles may remain');
  assert.equal(
    auditSk.withRealPhotoCount +
      auditSk.withScientificIllustrationCount +
      auditSk.withArtisticRepresentationCount,
    2000
  );

  assert.equal(auditSk.meeting30Count, 2000, 'Every SK article must have >= 30 unique sentences');
  assert.equal(auditSk.under30Count, 0, 'Zero SK articles may remain below 30 sentences');
  assert.equal(auditSk.remainingCount, 0);
  assert.equal(auditSk.completionPercent, 100);
  assert.equal(auditSk.totalDuplicateSentences, 0, 'Zero duplicate SK sentences allowed');
  assert.ok(auditSk.minSentencesFound >= MIN_SCIENTIFIC_SENTENCES);

  assert.equal(auditEn.meeting30Count, 2000, 'Every EN article must have >= 30 unique sentences');
  assert.equal(auditEn.under30Count, 0, 'Zero EN articles may remain below 30 sentences');
  assert.equal(auditEn.totalDuplicateSentences, 0, 'Zero duplicate EN sentences allowed');
  assert.ok(auditEn.minSentencesFound >= MIN_SCIENTIFIC_SENTENCES);
});

test('future entries constructed with createEncyclopediaEntry automatically pass >= 30 unique prose sentences', () => {
  const futureEntry = createEncyclopediaEntry({
    id: 'test-future-exoplanet-b',
    category: 'kozmicke-telesa',
    subcategoryId: 'exoplanety',
    subcategoryNameSk: 'Exoplanéty',
    subcategoryNameEn: 'Exoplanets',
    nameSk: 'Kepler-Test-b',
    nameEn: 'Kepler-Test-b',
    designation: 'KOI-Test 01 b',
    typeSk: 'Kamenná superzem',
    typeEn: 'Rocky Super-Earth',
    raHours: 19.25,
    decDeg: 44.5,
    distSk: '1 200 ly',
    distEn: '1,200 ly',
    distLy: 1200,
    mag: 13.4,
    tempK: 420,
    diameterKm: 18500,
    summarySk: 'Tranzitná exoplanéta obiehajúca oranžového trpaslíka v stabilnej dráhe.',
    summaryEn: 'Transiting super-Earth orbiting a quiet K-dwarf star on a circular orbit.',
  });

  const reportSk = analyzeArticleQuality(futureEntry, 'sk');
  const reportEn = analyzeArticleQuality(futureEntry, 'en');

  assert.ok(
    reportSk.meetsMinSentences,
    `Expected future SK entry >= 30 sentences, got ${reportSk.uniqueSentenceCount}`
  );
  assert.equal(reportSk.duplicateSentenceCount, 0);
  assert.ok(
    reportEn.meetsMinSentences,
    `Expected future EN entry >= 30 sentences, got ${reportEn.uniqueSentenceCount}`
  );
  assert.equal(reportEn.duplicateSentenceCount, 0);
});




import assert from 'node:assert/strict';
import test from 'node:test';
import {
  INITIAL_MAGAZINE_ARTICLES,
  MAGAZINE_CATEGORIES,
  STATIC_MAGAZINE_EVENTS,
} from '../data/magazineData';
import {
  buildAiPendingArticle,
  buildArticleJsonLd,
  buildArticleSeoMeta,
  buildMagazineSitemapXml,
  buildShareUrls,
  computeArticleTags,
  filterAndSortArticles,
  generateAutoCalendarEvents,
  getArticleReadingTime,
  getPublicArticles,
  getRelatedArticles,
  getRelatedEvents,
  normalizeTextSk,
  slugifySk,
  transitionArticleStatus,
} from './magazineLogic';
import {
  applyAddComment,
  applyArticleRating,
  applyModerateComment,
  applyToggleFavorite,
  computeRatingsSummary,
  createDefaultMagazineState,
} from './magazineStore';

test('all 10 magazine categories exist with unique slugs and at least 1 published article each', () => {
  assert.equal(MAGAZINE_CATEGORIES.length, 10);
  const slugs = new Set(MAGAZINE_CATEGORIES.map((c) => c.slug));
  assert.equal(slugs.size, 10);

  const pub = getPublicArticles(INITIAL_MAGAZINE_ARTICLES);
  for (const cat of MAGAZINE_CATEGORIES) {
    const count = pub.filter((a) => a.categoryId === cat.id).length;
    assert.ok(count >= 1, `Expected published article in category ${cat.id}`);
  }
});

test('getPublicArticles strictly excludes unapproved, draft, rejected, and archived items', () => {
  const pub = getPublicArticles(INITIAL_MAGAZINE_ARTICLES);
  assert.ok(pub.every((a) => a.status === 'Publikované' && !a.archived));
  assert.equal(
    pub.some((a) => a.status === 'Čaká na schválenie' || a.status === 'Rozpracované'),
    false
  );
});

test('filterAndSortArticles filters accurately across query without diacritics, category, object, organization, and date range', () => {
  const base = {
    query: '',
    categoryId: 'all' as const,
    tag: 'all' as const,
    astronomicalObject: '',
    sourceOrganization: '',
    dateFrom: '',
    dateTo: '',
    sortBy: 'newest' as const,
  };

  const sgrResults = filterAndSortArticles(INITIAL_MAGAZINE_ARTICLES, {
    ...base,
    query: 'horizont udalosti mliecnej cesty',
  });
  assert.ok(sgrResults.some((a) => a.categoryId === 'cierne-diery'));

  const esoResults = filterAndSortArticles(INITIAL_MAGAZINE_ARTICLES, {
    ...base,
    sourceOrganization: 'Event Horizon',
  });
  assert.equal(esoResults.length, 1);
  assert.equal(esoResults[0].id, 'art-sagittarius-a-eht');

  const objResults = filterAndSortArticles(INITIAL_MAGAZINE_ARTICLES, {
    ...base,
    astronomicalObject: 'M42',
  });
  assert.ok(objResults.length >= 1);

  const dateFiltered = filterAndSortArticles(INITIAL_MAGAZINE_ARTICLES, {
    ...base,
    dateFrom: '2026-12-01',
    dateTo: '2026-12-05',
  });
  assert.ok(
    dateFiltered.every(
      (a) => a.publishedAt >= '2026-12-01' && a.publishedAt <= '2026-12-05'
    )
  );
});

test('buildAiPendingArticle enforces editorial safety invariant: NEVER auto-publishes AI drafts', () => {
  const draft = buildAiPendingArticle(
    {
      title: 'Testovací objav ESO o vzdialenej hmlovine',
      categoryId: 'astronomicke-novinky',
      heroImage: 'https://cdn.eso.org/images/screen/eso2304a.jpg',
      heroAlt: 'Test alt',
      intro: 'Krátky popis vedeckého pozorovania.',
      sections: [{ id: 's1', heading: 'Pozorovanie', paragraphs: ['Text'] }],
      astronomicalObjects: ['NGC 1234'],
      sourceOrganizations: ['ESO'],
      verificationLevel: 'Predbežný výsledok',
      verificationSummary: 'Čaká na kontrolu editorom.',
      adminSourcesForReview: [
        { organization: 'ESO', title: 'Press Release', note: 'Skontrolovať grafy' },
      ],
    },
    new Date('2026-12-07T10:00:00Z')
  );

  assert.equal(draft.status, 'Čaká na schválenie');
  assert.equal(draft.approvedByAdmin, false);
  assert.equal(draft.generatedByAi, true);
  assert.equal(draft.author, 'Observatórium Orion');
  assert.equal(getPublicArticles([draft]).length, 0);

  const approved = transitionArticleStatus(draft, 'Schválené');
  assert.equal(approved.approvedByAdmin, true);
  assert.equal(approved.status, 'Schválené');

  const published = transitionArticleStatus(approved, 'Publikované');
  assert.equal(published.status, 'Publikované');
  assert.equal(getPublicArticles([published]).length, 1);

  const noImageDraft = buildAiPendingArticle({
    title: 'Článok bez dostupného obrázka',
    categoryId: 'vedecke-vyskumy',
    heroImage: '',
    heroAlt: '',
    galleryImages: [],
    imageSearchStatus: {
      attempted: true,
      queries: ['Exotic Phenomenon'],
      foundCount: 0,
      message: 'Nenašli sa overené snímky.',
    },
    intro: 'Úvod bez náhodného zástupného obrázka.',
    sections: [{ id: 's1', heading: 'Analýza', paragraphs: ['Vedecký rozbor.'] }],
    astronomicalObjects: [],
    sourceOrganizations: ['ESA'],
    verificationLevel: 'Vedecká hypotéza',
    verificationSummary: 'Čaká na kontrolu.',
    adminSourcesForReview: [],
  });
  assert.equal(noImageDraft.heroImage, '');
  assert.equal(noImageDraft.imageSearchStatus?.foundCount, 0);
  const noImgJsonLd = JSON.parse(buildArticleJsonLd(noImageDraft));
  assert.equal(noImgJsonLd.image, undefined);
});

test('generateAutoCalendarEvents produces sorted real Moon phases alongside verified events', () => {
  const events = generateAutoCalendarEvents(
    STATIC_MAGAZINE_EVENTS,
    new Date('2026-12-07T12:00:00Z')
  );
  assert.ok(events.length > STATIC_MAGAZINE_EVENTS.length);
  const autoMoon = events.filter((e) => e.isAutoGeneratedFromEphemeris);
  assert.ok(autoMoon.length >= 2);
  for (let i = 1; i < events.length; i++) {
    assert.ok(events[i - 1].startDateIso <= events[i].startDateIso);
  }
});

test('SEO metadata, JSON-LD, XML sitemap, and share URLs generate valid outputs', () => {
  const art = INITIAL_MAGAZINE_ARTICLES[0];
  const seo = buildArticleSeoMeta(art);
  assert.ok(seo.seoTitle.includes(art.title));
  assert.ok(seo.canonicalUrl.includes(art.slug));

  const jsonLd = JSON.parse(buildArticleJsonLd(art, MAGAZINE_CATEGORIES[0]));
  assert.equal(jsonLd['@type'], 'Article');
  assert.equal(jsonLd.author.name, 'Observatórium Orion');

  const customAuthorJsonLd = JSON.parse(
    buildArticleJsonLd({ ...art, author: 'RNDr. Jozef Novák' }, MAGAZINE_CATEGORIES[0])
  );
  assert.equal(customAuthorJsonLd.author['@type'], 'Person');
  assert.equal(customAuthorJsonLd.author.name, 'RNDr. Jozef Novák');

  const xml = buildMagazineSitemapXml(
    INITIAL_MAGAZINE_ARTICLES,
    MAGAZINE_CATEGORIES,
    STATIC_MAGAZINE_EVENTS
  );
  assert.ok(xml.includes('<urlset'));
  assert.ok(xml.includes(art.slug));
  assert.ok(!xml.includes('ai-navrh-eso-vlt-atmosfery-exoplanet'));

  const share = buildShareUrls(art, 'https://observatorium-orion.sk/#magazin/clanok/test');
  assert.ok(share.facebook.includes('facebook.com'));
  assert.ok(share.whatsapp.includes('whatsapp.com'));
  assert.ok(share.email.startsWith('mailto:'));
});

test('authenticated comment gate blocks guests and allows signed-in comments + moderation', () => {
  let state = createDefaultMagazineState();
  const targetId = INITIAL_MAGAZINE_ARTICLES[0].id;

  const guestAttempt = applyAddComment(state, targetId, 'Skvelý článok!');
  assert.ok(guestAttempt.error);
  assert.equal(guestAttempt.state.comments.length, 0);

  state = {
    ...state,
    session: {
      id: 'usr-jana',
      username: 'jana_sk',
      displayName: 'Jana Horváthová',
      email: 'jana@example.com',
      role: 'member',
      isAuthenticated: true,
    },
  };

  const authedAttempt = applyAddComment(state, targetId, 'Jasný popis pozorovania M16.');
  assert.equal(authedAttempt.error, undefined);
  assert.equal(authedAttempt.state.comments.length, 1);

  const commentId = authedAttempt.state.comments[0].id;
  const moderated = applyModerateComment(authedAttempt.state, commentId, 'remove', 'Spam');
  assert.equal(moderated.comments[0].moderatedStatus, 'removed');

  state = applyArticleRating(moderated, targetId, 5);
  state = applyToggleFavorite(state, targetId);
  const summary = computeRatingsSummary(state.ratings);
  assert.equal(summary[targetId].average, 5);
  assert.equal(state.favorites.includes(targetId), true);
});

test('utility helpers normalize Slovak text, derive tags, and resolve related items', () => {
  assert.equal(normalizeTextSk('Čierna diera v strede Mliečnej cesty'), 'cierna diera v strede mliecnej cesty');
  assert.equal(slugifySk('Život hviezd & Hmlovina M42'), 'zivot-hviezd-hmlovina-m42');
  const tags = computeArticleTags(INITIAL_MAGAZINE_ARTICLES[0], new Date('2026-12-07T12:00:00Z'));
  assert.ok(tags.includes('Odporúčané'));
  const relArt = getRelatedArticles(INITIAL_MAGAZINE_ARTICLES[0], INITIAL_MAGAZINE_ARTICLES, 3);
  assert.equal(relArt.length, 3);
  const relEv = getRelatedEvents(INITIAL_MAGAZINE_ARTICLES[6], STATIC_MAGAZINE_EVENTS, 3);
  assert.ok(relEv.length >= 1);
});

test('December 2026 series has exactly 16 comprehensive articles spanning Dec 7 to Dec 31, 2026', () => {
  const pub = getPublicArticles(INITIAL_MAGAZINE_ARTICLES);
  assert.equal(pub.length, 16);

  const slugs = new Set(pub.map((a) => a.slug));
  assert.equal(slugs.size, 16, 'All 16 articles must have unique slugs');

  for (const art of pub) {
    assert.ok(art.title.length > 15, `Title too short for ${art.id}`);
    assert.ok(art.intro.length > 50, `Intro too short for ${art.id}`);
    assert.ok(art.sections.length >= 2, `Need at least 2 sections for ${art.id}`);
    assert.ok(art.heroImage.startsWith('http'), `Hero image invalid for ${art.id}`);
    assert.ok(art.heroAlt.length > 10, `Alt text missing for ${art.id}`);
    assert.ok(art.publishedAt >= '2026-12-07' && art.publishedAt <= '2026-12-31', `Date out of range for ${art.id}: ${art.publishedAt}`);
    assert.equal(art.author, 'Observatórium Orion');
    assert.ok(art.seo.canonicalUrl.includes(art.slug), `Canonical URL mismatch for ${art.id}`);

    const rt = getArticleReadingTime(art);
    assert.ok(rt >= 4, `Reading time should be realistic for ${art.id}, got ${rt}`);
  }

  // Check the lead featured article
  const featured = pub.find((a) => a.isFeatured);
  assert.ok(featured, 'Must have at least one featured article');
  assert.equal(featured.publishedAt, '2026-12-31');
  assert.equal(featured.slug, 'astronomicka-bilancia-roka-2026-a-vyhlad-na-rok-2027');
});

test('six new astronomy articles are present and remain pending editorial approval', () => {
  const expectedCategoryMap: Record<string, string> = {
    'art-new-01-newtonov-teleskop': 'teleskopy-technika',
    'art-new-02-velka-hmlovina-m42': 'hviezdy-hmloviny-galaxie',
    'art-new-03-zivotny-cyklus-hviezd': 'hviezdy-hmloviny-galaxie',
    'art-new-04-objavovanie-exoplanet': 'vedecke-vyskumy',
    'art-new-05-mesiac-geologicka-historia': 'slnecna-sustava',
    'art-new-06-svetelne-znecistenie': 'aktualne-na-oblohe',
  };
  const expectedIds = Object.keys(expectedCategoryMap);

  const allIds = INITIAL_MAGAZINE_ARTICLES.map((article) => article.id);
  const allSlugs = INITIAL_MAGAZINE_ARTICLES.map((article) => article.slug);
  assert.equal(new Set(allIds).size, allIds.length, 'Article IDs must be unique');
  assert.equal(new Set(allSlugs).size, allSlugs.length, 'Article slugs must be unique');

  const newArticles = INITIAL_MAGAZINE_ARTICLES.filter((article) =>
    expectedIds.includes(article.id)
  );

  assert.equal(newArticles.length, 6, 'All six new astronomy articles must exist');
  assert.equal(
    INITIAL_MAGAZINE_ARTICLES.length,
    23,
    'Magazine must preserve 16 published articles, 6 pending articles, and 1 existing draft'
  );

  // Verify preservation of original 16 published articles
  const publicArticles = getPublicArticles(INITIAL_MAGAZINE_ARTICLES);
  assert.equal(publicArticles.length, 16, 'Original 16 published articles must remain unchanged');
  assert.equal(
    publicArticles.some((a) => expectedIds.includes(a.id)),
    false,
    'Pending articles must not be included in public articles feed'
  );

  // Verify exclusion from sitemap
  const sitemapXml = buildMagazineSitemapXml(
    INITIAL_MAGAZINE_ARTICLES,
    MAGAZINE_CATEGORIES,
    STATIC_MAGAZINE_EVENTS
  );

  for (const article of newArticles) {
    assert.equal(article.status, 'Čaká na schválenie', `${article.id} must await editorial approval`);
    assert.equal(article.generatedByAi, true, `${article.id} must be marked as AI-generated`);
    assert.equal(article.approvedByAdmin, false, `${article.id} must not be admin-approved`);
    assert.equal(article.archived, false, `${article.id} must not be archived`);
    assert.equal(article.categoryId, expectedCategoryMap[article.id], `${article.id} category mismatch`);

    // Verify minimum sections and content word count (700-1000 words)
    assert.ok(article.sections.length >= 4, `${article.id} must contain at least 4 sections, got ${article.sections.length}`);
    const fullText = [
      article.intro,
      ...article.sections.flatMap((s) => s.paragraphs),
    ].join(' ');
    const wordCount = fullText.trim().split(/\s+/).length;
    assert.ok(
      wordCount >= 700 && wordCount <= 1000,
      `${article.id} must contain 700–1000 words of technical text, got ${wordCount}`
    );

    // Verify valid SEO data
    assert.ok(article.seo.seoTitle.length >= 15, `${article.id} SEO title too short`);
    assert.ok(article.seo.metaDescription.length >= 50, `${article.id} meta description too short`);
    assert.ok(article.seo.keywords.length >= 3, `${article.id} must have at least 3 keywords`);
    assert.ok(article.seo.canonicalUrl.includes(article.slug), `${article.id} must have a matching canonical URL`);

    // Verify verified sources for admin review
    assert.ok(article.adminSourcesForReview.length >= 1, `${article.id} must have at least one source for review`);
    for (const src of article.adminSourcesForReview) {
      assert.ok(src.organization.length > 2, `Source organization required in ${article.id}`);
      assert.ok(src.title.length > 5, `Source title required in ${article.id}`);
      assert.ok(src.url && src.url.startsWith('https://'), `Valid HTTPS source URL required in ${article.id}`);
      assert.ok(
        src.verifiedAt && /^\d{4}-\d{2}-\d{2}$/.test(src.verifiedAt),
        `Verified date (YYYY-MM-DD) required in ${article.id}`
      );
    }

    // Verify exclusion from public sitemap XML
    assert.equal(
      sitemapXml.includes(article.slug),
      false,
      `${article.slug} must not appear in public XML sitemap while pending approval`
    );
  }
});

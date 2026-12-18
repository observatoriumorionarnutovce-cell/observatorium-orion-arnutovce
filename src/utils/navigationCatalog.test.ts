import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_NAV_SEARCH_TARGETS,
  buildBreadcrumbs,
  getAdjacentFlowPages,
  getPageSeoMetadata,
  NAV_PAGE_CATALOG,
  normalizeNavText,
  ORDERED_FLOW_PAGES,
  SKY_SUBSECTION_LABELS,
  searchNavigationTargets,
} from './navigationCatalog';
import { SkySubSection } from '../types/navigation';
import { buildAppHash, parseAppLocation } from './appRouting';

test('Navigation Catalog: every page and search target has valid non-empty metadata and round-trips hash routing', () => {
  assert.equal(ORDERED_FLOW_PAGES.length, 6);
  assert.deepEqual(ORDERED_FLOW_PAGES, [
    'domov',
    'aktualne-na-oblohe',
    'encyklopedia',
    'magazin',
    'o-nas',
    'kontakt',
  ]);
  assert.ok(NAV_PAGE_CATALOG.length >= 10);
  for (const target of ALL_NAV_SEARCH_TARGETS) {
    assert.ok(target.label.trim().length > 0, `Empty label for ${target.id}`);
    assert.ok(target.description.trim().length > 0, `Empty desc for ${target.id}`);
    if (target.kind !== 'action') {
      assert.ok(target.page, `Missing page on non-action target ${target.id}`);
      const hash = buildAppHash(target.page, target.options);
      const parsed = parseAppLocation(hash);
      assert.equal(parsed.page, target.page);
    }
  }
});

test('Navigation Search: finds Slovak pages & sub-sections regardless of diacritics', () => {
  assert.equal(normalizeNavText('Svetelné znečistenie'), 'svetelne znecistenie');

  const planety = searchNavigationTargets('planety');
  assert.ok(
    planety.some(
      (r) =>
        r.page === 'aktualne-na-oblohe' && r.options?.skySection === 'planety'
    )
  );

  const bresser = searchNavigationTargets('Bresser');
  assert.equal(bresser[0]?.page, 'o-nas');
  assert.equal(bresser[0]?.options?.anchor, 'technika-observatoria');

  const znecistenie = searchNavigationTargets('znecistenie');
  assert.ok(
    znecistenie.some(
      (r) =>
        r.page === 'pozorovanie-astrofotografia' &&
        r.options?.observingSection === 'svetelne-znecistenie'
    )
  );

  const defaults = searchNavigationTargets('   ');
  assert.ok(defaults.length >= 6);
});

test('Breadcrumbs: builds clickable multi-level hierarchies for deep sub-routes', () => {
  assert.deepEqual(buildBreadcrumbs({ currentPage: 'domov' }), [
    { label: 'Domov', isCurrent: true },
  ]);

  const skyTrail = buildBreadcrumbs({
    currentPage: 'aktualne-na-oblohe',
    skySection: 'planety',
  });
  assert.equal(skyTrail.length, 3);
  assert.equal(skyTrail[0]?.page, 'domov');
  assert.equal(skyTrail[1]?.page, 'aktualne-na-oblohe');
  assert.equal(skyTrail[2]?.label, 'Planéty');
  assert.equal(skyTrail[2]?.isCurrent, true);

  const magArticleTrail = buildBreadcrumbs({
    currentPage: 'magazin',
    magazineView: 'article',
    magazineCategoryTitle: 'Hmloviny a galaxie',
    magazineCategorySlug: 'hmloviny-a-galaxie',
    magazineArticleTitle: 'M42 v Orióne',
  });
  assert.equal(magArticleTrail.length, 4);
  assert.equal(magArticleTrail[1]?.page, 'magazin');
  assert.equal(magArticleTrail[2]?.options?.magazineView, 'category');
  assert.equal(magArticleTrail[3]?.label, 'M42 v Orióne');
});

test('Adjacent Flow Pages: forms continuous guided tour without dead ends across main pages', () => {
  const first = getAdjacentFlowPages(ORDERED_FLOW_PAGES[0]);
  assert.equal(first.prev, undefined);
  assert.equal(first.next?.id, ORDERED_FLOW_PAGES[1]);

  const middle = getAdjacentFlowPages('encyklopedia');
  assert.equal(middle.prev?.id, 'aktualne-na-oblohe');
  assert.equal(middle.next?.id, 'magazin');

  const last = getAdjacentFlowPages(ORDERED_FLOW_PAGES[ORDERED_FLOW_PAGES.length - 1]);
  assert.equal(last.next, undefined);
  assert.ok(last.prev);
});

test('SEO Metadata: generates unique non-empty title and description for every Obloha dnes subpage and major route', () => {
  const skySections = Object.keys(SKY_SUBSECTION_LABELS) as SkySubSection[];
  assert.equal(skySections.length, 10);

  const titles = new Set<string>();
  const descriptions = new Set<string>();

  for (const sec of skySections) {
    const seo = getPageSeoMetadata({ currentPage: 'aktualne-na-oblohe', skySection: sec });
    assert.ok(seo.title.includes(SKY_SUBSECTION_LABELS[sec].label));
    assert.ok(seo.description.length > 25);
    assert.equal(titles.has(seo.title), false, `Duplicate SEO title: ${seo.title}`);
    assert.equal(descriptions.has(seo.description), false, `Duplicate SEO desc: ${seo.description}`);
    titles.add(seo.title);
    descriptions.add(seo.description);
  }

  for (const page of ORDERED_FLOW_PAGES) {
    const seo = getPageSeoMetadata({ currentPage: page });
    assert.ok(seo.title.length > 5);
    assert.ok(seo.description.length > 20);
  }
});

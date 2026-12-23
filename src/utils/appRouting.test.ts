import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { buildAppHash, parseAppLocation } from './appRouting';
import { searchNavigationTargets } from './navigationCatalog';
import {
  ENCYCLOPEDIA_ARTICLES,
  resolveEncyclopediaArticleId,
} from '../data/encyclopediaDatabase';
import { COSMIC_RECORDS } from '../data/communityData';
import { STATIC_MAGAZINE_EVENTS, INITIAL_MAGAZINE_ARTICLES } from '../data/magazineData';
import { SKY_TONIGHT_OBJECTS } from '../data/observatoryData';
import { PLANNER_TARGET_OPTIONS } from '../data/observingData';

test('App Routing: round-trips buildAppHash and parseAppLocation across all sub-routes', () => {
  const topPages = [
    'domov',
    'aktualne-na-oblohe',
    'orion-universe',
    'encyklopedia',
    'magazin',
    'o-nas',
    'kontakt',
    'pozorovanie-astrofotografia',
    'pravidla',
  ] as const;

  for (const p of topPages) {
    const hash = buildAppHash(p);
    assert.equal(hash, `#${p}`);
    assert.equal(parseAppLocation(hash).page, p);
  }

  // Legacy redirects cleanly route into unified sections
  assert.deepEqual(parseAppLocation('#stellarium'), {
    page: 'aktualne-na-oblohe',
    skySection: 'mapa-oblohy',
  });
  assert.deepEqual(parseAppLocation('#planetarium'), {
    page: 'aktualne-na-oblohe',
    skySection: 'mapa-oblohy',
  });
  assert.deepEqual(parseAppLocation('#program'), {
    page: 'aktualne-na-oblohe',
    skySection: 'astronomicky-kalendar',
  });
  assert.deepEqual(parseAppLocation('#technika'), {
    page: 'o-nas',
    anchor: 'technika-observatoria',
  });
  assert.deepEqual(parseAppLocation('#komunita'), { page: 'domov' });
  assert.deepEqual(parseAppLocation('#komunita-profilov'), { page: 'domov' });
  assert.deepEqual(parseAppLocation('#galeria'), { page: 'domov' });
  assert.deepEqual(parseAppLocation('#orion-ai'), { page: 'domov' });
  assert.deepEqual(parseAppLocation('#ai'), { page: 'domov' });
  assert.deepEqual(parseAppLocation('#objekt-dna'), {
    page: 'aktualne-na-oblohe',
    skySection: 'prehlad',
    anchor: 'objekt-dna',
  });
  assert.deepEqual(parseAppLocation('#objekt'), {
    page: 'aktualne-na-oblohe',
    skySection: 'prehlad',
    anchor: 'objekt-dna',
  });

  // Legacy rezervacie alias -> kontakt
  assert.equal(buildAppHash('rezervacie' as never), '#kontakt');
  assert.deepEqual(parseAppLocation('#rezervacie'), { page: 'kontakt' });

  // Encyclopedia deep links
  const encArticleHash = buildAppHash('encyklopedia', { encyclopediaArticleId: 'm42-orion' });
  assert.equal(encArticleHash, '#encyklopedia/clanok/m42-orion');
  assert.deepEqual(parseAppLocation(encArticleHash), {
    page: 'encyklopedia',
    encyclopediaArticleId: 'm42-orion',
  });

  const encCatHash = buildAppHash('encyklopedia', { encyclopediaCategory: 'planety' });
  assert.equal(encCatHash, '#encyklopedia/kategoria/planety');
  assert.deepEqual(parseAppLocation(encCatHash), {
    page: 'encyklopedia',
    encyclopediaCategory: 'planety',
    encyclopediaHubMode: 'catalog',
  });

  assert.equal(buildAppHash('encyklopedia', { encyclopediaHubMode: 'atlas' }), '#encyklopedia/atlas');
  assert.deepEqual(parseAppLocation('#encyklopedia/atlas'), {
    page: 'encyklopedia',
    encyclopediaHubMode: 'atlas',
  });

  assert.equal(buildAppHash('encyklopedia', { encyclopediaHubMode: 'science' }), '#encyklopedia/veda');
  assert.deepEqual(parseAppLocation('#encyklopedia/veda'), {
    page: 'encyklopedia',
    encyclopediaHubMode: 'science',
  });

  // Sky sub-sections & object focus
  const skyHash = buildAppHash('aktualne-na-oblohe', { skySection: 'astronomicky-kalendar' });
  assert.equal(skyHash, '#aktualne-na-oblohe/astronomicky-kalendar');
  assert.deepEqual(parseAppLocation(skyHash), {
    page: 'aktualne-na-oblohe',
    skySection: 'astronomicky-kalendar',
  });

  // Legacy sky subsection redirects & friendly Slovak aliases
  assert.deepEqual(parseAppLocation('#aktualne-na-oblohe/kalendar'), {
    page: 'aktualne-na-oblohe',
    skySection: 'astronomicky-kalendar',
  });
  assert.deepEqual(parseAppLocation('#aktualne-na-oblohe/podmienky-pocasie'), {
    page: 'aktualne-na-oblohe',
    skySection: 'pozorovacie-podmienky',
  });
  assert.deepEqual(parseAppLocation('#aktualne-na-oblohe/planety-mesiac'), {
    page: 'aktualne-na-oblohe',
    skySection: 'planety',
  });
  assert.deepEqual(parseAppLocation('#aktualne-na-oblohe/hviezdy-suhvezdia'), {
    page: 'aktualne-na-oblohe',
    skySection: 'suhvezdia',
  });
  assert.deepEqual(parseAppLocation('#aktualne-na-oblohe/kde-pozorovat'), {
    page: 'pozorovanie-astrofotografia',
    observingSection: 'lokality',
  });

  // Friendly top-level aliases
  assert.deepEqual(parseAppLocation('#obloha-dnes'), { page: 'aktualne-na-oblohe' });
  assert.deepEqual(parseAppLocation('#pozorovanie'), { page: 'pozorovanie-astrofotografia' });
  assert.deepEqual(parseAppLocation('#pravidla-navstevy'), { page: 'pravidla' });
  assert.deepEqual(parseAppLocation('#interaktivna-mapa'), {
    page: 'aktualne-na-oblohe',
    skySection: 'mapa-oblohy',
  });

  const skyObjHash = buildAppHash('aktualne-na-oblohe', { skyTargetArticleId: 'm42-orion' });
  assert.equal(skyObjHash, '#aktualne-na-oblohe?objekt=m42-orion');
  assert.deepEqual(parseAppLocation(skyObjHash), {
    page: 'aktualne-na-oblohe',
    skyTargetArticleId: 'm42-orion',
  });

  // Observing sub-sections; removed Community / Academy routes fall back to domov
  assert.deepEqual(
    parseAppLocation(buildAppHash('pozorovanie-astrofotografia', { observingSection: 'planovac' })),
    { page: 'pozorovanie-astrofotografia', observingSection: 'planovac' }
  );
  assert.deepEqual(parseAppLocation('#komunita/vyzvy'), { page: 'domov' });
  assert.deepEqual(parseAppLocation('#orion-academy'), { page: 'domov' });
  assert.deepEqual(parseAppLocation('#akademia'), { page: 'domov' });
  assert.deepEqual(parseAppLocation('#lesson-detail/15'), { page: 'domov' });

  // Contact with program prefill
  const contactProgHash = buildAppHash('kontakt', { program: 'Keď sa zotmie' });
  assert.deepEqual(parseAppLocation(contactProgHash), {
    page: 'kontakt',
    program: 'Keď sa zotmie',
  });

  // Magazin sub-routes
  assert.deepEqual(
    parseAppLocation(
      buildAppHash('magazin', { magazineView: 'article', magazineSlug: 'hmlovina-orion-m42' })
    ),
    { page: 'magazin', magazineView: 'article', magazineSlug: 'hmlovina-orion-m42' }
  );
  assert.deepEqual(
    parseAppLocation(
      buildAppHash('magazin', {
        magazineView: 'category',
        magazineCategorySlug: 'hmloviny-a-galaxie',
      })
    ),
    { page: 'magazin', magazineView: 'category', magazineCategorySlug: 'hmloviny-a-galaxie' }
  );
  assert.deepEqual(parseAppLocation(buildAppHash('magazin', { magazineView: 'events' })), {
    page: 'magazin',
    magazineView: 'events',
  });
});

test('Internal Cross-References: all Encyclopedia, Sky, Magazine, Observing, and Community IDs resolve', () => {
  const validIds = new Set(ENCYCLOPEDIA_ARTICLES.map((a) => a.id));
  assert.ok(validIds.size >= 1000);

  for (const obj of SKY_TONIGHT_OBJECTS) {
    const resolved = resolveEncyclopediaArticleId(obj.id);
    assert.ok(validIds.has(resolved), `Sky object ${obj.id} resolved to missing ${resolved}`);
  }

  for (const rec of COSMIC_RECORDS) {
    if (rec.linkedArticleId) {
      const resolved = resolveEncyclopediaArticleId(rec.linkedArticleId);
      assert.ok(validIds.has(resolved), `Cosmic record ${rec.id} resolved to missing ${resolved}`);
    }
  }

  for (const ev of STATIC_MAGAZINE_EVENTS) {
    if (ev.skyTargetArticleId) {
      const resolved = resolveEncyclopediaArticleId(ev.skyTargetArticleId);
      assert.ok(validIds.has(resolved), `Event ${ev.id} resolved to missing ${resolved}`);
    }
  }

  for (const target of PLANNER_TARGET_OPTIONS) {
    if (target.linkedArticleId) {
      const resolved = resolveEncyclopediaArticleId(target.linkedArticleId);
      assert.ok(validIds.has(resolved), `Planner target ${target.name} resolved to missing ${resolved}`);
    }
  }

  for (const art of INITIAL_MAGAZINE_ARTICLES) {
    for (const evSlug of art.linkedEventSlugs || []) {
      assert.ok(
        STATIC_MAGAZINE_EVENTS.some((ev) => ev.slug === evSlug),
        `Magazine article ${art.id} has missing linked event ${evSlug}`
      );
    }
    for (const block of art.multimedia || []) {
      if (block.targetObjectId) {
        const resolved = resolveEncyclopediaArticleId(block.targetObjectId);
        assert.ok(
          validIds.has(resolved),
          `Magazine article ${art.id} multimedia block target ${block.targetObjectId} resolved to missing ${resolved}`
        );
      }
    }
  }
});

test('Link Hygiene: no dead href="#" links or obsolete broken external astronomy URLs in src', () => {
  const srcRoot = path.resolve(process.cwd(), 'src');
  const obsoletePatterns = [
    'esa.int/Science_Exploration',
    'simbad.cds.unistra.fr/simbad/sim-id',
    'hubblesite.org/newscenter',
    'www.iau.org/public/themes',
  ];

  const walk = (dir: string): string[] => {
    const out: string[] = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) out.push(...walk(full));
      else if (/\.(ts|tsx)$/.test(entry.name) && !entry.name.endsWith('.test.ts')) out.push(full);
    }
    return out;
  };

  for (const file of walk(srcRoot)) {
    const content = fs.readFileSync(file, 'utf8');
    for (const pat of obsoletePatterns) {
      assert.equal(
        content.includes(pat),
        false,
        `Obsolete broken external URL "${pat}" found in ${path.relative(process.cwd(), file)}`
      );
    }
    assert.equal(
      /href=["']#?["']/.test(content),
      false,
      `Dead empty/hash href found in ${path.relative(process.cwd(), file)}`
    );
  }

  // Verify deleted pages stay removed and DomovPage has no newsletter form
  assert.equal(fs.existsSync(path.resolve(srcRoot, 'pages/KomunitaPage.tsx')), false);
  assert.equal(fs.existsSync(path.resolve(srcRoot, 'pages/ProgramPage.tsx')), false);
  assert.equal(fs.existsSync(path.resolve(srcRoot, 'pages/TechnikaPage.tsx')), false);
  assert.equal(fs.existsSync(path.resolve(srcRoot, 'pages/PlanetariumPage.tsx')), false);
  assert.equal(fs.existsSync(path.resolve(srcRoot, 'pages/GaleriaPage.tsx')), false);
  assert.equal(fs.existsSync(path.resolve(srcRoot, 'pages/OrionAiPage.tsx')), false);
  const domovSrc = fs.readFileSync(path.resolve(srcRoot, 'pages/DomovPage.tsx'), 'utf8');
  assert.equal(/newsletter/i.test(domovSrc), false, 'DomovPage must not include newsletter UI');
});

test('Orion Universe is publicly deactivated and restricted to Administration only', () => {
  assert.deepEqual(parseAppLocation('#admin'), { page: 'magazin', magazineView: 'admin' });
  assert.deepEqual(parseAppLocation('#administracia'), { page: 'magazin', magazineView: 'admin' });

  // Hidden from public quick search & curated defaults
  const publicSearchHits = [
    ...searchNavigationTargets('orion universe', 20),
    ...searchNavigationTargets('', 20),
  ];
  assert.equal(
    publicSearchHits.some((t) => t.page === 'orion-universe'),
    false,
    'Public quick navigation must not expose orion-universe'
  );

  const srcRoot = path.resolve(process.cwd(), 'src');
  const headerSrc = fs.readFileSync(path.resolve(srcRoot, 'components/Header.tsx'), 'utf8');
  const footerSrc = fs.readFileSync(path.resolve(srcRoot, 'components/Footer.tsx'), 'utf8');
  const appSrc = fs.readFileSync(path.resolve(srcRoot, 'App.tsx'), 'utf8');
  const adminSrc = fs.readFileSync(path.resolve(srcRoot, 'components/magazine/MagazineAdminPanel.tsx'), 'utf8');

  assert.equal(headerSrc.includes("page: 'orion-universe'"), false, 'Header must not link to orion-universe');
  assert.equal(footerSrc.includes("id: 'orion-universe'"), false, 'Footer must not link to orion-universe');
  assert.equal(appSrc.includes('<OrionUniversePage'), false, 'App.tsx must not render OrionUniversePage publicly');
  assert.match(appSrc, /Orion Universe je dostupný iba v administrácii/);
  assert.match(adminSrc, /18\. Orion Universe \(3D\)/);
  assert.match(adminSrc, /<OrionUniversePage/);
  assert.match(adminSrc, /embeddedInAdmin=\{true\}/);
});


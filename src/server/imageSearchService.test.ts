import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildAstronomicalImageQueries,
  isAcceptableWikimediaLicense,
  isAllowedAstronomicalHost,
  isSafeAllowedAstronomicalUrl,
  searchAstronomicalImages,
  stripHtmlTags,
} from './imageSearchService';

test('buildAstronomicalImageQueries translates Slovak astronomy terms and prioritizes Gemini queries', () => {
  const queries = buildAstronomicalImageQueries({
    title: 'Veľká hmlovina v Orióne (M42) a vznik hviezd',
    astronomicalObjects: ['M42', 'NGC 1976'],
    imageSearchQueries: ['Orion Nebula M42 Hubble', 'Trapezium cluster Orion'],
  });

  assert.ok(queries.length >= 2 && queries.length <= 4);
  assert.equal(queries[0], 'Orion Nebula M42 Hubble');
  assert.ok(queries.some((q) => q.includes('M42')));
});

test('isAllowedAstronomicalHost and isSafeAllowedAstronomicalUrl enforce strict HTTPS allowlist and block SSRF targets', () => {
  assert.equal(isAllowedAstronomicalHost('images-api.nasa.gov'), true);
  assert.equal(isAllowedAstronomicalHost('upload.wikimedia.org'), true);
  assert.equal(isAllowedAstronomicalHost('cdn.eso.org'), true);

  assert.equal(isAllowedAstronomicalHost('localhost'), false);
  assert.equal(isAllowedAstronomicalHost('127.0.0.1'), false);
  assert.equal(isAllowedAstronomicalHost('169.254.169.254'), false);
  assert.equal(isAllowedAstronomicalHost('metadata.google.internal'), false);
  assert.equal(isAllowedAstronomicalHost('evil.example.com'), false);

  assert.equal(isSafeAllowedAstronomicalUrl('http://images-api.nasa.gov/search'), false);
  assert.equal(isSafeAllowedAstronomicalUrl('javascript:alert(1)'), false);
  assert.equal(isSafeAllowedAstronomicalUrl('https://127.0.0.1/img.jpg'), false);
  assert.equal(isSafeAllowedAstronomicalUrl('https://upload.wikimedia.org/wikipedia/commons/a/a0/Test.jpg'), true);
});

test('isAcceptableWikimediaLicense accepts open science licenses and rejects non-free, NC, ND, or unknown licenses', () => {
  assert.equal(isAcceptableWikimediaLicense('CC BY 4.0', 'True').acceptable, true);
  assert.equal(isAcceptableWikimediaLicense('CC BY-SA 4.0', 'True').acceptable, true);
  assert.equal(isAcceptableWikimediaLicense('Public domain', 'False').acceptable, true);
  assert.equal(isAcceptableWikimediaLicense('CC0', 'False').acceptable, true);

  assert.equal(isAcceptableWikimediaLicense('CC BY-NC 4.0', 'True').acceptable, false);
  assert.equal(isAcceptableWikimediaLicense('CC BY-ND 4.0', 'True').acceptable, false);
  assert.equal(isAcceptableWikimediaLicense('Copyrighted', 'True').acceptable, false);
  assert.equal(isAcceptableWikimediaLicense('Fair use', 'True').acceptable, false);
  assert.equal(isAcceptableWikimediaLicense('', 'True').acceptable, false);
});

test('stripHtmlTags safely removes markup and entities from Wikimedia metadata', () => {
  const cleaned = stripHtmlTags('<a href="https://example.com">ESO/M. Kornmesser</a> &amp; NASA');
  assert.equal(cleaned, 'ESO/M. Kornmesser & NASA');
});

test('searchAstronomicalImages returns empty result without fake placeholders when external fetch fails or returns empty', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async () =>
    new Response(JSON.stringify({ collection: { items: [] }, query: { pages: {} } }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })) as typeof fetch;

  try {
    const result = await searchAstronomicalImages({
      title: 'Neexistujúci astronomický objekt XYZ-99999',
      imageSearchQueries: ['Nonexistent XYZ-99999'],
    });
    assert.equal(result.hero, null);
    assert.deepEqual(result.gallery, []);
    assert.equal(result.status.attempted, true);
    assert.equal(result.status.foundCount, 0);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('searchAstronomicalImages parses, filters SVG/low-res/non-free, verifies live reachability, and attaches full licensing metadata', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input.toString();
    if (init?.method === 'HEAD') {
      return new Response(null, {
        status: 200,
        headers: { 'Content-Type': 'image/jpeg' },
      });
    }
    if (url.includes('images-api.nasa.gov')) {
      return new Response(
        JSON.stringify({
          collection: {
            items: [
              {
                data: [
                  {
                    nasa_id: 'PIA03606',
                    title: 'Crab Nebula M1 Composite Image',
                    description: 'Chandra and Hubble composite image of the Crab Nebula supernova remnant M1.',
                    center: 'JPL',
                    photographer: 'NASA/CXC/SAO & NASA/STScI',
                    keywords: ['Crab Nebula', 'M1'],
                  },
                ],
                links: [
                  {
                    rel: 'preview',
                    render: 'image',
                    href: 'https://images-assets.nasa.gov/image/PIA03606/PIA03606~thumb.jpg',
                  },
                ],
              },
            ],
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }
    if (url.includes('commons.wikimedia.org')) {
      return new Response(
        JSON.stringify({
          query: {
            pages: {
              '1': {
                title: 'File:Crab_Nebula_Hubble.jpg',
                imageinfo: [
                  {
                    url: 'https://upload.wikimedia.org/wikipedia/commons/0/00/Crab_Nebula.jpg',
                    thumburl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/00/Crab_Nebula.jpg/1600px-Crab_Nebula.jpg',
                    descriptionurl: 'https://commons.wikimedia.org/wiki/File:Crab_Nebula_Hubble.jpg',
                    width: 3864,
                    height: 3864,
                    mime: 'image/jpeg',
                    extmetadata: {
                      LicenseShortName: { value: 'Public domain' },
                      Artist: { value: 'NASA, ESA, J. Hester and A. Loll (Arizona State University)' },
                      ImageDescription: { value: 'Hubble Space Telescope mosaic of the Crab Nebula (M1).' },
                    },
                  },
                ],
              },
              '2': {
                title: 'File:Crab_Nebula_ESO_VLT.jpg',
                imageinfo: [
                  {
                    url: 'https://upload.wikimedia.org/wikipedia/commons/1/11/Crab_ESO.jpg',
                    descriptionurl: 'https://commons.wikimedia.org/wiki/File:Crab_Nebula_ESO_VLT.jpg',
                    width: 1400,
                    height: 1100,
                    mime: 'image/jpeg',
                    extmetadata: {
                      LicenseShortName: { value: 'CC BY 4.0' },
                      LicenseUrl: { value: 'https://creativecommons.org/licenses/by/4.0' },
                      Artist: { value: '<a href="https://www.eso.org">ESO</a>' },
                      ImageDescription: { value: 'Crab Nebula observed by ESO Very Large Telescope.' },
                    },
                  },
                ],
              },
              '3': {
                // Must be rejected: SVG format
                title: 'File:Crab_Nebula_Diagram.svg',
                imageinfo: [
                  {
                    url: 'https://upload.wikimedia.org/wikipedia/commons/2/22/Crab.svg',
                    descriptionurl: 'https://commons.wikimedia.org/wiki/File:Crab_Nebula_Diagram.svg',
                    width: 1200,
                    height: 900,
                    mime: 'image/svg+xml',
                    extmetadata: { LicenseShortName: { value: 'CC0' } },
                  },
                ],
              },
              '4': {
                // Must be rejected: low resolution
                title: 'File:Crab_Small.jpg',
                imageinfo: [
                  {
                    url: 'https://upload.wikimedia.org/wikipedia/commons/3/33/Crab_Small.jpg',
                    descriptionurl: 'https://commons.wikimedia.org/wiki/File:Crab_Small.jpg',
                    width: 320,
                    height: 240,
                    mime: 'image/jpeg',
                    extmetadata: { LicenseShortName: { value: 'CC BY 4.0' } },
                  },
                ],
              },
              '5': {
                // Must be rejected: restrictive NC license
                title: 'File:Crab_NonCommercial.jpg',
                imageinfo: [
                  {
                    url: 'https://upload.wikimedia.org/wikipedia/commons/4/44/Crab_NC.jpg',
                    descriptionurl: 'https://commons.wikimedia.org/wiki/File:Crab_NonCommercial.jpg',
                    width: 1200,
                    height: 900,
                    mime: 'image/jpeg',
                    extmetadata: { LicenseShortName: { value: 'CC BY-NC 4.0' } },
                  },
                ],
              },
            },
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }
    return new Response(null, { status: 404 });
  }) as typeof fetch;

  try {
    const result = await searchAstronomicalImages({
      title: 'Krabia hmlovina M1',
      astronomicalObjects: ['M1', 'Crab Nebula'],
      imageSearchQueries: ['Crab Nebula M1'],
      preferredOrganization: 'ESO',
    });

    assert.ok(result.hero);
    assert.equal(result.gallery.length, 2);
    assert.equal(result.candidates.length, 3);
    assert.ok(result.hero.url.startsWith('https://'));
    assert.ok(result.hero.sourcePageUrl.startsWith('https://'));
    assert.ok(result.hero.license.length > 0);
    assert.ok(result.hero.attribution.length > 0);
    assert.ok(result.hero.author.length > 0);
    assert.equal(
      result.candidates.some((c) => c.url.includes('.svg') || c.url.includes('Small') || c.url.includes('_NC')),
      false
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

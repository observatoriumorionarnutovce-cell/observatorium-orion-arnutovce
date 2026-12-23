import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { BRAND_ASSET_MATRIX, buildBrandLogoSvg, buildFaviconSvg } from './orionBrandSvg';

const ROOT_DIR = process.cwd();

test('brand SVG builders produce exact identity spelling without extra slogans', () => {
  const verticalDarkBg = buildBrandLogoSvg('vertical', 'light-on-dark');
  const horizontalLightBg = buildBrandLogoSvg('horizontal', 'dark-on-light');
  const symbolMono = buildBrandLogoSvg('symbol', 'mono-light');
  const favicon = buildFaviconSvg();

  assert.match(verticalDarkBg, /OBSERVATÓRIUM ORION/);
  assert.match(verticalDarkBg, /ARNUTOVCE/);
  assert.match(horizontalLightBg, /OBSERVATÓRIUM ORION/);
  assert.match(horizontalLightBg, /ARNUTOVCE/);
  assert.doesNotMatch(symbolMono, /OBSERVATÓRIUM ORION/);
  assert.match(favicon, /<svg /);
});

test('all brand logo variants exist in SVG, transparent PNG, and WebP formats', () => {
  const brandDir = path.join(ROOT_DIR, 'public', 'brand');
  const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

  for (const variant of BRAND_ASSET_MATRIX) {
    const svgPath = path.join(brandDir, `${variant.filename}.svg`);
    const pngPath = path.join(brandDir, `${variant.filename}.png`);
    const webpPath = path.join(brandDir, `${variant.filename}.webp`);

    assert.ok(fs.existsSync(svgPath), `Missing SVG: ${svgPath}`);
    assert.ok(fs.existsSync(pngPath), `Missing PNG: ${pngPath}`);
    assert.ok(fs.existsSync(webpPath), `Missing WebP: ${webpPath}`);

    const svg = fs.readFileSync(svgPath, 'utf8');
    assert.ok(svg.includes('<svg'), `${variant.filename}.svg invalid`);
    if (variant.layout !== 'symbol') {
      assert.ok(svg.includes('OBSERVATÓRIUM ORION'), `${variant.filename}.svg missing title`);
      assert.ok(svg.includes('ARNUTOVCE'), `${variant.filename}.svg missing location`);
    }

    const pngBuf = fs.readFileSync(pngPath);
    assert.ok(pngBuf.subarray(0, 8).equals(pngMagic), `${variant.filename}.png invalid PNG magic`);
    // Color type byte in IHDR at offset 25: 6 = RGBA (transparent alpha channel)
    assert.equal(pngBuf[25], 6, `${variant.filename}.png must have alpha transparency (RGBA color type 6)`);

    const webpBuf = fs.readFileSync(webpPath);
    assert.equal(webpBuf.subarray(0, 4).toString('ascii'), 'RIFF', `${variant.filename}.webp invalid RIFF header`);
    assert.equal(webpBuf.subarray(8, 12).toString('ascii'), 'WEBP', `${variant.filename}.webp invalid WEBP signature`);
  }
});

test('favicon, touch icon, app icons, and web manifest exist cleanly and legacy JPEG is removed', () => {
  const requiredPublicIcons = [
    'favicon.svg',
    'favicon-16x16.png',
    'favicon-32x32.png',
    'apple-touch-icon.png',
    'icon-192.png',
    'icon-512.png',
    'manifest.webmanifest',
  ];

  for (const rel of requiredPublicIcons) {
    const full = path.join(ROOT_DIR, 'public', rel);
    assert.ok(fs.existsSync(full), `Missing icon/manifest: public/${rel}`);
    assert.ok(fs.statSync(full).size > 100, `Empty icon/manifest: public/${rel}`);
  }

  const oldLogoPath = path.join(ROOT_DIR, 'src', 'assets', 'images', 'orion_logo_1796327857050.jpg');
  assert.equal(fs.existsSync(oldLogoPath), false, 'Legacy JPEG logo file should be removed');

  const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
  assert.match(indexHtml, /href="\.\/favicon\.svg"/);
  assert.match(indexHtml, /href="\.\/apple-touch-icon\.png"/);
  assert.doesNotMatch(indexHtml, /orion_logo_1796327857050/);

  const observatoryData = fs.readFileSync(
    path.join(ROOT_DIR, 'src', 'data', 'observatoryData.ts'),
    'utf8'
  );
  assert.doesNotMatch(observatoryData, /orion_logo_1796327857050/);
});

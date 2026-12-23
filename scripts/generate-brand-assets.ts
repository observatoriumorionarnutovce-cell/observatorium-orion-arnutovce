import fs from 'fs';
import path from 'path';
import {
  BRAND_ASSET_MATRIX,
  buildBrandLogoSvg,
  buildFaviconSvg,
} from '../src/utils/orionBrandSvg';

const ROOT_DIR = process.cwd();
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const BRAND_DIR = path.join(PUBLIC_DIR, 'brand');

fs.mkdirSync(BRAND_DIR, { recursive: true });

for (const item of BRAND_ASSET_MATRIX) {
  const svgContent = buildBrandLogoSvg(item.layout, item.tone, {
    idPrefix: `orion-${item.key}`,
    compactStroke: item.layout === 'symbol',
  });
  fs.writeFileSync(
    path.join(BRAND_DIR, `${item.filename}.svg`),
    svgContent,
    'utf8'
  );
}

// Favicon SVG in /public/favicon.svg and /public/brand/orion-favicon.svg
const faviconSvg = buildFaviconSvg('orion-favicon');
fs.writeFileSync(path.join(PUBLIC_DIR, 'favicon.svg'), faviconSvg, 'utf8');
fs.writeFileSync(path.join(BRAND_DIR, 'orion-favicon.svg'), faviconSvg, 'utf8');

// Web App Manifest
const manifest = {
  id: './',
  name: 'Observatórium Orion · Arnutovce',
  short_name: 'Orion',
  description:
    'Amatérske observatórium, astronomická encyklopédia a virtuálne planetárium v Arnutovciach na Spiši.',
  start_url: './',
  scope: './',
  display: 'standalone',
  theme_color: '#060913',
  background_color: '#060913',
  icons: [
    {
      src: './icon-192.png',
      sizes: '192x192',
      type: 'image/png',
      purpose: 'any',
    },
    {
      src: './icon-512.png',
      sizes: '512x512',
      type: 'image/png',
      purpose: 'any',
    },
    {
      src: './favicon.svg',
      sizes: 'any',
      type: 'image/svg+xml',
      purpose: 'any',
    },
  ],
};

fs.writeFileSync(
  path.join(PUBLIC_DIR, 'manifest.webmanifest'),
  JSON.stringify(manifest, null, 2) + '\n',
  'utf8'
);

console.log(
  `Generated ${BRAND_ASSET_MATRIX.length} brand SVGs + favicon.svg + manifest.webmanifest.`
);

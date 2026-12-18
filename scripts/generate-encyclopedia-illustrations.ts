import fs from 'node:fs';
import path from 'node:path';
import { ENCYCLOPEDIA_ARTICLES } from '../src/data/encyclopediaDatabase';
import { VERIFIED_ENCYCLOPEDIA_MEDIA } from '../src/data/encyclopediaVerifiedMedia';
import { buildArticleSvg } from '../src/utils/encyclopediaSvgGenerator';

function readOutDirFlag(): string {
  const args = process.argv.slice(2);
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--out' && i + 1 < args.length) {
      return args[i + 1];
    }
    if (args[i].startsWith('--out=')) {
      return args[i].slice('--out='.length);
    }
  }
  return 'public/images/illustrations/obj';
}

const outDir = path.resolve(process.cwd(), readOutDirFlag());
fs.mkdirSync(outDir, { recursive: true });

let generatedCount = 0;
let skippedVerified = 0;

for (const article of ENCYCLOPEDIA_ARTICLES) {
  if (VERIFIED_ENCYCLOPEDIA_MEDIA[article.id]) {
    skippedVerified++;
    continue;
  }
  const svgContent = buildArticleSvg(article);
  const filePath = path.join(outDir, `${article.id}.svg`);
  fs.writeFileSync(filePath, svgContent, 'utf8');
  generatedCount++;
}

console.log(
  `Generated ${generatedCount} bespoke scientific SVG illustrations in ${outDir} (preserved ${skippedVerified} existing verified/illustrated entries).`
);

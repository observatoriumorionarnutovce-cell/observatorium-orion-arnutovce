import { analyzeImageFile, ImageMetricsResult } from './imageAnalyzer';
import { ParsedDataSummary, parseAstronomicalDataText } from './orionAiKnowledge';

export interface PreparedImageAttachment {
  fileName: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  base64: string;
  dataUrl: string;
  metrics: ImageMetricsResult;
}

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export async function prepareImageAttachment(file: File): Promise<PreparedImageAttachment> {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error('Podporované sú iba obrázky vo formáte JPEG, PNG alebo WebP.');
  }
  if (file.size > 12 * 1024 * 1024) {
    throw new Error('Obrázok je príliš veľký (max. 12 MB).');
  }

  const metrics = await analyzeImageFile(file);

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const img = new Image();
    const objUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objUrl);
      const maxDim = 1024;
      let w = img.width;
      let h = img.height;
      if (w > maxDim || h > maxDim) {
        if (w > h) {
          h = Math.round((h * maxDim) / w);
          w = maxDim;
        } else {
          w = Math.round((w * maxDim) / h);
          h = maxDim;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Nepodarilo sa pripraviť náhľad obrázka.'));
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      resolve(canvas.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => {
      URL.revokeObjectURL(objUrl);
      reject(new Error('Obrázok sa nepodarilo načítať.'));
    };
    img.src = objUrl;
  });

  const base64 = dataUrl.split(',')[1] || '';
  return {
    fileName: file.name,
    mimeType: 'image/jpeg',
    base64,
    dataUrl,
    metrics,
  };
}

export async function prepareDataAttachment(file: File): Promise<ParsedDataSummary> {
  if (file.size > 2 * 1024 * 1024) {
    throw new Error('Dátový súbor je príliš veľký (max. 2 MB).');
  }
  const text = await file.text();
  return parseAstronomicalDataText(text, file.name);
}

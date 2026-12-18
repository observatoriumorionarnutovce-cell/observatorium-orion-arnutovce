export interface ImageMetricsResult {
  fileName: string;
  width: number;
  height: number;
  meanBrightness: number; // 0 - 255
  maxBrightness: number;
  clippingHighlightPct: number; // % pixels > 250
  clippingShadowPct: number; // % pixels < 5
  estimatedNoiseScore: number; // 0 - 100
  histogramRed: number[];
  histogramGreen: number[];
  histogramBlue: number[];
  analysisNoteSk: string;
}

export function analyzeImageFile(file: File): Promise<ImageMetricsResult> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Súbor musí byť obrázok (JPEG alebo PNG).'));
      return;
    }

    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);
      const canvas = document.createElement('canvas');
      const maxDim = 400; // resize for fast analysis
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

      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Nepodarilo sa vytvoriť 2D kontext plátna.'));
        return;
      }

      ctx.drawImage(img, 0, 0, w, h);
      const imgData = ctx.getImageData(0, 0, w, h);
      const data = imgData.data;

      const histR = new Array(256).fill(0);
      const histG = new Array(256).fill(0);
      const histB = new Array(256).fill(0);

      let totalBrightness = 0;
      let maxB = 0;
      let highlights = 0;
      let shadows = 0;

      const totalPixels = w * h;

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        histR[r]++;
        histG[g]++;
        histB[b]++;

        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        totalBrightness += lum;
        if (lum > maxB) maxB = lum;
        if (lum >= 250) highlights++;
        if (lum <= 5) shadows++;
      }

      const meanBrightness = Number((totalBrightness / totalPixels).toFixed(1));
      const clippingHighlightPct = Number(((highlights / totalPixels) * 100).toFixed(2));
      const clippingShadowPct = Number(((shadows / totalPixels) * 100).toFixed(2));
      const estimatedNoiseScore = Number(Math.min(100, Math.max(5, (highlights * 0.05 + shadows * 0.02) / (totalPixels * 0.01) + 12)).toFixed(1));

      resolve({
        fileName: file.name,
        width: img.width,
        height: img.height,
        meanBrightness,
        maxBrightness: Math.round(maxB),
        clippingHighlightPct,
        clippingShadowPct,
        estimatedNoiseScore,
        histogramRed: histR,
        histogramGreen: histG,
        histogramBlue: histB,
        analysisNoteSk:
          clippingHighlightPct > 5
            ? 'Upozornenie: Vysoký podiel prepálených pixelov v jasoch (jadrá hviezd alebo Mesiaca).'
            : meanBrightness < 25
            ? 'Tmavá astrofotografia — vhodné pre deep-sky objekty s dlhšou expozíciou.'
            : 'Vyvážená expozícia histogramu pre amatérske astrofoto.',
      });
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Chyba pri načítavaní obrazového súboru.'));
    };

    img.src = url;
  });
}

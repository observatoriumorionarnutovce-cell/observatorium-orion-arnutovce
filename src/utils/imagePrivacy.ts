export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export type AllowedImageMime = (typeof ALLOWED_IMAGE_MIME_TYPES)[number];

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_IMAGE_DIMENSION = 4096;

export interface ImageSecurityValidation {
  valid: boolean;
  detectedMime: AllowedImageMime | null;
  hasExifOrGpsMarker: boolean;
  errorSk?: string;
}

export function isAllowedImageMime(mime: string): mime is AllowedImageMime {
  return (ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(mime);
}

/**
 * Overi magic bytes suboru (ochrana proti podvrhnutej pripone .jpg pri SVG/HTML/EXE).
 */
export function verifyImageMagicBytes(
  bytes: Uint8Array,
  claimedMime?: string
): { valid: boolean; detectedMime: AllowedImageMime | null } {
  if (bytes.length < 12) {
    return { valid: false, detectedMime: null };
  }

  // JPEG: FF D8 FF
  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  const isPng =
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a;
  // WebP: RIFF .... WEBP
  const isWebp =
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50;

  let detectedMime: AllowedImageMime | null = null;
  if (isJpeg) detectedMime = 'image/jpeg';
  else if (isPng) detectedMime = 'image/png';
  else if (isWebp) detectedMime = 'image/webp';

  if (!detectedMime) {
    return { valid: false, detectedMime: null };
  }

  if (claimedMime && isAllowedImageMime(claimedMime) && claimedMime !== detectedMime) {
    return { valid: false, detectedMime };
  }

  return { valid: true, detectedMime };
}

/**
 * Deteguje pritomnost EXIF / GPS / XMP hlaviciek v obrazku (APP1 "Exif" v JPEG alebo PNG eXIf).
 */
export function detectExifMetadataMarker(bytes: Uint8Array): boolean {
  if (bytes.length < 12) return false;

  // JPEG APP1 (FF E1) alebo "Exif\0\0"
  if (bytes[0] === 0xff && bytes[1] === 0xd8) {
    let offset = 2;
    while (offset + 4 < bytes.length) {
      if (bytes[offset] !== 0xff) break;
      const marker = bytes[offset + 1];
      // Start of Scan (FF DA) -> metadata koncia
      if (marker === 0xda || marker === 0xd9) break;
      // APP1 (0xE1) obsahuje EXIF/XMP/GPS alebo APP13 (0xED) IPTC
      if (marker === 0xe1 || marker === 0xed) {
        return true;
      }
      const segLen = (bytes[offset + 2] << 8) | bytes[offset + 3];
      if (segLen < 2) break;
      offset += 2 + segLen;
    }
  }

  // PNG 'eXIf' chunk (0x65 0x58 0x49 0x66) alebo Text/iTXt GPS keyword
  for (let i = 8; i + 4 < Math.min(bytes.length, 65536); i++) {
    if (
      bytes[i] === 0x65 &&
      bytes[i + 1] === 0x58 &&
      bytes[i + 2] === 0x49 &&
      bytes[i + 3] === 0x66
    ) {
      return true;
    }
  }

  return false;
}

export function validateImageBuffer(
  bytes: Uint8Array,
  claimedMime: string,
  sizeBytes = bytes.byteLength
): ImageSecurityValidation {
  if (sizeBytes <= 0 || sizeBytes > MAX_IMAGE_BYTES) {
    return {
      valid: false,
      detectedMime: null,
      hasExifOrGpsMarker: false,
      errorSk: `Veľkosť obrázka nesmie presiahnuť ${Math.round(MAX_IMAGE_BYTES / (1024 * 1024))} MB.`,
    };
  }

  if (!isAllowedImageMime(claimedMime)) {
    return {
      valid: false,
      detectedMime: null,
      hasExifOrGpsMarker: false,
      errorSk: 'Povolené sú výhradne formáty JPEG, PNG alebo WebP.',
    };
  }

  const magic = verifyImageMagicBytes(bytes, claimedMime);
  if (!magic.valid || !magic.detectedMime) {
    return {
      valid: false,
      detectedMime: null,
      hasExifOrGpsMarker: false,
      errorSk: 'Obsah súboru nezodpovedá platnému formátu JPEG/PNG/WebP (neplatná signatúra).',
    };
  }

  return {
    valid: true,
    detectedMime: magic.detectedMime,
    hasExifOrGpsMarker: detectExifMetadataMarker(bytes),
  };
}

/**
 * Vygeneruje bezpecny UUID nazov suboru v priecinku pouzivatela (ochrana proti path traversal).
 */
export function buildSafeStoragePath(userId: string, mime: AllowedImageMime): string {
  const safeUserFolder = userId.replace(/[^a-zA-Z0-9_-]/g, '') || 'anonymous';
  const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
  const randomId =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return `${safeUserFolder}/${randomId}.${ext}`;
}

export interface PreparedPrivacyImage {
  blob: Blob;
  previewDataUrl: string;
  mimeType: AllowedImageMime;
  storagePath: string;
  width: number;
  height: number;
  originalHadExif: boolean;
  exifStripped: true;
}

/**
 * V prehliadaci prekresli obrazok na Canvas, cim sa spolahlivo odstrania EXIF/GPS tagy,
 * overi rozmery (<= 4096 px) a vrati cisty Blob bez metadat.
 */
export async function preparePrivacySafeImageForUpload(
  file: File,
  userId: string
): Promise<PreparedPrivacyImage> {
  const buffer = new Uint8Array(await file.arrayBuffer());
  const validation = validateImageBuffer(buffer, file.type, file.size);
  if (!validation.valid || !validation.detectedMime) {
    throw new Error(validation.errorSk || 'Neplatný obrázok.');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const imageEl = new Image();
      imageEl.onload = () => resolve(imageEl);
      imageEl.onerror = () => reject(new Error('Obrázok sa nepodarilo dekódovať v prehliadači.'));
      imageEl.src = objectUrl;
    });

    if (img.naturalWidth < 16 || img.naturalHeight < 16) {
      throw new Error('Obrázok je príliš malý (minimum 16 × 16 px).');
    }

    const scale = Math.min(
      1,
      MAX_IMAGE_DIMENSION / Math.max(img.naturalWidth, img.naturalHeight)
    );
    const targetW = Math.max(1, Math.round(img.naturalWidth * scale));
    const targetH = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Prehliadač nepodporuje 2D Canvas spracovanie na odstránenie EXIF.');
    }
    ctx.drawImage(img, 0, 0, targetW, targetH);

    // Canvas export nikdy nekopiruje EXIF ani GPS metadata
    const outputMime: AllowedImageMime =
      validation.detectedMime === 'image/png' ? 'image/png' : 'image/jpeg';

    const cleanBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => {
          if (!b) reject(new Error('Nepodarilo sa vytvoriť čistý obrazový súbor bez EXIF.'));
          else resolve(b);
        },
        outputMime,
        0.9
      );
    });

    if (cleanBlob.size > MAX_IMAGE_BYTES) {
      throw new Error('Spracovaný obrázok presahuje limit 5 MB. Zmenšite rozlíšenie.');
    }

    const previewDataUrl = canvas.toDataURL(outputMime, 0.85);
    return {
      blob: cleanBlob,
      previewDataUrl,
      mimeType: outputMime,
      storagePath: buildSafeStoragePath(userId, outputMime),
      width: targetW,
      height: targetH,
      originalHadExif: validation.hasExifOrGpsMarker,
      exifStripped: true,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

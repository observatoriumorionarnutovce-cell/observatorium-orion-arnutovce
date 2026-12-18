import { ENCYCLOPEDIA_ARTICLES } from './encyclopediaDatabase';
import { EncyclopediaArticle } from '../types/encyclopedia';
import { DsoCategoryId, DsoLibraryRecord } from '../types/dsoLibrary';
import { computeDsoPhotoCalibration, resolveCorsSafeDsoTextureUrl } from '../utils/planetariumTextures';

export interface DsoAstronomicalMetrics {
  raDeg: number;
  decDeg: number;
  majorArcmin: number;
  minorArcmin: number;
  orientationDeg: number;
  preferredSkyTextureUrl?: string;
  preferredSourceName?: string;
  preferredAuthor?: string;
  preferredLicense?: string;
  preferredSourcePageUrl?: string;
}

/**
 * Curated scientific J2000 coordinates, angular dimensions (arcmin), and position angles (deg E of N)
 * for all TOP 150 DSOs (108 Messier DSOs + 42 iconic NGC/IC/Melotte objects).
 * Note: For wide-field objects like M31 where the Encyclopedia thumbnail is a partial Hubble PHAT crop,
 * `preferredSkyTextureUrl` supplies a full-disk wide-field astrophotograph aligned with M32/M110.
 */
export const DSO_SCIENTIFIC_METRICS: Record<string, DsoAstronomicalMetrics> = {
  // === TOP PRIORITY SHOWCASE TARGETS ===
  'm31-andromeda': {
    raDeg: 10.6847,
    decDeg: 41.2687,
    majorArcmin: 178,
    minorArcmin: 63,
    orientationDeg: 35,
    preferredSkyTextureUrl:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/9/98/Andromeda_Galaxy_%28with_h-alpha%29.jpg/1280px-Andromeda_Galaxy_%28with_h-alpha%29.jpg',
    preferredSourceName: 'Wikimedia Commons',
    preferredAuthor: 'Adam Evans',
    preferredLicense: 'CC BY 2.0',
    preferredSourcePageUrl: 'https://commons.wikimedia.org/wiki/File:Andromeda_Galaxy_(with_h-alpha).jpg',
  },
  'm42-orion': {
    raDeg: 83.8221,
    decDeg: -5.3911,
    majorArcmin: 65,
    minorArcmin: 60,
    orientationDeg: 0,
  },
  'pleiades-m45': {
    raDeg: 56.75,
    decDeg: 24.1167,
    majorArcmin: 110,
    minorArcmin: 110,
    orientationDeg: 0,
  },
  'ngc-1499': {
    raDeg: 60.2083,
    decDeg: 36.42,
    majorArcmin: 145,
    minorArcmin: 40,
    orientationDeg: 130,
  },
  m51: { raDeg: 202.4696, decDeg: 47.1953, majorArcmin: 11.2, minorArcmin: 6.9, orientationDeg: 15 },
  m57: { raDeg: 283.3962, decDeg: 33.0292, majorArcmin: 2.5, minorArcmin: 2.0, orientationDeg: 60 },
  'm13-hercules': { raDeg: 250.4219, decDeg: 36.4599, majorArcmin: 20, minorArcmin: 20, orientationDeg: 0 },

  // === REMAINING MESSIER CATALOG (M1..M110, 101 objects) ===
  m1: { raDeg: 83.6331, decDeg: 22.0145, majorArcmin: 6.5, minorArcmin: 4.5, orientationDeg: 25 },
  m2: { raDeg: 323.3626, decDeg: -0.8233, majorArcmin: 16, minorArcmin: 16, orientationDeg: 0 },
  m3: { raDeg: 205.5484, decDeg: 28.3773, majorArcmin: 18, minorArcmin: 18, orientationDeg: 0 },
  m4: { raDeg: 245.8968, decDeg: -26.5257, majorArcmin: 36, minorArcmin: 36, orientationDeg: 0 },
  m5: { raDeg: 229.6384, decDeg: 2.081, majorArcmin: 23, minorArcmin: 23, orientationDeg: 0 },
  m6: { raDeg: 265.083, decDeg: -32.253, majorArcmin: 25, minorArcmin: 25, orientationDeg: 0 },
  m7: { raDeg: 268.463, decDeg: -34.793, majorArcmin: 80, minorArcmin: 80, orientationDeg: 0 },
  m8: { raDeg: 270.9042, decDeg: -24.3867, majorArcmin: 90, minorArcmin: 40, orientationDeg: 0 },
  m9: { raDeg: 259.7991, decDeg: -18.5163, majorArcmin: 12, minorArcmin: 12, orientationDeg: 0 },
  m10: { raDeg: 254.2877, decDeg: -4.1003, majorArcmin: 20, minorArcmin: 20, orientationDeg: 0 },
  m11: { raDeg: 282.77, decDeg: -6.27, majorArcmin: 14, minorArcmin: 14, orientationDeg: 0 },
  m12: { raDeg: 251.8091, decDeg: -1.9485, majorArcmin: 16, minorArcmin: 16, orientationDeg: 0 },
  m14: { raDeg: 264.4004, decDeg: -3.2459, majorArcmin: 11, minorArcmin: 11, orientationDeg: 0 },
  m15: { raDeg: 322.493, decDeg: 12.167, majorArcmin: 18, minorArcmin: 18, orientationDeg: 0 },
  m16: { raDeg: 274.7, decDeg: -13.8067, majorArcmin: 35, minorArcmin: 28, orientationDeg: 0 },
  m17: { raDeg: 275.1958, decDeg: -16.1717, majorArcmin: 46, minorArcmin: 37, orientationDeg: 0 },
  m18: { raDeg: 274.983, decDeg: -17.102, majorArcmin: 9, minorArcmin: 9, orientationDeg: 0 },
  m19: { raDeg: 255.6575, decDeg: -26.2679, majorArcmin: 17, minorArcmin: 17, orientationDeg: 0 },
  m20: { raDeg: 270.675, decDeg: -22.9717, majorArcmin: 28, minorArcmin: 28, orientationDeg: 0 },
  m21: { raDeg: 271.05, decDeg: -22.49, majorArcmin: 13, minorArcmin: 13, orientationDeg: 0 },
  m22: { raDeg: 279.0998, decDeg: -23.9047, majorArcmin: 32, minorArcmin: 32, orientationDeg: 0 },
  m23: { raDeg: 269.267, decDeg: -18.985, majorArcmin: 27, minorArcmin: 27, orientationDeg: 0 },
  m24: { raDeg: 274.2, decDeg: -18.483, majorArcmin: 90, minorArcmin: 60, orientationDeg: 0 },
  m25: { raDeg: 277.95, decDeg: -19.117, majorArcmin: 32, minorArcmin: 32, orientationDeg: 0 },
  m26: { raDeg: 281.325, decDeg: -9.383, majorArcmin: 15, minorArcmin: 15, orientationDeg: 0 },
  m27: { raDeg: 299.9015, decDeg: 22.7212, majorArcmin: 8.0, minorArcmin: 5.7, orientationDeg: 35 },
  m28: { raDeg: 276.1367, decDeg: -24.8698, majorArcmin: 11.2, minorArcmin: 11.2, orientationDeg: 0 },
  m29: { raDeg: 305.983, decDeg: 38.523, majorArcmin: 7, minorArcmin: 7, orientationDeg: 0 },
  m30: { raDeg: 325.0921, decDeg: -23.1799, majorArcmin: 12, minorArcmin: 12, orientationDeg: 0 },
  m32: { raDeg: 10.6743, decDeg: 40.8652, majorArcmin: 8.7, minorArcmin: 6.5, orientationDeg: 170 },
  m33: { raDeg: 23.4621, decDeg: 30.6599, majorArcmin: 70.8, minorArcmin: 41.7, orientationDeg: 23 },
  m34: { raDeg: 40.525, decDeg: 42.762, majorArcmin: 35, minorArcmin: 35, orientationDeg: 0 },
  m35: { raDeg: 92.225, decDeg: 24.333, majorArcmin: 28, minorArcmin: 28, orientationDeg: 0 },
  m36: { raDeg: 84.05, decDeg: 34.133, majorArcmin: 12, minorArcmin: 12, orientationDeg: 0 },
  m37: { raDeg: 88.075, decDeg: 32.55, majorArcmin: 24, minorArcmin: 24, orientationDeg: 0 },
  m38: { raDeg: 82.167, decDeg: 35.85, majorArcmin: 21, minorArcmin: 21, orientationDeg: 0 },
  m39: { raDeg: 322.95, decDeg: 48.433, majorArcmin: 32, minorArcmin: 32, orientationDeg: 0 },
  m41: { raDeg: 101.5, decDeg: -20.733, majorArcmin: 38, minorArcmin: 38, orientationDeg: 0 },
  m43: { raDeg: 83.8808, decDeg: -5.2717, majorArcmin: 20, minorArcmin: 15, orientationDeg: 0 },
  m44: { raDeg: 130.1, decDeg: 19.667, majorArcmin: 95, minorArcmin: 95, orientationDeg: 0 },
  m46: { raDeg: 115.45, decDeg: -14.817, majorArcmin: 27, minorArcmin: 27, orientationDeg: 0 },
  m47: { raDeg: 114.15, decDeg: -14.483, majorArcmin: 30, minorArcmin: 30, orientationDeg: 0 },
  m48: { raDeg: 123.425, decDeg: -5.75, majorArcmin: 54, minorArcmin: 54, orientationDeg: 0 },
  m49: { raDeg: 187.4448, decDeg: 8.0004, majorArcmin: 10.2, minorArcmin: 8.3, orientationDeg: 150 },
  m50: { raDeg: 105.7, decDeg: -8.333, majorArcmin: 16, minorArcmin: 16, orientationDeg: 0 },
  m52: { raDeg: 351.2, decDeg: 61.583, majorArcmin: 13, minorArcmin: 13, orientationDeg: 0 },
  m53: { raDeg: 198.2302, decDeg: 18.1682, majorArcmin: 13, minorArcmin: 13, orientationDeg: 0 },
  m54: { raDeg: 283.7639, decDeg: -30.4799, majorArcmin: 12, minorArcmin: 12, orientationDeg: 0 },
  m55: { raDeg: 294.9988, decDeg: -30.9647, majorArcmin: 19, minorArcmin: 19, orientationDeg: 0 },
  m56: { raDeg: 289.1482, decDeg: 30.1835, majorArcmin: 8.8, minorArcmin: 8.8, orientationDeg: 0 },
  m58: { raDeg: 189.4313, decDeg: 11.8181, majorArcmin: 5.9, minorArcmin: 4.7, orientationDeg: 100 },
  m59: { raDeg: 190.5096, decDeg: 11.6469, majorArcmin: 5.4, minorArcmin: 3.7, orientationDeg: 163 },
  m60: { raDeg: 190.9167, decDeg: 11.5526, majorArcmin: 7.4, minorArcmin: 6.0, orientationDeg: 105 },
  m61: { raDeg: 185.4789, decDeg: 4.4737, majorArcmin: 6.5, minorArcmin: 5.8, orientationDeg: 155 },
  m62: { raDeg: 255.3033, decDeg: -30.1124, majorArcmin: 15, minorArcmin: 15, orientationDeg: 0 },
  m63: { raDeg: 198.9553, decDeg: 42.0294, majorArcmin: 12.6, minorArcmin: 7.2, orientationDeg: 105 },
  m64: { raDeg: 194.1821, decDeg: 21.6827, majorArcmin: 10.7, minorArcmin: 5.1, orientationDeg: 115 },
  m65: { raDeg: 169.7332, decDeg: 13.0922, majorArcmin: 9.8, minorArcmin: 2.9, orientationDeg: 174 },
  m66: { raDeg: 170.0626, decDeg: 12.9913, majorArcmin: 9.1, minorArcmin: 4.2, orientationDeg: 173 },
  m67: { raDeg: 132.825, decDeg: 11.8, majorArcmin: 30, minorArcmin: 30, orientationDeg: 0 },
  m68: { raDeg: 189.8666, decDeg: -26.744, majorArcmin: 11, minorArcmin: 11, orientationDeg: 0 },
  m69: { raDeg: 277.8463, decDeg: -32.3481, majorArcmin: 9.8, minorArcmin: 9.8, orientationDeg: 0 },
  m70: { raDeg: 280.8032, decDeg: -32.2921, majorArcmin: 8, minorArcmin: 8, orientationDeg: 0 },
  m71: { raDeg: 298.4437, decDeg: 18.7792, majorArcmin: 7.2, minorArcmin: 7.2, orientationDeg: 0 },
  m72: { raDeg: 313.3654, decDeg: -12.5373, majorArcmin: 6.6, minorArcmin: 6.6, orientationDeg: 0 },
  m74: { raDeg: 24.174, decDeg: 15.7836, majorArcmin: 10.5, minorArcmin: 9.5, orientationDeg: 25 },
  m75: { raDeg: 301.5198, decDeg: -21.9212, majorArcmin: 6.8, minorArcmin: 6.8, orientationDeg: 0 },
  m76: { raDeg: 25.5821, decDeg: 51.5754, majorArcmin: 2.7, minorArcmin: 1.8, orientationDeg: 45 },
  m77: { raDeg: 40.6696, decDeg: -0.0133, majorArcmin: 7.1, minorArcmin: 6.0, orientationDeg: 70 },
  m78: { raDeg: 86.6833, decDeg: 0.08, majorArcmin: 8.0, minorArcmin: 6.0, orientationDeg: 0 },
  m79: { raDeg: 81.0441, decDeg: -24.5242, majorArcmin: 9.6, minorArcmin: 9.6, orientationDeg: 0 },
  m80: { raDeg: 244.2601, decDeg: -22.9761, majorArcmin: 10, minorArcmin: 10, orientationDeg: 0 },
  m81: { raDeg: 148.8882, decDeg: 69.0653, majorArcmin: 26.9, minorArcmin: 14.1, orientationDeg: 157 },
  m82: { raDeg: 148.9685, decDeg: 69.6797, majorArcmin: 11.2, minorArcmin: 4.3, orientationDeg: 65 },
  m83: { raDeg: 204.2538, decDeg: -29.8658, majorArcmin: 12.9, minorArcmin: 11.5, orientationDeg: 45 },
  m84: { raDeg: 186.2656, decDeg: 12.887, majorArcmin: 6.5, minorArcmin: 5.6, orientationDeg: 135 },
  m85: { raDeg: 186.3504, decDeg: 18.1911, majorArcmin: 7.1, minorArcmin: 5.5, orientationDeg: 60 },
  m86: { raDeg: 186.5489, decDeg: 12.9462, majorArcmin: 8.9, minorArcmin: 5.8, orientationDeg: 125 },
  m87: { raDeg: 187.7059, decDeg: 12.3911, majorArcmin: 8.3, minorArcmin: 6.6, orientationDeg: 155 },
  m88: { raDeg: 187.9967, decDeg: 14.4204, majorArcmin: 6.9, minorArcmin: 3.7, orientationDeg: 140 },
  m89: { raDeg: 188.9159, decDeg: 12.5563, majorArcmin: 5.1, minorArcmin: 4.7, orientationDeg: 0 },
  m90: { raDeg: 189.2076, decDeg: 13.1629, majorArcmin: 9.5, minorArcmin: 4.4, orientationDeg: 23 },
  m91: { raDeg: 188.8601, decDeg: 14.4963, majorArcmin: 5.4, minorArcmin: 4.3, orientationDeg: 158 },
  m92: { raDeg: 259.2808, decDeg: 43.1359, majorArcmin: 14, minorArcmin: 14, orientationDeg: 0 },
  m93: { raDeg: 116.15, decDeg: -23.867, majorArcmin: 22, minorArcmin: 22, orientationDeg: 0 },
  m94: { raDeg: 192.7211, decDeg: 41.1205, majorArcmin: 11.2, minorArcmin: 9.1, orientationDeg: 105 },
  m95: { raDeg: 160.9905, decDeg: 11.7037, majorArcmin: 7.4, minorArcmin: 5.0, orientationDeg: 15 },
  m96: { raDeg: 161.6906, decDeg: 11.8199, majorArcmin: 7.6, minorArcmin: 5.2, orientationDeg: 170 },
  m97: { raDeg: 168.6988, decDeg: 55.019, majorArcmin: 3.4, minorArcmin: 3.3, orientationDeg: 0 },
  m98: { raDeg: 183.4512, decDeg: 14.9003, majorArcmin: 9.8, minorArcmin: 2.8, orientationDeg: 152 },
  m99: { raDeg: 184.7067, decDeg: 14.4165, majorArcmin: 5.4, minorArcmin: 4.7, orientationDeg: 0 },
  m100: { raDeg: 185.7287, decDeg: 15.8223, majorArcmin: 7.4, minorArcmin: 6.3, orientationDeg: 30 },
  m101: { raDeg: 210.8024, decDeg: 54.3488, majorArcmin: 28.8, minorArcmin: 26.9, orientationDeg: 0 },
  m102: { raDeg: 226.6232, decDeg: 55.7633, majorArcmin: 6.5, minorArcmin: 3.1, orientationDeg: 45 },
  m103: { raDeg: 23.333, decDeg: 60.65, majorArcmin: 6, minorArcmin: 6, orientationDeg: 0 },
  m104: { raDeg: 189.9976, decDeg: -11.6231, majorArcmin: 8.7, minorArcmin: 3.5, orientationDeg: 90 },
  m105: { raDeg: 161.9567, decDeg: 12.5816, majorArcmin: 5.4, minorArcmin: 4.8, orientationDeg: 75 },
  m106: { raDeg: 184.7401, decDeg: 47.3037, majorArcmin: 18.6, minorArcmin: 7.2, orientationDeg: 150 },
  m107: { raDeg: 248.1328, decDeg: -13.0538, majorArcmin: 13, minorArcmin: 13, orientationDeg: 0 },
  m108: { raDeg: 167.879, decDeg: 55.6741, majorArcmin: 8.7, minorArcmin: 2.2, orientationDeg: 80 },
  m109: { raDeg: 179.4, decDeg: 53.3745, majorArcmin: 7.6, minorArcmin: 4.7, orientationDeg: 68 },
  m110: { raDeg: 10.0919, decDeg: 41.6854, majorArcmin: 21.9, minorArcmin: 11.0, orientationDeg: 173 },

  // === CURATED 42 ICONIC NGC / IC / MELOTTE DSOs ===
  'ngc-7000': { raDeg: 314.75, decDeg: 44.33, majorArcmin: 120, minorArcmin: 100, orientationDeg: 0 },
  'ic-434-horsehead': { raDeg: 85.25, decDeg: -2.458, majorArcmin: 60, minorArcmin: 10, orientationDeg: 0 },
  'ngc-2237': { raDeg: 98.0, decDeg: 4.95, majorArcmin: 80, minorArcmin: 80, orientationDeg: 0 },
  'ngc-6992': { raDeg: 314.1, decDeg: 31.717, majorArcmin: 60, minorArcmin: 15, orientationDeg: 30 },
  'ngc-6960': { raDeg: 311.417, decDeg: 30.717, majorArcmin: 70, minorArcmin: 12, orientationDeg: 15 },
  'ngc-7293': { raDeg: 337.4106, decDeg: -20.8371, majorArcmin: 25, minorArcmin: 25, orientationDeg: 0 },
  'ngc-2392': { raDeg: 112.2948, decDeg: 20.9118, majorArcmin: 0.8, minorArcmin: 0.8, orientationDeg: 0 },
  'ngc-6543': { raDeg: 269.6392, decDeg: 66.6332, majorArcmin: 5.8, minorArcmin: 5.8, orientationDeg: 0 },
  'ngc-7635': { raDeg: 350.196, decDeg: 61.201, majorArcmin: 15, minorArcmin: 8, orientationDeg: 45 },
  'ngc-6888': { raDeg: 303.029, decDeg: 38.356, majorArcmin: 18, minorArcmin: 12, orientationDeg: 35 },
  'ngc-3372': { raDeg: 161.265, decDeg: -59.867, majorArcmin: 120, minorArcmin: 120, orientationDeg: 0 },
  'ngc-2070-tarantula': { raDeg: 84.676, decDeg: -69.101, majorArcmin: 40, minorArcmin: 25, orientationDeg: 0 },
  'ngc-2024': { raDeg: 85.479, decDeg: -1.85, majorArcmin: 30, minorArcmin: 30, orientationDeg: 0 },
  'ic-1805': { raDeg: 38.183, decDeg: 61.45, majorArcmin: 150, minorArcmin: 150, orientationDeg: 0 },
  'ic-1848': { raDeg: 42.833, decDeg: 60.4, majorArcmin: 150, minorArcmin: 75, orientationDeg: 100 },
  'ic-1396': { raDeg: 324.75, decDeg: 57.5, majorArcmin: 170, minorArcmin: 140, orientationDeg: 0 },
  'ic-5070': { raDeg: 312.7, decDeg: 44.36, majorArcmin: 60, minorArcmin: 50, orientationDeg: 0 },
  'ic-5146': { raDeg: 328.375, decDeg: 47.267, majorArcmin: 12, minorArcmin: 12, orientationDeg: 0 },
  'ic-405': { raDeg: 79.075, decDeg: 34.35, majorArcmin: 37, minorArcmin: 19, orientationDeg: 0 },
  'ngc-3242': { raDeg: 156.1922, decDeg: -18.6423, majorArcmin: 1.4, minorArcmin: 1.2, orientationDeg: 0 },
  'ngc-2264': { raDeg: 100.242, decDeg: 9.895, majorArcmin: 40, minorArcmin: 25, orientationDeg: 0 },
  'ngc-6302': { raDeg: 258.435, decDeg: -37.104, majorArcmin: 3.0, minorArcmin: 1.5, orientationDeg: 95 },
  'ngc-7009': { raDeg: 316.045, decDeg: -11.363, majorArcmin: 1.7, minorArcmin: 1.1, orientationDeg: 80 },
  'ngc-5128': { raDeg: 201.3651, decDeg: -43.0191, majorArcmin: 25.7, minorArcmin: 20.0, orientationDeg: 35 },
  'ngc-253': { raDeg: 11.8881, decDeg: -25.2888, majorArcmin: 27.5, minorArcmin: 6.8, orientationDeg: 52 },
  'ngc-4565': { raDeg: 189.0866, decDeg: 25.9874, majorArcmin: 15.9, minorArcmin: 1.9, orientationDeg: 135 },
  'ngc-891': { raDeg: 35.6392, decDeg: 42.3491, majorArcmin: 13.5, minorArcmin: 2.5, orientationDeg: 22 },
  'ngc-4631': { raDeg: 190.5334, decDeg: 32.5415, majorArcmin: 15.5, minorArcmin: 2.7, orientationDeg: 86 },
  'ngc-292-smc': { raDeg: 13.1583, decDeg: -72.8003, majorArcmin: 320, minorArcmin: 185, orientationDeg: 45 },
  'ngc-7331': { raDeg: 339.2667, decDeg: 34.4155, majorArcmin: 10.5, minorArcmin: 3.7, orientationDeg: 171 },
  'ngc-6946-fireworks': { raDeg: 308.718, decDeg: 60.1539, majorArcmin: 11.5, minorArcmin: 9.8, orientationDeg: 69 },
  'ngc-3628': { raDeg: 170.0709, decDeg: 13.5895, majorArcmin: 14.8, minorArcmin: 3.0, orientationDeg: 104 },
  'ngc-4038-antennae': { raDeg: 180.4708, decDeg: -18.8675, majorArcmin: 5.2, minorArcmin: 3.1, orientationDeg: 80 },
  'ngc-869-884': { raDeg: 34.74, decDeg: 57.133, majorArcmin: 60, minorArcmin: 30, orientationDeg: 0 },
  'ngc-5139': { raDeg: 201.697, decDeg: -47.4795, majorArcmin: 36.3, minorArcmin: 36.3, orientationDeg: 0 },
  'ngc-104': { raDeg: 6.0236, decDeg: -72.0813, majorArcmin: 30.9, minorArcmin: 30.9, orientationDeg: 0 },
  'ngc-457': { raDeg: 19.892, decDeg: 58.288, majorArcmin: 13, minorArcmin: 13, orientationDeg: 0 },
  'mel-20': { raDeg: 51.0, decDeg: 49.0, majorArcmin: 185, minorArcmin: 185, orientationDeg: 0 },
  'mel-111': { raDeg: 186.25, decDeg: 26.0, majorArcmin: 275, minorArcmin: 275, orientationDeg: 0 },
  'ngc-7789': { raDeg: 359.35, decDeg: 56.717, majorArcmin: 16, minorArcmin: 16, orientationDeg: 0 },
  'ngc-6397': { raDeg: 265.1754, decDeg: -53.6743, majorArcmin: 25.7, minorArcmin: 25.7, orientationDeg: 0 },
  'ngc-7380-wizard': { raDeg: 341.77, decDeg: 58.1, majorArcmin: 25, minorArcmin: 20, orientationDeg: 0 },
};

const TOP_150_RANK_ORDER: string[] = [
  // Core iconic showcase + brightest DSOs first (Ranks 1..42)
  'm31-andromeda',
  'm42-orion',
  'pleiades-m45',
  'ngc-1499',
  'm51',
  'm57',
  'm13-hercules',
  'm1',
  'm8',
  'm16',
  'm17',
  'm20',
  'm27',
  'm33',
  'm44',
  'm81',
  'm82',
  'm101',
  'm104',
  'ngc-7000',
  'ic-434-horsehead',
  'ngc-2237',
  'ngc-6992',
  'ngc-6960',
  'ngc-7293',
  'ngc-3372',
  'ngc-5128',
  'ngc-253',
  'ngc-869-884',
  'ngc-5139',
  'ngc-104',
  'ic-1805',
  'ic-1848',
  'ic-1396',
  'ic-5070',
  'ngc-6888',
  'ngc-7635',
  'ngc-6543',
  'ngc-2392',
  'ngc-4565',
  'ngc-891',
  'ngc-4631',
  // Remaining Messier & curated NGC/IC/Melotte objects (Ranks 43..150)
  'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm9', 'm10',
  'm11', 'm12', 'm14', 'm15', 'm18', 'm19', 'm21', 'm22',
  'm23', 'm24', 'm25', 'm26', 'm28', 'm29', 'm30', 'm32',
  'm34', 'm35', 'm36', 'm37', 'm38', 'm39', 'm41', 'm43',
  'm46', 'm47', 'm48', 'm49', 'm50', 'm52', 'm53', 'm54',
  'm55', 'm56', 'm58', 'm59', 'm60', 'm61', 'm62', 'm63',
  'm64', 'm65', 'm66', 'm67', 'm68', 'm69', 'm70', 'm71',
  'm72', 'm74', 'm75', 'm76', 'm77', 'm78', 'm79', 'm80',
  'm83', 'm84', 'm85', 'm86', 'm87', 'm88', 'm89', 'm90',
  'm91', 'm92', 'm93', 'm94', 'm95', 'm96', 'm97', 'm98',
  'm99', 'm100', 'm102', 'm103', 'm105', 'm106', 'm107', 'm108',
  'm109', 'm110',
  'ngc-2070-tarantula',
  'ngc-2024',
  'ic-5146',
  'ic-405',
  'ngc-3242',
  'ngc-2264',
  'ngc-6302',
  'ngc-7009',
  'ngc-292-smc',
  'ngc-7331',
  'ngc-6946-fireworks',
  'ngc-3628',
  'ngc-4038-antennae',
  'ngc-457',
  'mel-20',
  'mel-111',
  'ngc-7789',
  'ngc-6397',
  'ngc-7380-wizard',
];

export const TOP_150_RANK_MAP = new Map<string, number>(
  TOP_150_RANK_ORDER.map((id, idx) => [id, idx + 1])
);

const DEFAULT_ARCMIN_BY_CAT: Record<DsoCategoryId, number> = {
  galaxie: 10,
  hmloviny: 22,
  hviezdokopy: 16,
};

function parseDesignations(art: EncyclopediaArticle): string[] {
  const parts = art.scientificDesignation
    .split(/[·,]/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 2);
  return Array.from(new Set(parts)).slice(0, 6);
}

export function isEligibleDsoArticle(
  art: EncyclopediaArticle
): art is EncyclopediaArticle & { category: DsoCategoryId } {
  return (
    art.id !== 'milky-way' &&
    (art.category === 'galaxie' ||
      art.category === 'hmloviny' ||
      art.category === 'hviezdokopy') &&
    Number.isFinite(art.raHours) &&
    Number.isFinite(art.decDeg)
  );
}

export function getDsoScientificMetrics(art: EncyclopediaArticle): DsoAstronomicalMetrics {
  const curated = DSO_SCIENTIFIC_METRICS[art.id];
  if (curated) return curated;
  const fallbackSize =
    DEFAULT_ARCMIN_BY_CAT[
      (art.category === 'galaxie' || art.category === 'hmloviny' || art.category === 'hviezdokopy'
        ? art.category
        : 'hmloviny')
    ];
  return {
    raDeg: Number(((art.raHours ?? 0) * 15).toFixed(4)),
    decDeg: Number((art.decDeg ?? 0).toFixed(4)),
    majorArcmin: fallbackSize,
    minorArcmin: fallbackSize,
    orientationDeg: 0,
  };
}

export function getTop150EncyclopediaArticles(): Array<
  EncyclopediaArticle & { category: DsoCategoryId }
> {
  const byId = new Map(
    ENCYCLOPEDIA_ARTICLES.filter(isEligibleDsoArticle).map((art) => [art.id, art])
  );
  const items: Array<EncyclopediaArticle & { category: DsoCategoryId }> = [];
  for (const id of TOP_150_RANK_ORDER) {
    const found = byId.get(id);
    if (found) items.push(found);
  }
  return items.slice(0, 150);
}

/**
 * Builds deterministic initial DsoLibraryRecord items for the TOP 150 DSOs
 * (or all 278 Encyclopedia DSOs when `includeExtended = true`).
 * Used both for database seeding (`sync-catalog`) and safe admin preview when Supabase is not yet populated.
 */
export function buildSeedDsoLibraryRecords(options?: {
  includeExtended?: boolean;
}): DsoLibraryRecord[] {
  const top150 = getTop150EncyclopediaArticles();
  const top150Set = new Set(top150.map((a) => a.id));

  const sourceArticles = options?.includeExtended
    ? [
        ...top150,
        ...ENCYCLOPEDIA_ARTICLES.filter(
          (a): a is EncyclopediaArticle & { category: DsoCategoryId } =>
            isEligibleDsoArticle(a) && !top150Set.has(a.id)
        ),
      ]
    : top150;

  return sourceArticles.map((art, index) => {
    const rankOrder = TOP_150_RANK_MAP.get(art.id) ?? 151 + index;
    const isTop150 = TOP_150_RANK_MAP.has(art.id);
    const metrics = getDsoScientificMetrics(art);
    const preferredOrCors =
      metrics.preferredSkyTextureUrl ||
      resolveCorsSafeDsoTextureUrl(art.image, art.id) ||
      art.image ||
      '';

    const calibration = computeDsoPhotoCalibration(
      metrics.raDeg,
      metrics.decDeg,
      metrics.majorArcmin,
      metrics.orientationDeg,
      1024
    );

    const hasOriginal = Boolean(preferredOrCors && preferredOrCors.startsWith('https://'));

    return {
      id: art.id,
      encyclopediaId: art.id,
      name: art.name.sk,
      nameEn: art.name.en,
      catalogDesignations: parseDesignations(art),
      objectType: art.objectType?.sk || art.category,
      category: art.category,
      rankOrder,
      isTop150,
      raDeg: metrics.raDeg,
      decDeg: metrics.decDeg,
      angularSizeArcmin: metrics.majorArcmin,
      minorSizeArcmin: metrics.minorArcmin,
      orientationDeg: metrics.orientationDeg,
      wcsCalibration: {
        ...calibration,
        skySpanArcmin: metrics.majorArcmin,
        source: 'encyclopedia-seed',
      },
      storageBucket: 'dso-photos',
      storagePath: `top150/${art.id}.jpg`,
      publicUrl: '',
      source: metrics.preferredSourceName || art.imageAttribution?.sourceName || 'Overený astrofotografický archív',
      author: metrics.preferredAuthor || art.imageAttribution?.author || 'Astrofotografický archív',
      license: metrics.preferredLicense || art.imageAttribution?.license || 'CC BY 4.0',
      originalUrl: preferredOrCors,
      sourcePageUrl: metrics.preferredSourcePageUrl || art.imageAttribution?.sourcePageUrl || '',
      verificationStatus: hasOriginal ? 'pending' : 'missing',
      availabilityStatus: hasOriginal ? 'pending' : 'missing',
      isPublished: false,
      failureReason: hasOriginal ? undefined : 'Encyklopédia neobsahuje fotografiu pre tento objekt.',
    };
  });
}

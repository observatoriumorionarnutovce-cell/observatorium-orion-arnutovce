export type DsoCategoryId = 'galaxie' | 'hmloviny' | 'hviezdokopy';

export type DsoVerificationStatus =
  | 'approved'
  | 'pending'
  | 'missing'
  | 'invalid'
  | 'rejected';

export type DsoAvailabilityStatus =
  | 'available'
  | 'missing'
  | 'error'
  | 'pending';

export interface DsoWcsCalibration {
  ra: number; // degrees J2000
  dec: number; // degrees J2000
  pixscale: number; // arcsec / px
  orientation: number; // position angle degrees E of N
  skySpanArcmin?: number;
  source?: string;
}

export interface DsoLibraryRecord {
  id: string;
  encyclopediaId: string;
  name: string;
  nameEn: string;
  catalogDesignations: string[];
  objectType: string;
  category: DsoCategoryId;
  rankOrder: number;
  isTop150: boolean;
  raDeg: number;
  decDeg: number;
  angularSizeArcmin: number;
  minorSizeArcmin?: number;
  orientationDeg: number;
  wcsCalibration: DsoWcsCalibration;
  storageBucket: string;
  storagePath: string;
  publicUrl: string;
  width?: number;
  height?: number;
  format?: 'jpeg' | 'png' | 'webp';
  fileSizeBytes?: number;
  sha256?: string;
  source: string;
  author: string;
  license: string;
  licenseUrl?: string;
  originalUrl: string;
  sourcePageUrl?: string;
  fetchedAt?: string;
  verificationStatus: DsoVerificationStatus;
  availabilityStatus: DsoAvailabilityStatus;
  isPublished: boolean;
  failureReason?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface DsoLibrarySettings {
  id: string;
  publicLibraryEnabled: boolean;
  stageLabel: string;
  lastSyncAt?: string;
  lastSyncSummary?: {
    total?: number;
    approved?: number;
    uploaded?: number;
    missing?: number;
    invalid?: number;
    duplicatesRemoved?: number;
    duplicatesSkipped?: number;
    mode?: string;
    visibilityManagedByAdmin?: boolean;
  };
  updatedAt?: string;
}

export interface DsoLibraryStats {
  total: number;
  top150Count: number;
  approved: number;
  available: number;
  storedInSupabase: number;
  missing: number;
  invalid: number;
  pending: number;
  published: number;
}

export interface DsoSyncProgress {
  running: boolean;
  total: number;
  processed: number;
  succeeded: number;
  duplicatesSkipped?: number;
  missing: number;
  invalid: number;
  currentObjectId?: string;
  startedAt?: string;
  finishedAt?: string;
  message?: string;
}

export interface DsoCandidatePreview {
  url: string;
  sourcePageUrl: string;
  title: string;
  author: string;
  source: string;
  license: string;
  licenseUrl?: string;
  width?: number;
  height?: number;
  score: number;
  matchReason: string;
}

export interface DsoReportEntry {
  id: string;
  encyclopediaId: string;
  rankOrder: number;
  name: string;
  nameEn: string;
  catalogDesignations: string[];
  category: DsoCategoryId;
  verificationStatus: DsoVerificationStatus;
  availabilityStatus: DsoAvailabilityStatus;
  isPublished: boolean;
  storagePath: string;
  publicUrl: string;
  storageExists?: boolean;
  cdnReachable?: boolean;
  width?: number;
  height?: number;
  format?: string;
  fileSizeBytes?: number;
  sha256?: string;
  source: string;
  author: string;
  license: string;
  failureReason?: string;
}

export interface DsoLibraryReport {
  generatedAt: string;
  readiness: {
    configured: boolean;
    available: boolean;
    tableReady: boolean;
    settingsTableReady?: boolean;
    storageReady: boolean;
    message: string;
  };
  publicLibraryEnabled: boolean;
  summary: DsoLibraryStats & {
    verifiedStorageFiles: number;
    duplicateHashes: number;
  };
  uploaded: DsoReportEntry[];
  missing: DsoReportEntry[];
  invalid: DsoReportEntry[];
  pending: DsoReportEntry[];
}

export interface DsoPostUploadVerificationResult {
  checkedAt: string;
  checkedCount: number;
  verifiedCount: number;
  missingCount: number;
  invalidCount: number;
  duplicateHashesFound: number;
  report: DsoLibraryReport;
}

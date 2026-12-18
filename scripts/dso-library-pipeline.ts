import fs from 'node:fs';
import path from 'node:path';
import { DsoLibraryService } from '../src/server/dsoPhotoService';
import { DSO_PHOTOS_BUCKET, SupabaseDsoPhotoRepository } from '../src/server/dsoRepository';
import { evaluateServerSupabaseEnv } from '../src/server/supabase';

const MIGRATION_012_PATH = path.resolve(process.cwd(), 'supabase/migrations/012_dso_photo_library.sql');

function printUsage(): void {
  console.log(`Observatórium Orion – produkčný DSO pipeline
Použitie:
  npx tsx scripts/dso-library-pipeline.ts --check             Overí env premenné, migráciu 012, tabuľky a Storage bucket dso-photos
  npx tsx scripts/dso-library-pipeline.ts --dry-run-audit     Statický audit TOP 150 bez Supabase tajných kľúčov (--network pre živý test obrázkov)
  npx tsx scripts/dso-library-pipeline.ts --prepare-top150    Bezpečne synchronizuje a nahrá TOP 150 do dso-photos (verejná knižnica ostane VYPNUTÁ)
  npx tsx scripts/dso-library-pipeline.ts --verify-uploaded   Po nahratí overí každý súbor v Storage aj databáze
  npx tsx scripts/dso-library-pipeline.ts --report            Vypíše prehľad nahratých, chýbajúcich a chybných fotografií
`);
}

function printMissingEnvInstructions(reason: string): void {
  console.error('\n[CHÝBAJÚCA KONFIGURÁCIA SUPABASE]');
  console.error(`Dôvod: ${reason}`);
  console.error('\nPre spustenie migrácie a nahrávania TOP 150 nastavte na serveri tieto premenné prostredia:');
  console.error('  - SUPABASE_URL="https://yfekbzitudruubcgeaiw.supabase.co"');
  console.error('  - SUPABASE_SECRET_KEY="sb_secret_..."  (alebo service_role kľúč — NIKDY nie VITE_ ani v prehliadači!)');
  console.error('  - ADMIN_ACCESS_KEY="..."               (tajný kľúč pre /api/admin/*)');
  console.error('  - VITE_SUPABASE_URL="https://yfekbzitudruubcgeaiw.supabase.co"');
  console.error('  - VITE_SUPABASE_PUBLISHABLE_KEY="sb_publishable_..."');
  console.error('\nNásledne aplikujte bezpečnú idempotentnú migráciu:');
  console.error('  supabase/migrations/012_dso_photo_library.sql (cez Supabase SQL Editor alebo supabase db push)');
}

async function runCheck(): Promise<void> {
  const migrationExists = fs.existsSync(MIGRATION_012_PATH);
  const migrationSql = migrationExists ? fs.readFileSync(MIGRATION_012_PATH, 'utf8') : '';
  const hasSettingsTableSql = /CREATE TABLE IF NOT EXISTS public\.dso_library_settings/i.test(migrationSql);
  const hasLibraryTableSql = /CREATE TABLE IF NOT EXISTS public\.dso_photo_library/i.test(migrationSql);
  const hasBucketSql = /'dso-photos'/i.test(migrationSql);
  const hasDefaultOffSql = /public_library_enabled boolean NOT NULL DEFAULT false/i.test(migrationSql);

  const envStatus = evaluateServerSupabaseEnv();
  const repo = new SupabaseDsoPhotoRepository();
  const readiness = await repo.checkReadiness();

  const summary = {
    migration012: {
      exists: migrationExists,
      definesDsoLibrarySettings: hasSettingsTableSql,
      definesDsoPhotoLibrary: hasLibraryTableSql,
      definesBucketDsoPhotos: hasBucketSql,
      publicLibraryDefaultFalse: hasDefaultOffSql,
    },
    env: {
      configured: envStatus.configured,
      url: envStatus.url,
      hasSecretKey: envStatus.hasSecretKey,
      hasAdminAccessKey: Boolean(process.env.ADMIN_ACCESS_KEY?.trim()),
      reason: envStatus.reason,
    },
    supabase: readiness,
    storageBucket: DSO_PHOTOS_BUCKET,
  };

  console.log(JSON.stringify(summary, null, 2));

  if (!envStatus.configured) {
    printMissingEnvInstructions(envStatus.reason);
    process.exitCode = 2;
    return;
  }

  if (!readiness.available || !readiness.storageReady) {
    console.error('\n[UPOZORNENIE]: Supabase pripojenie je nastavené, ale migrácia 012 zatiaľ nie je úplne aplikovaná.');
    console.error(`Detail: ${readiness.message}`);
    process.exitCode = 2;
  }
}

async function runDryRunAudit(args: string[]): Promise<void> {
  const inspectNetwork = args.includes('--network');
  const limitArg = args.find((a) => a.startsWith('--limit='));
  const limit = limitArg ? Number(limitArg.split('=')[1]) : 150;
  const service = new DsoLibraryService();
  const audit = await service.dryRunAuditTop150({
    limit: Number.isFinite(limit) && limit > 0 ? limit : 150,
    inspectNetwork,
  });

  console.log(
    JSON.stringify(
      {
        mode: inspectNetwork ? 'live-network-dry-run' : 'static-dry-run',
        totalCatalog: audit.totalCatalog,
        checked: audit.checked,
        ready: audit.ready,
        missingOrUnverified: audit.missingOrUnverified,
        invalid: audit.invalid,
        duplicates: audit.duplicates,
        nonReadyItems: audit.items.filter((i) => i.status !== 'ready'),
      },
      null,
      2
    )
  );
}

async function runPrepareTop150(args: string[]): Promise<void> {
  const envStatus = evaluateServerSupabaseEnv();
  if (!envStatus.configured) {
    printMissingEnvInstructions(envStatus.reason);
    process.exitCode = 2;
    return;
  }

  const repo = new SupabaseDsoPhotoRepository();
  const readiness = await repo.checkReadiness();
  if (!readiness.available) {
    console.error(`CHYBA: ${readiness.message}`);
    process.exitCode = 2;
    return;
  }

  const service = new DsoLibraryService(repo);
  const onlyUnresolved = !args.includes('--force-recheck');
  let round = 0;

  while (round < 10) {
    round += 1;
    const res = await service.prepareTop150Library({
      onlyUnresolved,
      limit: 25,
    });
    console.log(
      `[Dávka ${round}] ${res.progress.message} | V DB schválených: ${res.stats.approved}/${res.stats.top150Count} | V Storage: ${res.stats.storedInSupabase}`
    );
    if (!onlyUnresolved || res.progress.total < 25) break;
  }

  const settings = await repo.getSettings();
  console.log(`Verejná knižnica ostáva v bezpečnom stave: public_library_enabled=${settings.publicLibraryEnabled}`);
}

async function runVerifyUploaded(): Promise<void> {
  const envStatus = evaluateServerSupabaseEnv();
  if (!envStatus.configured) {
    printMissingEnvInstructions(envStatus.reason);
    process.exitCode = 2;
    return;
  }

  const service = new DsoLibraryService();
  const result = await service.verifyUploadedLibrary({ checkCdnHttp: true, scope: 'top150' });
  console.log(
    JSON.stringify(
      {
        checkedAt: result.checkedAt,
        checkedCount: result.checkedCount,
        verifiedCount: result.verifiedCount,
        missingCount: result.missingCount,
        invalidCount: result.invalidCount,
        duplicateHashesFound: result.duplicateHashesFound,
        publicLibraryEnabled: result.report.publicLibraryEnabled,
        summary: result.report.summary,
        missing: result.report.missing.map((m) => ({ id: m.id, name: m.name, reason: m.failureReason })),
        invalid: result.report.invalid.map((i) => ({ id: i.id, name: i.name, reason: i.failureReason })),
      },
      null,
      2
    )
  );
}

async function runReport(): Promise<void> {
  const service = new DsoLibraryService();
  const report = await service.getIngestionReport({ includeExtended: false, verifyStorage: true });
  console.log(
    JSON.stringify(
      {
        generatedAt: report.generatedAt,
        readiness: report.readiness,
        publicLibraryEnabled: report.publicLibraryEnabled,
        summary: report.summary,
        uploadedCount: report.uploaded.length,
        missingCount: report.missing.length,
        invalidCount: report.invalid.length,
        pendingCount: report.pending.length,
        missingObjects: report.missing.map((m) => ({ id: m.id, name: m.name, reason: m.failureReason })),
        invalidObjects: report.invalid.map((i) => ({ id: i.id, name: i.name, reason: i.failureReason })),
      },
      null,
      2
    )
  );
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  if (args.includes('--help') || args.includes('-h')) {
    printUsage();
    return;
  }
  if (args.includes('--dry-run-audit')) {
    await runDryRunAudit(args);
    return;
  }
  if (args.includes('--prepare-top150')) {
    await runPrepareTop150(args);
    return;
  }
  if (args.includes('--verify-uploaded')) {
    await runVerifyUploaded();
    return;
  }
  if (args.includes('--report')) {
    await runReport();
    return;
  }
  await runCheck();
}

main().catch((err) => {
  console.error('DSO pipeline zlyhal:', err instanceof Error ? err.message : String(err));
  process.exit(1);
});

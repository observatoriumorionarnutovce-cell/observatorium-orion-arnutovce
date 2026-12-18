import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { getServerSupabaseClient } from '../src/server/supabase';
import { buildBackupSnapshot, verifyBackupSnapshot } from '../src/utils/backupPayload';

function getMigrationsInventory(migrationsDir: string): Array<{ name: string; sha256: string }> {
  if (!fs.existsSync(migrationsDir)) return [];
  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort();
  return files.map((name) => {
    const content = fs.readFileSync(path.join(migrationsDir, name), 'utf8');
    const sha256 = crypto.createHash('sha256').update(content, 'utf8').digest('hex');
    return { name, sha256 };
  });
}

async function runExport(outPathArg?: string) {
  const supabase = getServerSupabaseClient();
  if (!supabase) {
    console.error(
      'CHYBA: Serverový Supabase klient nie je nakonfigurovaný (nastavte SUPABASE_URL a SUPABASE_SECRET_KEY).'
    );
    process.exit(1);
  }

  const [articlesRes, auditRes] = await Promise.all([
    supabase.from('magazine_articles').select('*').order('published_at', { ascending: false }),
    supabase
      .from('admin_audit_logs')
      .select('id, created_at, action, details, actor, ip_hash, metadata')
      .order('created_at', { ascending: false })
      .limit(1000),
  ]);

  if (articlesRes.error) {
    console.error('CHYBA pri čítaní public.magazine_articles:', articlesRes.error.message);
    process.exit(1);
  }

  const migrationsDir = path.resolve(process.cwd(), 'supabase/migrations');
  const snapshot = buildBackupSnapshot({
    projectRef: 'yfekbzitudruubcgeaiw',
    articles: (articlesRes.data || []) as Array<Record<string, unknown>>,
    auditLogs: auditRes.error ? [] : ((auditRes.data || []) as Array<Record<string, unknown>>),
    migrationFiles: getMigrationsInventory(migrationsDir),
  });

  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const targetPath = path.resolve(
    process.cwd(),
    outPathArg || `backups/orion-supabase-${stamp}.backup.json`
  );
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  fs.writeFileSync(targetPath, JSON.stringify(snapshot, null, 2), 'utf8');

  console.log(
    JSON.stringify(
      {
        ok: true,
        action: 'export',
        file: path.relative(process.cwd(), targetPath),
        articlesCount: snapshot.tables.magazine_articles.count,
        auditLogsCount: snapshot.tables.admin_audit_logs.count,
        migrationsCount: snapshot.migrationFiles.length,
        payloadSha256: snapshot.payloadSha256,
      },
      null,
      2
    )
  );
}

function runVerify(filePathArg: string) {
  const fullPath = path.resolve(process.cwd(), filePathArg);
  if (!fs.existsSync(fullPath)) {
    console.error(`CHYBA: Súbor zálohy neexistuje: ${filePathArg}`);
    process.exit(1);
  }
  const raw = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
  const verification = verifyBackupSnapshot(raw);
  console.log(JSON.stringify(verification, null, 2));
  if (!verification.ok) {
    process.exit(1);
  }
}

async function main() {
  const args = process.argv.slice(2);
  if (args[0] === '--verify' && args[1]) {
    runVerify(args[1]);
    return;
  }
  if (args[0] === '--dry-run-restore' && args[1]) {
    runVerify(args[1]);
    console.log('Dry-run kontrola obnovy prebehla bez chýb (databáza nebola zmenená).');
    return;
  }
  const outIdx = args.indexOf('--export');
  const outFile = outIdx >= 0 ? args[outIdx + 1] : undefined;
  await runExport(outFile);
}

main().catch((err) => {
  console.error('Zálohovací skript zlyhal:', err instanceof Error ? err.message : String(err));
  process.exit(1);
});

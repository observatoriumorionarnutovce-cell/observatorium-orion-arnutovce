# Stratégia zálohovania a obnovy – Observatórium Orion – Arnutovce

Tento dokument popisuje bezpečný, nedeštruktívny a overený postup zálohovania a obnovy pre databázu Supabase projektu `yfekbzitudruubcgeaiw` (`https://yfekbzitudruubcgeaiw.supabase.co`), zdrojový kód a redakčné dáta Astronomického magazínu.

---

## 1. Architektúra záloh a realita plánu Supabase

- **Tabuľky magazínu v PostgreSQL:**
  - `public.magazine_articles` (hlavná tabuľka článkov, sekcií, obrázkov a SEO metadát)
  - `public.admin_audit_logs` (nemenný *append-only* bezpečnostný denník operácií)
  - `public.profiles`, `public.academy_progress` a ďalšie komunitné tabuľky (migrácie `001` až `011`)
- **Natívne zálohy Supabase vs. aplikácia:**
  - Plán **Supabase Free** neposkytuje garantovaný *Point-in-Time Recovery (PITR)* ani automatické denné snapshoty v dashboarde (tie sú súčasťou plánov **Pro** a vyšších s doplnkom PITR).
  - Pre nezávislosť od tarify obsahuje repozitár vlastný overený exportný a verifikačný nástroj **`scripts/backup-supabase.ts`** spolu s kontrolou integrity SHA-256 (`src/utils/backupPayload.ts`).
- **Zdroje kódu a statického obsahu:**
  - Zdrojový kód, 11 migračných SQL skriptov (`supabase/migrations/001`–`011`) a predvolené dáta sú verzované v Gite na vetve `main`.

---

## 2. Cieľové parametre obnovy (RPO / RTO)

- **RPO (maximálna strata dát):** max. 24 hodín pri dennom exporte pred zásadnými úpravami (alebo okamžite pred každou redakčnou/migračnou zmenou).
- **RTO (čas obnovy):** do 30 minút pri obnove zo šifrovanej lokálnej JSON snímky alebo nasadením zo záložného `git` stavu.

---

## 3. Čo sa zálohuje a kde sa zálohy ukladajú

| Typ zálohy | Obsah | Bezpečnostné pravidlo | Uloženie |
| :--- | :--- | :--- | :--- |
| Databázový export | Riadky `magazine_articles`, záznamy `admin_audit_logs`, SHA-256 odtlačky migrácií | **Nikdy neukladať do verejného Gitu** (`.gitignore` blokuje `backups/` a `*.backup.json`) | Lokálne šifrované úložisko administrátora alebo privátny cloud |
| Schéma databázy | SQL migrácie `supabase/migrations/001`–`011` | Idempotentné, bez `DROP`/`TRUNCATE` | GitHub repozitár (`main`) |
| Konfigurácia prostredia | Šablóna premenných `.env.example` | **Žiadne tajné kľúče v repozitári** | Tajné premenné výlučne v Render Dashboard a GitHub Secrets |

---

## 4. Vytvorenie zálohy a overenie integrity (bez zmeny produkcie)

Na serveri alebo lokálnom počítači s nastavenými serverovými premennými `SUPABASE_URL` a `SUPABASE_SECRET_KEY`:

### A. Export aktuálnej databázy do súboru JSON s SHA-256 podpisom
```bash
npx tsx scripts/backup-supabase.ts --export backups/orion-prod.backup.json
```

Výstup vypíše počet článkov, počet auditných záznamov, počet migrácií a 64-znakový kontrolný súčet `payloadSha256` (bez vypísania akýchkoľvek tajných kľúčov).

### B. Overenie integrity a štruktúry záložného súboru (iba čítanie)
```bash
npx tsx scripts/backup-supabase.ts --verify backups/orion-prod.backup.json
```

Skript overí:
- platnosť formátu `formatVersion: 1`,
- zhodu kontrolného súčtu `payloadSha256` (odhalí poškodenie alebo nepovolenú úpravu),
- absenciu duplicitných `id` a `slug` kľúčov,
- dodržanie bezpečnostného invariantu (`status = 'Publikované'` výhradne s `approved_by_admin = true`),
- zhodu počtu článkov a migrácií.

### C. Skúšobná kontrola obnovy (*dry-run*, bez zápisu do databázy)
```bash
npx tsx scripts/backup-supabase.ts --dry-run-restore backups/orion-prod.backup.json
```

---

## 5. Postup bezpečnej obnovy pri incidente

1. **Zastav príčinu problému:** Ak došlo k neželanej zmene na webe, skontroluj najprv záložku **14. História činností** v administrácii (`admin_audit_logs`) a posledné commity v GitHub repozitári.
2. **Over integritu zálohy:** Spusť `--verify` na vybranom záložnom súbore pred akýmkoľvek zápisom.
3. **Obnova schémy (ak je potrebná na novej inštancii):** V Supabase SQL Editore spusti migračné súbory `001` až `011` v číselnom poradí. Všetky sú idempotentné (`IF NOT EXISTS`).
4. **Obnova článkov:** Použi kontrolovaný serverový skript alebo `POST /api/admin/magazine/sync-seed` na doplnenie chýbajúcich záznamov bez prepísania novších schválených úprav. Tabuľka `admin_audit_logs` je *append-only* a nikdy sa nemaže ani neprepisuje.
5. **Overenie po obnove:** Skontroluj `GET /api/health` (`databaseAvailable: true`, `databaseTableReady: true`), verejný výpis `GET /api/magazine/articles` a prihlásenie do administrácie.

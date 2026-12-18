# Záverečný bezpečnostný audit – Astronomický magazín Observatória Orion – Arnutovce

Tento audit overuje stav bezpečnosti backendu, databázy Supabase, ochrany tajných údajov a redakčných procesov v rámci Fázy 24.

---

## 1. Zabezpečenie backendu (`server.ts` a `src/server/apiRouter.ts`)

| Oblasť | Implementované opatrenia | Stav overenia |
| --- | --- | --- |
| **Bezpečnostné HTTP hlavičky** | `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, `Strict-Transport-Security` (pri HTTPS), vypnuté `X-Powered-By`. | Overené živou požiadavkou |
| **Administrátorská autentifikácia a relácie** | `POST /api/admin/login` porovnáva kľúč konštantným časom cez SHA-256 (`crypto.timingSafeEqual`), vydáva náhodný kryptografický token v `HttpOnly`, `SameSite`, `Secure` (v produkcii) cookie s obmedzenou expiráciou relácie. | Overené automatickými testami |
| **Ochrana proti útokom hrubou silou (Lockout)** | Po 5 neúspešných pokusoch o prihlásenie sa IP adresa dočasne uzamkne (`HTTP 429`). | Overené v `magazineSupabase.test.ts` |
| **Ochrana všetkých `/api/admin/*` a AI publikačných trás** | Middleware `verifyAdminAuthMiddleware` povinne vyžaduje platný token relácie (alebo bezpečné porovnanie Bearer tokenu na serveri). | Overené (`HTTP 401` pre všetkých 10 skúšaných ciest bez platného oprávnenia) |
| **CORS a ochrana proti CSRF** | Povolené len domény zo zoznamu `ALLOWED_ORIGINS` (predvolene `https://dgio45355.github.io`; v lokálnom vývoji `localhost:3000` / `127.0.0.1:3000`). Funkcia `isOriginAllowedForCookieMutation` blokuje neoverené cross-origin mutácie. | Overené v zdrojovom kóde |
| **Validácia vstupov a ochrana pred XSS** | `validateAndSanitizeArticleInput` v `src/server/magazineRepository.ts` čistí HTML/skripty (`stripHtmlTags`), validuje dátumy, slugy, kategórie a atribúcie. React renderuje texty bezpečne bez surového `dangerouslySetInnerHTML`. | Overené testami |
| **Ochrana redakčných invariantov** | `enforceEditorialInvariants` vynucuje, aby AI návrh vždy vznikal v stave `Čaká na schválenie` (`approvedByAdmin: false`, `generatedByAi: true`) a nikdy nemohol byť automaticky publikovaný. | Overené živým volaním `/api/magazine/ai-draft` aj testami |
| **Ochrana proti SSRF pri obrázkoch** | `isAllowedAstronomicalHost` a `isSafeAllowedAstronomicalUrl` (`src/server/imageSearchService.ts`) povoľujú výhradne `https://` adresy z bieleho zoznamu overených domén (NASA, ESA, ESO, STScI, Wikimedia Commons) a blokujú `localhost`, `.local`, `.internal`, IPv4 adresy a neštandardné porty. | Overené v `imageSearchService.test.ts` |
| **Bezpečnosť nahrávania súborov** | Obrázky pre Orion AI sú limitované na povolené MIME typy (`image/jpeg`, `image/png`, `image/webp`) a veľkostný limit; klientský modul `imageSecurity.ts` kontroluje magic bytes, veľkosť a odstraňuje citlivé EXIF metadáta. | Overené v `stage5.test.ts` |
| **Bezpečné spracovanie chýb a logovanie** | `handlePersistenceError` vracia lokalizované chybové hlásenia bez výpisu stack trace, prihlasovacích údajov alebo surových IP adries (IP adresy v auditných záznamoch sú hashované pomocou `ADMIN_AUDIT_IP_SALT`). | Overené |

---

## 2. Zabezpečenie Supabase (migrácie `001` – `011`)

- **Zapnuté RLS (Row Level Security)**: Overené v migráciách `002`, `004`, `009` a `010`.
- **Tabuľka `public.magazine_articles` (migrácie `009`, `011`)**:
  - `REVOKE ALL ON public.magazine_articles FROM PUBLIC, anon, authenticated;`
  - Verejná politika `magazine_public_read_only` umožňuje čítať výhradne riadky, kde `status = 'Publikované' AND COALESCE(archived, false) = false AND approved_by_admin = true`.
  - Všetky funkcie a triggery (`touch_magazine_updated_at`) majú nastavený bezpečný `SET search_path`.
  - Migrácie používajú výhradne idempotentné `CREATE TABLE IF NOT EXISTS` a `ALTER TABLE ... ADD COLUMN IF NOT EXISTS` bez deštruktívnych príkazov `DROP TABLE` alebo `TRUNCATE`.
- **Tabuľka `public.admin_audit_logs` (migrácia `010`)**:
  - RLS zapnuté; všetky práva pre `anon` a `authenticated` sú odobraté; `service_role` má povolené iba `SELECT` a `INSERT`.
  - Databázový trigger `admin_audit_logs_prevent_mutation` (`BEFORE UPDATE OR DELETE`) vynucuje režim **iba na dopĺňanie (append-only)** a zablokuje akúkoľvek snahu o úpravu alebo vymazanie existujúcich záznamov.

---

## 3. Ochrana tajných premenných a kľúčov

- Skenovanie klientského kódu (`src/` okrem `src/server/`) a zostaveného balíka (`dist/`):
  - **Nula** reálnych tajných kľúčov (`ADMIN_ACCESS_KEY`, `SUPABASE_SECRET_KEY`, `GEMINI_API_KEY`, `ADMIN_AUDIT_IP_SALT`) v prehliadačovom kóde ani v `dist/`.
  - Jediné výskyty reťazcov `sb_secret_` alebo `service_role` v klientskom balíku pochádzajú z bezpečnostnej kontroly `evaluateSupabaseConfig` v `src/utils/supabaseClient.ts` a knižnice `@supabase/supabase-js`, ktoré naopak bránia náhodnému použitiu serverového kľúča v prehliadači.
- **Odporúčanie**: Na serveri Render udržiavať nastavenú aj samostatnú hodnotu pre `ADMIN_AUDIT_IP_SALT` (okrem `ADMIN_ACCESS_KEY`, `SUPABASE_SECRET_KEY`, `GEMINI_API_KEY`), aby hashovanie IP adries malo nezávislý kryptografický salt.

---

## 4. Testovanie ochrany proti neoprávnenému prístupu (Negative Security Matrix)

Všetky nasledujúce požiadavky boli otestované na bežiacom API s neplatným alebo chýbajúcim autorizačným tokenom (bez zásahu do produkčných dát):

| Testovaná cesta a metóda | Očakávaný výsledok | Skutočný výsledok |
| --- | --- | --- |
| `POST /api/admin/verify` | Odmietnutie `401` | `HTTP 401` |
| `GET /api/admin/magazine/articles` | Odmietnutie `401` | `HTTP 401` |
| `GET /api/admin/magazine/status` | Odmietnutie `401` | `HTTP 401` |
| `GET /api/admin/audit-logs` | Odmietnutie `401` | `HTTP 401` |
| `POST /api/admin/magazine/articles` | Odmietnutie `401` | `HTTP 401` |
| `PUT /api/admin/magazine/articles/:id` | Odmietnutie `401` | `HTTP 401` |
| `POST /api/admin/magazine/articles/:id/approve` | Odmietnutie `401` | `HTTP 401` |
| `DELETE /api/admin/magazine/articles/:id` | Odmietnutie `401` | `HTTP 401` |
| `POST /api/admin/magazine/sync-seed` | Odmietnutie `401` | `HTTP 401` |
| `POST /api/admin/magazine/search-images` | Odmietnutie `401` | `HTTP 401` |
| `POST /api/magazine/ai-draft` | Odmietnutie `401` | `HTTP 401` |
| `POST /api/admin/change-key` | Odmietnutie `401` | `HTTP 401` |

**Záver bezpečnostného auditu**: Neboli zistené žiadne kritické ani stredné zraniteľnosti. Ochrana administrácie, databázy, obrázkového systému a tajných premenných spĺňa požiadavky na bezpečnú produkčnú prevádzku.

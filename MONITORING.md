# Monitoring, dostupnosť a bezpečnostné logovanie – Observatórium Orion – Arnutovce

Tento dokument popisuje dohľad nad prevádzkou verejného portálu, backendového API servera a databázy Supabase.

---

## 1. Sledované komponenty a koncové body

| Služba | Cieľová adresa / zdroj | Čo sa overuje | Očakávaný stav |
| :--- | :--- | :--- | :--- |
| Backend API Health | `https://observatorium-orion-api.onrender.com/api/health` | Dostupnosť Express servera, stav Gemini AI (`aiConfigured`), konektivita na Supabase (`supabaseConfigured`, `databaseAvailable`, `databaseTableReady`), latencia DB (`databaseLatencyMs`) a `uptimeSeconds` | HTTP `200 OK`, všetky booleany `true` |
| Verejný feed magazínu | `https://observatorium-orion-api.onrender.com/api/magazine/articles` | Zdroj dát (`"source": "supabase"`), počet publikovaných článkov, absencia nepublikovaných návrhov | HTTP `200 OK`, `source: "supabase"`, `dbAvailable: true` |
| Frontend GitHub Pages | `https://dgio45355.github.io/observatorium-orion/` | Dostupnosť statickej SPA aplikácie a manifestu zostavenia | HTTP `200 OK` |
| Automatický GitHub Check | `.github/workflows/healthcheck.yml` | Pravidelná automatická kontrola každých 30 minút + manuálne spustenie (`workflow_dispatch`) | Zelený stav workflow |
| Bezpečnostný audit log | `public.admin_audit_logs` + API `/api/admin/audit-logs` | Prihlásenia, neúspešné pokusy, IP zablokovania (`429`), tvorba/úprava/publikácia/archivácia/mazanie článkov, AI rešerše a vyhľadávanie obrázkov | Nemenný (*append-only*) záznam chránený triggerom DB |

---

## 2. Diagnostika výpadkov a záchranné správanie

- **Výpadok databázy Supabase:**
  - Verejný feed `GET /api/magazine/articles` automaticky prepne na bezpečný zálohovaný zoznam publikovaných článkov (`"source": "fallback"`, `"dbAvailable": false`) s upozornením pre administrátora — verejná stránka nepadne.
  - Redakčné zápisy (`POST`, `PUT`, `DELETE`, `approve`) vrátia poctivú chybu `503 Service Unavailable`, aby administrátor nikdy nedostal falošné potvrdenie uloženia.
- **Výpadok alebo preťaženie Gemini AI (`503 UNAVAILABLE`):**
  - Backend používa automatický opakovaný pokus (`generateContentWithRetry`) s krátkym oneskorením a používateľovi vracia zrozumiteľnú slovenskú hlášku bez pádu servera.
- **Cold-start na Render Free pláne:**
  - Prvá požiadavka po dlhšej nečinnosti môže trvať 15–40 sekúnd. Pravidelný workflow `.github/workflows/healthcheck.yml` udržuje prehľad o dostupnosti a zachytí dlhodobý výpadok.

---

## 3. Bezpečnostné prahové hodnoty a reakcia na incidenty

| Udalosť | Prah / podmienka | Automatická ochrana | Odporúčaná reakcia administrátora |
| :--- | :--- | :--- | :--- |
| Opakované zlé admin heslo | 5 neúspešných pokusov z jednej IP | Dočasné zablokovanie na 15 minút (`HTTP 429`) + zápis `ADMIN_LOGIN_LOCKED` do `admin_audit_logs` | Skontrolovať záložku *14. História činností*; pri podozrení zmeniť `ADMIN_ACCESS_KEY` v sekcii *13. Zmena kľúča* a v Render Dashboard |
| Neautorizovaný prístup na `/api/admin/*` | Chýbajúci alebo neplatný token | Okamžité zamietnutie `HTTP 401` (alebo `403` pri CSRF origin mismatch) | Bez zásahu, prípadne skontrolovať serverové logy v Renderi |
| Degradácia `/api/health` | `databaseAvailable: false` alebo HTTP `5xx` | GitHub Actions `healthcheck.yml` odošle upozornenie o zlyhaní workflow | Overiť stav projektu `yfekbzitudruubcgeaiw` v Supabase Dashboard a premenné prostredia v Renderi |
| Vysoká latencia DB | `databaseLatencyMs > 1500 ms` opakovane | Zaznamenané v odpovedi `/api/health` | Overiť indexy v migrácii `009` a vyťaženie databázy v Supabase Reports |

---

## 4. Kontrola auditného denníka v aplikácii

1. Prihlás sa do **Astronomický magazín → Administrácia** (`#magazin/administracia`).
2. Otvor záložku **14. História činností**.
3. Každá položka zobrazuje typ operácie (`action`), slovenský popis bez surovej IP adresy, anonymizovaný príznak IP (`ip_hash` so soľou na serveri) a časovú značku.
4. Vďaka databázovému triggeru `admin_audit_logs_prevent_mutation` (migrácia `010`) nie je možné záznamy spätne upravovať ani mazať.

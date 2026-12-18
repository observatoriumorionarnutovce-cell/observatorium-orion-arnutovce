# SEO, výkon, responzivita a prístupnosť – Astronomický magazín Observatória Orion

Tento dokument sumarizuje technické opatrenia, optimalizácie a overenia z Fázy 23 pre Astronomický magazín Observatória Orion – Arnutovce.

---

## 1. Optimalizácia pre vyhľadávače (SEO)

### 1.1 Metadáta stránok a článkov
- **Jazykové nastavenie dokumentu**: Koreňový HTML prvok používa atribút `lang="sk"` a `og:locale="sk_SK"`.
- **Jedinečné titulky (`<title>`) a meta opisy (`<meta name="description">`)**:
  - `src/App.tsx` dynamicky aktualizuje titulok, meta opis, Open Graph (`og:title`, `og:description`, `og:type`, `og:url`, `og:image`), Twitter karty (`twitter:title`, `twitter:description`) aj kanonickú adresu (`<link rel="canonical">`) pre každú podstránku a každý otvorený článok magazínu.
  - Pri prechode mimo detail článku sa kanonická adresa a dynamický JSON-LD blok korektne resetujú, aby nevznikali duplicitné alebo zastarané metadáta.
- **Ochrana pred indexovaním redakčnej administrácie**:
  - Na adrese `#magazin/administracia` aplikácia automaticky nastavuje `<meta name="robots" content="noindex, nofollow" />`; všetky verejné pohľady používajú `index, follow`.

### 1.2 Štruktúrované údaje (Schema.org JSON-LD)
- `index.html` obsahuje základnú definíciu `WebSite` a `EducationalOrganization` pre Observatórium Orion – Arnutovce.
- `buildArticleJsonLd` v `src/utils/magazineLogic.ts` generuje pre každý článok `NewsArticle` / `Article` s vyplneným titulkom (`headline`), opisom (`description`), obrázkom (`image`), dátumom publikovania (`datePublished`), dátumom úpravy (`dateModified`), kategóriou (`articleSection`), kľúčovými slovami (`keywords`), kanonickým prepojením (`mainEntityOfPage`) a skutočným menom autora (`Person` alebo `Organization` pre tímové meno).

### 1.3 Súbory `robots.txt` a `sitemap.xml`
- **Statický základ**: `public/robots.txt` a `public/sitemap.xml` sú súčasťou zostavenia pre GitHub Pages a odkazujú na verejné sekcie portálu (`https://dgio45355.github.io/observatorium-orion/`).
- **Dynamický XML sitemap na backende**:
  - `GET /api/sitemap.xml` a `GET /api/magazine/sitemap.xml` generujú aktuálnu mapu stránky zo všetkých publikovaných a administrátorom schválených článkov v Supabase (overených 40 URL záznamov v `<urlset>`).

---

## 2. Výkon a optimalizácia načítavania

- **Lenivé načítavanie podstránok (Code Splitting)**: Všetky hlavné stránky vrátane `MagazinPage`, `DomovPage`, `EncyklopediaPage` a `AktualneNaOblohePage` sú načítavané cez `React.lazy` a `Suspense`.
- **Produkčné zostavenie (`npm run build`)**: Vite zostavil produkčné balíky za ~1 s do optimalizovaných chunkov bez inline blokujúcich skriptov.
- **Obrázky (`src/components/SmartImage.tsx`)**:
  - Predvolené lenivé načítavanie (`loading="lazy"`) a asynchrónne dekódovanie (`decoding="async"`).
  - Pri hlavnom hero obrázku magazínu je nastavené `loading="eager"` pre rýchly prvý náhľad (LCP).
  - Každý externý astronomický obrázok má bezpečný fallback SVG/UI blok pri výpadku siete a `referrerPolicy="no-referrer"`.
- **Písma**: Google Fonts (`Manrope`, `Space Grotesk`, `Newsreader`, `JetBrains Mono`) používajú `preconnect` a `display=swap`.

---

## 3. Responzivita (overené bez horizontálneho posúvania)

V bezhlavom prehliadači Chromium (`playwright-cli`) boli overené nasledujúce šírky obrazovky na pohľadoch `#domov`, `#magazin`, `#magazin/clanok/velka-hmlovina-v-orione-m42-trapez-a-hviezdna-porodnica`, `#magazin/udalosti` a `#magazin/administracia`:

| Šírka obrazovky | Výsledok (`scrollWidth <= innerWidth`) | Stav rozloženia |
| --- | --- | --- |
| `360 px` | `360 / 360` | Bez horizontálneho posúvania |
| `390 px` | `390 / 390` | Bez horizontálneho posúvania |
| `768 px` | `768 / 768` | Bez horizontálneho posúvania |
| `1366 px` | `1366 / 1366` | Bez horizontálneho posúvania |
| `1920 px` | `1920 / 1920` | Bez horizontálneho posúvania |

---

## 4. Prístupnosť (A11y)

- **Sémantika a nadpisy**: Každá overená podstránka obsahuje sémantický `<header>`, `<nav>`, `<main id="main-content">` a `<footer>`, ako aj jednoznačnú hierarchiu nadpisov (`<h1>` na každej stránke, `missingAlt = 0` na všetkých testovaných obrázkoch).
- **Klávesnicové ovládanie**:
  - Odkaz **Preskočiť na hlavný obsah** (`SkipToContentLink`) je k dispozícii pri prvom tabulovaní.
  - Klávesové skratky `Ctrl+K` / `Cmd+K` a `/` otvárajú rýchlu navigáciu.
  - Kláves `Escape` zatvára modálne okná a zväčšené náhľady obrázkov v detaile článku (`MagazineArticleDetail`), v multimediálnych galériách (`MagazineMultimedia`), v náhľade editora a v potvrdzovacom okne vymazania (`MagazineAdminPanel`).
- **Tlačidlá a formuláre**: Všetky vstupné polia vyhľadávania, filtrov a editora majú priradené `label` alebo `aria-label`, tlačidlá v mobilnom menu majú dotykovú výšku minimálne `44 px`.

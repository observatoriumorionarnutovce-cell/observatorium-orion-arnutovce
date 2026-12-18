# ORION AI EXPERT RESEARCH REPORT (FÁZA 27)
**Projekt:** Observatórium Orion – Arnutovce  
**Dátum:** 10. december 2026  
**Stav:** Úspešne implementované, otestované a pripravené na produkčnú prevádzku  

---

## 1. Úvod a prehľad Fázy 27

Fáza 27 predstavuje pokročilé rozšírenie inteligencie systému **Orion AI** na úroveň odborného astronomického výskumného asistenta. Systém bol obohatený o špecializovaný režim **Vedecký výskum (Research)**, prístup k autoritatívnym primárnym vedeckým databázam, pokročilý deterministický kalkulátor orbitálnych a kozmologických parametrov, analytické nástroje na porovnávanie objektov a automatizované generovanie odborných výskumných správ v slovenskom jazyku.

---

## 2. Hlavné novinky a moduly

### A. Vedecký výskumný režim (Research Mode)
- **Štruktúrovaný výskumný plán**: Pri komplexných otázkach systém automaticky rozloží úlohu na 5 logických krokov (definícia otázky, rešerš primárnych zdrojov, výpočet, komparácia s podmienkami v Arnutovciach, syntéza správy).
- **8 špecializovaných módov**: K predchádzajúcim 7 režimom (Astronóm, Učiteľ, Vedec, Výpočtár, Pozorovateľ, Analytik, Encyklopédia) pribudol plne integrovaný režim **Vedecký výskum**.

### B. Inteligentné vedecké vyhľadávanie a autoritatívne zdroje
Systém presne prepája odpovede s overenými primárnymi vedeckými zdrojmi a databázami:
1. **NASA Astrophysics Data System (ADS)** (`adsabs.harvard.edu`) — recenzovaná astrofyzikálna literatúra.
2. **arXiv Astrophysics (astro-ph)** (`arxiv.org`) — najnovšie predsttlače vedeckých prác.
3. **SIMBAD Astronomical Database** (`simbad.cds.unistra.fr`) — referenčná databáza astronomických objektov (CDS Strasbourg).
4. **VizieR Catalogue Service** (`vizier.cds.unistra.fr`) — katalógy astronomických meraní.
5. **NASA/JPL Horizons / Solar System Dynamics** (`ssd.jpl.nasa.gov`) — efemeridy a orbitálne elementy telies slnečnej sústavy.
6. **NASA Science & ESA Science / ESO Science** — oficiálne misie (Hubble, JWST, Gaia, Euclid).
7. **Minor Planet Center (MPC)** — astrometria a obežné dráhy planétok a komét.

*Pravidlo dôveryhodnosti*: Systém prísne rozlišuje medzi recenzovanou literatúrou a populárno-náučnými zdrojmi, nikdy nevymýšľa DOI ani odkazy.

### C. Vedecká analýza a porovnávanie
- Komparácia fyzikálnych parametrov objektov (hmotnosť, teplota, svietivosť, vzdialenosť, magnitúda).
- Tabuľkové prehľady s jednotkami, pôvodom údajov a explicitným uvedením neistôt merania.

### D. Pokročilý astronomický kalkulátor
Determinifistické výpočty v kóde (bez spoliehania sa na nepresné odhady LLM):
- Výpočet doby preletu svetla (Light Travel Time) pre ľubovoľnú vzdialenosť v kpc, Mpc alebo svetelných rokoch.
- Kozmologická vzdialenosť z červeného posunu ($z$) pomocou Hubble-Lemaîtreovho zákona.
- Teoretická rozlišovacia schopnosť optiky podľa Rayleighovho kritéria ($R = 1.22 \lambda / D$).
- Zorné pole okulárov, zväčšenie a limity pozorovateľnosti pre teleskop Bresser Spica 130/650 EQ3.

### E. Astronomická pozorovacia inteligencia (Arnutovce)
- Geolokácia observatória: **Arnutovce, Spiš (48.99° N, 20.53° E, 515 m n. m., Bortle 4)**.
- Prepojenie s Open-Meteo API pre aktuálne počasie, oblačnosť, vlhkosť, teplotu a výpočet rosného bodu.
- Vyhodnotenie výšky objektov nad obzorom, fázy Mesiaca a vhodnosti na vizuálne pozorovanie či astrofotografiu.

### F. Generovanie odborných výskumných správ
Automatické generovanie kompletných vedeckých správ v slovenčine s obsahom:
- Názov výskumu a dátum.
- Zadanie a metodika.
- Zoznam overených zdrojov s tier hodnotením.
- Podrobná analýza a výpočty.
- Diskusia, neistoty a obmedzenia.
- Záver a zoznam citácií.
- Pripravenosť na export.
- *Bezpečnostná zásada*: Výskumné správy sa nepublikujú automaticky do verejného magazínu — administrátor má plnú kontrolu nad publikovaním.

---

## 3. Automatizované testovanie (125 nových scenárov)

Pre Fázu 27 bol vytvorený dedikovaný testovací súbor `/src/utils/orionAiExpertIntelligence.test.ts` obsahujúci **125 nových automatických testovacích scenárov**:
1. **Rešeršný režim a plánovanie** (Scenáre 1–20)
2. **Autoritatívne vedecké vyhľadávanie** (Scenáre 21–35)
3. **Vedecká analýza a porovnávanie** (Scenáre 36–50)
4. **Pokročilý astronomický kalkulátor** (Scenáre 51–70)
5. **Pozorovacia inteligencia v Arnutovciach** (Scenáre 71–85)
6. **Analýza obrázkov a artefaktov** (Scenáre 86–95)
7. **Generovanie výskumných správ a citácií** (Scenáre 96–110)
8. **Bezpečnosť, prompt injection a chybové stavy API** (Scenáre 111–125)

Spolu s predchádzajúcimi fázami projekt úspešne prechádza **všetkými 236 testovacími scenármi** bez jediného zlyhania.

---

## 4. Záver
Orion AI je teraz plne pripravený ako špičkový vedecko-výskumný asistent pre Observatórium Orion v Arnutovciach, spĺňajúci najvyššie štandardy presnosti, bezpečnosti a odbornosti.

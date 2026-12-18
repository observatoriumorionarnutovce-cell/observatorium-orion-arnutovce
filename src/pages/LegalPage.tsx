import {
  LEGAL_DOCUMENTS_NAV,
  LEGAL_LAST_UPDATED,
  LegalPageId,
  OPERATOR_FIELDS_TO_CONFIRM,
  OPERATOR_VERIFIED_FACTS,
  REAL_STORAGE_INVENTORY,
  REAL_THIRD_PARTY_PROCESSORS,
} from '../data/legalDocumentsData';
import { NavigateFn } from '../types/navigation';
import { openCookiePreferences } from '../utils/cookieConsent';
import { OBSERVATORY_TARGET_EMAIL } from '../utils/emailForms';

interface LegalPageProps {
  pageId: LegalPageId;
  onNavigate: NavigateFn;
}

export function LegalPage({ pageId, onNavigate }: LegalPageProps) {
  const activeDoc =
    LEGAL_DOCUMENTS_NAV.find((d) => d.id === pageId) || LEGAL_DOCUMENTS_NAV[0];

  return (
    <div className="w-full py-space-lg sm:py-space-xl">
      <div className="max-w-7xl mx-auto px-margin flex flex-col gap-8">
        {/* Top Document Switcher */}
        <nav
          aria-label="Právne dokumenty observatória"
          className="bg-surface-container-low border border-outline-variant/30 rounded-2xl p-4 sm:p-5 flex flex-col gap-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-label-sm text-label-sm text-primary uppercase tracking-wider">
              Právna transparentnosť · Observatórium Orion – Arnutovce
            </span>
            <span className="font-mono text-xs text-on-surface-variant">
              Aktualizované: {LEGAL_LAST_UPDATED}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {LEGAL_DOCUMENTS_NAV.map((doc) => {
              const isCurrent = doc.id === pageId;
              return (
                <button
                  key={doc.id}
                  type="button"
                  aria-current={isCurrent ? 'page' : undefined}
                  onClick={() => onNavigate(doc.id)}
                  className={`text-left px-3.5 py-2.5 rounded-xl border transition-colors flex items-center gap-2.5 cursor-pointer min-h-[44px] ${
                    isCurrent
                      ? 'bg-primary text-on-primary border-primary font-semibold'
                      : 'bg-surface-container hover:bg-surface-container-high border-outline-variant/25 text-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
                    {doc.icon}
                  </span>
                  <span className="text-xs sm:text-sm truncate">{doc.shortTitle}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Main Document Card */}
        <article className="bg-surface-container-low border border-outline-variant/30 rounded-3xl p-6 sm:p-10 shadow-xl flex flex-col gap-8">
          <header className="border-b border-outline-variant/25 pb-6 flex flex-col gap-3">
            <div className="inline-flex items-center gap-2 text-primary font-mono text-xs uppercase tracking-wider">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {activeDoc.icon}
              </span>
              <span>Oficiálny informačný dokument webu</span>
            </div>
            <h1 className="font-headline-lg text-2xl sm:text-4xl text-on-surface">
              {activeDoc.title}
            </h1>
            <p className="font-body-lg text-on-surface-variant max-w-4xl leading-relaxed">
              {activeDoc.subtitle}
            </p>
          </header>

          {pageId === 'ochrana-osobnych-udajov' && (
            <div className="flex flex-col gap-7 text-sm sm:text-base text-on-surface-variant leading-relaxed">
              <section className="flex flex-col gap-2.5">
                <h2 className="font-headline-sm text-xl text-on-surface">
                  1. Kto spracúva vaše osobné údaje (prevádzkovateľ)
                </h2>
                <p>
                  Webovú stránku a sprievodné nástroje prevádzkuje projekt{' '}
                  <strong className="text-on-surface">Observatórium Orion – Arnutovce</strong>,
                  miesto pracoviska: Arnutovce 7, 053 13 Arnutovce, Okres Spišská Nová Ves,
                  Slovenská republika, e-mail:{' '}
                  <a
                    href={`mailto:${OBSERVATORY_TARGET_EMAIL}`}
                    className="text-primary hover:underline font-medium"
                  >
                    {OBSERVATORY_TARGET_EMAIL}
                  </a>
                  .
                </p>
                <div className="bg-surface-container rounded-xl border border-primary/35 p-4 text-xs sm:text-sm text-on-surface">
                  <strong>Poznámka k transparentnosti:</strong> Úplné identifikačné údaje
                  prevádzkovateľa (meno a priezvisko fyzickej osoby alebo obchodné meno a IČO, ak ide
                  o podnikateľskú činnosť) sú vyznačené na stránke{' '}
                  <button
                    type="button"
                    onClick={() => onNavigate('identifikacia-prevadzkovatela')}
                    className="text-primary underline cursor-pointer font-semibold"
                  >
                    Kontaktné a identifikačné údaje prevádzkovateľa
                  </button>{' '}
                  na doplnenie pred ostrým komerčným spustením. Zodpovedná osoba (DPO) nie je
                  povinná pri tomto rozsahu spracúvania.
                </div>
              </section>

              <section className="flex flex-col gap-2.5">
                <h2 className="font-headline-sm text-xl text-on-surface">
                  2. Aké údaje spracúvame, na aký účel a na akom právnom základe
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-surface-container rounded-xl border border-outline-variant/25 p-4 flex flex-col gap-2">
                    <h3 className="font-title-md text-on-surface">
                      A. Žiadosti o pozorovanie a dojednanie návštevy
                    </h3>
                    <p className="text-xs sm:text-sm">
                      <strong>Údaje:</strong> meno/prezývka, e-mail, zvolený program, preferovaný
                      dátum, počet osôb, text správy, prípadné potvrdenie sprievodu dieťaťa.
                      <br />
                      <strong>Právny základ:</strong> čl. 6 ods. 1 písm. b) GDPR – vykonanie
                      opatrení pred uzatvorením dohody o návšteve na žiadosť dotknutej osoby
                      (nevyžaduje sa vynútený súhlas).
                    </p>
                  </div>
                  <div className="bg-surface-container rounded-xl border border-outline-variant/25 p-4 flex flex-col gap-2">
                    <h3 className="font-title-md text-on-surface">
                      B. Všeobecné otázky cez kontakt alebo e-mail
                    </h3>
                    <p className="text-xs sm:text-sm">
                      <strong>Údaje:</strong> meno, e-mail, obsah otázky.
                      <br />
                      <strong>Právny základ:</strong> čl. 6 ods. 1 písm. f) GDPR – oprávnený záujem
                      odpovedať na dopyt odoslaný priamo návštevníkom.
                    </p>
                  </div>
                  <div className="bg-surface-container rounded-xl border border-outline-variant/25 p-4 flex flex-col gap-2">
                    <h3 className="font-title-md text-on-surface">
                      C. Dobrovoľný používateľský profil
                    </h3>
                    <p className="text-xs sm:text-sm">
                      <strong>Údaje:</strong> prezývka, voliteľné meno a astronomické záznamy.
                      <br />
                      <strong>Právny základ:</strong> čl. 6 ods. 1 písm. a) GDPR – výslovný a
                      dobrovoľný súhlas používateľa. Súhlas možno kedykoľvek odvolať v profile
                      alebo zaslaním správy na {OBSERVATORY_TARGET_EMAIL}.
                    </p>
                  </div>
                  <div className="bg-surface-container rounded-xl border border-outline-variant/25 p-4 flex flex-col gap-2">
                    <h3 className="font-title-md text-on-surface">
                      D. Lokálne dáta v prehliadači, Orion AI a bezpečnosť API
                    </h3>
                    <p className="text-xs sm:text-sm">
                      <strong>Údaje:</strong> denník pozorovaní, plánovač, záložky a lokálny profil
                      (len pri vašom povolení ukladania podľa § 109 ods. 8 zákona č. 452/2021 Z. z.);
                      na serveri sa pri obrane pred útokmi spracúva dočasné obmedzenie požiadaviek
                      (rate limit) a jednosmerný hash IP pri redakčnom prihlásení.
                    </p>
                  </div>
                </div>
              </section>

              <section className="flex flex-col gap-2.5">
                <h2 className="font-headline-sm text-xl text-on-surface">
                  3. Ochrana detí a mladistvých
                </h2>
                <p>
                  Podľa čl. 8 GDPR a § 15 zákona č. 18/2018 Z. z. môže osoba mladšia ako 16 rokov
                  poskytnúť súhlas na informačné služby iba prostredníctvom alebo so súhlasom
                  zákonného zástupcu. Pri rezervácii pozorovania s účasťou dieťaťa formulár vyžaduje,
                  aby žiadosť a potvrdenie pravidiel vykonal rodič alebo zákonný zástupca.
                </p>
              </section>

              <section className="flex flex-col gap-3">
                <h2 className="font-headline-sm text-xl text-on-surface">
                  4. Príjemcovia údajov, externé služby a prenos do tretích krajín
                </h2>
                <p>
                  Vaše údaje nepredávame ani neprenajímame žiadnym tretím stranám na reklamu. Pri
                  prevádzke webu sa však technicky využívajú tieto konkrétne služby:
                </p>
                <div className="grid grid-cols-1 gap-3">
                  {REAL_THIRD_PARTY_PROCESSORS.map((proc) => (
                    <div
                      key={proc.name}
                      className="bg-surface-container rounded-xl border border-outline-variant/25 p-4 flex flex-col gap-1"
                    >
                      <div className="font-title-md text-on-surface">{proc.name}</div>
                      <p className="text-xs sm:text-sm">{proc.purpose}</p>
                      <p className="text-xs text-on-surface-variant/90">
                        <strong>Rozsah údajov:</strong> {proc.dataProcessed} ·{' '}
                        <strong>Lokalita / prenos:</strong> {proc.regionNote}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="flex flex-col gap-2.5">
                <h2 className="font-headline-sm text-xl text-on-surface">
                  5. Doba uchovávania údajov
                </h2>
                <ul className="list-disc pl-5 flex flex-col gap-1.5">
                  <li>
                    <strong>Lokálne údaje v prehliadači:</strong> uchovávajú sa výhradne vo vašom
                    zariadení, kým ich nevymažete v sekcii Môj profil, v nastaveniach prehliadača
                    alebo odvolaním súhlasu s cookies.
                  </li>
                  <li>
                    <strong>Správa používateľského profilu:</strong> do vymazania profilu alebo odvolania vášho súhlasu.
                  </li>
                  <li>
                    <strong>Kontaktné a rezervačné e-maily:</strong> po dobu nevyhnutnú na vybavenie
                    žiadosti a prípadné následné riešenie termínu [konkrétnu lehotu v mesiacoch
                    potvrdí prevádzkovateľ].
                  </li>
                  <li>
                    <strong>Bezpečnostný prístupový token administrácie:</strong> najviac 30 minút od
                    poslednej aktivity.
                  </li>
                </ul>
              </section>

              <section className="flex flex-col gap-2.5">
                <h2 className="font-headline-sm text-xl text-on-surface">
                  6. Vaše práva podľa GDPR (čl. 15 – 22) a právo podať sťažnosť
                </h2>
                <p>
                  Máte právo požadovať prístup k svojim osobným údajom, ich opravu, vymazanie
                  („zabudnutie“), obmedzenie spracúvania, prenosnosť údajov (pri automatizovanom
                  spracúvaní na základe súhlasu/zmluvy), právo namietať pri oprávnenom záujme a
                  kedykoľvek odvolať udelený súhlas. Tieto práva si môžete uplatniť e-mailom na{' '}
                  <a
                    href={`mailto:${OBSERVATORY_TARGET_EMAIL}`}
                    className="text-primary hover:underline font-medium"
                  >
                    {OBSERVATORY_TARGET_EMAIL}
                  </a>
                  .
                </p>
                <p>
                  Ak sa domnievate, že spracúvanie vašich osobných údajov porušuje platné predpisy,
                  máte právo podať návrh na začatie konania o ochrane osobných údajov dozornému
                  orgánu: <strong>Úrad na ochranu osobných údajov Slovenskej republiky</strong>,
                  Hraničná 12, 820 07 Bratislava 27 (
                  <a
                    href="https://dataprotection.gov.sk"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-electric hover:underline"
                  >
                    dataprotection.gov.sk
                  </a>
                  ).
                </p>
              </section>
            </div>
          )}

          {pageId === 'podmienky-pouzivania' && (
            <div className="flex flex-col gap-7 text-sm sm:text-base text-on-surface-variant leading-relaxed">
              <section className="flex flex-col gap-2.5">
                <h2 className="font-headline-sm text-xl text-on-surface">
                  1. Rozsah platnosti a charakter projektu
                </h2>
                <p>
                  Tieto podmienky upravujú používanie webovej aplikácie Observatórium Orion –
                  Arnutovce (digitálne planetárium, encyklopédia 2 000 astronomických objektov,
                  Astronomický magazín, komunitné sekcie a asistenčné nástroje) ako aj postup pri zasielaní žiadostí o osobné pozorovanie oblohy na dvore v
                  Arnutovciach.
                </p>
                <p>
                  Projekt je prezentovaný ako amatérsky astronomický projekt vo vývoji. Používanie
                  online vzdelávacích a informačných modulov je bezplatné a bez záväznej platobnej
                  povinnosti.
                </p>
              </section>

              <section className="flex flex-col gap-2.5">
                <h2 className="font-headline-sm text-xl text-on-surface">
                  2. Osobná účasť na pozorovaniach a vekové pravidlá
                </h2>
                <ul className="list-disc pl-5 flex flex-col gap-1.5">
                  <li>
                    Odoslanie formulára na stránke Kontakt nepredstavuje automatické potvrdenie
                    rezervácie. Termín je záväzný až po vzájomnom e-mailovom potvrdení a pri
                    priaznivom počasí.
                  </li>
                  <li>
                    Základný príspevok / vstupné pri bežnej návšteve je <strong>1 € / osoba</strong>{' '}
                    uhrádzané v hotovosti na mieste (osobitné alebo súkromné programy majú cenu
                    oznámenú vopred pred potvrdením). Online platobná brána na webe nie je zapojená.
                  </li>
                  <li>
                    Návštevníci sú povinní dodržiavať{' '}
                    <button
                      type="button"
                      onClick={() => onNavigate('pravidla')}
                      className="text-primary underline cursor-pointer font-semibold"
                    >
                      Pravidlá pre návštevníkov
                    </button>
                    , najmä prísny zákaz pozorovania Slnka bez certifikovaného filtra, zákaz ohňa a
                    alkoholu a sprievod detí zákonným zástupcom (večerné od 6 r., Slnko od 8 r.).
                  </li>
                </ul>
              </section>

              <section className="flex flex-col gap-2.5">
                <h2 className="font-headline-sm text-xl text-on-surface">
                  3. Vzdelávací obsah, Orion AI a meteorologické odhady
                </h2>
                <ul className="list-disc pl-5 flex flex-col gap-1.5">
                  <li>
                    Informácie v encyklopédii, magazíne a výpočty efemeríd slúžia výhradne na
                    vzdelávacie a amatérsko-pozorovacie účely.
                  </li>
                  <li>
                    Odpovede asistenta <strong>Orion AI</strong> generuje jazykový model a môžu
                    obsahovať nepresnosti; neslúžia ako bezpečnostná ani certifikovaná odborná
                    garancia (napr. pri pozorovaní Slnka vždy platia prísne bezpečnostné pokyny
                    prístroja a organizátora).
                  </li>
                  <li>
                    Predpoveď počasia vychádza z verejného modelu Open-Meteo a hodnota Bortle 4 /
                    kvalita oblohy je orientačný modelový odhad lokality, nie priebežne kalibrované
                    prístrojové meranie.
                  </li>
                </ul>
              </section>

              <section className="flex flex-col gap-2.5">
                <h2 className="font-headline-sm text-xl text-on-surface">
                  4. Autorské práva, licencie médií a prípustné používanie
                </h2>
                <p>
                  Vlastné texty, databázy a zdrojový obsah webu patria projektu Observatórium Orion –
                  Arnutovce, ak nie je pri konkrétnom prvku uvedené inak. Použité vedecké
                  fotografie vesmíru pochádzajú z verejných archívov NASA, ESA,
                  ESO, JWST a Wikimedia Commons v súlade s ich príslušnými verejnými licenciami a
                  uvedením kreditu pri snímke.
                </p>
                <p>
                  Zakazuje sa akékoľvek automatizované preťažovanie API, pokusy o neoprávnený prístup
                  k redakčnej administrácii alebo vkladanie škodlivého či nezákonného obsahu do
                  formulárov a chatu.
                </p>
              </section>

              <section className="flex flex-col gap-2.5">
                <h2 className="font-headline-sm text-xl text-on-surface">
                  5. Rozhodné právo a riešenie sporov
                </h2>
                <p>
                  Tieto podmienky sa riadia právnym poriadkom Slovenskej republiky. Prípadné otázky
                  alebo podnety adresujte prioritne e-mailom na {OBSERVATORY_TARGET_EMAIL}. Ak by sa
                  na konkrétnu službu vzťahovala spotrebiteľská legislatíva, spotrebiteľ má právo
                  obrátiť sa na subjekt alternatívneho riešenia sporov (Slovenská obchodná inšpekcia
                  – soi.sk) alebo na platformu EÚ pre riešenie sporov online.
                </p>
              </section>
            </div>
          )}

          {pageId === 'zasady-cookies' && (
            <div className="flex flex-col gap-7 text-sm sm:text-base text-on-surface-variant leading-relaxed">
              <section className="flex flex-col gap-3">
                <h2 className="font-headline-sm text-xl text-on-surface">
                  1. Ako používame cookies a lokálne úložisko prehliadača
                </h2>
                <p>
                  V súlade s § 109 ods. 8 zákona č. 452/2021 Z. z. o elektronických komunikáciách a
                  smernicou ePrivacy ukladáme do vášho zariadenia údaje iba v rozsahu nevyhnutnom pre
                  technické fungovanie alebo na základe vášho dobrovoľného súhlasu.
                </p>
                <div className="bg-surface-container rounded-xl border border-electric/35 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex flex-col gap-1 text-xs sm:text-sm text-on-surface">
                    <strong>Zero-tracking prísľub (overené v kóde):</strong>
                    <span className="text-on-surface-variant">
                      Web nepoužíva Google Analytics, Meta Pixel, reklamné siete ani profilovacie
                      cookies tretích strán.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={openCookiePreferences}
                    className="px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-container text-on-primary font-title-md text-xs sm:text-sm cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    Upraviť / odvolať súhlas
                  </button>
                </div>
              </section>

              <section className="flex flex-col gap-3">
                <h2 className="font-headline-sm text-xl text-on-surface">
                  2. Kategórie ukladania a režimy súhlasu
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm">
                  <div className="bg-surface-container rounded-xl border border-outline-variant/25 p-4 flex flex-col gap-1.5">
                    <span className="font-mono text-xs text-primary uppercase font-semibold">
                      Povoliť všetko (Funkčné)
                    </span>
                    <p>
                      Zapamätá si váš denník pozorovaní, záložky magazínu, chatovú históriu Orion AI
                      a lokálny profil medzi návštevami.
                    </p>
                  </div>
                  <div className="bg-surface-container rounded-xl border border-outline-variant/25 p-4 flex flex-col gap-1.5">
                    <span className="font-mono text-xs text-electric uppercase font-semibold">
                      Iba nevyhnutné
                    </span>
                    <p>
                      Do prehliadača sa uloží iba samotný záznam o vašom odmietnutí voliteľných
                      dát (<code>orion_cookie_consent_v1</code>), aby sa vám okno zbytočne neotváralo
                      pri každom načítaní stránky. Všetky voliteľné dáta zostávajú iba v dočasnej
                      pamäti karty.
                    </p>
                  </div>
                  <div className="bg-surface-container rounded-xl border border-outline-variant/25 p-4 flex flex-col gap-1.5">
                    <span className="font-mono text-xs text-error uppercase font-semibold">
                      Úplne nič neukladať (Vymazať)
                    </span>
                    <p>
                      Okamžite vymaže localStorage, sessionStorage aj ne-HttpOnly cookies. Keďže sa
                      nezapíše ani potvrdenie o odmietnutí, pri úplne novom načítaní okna sa vás
                      prehliadač korektne opýta znova.
                    </p>
                  </div>
                </div>
              </section>

              <section className="flex flex-col gap-3">
                <h2 className="font-headline-sm text-xl text-on-surface">
                  3. Úplný technický zoznam kľúčov v kóde aplikácie
                </h2>
                <div className="overflow-x-auto rounded-xl border border-outline-variant/30">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead className="bg-surface-container text-on-surface uppercase font-mono text-[11px]">
                      <tr>
                        <th className="p-3 border-b border-outline-variant/25">Kľúč / Názov</th>
                        <th className="p-3 border-b border-outline-variant/25">Mechanizmus</th>
                        <th className="p-3 border-b border-outline-variant/25">Kategória</th>
                        <th className="p-3 border-b border-outline-variant/25">Účel</th>
                        <th className="p-3 border-b border-outline-variant/25">Doba uloženia</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant/20">
                      {REAL_STORAGE_INVENTORY.map((item) => (
                        <tr key={item.key} className="hover:bg-surface-container/50">
                          <td className="p-3 font-mono text-xs text-on-surface font-medium align-top">
                            {item.key}
                          </td>
                          <td className="p-3 align-top whitespace-nowrap">{item.mechanism}</td>
                          <td className="p-3 align-top">{item.category}</td>
                          <td className="p-3 align-top">{item.purpose}</td>
                          <td className="p-3 align-top">{item.retention}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          )}

          {pageId === 'pravidla-zrusenia-rezervacie' && (
            <div className="flex flex-col gap-7 text-sm sm:text-base text-on-surface-variant leading-relaxed">
              <section className="flex flex-col gap-2.5">
                <h2 className="font-headline-sm text-xl text-on-surface">
                  1. Ako funguje rezervácia a platba
                </h2>
                <p>
                  Tento web neobsahuje online platobnú bránu ani elektronický košík. Odoslaním
                  kontaktného formulára vyjadrujete nezáväzný záujem o termín pozorovania, ktorý sa
                  stáva platnou dohodou až po jeho individuálnom potvrdení e-mailom.
                </p>
                <p>
                  Základný vstupný príspevok / poplatok je{' '}
                  <strong className="text-on-surface">1 € / osoba v hotovosti priamo na mieste</strong>{' '}
                  (osobitné alebo súkromné programy majú podmienky a cenu oznámenú vopred).
                  Všetky vzdelávacie a informačné moduly webu (encyklopédia, planetárium, magazín) sú
                  bezplatné.
                </p>
              </section>

              <section className="flex flex-col gap-2.5">
                <h2 className="font-headline-sm text-xl text-on-surface">
                  2. Zrušenie alebo zmena termínu zo strany návštevníka
                </h2>
                <ul className="list-disc pl-5 flex flex-col gap-1.5">
                  <li>
                    Ak sa na dohodnuté pozorovanie nemôžete dostaviť, oznámte nám to čo najskôr
                    e-mailom na{' '}
                    <a
                      href={`mailto:${OBSERVATORY_TARGET_EMAIL}`}
                      className="text-primary hover:underline font-medium"
                    >
                      {OBSERVATORY_TARGET_EMAIL}
                    </a>
                    .
                  </li>
                  <li>
                    Zrušenie alebo presun rezervácie je <strong>bezplatné a bez akýchkoľvek storno poplatkov</strong>.
                  </li>
                  <li>
                    Pri neúčasti bez predchádzajúceho oznámenia (no-show) sa po 15 minútach od
                    dohodnutého začiatku miesto môže uvoľniť alebo program zrušiť.
                  </li>
                </ul>
              </section>

              <section className="flex flex-col gap-2.5">
                <h2 className="font-headline-sm text-xl text-on-surface">
                  3. Zrušenie alebo prerušenie zo strany observatória (najmä počasie)
                </h2>
                <ul className="list-disc pl-5 flex flex-col gap-1.5">
                  <li>
                    Astronomické pozorovanie je priamo závislé od jasnej oblohy. Pri zamračenej
                    oblohe, daždi, búrke, hmle alebo silnom vetre sa pozorovanie neuskutoční alebo sa
                    z bezpečnostných dôvodov okamžite preruší.
                  </li>
                  <li>
                    O zrušení alebo náhradnom termíne informujeme návštevníkov e-mailom v deň
                    pozorovania podľa vývoja počasia.
                  </li>
                  <li>
                    Pri zrušení alebo nevykonaní programu zo strany observatória nevzniká návštevníkovi
                    žiadna povinnosť úhrady. Ak by pri výnimočnom vopred dohodnutom individuálnom
                    programe bola dobrovoľne prijatá platba vopred, vracia sa v plnej výške do 14
                    dní rovnakým alebo dohodnutým bezhotovostným spôsobom (prípadne sa na želanie
                    návštevníka presunie na náhradný termín).
                  </li>
                </ul>
              </section>

              <section className="bg-surface-container rounded-xl border border-electric/35 p-4 text-xs sm:text-sm text-on-surface">
                <strong>Otvorená poznámka pre prevádzkovateľa (z Pravidiel návštevy):</strong> V
                sekcii 29 Pravidiel je vyznačená poznámka na konečné potvrdenie výšky základného
                vstupu (1 € vs. historická zmienka o 0,50 €). Pred komerčným predajom vstupeniek na
                diaľku (online platba) je potrebné doplniť osobitnú informáciu o uplatnení práva na
                odstúpenie od zmluvy na voľnočasové podujatie s presným dátumom podľa zákona č.
                108/2024 Z. z.
              </section>
            </div>
          )}

          {pageId === 'pristupnost' && (
            <div className="flex flex-col gap-7 text-sm sm:text-base text-on-surface-variant leading-relaxed">
              <section className="flex flex-col gap-2.5">
                <h2 className="font-headline-sm text-xl text-on-surface">
                  1. Digitálna prístupnosť webu (WCAG 2.2 AA & STN EN 301 549)
                </h2>
                <p>
                  Snažíme sa, aby bol web Observatória Orion – Arnutovce zrozumiteľný a použiteľný
                  pre čo najširší okruh návštevníkov vrátane používateľov čítačiek obrazovky a
                  ovládania pomocou klávesnice. Smerujeme k súladu s odporúčaniami{' '}
                  <strong>WCAG 2.2 úrovne AA</strong> a európskej smernice (EÚ) 2019/882
                  (implementovanej zákonom č. 351/2022 Z. z. o prístupnosti výrobkov a služieb pre
                  osoby so zdravotným postihnutím, v rozsahu uplatniteľnom na prevádzkovateľa).
                </p>
                <ul className="list-disc pl-5 flex flex-col gap-1.5">
                  <li>
                    <strong>Klávesnica a focus:</strong> Hlavná navigácia, odkazy preskočenia na
                    obsah (<code>Preskočiť na hlavný obsah</code>), modálne okná, formuláre a ovládacie
                    tlačidlá podporujú pohyb klávesmi Tab / Enter / Escape.
                  </li>
                  <li>
                    <strong>Kontrast a téma:</strong> Web ponúka tmavý nočný režim (šetrný k zraku pri
                    pozorovaní) aj svetlý denný režim s upraveným kontrastom textov a prvkov.
                  </li>
                  <li>
                    <strong>Pohyb a animácie:</strong> Rešpektujeme systémové nastavenie obmedzenia
                    pohybu (<code>prefers-reduced-motion</code>).
                  </li>
                </ul>
              </section>

              <section className="flex flex-col gap-2.5">
                <h2 className="font-headline-sm text-xl text-on-surface">
                  2. Známe technické obmedzenia digitálneho obsahu
                </h2>
                <p>
                  Pri niektorých vedeckých vizualizáciách (najmä interaktívne 3D planetárium
                  WebGL/Three.js a SVG mapy oblohy) môže byť ovládanie čítačkou obrazovky obmedzené
                  povahou priestorovej grafiky. Pre všetky hlavné informácie o planétach a objektoch
                  poskytujeme plne textové tabuľky a články v Encyklopédii a Magazíne.
                </p>
              </section>

              <section className="flex flex-col gap-2.5">
                <h2 className="font-headline-sm text-xl text-on-surface">
                  3. Fyzická prístupnosť pozorovacieho miesta v Arnutovciach
                </h2>
                <div className="bg-surface-container rounded-xl border border-primary/35 p-4 text-on-surface flex flex-col gap-2">
                  <p>
                    <strong>Úprimné upozornenie k terénu:</strong> Pozorovanie prebieha na vonkajšom
                    dvore alebo priľahlej lúke v tme pri tlmenom červenom svetle. V súlade s bodom
                    23 Pravidiel pre návštevníkov observatórium{' '}
                    <strong>
                      nemôže automaticky garantovať plný bezbariérový prístup bez predchádzajúcej
                      osobnej dohody
                    </strong>{' '}
                    (návštevníci musia počítať s možným nerovným terénom, schodmi a prahmi).
                  </p>
                  <p className="text-xs sm:text-sm text-on-surface-variant">
                    Vstup s osobným sprievodcom alebo asistenčným psom je vítaný; individuálne
                    požiadavky vopred prekonzultujeme tak, aby sme zaistili bezpečný pohyb a
                    komfortný prístup k okuláru teleskopu.
                  </p>
                </div>
              </section>

              <section className="flex flex-col gap-2.5">
                <h2 className="font-headline-sm text-xl text-on-surface">
                  4. Nahlásenie bariéry alebo návrh na zlepšenie
                </h2>
                <p>
                  Ak narazíte na akúkoľvek bariéru v prístupnosti na webe alebo pri príprave návštevy,
                  napíšte nám prosím na{' '}
                  <a
                    href={`mailto:${OBSERVATORY_TARGET_EMAIL}?subject=Pr%C3%ADstupnos%C5%A5%20webu`}
                    className="text-primary hover:underline font-medium"
                  >
                    {OBSERVATORY_TARGET_EMAIL}
                  </a>
                  . Podnety preverujeme a odstraňujeme priebežne.
                </p>
              </section>
            </div>
          )}

          {pageId === 'identifikacia-prevadzkovatela' && (
            <div className="flex flex-col gap-7 text-sm sm:text-base text-on-surface-variant leading-relaxed">
              <section className="flex flex-col gap-3">
                <h2 className="font-headline-sm text-xl text-on-surface">
                  1. Overené údaje zo zdrojovej dokumentácie projektu
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {OPERATOR_VERIFIED_FACTS.map((item) => (
                    <div
                      key={item.label}
                      className="bg-surface-container rounded-xl border border-outline-variant/25 p-4 flex flex-col gap-1"
                    >
                      <span className="text-xs font-mono uppercase tracking-wider text-primary">
                        {item.label}
                      </span>
                      <span className="text-sm text-on-surface font-medium break-all">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="flex flex-col gap-3">
                <h2 className="font-headline-sm text-xl text-on-surface">
                  2. Chýbajúce zákonné údaje na potvrdenie a doplnenie prevádzkovateľom
                </h2>
                <p>
                  V záujme právnej pravdivosti tento dokument{' '}
                  <strong>neuvádza žiadne vymyslené IČO, DIČ ani názov spoločnosti</strong>. Ak
                  prevádzkovateľ vykonáva činnosť ako podnikateľ (živnosť / obchodná spoločnosť)
                  alebo ponúka pravidelné platené služby podľa § 4 zákona č. 22/2004 Z. z. a zákona
                  č. 108/2024 Z. z., je povinný pred spustením ostrej prevádzky doplniť nižšie
                  uvedené údaje:
                </p>
                <div className="flex flex-col gap-3">
                  {OPERATOR_FIELDS_TO_CONFIRM.map((gap) => (
                    <div
                      key={gap.field}
                      className="bg-surface-container rounded-xl border border-tertiary/45 p-4 flex flex-col gap-1"
                    >
                      <div className="font-title-md text-on-surface">{gap.field}</div>
                      <p className="text-xs sm:text-sm text-on-surface-variant">{gap.note}</p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* Cross-navigation CTA footer */}
          <footer className="border-t border-outline-variant/25 pt-6 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onNavigate('kontakt')}
              className="px-5 py-2.5 rounded-xl bg-primary text-on-primary hover:bg-primary-container font-title-md text-sm cursor-pointer transition-colors"
            >
              Kontaktovať observatórium
            </button>
            <button
              type="button"
              onClick={() => onNavigate('pravidla')}
              className="px-5 py-2.5 rounded-xl bg-surface-container-high hover:bg-surface-bright border border-outline-variant/35 text-on-surface font-title-md text-sm cursor-pointer transition-colors"
            >
              Pravidlá pre návštevníkov
            </button>
          </footer>
        </article>
      </div>
    </div>
  );
}

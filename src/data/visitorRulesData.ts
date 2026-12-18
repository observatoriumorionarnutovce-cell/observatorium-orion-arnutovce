export interface VisitorRuleSubsection {
  subtitle: string;
  items: string[];
}

export type VisitorRuleHighlight =
  | 'solar-danger'
  | 'fire-danger'
  | 'practical-warning'
  | 'organizer-confirm';

export interface VisitorRuleSection {
  id: string;
  number: string;
  title: string;
  icon: string;
  intro: string;
  highlight?: VisitorRuleHighlight;
  organizerConfirmNote?: string;
  items: string[];
  subsections?: VisitorRuleSubsection[];
}

export interface KeyRuleSummaryItem {
  id: string;
  icon: string;
  text: string;
  emphasis?: 'warning' | 'danger' | 'gold';
}

export const RULES_LAST_UPDATED = '5. 12. 2026';

export const VISITOR_CONFIRMATION_STATEMENTS = {
  visitor:
    'Potvrdzujem, že som sa oboznámil/a s pravidlami návštevníkov Observatória Orion – Arnutovce a súhlasím s ich dodržiavaním počas návštevy.',
  parentOrGuardian:
    'Ako rodič alebo zákonný zástupca potvrdzujem, že som sa oboznámil/a s pravidlami návštevníkov a oboznámim s nimi aj dieťa, ktoré sprevádzam.',
  legalDistinctionNote:
    'Potvrdenie oboznámenia sa s pravidlami nie je právnym súhlasom so spracovaním osobných údajov ani so zverejňovaním fotografií.',
} as const;

export const KEY_VISITOR_RULES: KeyRuleSummaryItem[] = [
  { id: 'prichod', icon: 'schedule', text: 'Príchod 5 až 10 minút pred začiatkom programu.', emphasis: 'gold' },
  { id: 'vecer-vek', icon: 'nights_stay', text: 'Večerné pozorovanie je prístupné návštevníkom od 6 rokov.' },
  { id: 'deti-sprievod', icon: 'escalator_warning', text: 'Deti vo veku 6 až 12 rokov musia byť sprevádzané rodičom a ďalšou dospelou osobou podľa pravidla organizátora.' },
  { id: 'slnko-vek', icon: 'wb_sunny', text: 'Pozorovanie Slnka (iba v sobotu) od 8 rokov výhradne pod priamym dohľadom organizátora.', emphasis: 'warning' },
  { id: 'teleskop', icon: 'visibility', text: 'Teleskop sa používa iba podľa pokynov organizátora a pod jeho dohľadom.' },
  { id: 'mobily', icon: 'smartphone', text: 'Mobilné telefóny musia byť v tichom režime a displeje stlmené na minimum.' },
  { id: 'svetlo', icon: 'flash_off', text: 'Zákaz blesku a silného bieleho svetla počas pozorovania.' },
  { id: 'ohen', icon: 'local_fire_department', text: 'Úplný zákaz ohňa, sviečok, otvoreného plameňa, grilovania a pyrotechniky.', emphasis: 'danger' },
  { id: 'alkohol', icon: 'no_drinks', text: 'Konzumácia alkoholu počas návštevy je zakázaná.', emphasis: 'danger' },
  { id: 'psy', icon: 'pets', text: 'Psy sú povolené iba po dohode, na vôdzke (asistenčné psy sú povolené).' },
  { id: 'skupina', icon: 'groups', text: 'Návštevníci musia zostať so skupinou a nesmú sa samostatne vzďaľovať.' },
  { id: 'toaleta', icon: 'wc', text: 'V areáli observatória sa nenachádza toaleta.', emphasis: 'warning' },
  { id: 'parkovanie', icon: 'local_parking', text: 'Pri observatóriu nie je parkovisko.', emphasis: 'warning' },
  { id: 'wifi', icon: 'wifi_off', text: 'Observatórium neposkytuje návštevníkom Wi-Fi pripojenie.', emphasis: 'warning' },
  { id: 'rezervacia', icon: 'event_available', text: 'Návšteva je možná iba na základe vopred potvrdenej rezervácie.' },
  { id: 'cena', icon: 'payments', text: 'Základná cena návštevy je symbolické 1 € za osobu (v hotovosti na mieste).', emphasis: 'gold' },
];

export const VISITOR_RULE_SECTIONS: VisitorRuleSection[] = [
  {
    id: 'vekove-podmienky',
    number: '01',
    title: 'Vekové podmienky a dohľad nad deťmi',
    icon: 'escalator_warning',
    intro:
      'Vekové pravidlá rozlišujú medzi večerným pozorovaním a denným pozorovaním Slnka. Rodič alebo zákonný zástupca zodpovedá za dohľad nad dieťaťom v rozsahu svojich zákonných povinností.',
    items: [
      'Večerného astronomického pozorovania sa môžu zúčastniť návštevníci od 6 rokov.',
      'Deti vo veku od 6 do 12 rokov musia byť počas celej návštevy sprevádzané rodičom a ďalšou dospelou osobou podľa pravidla organizátora.',
      'Deti musia zostať počas celej návštevy pod dohľadom svojich dospelých sprievodcov a nesmú sa bez povolenia organizátora vzďaľovať od skupiny.',
      'Deti musia dodržiavať všetky bezpečnostné pokyny organizátora.',
      'Pri pozorovaní Slnka platí samostatná veková hranica: zúčastniť sa môžu deti od 8 rokov, a to výhradne pod priamym dohľadom organizátora.',
    ],
  },
  {
    id: 'rezervacie-ucast',
    number: '02',
    title: 'Rezervácie a podmienky účasti',
    icon: 'event_available',
    intro:
      'Observatórium Orion – Arnutovce je malé amatérske astronomické pozorovacie pracovisko s obmedzenými technickými možnosťami, preto návšteva prebieha len organizovane.',
    items: [
      'Návšteva observatória je možná iba na základe predchádzajúcej rezervácie alebo individuálnej dohody s organizátorom.',
      'Rezervácia je platná až po jej potvrdení organizátorom.',
      'Pri rezervácii je potrebné uviesť presný počet návštevníkov a pravdivé kontaktné údaje.',
      'Každú zmenu počtu návštevníkov treba oznámiť organizátorovi vopred.',
      'Organizátor určuje maximálnu kapacitu jednotlivých návštev a môže odmietnuť účasť osôb nad dohodnutú kapacitu.',
      'Rezervácia sa vzťahuje na dohodnutý dátum a čas.',
      'Rezervácia nezaručuje pozorovanie konkrétneho astronomického objektu, pretože viditeľnosť závisí od počasia, ročného obdobia a aktuálnych podmienok na oblohe.',
    ],
  },
  {
    id: 'prichod-meskanie',
    number: '03',
    title: 'Príchod, začiatok návštevy a meškanie',
    icon: 'schedule',
    intro:
      'Presný príchod umožňuje pokojné privítanie skupiny a povinné bezpečnostné poučenie ešte pred prácou s ďalekohľadom v tme.',
    items: [
      'Návštevníkom odporúčame prísť 5 až 10 minút pred začiatkom programu (skorší príchod je možný len po dohode).',
      'Návšteva sa začína v dohodnutom čase podľa rezervácie; organizátor privíta celú skupinu a oboznámi ju s priebehom programu.',
      'Pred začiatkom pozorovania musí každý návštevník absolvovať bezpečnostné poučenie a rešpektovať pokyny organizátora.',
    ],
    subsections: [
      {
        subtitle: 'Meškanie',
        items: [
          'Ak návštevník vie, že bude meškať, musí o tom vopred informovať organizátora.',
          'Maximálne tolerované meškanie je 15 minút.',
          'Ak návštevník príde neskôr ako 15 minút a meškanie vopred neoznámil, organizátor nemusí umožniť jeho vstup.',
          'Organizátor môže pri neskorom príchode skrátiť čas návštevy; meškanie nepredlžuje rezervovaný program.',
          'Návštevníci sa nesmú samostatne pohybovať v tmavom areáli – o pripojení k skupine rozhoduje organizátor.',
        ],
      },
    ],
  },
  {
    id: 'cennik-platby',
    number: '04',
    title: 'Cenník a platobné podmienky',
    icon: 'payments',
    intro:
      'Vstupné má symbolický charakter a podmienky úhrady sú návštevníkom známe vopred pred potvrdením termínu.',
    items: [
      'Základná cena bežnej návštevy je symbolické 1 € za osobu.',
      'Poplatok platí každý návštevník vrátane detí.',
      'Cena musí byť návštevníkovi oznámená pred potvrdením rezervácie.',
      'Platba prebieha v hotovosti na mieste.',
      'Špeciálne programy, súkromné pozorovania alebo mimoriadne aktivity môžu mať samostatnú cenu oznámenú vopred.',
      'Ak organizátor zruší návštevu z dôvodu nepriaznivého počasia, poplatok za túto návštevu sa neúčtuje.',
    ],
  },
  {
    id: 'zrusenie-zmena',
    number: '05',
    title: 'Zrušenie a zmena rezervácie',
    icon: 'event_busy',
    highlight: 'organizer-confirm',
    organizerConfirmNote:
      'Položka na potvrdenie organizátorom: Organizátor uviedol súčasne zrušenie bez storno poplatku aj prípadný poplatok 0,50 €. Výška a podmienky poplatku 0,50 € za neskoré zrušenie alebo nedostavenie sa bez oznámenia musia byť pred zavedením jednoznačne potvrdené a oznámené vopred. Dovtedy sa tento poplatok neprezentuje ako automaticky platný.',
    intro:
      'Ak sa nemôžete zúčastniť rezervovaného termínu, dajte nám vedieť e-mailom čo najskôr, aby sme miesto mohli uvoľniť ďalším záujemcom.',
    items: [
      'Zrušenie rezervácie sa uskutočňuje e-mailom s uvedením mena a dátumu rezervácie; organizátor zrušenie potvrdí e-mailom.',
      'Návštevník môže požiadať o náhradný termín, ktorý sa dohodne individuálne.',
      'Ak sa návštevník nedostaví bez predchádzajúceho oznámenia, rezervácia sa považuje za nevyužitú.',
      'Opakované nedostavenie sa bez oznámenia môže viesť k obmedzeniu budúcich rezervácií.',
      'Organizátor môže návštevu zrušiť alebo presunúť z dôvodu počasia, technických problémov alebo bezpečnosti a informuje návštevníka e-mailom.',
    ],
  },
  {
    id: 'pocasie-podmienky',
    number: '06',
    title: 'Počasie a podmienky pozorovania',
    icon: 'cloud',
    intro:
      'Astronomické pozorovanie pod holým nebom závisí od aktuálneho stavu oblohy a poveternostných podmienok. Bezpečnosť osôb aj techniky má vždy prednosť.',
    items: [
      'O pokračovaní, zmene, skrátení alebo zrušení programu rozhoduje organizátor.',
      'Pri nebezpečnom počasí sa pozorovanie okamžite preruší; pri silnej oblačnosti sa môže po dohode uskutočniť náhradný vzdelávací program.',
      'Organizátor môže meniť poradie pozorovaných objektov podľa podmienok a pozorovanie konkrétneho objektu nemožno garantovať.',
      'Skutočný pohľad cez okulár ďalekohľadu sa môže výrazne líšiť od farebných dlhoexpozičných fotografií na internete.',
    ],
    subsections: [
      {
        subtitle: '6.1 Búrka a nebezpečné počasie',
        items: [
          'Počas búrky sa pozorovanie okamžite zastaví a návštevníci sa presunú na bezpečné miesto podľa pokynov organizátora (ak je dostupný bezpečný vnútorný priestor, organizátor návštevníkov presunie doň).',
          'Technické vybavenie sa bezpečne odloží, ak je to možné bez ohrozenia osôb; program sa obnoví až po potvrdení bezpečnosti.',
        ],
      },
      {
        subtitle: '6.2 Silný vietor',
        items: [
          'Pri silnom vetre alebo nebezpečných nárazoch sa pozorovanie obmedzí alebo zastaví; teleskop musí byť bezpečne zaistený.',
          'Návštevníci sa nesmú opierať o teleskop ani statív, musia udržiavať bezpečný odstup od nestabilného vybavenia a zabezpečiť voľné predmety proti odfúknutiu.',
        ],
      },
      {
        subtitle: '6.3 Sneh a ľad',
        items: [
          'V zimnom období je potrebné kráčať pomaly a opatrne v pevnej protišmykovej obuvi; beh, šmýkanie a nebezpečné hry sú zakázané.',
          'Organizátor môže uzavrieť nebezpečné časti areálu alebo zabezpečiť posyp; ak sú prístupové cesty nebezpečné, program sa môže skrátiť alebo zrušiť.',
        ],
      },
      {
        subtitle: '6.4 Zima a nízke teploty',
        items: [
          'Návštevníci sa musia obliecť primerane počasiu – odporúča sa teplá bunda, rukavice, čiapka a teplá obuv (teplejšiu bundu odporúčame aj počas chladnejších letných nocí).',
          'Organizátor môže zaradiť prestávky na zahriatie alebo program pri silnom mraze skrátiť či zrušiť; teplé nápoje sú povolené iba na určenom bezpečnom mieste, nie pri teleskope.',
        ],
      },
    ],
  },
  {
    id: 'bezpecny-pohyb',
    number: '07',
    title: 'Bezpečný pohyb v areáli',
    icon: 'directions_walk',
    intro:
      'Pozorovací priestor v noci vyžaduje pokojný a opatrný pohyb, aby sa predišlo zakopnutiu o statív alebo káble.',
    items: [
      'Návštevníci sa v areáli pohybujú pomaly a opatrne; beh v pozorovacom priestore je zakázaný.',
      'Treba dávať pozor na káble, statívy, teleskop a okolité vybavenie.',
      'Návštevníci sa nesmú bez povolenia vzďaľovať od skupiny ani opustiť určený pozorovací priestor (ak potrebujú odísť, oznámia to organizátorovi).',
      'Vstup do areálu je možný iba počas organizovanej návštevy alebo po dohode; do technických a súkromných priestorov je vstup zakázaný.',
      'Návštevníci musia rešpektovať označené nebezpečné miesta a nesmú poškodzovať rastliny, ploty ani okolité vybavenie.',
    ],
  },
  {
    id: 'mobily-wifi',
    number: '08',
    title: 'Mobilné telefóny, elektronika a Wi-Fi',
    icon: 'smartphone',
    intro:
      'Jasné obrazovky a zvuky rušia adaptáciu zraku na tmu aj sústredenie ostatných návštevníkov.',
    items: [
      'Mobilné telefóny musia byť počas programu v tichom režime; prehrávanie hudby a hlasných zvukov je zakázané.',
      'Displeje musia mať minimálny jas a odporúča sa červený nočný režim; návštevníci nesmú svietiť displejom do očí ostatných.',
      'Používanie blesku pri fotografovaní je zakázané.',
      'Astronomické aplikácie a mapy oblohy možno používať iba vtedy, ak nerušia program; organizátor môže používanie elektroniky dočasne obmedziť.',
      'Návštevníci nesmú bez povolenia pripájať vlastné zariadenia k technike observatória.',
    ],
    subsections: [
      {
        subtitle: '8.1 Wi-Fi a internetové pripojenie',
        items: [
          'Observatórium Orion – Arnutovce neposkytuje návštevníkom Wi-Fi pripojenie. Počítajte s tým, že počas návštevy nemusíte mať k dispozícii internet poskytovaný observatóriom.',
        ],
      },
    ],
  },
  {
    id: 'svetlo-lasery',
    number: '09',
    title: 'Svetlo a laserové ukazovadlá',
    icon: 'flashlight_on',
    intro:
      'Ochrana nočného videnia a bezpečnosť letovej premávky aj okolia majú najvyššiu prioritu.',
    items: [
      'Na pohyb v areáli sa používa iba slabé červené alebo tlmené svetlo.',
      'Silné biele svetlo možno použiť iba v nevyhnutných prípadoch a so súhlasom organizátora.',
      'Laserové ukazovadlo smie používať výhradne organizátor pod svojou kontrolou; návštevníci nesmú používať vlastné laserové ukazovadlá.',
      'Laser sa nikdy nesmie nasmerovať na ľudí, zvieratá, lietadlá ani iné dopravné prostriedky.',
      'Organizátor môže používanie svetelných pomôcok kedykoľvek obmedziť.',
    ],
  },
  {
    id: 'teleskop-vybavenie',
    number: '10',
    title: 'Používanie teleskopu a vlastnej techniky',
    icon: 'biotech',
    intro:
      'Optika a montáž ďalekohľadu sú veľmi citlivé na dotyk, vibrácie aj nevhodnú manipuláciu.',
    items: [
      'Návštevníci sa nesmú dotýkať teleskopu bez povolenia organizátora a smú ho používať iba pod jeho dohľadom.',
      'Je prísne zakázané dotýkať sa optických povrchov, šošoviek alebo zrkadiel, samostatne otáčať či nastavovať teleskop alebo poškodzovať káble a montáž.',
      'Výmenu okulárov vykonáva iba organizátor alebo osoba s jeho výslovným povolením; pred pozorovaním organizátor vysvetlí správny pohľad do okulára.',
      'Každý návštevník môže požiadať o opätovné pozorovanie objektu, ak to čas a podmienky umožňujú; astrofotografia cez teleskop je možná iba po dohode.',
    ],
    subsections: [
      {
        subtitle: '10.1 Vlastné teleskopy a vybavenie návštevníkov',
        items: [
          'Vlastný teleskop alebo astrofotografickú výbavu možno priniesť a používať iba po predchádzajúcej dohode a schválení umiestnenia organizátorom.',
          'Vlastné vybavenie musí byť technicky v poriadku, bezpečné, nesmie blokovať prístup k hlavnému teleskopu a nesmie sa pripájať k elektrine observatória bez povolenia.',
          'Za vlastné vybavenie zodpovedá v plnom rozsahu jeho majiteľ.',
        ],
      },
    ],
  },
  {
    id: 'pozorovanie-slnka',
    number: '11',
    title: 'Pozorovanie Slnka – osobitné bezpečnostné pravidlá',
    icon: 'warning',
    highlight: 'solar-danger',
    intro:
      'POZOR! Pri nesprávnom pozorovaní Slnka hrozí okamžité a trvalé poškodenie zraku. Bežné slnečné okuliare ani fotografické filtre neposkytujú žiadnu ochranu pri pohľade cez optiku.',
    items: [
      'Pozorovanie Slnka (iba v sobotu) je možné výhradne so špeciálnym certifikovaným solárnym filtrom určeným pre konkrétny teleskop, bezpečne upevneným na prednej strane.',
      'Organizátor osobne skontroluje upevnenie a stav filtra pred každým pozorovaním; poškodený alebo uvoľnený filter sa nesmie použiť.',
      'Nikdy sa nepozerajte na Slnko voľným okom ani cez nechránenú optiku či hľadáčik; filter sa počas pozorovania nesmie odstrániť.',
      'Deti od 8 rokov môžu pozorovať Slnko iba pod priamym dohľadom organizátora, ktorý vopred vysvetlí všetky bezpečnostné pravidlá.',
      'Osobné optické filtre návštevníkov možno použiť iba po výslovnom schválení organizátorom.',
      'Pri akejkoľvek technickej poruche alebo nebezpečných podmienkach sa pozorovanie okamžite zastaví.',
    ],
  },
  {
    id: 'fronty-kapacita',
    number: '12',
    title: 'Čakanie v rade, striedanie a kapacita skupín',
    icon: 'groups',
    intro:
      'Organizované striedanie pri okulári zabezpečí pokojnú atmosféru a férový čas na pozorovanie pre každého.',
    items: [
      'Celá skupina má prísť v rovnakom dohodnutom čase; návštevníci čakajú v poradí bez predbiehania a bez tlačenia pri teleskope.',
      'Deti čakajú v rade spolu so svojou sprevádzajúcou dospelou osobou.',
      'Po skončení pohľadu do okulára návštevník uvoľní miesto ďalšiemu, aby každý dostal primeraný čas na pozorovanie.',
      'Organizátor môže väčšiu skupinu rozdeliť na menšie skupiny a návšteva musí rešpektovať plánované trvanie programu.',
    ],
  },
  {
    id: 'spravanie-ohladuplnost',
    number: '13',
    title: 'Správanie a ohľaduplnosť počas návštevy',
    icon: 'volunteer_activism',
    intro:
      'Observatórium je miestom pokojného poznávania, kde si všetci účastníci navzájom prejavujú rešpekt.',
    items: [
      'Návštevníci zachovávajú pokoj, primerané ticho a rešpektujú osobný priestor ostatných aj rôznu úroveň ich vedomostí.',
      'Otázky a astronomická diskusia sú vítané; deti sa môžu rozprávať tak, aby nerušili ostatných.',
      'Urážky, vyhrážky, obťažovanie, diskriminácia a šikanovanie sú neprípustné.',
      'Organizátor môže návštevníka upozorniť na nevhodné správanie; opakované alebo závažné porušovanie pravidiel môže viesť k ukončeniu návštevy.',
    ],
  },
  {
    id: 'fotografovanie-socialne',
    number: '14',
    title: 'Fotografovanie, video a sociálne siete',
    icon: 'photo_camera',
    intro:
      'Zachytenie nočnej oblohy je vítané, pokiaľ neruší pozorovanie ostatných ani neporušuje súkromie prítomných osôb.',
    items: [
      'Fotografovanie bez blesku a bez silného svetla je povolené; videozáznam je povolený, ak neobťažuje ostatných a neruší priebeh programu.',
      'Iných návštevníkov možno fotografovať a zverejňovať ich zábery iba s ich súhlasom (pri deťoch je potrebný súhlas rodiča alebo zákonného zástupcu).',
      'Astrofotografia cez teleskop je možná iba po dohode; organizátor môže fotografovanie alebo natáčanie dočasne obmedziť.',
      'Návštevníci môžu zdieľať vlastné fotografie oblohy a označiť observatórium na sociálnych sieťach; organizátor však môže požiadať o odstránenie záznamu porušujúceho súkromie alebo pravidlá.',
    ],
  },
  {
    id: 'jedlo-napoje-alkohol',
    number: '15',
    title: 'Jedlo, nápoje a alkohol',
    icon: 'no_drinks',
    intro:
      'Ochrana jemnej optiky pred omrvinkami a rozliatím tekutín vyžaduje jednoduché obmedzenia.',
    items: [
      'Pri teleskope je zakázané jesť a piť a nápoje sa nesmú ukladať na technické vybavenie.',
      'Konzumácia alkoholu počas návštevy je prísne zakázaná.',
      'Teplé nápoje možno konzumovať iba na určenom bezpečnom mieste mimo dosahu optiky.',
      'Návštevníci sú povinní po sebe upratať všetok odpad.',
    ],
  },
  {
    id: 'zvierata',
    number: '16',
    title: 'Zvieratá',
    icon: 'pets',
    intro:
      'Vzhľadom na tmu, statívy a citlivú techniku platia pre prítomnosť zvierat prísne podmienky.',
    items: [
      'Psy sú povolené iba po predchádzajúcej dohode s organizátorom a musia byť počas celej návštevy na vôdzke.',
      'Asistenčné psy sú povolené.',
      'Zvieratá musia zostať v bezpečnej vzdialenosti od teleskopu a technického vybavenia a nesmú rušiť ostatných návštevníkov.',
      'Majiteľ v plnej miere zodpovedá za správanie a bezpečnosť zvieraťa.',
    ],
  },
  {
    id: 'priroda-odpad',
    number: '17',
    title: 'Ochrana prírody a odpad',
    icon: 'eco',
    intro:
      'Observatórium sa nachádza na vidieku na prahu prírody, ktorú spoločne chránime.',
    items: [
      'Každý návštevník si uprace vlastný odpad, odloží ho iba do určených nádob (ak sú k dispozícii) alebo si ho odnesie so sebou.',
      'Odpad sa nesmie nechávať v prírode ani v pozorovacom priestore.',
      'Je zakázané poškodzovať rastliny a stromy, robiť zbytočný hluk alebo rušiť voľne žijúce zvieratá.',
    ],
  },
  {
    id: 'zakaz-ohna',
    number: '18',
    title: 'Úplný zákaz ohňa a otvoreného plameňa',
    icon: 'local_fire_department',
    highlight: 'fire-danger',
    intro:
      'V celom areáli Observatória Orion – Arnutovce platí absolútny zákaz ohňa a zdrojov iskier. Požiarna bezpečnosť má vždy prednosť pred pokračovaním programu.',
    items: [
      'Zakázané je zakladanie otvoreného ohňa, používanie sviečok, otvoreného plameňa, grilovanie v areáli, používanie pyrotechniky a prskaviek a manipulácia s plynovými varičmi bez povolenia.',
      'Horľavé materiály sa nesmú ukladať v blízkosti technického vybavenia.',
      'Pri zistení požiaru alebo bezprostredného nebezpečenstva okamžite informujte organizátora, volajte linku 112, riaďte sa pokynmi a nepokračujte v programe.',
    ],
  },
  {
    id: 'elektrina-technika',
    number: '19',
    title: 'Elektrina a technické zariadenia',
    icon: 'bolt',
    intro:
      'Napájanie montáže a techniky si vyžaduje zvýšenú opatrnosť najmä pri večernej rose a vlhkosti.',
    items: [
      'Návštevníci nesmú bez povolenia manipulovať s elektrickými rozvodmi a zásuvkami; káble pripája iba organizátor.',
      'Návštevníci musia dávať pozor na káble na zemi a nesmú techniku svojvoľne premiestňovať ani odpájať.',
      'Poškodené káble a zariadenia sa nesmú používať a každú poruchu treba ihneď oznámiť organizátorovi.',
      'Elektrické zariadenia treba chrániť pred dažďom a vlhkosťou; pri nebezpečnej poruche sa pozorovanie okamžite zastaví.',
    ],
  },
  {
    id: 'ochrana-vybavenia',
    number: '20',
    title: 'Ochrana a zabezpečenie vybavenia',
    icon: 'verified_user',
    intro:
      'Technika patrí súkromnému amatérskemu pracovisku, ktoré ju poskytuje na spoločné pozorovanie s dôverou.',
    items: [
      'Vybavenie smú používať iba oprávnené osoby a návštevníci pod dohľadom organizátora; nič sa nesmie odnášať ani používať na iný účel bez súhlasu.',
      'Uzamknuté skrinky a skladovacie priestory sú pre návštevníkov neprístupné.',
      'Každé poškodenie alebo stratu vybavenia treba okamžite oznámiť organizátorovi, ktorý môže po návšteve techniku skontrolovať.',
      'Úmyselné poškodzovanie alebo odcudzenie vybavenia môže viesť k ukončeniu návštevy a ďalšiemu riešeniu podľa platných právnych predpisov.',
    ],
  },
  {
    id: 'urazy-zdravie',
    number: '21',
    title: 'Úrazy a zdravotné problémy',
    icon: 'medical_services',
    intro:
      'Zdravie a okamžitá pomoc pri nevoľnosti alebo drobnom úraze sú prvoradé.',
    items: [
      'Každý úraz, nevoľnosť, závrat, bolesť očí alebo zdravotný problém treba okamžite oznámiť organizátorovi (deti hlásia problém aj svojmu dospelému sprievodcovi).',
      'Návštevník môže kedykoľvek prerušiť pozorovanie, ak sa necíti dobre; organizátor môže pozorovanie prerušiť alebo odmietnuť činnosť ohrozujúcu zdravie.',
      'Miesto nehody treba zabezpečiť proti ďalšiemu zraneniu a pri vážnom zdravotnom stave okamžite volať 155 alebo 112.',
    ],
  },
  {
    id: 'evakuacia-mimoriadne',
    number: '22',
    title: 'Evakuácia a mimoriadne udalosti',
    icon: 'emergency_home',
    intro:
      'V prípade požiaru, prudkej búrky alebo iného bezprostredného ohrozenia postupujte pokojne podľa pokynov organizátora.',
    items: [
      'Pri mimoriadnej udalosti sa návštevníci zhromaždia na vopred určenom bezpečnom mieste, zachovajú pokoj a nesmú behať.',
      'Deti zostávajú so svojím rodičom alebo dospelým sprievodcom; návštevníci sa nesmú vracať po osobné veci bez povolenia organizátora.',
      'Organizátor skontroluje, či boli všetci návštevníci evakuovaní; pri požiari alebo ohrození sa volá 112.',
      'Program možno obnoviť až po potvrdení, že je priestor bezpečný.',
    ],
  },
  {
    id: 'pristupnost-potreby',
    number: '23',
    title: 'Prístupnosť a individuálne potreby',
    icon: 'accessibility_new',
    intro:
      'Keďže pozorovanie prebieha na dvore v tme, individuálne požiadavky riešime individuálne a férovo vopred. Observatórium nesľubuje bezbariérový prístup bez predchádzajúceho osobného potvrdenia.',
    items: [
      'Návštevník môže vopred informovať organizátora o svojich individuálnych potrebách a môže prísť s osobným sprievodcom alebo asistenčným psom.',
      'Návštevníci musia počítať s možným nerovným terénom, schodmi a prekážkami.',
      'Ak je to bezpečné a možné, organizátor môže miesto pozorovania prispôsobiť alebo zaradiť prestávku.',
      'Bezpečnosť návštevníka má vždy prednosť; ak nemožno zabezpečiť bezpečný prístup, organizátor môže navrhnúť iný termín alebo riešenie.',
    ],
  },
  {
    id: 'osobne-veci',
    number: '24',
    title: 'Osobné veci návštevníkov',
    icon: 'backpack',
    intro:
      'Priechodné trasy v tme musia zostať voľné pre bezpečný pohyb celej skupiny.',
    items: [
      'Každý návštevník si stráži svoje cennosti a zodpovedá za svoje osobné veci.',
      'Osobné predmety sa nesmú ukladať na teleskop ani technické vybavenie; tašky a batožina sa odkladajú na bezpečné určené miesto.',
      'Nájdené predmety treba odovzdať organizátorovi; pred odchodom si každý skontroluje svoje veci.',
      'Prípadná zodpovednosť za stratu alebo poškodenie vecí sa posudzuje podľa platných právnych predpisov.',
    ],
  },
  {
    id: 'sukromie-susedia',
    number: '25',
    title: 'Ochrana súkromia a okolitých obyvateľov',
    icon: 'home_work',
    intro:
      'Observatórium pôsobí v tichej obytnej časti obce Arnutovce, kde rešpektujeme pokoj susedov.',
    items: [
      'Návštevníci musia rešpektovať súkromie susedov a miestnych obyvateľov a dodržiavať miestne pravidlá a nočný pokoj.',
      'Vstup na cudzie pozemky bez povolenia, poškodzovanie cudzieho majetku a zanechávanie odpadu či vecí na cudzom pozemku sú zakázané.',
      'Fotografovanie súkromných domov a osôb bez súhlasu je neprípustné; závažné rušenie okolia môže viesť k ukončeniu návštevy.',
    ],
  },
  {
    id: 'ochrana-udajov',
    number: '26',
    title: 'Ochrana osobných údajov a komunikácia',
    icon: 'privacy_tip',
    highlight: 'organizer-confirm',
    organizerConfirmNote:
      'Údaje na doplnenie organizátorom do samostatného informačného dokumentu o ochrane osobných údajov (GDPR): presný právny základ spracúvania, konkrétna doba uchovávania údajov a kontaktné údaje zodpovednej osoby / prevádzkovateľa.',
    intro:
      'Osobné údaje spracúvame výhradne v rozsahu potrebnom na vybavenie rezervácie a komunikáciu s návštevníkom v súlade s platnými právnymi predpismi.',
    items: [
      'E-mailové adresy a kontaktné údaje sa nepoužívajú na marketingové účely tretích strán a poskytujú sa pravdivo.',
      'Údaje detí poskytuje výhradne rodič alebo zákonný zástupca.',
      'Návštevník môže e-mailom požiadať o opravu svojich osobných údajov; organizátor odpovedá v primeranom čase.',
      'Fotografie návštevníkov sa zverejňujú iba s osobitným súhlasom.',
    ],
  },
  {
    id: 'mimoriadne-programy',
    number: '27',
    title: 'Mimoriadne a vzdelávacie programy',
    icon: 'school',
    intro:
      'Individuálne, rodinné či tematické vzdelávacie aktivity sa riadia rovnakými bezpečnostnými štandardmi ako bežné návštevy.',
    items: [
      'Mimoriadne programy sa organizujú iba po predchádzajúcej dohode alebo rezervácii s vopred oznámenými podmienkami a cenou.',
      'Obsah možno prispôsobiť veku a znalostiam účastníkov; špeciálne aktivity môžu byť obmedzené vekom alebo kapacitou.',
      'Pri odborných ukážkach manipulujú s vybavením iba oprávnené osoby; pri nepriaznivom počasí možno pripraviť náhradný vzdelávací program.',
      'Organizátor môže mimoriadny program zmeniť alebo zrušiť z bezpečnostných alebo prevádzkových dôvodov.',
    ],
  },
  {
    id: 'staznosti-podnety',
    number: '28',
    title: 'Sťažnosti, pripomienky a návrhy',
    icon: 'feedback',
    intro:
      'Spätná väzba návštevníkov nám pomáha zlepšovať bezpečnosť, zrozumiteľnosť výkladu aj priebeh pozorovaní.',
    items: [
      'Návštevník môže podať sťažnosť, pripomienku alebo návrh priamo organizátorovi alebo e-mailom s čo najpresnejším opisom situácie.',
      'Organizátor sa podnetom zaoberá slušne, s rešpektom a v primeranom čase (môže si vyžiadať doplňujúce informácie).',
      'Osobné údaje uvedené v sťažnosti sa používajú iba na jej vybavenie a odpoveď je doručená dohodnutým spôsobom.',
    ],
  },
  {
    id: 'ukoncenie-navstevy',
    number: '29',
    title: 'Ukončenie návštevy',
    icon: 'logout',
    intro:
      'Pokojný záver návštevy zabezpečí, aby si každý odniesol všetky osobné veci a bezpečne opustil areál.',
    items: [
      'Návšteva sa končí podľa plánovaného času alebo rozhodnutia organizátora (môže byť ukončená aj skôr z bezpečnostných, prevádzkových dôvodov alebo pri závažnom či opakovanom porušovaní pravidiel).',
      'Po skončení programu si každý skontroluje osobné veci a opustí areál podľa pokynov organizátora; nikto nesmie zostať v areáli bez súhlasu.',
      'Ak to čas a okolnosti umožňujú, návštevníci môžu na záver položiť posledné otázky.',
    ],
  },
  {
    id: 'prakticke-obmedzenia',
    number: '30',
    title: 'Dôležité praktické obmedzenia pred rezerváciou',
    icon: 'info',
    highlight: 'practical-warning',
    intro:
      'Pred vytvorením rezervácie sa prosím oboznámte s reálnymi podmienkami malého amatérskeho pracoviska v Arnutovciach:',
    items: [
      'Toaleta: V areáli observatória sa nenachádza toaleta.',
      'Parkovanie: Pri observatóriu nie je parkovisko. Návštevníci nemajú k dispozícii vlastné ani vyhradené parkovacie miesta v areáli.',
      'Wi-Fi a internet: Observatórium neposkytuje návštevníkom Wi-Fi pripojenie.',
      'Cena a príchod: Základná cena je symbolické 1 € za osobu v hotovosti na mieste; odporúčaný príchod 5 až 10 minút vopred.',
      'Oblečenie a počasie: Teplé oblečenie a pevná obuv sú nevyhnutné aj v lete; program závisí od jasnej oblohy.',
      'Zákazy: Absolútny zákaz ohňa, sviečok, otvoreného plameňa, grilov, pyrotechniky a alkoholu.',
    ],
  },
  {
    id: 'oboznamenie-potvrdenie',
    number: '31',
    title: 'Oboznámenie sa s pravidlami a ich potvrdenie',
    icon: 'fact_check',
    intro:
      'Dodržiavanie týchto pravidiel je záväznou podmienkou účasti na návšteve pre všetkých dospelých aj deti.',
    items: [
      'Úplné pravidlá sú zverejnené na tejto stránke a v tlačenej podobe priamo v areáli observatória.',
      'Stručné zhrnutie pravidiel s odkazom na úplné znenie je priložené pri odoslaní/potvrdení rezervácie.',
      'Organizátor na začiatku každej návštevy ústne pripomenie najdôležitejšie bezpečnostné a organizačné pokyny.',
      'Každý návštevník potvrdzuje oboznámenie sa s pravidlami pri rezervácii (za deti potvrdzuje rodič alebo zákonný zástupca).',
      'Organizátor môže pravidlá aktualizovať a zverejniť na webovej stránke; návštevník môže kedykoľvek požiadať o vysvetlenie ktoréhokoľvek pravidla.',
    ],
  },
];

export function buildReservationRulesEmailSummary(params: {
  dateLabel?: string;
  timeLabel?: string;
  fullRulesUrl?: string;
}): string {
  const dateLabel = params.dateLabel?.trim() || 'Podľa potvrdenej dohody';
  const timeLabel = params.timeLabel?.trim() || 'Podľa zvoleného programu';
  const fullRulesUrl = params.fullRulesUrl?.trim() || '#pravidla';

  return [
    'Ďakujeme za vašu rezerváciu návštevy Observatória Orion – Arnutovce.',
    '',
    `Termín návštevy: ${dateLabel}`,
    `Čas programu: ${timeLabel}`,
    '',
    'Stručné pravidlá pred príchodom:',
    '- Príchod: Príďte prosím 5 až 10 minút pred začiatkom programu.',
    '- Základná cena: Symbolické 1 € za osobu (platba v hotovosti na mieste; osobitné/súkromné programy môžu mať samostatnú cenu oznámenú vopred).',
    '- Oblečenie: Vezmite si teplé vrstvené oblečenie a pevnú obuv (v noci je chladno aj v lete).',
    '- Praktické obmedzenia: V areáli sa nenachádza toaleta, pri observatóriu nie je parkovisko a neposkytujeme Wi-Fi pripojenie.',
    '- Bezpečnosť a zákazy: V areáli platí zákaz ohňa (vrátane sviečok, grilovania a pyrotechniky) a zákaz alkoholu.',
    '- Pokyny a počasie: Počas celého programu je potrebné rešpektovať pokyny organizátora. Program závisí od aktuálneho počasia a podmienok na oblohe.',
    '',
    `Úplné pravidlá pre návštevníkov: ${fullRulesUrl}`,
  ].join('\n');
}

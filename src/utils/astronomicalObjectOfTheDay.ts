import {
  OBJECT_OF_THE_DAY_CATALOG,
  ObjectOfTheDayArticle,
} from '../data/objectOfTheDayCatalog';
import {
  ARNUTOVCE_COORDS,
  computeEquatorialToHorizontal,
} from './astronomy';

export type Season = 'winter' | 'spring' | 'summer' | 'autumn';

export interface AstronomicalObjectOfTheDay {
  article: ObjectOfTheDayArticle;
  date: Date;
  dateFormattedSk: string;
  shortDateSk: string;
  isToday: boolean;
  season: Season;
  seasonLabelSk: string;
  altitudeDeg: number;
  azimuthDeg: number;
  compassSk: string;
  isAboveHorizon: boolean;
  visibilityWindowSk: string;
  eyepieceTipSk: string;
  telescopeNoteSk: string;
  scientificHighlightSk: string;
  apparentMagFormatted: string;
  distanceFormatted: string;
  constellationSk: string;
  coordinatesFormatted: string;
  recommendationRatingSk: string;
}

interface CuratedPoolEntry {
  id: string;
  season: Season;
  eyepieceTipSk: string;
  telescopeNoteSk: string;
  scientificHighlightSk: string;
  visibilityWindowSk: string;
}

const SEASONAL_OBJECT_POOL: CuratedPoolEntry[] = [
  // === ZIMA (Winter: Dec, Jan, Feb) ===
  {
    id: 'm42',
    season: 'winter',
    eyepieceTipSk: 'Okulár 20 mm (32,5×) pre široké pole plynu a 10 mm (65×) na 4 hviezdy Trapézu.',
    telescopeNoteSk:
      'V našom 130 mm reflektore v Arnutovciach uvidíte zreteľný striebristozelenkastý svit plynného mračna s tmavým zálivom a iskrivý diamantový štvoruholník Trapéz.',
    scientificHighlightSk:
      'Najjasnejšia emisná hmlovina severnej oblohy, kolíska stoviek mladých hviezd vzdialená 1 344 svetelných rokov.',
    visibilityWindowSk: 'Najvyššie na juhu medzi 20:30 a 01:00.',
  },
  {
    id: 'pleiades-m45',
    season: 'winter',
    eyepieceTipSk: 'Okulár 20 mm (32,5×) – nevyhnutné čo najširšie zorné pole!',
    telescopeNoteSk:
      'Nádherná otvorená hviezdokopa s desiatkami žiarivých modrobielych diamantov; pri vynikajúcej priezračnosti na dvore spozorujete aj jemné reflexné halo okolo hviezdy Merope.',
    scientificHighlightSk:
      'Mladá hviezdokopa stará iba 100 miliónov rokov, vzdialená 444 svetelných rokov v súhvezdí Býka.',
    visibilityWindowSk: 'Výborne pozorovateľná celú noc, vrcholí okolo 21:30.',
  },
  {
    id: 'jupiter',
    season: 'winter',
    eyepieceTipSk: 'Okulár 10 mm (65×) alebo 10 mm + 3× Barlow (195×) pri stabilnom seeingu.',
    telescopeNoteSk:
      'Zreteľne uvidíte dva hlavné tmavé rovníkové pásy v atmosfére obra a štyri Galileove mesiace (Io, Europa, Ganymedes, Callisto) zoradené v jednej priamke.',
    scientificHighlightSk:
      'Kráľ planét s hmotnosťou prevyšujúcou všetky ostatné telesá sústavy dohromady a mohutnou magnetosférou.',
    visibilityWindowSk: 'Jasne žiari ako najjasnejší večerný objekt, ideálny po 18:30.',
  },
  {
    id: 'm1',
    season: 'winter',
    eyepieceTipSk: 'Okulár 20 mm (32,5×) s technikou bočného videnia.',
    telescopeNoteSk:
      'Pozostatok historickej supernovy z roku 1054. V 130 mm zrkadle sa javí ako jemný oválny dymový obláčik medzi rohmi Býka.',
    scientificHighlightSk:
      'V centre hmloviny rotuje pulzar 30-krát za sekundu a zásobuje okolitý plyn vysokoenergetickými časticami.',
    visibilityWindowSk: 'Vrcholí vysoko nad juhom okolo polnoci.',
  },
  {
    id: 'betelgeuse',
    season: 'winter',
    eyepieceTipSk: 'Okulár 20 mm (32,5×) pre sýty kontrast farby.',
    telescopeNoteSk:
      'Červený nador v ramene Orióna okamžite zaujme prenikavým oranžovo-rubínovým odtieňom, ktorý ostro kontrastuje s modrým Rigelom.',
    scientificHighlightSk:
      'Polopravidelná premenná hviezda s polomerom cez 700-násobok nášho Slnka, pripravujúca sa na budúci výbuch supernovy.',
    visibilityWindowSk: 'Viditeľná od súmraku do skorých ranných hodín.',
  },
  {
    id: 'sirius',
    season: 'winter',
    eyepieceTipSk: 'Okulár 10 mm (65×) pre sledovanie atmosférických farieb.',
    telescopeNoteSk:
      'Najjasnejšia hviezda nočnej oblohy. V nízkej polohe nad južným obzorom v Arnutovciach fascinujúco iskrí všetkými farbami spektra.',
    scientificHighlightSk:
      'Systém vzdialený iba 8,6 svetelného roka s bielym trpaslíkom Sirius B (Štěňa), prvým objaveným bielym trpaslíkom v dejinách.',
    visibilityWindowSk: 'Najvyššie nad južným obzorom okolo 22:30.',
  },
  {
    id: 'm35',
    season: 'winter',
    eyepieceTipSk: 'Okulár 20 mm (32,5×) pre bohaté hviezdne pole.',
    telescopeNoteSk:
      'Bohatá otvorená hviezdokopa pri nohách Blížencov, v ktorej 130 mm reflektor rozlíši vyše 60 zreteľných hviezd.',
    scientificHighlightSk:
      'Vzdialená 2 800 svetelných rokov s priemerom približne 24 svetelných rokov.',
    visibilityWindowSk: 'Vysoko na oblohe od 20:00 do 03:00.',
  },
  {
    id: 'm36',
    season: 'winter',
    eyepieceTipSk: 'Okulár 20 mm (32,5×) alebo 10 mm (65×).',
    telescopeNoteSk:
      'Jedna z trojice slávnych hviezdokôp vo Vozkovi, tvorí kompaktný hviezdny uzlík s jasnými mladými hviezdami.',
    scientificHighlightSk:
      'Mladá kopa (cca 25 miliónov rokov) vo vzdialenosti 4 100 svetelných rokov.',
    visibilityWindowSk: 'Prechádza blízko zenitu okolo 21:00.',
  },
  {
    id: 'm37',
    season: 'winter',
    eyepieceTipSk: 'Okulár 10 mm (65×) pre detailné hviezdne klbko.',
    telescopeNoteSk:
      'Najbohatšia a najkrajšia z hviezdokôp Vozku; stovka jemných hviezdnych bodiek pripomína diamantový prach.',
    scientificHighlightSk:
      'Staršia otvorená kopa (cca 500 miliónov rokov) s desiatkami červených obrov v strede.',
    visibilityWindowSk: 'Vrcholí blízko nad hlavou okolo 21:30.',
  },
  {
    id: 'm38',
    season: 'winter',
    eyepieceTipSk: 'Okulár 20 mm (32,5×).',
    telescopeNoteSk:
      'Tvar hviezdokopy pripomína grécke písmeno pí (π) alebo kríž rozptýlený v strednej hustote hviezd.',
    scientificHighlightSk:
      'Súčasť špirálového ramena Perzea vo vzdialenosti 3 900 svetelných rokov.',
    visibilityWindowSk: 'Kulminuje blízko zenitu v prvej polovici noci.',
  },
  {
    id: 'ngc-869',
    season: 'winter',
    eyepieceTipSk: 'Okulár 20 mm (32,5×) – mimoriadny širokouhlý zážitok!',
    telescopeNoteSk:
      'Slávna Dvojitá hviezdokopa h+χ Persei. V zornom poli 130 mm ďalekohľadu vidíte dve trblietavé hviezdne kopy súčasne!',
    scientificHighlightSk:
      'Dve gravitačne príbuzné otvorené kopy vzdialené cez 7 000 svetelných rokov s desiatkami superobrov.',
    visibilityWindowSk: 'Cirkumpolárny klenot, vysoko na severe a severozápade po zotmení.',
  },
  {
    id: 'rigel',
    season: 'winter',
    eyepieceTipSk: 'Okulár 10 mm (65×) na pokus o rozlíšenie slabšieho spoločníka.',
    telescopeNoteSk:
      'Oslnivý modrobiely superobor s teplotou cez 12 000 K a slabším spoločníkom 7. magnitúdy vo vzdialenosti 9 oblúkových sekúnd.',
    scientificHighlightSk:
      'Žiarivý výkon hviezdneho monštra je približne 120 000-násobok nášho Slnka.',
    visibilityWindowSk: 'Južná obloha v Orióne od 19:30 do polnoci.',
  },
  {
    id: 'moon',
    season: 'winter',
    eyepieceTipSk: 'Okulár 10 mm (65×) pre detaily kráterov a rýh.',
    telescopeNoteSk:
      'Náš najbližší vesmírny sused. Najviac detailov vynikne na línii terminátora, kde vrhajú krátery dramatické tiene.',
    scientificHighlightSk:
      'Prirodzený satelit Zeme viazanou rotáciou vždy natočený tou istou stranou.',
    visibilityWindowSk: 'Závisí od aktuálnej lunárnej fázy; výborné ráno aj večer.',
  },

  // === JAR (Spring: Mar, Apr, May) ===
  {
    id: 'm51',
    season: 'spring',
    eyepieceTipSk: 'Okulár 20 mm (32,5×) a tmavé adaptované oko.',
    telescopeNoteSk:
      'Vírová galaxia v Poľovných psoch. Na tmavej oblohe v Arnutovciach uvidíte dve spojené jadrá materskej a sprievodnej galaxie NGC 5195.',
    scientificHighlightSk:
      'Veľkolepá grand-design špirálová galaxia deformovaná gravitačným prílivom spoločníka.',
    visibilityWindowSk: 'Priamo nad hlavou (v zenite) od 21:00 do 02:00.',
  },
  {
    id: 'm81',
    season: 'spring',
    eyepieceTipSk: 'Okulár 20 mm (32,5×) pre spoločný pohľad na M81 aj susednú M82.',
    telescopeNoteSk:
      'Bodeho galaxia. Jasné oválne jadro so širokým závojom špirálových ramien je jednou z najvďačnejších galaxií pre amatérsky ďalekohľad.',
    scientificHighlightSk:
      'Dominantná špirálová galaxia skupiny M81 vzdialená 11,8 milióna svetelných rokov.',
    visibilityWindowSk: 'Vysoko na severnej oblohe vo Veľkej medvedici celú noc.',
  },
  {
    id: 'm82',
    season: 'spring',
    eyepieceTipSk: 'Okulár 10 mm (65×) pre detailné prachové delenie.',
    telescopeNoteSk:
      'Galaxia Cigara. Úzka pretiahnutá silueta s nepravidelným prachovým pásom prechádzajúcim stredom disku.',
    scientificHighlightSk:
      'Galaxia s búrlivou tvorbou hviezd (starburst) a gigantickými supervetrami plynu vyvrhovanými do haló.',
    visibilityWindowSk: 'V zornom poli hneď vedľa M81 celú noc.',
  },
  {
    id: 'm104',
    season: 'spring',
    eyepieceTipSk: 'Okulár 20 mm (32,5×) pri čistom južnom horizonte.',
    telescopeNoteSk:
      'Slávna galaxia Sombrero v Panne. Výrazné svetlé eliptické jadro preťaté tmavým absorbčným prachovým pásom.',
    scientificHighlightSk:
      'Obsahuje gigantickú centrálnu čiernu dieru s hmotnosťou cez miliardu Sĺnk a obrovský systém guľových hviezdokôp.',
    visibilityWindowSk: 'Kulminuje nízko nad juhom medzi 22:00 a 01:00.',
  },
  {
    id: 'm3',
    season: 'spring',
    eyepieceTipSk: 'Okulár 10 mm (65×) pre rozlíšenie okrajových hviezd.',
    telescopeNoteSk:
      'Jedna z najjasnejších guľových hviezdokôp severnej oblohy. V 130 mm zrkadle uvidíte žiarivé husté jadro s jemnou krupicou hviezd po okrajoch.',
    scientificHighlightSk:
      'Obsahuje približne 500 000 hviezd a mimoriadne bohatú populáciu premenných hviezd typu RR Lyrae.',
    visibilityWindowSk: 'Vysoko nad juhovýchodom a juhom od 21:00 do rána.',
  },
  {
    id: 'm44',
    season: 'spring',
    eyepieceTipSk: 'Okulár 20 mm (32,5×) – široký zorný uhol.',
    telescopeNoteSk:
      'Hviezdokopa Jasličky (Praesepe) v Rakovi. Voľným okom jemná hmlovinka, v ďalekohľade rozsiahle pole desiatok iskrivých hviezd.',
    scientificHighlightSk:
      'Jedna z najbližších otvorených hviezdokôp k Zemi (vzdialenosť 577 svetelných rokov).',
    visibilityWindowSk: 'Prechádza juhom v prvej polovici noci.',
  },
  {
    id: 'm64',
    season: 'spring',
    eyepieceTipSk: 'Okulár 10 mm (65×) s bočným videním.',
    telescopeNoteSk:
      'Galaxia Čierne oko vo Vlasoch Bereniky. Jasné jadro s tmavým absorpčným mračnom tesne pri strede.',
    scientificHighlightSk:
      'Plyn v jej vonkajších častiach rotuje v opačnom smere ako vnútorný disk po dávnej zrážke galaxií.',
    visibilityWindowSk: 'Najvyššie okolo polnoci.',
  },
  {
    id: 'm97',
    season: 'spring',
    eyepieceTipSk: 'Okulár 20 mm (32,5×) a dôsledne adaptované oči.',
    telescopeNoteSk:
      'Sovia hmlovina pod panvou Veľkého voza. Tlmený okrúhly kotúčik s dvoma tmavšími očami pozorovateľnými pri tmavej oblohe.',
    scientificHighlightSk:
      'Planetárna hmlovina s vekom zhruba 8 000 rokov vyvrhnutá umierajúcim bielym trpaslíkom.',
    visibilityWindowSk: 'Cirkumpolárna, ideálna na jar po zotmení.',
  },
  {
    id: 'm101',
    season: 'spring',
    eyepieceTipSk: 'Okulár 20 mm (32,5×) – vyžaduje úplnú tmu bez Mesiaca.',
    telescopeNoteSk:
      'Galaxia Veterník. Rozsiahly špirálový disk s jasným centrom a náznakmi ramien nad chvostom Veľkej medvedice.',
    scientificHighlightSk:
      'Gigantická galaxia s priemerom 170 000 svetelných rokov, takmer dvakrát väčšia ako Mliečna dráha.',
    visibilityWindowSk: 'Vysoko blízko zenitu celú jarnú noc.',
  },
  {
    id: 'm65',
    season: 'spring',
    eyepieceTipSk: 'Okulár 20 mm (32,5×) pre pohľad na Levie triplety.',
    telescopeNoteSk:
      'Špirálová galaxia v Levovi tvoriaca slávny Leví triplet spolu s M66 a NGC 3628.',
    scientificHighlightSk:
      'Gravitačne interagujúca galaktická rodina vzdialená 35 miliónov svetelných rokov.',
    visibilityWindowSk: 'Výborne viditeľná od 20:30 do 02:00.',
  },
  {
    id: 'm66',
    season: 'spring',
    eyepieceTipSk: 'Okulár 20 mm (32,5×).',
    telescopeNoteSk:
      'Najjasnejšia galaxia Levieho tripletu s výraznejším podlhovastým jadrom.',
    scientificHighlightSk:
      'Ukazuje deformované špirálové ramená spôsobené blízkymi preletmi susednej galaxie NGC 3628.',
    visibilityWindowSk: 'Susedí s M65 pri nohách Leva.',
  },
  {
    id: 'm53',
    season: 'spring',
    eyepieceTipSk: 'Okulár 10 mm (65×).',
    telescopeNoteSk:
      'Guľová hviezdokopa vo Vlasoch Bereniky s hustým centrálnym jadrom.',
    scientificHighlightSk:
      'Vzdialená takmer 60 000 svetelných rokov od galaktického centra.',
    visibilityWindowSk: 'Vrcholí vysoko nad juhom okolo polnoci.',
  },

  // === LETO (Summer: Jun, Jul, Aug) ===
  {
    id: 'm13',
    season: 'summer',
    eyepieceTipSk: 'Okulár 10 mm (65×) pre detailné klbko hviezd.',
    telescopeNoteSk:
      'Kráľovná guľových hviezdokôp severnej oblohy. V našom 130 mm Bresseri sa rozpadá na stovky jemných hviezdnych iskričiek s charakteristickými lúčovitými ramenami.',
    scientificHighlightSk:
      'Obsahuje vyše 300 000 hviezd starých viac než 11 miliárd rokov, cieľ slávnej správy z Areciba (1974).',
    visibilityWindowSk: 'Prechádza priamo cez zenit po 22:30.',
  },
  {
    id: 'm57',
    season: 'summer',
    eyepieceTipSk: 'Okulár 10 mm (65×) pre zreteľný dymový krúžok.',
    telescopeNoteSk:
      'Prstencová hmlovina v Lýre. Medzi hviezdami Sheliak a Sulafat okamžite rozpoznáte miniatúrny dymový krúžok visiaci v čiernote vesmíru.',
    scientificHighlightSk:
      'Klasická planetárna hmlovina, odhodená plynná obálka umierajúcej hviezdy vo vzdialenosti 2 570 svetelných rokov.',
    visibilityWindowSk: 'Vysoko nad hlavou takmer celú letnú noc.',
  },
  {
    id: 'm27',
    season: 'summer',
    eyepieceTipSk: 'Okulár 20 mm (32,5×) pre maximálny kontrast plynu.',
    telescopeNoteSk:
      'Hmlovina Činka v Líške. Najjasnejšia planetárna hmlovina na oblohe – v okulári je zreteľný tvar presýpacích hodín alebo obhryzeného jablka.',
    scientificHighlightSk:
      'Prvá objavená planetárna hmlovina (Charles Messier v roku 1764) s priemerom takmer 3 svetelné roky.',
    visibilityWindowSk: 'Vrcholí vysoko nad juhom po 23:00.',
  },
  {
    id: 'm8',
    season: 'summer',
    eyepieceTipSk: 'Okulár 20 mm (32,5×) a čistý tmavý južný obzor.',
    telescopeNoteSk:
      'Hmlovina Lagúna v Strelcovi. Rozsiahly svietiaci plynný oblak pretiahnutý tmavou lagúnou s otvorenou hviezdokopou NGC 6530 vnútri.',
    scientificHighlightSk:
      'Jedna z mála oblastí tvorby masívnych hviezd viditeľná za dobrej tmy aj voľným okom.',
    visibilityWindowSk: 'Nízko nad južným obzorom medzi 22:30 a 01:00.',
  },
  {
    id: 'm20',
    season: 'summer',
    eyepieceTipSk: 'Okulár 20 mm (32,5×).',
    telescopeNoteSk:
      'Hmlovina Trifid. Emisná a reflexná hmlovina rozdelená troma tmavými prachovými líniami do troch laločnatých častí.',
    scientificHighlightSk:
      'Fascinujúce spojenie červenej emisnej hmloviny, modrej reflexnej hmloviny a tmavej prachovej hmloviny.',
    visibilityWindowSk: 'Nad južným obzorom kúsok severne od M8.',
  },
  {
    id: 'albireo',
    season: 'summer',
    eyepieceTipSk: 'Okulár 10 mm (65×) pre čisté oddelenie zložiek.',
    telescopeNoteSk:
      'Najkrajšia farebná dvojhviezda celej oblohy v hlave Labute: zlatistý jantárový obor a zafírovo modrý spoločník.',
    scientificHighlightSk:
      'Optická dvojhviezda vzdialená cca 400 svetelných rokov s najlepším farebným kontrastom na severnej pologuli.',
    visibilityWindowSk: 'Prechádza zenitom okolo polnoci.',
  },
  {
    id: 'vega',
    season: 'summer',
    eyepieceTipSk: 'Okulár 20 mm (32,5×) pre iskrivú modrú žiaru.',
    telescopeNoteSk:
      'Piatka najjasnejšia hviezda oblohy a vrchol Letného trojuholníka. V teleskope oslňuje diamantovou čistotou.',
    scientificHighlightSk:
      'Rýchlo rotujúca hviezda obklopená prachovým diskom, v ktorom sa formujú zárodky planét.',
    visibilityWindowSk: 'Priamo nad hlavou počas celého leta.',
  },
  {
    id: 'm11',
    season: 'summer',
    eyepieceTipSk: 'Okulár 10 mm (65×) pre kompaktné hviezdne zoskupenie.',
    telescopeNoteSk:
      'Hviezdokopa Divá kačica v Štíte. Mimoriadne hustá otvorená hviezdokopa s klinovým tvarom pripomínajúcim kŕdeľ tiahnucich kačíc.',
    scientificHighlightSk:
      'Jedna z najhustejších a najmasívnejších otvorených hviezdokôp s takmer 3 000 hviezdami.',
    visibilityWindowSk: 'Stredná výška na juhu okolo 23:00.',
  },
  {
    id: 'm22',
    season: 'summer',
    eyepieceTipSk: 'Okulár 10 mm (65×) pri priaznivom južnom obzore.',
    telescopeNoteSk:
      'Veľká guľová hviezdokopa v Strelcovi. Tretia najjasnejšia guľová kopa na celej oblohe s voľným hviezdnym rozpadom.',
    scientificHighlightSk:
      'Jedna z najbližších guľových hviezdokôp k Zemi (vzdialenosť cca 10 600 svetelných rokov).',
    visibilityWindowSk: 'Nízko nad južným obzorom po zotmení.',
  },
  {
    id: 'ngc-6960',
    season: 'summer',
    eyepieceTipSk: 'Okulár 20 mm (32,5×), ideálne s filtrom OIII alebo UHC.',
    telescopeNoteSk:
      'Západný závoj (Čarodejnícke košte) v Labuti. Vlákno supernovy pretínajúce jasnú hviezdu 52 Cygni.',
    scientificHighlightSk:
      'Pozostatok mohutnej supernovy spred 20 000 rokov rozprestierajúci sa na 3 stupňoch oblohy.',
    visibilityWindowSk: 'Vysoko v Mliečnej dráhe od 22:00 do 03:00.',
  },
  {
    id: 'ngc-7000',
    season: 'summer',
    eyepieceTipSk: 'Okulár 20 mm (32,5×) pod tmavou spišskou oblohou.',
    telescopeNoteSk:
      'Hmlovina Severná Amerika východne od Denebu. Obrovský difúzny oblak plynu v tvare kontinentu Severnej Ameriky.',
    scientificHighlightSk:
      'Obrovské vodíkové mračno excitované skrytou masívnou hviezdou 2MASS J20555125+4352246.',
    visibilityWindowSk: 'Vrcholí priamo v zenite.',
  },
  {
    id: 'm16',
    season: 'summer',
    eyepieceTipSk: 'Okulár 20 mm (32,5×).',
    telescopeNoteSk:
      'Orlia hmlovina v Hadovi. Otvorená hviezdokopa ponorená do difúznej hmloviny s legendárnymi Stĺpmi stvorenia.',
    scientificHighlightSk:
      'Domov pilierov prachu a chladného plynu detailne zmapovaných Hubblovým aj Webbovým teleskopom.',
    visibilityWindowSk: 'Južná obloha v okolí Mliečnej dráhy po 22:30.',
  },
  {
    id: 'sun',
    season: 'summer',
    eyepieceTipSk: 'Okulár 20 mm + PRÍSNE CERTIFIKOVANÝ SLNEČNÝ FILTER Baader AstroSolar!',
    telescopeNoteSk:
      'Naša najbližšia hviezda. V bezpečnom filtri uvidíte tmavé slnečné škvrny s umbrou a penumbrou, granuláciu a jasné fakulové polia.',
    scientificHighlightSk:
      'Plazmová guľa poháňaná termonukleárnou fúziou vodíka na hélium v jadre s teplotou 15 miliónov Kelvinov.',
    visibilityWindowSk: 'Pozorovateľné výhradne cez deň (najstabilnejší vzduch dopoludnia).',
  },

  // === JESEŇ (Autumn: Sep, Oct, Nov) ===
  {
    id: 'm31',
    season: 'autumn',
    eyepieceTipSk: 'Okulár 20 mm (32,5×) – nevyhnutné široké zorné pole!',
    telescopeNoteSk:
      'Galaxia v Androméde. Najvzdialenejší objekt viditeľný voľným okom. V teleskope uvidíte oslnivé jadro, oválne halo a dvoch spoločníkov M32 a M110.',
    scientificHighlightSk:
      'Veľký špirálový brat našej Mliečnej dráhy vzdialený 2,5 milióna svetelných rokov s približne triliónom hviezd.',
    visibilityWindowSk: 'Stúpa vysoko k zenitu od 20:00 do 02:00.',
  },
  {
    id: 'm33',
    season: 'autumn',
    eyepieceTipSk: 'Okulár 20 mm (32,5×) pri tmavej bezmesačnej oblohe.',
    telescopeNoteSk:
      'Galaxia v Trojuholníku. Tretí najväčší člen Miestnej skupiny galaxií s jemným plošným svitom a jasnou oblasťou NGC 604.',
    scientificHighlightSk:
      'Špirálová galaxia vzdialená 2,7 milióna svetelných rokov s mimoriadne aktívnymi hviezdnymi pôrodnicami.',
    visibilityWindowSk: 'Výborne pozorovateľná na jeseň vysoko na východe a juhu.',
  },
  {
    id: 'saturn',
    season: 'autumn',
    eyepieceTipSk: 'Okulár 10 mm (65×) alebo 10 mm + 3× Barlow (195×).',
    telescopeNoteSk:
      'Klenot planetárneho pozorovania. Jasne uvidíte prstence oddelené od kotúča, Cassiniho delenie a mesiac Titan.',
    scientificHighlightSk:
      'Druhý najväčší plynný obor s unikátnou hustotou nižšou ako voda a fascinujúcim prstencovým systémom z ľadu a skál.',
    visibilityWindowSk: 'Najlepšie viditeľný večer a v prvej polovici noci.',
  },
  {
    id: 'm15',
    season: 'autumn',
    eyepieceTipSk: 'Okulár 10 mm (65×) pre kompaktné stredové jadro.',
    telescopeNoteSk:
      'Guľová hviezdokopa v Pegasovi. Mimoriadne husté centrálne jadro s kolapsom jadra a trblietavou hviezdnou aurou.',
    scientificHighlightSk:
      'Jedna z najstarších hviezdokôp vo veku cez 12 miliárd rokov, podozrivá z prítomnosti stredne masívnej čiernej diery.',
    visibilityWindowSk: 'Vysoko na juhovýchode a juhu od 20:00.',
  },
  {
    id: 'm2',
    season: 'autumn',
    eyepieceTipSk: 'Okulár 10 mm (65×).',
    telescopeNoteSk:
      'Jasná guľová hviezdokopa vo Vodnárovi s jemne eliptickým tvarom a zreteľným centrálnym zhustením.',
    scientificHighlightSk:
      'Vzdialená 37 500 svetelných rokov s priemerom približne 175 svetelných rokov.',
    visibilityWindowSk: 'Prechádza juhom v prvej polovici noci.',
  },
  {
    id: 'm52',
    season: 'autumn',
    eyepieceTipSk: 'Okulár 20 mm (32,5×).',
    telescopeNoteSk:
      'Bohatá otvorená hviezdokopa v Kasiopeji na hranici s Cefeom s jasnou žltooranžovou hviezdou na okraji.',
    scientificHighlightSk:
      'Obsahuje takmer 200 hviezd vo vzdialenosti približne 5 000 svetelných rokov.',
    visibilityWindowSk: 'Cirkumpolárna, vysoko na severe a severovýchode celú jeseň.',
  },
  {
    id: 'm34',
    season: 'autumn',
    eyepieceTipSk: 'Okulár 20 mm (32,5×) pre uvoľnené zorné pole.',
    telescopeNoteSk:
      'Jasná otvorená hviezdokopa v Perzeovi medzi Algolom a Andromédou s desiatkami jasných hviezd.',
    scientificHighlightSk:
      'Vzdialená 1 500 svetelných rokov s vekom približne 200 miliónov rokov.',
    visibilityWindowSk: 'Vysoko na večernej oblohe celú jeseň a zimu.',
  },
  {
    id: 'm76',
    season: 'autumn',
    eyepieceTipSk: 'Okulár 10 mm (65×).',
    telescopeNoteSk:
      'Malá činka v Perzeovi. Najslabší Messierov objekt, no v 130 mm reflektore ukáže charakteristický dvojlalok.',
    scientificHighlightSk:
      'Planetárna hmlovina s bipolárnou štruktúrou vzdialená cca 2 500 svetelných rokov.',
    visibilityWindowSk: 'Vysoko na severovýchode a severe po zotmení.',
  },
  {
    id: 'm77',
    season: 'autumn',
    eyepieceTipSk: 'Okulár 20 mm (32,5×).',
    telescopeNoteSk:
      'Aktívna špirálová Seyfertova galaxia vo Veľrybe s veľmi jasným kompaktným jadrom.',
    scientificHighlightSk:
      'Centrum galaxie ukrýva supermasívnu čiernu dieru obklopenú rotujúcim prachovým toroidom.',
    visibilityWindowSk: 'Priaznivá okolo polnoci nad južným obzorom.',
  },
];

function getSeason(date: Date): Season {
  const month = date.getMonth(); // 0 = Jan, 1 = Feb, ...
  if (month === 11 || month === 0 || month === 1) return 'winter';
  if (month >= 2 && month <= 4) return 'spring';
  if (month >= 5 && month <= 7) return 'summer';
  return 'autumn';
}

function getSeasonLabelSk(season: Season): string {
  switch (season) {
    case 'winter':
      return 'Zimná obloha';
    case 'spring':
      return 'Jarná obloha';
    case 'summer':
      return 'Letná obloha';
    case 'autumn':
      return 'Jesenná obloha';
  }
}

function getDayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime() + (start.getTimezoneOffset() - date.getTimezoneOffset()) * 60 * 1000;
  const oneDay = 1000 * 60 * 60 * 24;
  return Math.floor(diff / oneDay);
}

export function getAstronomicalObjectOfTheDay(targetDate?: Date): AstronomicalObjectOfTheDay {
  const date = targetDate ?? new Date();
  const season = getSeason(date);
  const dayOfYear = getDayOfYear(date);

  // Filter pool for season primary targets + cross-season pool
  const seasonalPool = SEASONAL_OBJECT_POOL.filter((item) => item.season === season);
  const pool = seasonalPool.length > 0 ? seasonalPool : SEASONAL_OBJECT_POOL;

  // Deterministic daily pick
  const selectedEntry = pool[Math.abs(dayOfYear) % pool.length];

  // Resolve article from lightweight Object of the Day catalog
  const article = OBJECT_OF_THE_DAY_CATALOG[selectedEntry.id];

  if (!article) {
    // Fallback safe guard: M42 is guaranteed to exist
    const fallbackArticle = OBJECT_OF_THE_DAY_CATALOG['m42']!;
    return buildObjectOfTheDayPayload(fallbackArticle, date, SEASONAL_OBJECT_POOL[0]);
  }

  return buildObjectOfTheDayPayload(article, date, selectedEntry);
}

function buildObjectOfTheDayPayload(
  article: ObjectOfTheDayArticle,
  date: Date,
  entry: CuratedPoolEntry
): AstronomicalObjectOfTheDay {
  const season = entry.season;
  const now = new Date();
  const isToday =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  // Target observing time for altitude calculation: 21:00 on the target date
  const observingTime = new Date(date);
  observingTime.setHours(21, 0, 0, 0);

  let altitudeDeg = 45;
  let azimuthDeg = 180;
  let compassSk = 'Juh · S';
  let isAboveHorizon = true;

  if (typeof article.raHours === 'number' && typeof article.decDeg === 'number') {
    const pos = computeEquatorialToHorizontal(
      article.raHours,
      article.decDeg,
      observingTime,
      ARNUTOVCE_COORDS.latitude,
      ARNUTOVCE_COORDS.longitude
    );
    altitudeDeg = Math.round(pos.altitudeDeg);
    azimuthDeg = Math.round(pos.azimuthDeg);
    compassSk = pos.compassSk;
    isAboveHorizon = pos.isAboveHorizon;
  }

  const dateFormattedSk = new Intl.DateTimeFormat('sk-SK', {
    timeZone: ARNUTOVCE_COORDS.timeZone,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);

  const shortDateSk = new Intl.DateTimeFormat('sk-SK', {
    timeZone: ARNUTOVCE_COORDS.timeZone,
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
  }).format(date);

  const apparentMagFormatted =
    typeof article.apparentMag === 'number'
      ? `${article.apparentMag > 0 ? '+' : ''}${article.apparentMag.toFixed(1)} mag`
      : 'Neuvedená';

  const distanceFormatted = article.distanceLabel?.sk || 'Neznáma';
  const constellationSk = article.constellationName?.sk || 'Celá obloha';

  const coordinatesFormatted =
    article.raFormatted && article.decFormatted
      ? `RA ${article.raFormatted} · Dec ${article.decFormatted}`
      : 'Ekvatoriálne súradnice v karte';

  let recommendationRatingSk = 'Výborné pozorovacie podmienky';
  if (altitudeDeg < 15) {
    recommendationRatingSk = 'Nízko nad obzorom (vyžaduje čistý výhľad)';
  } else if (altitudeDeg < 30) {
    recommendationRatingSk = 'Vhodné pre ďalekohľad Bresser Spica 130/650';
  } else if (altitudeDeg >= 50) {
    recommendationRatingSk = 'Špičkový kontrast blízko kulminácie';
  }

  return {
    article,
    date,
    dateFormattedSk,
    shortDateSk,
    isToday,
    season,
    seasonLabelSk: getSeasonLabelSk(season),
    altitudeDeg,
    azimuthDeg,
    compassSk,
    isAboveHorizon,
    visibilityWindowSk: entry.visibilityWindowSk,
    eyepieceTipSk: entry.eyepieceTipSk,
    telescopeNoteSk: entry.telescopeNoteSk,
    scientificHighlightSk: entry.scientificHighlightSk,
    apparentMagFormatted,
    distanceFormatted,
    constellationSk,
    coordinatesFormatted,
    recommendationRatingSk,
  };
}

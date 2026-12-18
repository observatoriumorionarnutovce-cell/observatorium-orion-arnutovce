import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { IMAGES } from '../data/observatoryData';
import { NavigateFn } from '../types/navigation';
import { SmartImage } from '../components/SmartImage';
import { OPTIC_EASE, Reveal, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { OrionParallaxSection } from '../components/OrionParallaxSection';

interface ONasPageProps {
  onNavigate: NavigateFn;
}

const EYEPIECES = [
  {
    focal: 20,
    label: '20 mm okulár',
    target: 'Plejády, hmlovina M42 a široké hviezdne polia',
    fov: '1,6° široké pole',
  },
  {
    focal: 10,
    label: '10 mm okulár',
    target: 'Detailný pohľad na Mesiac a jasné hviezdokopy',
    fov: '0,8° vyvážený detail',
  },
  {
    focal: 4,
    label: '4 mm okulár',
    target: 'Prstence Saturnu, oblačné pásy Jupitera a krátery',
    fov: '0,3° planetárne priblíženie',
  },
];

export function ONasPage({ onNavigate }: ONasPageProps) {
  const [selectedFocal, setSelectedFocal] = useState<number>(20);
  const [useBarlow, setUseBarlow] = useState<boolean>(false);

  const telescopeFocal = 650;
  const activeEyepiece =
    EYEPIECES.find((ep) => ep.focal === selectedFocal) || EYEPIECES[0];
  const rawMag = (telescopeFocal / activeEyepiece.focal) * (useBarlow ? 3 : 1);
  const formattedMag = rawMag.toFixed(1).replace('.0', '').replace('.', ',') + '×';
  return (
    <div className="flex flex-col w-full">
      {/* 1. Editorial Hero Section */}
      <OrionParallaxSection
        bgImage={IMAGES.starrySkyEso}
        bgAlt="Reálna hviezdna obloha nad observatóriom (ESO)"
        photoCaption="Reálna hviezdna obloha · ESO"
        speed={0.22}
        zoomRange={[1.03, 1.13]}
        overlayClassName="bg-gradient-to-r from-[#060913]/88 via-[#060913]/65 to-[#060913]/55"
        className="py-space-xl lg:py-28"
      >
        <div className="max-w-7xl mx-auto px-margin relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-center">
            <div className="lg:col-span-7 flex flex-col gap-space-md">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 telemetry-label">
                <span className="text-[#E6AC49]">O projekte · Arnutovce</span>
                <span className="text-[#cbd5e1]" aria-hidden="true">
                  ·
                </span>
                <span className="text-[#cbd5e1] telemetry-value">
                  48.99° N · 20.53° E
                </span>
              </div>
              <h1 className="font-display-lg text-display-lg text-[#FFFFFF] astro-heading-shadow">
                Veľké meno. <span className="text-[#F59E0B] italic">Úprimne malá výbava.</span>
              </h1>
              <p className="font-body-lg text-body-lg text-[#cbd5e1] max-w-2xl astro-prose">
                <strong className="text-[#FFFFFF] font-semibold">
                  Observatórium Orion je fiktívne observatórium
                </strong>{' '}
                a amatérsky projekt, nie vedecká inštitúcia. Nemáme kupolu ani tím vedcov. Celú
                našu techniku tvorí jediný Bresser Spica 130/650 EQ3. Nadšenie sa však do
                technických parametrov nezmestí.
              </p>
              <div className="flex flex-wrap items-center gap-space-md pt-space-sm">
                <button
                  type="button"
                  onClick={() => onNavigate('kontakt')}
                  className="bg-[#F59E0B] text-[#060913] hover:bg-[#fbbf24] font-title-md text-title-md px-6 py-3 rounded-lg transition-colors shadow-md cursor-pointer whitespace-nowrap"
                >
                  Kontaktovať pozorovateľňu
                </button>
                <button
                  type="button"
                  onClick={() =>
                    document
                      .getElementById('technika-observatoria')
                      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }
                  className="bg-[#0D1323]/85 text-[#FFFFFF] border border-white/20 hover:bg-[#18243A] font-title-md text-title-md px-6 py-3 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  Pozrieť našu techniku
                </button>
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.12, ease: OPTIC_EASE }}
              className="lg:col-span-5 relative"
            >
              <div className="relative rounded-xl overflow-hidden shadow-xl bg-surface-container border border-white/15">
                <SmartImage
                  src={IMAGES.aboutTelescope}
                  alt="Ďalekohľad Bresser Spica 130/650 EQ3 na dvore v Arnutovciach"
                  fallbackTitle="Bresser Spica 130/650 EQ3"
                  className="w-full h-96 object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#060913]/92 via-transparent to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6 sm:pb-12 flex items-end justify-between gap-space-md">
                  <div className="flex flex-col gap-1">
                    <span className="telemetry-label text-[#F59E0B]">
                      Naše jediné vybavenie
                    </span>
                    <span className="font-title-lg text-title-lg text-[#FFFFFF]">
                      Bresser Spica 130/650 EQ3
                    </span>
                  </div>
                  <span className="material-symbols-outlined text-[#F59E0B]" aria-hidden="true">
                    center_focus_strong
                  </span>
                </div>
              </div>

              {/* Overlapping stat card */}
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.36, delay: 0.24, ease: OPTIC_EASE }}
                className="hidden sm:flex -mt-8 -ml-6 relative z-20 bg-[#0D1323]/95 backdrop-blur-xl p-5 rounded-xl shadow-xl border border-white/15 max-w-xs items-center gap-space-md"
              >
                <div className="w-12 h-12 rounded-lg bg-[#F59E0B]/18 text-[#F59E0B] flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined" aria-hidden="true">nights_stay</span>
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-headline-sm text-headline-sm text-[#FFFFFF]">
                    1 ďalekohľad
                  </span>
                  <span className="font-body-md text-body-md text-[#cbd5e1] truncate">
                    ToupSky · Artcraft · EQ3
                  </span>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </OrionParallaxSection>

      {/* 2. Vznik projektu & M42 */}
      <OrionParallaxSection
        bgImage={IMAGES.orionHubble}
        bgAlt="Veľká hmlovina v Orióne M42 (ESA/Hubble)"
        photoCaption="M42 · Veľká hmlovina v Orióne · ESA/Hubble"
        speed={0.18}
        overlayClassName="bg-gradient-to-b from-[#060913]/84 via-[#060913]/72 to-[#060913]/86"
        className="w-full py-space-xl border-y border-outline-variant/20"
      >
        <Reveal className="max-w-7xl mx-auto px-margin">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-center">
            <div className="lg:col-span-5 relative flex flex-col gap-4">
              <div className="rounded-xl overflow-hidden shadow-xl bg-surface-container border border-white/15">
                <SmartImage
                  src={IMAGES.aboutMilkyWay}
                  alt="Nočná obloha nad Arnutovcami na okraji Hornádskej kotliny"
                  fallbackTitle="Nočná obloha nad Arnutovcami"
                  className="w-full h-[420px] object-cover"
                />
              </div>
              <div className="flex items-center justify-between text-[#cbd5e1] telemetry-label">
                <span>Arnutovce · Hornádska kotlina</span>
                <span className="telemetry-value text-[#49E6DA]">Bortle Class 4</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-surface-container/95 backdrop-blur-sm p-4 rounded-xl border border-white/10">
                <div className="flex flex-col gap-1">
                  <span className="telemetry-label text-on-surface-variant">Priemer</span>
                  <span className="text-lg font-semibold text-primary telemetry-value">
                    130 mm
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="telemetry-label text-on-surface-variant">Ohnisko</span>
                  <span className="text-lg font-semibold text-on-surface telemetry-value">
                    650 mm
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="telemetry-label text-on-surface-variant">Okulár</span>
                  <span className="text-lg font-semibold text-electric telemetry-value">
                    20 mm
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="telemetry-label text-on-surface-variant">Obraz</span>
                  <span className="text-sm font-semibold text-on-surface telemetry-value pt-0.5">
                    ToupSky
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col gap-6">
              <div className="flex flex-col gap-3">
                <span className="telemetry-label text-[#F59E0B]">
                  01 · Vznik projektu · M42 v Orióne
                </span>
                <h2 className="font-headline-lg text-headline-lg text-[#FFFFFF] astro-heading-shadow">
                  Keď jeden pohľad cez 20 mm okulár rozhodol o všetkom
                </h2>
              </div>

              <div className="flex flex-col gap-5 text-[#cbd5e1] font-body-lg text-body-lg astro-prose">
                <p>
                  Keď som cez jeho 20 mm okulár prvýkrát naživo uvidel jadro Veľkej hmloviny v Orióne
                  (M42), bolo o názve rozhodnuté. Spojil som svoje najobľúbenejšie zimné súhvezdie s
                  vedeckým zvukom – a tak z kombinácie recesie, radosti z astronómie a chuti podeliť
                  sa o nočnú oblohu s ostatnými vzniklo Observatórium Orion v Arnutovciach.
                </p>
                <p>
                  Úprimne na rovinu: Observatórium Orion je fiktívny astronomický projekt. Na našom
                  dvore zatiaľ nestojí žiadna obrovská biela budova s otočnou kupolou. Naším hlavným
                  prístrojom je prenosný ďalekohľad{' '}
                  <strong className="text-[#FFFFFF] font-semibold">
                    Bresser Spica 130/650 EQ3
                  </strong>
                  . Pri práci s obrazom používame kameru{' '}
                  <strong className="text-[#FFFFFF] font-semibold">ToupSky</strong> a softvér{' '}
                  <strong className="text-[#FFFFFF] font-semibold">Artcraft</strong>. Ľudia sa
                  najprv pobavia, keď namiesto kupoly uvidia statív na dvore, no vo chvíli, keď sa
                  pozrú do okuláru, na chýbajúcu kupolu okamžite zabudnú.
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </OrionParallaxSection>

      {/* 3. Vesmírna detektívka pod mrazivou spišskou oblohou */}
      <Reveal className="w-full py-space-xl">
        <div className="max-w-7xl mx-auto px-margin flex flex-col gap-space-lg">
          <div className="flex flex-col gap-3 max-w-3xl">
            <span className="telemetry-label text-electric">
              02 · Noc pod oblohou · Zimné pozorovania
            </span>
            <h2 className="font-headline-lg text-headline-lg text-on-surface astro-heading-shadow">
              Vesmírna detektívka pod mrazivou spišskou oblohou
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
            <div className="lg:col-span-8 bg-surface-container rounded-xl p-6 sm:p-8 border border-outline-variant/20 flex flex-col gap-6 font-body-lg text-body-lg text-on-surface-variant astro-prose">
              <p>
                Najradšej máme mrazivé zimné noci, keď je vzduch krištáľovo čistý a priamo nad
                hlavou žiari súhvezdie Orión. Samotná príprava je pre nás meditatívnym rituálom – kým
                sa zrkadlo ďalekohľadu prispôsobí mrazu, oči si zvyknú na tmu a myseľ vypne od
                každodenného stresu. S termoskou horúceho mätového čaju, červenou čelovkou,
                vytlačenými hviezdnymi mapami a podporou rodiny, ktorá sa občas zasmeje, keď v -10 °C
                vynášame techniku von, sa začína naša „vesmírna detektívka“.
              </p>
              <p>
                Práve v ručnej paralaktickej montáži EQ3 vidíme čaro poctivej astronómie – bez
                elektroniky, ktorá všetko nájde sama, musíte oblohu naozaj poznať. Keď sa nám v
                okulári podarí uloviť vzdialenú hmlovinu alebo planéty na okraji slnečnej sústavy
                ako Urán či Neptún, prináša to neopísateľný pocit malého objaviteľa. Občas zažijeme
                aj klasický astronomický „zákon schválnosti“, keď po hodine chystania presne v
                momente zaostrenia priplávajú mraky, no o to vzácnejšie sú noci strávené v tichu
                dedinskej noci, s jemnou ambientnou hudbou alebo v rozhovore s ďalšími nadšencami.
              </p>
            </div>

            <div className="lg:col-span-4 flex flex-col gap-4">
              <div className="bg-surface-container-low rounded-xl p-6 border border-outline-variant/20 flex flex-col gap-2">
                <span className="telemetry-label text-primary">Rituál prípravy</span>
                <span className="text-2xl font-semibold text-on-surface telemetry-value">
                  -10 °C
                </span>
                <p className="text-sm text-on-surface-variant astro-prose">
                  Termoska horúceho mätového čaju, červená čelovka, tlačené mapy a pokojná adaptácia
                  zrkadla aj zraku na tmu.
                </p>
              </div>

              <div className="bg-surface-container-low rounded-xl p-6 border border-outline-variant/20 flex flex-col gap-2">
                <span className="telemetry-label text-electric">Ručná paralaktická montáž</span>
                <span className="text-xl font-semibold text-on-surface telemetry-value">
                  EQ3 bez elektroniky
                </span>
                <p className="text-sm text-on-surface-variant astro-prose">
                  Hľadanie hmlovín a vzdialených planét ako Urán či Neptún vlastnými rukami podľa
                  skutočnej znalosti oblohy.
                </p>
              </div>
            </div>
          </div>
        </div>
      </Reveal>

      {/* 4. Prečo práve Arnutovce a dokumentárny film Posledná hviezda */}
      <section className="w-full bg-surface-container-low py-space-xl border-y border-outline-variant/15">
        <Reveal className="max-w-7xl mx-auto px-margin flex flex-col gap-space-lg">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-center">
            <div className="lg:col-span-7 flex flex-col gap-6">
              <div className="flex flex-col gap-3">
                <span className="telemetry-label text-primary">
                  03 · Lokalita a ochrana nočnej tmy
                </span>
                <h2 className="font-headline-lg text-headline-lg text-on-surface astro-heading-shadow">
                  Prečo práve Arnutovce a dokumentárny film Posledná hviezda
                </h2>
              </div>

              <div className="flex flex-col gap-5 text-on-surface-variant font-body-lg text-body-lg astro-prose">
                <p>
                  Som tu doma v Arnutovciach, na okraji Hornádskej kotliny. Hoci v okolí cítiť
                  svetelný smog z okolitých miest, pohľad na južnú oblohu smerom k lesom
                  Slovenského raja ponúka prekvapivo dobrú tmu. Pozorovanie hviezd nás tu učí pokore
                  a tomu, aké dôležité je aspoň na chvíľu odložiť mobilné obrazovky a zdvihnúť zrak
                  hore.
                </p>
                <p>
                  Práve ochrana nočnej tmy je pre nás kľúčovou témou. Momentálne pracujeme na
                  natáčaní krátkeho dokumentárneho filmu s názvom{' '}
                  <strong className="text-primary font-semibold">„Posledná hviezda“</strong>,
                  ktorý sa venuje problematike svetelného znečistenia a tomu, ako postupne
                  prichádzame o prirodzenú hviezdnu oblohu.
                </p>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="bg-surface-container rounded-xl p-7 border border-primary/30 shadow-lg flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-outline-variant/20">
                  <span className="telemetry-label text-primary">Dokumentárny projekt</span>
                  <span className="material-symbols-outlined text-primary">movie</span>
                </div>
                <h3 className="font-headline-md text-headline-md text-on-surface astro-heading-shadow">
                  Posledná hviezda
                </h3>
                <p className="font-body-md text-body-md text-on-surface-variant astro-prose">
                  Krátky autorský dokument z Arnutoviec o hodnote prirodzenej tmy, vplyve
                  svetelného smogu na nočnú krajinu a o tom, prečo stojí za to chrániť výhľad na
                  hviezdne nebo.
                </p>
                <div className="pt-2 flex flex-wrap gap-4 border-t border-outline-variant/15 telemetry-label text-on-surface-variant">
                  <span>Arnutovce · Južný obzor</span>
                  <span className="text-electric">Svetelné znečistenie</span>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* 5. Naša vízia do budúcnosti */}
      <Reveal className="w-full py-space-xl">
        <div className="max-w-7xl mx-auto px-margin flex flex-col gap-space-lg">
          <div className="flex flex-col gap-3 max-w-3xl">
            <span className="telemetry-label text-electric">
              04 · Budúcnosť observatória · Rady pre začiatočníkov
            </span>
            <h2 className="font-headline-lg text-headline-lg text-on-surface astro-heading-shadow">
              Naša vízia do budúcnosti
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
            <div className="lg:col-span-7 bg-surface-container rounded-xl p-6 sm:p-8 border border-outline-variant/20 flex flex-col gap-5 font-body-lg text-body-lg text-on-surface-variant astro-prose">
              <p>
                Náš dvor v Arnutovciach je otvorený pre každého, kto má chuť objavovať – keďže však
                pozorovanie prebieha vonku v tme a na nerovnom teréne s možnými schodmi,
                individuálne potreby prístupnosti radi vopred dohodneme osobne e-mailom.
                Začiatočníkom vždy dávame dve hlavné rady: nečakajte v okulári farebné fotografie
                ako z Hubblovho teleskopu (vesmír uvidíte čiernobielo, no o to skutočnejšie) a
                oblečte sa dvakrát teplejšie, než si myslíte, že bude treba.
              </p>
              <p>
                Hoci dnes stojíme len na dvore so statívom, nevzdávame sa veľkých snov. V blízkej
                budúcnosti plánujeme postaviť aspoň malú drevenú búdku s odsuvnou strechou, ktorá
                nám uľahčí prípravu techniky. A kto vie – možno raz pod Tatrami vyrastie aj naše
                prvé skutočné observatórium.
              </p>
            </div>

            <div className="lg:col-span-5 grid grid-cols-1 gap-4">
              <div className="bg-surface-container-high p-6 rounded-xl border border-outline-variant/20 flex flex-col gap-2">
                <span className="telemetry-label text-primary">01 · Prvá rada pre hostí</span>
                <h3 className="font-title-lg text-title-lg text-on-surface">
                  Skutočnosť namiesto ilustrácií z Hubbla
                </h3>
                <p className="font-body-md text-body-md text-on-surface-variant astro-prose">
                  V okulári uvidíte objekty čiernobielo a jemne – no svetlo k vám dorazilo priamo z
                  vesmíru na vlastné oči.
                </p>
              </div>

              <div className="bg-surface-container-high p-6 rounded-xl border border-outline-variant/20 flex flex-col gap-2">
                <span className="telemetry-label text-primary">02 · Druhá rada pre hostí</span>
                <h3 className="font-title-lg text-title-lg text-on-surface">
                  Dvojnásobné zimné vrstvenie
                </h3>
                <p className="font-body-md text-body-md text-on-surface-variant astro-prose">
                  Pri státí na jednom mieste na dvore v Arnutovciach klesá pocitová teplota rýchlo –
                  oblečte sa dvakrát teplejšie.
                </p>
              </div>

              <div className="bg-surface-container-low p-6 rounded-xl border border-electric/25 flex flex-col gap-2">
                <span className="telemetry-label text-electric">Najbližší krok · Dvor</span>
                <h3 className="font-title-lg text-title-lg text-on-surface">
                  Malá drevená búdka s odsuvnou strechou
                </h3>
                <p className="font-body-md text-body-md text-on-surface-variant astro-prose">
                  Rýchlejšia príprava montáže EQ3 a krok bližšie k prvému skutočnému observatóriu
                  pod Tatrami.
                </p>
              </div>
            </div>
          </div>
        </div>
      </Reveal>

      {/* 5b. Technika observatória (merged from Technika) */}
      <section
        id="technika-observatoria"
        aria-labelledby="technika-section-heading"
        className="w-full py-space-xl border-t border-outline-variant/20 bg-surface-container-low/50 flex flex-col gap-space-xl"
      >
        <Reveal className="max-w-7xl mx-auto px-margin w-full flex flex-col gap-space-lg">
          <div className="flex flex-col gap-2 max-w-3xl">
            <span className="telemetry-label text-primary">
              05 · Technika a optika · Arnutovce
            </span>
            <h2
              id="technika-section-heading"
              className="font-headline-lg text-headline-lg text-on-surface astro-heading-shadow"
            >
              Čím sa pozeráme do vesmíru
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant">
              Celú našu výbavu tvorí poctivý amatérsky reflektor Bresser Spica 130/650 EQ3 spolu
              so sadou okulárov, 3× Barlow šošovkou, slnečným filtrom a LED hľadáčikom.
            </p>
          </div>

          {/* Main Reflector Specs */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-center">
            <div className="lg:col-span-5 flex flex-col">
              <div className="rounded-xl overflow-hidden shadow-xl bg-surface-container-low">
                <SmartImage
                  src={IMAGES.techStudio}
                  alt="Bresser Spica 130/650 EQ3 reflektor na rovníkovej montáži"
                  fallbackTitle="Bresser Spica 130/650 EQ3"
                  className="w-full h-80 object-cover"
                />
              </div>
              <div className="-mt-7 ml-4 mr-4 bg-primary text-on-primary rounded-lg px-5 py-3 shadow-xl self-start flex items-center gap-space-sm relative z-10">
                <span aria-hidden="true" className="material-symbols-outlined">verified</span>
                <span className="font-title-md text-title-md">
                  Jediný ďalekohľad v observatóriu
                </span>
              </div>
            </div>

            <div className="lg:col-span-7 bg-surface-container-low rounded-xl p-7 lg:p-9 shadow-xl flex flex-col gap-space-lg border border-outline-variant/20">
              <div className="flex flex-col gap-space-sm">
                <span className="font-label-sm text-label-sm text-primary uppercase">
                  Hlavný reflektor
                </span>
                <h3 className="font-headline-md text-headline-md text-on-surface">
                  Bresser Spica 130/650 EQ3
                </h3>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  Klasický Newtonov zrkadlový ďalekohľad s parabolickým zrkadlom. Vďaka krátkemu
                  ohnisku a vysokej svetelnosti f/5 je ideálny na široké zorné polia, otvorené
                  hviezdokopy aj jasné hmloviny, no s vhodným okulárom spoľahlivo ukáže aj prstence
                  Saturnu či krátery Mesiaca.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
                <div className="bg-surface-container rounded-lg p-4 flex flex-col gap-1">
                  <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                    Priemer objektívu
                  </span>
                  <span className="font-headline-md text-headline-md text-primary tabular-nums">
                    130 mm
                  </span>
                  <span className="text-xs text-on-surface-variant">
                    Parabolické zrkadlo zachytí 345× viac svetla ako ľudské oko.
                  </span>
                </div>

                <div className="bg-surface-container rounded-lg p-4 flex flex-col gap-1">
                  <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                    Ohnisková vzdialenosť
                  </span>
                  <span className="font-headline-md text-headline-md text-primary tabular-nums">
                    650 mm
                  </span>
                  <span className="text-xs text-on-surface-variant">
                    Kompaktný tubus s rýchlou odozvou a širokým záberom.
                  </span>
                </div>

                <div className="bg-surface-container rounded-lg p-4 flex flex-col gap-1">
                  <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                    Svetelnosť
                  </span>
                  <span className="font-headline-md text-headline-md text-primary tabular-nums">
                    f/5
                  </span>
                  <span className="text-xs text-on-surface-variant">
                    Vysoká svetelnosť vhodná pre objekty hlbokého vesmíru.
                  </span>
                </div>

                <div className="bg-surface-container rounded-lg p-4 flex flex-col gap-1">
                  <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                    Montáž
                  </span>
                  <span className="font-headline-md text-headline-md text-primary">
                    EQ3 paralaktická
                  </span>
                  <span className="text-xs text-on-surface-variant">
                    Jemné pohyby umožňujú plynulé sledovanie rotácie oblohy.
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Optical Calculator */}
          <div className="bg-surface-container rounded-xl p-7 lg:p-9 shadow-xl border border-outline-variant/20 grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-center">
            <div className="lg:col-span-7 flex flex-col gap-space-md">
              <span className="font-label-sm text-label-sm text-primary uppercase">
                Optická kalkulačka
              </span>
              <h3 className="font-headline-md text-headline-md text-on-surface">
                Ako meníme zväčšenie?
              </h3>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Samotný ďalekohľad má pevné ohnisko 650 mm. Zväčšenie určuje okulár, ktorý vložíme do
                výťahu, prípadne naša 3× Barlow šošovka. Vyberte si ohnisko okulára:
              </p>

              <div className="flex flex-wrap items-center gap-space-sm pt-2">
                {EYEPIECES.map((ep) => {
                  const isActive = ep.focal === selectedFocal;
                  return (
                    <button
                      key={ep.focal}
                      type="button"
                      onClick={() => setSelectedFocal(ep.focal)}
                      className={`font-title-md text-title-md px-4 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface-container-high text-on-surface hover:bg-surface-bright'
                      }`}
                    >
                      {ep.label}
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => setUseBarlow((prev) => !prev)}
                  aria-pressed={useBarlow}
                  className={`font-label-md text-label-md px-4 py-2.5 rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    useBarlow
                      ? 'bg-primary/15 border-primary text-primary'
                      : 'bg-surface-container-low border-outline-variant/40 text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  + 3× Barlow šošovka
                </button>
              </div>

              <div className="bg-surface-container-lowest rounded-lg p-5 mt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-space-md">
                <div className="flex flex-col">
                  <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                    Výsledné zväčšenie ({activeEyepiece.fov})
                  </span>
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={formattedMag}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.16, ease: OPTIC_EASE }}
                      className="font-headline-lg text-headline-lg text-primary tabular-nums inline-block"
                    >
                      {formattedMag}
                    </motion.span>
                  </AnimatePresence>
                </div>
                <div className="flex flex-col sm:text-right">
                  <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                    Najlepšie pre
                  </span>
                  <span className="font-body-md text-body-md text-on-surface">
                    {useBarlow
                      ? rawMag > 260
                        ? '487,5× (nad užitočným limitom 260×) — obraz so 4 mm okulárom stráca ostrosť. 3× Barlow sa odporúča použiť skôr s 20 mm (97,5×) alebo 10 mm (195×).'
                        : selectedFocal === 10
                        ? '195×: Vysoké planetárne zväčšenie — prstence Saturnu a oblačné pásy Jupitera v pokojnom seeingu.'
                        : '97,5×: Ideálne stredné zväčšenie — detailný reliéf mesačných kráterov a rozlíšenie jasných hviezdokôp.'
                      : activeEyepiece.target}
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col items-center justify-center bg-surface-container-low rounded-xl p-6">
              <svg
                key={`${selectedFocal}-${useBarlow}`}
                className="w-full max-w-sm text-primary"
                fill="none"
                viewBox="0 0 320 160"
                xmlns="http://www.w3.org/2000/svg"
                aria-label="Schéma dráhy svetla v Newtonovom reflektore"
              >
                <rect
                  height="100"
                  rx="4"
                  stroke="currentColor"
                  strokeOpacity="0.3"
                  strokeWidth="2"
                  width="240"
                  x="20"
                  y="30"
                />
                <path
                  d="M250 35 Q260 80 250 125"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeWidth="4"
                />
                <motion.line
                  stroke="currentColor"
                  strokeDasharray="4 4"
                  strokeOpacity="0.6"
                  strokeWidth="1.5"
                  x1="20"
                  x2="253"
                  y1="45"
                  y2="45"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.45, ease: OPTIC_EASE }}
                />
                <motion.line
                  stroke="currentColor"
                  strokeDasharray="4 4"
                  strokeOpacity="0.6"
                  strokeWidth="1.5"
                  x1="20"
                  x2="253"
                  y1="115"
                  y2="115"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.45, ease: OPTIC_EASE }}
                />
                <motion.line
                  stroke="currentColor"
                  strokeWidth="1.5"
                  x1="253"
                  x2="100"
                  y1="45"
                  y2="80"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.35, delay: 0.35, ease: OPTIC_EASE }}
                />
                <motion.line
                  stroke="currentColor"
                  strokeWidth="1.5"
                  x1="253"
                  x2="100"
                  y1="115"
                  y2="80"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.35, delay: 0.35, ease: OPTIC_EASE }}
                />
                <line
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeWidth="3"
                  x1="92"
                  x2="108"
                  y1="70"
                  y2="90"
                />
                <motion.line
                  stroke="currentColor"
                  strokeWidth="2"
                  x1="100"
                  x2="100"
                  y1="80"
                  y2="15"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.25, delay: 0.62, ease: OPTIC_EASE }}
                />
                <motion.circle
                  cx="100"
                  cy="12"
                  fill="currentColor"
                  r="5"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.2, delay: 0.8 }}
                />
              </svg>
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase mt-3 text-center">
                Schéma dráhy svetla v Newtonovom reflektore
              </span>
            </div>
          </div>

          {/* 4 Accessories Cards */}
          <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter">
            <StaggerItem>
              <div className="h-full bg-surface-container rounded-xl overflow-hidden shadow-md border border-outline-variant/25 flex flex-col">
                <SmartImage
                  src={IMAGES.techEyepieces}
                  alt="Sada okulárov 20 mm, 10 mm a 4 mm"
                  fallbackTitle="Okuláre (20 mm, 10 mm, 4 mm)"
                  className="w-full h-44 object-cover"
                />
                <div className="p-5 flex flex-col gap-2 flex-1">
                  <span className="font-label-sm text-label-sm text-primary uppercase">Optika</span>
                  <h3 className="font-title-lg text-on-surface">Okuláre (20 mm, 10 mm, 4 mm)</h3>
                  <p className="text-xs text-on-surface-variant leading-relaxed">
                    Plynulý prechod od širokouhlých hviezdokôp (32,5×) cez Mesiac (65×) až po planéty (162,5×).
                  </p>
                </div>
              </div>
            </StaggerItem>

            <StaggerItem>
              <div className="h-full bg-surface-container rounded-xl overflow-hidden shadow-md border border-outline-variant/25 flex flex-col">
                <SmartImage
                  src={IMAGES.techEyepieces}
                  alt="3× Barlow šošovka pre Bresser Spica 130/650"
                  fallbackTitle="3× Barlow šošovka"
                  className="w-full h-44 object-cover"
                />
                <div className="p-5 flex flex-col gap-2 flex-1">
                  <span className="font-label-sm text-label-sm text-primary uppercase">Optický násobič</span>
                  <h3 className="font-title-lg text-on-surface">3× Barlow šošovka</h3>
                  <p className="text-xs text-on-surface-variant leading-relaxed">
                    Strojnásobuje ohniskovú vzdialenosť na 1 950 mm: s 20 mm dáva 97,5× a s 10 mm 195×.
                  </p>
                </div>
              </div>
            </StaggerItem>

            <StaggerItem>
              <div className="h-full bg-surface-container rounded-xl overflow-hidden shadow-md border border-outline-variant/25 flex flex-col">
                <SmartImage
                  src={IMAGES.techSolarFilter}
                  alt="Certifikovaný slnečný filter na prednom otvore tubusu"
                  fallbackTitle="Slnečný filter"
                  className="w-full h-44 object-cover"
                />
                <div className="p-5 flex flex-col gap-2 flex-1">
                  <span className="font-label-sm text-label-sm text-primary uppercase">Denné pozorovanie</span>
                  <h3 className="font-title-lg text-on-surface">Slnečný filter (OD 5.0)</h3>
                  <p className="text-xs text-on-surface-variant leading-relaxed">
                    Certifikovaná fólia zachytí 99,999 % slnečného žiarenia pre bezpečné pozorovanie slnečných škvŕn.
                  </p>
                </div>
              </div>
            </StaggerItem>

            <StaggerItem>
              <div className="h-full bg-surface-container rounded-xl overflow-hidden shadow-md border border-outline-variant/25 flex flex-col">
                <SmartImage
                  src={IMAGES.techLedFinder}
                  alt="LED hľadáčik s jemným červeným bodom"
                  fallbackTitle="LED hľadáčik"
                  className="w-full h-44 object-cover"
                />
                <div className="p-5 flex flex-col gap-2 flex-1">
                  <span className="font-label-sm text-label-sm text-primary uppercase">Navigácia</span>
                  <h3 className="font-title-lg text-on-surface">LED hľadáčik</h3>
                  <p className="text-xs text-on-surface-variant leading-relaxed">
                    Zameriavač s jemným červeným bodom, ktorý neoslepuje oko adaptované na tmu.
                  </p>
                </div>
              </div>
            </StaggerItem>
          </StaggerGrid>

          {/* Honest Expectations */}
          <div className="bg-surface-container-low rounded-xl p-6 lg:p-8 shadow-lg border border-outline-variant/20 grid grid-cols-1 md:grid-cols-2 gap-gutter">
            <div className="bg-surface-container rounded-xl p-5 flex flex-col gap-3">
              <div className="flex items-center gap-2 text-primary">
                <span className="material-symbols-outlined" aria-hidden="true">visibility</span>
                <h3 className="font-title-lg text-on-surface">Čo cez 130 mm uvidíte naživo</h3>
              </div>
              <ul className="flex flex-col gap-2 text-sm text-on-surface-variant">
                <li>• Krátery, pohoria a zlomy na Mesiaci v ostrom kontraste.</li>
                <li>• Prstence Saturnu a štyri najväčšie mesiace Jupitera.</li>
                <li>• Veľkú hmlovinu v Orióne (M42) ako jemný, tajomný sivastý obláčik.</li>
                <li>• Otvorené hviezdokopy ako Plejády plné jasných hviezd.</li>
              </ul>
            </div>

            <div className="bg-surface-container-lowest rounded-xl p-5 flex flex-col gap-3">
              <div className="flex items-center gap-2 text-on-surface-variant">
                <span className="material-symbols-outlined" aria-hidden="true">visibility_off</span>
                <h3 className="font-title-lg text-on-surface">Čo neuvidíte</h3>
              </div>
              <ul className="flex flex-col gap-2 text-sm text-on-surface-variant">
                <li>• Žiarivé farby hmlovín — ľudské oko v tme vníma najmä odtiene sivej.</li>
                <li>• Detailné špirálové ramená vzdialených galaxií (vidia sa ako hmlisté jadierka).</li>
                <li>• Povrchové detaily na Marse mimo obdobia jeho najbližšej opozície.</li>
              </ul>
            </div>
          </div>
        </Reveal>
      </section>

      {/* 6. CTA Section */}
      <OrionParallaxSection
        bgImage={IMAGES.milkyWayEso}
        bgAlt="Panoráma Mliečnej cesty nad observatóriom ESO"
        photoCaption="Mliečna cesta · ESO"
        speed={0.16}
        overlayClassName="bg-gradient-to-b from-[#060913]/82 via-[#060913]/66 to-[#060913]/86"
        className="w-full py-space-xl border-t border-outline-variant/15"
      >
        <Reveal className="w-full">
          <div className="max-w-7xl mx-auto px-margin">
            <div className="relative rounded-xl overflow-hidden bg-[#0D1323]/82 backdrop-blur-md shadow-xl p-8 lg:p-14 border border-white/15">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
                className="absolute right-6 top-6 opacity-25 text-[#F59E0B] pointer-events-none hidden md:block"
              >
                <svg
                  fill="none"
                  height="160"
                  viewBox="0 0 160 160"
                  width="160"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <circle
                    cx="80"
                    cy="80"
                    r="70"
                    stroke="currentColor"
                    strokeDasharray="4 4"
                    strokeWidth="1"
                  />
                  <circle cx="80" cy="80" r="42" stroke="currentColor" strokeWidth="1" />
                  <circle cx="80" cy="38" fill="currentColor" r="3" />
                  <circle cx="115" cy="95" fill="currentColor" r="2.5" />
                  <circle cx="52" cy="108" fill="currentColor" r="2" />
                </svg>
              </motion.div>

              <div className="relative z-10 max-w-2xl flex flex-col gap-space-md">
                <span className="telemetry-label text-[#F59E0B]">
                  Dvor pod holým nebom · Individuálna dohoda · Arnutovce
                </span>
                <h2 className="font-headline-lg text-headline-lg text-[#FFFFFF] astro-heading-shadow">
                  Príďte sa pozrieť na vlastné oči.
                </h2>
                <p className="font-body-lg text-body-lg text-[#cbd5e1] astro-prose">
                  Vyberte si denné pozorovanie Slnka, večerný program pre najviac šesť návštevníkov
                  alebo súkromné pozorovanie pre dvoch priamo v Arnutovciach.
                </p>
                <div className="flex flex-wrap items-center gap-space-md pt-space-sm">
                  <button
                    type="button"
                    onClick={() => onNavigate('kontakt')}
                    className="bg-[#F59E0B] text-[#060913] hover:bg-[#fbbf24] font-title-md text-title-md px-6 py-3 rounded-lg transition-colors shadow-md cursor-pointer whitespace-nowrap"
                  >
                    Rezervovať pozorovanie
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate('aktualne-na-oblohe', { skySection: 'astronomicky-kalendar' })
                    }
                    className="bg-[#0D1323]/85 text-[#FFFFFF] border border-white/20 hover:bg-[#18223D] font-title-md text-title-md px-6 py-3 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Astronomický kalendár
                  </button>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </OrionParallaxSection>
    </div>
  );
}

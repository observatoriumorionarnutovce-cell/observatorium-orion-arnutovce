import { FormEvent, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { IMAGES, PROGRAMS_LIST } from '../data/observatoryData';
import {
  buildReservationRulesEmailSummary,
  VISITOR_CONFIRMATION_STATEMENTS,
} from '../data/visitorRulesData';
import { NavigateFn, ProgramId } from '../types/navigation';
import { SmartImage } from '../components/SmartImage';
import { OPTIC_EASE, Reveal } from '../components/MotionPrimitives';
import {
  EmailDispatchResult,
  formatIsoDateSk,
  getUpcomingFridaySaturdayDates,
  getUpcomingSaturdayDates,
  isFridayOrSaturday,
  isSaturday,
  isValidEmailAddress,
  OBSERVATORY_TARGET_EMAIL,
  sendFormToObservatoryEmail,
  toLocalIsoDate,
} from '../utils/emailForms';

interface KontaktPageProps {
  initialProgram?: ProgramId;
  onNavigate?: NavigateFn;
}

type InquiryType = 'Všeobecná otázka' | ProgramId;

export function KontaktPage({ initialProgram, onNavigate }: KontaktPageProps) {
  const [inquiryType, setInquiryType] = useState<InquiryType>(initialProgram || 'Keď sa zotmie');
  const [preferredDate, setPreferredDate] = useState('');
  const [visitors, setVisitors] = useState('2');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [rulesAccepted, setRulesAccepted] = useState(false);
  const [includesChild, setIncludesChild] = useState(false);
  const [parentRulesAccepted, setParentRulesAccepted] = useState(false);
  const [sending, setSending] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [dispatchResult, setDispatchResult] = useState<
    (EmailDispatchResult & { chosenProgramLabel: string; rulesSummary?: string }) | null
  >(null);

  const todayIso = useMemo(() => toLocalIsoDate(new Date()), []);
  const upcomingWeekendDates = useMemo(() => getUpcomingFridaySaturdayDates(4), []);
  const upcomingSaturdayDates = useMemo(() => getUpcomingSaturdayDates(4), []);

  useEffect(() => {
    if (initialProgram) {
      setInquiryType(initialProgram);
    }
  }, [initialProgram]);

  const isObservationRequest = inquiryType !== 'Všeobecná otázka';
  const isSolarProgram = inquiryType === 'Naša najbližšia hviezda';
  const upcomingDateOptions = isSolarProgram ? upcomingSaturdayDates : upcomingWeekendDates;
  const isAllowedDate = isSolarProgram ? isSaturday : isFridayOrSaturday;

  const selectedProgramObj = useMemo(
    () => PROGRAMS_LIST.find((p) => p.id === inquiryType) || null,
    [inquiryType]
  );

  const dateInvalidDay = Boolean(
    isObservationRequest && preferredDate && !isAllowedDate(preferredDate)
  );

  const handleDateChange = (value: string) => {
    setPreferredDate(value);
    setValidationError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    setDispatchResult(null);

    if (dateInvalidDay) {
      setValidationError(
        isSolarProgram
          ? 'Pozorovanie Slnka prebieha iba v sobotu. Vyberte prosím sobotný termín.'
          : 'Pozorujeme iba v piatok a v sobotu. Vyberte prosím piatkový alebo sobotný termín.'
      );
      return;
    }

    if (!name.trim() || !isValidEmailAddress(email) || !message.trim()) {
      setValidationError('Vyplňte prosím meno, platnú e-mailovú adresu a text správy.');
      return;
    }

    if (isObservationRequest && !rulesAccepted) {
      setValidationError(
        'Pred odoslaním rezervácie potvrďte oboznámenie sa s pravidlami pre návštevníkov.'
      );
      return;
    }

    if (isObservationRequest && includesChild && !parentRulesAccepted) {
      setValidationError(
        'Pri účasti dieťaťa je potrebné aj potvrdenie rodiča alebo zákonného zástupcu.'
      );
      return;
    }

    setSending(true);
    const programLabel = selectedProgramObj
      ? `${selectedProgramObj.title} (${selectedProgramObj.schedule})`
      : 'Všeobecná otázka (bez programu)';

    const subject = selectedProgramObj
      ? `Žiadosť o pozorovanie – Program: ${selectedProgramObj.title} (${name.trim()})`
      : `Správa z webu – ${name.trim()}`;

    const formattedDate = preferredDate ? formatIsoDateSk(preferredDate) : 'Neuvedený';
    const fullRulesUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}#pravidla`
        : '#pravidla';

    const emailRulesSummary = isObservationRequest
      ? buildReservationRulesEmailSummary({
          dateLabel: formattedDate,
          timeLabel: selectedProgramObj?.defaultSlot || 'Podľa programu',
          fullRulesUrl,
        })
      : undefined;

    const extraFields: Record<string, string> = {
      'Požadovaný program': programLabel,
      'Typ dopytu': isObservationRequest ? 'Žiadosť o pozorovanie' : 'Všeobecná otázka',
    };

    if (isObservationRequest) {
      extraFields[
        isSolarProgram
          ? 'Preferovaný termín (iba sobota)'
          : 'Preferovaný termín (iba piatok a sobota)'
      ] = formattedDate;
      if (visitors) extraFields['Počet osôb'] = visitors;
      extraFields['Pravidlá pre návštevníkov potvrdené'] = 'Áno';
      if (includesChild) {
        extraFields['Potvrdenie rodiča / zákonného zástupcu'] = 'Áno';
      }
    }

    const composedMessageLines = [
      `Požadovaný program: ${programLabel}`,
      ...(isObservationRequest
        ? [
            `Preferovaný termín (${isSolarProgram ? 'sobota' : 'piatok/sobota'}): ${formattedDate}`,
            `Počet osôb: ${visitors}`,
          ]
        : []),
      '',
      'Správa od návštevníka:',
      message.trim(),
      ...(emailRulesSummary ? ['', '---', emailRulesSummary] : []),
    ];

    const result = await sendFormToObservatoryEmail({
      formType: isObservationRequest ? 'Žiadosť o pozorovanie' : 'Kontakt',
      senderName: name,
      senderEmail: email,
      subject,
      message: composedMessageLines.join('\n'),
      extraFields,
      honeypot,
    });

    setSending(false);
    setDispatchResult({
      ...result,
      chosenProgramLabel: selectedProgramObj ? selectedProgramObj.title : 'Všeobecná otázka',
      rulesSummary: emailRulesSummary,
    });

    if (result.status === 'sent' || result.status === 'needs_activation') {
      setName('');
      setEmail('');
      setMessage('');
      setHoneypot('');
      setPreferredDate('');
      setRulesAccepted(false);
      setIncludesChild(false);
      setParentRulesAccepted(false);
    }
  };

  return (
    <div className="flex flex-col w-full">
      {/* Header Section */}
      <section className="relative w-full overflow-hidden py-space-xl">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-surface-container-low pointer-events-none" />
        <div className="max-w-7xl mx-auto px-margin relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-end">
            <div className="lg:col-span-7 flex flex-col gap-space-md">
              <span className="font-label-sm text-label-sm text-primary uppercase tracking-widest">
                Arnutovce · Spiš · Slovenský raj
              </span>
              <h1 className="font-display-lg text-display-lg text-on-surface">
                Praktické informácie a kontakt
              </h1>
              <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl">
                Malý dvor na Spiši, jeden ďalekohľad a obloha, ktorá nikdy neprestane prekvapovať.
                Večerné a VIP programy prebiehajú v piatok a v sobotu, denné pozorovanie Slnka iba v sobotu za jasného počasia.
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="relative rounded-xl overflow-hidden shadow-xl aspect-[16/10] bg-surface-container">
                <SmartImage
                  src={IMAGES.contactNightSky}
                  alt="Nočná obloha nad Spišom a okolím Arnutoviec"
                  fallbackTitle="Nočná obloha nad Spišom"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#060913]/92 via-[#060913]/25 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-space-sm">
                  <span className="font-label-sm text-label-sm text-[#FFFFFF] uppercase">
                    Nočná obloha nad Spišom
                  </span>
                  <span className="font-label-sm text-label-sm text-[#E6AC49] tabular-nums">
                    48.99° N · 20.53° E
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content + Contact Form */}
      <section className="w-full pb-space-xl">
        <div className="max-w-7xl mx-auto px-margin">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
            {/* Left Info Cards */}
            <div className="lg:col-span-6 flex flex-col gap-space-lg">
              <div className="bg-surface-container/85 backdrop-blur-xl rounded-xl p-space-lg shadow-md flex flex-col gap-space-md">
                <div className="flex items-center justify-between">
                  <span className="font-label-sm text-label-sm text-primary uppercase">
                    Kde nás nájdete
                  </span>
                  <span className="material-symbols-outlined text-primary" aria-hidden="true">location_on</span>
                </div>
                <h2 className="font-headline-md text-headline-md text-on-surface">
                  Kontaktné údaje
                </h2>

                <div className="flex flex-col gap-space-md pt-space-xs">
                  <div className="flex items-start gap-space-md bg-surface-container-low rounded-lg p-space-md">
                    <span className="material-symbols-outlined text-celestial-gold mt-0.5">
                      home_pin
                    </span>
                    <div className="flex flex-col gap-space-xs min-w-0">
                      <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                        Adresa observatória
                      </span>
                      <span className="font-title-md text-title-md text-on-surface">
                        Arnutovce 7, 053 13 Arnutovce
                      </span>
                      <span className="font-body-md text-body-md text-on-surface-variant">
                        Okres Spišská Nová Ves · Slovenský raj
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-space-md bg-surface-container-low rounded-lg p-space-md">
                    <span className="material-symbols-outlined text-celestial-gold mt-0.5">
                      calendar_month
                    </span>
                    <div className="flex flex-col gap-space-xs min-w-0">
                      <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                        Pozorovacie dni
                      </span>
                      <span className="font-title-md text-title-md text-on-surface">
                        Piatok a sobota (Slnko iba v sobotu)
                      </span>
                      <span className="font-body-md text-body-md text-on-surface-variant">
                        Večerné a VIP programy prebiehajú v piatok a v sobotu; denné pozorovanie
                        Slnka prebieha výhradne v sobotu za jasného počasia.
                      </span>
                    </div>
                  </div>

                  <a
                    href="mailto:observatoriumorionarnutovce@gmail.com"
                    className="flex items-start gap-space-md bg-surface-container-low hover:bg-surface-container-high rounded-lg p-space-md transition-colors group"
                  >
                    <span className="material-symbols-outlined text-celestial-gold mt-0.5">
                      mail
                    </span>
                    <div className="flex flex-col gap-space-xs min-w-0">
                      <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                        E-mailová komunikácia
                      </span>
                      <span className="font-title-md text-title-md text-on-surface group-hover:text-primary transition-colors break-all">
                        observatoriumorionarnutovce@gmail.com
                      </span>
                      <span className="font-body-md text-body-md text-on-surface-variant">
                        Odpovedáme spravidla do 24 hodín.
                      </span>
                    </div>
                  </a>
                </div>
              </div>

              <div className="bg-surface-container/85 backdrop-blur-xl rounded-xl p-space-lg shadow-md flex flex-col gap-space-md">
                <div className="flex items-center justify-between">
                  <span className="font-label-sm text-label-sm text-primary uppercase">
                    Logistika
                  </span>
                  <span className="material-symbols-outlined text-primary" aria-hidden="true">nights_stay</span>
                </div>
                <h2 className="font-headline-md text-headline-md text-on-surface">
                  Príchod na pozorovanie
                </h2>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  Observatórium sa nachádza na súkromnom dvore v tichej časti obce Arnutovce. Aby
                  sme zachovali adaptáciu očí na tmu, prosíme návštevníkov o ohľaduplnosť pri
                  príchode.
                </p>
                <ul className="flex flex-col gap-space-sm">
                  <li className="flex items-start gap-space-sm">
                    <span className="material-symbols-outlined text-celestial-gold text-title-md mt-0.5">
                      check_circle
                    </span>
                    <span className="font-body-md text-body-md text-on-surface">
                      Pri príchode po zotmení stlmte ostré svetlá a použite červené svetlo, ak ho
                      máte.
                    </span>
                  </li>
                  <li className="flex items-start gap-space-sm">
                    <span className="material-symbols-outlined text-celestial-gold text-title-md mt-0.5">
                      check_circle
                    </span>
                    <span className="font-body-md text-body-md text-on-surface">
                      Príďte prosím 5 až 10 minút pred začiatkom dohodnutého pozorovania.
                    </span>
                  </li>
                </ul>

                <div className="rounded-lg bg-tertiary/10 border border-tertiary/35 p-4 flex flex-col gap-2">
                  <span className="font-label-sm text-label-sm text-tertiary uppercase">
                    Dôležité obmedzenia areálu (pred rezerváciou)
                  </span>
                  <ul className="text-sm text-on-surface-variant flex flex-col gap-1 list-disc pl-4">
                    <li>
                      <strong className="text-on-surface">Toaleta:</strong> V areáli observatória
                      sa nenachádza toaleta.
                    </li>
                    <li>
                      <strong className="text-on-surface">Parkovanie:</strong> Pri observatóriu
                      nie je parkovisko.
                    </li>
                    <li>
                      <strong className="text-on-surface">Wi-Fi:</strong> Observatórium neposkytuje
                      návštevníkom Wi-Fi pripojenie.
                    </li>
                    <li>
                      <strong className="text-on-surface">Cena:</strong> Základný poplatok je 1 €
                      za osobu (v hotovosti na mieste).
                    </li>
                    <li>
                      <strong className="text-on-surface">Vek a zákazy:</strong> Večerné od 6 r.
                      (6–12 r. so sprievodom rodiča a ďalšej dospelej osoby), Slnko od 8 r. pod
                      dohľadom organizátora; úplný zákaz ohňa a alkoholu.
                    </li>
                  </ul>
                  <button
                    type="button"
                    onClick={() => {
                      if (onNavigate) {
                        onNavigate('pravidla');
                      } else {
                        window.location.hash = 'pravidla';
                      }
                    }}
                    className="self-start inline-flex items-center gap-1.5 text-xs font-title-md text-primary hover:underline pt-1 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">fact_check</span>
                    <span>Zobraziť kompletné pravidlá pre návštevníkov</span>
                  </button>
                </div>
              </div>

              <div className="bg-surface-container/85 backdrop-blur-xl rounded-xl p-space-lg shadow-md flex flex-col gap-space-md">
                <div className="flex items-center justify-between">
                  <span className="font-label-sm text-label-sm text-primary uppercase">
                    Komfort pod hviezdami
                  </span>
                  <span className="material-symbols-outlined text-primary" aria-hidden="true">ac_unit</span>
                </div>
                <h2 className="font-headline-md text-headline-md text-on-surface">
                  Čo si obliecť
                </h2>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  Pozorovanie prebieha pod holým nebom na otvorenom dvore. Aj počas letných nocí
                  dokáže teplota na Spiši po polnoci výrazne klesnúť.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm">
                  <div className="bg-surface-container-low rounded-lg p-space-md flex items-center gap-space-sm">
                    <span className="material-symbols-outlined text-celestial-gold">layers</span>
                    <span className="font-body-md text-body-md text-on-surface">
                      Teplé vrstvené oblečenie
                    </span>
                  </div>
                  <div className="bg-surface-container-low rounded-lg p-space-md flex items-center gap-space-sm">
                    <span className="material-symbols-outlined text-celestial-gold">hiking</span>
                    <span className="font-body-md text-body-md text-on-surface">
                      Pevná uzavretá obuv
                    </span>
                  </div>
                  <div className="bg-surface-container-low rounded-lg p-space-md flex items-center gap-space-sm">
                    <span className="material-symbols-outlined text-celestial-gold">coffee</span>
                    <span className="font-body-md text-body-md text-on-surface">
                      Čiapka a termoska s čajom
                    </span>
                  </div>
                  <div className="bg-surface-container-low rounded-lg p-space-md flex items-center gap-space-sm">
                    <span className="material-symbols-outlined text-celestial-gold">
                      flashlight_on
                    </span>
                    <span className="font-body-md text-body-md text-on-surface">
                      Čelovka s červeným svetlom
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Sticky Contact Form */}
            <div className="lg:col-span-6 lg:sticky lg:top-28">
              <div className="bg-surface-container/90 backdrop-blur-xl rounded-xl p-space-lg shadow-xl flex flex-col gap-space-md">
                <div className="flex items-center justify-between">
                  <span className="font-label-sm text-label-sm text-primary uppercase">
                    Napíšte nám
                  </span>
                  <span className="material-symbols-outlined text-primary">edit_note</span>
                </div>
                <h2 className="font-headline-md text-headline-md text-on-surface">
                  Kontaktný formulár a žiadosť o pozorovanie
                </h2>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  Máte otázku alebo záujem o pozorovanie? Formulár sa odošle na adresu{' '}
                  <span className="text-primary font-medium">{OBSERVATORY_TARGET_EMAIL}</span>.
                </p>

                <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-space-md pt-space-xs">
                  <div className="flex flex-col gap-space-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label-md text-label-md text-on-surface-variant uppercase">
                        Aký program chcete?
                      </span>
                      <span className="font-label-sm text-label-sm text-primary uppercase">
                        {isSolarProgram
                          ? 'Iba sobota · 13:00 – 15:00'
                          : inquiryType === 'Všeobecná otázka'
                          ? 'Pi – So · Slnko iba v sobotu'
                          : 'Iba piatok a sobota'}
                      </span>
                    </div>

                    <div
                      id="contact-inquiry-type"
                      role="radiogroup"
                      aria-label="Aký program chcete?"
                      className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
                    >
                      {PROGRAMS_LIST.map((prog) => {
                        const active = inquiryType === prog.id;
                        return (
                          <button
                            key={prog.id}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => {
                              setInquiryType(prog.id);
                              if (Number(visitors) > prog.maxVisitors) {
                                setVisitors(String(prog.maxVisitors));
                              }
                            }}
                            className={`text-left rounded-lg p-3 border transition-colors cursor-pointer flex flex-col gap-1 ${
                              active
                                ? 'bg-primary/15 border-primary text-on-surface shadow-sm'
                                : 'bg-surface-container-lowest border-outline-variant/25 text-on-surface-variant hover:text-on-surface hover:border-primary/40'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-title-md text-sm text-on-surface leading-tight">
                                {prog.title}
                              </span>
                              <span
                                className={`material-symbols-outlined text-[18px] shrink-0 ${
                                  active ? 'text-primary' : 'text-on-surface-variant/50'
                                }`}
                              >
                                {active ? 'radio_button_checked' : 'radio_button_unchecked'}
                              </span>
                            </div>
                            <span className="font-label-sm text-[11px] text-primary uppercase tracking-wider">
                              {prog.badge} · {prog.durationOrCapacity}
                            </span>
                            <span className="font-body-md text-xs text-on-surface-variant">
                              {prog.schedule}
                            </span>
                          </button>
                        );
                      })}

                      <button
                        type="button"
                        role="radio"
                        aria-checked={inquiryType === 'Všeobecná otázka'}
                        onClick={() => setInquiryType('Všeobecná otázka')}
                        className={`text-left rounded-lg p-3 border transition-colors cursor-pointer flex flex-col gap-1 ${
                          inquiryType === 'Všeobecná otázka'
                            ? 'bg-primary/15 border-primary text-on-surface shadow-sm'
                            : 'bg-surface-container-lowest border-outline-variant/25 text-on-surface-variant hover:text-on-surface hover:border-primary/40'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-title-md text-sm text-on-surface leading-tight">
                            Všeobecná otázka
                          </span>
                          <span
                            className={`material-symbols-outlined text-[18px] shrink-0 ${
                              inquiryType === 'Všeobecná otázka'
                                ? 'text-primary'
                                : 'text-on-surface-variant/50'
                            }`}
                          >
                            {inquiryType === 'Všeobecná otázka'
                              ? 'radio_button_checked'
                              : 'radio_button_unchecked'}
                          </span>
                        </div>
                        <span className="font-label-sm text-[11px] text-electric uppercase tracking-wider">
                          Bez konkrétneho programu
                        </span>
                        <span className="font-body-md text-xs text-on-surface-variant">
                          Otázka k počasiu, ceste alebo technike
                        </span>
                      </button>
                    </div>

                    <div className="rounded-lg bg-surface-container-low border border-outline-variant/20 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-on-surface-variant">Požadovaný program v správe:</span>
                      <span className="font-title-md text-primary">
                        {selectedProgramObj
                          ? `${selectedProgramObj.title} (${selectedProgramObj.schedule})`
                          : 'Všeobecná otázka (bez programu)'}
                      </span>
                    </div>
                  </div>

                  {isObservationRequest && (
                    <div className="flex flex-col gap-space-sm rounded-lg bg-surface-container-low/70 border border-outline-variant/20 p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label
                          htmlFor="contact-date"
                          className="font-label-md text-label-md text-on-surface-variant uppercase"
                        >
                          {isSolarProgram
                            ? 'Preferovaný termín (iba sobota)'
                            : 'Preferovaný termín (iba piatok a sobota)'}
                        </label>
                        {preferredDate && isAllowedDate(preferredDate) && (
                          <span className="font-label-sm text-xs text-primary">
                            {formatIsoDateSk(preferredDate)}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {upcomingDateOptions.map((opt) => {
                          const active = preferredDate === opt.iso;
                          return (
                            <button
                              key={opt.iso}
                              type="button"
                              onClick={() => handleDateChange(opt.iso)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-label-md transition-colors cursor-pointer tabular-nums ${
                                active
                                  ? 'bg-primary text-on-primary'
                                  : 'bg-surface-container-lowest border border-outline-variant/25 text-on-surface-variant hover:text-on-surface hover:border-primary/40'
                              }`}
                            >
                              {opt.shortLabel}
                            </button>
                          );
                        })}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm">
                        <div className="flex flex-col gap-1">
                          <input
                            id="contact-date"
                            type="date"
                            min={todayIso}
                            value={preferredDate}
                            onChange={(e) => handleDateChange(e.target.value)}
                            aria-invalid={dateInvalidDay}
                            className={`w-full bg-surface-container-lowest text-on-surface rounded-lg px-4 py-3 font-body-md text-body-md focus:outline-none focus:ring-2 transition-colors ${
                              dateInvalidDay
                                ? 'ring-2 ring-error/70 focus:ring-error'
                                : 'focus:ring-primary/50'
                            }`}
                          />
                          {dateInvalidDay && (
                            <span id="contact-date-error" role="alert" className="text-xs text-error">
                              {isSolarProgram
                                ? 'Pozorovanie Slnka prebieha iba v sobotu. Vyberte prosím sobotu.'
                                : 'Pozorujeme iba v piatok a v sobotu. Vyberte prosím piatok alebo sobotu.'}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-col gap-1">
                          <label htmlFor="contact-visitors" className="sr-only">
                            Počet osôb
                          </label>
                          <select
                            id="contact-visitors"
                            aria-label="Počet osôb"
                            value={visitors}
                            onChange={(e) => setVisitors(e.target.value)}
                            className="w-full bg-surface-container-lowest text-on-surface rounded-lg px-4 py-3 font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary/50 transition-colors"
                          >
                            {Array.from(
                              { length: selectedProgramObj?.maxVisitors || 6 },
                              (_, i) => i + 1
                            ).map((n) => (
                              <option key={n} value={String(n)}>
                                {n === 1 ? '1 osoba' : n < 5 ? `${n} osoby` : `${n} osôb`}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col gap-space-xs">
                    <label
                      htmlFor="contact-name"
                      className="font-label-md text-label-md text-on-surface-variant uppercase"
                    >
                      Meno
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Vaše meno alebo prezývka"
                      required
                      aria-invalid={Boolean(validationError && !name.trim())}
                      aria-describedby={validationError ? 'contact-validation-error' : undefined}
                      className="w-full bg-surface-container-lowest text-on-surface placeholder-on-surface-variant/50 rounded-lg px-4 py-3 font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary/50 transition-colors"
                    />
                  </div>

                  <div className="flex flex-col gap-space-xs">
                    <label
                      htmlFor="contact-email"
                      className="font-label-md text-label-md text-on-surface-variant uppercase"
                    >
                      E-mail
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="vas@email.sk"
                      required
                      aria-invalid={Boolean(validationError && !isValidEmailAddress(email))}
                      aria-describedby={validationError ? 'contact-validation-error' : undefined}
                      className="w-full bg-surface-container-lowest text-on-surface placeholder-on-surface-variant/50 rounded-lg px-4 py-3 font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary/50 transition-colors"
                    />
                  </div>

                  <div className="flex flex-col gap-space-xs">
                    <label
                      htmlFor="contact-message"
                      className="font-label-md text-label-md text-on-surface-variant uppercase"
                    >
                      Správa
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={
                        selectedProgramObj
                          ? `Napíšte nám k programu ${selectedProgramObj.title} (napr. čas príchodu alebo čo chcete vidieť)…`
                          : 'Napíšte nám, čo vás zaujíma…'
                      }
                      required
                      aria-invalid={Boolean(validationError && !message.trim())}
                      aria-describedby={validationError ? 'contact-validation-error' : undefined}
                      className="w-full bg-surface-container-lowest text-on-surface placeholder-on-surface-variant/50 rounded-lg px-4 py-3 font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary/50 transition-colors resize-none"
                    />
                  </div>

                  {/* Honeypot field against automated bot submissions */}
                  <div className="absolute -left-[9999px] opacity-0 w-px h-px overflow-hidden pointer-events-none" aria-hidden="true">
                    <label htmlFor="contact-website-field">Nevypĺňajte toto pole</label>
                    <input
                      id="contact-website-field"
                      name="website_url"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </div>

                  {isObservationRequest && (
                    <div className="rounded-lg bg-surface-container-low/90 border border-primary/30 p-3.5 flex flex-col gap-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-label-sm text-xs text-primary uppercase">
                          Praktické podmienky a pravidlá návštevy
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            if (onNavigate) {
                              onNavigate('pravidla');
                            } else {
                              window.location.hash = 'pravidla';
                            }
                          }}
                          className="inline-flex items-center gap-1 text-xs font-title-md text-primary hover:underline cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[15px]">open_in_new</span>
                          <span>Úplné pravidlá pre návštevníkov</span>
                        </button>
                      </div>

                      <p className="text-xs text-on-surface-variant leading-relaxed">
                        Základná cena je <strong className="text-on-surface">1 € / osoba</strong>{' '}
                        (v hotovosti na mieste; osobitné alebo súkromné programy môžu mať samostatnú
                        cenu oznámenú vopred). V areáli nie je toaleta, parkovisko ani Wi-Fi. Platí
                        zákaz ohňa a alkoholu; príchod 5–10 minút vopred.
                      </p>

                      <label className="flex items-start gap-2.5 cursor-pointer select-none">
                        <input
                          id="contact-rules-accepted"
                          type="checkbox"
                          checked={rulesAccepted}
                          onChange={(e) => {
                            setRulesAccepted(e.target.checked);
                            setValidationError(null);
                          }}
                          className="mt-0.5 w-4 h-4 accent-primary rounded cursor-pointer shrink-0"
                        />
                        <span className="text-xs text-on-surface leading-relaxed">
                          {VISITOR_CONFIRMATION_STATEMENTS.visitor}{' '}
                          <button
                            type="button"
                            onClick={() => {
                              if (onNavigate) {
                                onNavigate('pravidla');
                              } else {
                                window.location.hash = 'pravidla';
                              }
                            }}
                            className="text-primary underline hover:text-primary-fixed cursor-pointer"
                          >
                            Prečítať pravidlá
                          </button>
                        </span>
                      </label>

                      <label className="flex items-start gap-2.5 cursor-pointer select-none pt-1 border-t border-outline-variant/20">
                        <input
                          id="contact-includes-child"
                          type="checkbox"
                          checked={includesChild}
                          onChange={(e) => {
                            setIncludesChild(e.target.checked);
                            if (!e.target.checked) setParentRulesAccepted(false);
                            setValidationError(null);
                          }}
                          className="mt-0.5 w-4 h-4 accent-primary rounded cursor-pointer shrink-0"
                        />
                        <span className="text-xs text-on-surface-variant leading-relaxed">
                          Rezervácia zahŕňa aj dieťa (večerné od 6 r., Slnko iba v sobotu od 8 r.)
                        </span>
                      </label>

                      {includesChild && (
                        <label className="flex items-start gap-2.5 cursor-pointer select-none rounded-lg bg-primary/8 border border-primary/25 p-2.5">
                          <input
                            id="contact-parent-rules-accepted"
                            type="checkbox"
                            checked={parentRulesAccepted}
                            onChange={(e) => {
                              setParentRulesAccepted(e.target.checked);
                              setValidationError(null);
                            }}
                            className="mt-0.5 w-4 h-4 accent-primary rounded cursor-pointer shrink-0"
                          />
                          <span className="text-xs text-on-surface leading-relaxed">
                            {VISITOR_CONFIRMATION_STATEMENTS.parentOrGuardian}
                          </span>
                        </label>
                      )}

                      <p className="text-[11px] text-on-surface-variant/85">
                        {VISITOR_CONFIRMATION_STATEMENTS.legalDistinctionNote}
                      </p>
                    </div>
                  )}

                  {/* GDPR Art. 13 transparency information (no forced consent checkbox) */}
                  <div className="rounded-lg bg-surface-container-low/75 border border-outline-variant/25 px-3.5 py-2.5 text-xs text-on-surface-variant leading-relaxed">
                    <p>
                      <strong className="text-on-surface">Ochrana osobných údajov (čl. 13 GDPR):</strong>{' '}
                      Vaše meno, e-mail a správu spracúvame výhradne na vybavenie dopytu alebo dohodnutie termínu pozorovania (predzmluvný vzťah / oprávnený záujem podľa čl. 6 ods. 1 písm. b) a f) GDPR). Po odoslaní formulára sa údaje prenášajú prostredníctvom služby FormSubmit.co na e-mail observatória.{' '}
                      <button
                        type="button"
                        onClick={() => {
                          if (onNavigate) onNavigate('ochrana-osobnych-udajov');
                          else window.location.hash = 'ochrana-osobnych-udajov';
                        }}
                        className="text-primary underline hover:text-primary-fixed cursor-pointer font-medium"
                      >
                        Zásady ochrany údajov
                      </button>
                      {' · '}
                      <button
                        type="button"
                        onClick={() => {
                          if (onNavigate) onNavigate('pravidla-zrusenia-rezervacie');
                          else window.location.hash = 'pravidla-zrusenia-rezervacie';
                        }}
                        className="text-primary underline hover:text-primary-fixed cursor-pointer font-medium"
                      >
                        Pravidlá zrušenia rezervácie
                      </button>
                    </p>
                  </div>

                  <div className="pt-space-xs flex flex-col gap-space-sm">
                    <motion.button
                      type="submit"
                      disabled={sending}
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ duration: 0.15, ease: OPTIC_EASE }}
                      className="w-full bg-primary hover:bg-primary-container text-on-primary hover:text-on-primary-container disabled:opacity-60 font-title-md text-title-md px-6 py-3.5 rounded-lg transition-colors flex items-center justify-center gap-space-sm cursor-pointer"
                    >
                      <span>
                        {sending
                          ? 'Odosielam na e-mail…'
                          : selectedProgramObj
                          ? `Odoslať žiadosť (${selectedProgramObj.title})`
                          : 'Odoslať správu'}
                      </span>
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">send</span>
                    </motion.button>

                    {validationError && (
                      <div
                        id="contact-validation-error"
                        role="alert"
                        aria-live="assertive"
                        className="rounded-lg bg-error-container/35 border border-error/40 text-error px-4 py-3 font-body-md text-body-md flex items-center gap-space-sm"
                      >
                        <span className="material-symbols-outlined shrink-0" aria-hidden="true">error</span>
                        <span>{validationError}</span>
                      </div>
                    )}

                    <AnimatePresence>
                      {dispatchResult && (
                        <motion.div
                          role="status"
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.2, ease: OPTIC_EASE }}
                          className={`rounded-lg px-4 py-3 font-body-md text-body-md flex flex-col gap-space-sm ${
                            dispatchResult.status === 'fallback_mailto'
                              ? 'bg-surface-container-high border border-electric/45 text-on-surface'
                              : 'bg-primary/15 border border-primary/35 text-on-surface'
                          }`}
                        >
                          <div className="flex items-start gap-space-sm">
                            <span
                              className={`material-symbols-outlined shrink-0 mt-0.5 ${
                                dispatchResult.status === 'fallback_mailto'
                                  ? 'text-electric'
                                  : 'text-primary'
                              }`}
                            >
                              {dispatchResult.status === 'fallback_mailto'
                                ? 'forward_to_inbox'
                                : 'check_circle'}
                            </span>
                            <div className="flex flex-col gap-1">
                              <span className="text-xs font-label-md uppercase text-primary">
                                Požadovaný program: {dispatchResult.chosenProgramLabel}
                              </span>
                              <span>{dispatchResult.feedback}</span>
                            </div>
                          </div>
                          {dispatchResult.rulesSummary && (
                            <details className="rounded-lg bg-surface-container-lowest/85 border border-outline-variant/25 p-3 text-xs text-on-surface-variant">
                              <summary className="cursor-pointer font-title-md text-on-surface">
                                Stručné pravidlá priložené k rezervácii
                              </summary>
                              <pre className="whitespace-pre-wrap font-mono text-[11px] mt-2 leading-relaxed">
                                {dispatchResult.rulesSummary}
                              </pre>
                            </details>
                          )}
                          <a
                            href={dispatchResult.mailtoUrl}
                            className="inline-flex items-center gap-1.5 text-sm font-title-md text-primary hover:underline self-start"
                          >
                            <span className="material-symbols-outlined text-[16px]">mail</span>
                            <span>Odoslať aj priamo cez môj e-mail</span>
                          </a>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Map Card */}
      <Reveal className="w-full pb-space-xl">
        <div className="max-w-7xl mx-auto px-margin">
          <div className="bg-surface-container/85 backdrop-blur-xl rounded-xl overflow-hidden shadow-xl grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-5 p-space-lg flex flex-col justify-between gap-space-md">
              <div className="flex flex-col gap-space-sm">
                <span className="font-label-sm text-label-sm text-primary uppercase">
                  Poloha na mape
                </span>
                <h2 className="font-headline-md text-headline-md text-on-surface">
                  Arnutovce, Spiš, Slovenský raj
                </h2>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  Obec leží len pár minút jazdy od Spišskej Novej Vsi a na prahu Slovenského raja,
                  mimo hlavného svetelného znečistenia miest.
                </p>
              </div>

              <div className="flex flex-col gap-space-xs bg-surface-container-low rounded-lg p-space-md">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                    Bortle trieda
                  </span>
                  <span className="font-label-md text-label-md text-primary">
                    Trieda 4 · Vidiecka obloha
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                    Nadmorská výška
                  </span>
                  <span className="font-label-md text-label-md text-on-surface tabular-nums">
                    515 m n. m.
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 relative min-h-[280px] lg:min-h-[340px]">
              <SmartImage
                src={IMAGES.contactMapArnutovce}
                alt="Mapa lokality Arnutovce, Spiš, Slovenský raj"
                fallbackTitle="Arnutovce · Spiš · Slovenský raj"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-surface-container/80 via-transparent to-transparent pointer-events-none hidden lg:block" />
            </div>
          </div>
        </div>
      </Reveal>
    </div>
  );
}

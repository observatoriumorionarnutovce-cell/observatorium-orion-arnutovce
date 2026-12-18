import { useMemo, useState } from 'react';
import {
  buildReservationRulesEmailSummary,
  KEY_VISITOR_RULES,
  RULES_LAST_UPDATED,
  VISITOR_CONFIRMATION_STATEMENTS,
  VISITOR_RULE_SECTIONS,
  VisitorRuleSection,
} from '../data/visitorRulesData';
import { NavigateFn } from '../types/navigation';

interface PravidlaPageProps {
  onNavigate: NavigateFn;
}

export function PravidlaPage({ onNavigate }: PravidlaPageProps) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(
    () => new Set(VISITOR_RULE_SECTIONS.map((s) => s.id))
  );
  const [showEmailPreview, setShowEmailPreview] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const allExpanded = expandedIds.size === VISITOR_RULE_SECTIONS.length;

  const toggleSection = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleAll = () => {
    if (allExpanded) {
      setExpandedIds(new Set());
    } else {
      setExpandedIds(new Set(VISITOR_RULE_SECTIONS.map((s) => s.id)));
    }
  };

  const fullRulesUrl = useMemo(() => {
    if (typeof window === 'undefined') return '#pravidla';
    return `${window.location.origin}${window.location.pathname}#pravidla`;
  }, []);

  const emailSummaryPreview = useMemo(
    () =>
      buildReservationRulesEmailSummary({
        dateLabel: 'Sobota 12.12.2026 (ukážka dynamického dátumu)',
        timeLabel: '20:30 – 22:30 (ukážka programu)',
        fullRulesUrl,
      }),
    [fullRulesUrl]
  );

  const handlePrint = () => {
    window.print();
  };

  const handleCopyEmailText = async () => {
    try {
      await navigator.clipboard.writeText(emailSummaryPreview);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2500);
    } catch {
      setCopiedEmail(false);
    }
  };

  const getSectionBorderClass = (section: VisitorRuleSection): string => {
    if (section.highlight === 'solar-danger') {
      return 'border-tertiary/55 bg-tertiary/8';
    }
    if (section.highlight === 'fire-danger') {
      return 'border-error/50 bg-error-container/20';
    }
    if (section.highlight === 'practical-warning') {
      return 'border-primary/45 bg-primary/8';
    }
    if (section.highlight === 'organizer-confirm') {
      return 'border-electric/45 bg-surface-container/90';
    }
    return 'border-outline-variant/25 bg-surface-container/85';
  };

  return (
    <div className="print-rules-root flex flex-col w-full">
      {/* A4 Print-only Header */}
      <div className="hidden print:block border-b-2 border-slate-700 pb-3 mb-5">
        <div className="flex items-baseline justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold tracking-tight">
              PRAVIDLÁ PRE NÁVŠTEVNÍKOV – Observatórium Orion – Arnutovce
            </h1>
            <p className="text-xs mt-1">
              Platné pre všetkých návštevníkov observatória · Arnutovce 7, 053 13 Arnutovce
            </p>
          </div>
          <div className="text-right text-xs">
            <div>Aktualizované: {RULES_LAST_UPDATED}</div>
            <div>Formát A4 · Úplná verzia</div>
          </div>
        </div>
      </div>

      {/* Screen Hero Header */}
      <section className="no-print relative w-full overflow-hidden py-space-xl border-b border-outline-variant/20">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/6 via-transparent to-surface-container-low pointer-events-none" />
        <div className="max-w-6xl mx-auto px-margin relative z-10 flex flex-col gap-space-md">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-label-sm text-label-sm text-primary uppercase tracking-widest">
              Observatórium Orion – Arnutovce · Bezpečnosť a poriadok
            </span>
            <span className="font-mono text-xs text-on-surface-variant bg-surface-container px-3 py-1 rounded-lg border border-outline-variant/25">
              Aktualizované: {RULES_LAST_UPDATED}
            </span>
          </div>

          <h1 className="font-display-lg text-display-lg text-on-surface">
            Pravidlá pre návštevníkov
          </h1>

          <p className="font-body-lg text-body-lg text-on-surface-variant max-w-3xl leading-relaxed">
            Vitajte v Observatóriu Orion – Arnutovce! Sme malé amatérske astronomické pozorovacie
            pracovisko s obmedzenými technickými možnosťami a osobným dohľadom organizátora. Keďže
            pozorovanie vyžaduje sústredenie, tmu a citlivú optiku, dodržiavanie týchto pravidiel je
            podmienkou účasti pre všetkých návštevníkov vrátane detí a ich sprievodu.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 bg-primary text-on-primary hover:bg-primary-container hover:text-on-primary-container font-title-md text-sm px-5 py-2.5 rounded-lg transition-colors cursor-pointer shadow-md"
            >
              <span className="material-symbols-outlined text-[18px]">print</span>
              <span>Vytlačiť pravidlá (A4)</span>
            </button>

            <button
              type="button"
              onClick={toggleAll}
              className="inline-flex items-center gap-2 bg-surface-container-high hover:bg-surface-bright text-on-surface border border-outline-variant/30 font-title-md text-sm px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">
                {allExpanded ? 'unfold_less' : 'unfold_more'}
              </span>
              <span>{allExpanded ? 'Zbaliť všetky sekcie' : 'Rozbaliť všetky sekcie'}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('kontakt')}
              className="inline-flex items-center gap-2 bg-surface-container hover:bg-surface-container-high text-primary border border-primary/35 font-title-md text-sm px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">event_available</span>
              <span>Prejsť na rezerváciu</span>
            </button>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto w-full px-margin py-space-lg print:p-0 flex flex-col gap-space-lg print:gap-3">
        {/* Intro statement visible in Print */}
        <div className="hidden print:block print-rules-card">
          <p className="text-sm">
            Vitajte v Observatóriu Orion – Arnutovce! Naším cieľom je umožniť návštevníkom
            spoznávať vesmír v bezpečnom, pokojnom a príjemnom prostredí. Tieto pravidlá sa
            vzťahujú na všetkých návštevníkov vrátane detí a ich sprievodu. Dodržiavanie pravidiel
            je podmienkou účasti na návšteve.
          </p>
        </div>

        {/* Section 32: Najdôležitejšie pravidlá */}
        <section
          aria-labelledby="key-rules-heading"
          className="print-rules-card bg-surface-container/90 border border-primary/35 rounded-xl p-space-lg shadow-lg flex flex-col gap-space-md"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 print-rules-heading">
            <div>
              <span className="no-print font-label-sm text-label-sm text-primary uppercase">
                Stručné zhrnutie
              </span>
              <h2 id="key-rules-heading" className="font-headline-md text-headline-md text-on-surface">
                Najdôležitejšie pravidlá
              </h2>
            </div>
            <span className="no-print font-mono text-xs text-primary">16 kľúčových bodov</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-2.5 print:grid-cols-2 print:gap-1.5">
            {KEY_VISITOR_RULES.map((rule) => (
              <div
                key={rule.id}
                className={`flex items-start gap-2.5 rounded-lg p-3 print:p-1.5 border ${
                  rule.emphasis === 'danger'
                    ? 'bg-error-container/25 border-error/35 text-on-surface'
                    : rule.emphasis === 'warning'
                    ? 'bg-tertiary/10 border-tertiary/30 text-on-surface'
                    : rule.emphasis === 'gold'
                    ? 'bg-primary/10 border-primary/30 text-on-surface'
                    : 'bg-surface-container-low border-outline-variant/20 text-on-surface-variant'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`no-print material-symbols-outlined text-[18px] mt-0.5 shrink-0 ${
                    rule.emphasis === 'danger'
                      ? 'text-error'
                      : rule.emphasis === 'warning'
                      ? 'text-tertiary'
                      : 'text-primary'
                  }`}
                >
                  {rule.icon}
                </span>
                <span className="font-body-md text-sm leading-snug text-on-surface">
                  {rule.text}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Highlighted Notice Cards (Practical limits, Solar Danger, Fire Ban) */}
        <section
          aria-label="Mimoriadne bezpečnostné a praktické upozornenia"
          className="grid grid-cols-1 lg:grid-cols-3 gap-space-md print:grid-cols-1 print:gap-2"
        >
          {/* Practical constraints */}
          <div className="print-rules-card rounded-xl border border-primary/45 bg-surface-container/90 p-5 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-primary print-rules-heading">
              <span className="no-print material-symbols-outlined">info</span>
              <h3 className="font-title-lg text-base text-on-surface">
                Toaleta, parkovanie a Wi-Fi
              </h3>
            </div>
            <ul className="flex flex-col gap-2 text-sm text-on-surface-variant list-disc pl-4">
              <li>
                <strong className="text-on-surface">Toaleta:</strong> V areáli observatória sa
                nenachádza toaleta.
              </li>
              <li>
                <strong className="text-on-surface">Parkovanie:</strong> Pri observatóriu nie je
                parkovisko ani vyhradené miesta pre návštevníkov.
              </li>
              <li>
                <strong className="text-on-surface">Wi-Fi:</strong> Observatórium neposkytuje
                návštevníkom Wi-Fi pripojenie.
              </li>
            </ul>
          </div>

          {/* Solar danger */}
          <div className="print-rules-card rounded-xl border border-tertiary/55 bg-tertiary/10 p-5 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-tertiary print-rules-heading">
              <span className="no-print material-symbols-outlined">warning</span>
              <h3 className="font-title-lg text-base text-on-surface">
                Bezpečnostné upozornenie · Slnko
              </h3>
            </div>
            <p className="text-sm text-on-surface font-medium leading-snug">
              POZOR! Pri nesprávnom pozorovaní Slnka hrozí trvalé poškodenie zraku. Bežné slnečné
              okuliare ani fotografické filtre neposkytujú žiadnu ochranu.
            </p>
            <p className="text-sm text-on-surface-variant leading-snug">
              Pozorovanie je možné iba cez certifikovaný solárny filter skontrolovaný organizátorom.
              Deti od 8 rokov iba pod priamym dohľadom organizátora.
            </p>
          </div>

          {/* Fire ban */}
          <div className="print-rules-card rounded-xl border border-error/50 bg-error-container/25 p-5 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-error print-rules-heading">
              <span className="no-print material-symbols-outlined">local_fire_department</span>
              <h3 className="font-title-lg text-base text-on-surface">
                Úplný zákaz ohňa a plameňa
              </h3>
            </div>
            <p className="text-sm text-on-surface leading-snug">
              V areáli je zakázaný otvorený oheň, sviečky, grilovanie, pyrotechnika, prskavky aj
              manipulácia s plynovými varičmi bez povolenia.
            </p>
            <p className="text-sm text-error font-medium leading-snug">
              Pri požiari ihneď informujte organizátora a volajte 112.
            </p>
          </div>
        </section>

        {/* Quick Section Index (Screen only) */}
        <nav
          aria-label="Obsah pravidiel"
          className="no-print bg-surface-container-low border border-outline-variant/20 rounded-xl p-4 flex flex-col gap-2.5"
        >
          <span className="font-label-sm text-label-sm text-primary uppercase">
            Rýchly prechod na sekciu (1 – 31)
          </span>
          <div className="flex flex-wrap gap-1.5">
            {VISITOR_RULE_SECTIONS.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => {
                  setExpandedIds((prev) => new Set(prev).add(sec.id));
                  const el = document.getElementById(`rule-${sec.id}`);
                  el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="text-xs px-2.5 py-1 rounded-md bg-surface-container hover:bg-surface-container-high border border-outline-variant/25 text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
              >
                {sec.number}. {sec.title}
              </button>
            ))}
          </div>
        </nav>

        {/* All 31 Logical Rule Sections */}
        <section aria-label="Úplné znenie pravidiel" className="flex flex-col gap-4 print:gap-2">
          {VISITOR_RULE_SECTIONS.map((sec) => {
            const isOpen = expandedIds.has(sec.id);
            return (
              <article
                key={sec.id}
                id={`rule-${sec.id}`}
                className={`print-rules-card scroll-mt-24 rounded-xl border transition-colors ${getSectionBorderClass(
                  sec
                )}`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => toggleSection(sec.id)}
                  className="w-full text-left p-5 print:p-0 flex items-center justify-between gap-4 cursor-pointer print:cursor-default"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span
                      aria-hidden="true"
                      className={`no-print material-symbols-outlined mt-0.5 shrink-0 ${
                        sec.highlight === 'fire-danger'
                          ? 'text-error'
                          : sec.highlight === 'solar-danger'
                          ? 'text-tertiary'
                          : sec.highlight === 'organizer-confirm'
                          ? 'text-electric'
                          : 'text-primary'
                      }`}
                    >
                      {sec.icon}
                    </span>
                    <div className="flex flex-col gap-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 print-rules-heading">
                        <span className="font-mono text-xs text-primary font-semibold">
                          {sec.number}.
                        </span>
                        <h2 className="font-headline-sm text-lg text-on-surface">{sec.title}</h2>
                        {sec.highlight === 'organizer-confirm' && (
                          <span className="text-[11px] font-label-sm uppercase px-2 py-0.5 rounded bg-electric/15 text-electric border border-electric/30">
                            Vyžaduje potvrdenie organizátorom
                          </span>
                        )}
                      </div>
                      <p className="font-body-md text-sm text-on-surface-variant">{sec.intro}</p>
                    </div>
                  </div>

                  <span
                    aria-hidden="true"
                    className="no-print material-symbols-outlined text-on-surface-variant shrink-0"
                  >
                    {isOpen ? 'expand_less' : 'expand_more'}
                  </span>
                </button>

                <div
                  className={`print-always-open px-5 pb-5 pt-0 print:px-0 print:pb-0 print:pt-2 ${
                    isOpen ? 'block' : 'hidden'
                  }`}
                >
                  <div className="border-t border-outline-variant/20 pt-4 print:pt-2 flex flex-col gap-3">
                    {sec.organizerConfirmNote && (
                      <div className="rounded-lg bg-electric/10 border border-electric/35 px-3.5 py-2.5 text-sm text-on-surface">
                        <strong className="text-electric">Poznámka pred zverejnením:</strong>{' '}
                        {sec.organizerConfirmNote}
                      </div>
                    )}

                    <ul className="flex flex-col gap-2 list-disc pl-5 text-sm text-on-surface leading-relaxed">
                      {sec.items.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>

                    {sec.subsections && sec.subsections.length > 0 && (
                      <div className="flex flex-col gap-3 pt-1">
                        {sec.subsections.map((sub) => (
                          <div
                            key={sub.subtitle}
                            className="rounded-lg bg-surface-container-low/80 border border-outline-variant/20 p-3.5 print:p-2 print:border-0"
                          >
                            <h3 className="font-title-md text-sm text-primary mb-2">
                              {sub.subtitle}
                            </h3>
                            <ul className="flex flex-col gap-1.5 list-disc pl-5 text-sm text-on-surface leading-relaxed">
                              {sub.items.map((subItem, idx) => (
                                <li key={idx}>{subItem}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </section>

        {/* Visitor Confirmation Wordings & Closing */}
        <section
          aria-labelledby="visitor-confirmation-heading"
          className="print-rules-card bg-surface-container border border-primary/35 rounded-xl p-space-lg flex flex-col gap-space-md"
        >
          <h2
            id="visitor-confirmation-heading"
            className="font-headline-md text-headline-md text-on-surface print-rules-heading"
          >
            Potvrdenie návštevníka pri rezervácii
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
            <div className="rounded-lg bg-surface-container-low border border-outline-variant/25 p-4 flex flex-col gap-1.5">
              <span className="font-label-sm text-xs text-primary uppercase">
                Štandardné potvrdenie v rezervačnom formulári
              </span>
              <p className="text-sm text-on-surface italic">
                „{VISITOR_CONFIRMATION_STATEMENTS.visitor}“
              </p>
            </div>
            <div className="rounded-lg bg-surface-container-low border border-outline-variant/25 p-4 flex flex-col gap-1.5">
              <span className="font-label-sm text-xs text-primary uppercase">
                Pri rezervácii pre dieťa (rodič / zákonný zástupca)
              </span>
              <p className="text-sm text-on-surface italic">
                „{VISITOR_CONFIRMATION_STATEMENTS.parentOrGuardian}“
              </p>
            </div>
          </div>
          <p className="text-xs text-on-surface-variant">
            {VISITOR_CONFIRMATION_STATEMENTS.legalDistinctionNote}
          </p>
          <div className="border-t border-outline-variant/20 pt-3 flex flex-col gap-1 text-sm text-on-surface-variant">
            <strong className="text-on-surface">Observatórium Orion – Arnutovce</strong>
            <span>
              Ďakujeme, že rešpektujete naše pravidlá. Pomáhate nám tak vytvárať bezpečné a
              príjemné prostredie, v ktorom môžeme spoločne objavovať krásy vesmíru.
            </span>
            <span className="text-primary font-medium">
              Pozorujme vesmír bezpečne, ohľaduplne a s úctou k prírode aj k ostatným návštevníkom.
            </span>
          </div>
        </section>

        {/* Short Confirmation Email Version Preview (Screen only) */}
        <section className="no-print bg-surface-container-low border border-outline-variant/25 rounded-xl p-space-md flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="font-label-sm text-xs text-primary uppercase">
                Automatická príloha rezervácie
              </span>
              <h2 className="font-title-lg text-base text-on-surface">
                Krátka verzia pravidiel do potvrdzovacieho e-mailu
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowEmailPreview((p) => !p)}
                className="text-xs font-title-md px-3.5 py-2 rounded-lg bg-surface-container hover:bg-surface-container-high border border-outline-variant/25 text-on-surface cursor-pointer"
              >
                {showEmailPreview ? 'Skryť ukážku e-mailu' : 'Zobraziť text pre e-mail'}
              </button>
              <button
                type="button"
                onClick={() => void handleCopyEmailText()}
                className="text-xs font-title-md px-3.5 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary-container cursor-pointer"
              >
                {copiedEmail ? 'Skopírované' : 'Kopírovať text'}
              </button>
            </div>
          </div>

          {showEmailPreview && (
            <pre className="whitespace-pre-wrap font-mono text-xs bg-surface-container-lowest border border-outline-variant/25 rounded-lg p-4 text-on-surface-variant leading-relaxed">
              {emailSummaryPreview}
            </pre>
          )}
        </section>
      </div>
    </div>
  );
}

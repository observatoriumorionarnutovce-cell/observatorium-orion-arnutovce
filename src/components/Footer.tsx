import { IMAGES } from '../data/observatoryData';
import { LEGAL_DOCUMENTS_NAV } from '../data/legalDocumentsData';
import { NavigateFn, SkySubSection } from '../types/navigation';
import { getConsentPreferences, openCookiePreferences } from '../utils/cookieConsent';
import { useCookieConsentStatus } from './CookieConsentBanner';

interface FooterProps {
  onNavigate: NavigateFn;
}

const QUICK_LINKS: { id: Parameters<NavigateFn>[0]; label: string }[] = [
  { id: 'domov', label: 'Domov' },
  { id: 'aktualne-na-oblohe', label: 'Obloha dnes' },
  { id: 'orion-universe', label: 'Orion Universe 3D' },
  { id: 'encyklopedia', label: 'Encyklopédia' },
  { id: 'magazin', label: 'Magazín' },
  { id: 'o-nas', label: 'O nás' },
  { id: 'kontakt', label: 'Kontakt' },
  { id: 'pravidla', label: 'Pravidlá návštevy' },
  { id: 'profil', label: 'Môj profil & Dáta' },
];

const SKY_LINKS: { section: SkySubSection; label: string }[] = [
  { section: 'prehlad', label: 'Prehľad oblohy' },
  { section: 'slnko', label: 'Slnko' },
  { section: 'mesiac', label: 'Mesiac' },
  { section: 'planety', label: 'Planéty' },
  { section: 'astronomicke-ukazy', label: 'Astronomické úkazy' },
  { section: 'pozorovacie-podmienky', label: 'Pozorovacie podmienky' },
  { section: 'suhvezdia', label: 'Súhvezdia' },
  { section: 'meteoricke-roje', label: 'Meteorické roje' },
  { section: 'astronomicky-kalendar', label: 'Astronomický kalendár' },
  { section: 'mapa-oblohy', label: 'Virtuálne planetárium' },
];

export function Footer({ onNavigate }: FooterProps) {
  const consentStatus = useCookieConsentStatus();
  const prefs = getConsentPreferences();

  const consentBadgeLabel =
    consentStatus === 'accepted'
      ? 'všetko povolené'
      : consentStatus === 'necessary' || (consentStatus === 'declined' && prefs.necessary)
      ? 'iba nevyhnutné'
      : 'nič sa neukladá';

  return (
    <footer className="w-full bg-surface-container-lowest py-space-xl border-t border-outline-variant/25">
      <div className="max-w-7xl mx-auto px-margin flex flex-col gap-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-space-lg">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3.5">
              <img
                src={IMAGES.brandLogo}
                alt="Logo Observatórium Orion Arnutovce"
                className="w-20 h-20 rounded-xl object-cover border border-primary/40 shadow-lg shrink-0"
              />
              <div className="flex flex-col">
                <span className="font-headline-sm text-lg text-on-surface leading-tight">
                  Observatórium Orion
                </span>
                <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-primary mt-0.5">
                  Arnutovce
                </span>
              </div>
            </div>
            <p className="font-body-md text-body-md text-on-surface-variant text-sm leading-relaxed">
              © Observatórium Orion – Arnutovce. Amatérsky astronomický projekt. Jeden ďalekohľad,
              nekonečno otázok pod spišskou oblohou.
            </p>
            <span className="text-xs text-primary font-mono">
              Projekt je ešte vo vývoji.
            </span>
            <span className="font-mono text-xs text-electric tabular-nums pt-1">
              48.99° N · 20.53° E · 515 m n. m. · Bortle 4
            </span>
          </div>

          <div className="flex flex-col gap-space-sm">
            <span className="font-label-sm text-label-sm text-primary uppercase">
              Hlavné sekcie
            </span>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
              {QUICK_LINKS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className="text-left font-body-md text-sm text-on-surface-variant hover:text-primary transition-colors cursor-pointer py-0.5"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-space-sm">
            <span className="font-label-sm text-label-sm text-primary uppercase">
              Aktuálne na oblohe
            </span>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
              {SKY_LINKS.map((link) => (
                <button
                  key={link.section}
                  type="button"
                  onClick={() =>
                    onNavigate('aktualne-na-oblohe', { skySection: link.section })
                  }
                  className="text-left font-body-md text-sm text-on-surface-variant hover:text-electric transition-colors cursor-pointer py-0.5"
                >
                  {link.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-space-sm">
            <span className="font-label-sm text-label-sm text-primary uppercase">
              Kontakt a lokalita
            </span>
            <p className="font-body-md text-sm text-on-surface-variant">
              Arnutovce 7, 053 13 Arnutovce
              <br />
              Okres Spišská Nová Ves
            </p>
            <a
              href="mailto:observatoriumorionarnutovce@gmail.com"
              className="font-body-md text-sm text-electric hover:text-primary transition-colors break-all"
            >
              observatoriumorionarnutovce@gmail.com
            </a>

            <div className="pt-3 border-t border-outline-variant/20 flex flex-col gap-1.5">
              <button
                type="button"
                onClick={openCookiePreferences}
                className="w-fit text-left font-body-md text-xs text-on-surface-variant hover:text-primary transition-colors cursor-pointer inline-flex items-center gap-1.5 py-1"
              >
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                  cookie
                </span>
                <span>Nastavenia cookies ({consentBadgeLabel})</span>
              </button>
            </div>
          </div>
        </div>

        {/* Dedicated Legal & Transparency Links Row */}
        <nav
          aria-label="Právne informácie a dokumenty"
          className="pt-6 border-t border-outline-variant/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <span className="font-label-sm text-label-sm text-on-surface-variant uppercase shrink-0">
            Právne informácie:
          </span>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {LEGAL_DOCUMENTS_NAV.map((doc) => (
              <button
                key={doc.id}
                type="button"
                onClick={() => onNavigate(doc.id)}
                className="text-left text-xs text-on-surface-variant hover:text-primary hover:underline transition-colors cursor-pointer py-0.5"
              >
                {doc.shortTitle}
              </button>
            ))}
          </div>
        </nav>
      </div>
    </footer>
  );
}

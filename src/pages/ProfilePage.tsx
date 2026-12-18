import React, { useState, useEffect } from 'react';
import { Lang } from '../types/encyclopedia';
import { NavigateFn } from '../types/navigation';
import { useAuth } from '../context/AuthContext';
import { loadJournalEntries, saveJournalEntries } from '../utils/journalCatalog';
import { declineCookiesAndStorage, isStorageAllowed, openCookiePreferences } from '../utils/cookieConsent';
import { useCookieConsentStatus } from '../components/CookieConsentBanner';

interface ProfilePageProps {
  username?: string;
  onNavigate: NavigateFn;
}

export function ProfilePage({ onNavigate }: ProfilePageProps) {
  const [lang] = useState<Lang>('sk');
  const { currentUser, updateCurrentProfile } = useAuth();
  const consentStatus = useCookieConsentStatus();
  const storageAllowed = consentStatus === 'accepted';

  const [displayName, setDisplayName] = useState(currentUser?.displayName || 'Pozorovateľ oblohy');
  const [username, setUsername] = useState(currentUser?.username || 'pozorovatel');
  const [bio, setBio] = useState(currentUser?.bio || '');
  const [equipment, setEquipment] = useState(currentUser?.equipment || 'Bresser Spica 130/650 EQ3');
  const [preferredUnits, setPreferredUnits] = useState<'metric' | 'imperial'>(currentUser?.preferredUnits || 'metric');
  
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  // Journal Stats
  const journalEntries = loadJournalEntries();

  useEffect(() => {
    if (currentUser) {
      setDisplayName(currentUser.displayName || '');
      setUsername(currentUser.username || '');
      setBio(currentUser.bio || '');
      setEquipment(currentUser.equipment || '');
      setPreferredUnits(currentUser.preferredUnits || 'metric');
    }
  }, [currentUser]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await updateCurrentProfile({
      displayName,
      username,
      bio,
      equipment,
      preferredUnits,
    });
    if (res.success) {
      if (isStorageAllowed()) {
        setSaveStatus(lang === 'sk' ? 'Nastavenia boli úspešne uložené do lokálneho úložiska.' : 'Settings saved successfully.');
      } else {
        setSaveStatus(
          lang === 'sk'
            ? 'Zmeny platia len dočasne pre túto reláciu – keďže ste nesúhlasili s cookies, do prehliadača sa nič neuložilo.'
            : 'Applied temporarily for this session only (cookies/storage declined).'
        );
      }
      setTimeout(() => setSaveStatus(null), 5000);
    } else {
      setSaveStatus(lang === 'sk' ? `Chyba: ${res.error}` : `Error: ${res.error}`);
    }
  };

  const handleExportData = () => {
    const backup = {
      version: 1,
      exportedAt: new Date().toISOString(),
      profile: currentUser,
      journalEntries: loadJournalEntries(),
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `orion-observatory-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (data && typeof data === 'object') {
          if (data.profile) {
            void updateCurrentProfile(data.profile);
          }
          if (data.journalEntries && Array.isArray(data.journalEntries)) {
            saveJournalEntries(data.journalEntries);
          }
          if (isStorageAllowed()) {
            setImportStatus(lang === 'sk' ? 'Dáta boli úspešne importované!' : 'Data successfully imported!');
            setTimeout(() => {
              setImportStatus(null);
              window.location.reload();
            }, 1500);
          } else {
            setImportStatus(
              lang === 'sk'
                ? 'Dáta boli načítané len dočasne v pamäti – keďže ste nesúhlasili s cookies, do prehliadača sa nič neuložilo.'
                : 'Data loaded in memory only (storage declined).'
            );
          }
        } else {
          throw new Error('Neplatný formát');
        }
      } catch {
        setImportStatus(lang === 'sk' ? 'Chyba: Neplatný súbor zálohy.' : 'Error: Invalid backup file.');
      }
    };
    reader.readAsText(file);
  };

  const handleConfirmClearData = () => {
    declineCookiesAndStorage();
    setConfirmClear(false);
    setImportStatus('Lokálne údaje boli vymazané.');
    setTimeout(() => {
      window.location.reload();
    }, 600);
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface pt-8 pb-16">
      {/* Header & Local Storage Notice */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
        <div className="bg-surface-container-low border border-outline-variant/30 rounded-3xl p-8 sm:p-10 shadow-xl flex flex-col gap-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
          
          <div className="flex flex-col gap-2 relative z-10">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-mono uppercase tracking-wider text-primary">
                {storageAllowed
                  ? 'Lokálne úložisko prehliadača (Súhlas udelený)'
                  : 'Režim bez ukladania (Cookies odmietnuté)'}
              </span>
            </div>
            <h1 className="font-headline-lg text-3xl sm:text-4xl text-on-surface">
              {lang === 'sk' ? 'Môj osobný pozorovateľský panel' : 'My Personal Observatory Dashboard'}
            </h1>
            <p className="font-body-md text-on-surface-variant max-w-3xl leading-relaxed">
              {storageAllowed
                ? 'Všetky vaše používateľské nastavenia a záznamy astronomických denníkov sú uložené výhradne vo vašom zariadení (localStorage). Nevyžaduje sa žiadne zložité prihlasovanie.'
                : 'Keďže ste neudelili súhlas s cookies a lokálnym ukladaním, aplikácia do vášho prehliadača neukladá vôbec nič. Všetky úpravy existujú len v dočasnej pamäti do obnovenia alebo zatvorenia stránky.'}
            </p>
          </div>

          {/* Warning / Explanation Banner */}
          <div className={`border rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs ${
            storageAllowed
              ? 'bg-primary/10 border-primary/30 text-on-surface'
              : 'bg-error-container/25 border-error/40 text-on-surface'
          }`}>
            <div className="flex items-start gap-3.5">
              <span className={`material-symbols-outlined text-xl shrink-0 mt-0.5 ${storageAllowed ? 'text-primary' : 'text-error'}`} aria-hidden="true">
                {storageAllowed ? 'info' : 'block'}
              </span>
              <div className="flex flex-col gap-1">
                <strong className={`font-semibold text-sm ${storageAllowed ? 'text-primary' : 'text-error'}`}>
                  {storageAllowed ? 'Upozornenie o ukladaní dát' : 'Ukladanie do prehliadača je vypnuté'}
                </strong>
                <p className="text-on-surface-variant leading-relaxed">
                  {storageAllowed
                    ? 'Vaše údaje sú uložené iba v aktuálnom webovom prehliadači. Pri manuálnom vymazaní dát prehliadača sa môžu lokálne údaje stratiť. Odporúčame si pravidelne stiahnuť zálohu.'
                    : 'Do cookies, localStorage ani sessionStorage sa nič nezapisuje. Ak chcete, aby sa vaše denníky a nastavenia uložili medzi návštevami, môžete súhlas kedykoľvek povoliť.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={openCookiePreferences}
              className="px-4 py-2.5 rounded-xl bg-surface-container-high hover:bg-surface-bright border border-outline-variant/40 text-on-surface font-title-md text-xs transition-colors cursor-pointer shrink-0 whitespace-nowrap"
            >
              Nastavenia cookies
            </button>
          </div>
        </div>
      </section>

      {/* 7 Key User Sections Grid */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex flex-col gap-6">
        <h2 className="font-headline-sm text-xl text-on-surface flex items-center gap-2">
          <span className="material-symbols-outlined text-primary" aria-hidden="true">grid_view</span>
          {lang === 'sk' ? 'Prehľadné rozhranie vašich údajov' : 'Your Personal Overview Hub'}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {/* 1. Plánovač pozorovania */}
          <button
            type="button"
            onClick={() => onNavigate('pozorovanie-astrofotografia', { observingSection: 'planovac' })}
            className="text-left group p-5 rounded-2xl bg-surface-container hover:bg-surface-container-high border border-outline-variant/30 hover:border-primary/50 transition-all cursor-pointer flex flex-col justify-between gap-4"
          >
            <div className="flex items-start justify-between w-full">
              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-2xl" aria-hidden="true">event_upcoming</span>
              </div>
              <span className="text-xs font-mono text-primary font-bold">Plánovač</span>
            </div>
            <div>
              <h3 className="font-title-md text-on-surface group-hover:text-primary transition-colors">
                Plánovač pozorovania
              </h3>
              <p className="text-xs text-on-surface-variant mt-1">
                Interaktívny výber termínu, lokality a cieľových vesmírnych objektov noci.
              </p>
            </div>
            <div className="flex items-center text-xs text-primary font-medium gap-1">
              <span>Otvoriť plánovač</span>
              <span className="material-symbols-outlined text-sm transition-transform group-hover:translate-x-1" aria-hidden="true">arrow_forward</span>
            </div>
          </button>

          {/* 2. Moje astronomické denníky */}
          <button
            type="button"
            onClick={() => onNavigate('pozorovanie-astrofotografia', { observingSection: 'dennik' })}
            className="text-left group p-5 rounded-2xl bg-surface-container hover:bg-surface-container-high border border-outline-variant/30 hover:border-primary/50 transition-all cursor-pointer flex flex-col justify-between gap-4"
          >
            <div className="flex items-start justify-between w-full">
              <div className="w-10 h-10 rounded-xl bg-electric/10 text-electric flex items-center justify-center">
                <span className="material-symbols-outlined text-2xl" aria-hidden="true">menu_book</span>
              </div>
              <span className="text-xs font-mono text-electric font-bold">{journalEntries.length} záznamov</span>
            </div>
            <div>
              <h3 className="font-title-md text-on-surface group-hover:text-electric transition-colors">
                Moje astronomické denníky
              </h3>
              <p className="text-xs text-on-surface-variant mt-1">
                Pozorovacie záznamy, objekty, vybavenie, seeing a podmienky noci.
              </p>
            </div>
            <div className="flex items-center text-xs text-electric font-medium gap-1">
              <span>Otvoriť denník</span>
              <span className="material-symbols-outlined text-sm transition-transform group-hover:translate-x-1" aria-hidden="true">arrow_forward</span>
            </div>
          </button>

          {/* 3. Virtuálne planetárium (Obloha dnes) */}
          <button
            type="button"
            onClick={() => onNavigate('aktualne-na-oblohe', { skySection: 'mapa-oblohy' })}
            className="text-left group p-5 rounded-2xl bg-surface-container hover:bg-surface-container-high border border-outline-variant/30 hover:border-primary/50 transition-all cursor-pointer flex flex-col justify-between gap-4"
          >
            <div className="flex items-start justify-between w-full">
              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-2xl" aria-hidden="true">planet</span>
              </div>
              <span className="text-xs font-mono text-primary font-bold">Obloha dnes</span>
            </div>
            <div>
              <h3 className="font-title-md text-on-surface group-hover:text-primary transition-colors">
                Virtuálne planetárium
              </h3>
              <p className="text-xs text-on-surface-variant mt-1">
                Interaktívna hviezdna obloha nad Arnutovcami a objekty hlbokého vesmíru.
              </p>
            </div>
            <div className="flex items-center text-xs text-primary font-medium gap-1">
              <span>Spustiť planetárium</span>
              <span className="material-symbols-outlined text-sm transition-transform group-hover:translate-x-1" aria-hidden="true">arrow_forward</span>
            </div>
          </button>

          {/* 4. Moje obľúbené objekty */}
          <button
            type="button"
            onClick={() => onNavigate('encyklopedia')}
            className="text-left group p-5 rounded-2xl bg-surface-container hover:bg-surface-container-high border border-outline-variant/30 hover:border-primary/50 transition-all cursor-pointer flex flex-col justify-between gap-4"
          >
            <div className="flex items-start justify-between w-full">
              <div className="w-10 h-10 rounded-xl bg-electric/10 text-electric flex items-center justify-center">
                <span className="material-symbols-outlined text-2xl" aria-hidden="true">flare</span>
              </div>
              <span className="text-xs font-mono text-electric font-bold">2 000 objektov</span>
            </div>
            <div>
              <h3 className="font-title-md text-on-surface group-hover:text-electric transition-colors">
                Moje obľúbené objekty
              </h3>
              <p className="text-xs text-on-surface-variant mt-1">
                Encyklopédia hlbokého vesmíru, Messierov katalóg a pozorovacie ciele.
              </p>
            </div>
            <div className="flex items-center text-xs text-electric font-medium gap-1">
              <span>Do Encyklopédie</span>
              <span className="material-symbols-outlined text-sm transition-transform group-hover:translate-x-1" aria-hidden="true">arrow_forward</span>
            </div>
          </button>

          {/* 5. Vizuálny režim (Tmavý / Svetlý) */}
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent('orion-toggle-theme'))}
            className="text-left group p-5 rounded-2xl bg-surface-container hover:bg-surface-container-high border border-outline-variant/30 hover:border-celestial-gold/50 transition-all cursor-pointer flex flex-col justify-between gap-4"
          >
            <div className="flex items-start justify-between w-full">
              <div className="w-10 h-10 rounded-xl bg-celestial-gold/15 text-celestial-gold flex items-center justify-center">
                <span className="material-symbols-outlined text-2xl" aria-hidden="true">
                  {typeof document !== 'undefined' && document.documentElement.classList.contains('light') ? 'dark_mode' : 'light_mode'}
                </span>
              </div>
              <span className="text-xs font-mono text-celestial-gold font-bold">
                {typeof document !== 'undefined' && document.documentElement.classList.contains('light') ? 'Svetlý režim' : 'Tmavý režim'}
              </span>
            </div>
            <div>
              <h3 className="font-title-md text-on-surface group-hover:text-celestial-gold transition-colors">
                Prepnúť vizuálny režim
              </h3>
              <p className="text-xs text-on-surface-variant mt-1">
                Okamžite prepnite medzi tmavou nočnou oblohou a svetlým režimom.
              </p>
            </div>
            <div className="flex items-center text-xs text-celestial-gold font-medium gap-1">
              <span>Prepnúť režim</span>
              <span className="material-symbols-outlined text-sm transition-transform group-hover:translate-x-1" aria-hidden="true">sync</span>
            </div>
          </button>
        </div>
      </section>

      {/* Main Settings & Data Management */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex flex-col gap-8">
        {/* Settings Form */}
        <div className="bg-surface-container-low border border-outline-variant/30 rounded-3xl p-8 shadow-md flex flex-col gap-6">
          <h2 className="font-headline-sm text-xl text-on-surface flex items-center gap-2">
            <span className="material-symbols-outlined text-primary" aria-hidden="true">badge</span>
            {lang === 'sk' ? 'Osobné nastavenia profilu pozorovateľa' : 'Personal Observer Settings'}
          </h2>

          <form onSubmit={handleSaveSettings} className="flex flex-col gap-5">
            {saveStatus && (
              <div role="status" aria-live="polite" className="p-4 rounded-xl bg-primary/10 border border-primary/30 text-primary text-sm font-medium">
                {saveStatus}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="flex flex-col gap-2">
                <label htmlFor="profile-display-name" className="text-xs font-mono text-on-surface-variant uppercase tracking-wider">
                  {lang === 'sk' ? 'Zobrazované meno' : 'Display Name'}
                </label>
                <input
                  id="profile-display-name"
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="px-4 py-3 rounded-xl bg-surface-container-high border border-outline-variant/30 text-on-surface text-sm focus:outline-none focus:border-primary transition-colors"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="profile-username" className="text-xs font-mono text-on-surface-variant uppercase tracking-wider">
                  {lang === 'sk' ? 'Identifikátor / Handle' : 'Username / Handle'}
                </label>
                <input
                  id="profile-username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="px-4 py-3 rounded-xl bg-surface-container-high border border-outline-variant/30 text-on-surface text-sm focus:outline-none focus:border-primary transition-colors"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="profile-equipment" className="text-xs font-mono text-on-surface-variant uppercase tracking-wider">
                {lang === 'sk' ? 'Vaša výbava (teleskop / optika)' : 'Your Equipment'}
              </label>
              <input
                id="profile-equipment"
                type="text"
                value={equipment}
                onChange={(e) => setEquipment(e.target.value)}
                placeholder="napr. Bresser Spica 130/650 EQ3, triéder 10x50"
                className="px-4 py-3 rounded-xl bg-surface-container-high border border-outline-variant/30 text-on-surface text-sm focus:outline-none focus:border-primary transition-colors"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="profile-bio" className="text-xs font-mono text-on-surface-variant uppercase tracking-wider">
                {lang === 'sk' ? 'Poznámka / O mne' : 'Bio'}
              </label>
              <textarea
                id="profile-bio"
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Krátky popis vášho pozorovateľského zamerania…"
                className="px-4 py-3 rounded-xl bg-surface-container-high border border-outline-variant/30 text-on-surface text-sm focus:outline-none focus:border-primary transition-colors resize-none"
              />
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-primary text-on-primary font-title-md text-sm hover:bg-primary-container transition-colors cursor-pointer"
              >
                {lang === 'sk' ? 'Uložiť nastavenia do prehliadača' : 'Save Settings to Browser'}
              </button>
            </div>
          </form>
        </div>

        {/* Data Backup & Export / Import / Clear */}
        <div className="bg-surface-container-low border border-outline-variant/30 rounded-3xl p-8 shadow-md flex flex-col gap-6">
          <h2 className="font-headline-sm text-xl text-on-surface flex items-center gap-2">
            <span className="material-symbols-outlined text-primary" aria-hidden="true">settings_backup_restore</span>
            {lang === 'sk' ? 'Správa a záloha lokálnych údajov' : 'Local Data Management & Backup'}
          </h2>

          <p className="text-sm text-on-surface-variant leading-relaxed">
            {lang === 'sk'
              ? 'Svoje kompletné lokálne dáta (astronomické denníky, plánovač a nastavenia profilu) si môžete kedykoľvek exportovať do štruktúrovaného JSON súboru, nahrať na iné zariadenie alebo vymazať.'
              : 'You can export all your local data to a JSON file, import to another browser, or clear it.'}
          </p>

          {importStatus && (
            <div role="status" aria-live="polite" className="p-4 rounded-xl bg-primary/10 border border-primary/30 text-primary text-sm font-medium">
              {importStatus}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-4 pt-2">
            {/* 5. Exportovať moje údaje */}
            <button
              type="button"
              onClick={handleExportData}
              className="px-5 py-3 rounded-xl bg-surface-container-high border border-outline-variant/40 hover:border-primary text-on-surface font-title-md text-sm transition-colors cursor-pointer flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-base" aria-hidden="true">download</span>
              <span>{lang === 'sk' ? 'Exportovať moje údaje' : 'Export My Data'}</span>
            </button>

            {/* 6. Importovať moje údaje */}
            <label className="px-5 py-3 rounded-xl bg-surface-container-high border border-outline-variant/40 hover:border-primary text-on-surface font-title-md text-sm transition-colors cursor-pointer flex items-center gap-2">
              <span className="material-symbols-outlined text-base" aria-hidden="true">upload</span>
              <span>{lang === 'sk' ? 'Importovať moje údaje' : 'Import My Data'}</span>
              <input type="file" accept=".json" onChange={handleImportData} className="hidden" />
            </label>

            {/* 7. Vymazať moje lokálne údaje (dvojkrokové potvrdenie bez window.confirm) */}
            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="px-5 py-3 rounded-xl bg-error-container/25 border border-error/40 hover:bg-error-container/40 text-error font-title-md text-sm transition-colors cursor-pointer flex items-center gap-2 ml-auto"
              >
                <span className="material-symbols-outlined text-base" aria-hidden="true">delete_forever</span>
                <span>{lang === 'sk' ? 'Vymazať moje lokálne údaje' : 'Clear My Local Data'}</span>
              </button>
            ) : (
              <div className="ml-auto flex flex-wrap items-center gap-2.5 bg-error-container/25 border border-error/40 rounded-xl px-4 py-2.5">
                <span className="text-xs text-error font-medium">
                  Natrvalo vymazať všetky lokálne dáta?
                </span>
                <button
                  type="button"
                  onClick={handleConfirmClearData}
                  className="px-3.5 py-1.5 rounded-lg bg-error text-on-error text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                >
                  Áno, vymazať
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-3.5 py-1.5 rounded-lg bg-surface-container-high text-on-surface text-xs font-medium hover:bg-surface-bright transition-colors cursor-pointer"
                >
                  Zrušiť
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

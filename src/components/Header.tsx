import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { IMAGES, WeatherState } from '../data/observatoryData';
import {
  MainPageId,
  NavigateFn,
  NavigateOptions,
  ObservingSubSection,
  SkySubSection,
} from '../types/navigation';
import { searchNavigationTargets } from '../utils/navigationCatalog';
import { OPTIC_EASE } from './MotionPrimitives';

interface HeaderProps {
  currentPage: MainPageId;
  skySection?: SkySubSection;
  observingSection?: ObservingSubSection;
  encyclopediaHubMode?: 'catalog' | 'atlas' | 'science';
  magazineView?: NavigateOptions['magazineView'];
  onNavigate: NavigateFn;
  weather?: WeatherState;
  theme?: 'dark' | 'light';
  onToggleTheme?: () => void;
  onOpenQuickNav?: () => void;
}

interface HeaderMenuLeaf {
  id: string;
  label: string;
  icon: string;
  page?: MainPageId;
  options?: NavigateOptions;
  children?: HeaderMenuLeaf[];
}

interface HeaderTopCategory {
  id: string;
  label: string;
  page?: MainPageId;
  options?: NavigateOptions;
  alignRight?: boolean;
  items?: HeaderMenuLeaf[];
}

const HEADER_NAV_CATEGORIES: HeaderTopCategory[] = [
  {
    id: 'cat-domov',
    label: 'Domov',
    page: 'domov',
  },
  {
    id: 'cat-obloha',
    label: 'Obloha dnes',
    page: 'aktualne-na-oblohe',
    options: { skySection: 'prehlad' },
    items: [
      {
        id: 'sky-prehlad',
        label: 'Prehľad oblohy',
        icon: 'dashboard',
        page: 'aktualne-na-oblohe',
        options: { skySection: 'prehlad' },
      },
      {
        id: 'sky-mapa',
        label: 'Virtuálne planetárium (Stellarium)',
        icon: 'planet',
        page: 'aktualne-na-oblohe',
        options: { skySection: 'mapa-oblohy' },
      },
      {
        id: 'sky-slnko',
        label: 'Slnko',
        icon: 'wb_sunny',
        page: 'aktualne-na-oblohe',
        options: { skySection: 'slnko' },
      },
      {
        id: 'sky-mesiac',
        label: 'Mesiac',
        icon: 'dark_mode',
        page: 'aktualne-na-oblohe',
        options: { skySection: 'mesiac' },
      },
      {
        id: 'sky-planety',
        label: 'Planéty',
        icon: 'public',
        page: 'aktualne-na-oblohe',
        options: { skySection: 'planety' },
      },
      {
        id: 'sky-ukazy',
        label: 'Astronomické úkazy & Kalendár',
        icon: 'flare',
        page: 'aktualne-na-oblohe',
        options: { skySection: 'astronomicke-ukazy' },
        children: [
          {
            id: 'sky-ukazy-prehlad',
            label: 'Prehľad úkazov & výstrahy',
            icon: 'flare',
            page: 'aktualne-na-oblohe',
            options: { skySection: 'astronomicke-ukazy' },
          },
          {
            id: 'sky-ukazy-kalendar',
            label: 'Astronomický kalendár',
            icon: 'calendar_month',
            page: 'aktualne-na-oblohe',
            options: { skySection: 'astronomicky-kalendar' },
          },
          {
            id: 'sky-ukazy-roje',
            label: 'Meteorické roje',
            icon: 'auto_awesome',
            page: 'aktualne-na-oblohe',
            options: { skySection: 'meteoricke-roje' },
          },
          {
            id: 'sky-ukazy-magazin',
            label: 'Udalosti v magazíne',
            icon: 'event_available',
            page: 'magazin',
            options: { magazineView: 'events' },
          },
        ],
      },
      {
        id: 'sky-podmienky',
        label: 'Pozorovacie podmienky',
        icon: 'thermostat',
        page: 'aktualne-na-oblohe',
        options: { skySection: 'pozorovacie-podmienky' },
      },
      {
        id: 'sky-suhvezdia',
        label: 'Súhvezdia',
        icon: 'star',
        page: 'aktualne-na-oblohe',
        options: { skySection: 'suhvezdia' },
      },
    ],
  },
  {
    id: 'cat-universe',
    label: 'Orion Universe',
    page: 'orion-universe',
  },
  {
    id: 'cat-encyklopedia',
    label: 'Encyklopédia',
    page: 'encyklopedia',
    items: [
      {
        id: 'enc-catalog',
        label: 'Katalóg 2 000 objektov',
        icon: 'menu_book',
        page: 'encyklopedia',
        options: { encyclopediaHubMode: 'catalog' },
      },
      {
        id: 'enc-atlas',
        label: 'Atlas 88 súhvezdí',
        icon: 'travel_explore',
        page: 'encyklopedia',
        options: { encyclopediaHubMode: 'atlas' },
      },
      {
        id: 'enc-science',
        label: 'Vedecké údaje a tabuľky',
        icon: 'query_stats',
        page: 'encyklopedia',
        options: { encyclopediaHubMode: 'science' },
      },
    ],
  },
  {
    id: 'cat-magazin',
    label: 'Magazín',
    page: 'magazin',
    options: { magazineView: 'home' },
    alignRight: true,
    items: [
      {
        id: 'mag-home',
        label: 'Úvod magazínu',
        icon: 'newspaper',
        page: 'magazin',
        options: { magazineView: 'home' },
      },
      {
        id: 'mag-events',
        label: 'Astronomické dianie',
        icon: 'event_available',
        page: 'magazin',
        options: { magazineView: 'events' },
      },
      {
        id: 'mag-favorites',
        label: 'Obľúbené články',
        icon: 'bookmark',
        page: 'magazin',
        options: { magazineView: 'favorites' },
      },
      {
        id: 'mag-admin',
        label: 'Redakčná administrácia',
        icon: 'admin_panel_settings',
        page: 'magazin',
        options: { magazineView: 'admin' },
      },
    ],
  },
  {
    id: 'cat-onas',
    label: 'O nás',
    page: 'o-nas',
    alignRight: true,
    items: [
      {
        id: 'obs-info-onas',
        label: 'O observatóriu',
        icon: 'info',
        page: 'o-nas',
      },
      {
        id: 'obs-info-technika',
        label: 'Technika observatória',
        icon: 'tune',
        page: 'o-nas',
        options: { anchor: 'technika-observatoria' },
      },
      {
        id: 'obs-info-pravidla',
        label: 'Pravidlá návštevy',
        icon: 'rule',
        page: 'pravidla',
      },
      {
        id: 'obs-my-profile',
        label: 'Môj profil & dáta',
        icon: 'person',
        page: 'profil',
      },
      {
        id: 'obs-info-pravne',
        label: 'Právne informácie & GDPR',
        icon: 'gavel',
        page: 'ochrana-osobnych-udajov',
        children: [
          {
            id: 'legal-gdpr',
            label: 'Ochrana osobných údajov (GDPR)',
            icon: 'privacy_tip',
            page: 'ochrana-osobnych-udajov',
          },
          {
            id: 'legal-terms',
            label: 'Podmienky používania',
            icon: 'gavel',
            page: 'podmienky-pouzivania',
          },
          {
            id: 'legal-cookies',
            label: 'Zásady používania cookies',
            icon: 'cookie',
            page: 'zasady-cookies',
          },
          {
            id: 'legal-cancel',
            label: 'Pravidlá zrušenia rezervácie',
            icon: 'event_busy',
            page: 'pravidla-zrusenia-rezervacie',
          },
          {
            id: 'legal-wcag',
            label: 'Prístupnosť webu (WCAG)',
            icon: 'accessibility_new',
            page: 'pristupnost',
          },
          {
            id: 'legal-operator',
            label: 'Údaje prevádzkovateľa',
            icon: 'badge',
            page: 'identifikacia-prevadzkovatela',
          },
        ],
      },
    ],
  },
  {
    id: 'cat-kontakt',
    label: 'Kontakt',
    page: 'kontakt',
  },
];

export function Header({
  currentPage,
  skySection = 'prehlad',
  observingSection = 'prehlad',
  encyclopediaHubMode,
  magazineView,
  onNavigate,
  weather,
  theme = 'dark',
  onToggleTheme,
  onOpenQuickNav,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileFilter, setMobileFilter] = useState('');
  const [expandedMobileCatId, setExpandedMobileCatId] = useState<string | null>(null);
  const [expandedMobileSubId, setExpandedMobileSubId] = useState<string | null>(null);

  const [openCategoryId, setOpenCategoryId] = useState<string | null>(null);
  const [openSubItemId, setOpenSubItemId] = useState<string | null>(null);

  const navContainerRef = useRef<HTMLElement>(null);
  const closeTimeoutRef = useRef<number | null>(null);
  const topButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const clearHoverTimer = useCallback(() => {
    if (closeTimeoutRef.current !== null) {
      window.clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
  }, []);

  const closeAllDesktopMenus = useCallback(() => {
    clearHoverTimer();
    setOpenCategoryId(null);
    setOpenSubItemId(null);
  }, [clearHoverTimer]);

  useEffect(() => {
    if (!openCategoryId) return;
    const onMouseDown = (e: MouseEvent) => {
      if (navContainerRef.current && !navContainerRef.current.contains(e.target as Node)) {
        closeAllDesktopMenus();
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        const currentCat = openCategoryId;
        closeAllDesktopMenus();
        if (currentCat) {
          topButtonRefs.current[currentCat]?.focus();
        }
      }
    };
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [openCategoryId, closeAllDesktopMenus]);

  useEffect(() => {
    if (!mobileOpen) {
      setMobileFilter('');
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const mobileSearchResults = useMemo(() => {
    if (!mobileFilter.trim()) return [];
    return searchNavigationTargets(mobileFilter, 10);
  }, [mobileFilter]);

  const handleNav = useCallback(
    (page: MainPageId, options?: NavigateOptions) => {
      setMobileOpen(false);
      closeAllDesktopMenus();
      onNavigate(page, options);
    },
    [closeAllDesktopMenus, onNavigate]
  );

  const isLeafActive = useCallback(
    (leaf: HeaderMenuLeaf): boolean => {
      if (leaf.page === 'aktualne-na-oblohe' && currentPage === 'aktualne-na-oblohe') {
        if (leaf.options?.skySection) {
          return skySection === leaf.options.skySection;
        }
        return true;
      }
      if (leaf.page === 'encyklopedia' && currentPage === 'encyklopedia') {
        if (leaf.options?.encyclopediaHubMode) {
          return (encyclopediaHubMode || 'catalog') === leaf.options.encyclopediaHubMode;
        }
        return true;
      }
      if (leaf.page === 'magazin' && currentPage === 'magazin') {
        if (leaf.options?.magazineView) {
          return (magazineView || 'home') === leaf.options.magazineView;
        }
        return true;
      }
      if (leaf.options?.anchor) {
        return false;
      }
      if (leaf.children?.some((c) => isLeafActive(c))) return true;
      return Boolean(leaf.page && currentPage === leaf.page);
    },
    [currentPage, skySection, encyclopediaHubMode, magazineView]
  );

  const isCategoryActive = useCallback(
    (cat: HeaderTopCategory): boolean => {
      if (cat.page && currentPage === cat.page) return true;
      if (cat.items?.some((item) => isLeafActive(item))) return true;
      return false;
    },
    [currentPage, isLeafActive]
  );

  const scheduleClose = () => {
    clearHoverTimer();
    closeTimeoutRef.current = window.setTimeout(() => {
      setOpenCategoryId(null);
      setOpenSubItemId(null);
    }, 160);
  };

  const handleTopTriggerKeyDown = (e: React.KeyboardEvent, cat: HeaderTopCategory) => {
    const hasMenu = Boolean(cat.items && cat.items.length > 0);
    if (!hasMenu) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      clearHoverTimer();
      setOpenCategoryId(cat.id);
      setOpenSubItemId(null);
      requestAnimationFrame(() => {
        const menuEl = document.getElementById(`menu-${cat.id}`);
        const firstBtn = menuEl?.querySelector<HTMLButtonElement>('[role="menuitem"]');
        firstBtn?.focus();
      });
    } else if (e.key === 'Escape' && openCategoryId === cat.id) {
      e.preventDefault();
      closeAllDesktopMenus();
    }
  };

  const handleLevel2KeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    cat: HeaderTopCategory,
    item: HeaderMenuLeaf,
    index: number,
    total: number
  ) => {
    const menuEl = document.getElementById(`menu-${cat.id}`);
    const items = Array.from(
      menuEl?.querySelectorAll<HTMLButtonElement>(':scope > li > button[role="menuitem"]') || []
    );

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const next = items[(index + 1) % total];
      next?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = items[(index - 1 + total) % total];
      prev?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      items[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      items[total - 1]?.focus();
    } else if (e.key === 'ArrowRight' && item.children?.length) {
      e.preventDefault();
      setOpenSubItemId(item.id);
      requestAnimationFrame(() => {
        const subEl = document.getElementById(`submenu-${item.id}`);
        const firstSub = subEl?.querySelector<HTMLButtonElement>('[role="menuitem"]');
        firstSub?.focus();
      });
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      closeAllDesktopMenus();
      topButtonRefs.current[cat.id]?.focus();
    }
  };

  const handleLevel3KeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    catId: string,
    parentId: string,
    index: number,
    total: number
  ) => {
    const subEl = document.getElementById(`submenu-${parentId}`);
    const items = Array.from(
      subEl?.querySelectorAll<HTMLButtonElement>('button[role="menuitem"]') || []
    );

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      items[(index + 1) % total]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      items[(index - 1 + total) % total]?.focus();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setOpenSubItemId(null);
      const parentBtn = document.getElementById(`menuitem-btn-${parentId}`);
      parentBtn?.focus();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closeAllDesktopMenus();
      topButtonRefs.current[catId]?.focus();
    }
  };

  const executeLeafAction = (leaf: HeaderMenuLeaf) => {
    if (leaf.page) {
      handleNav(leaf.page, leaf.options);
    }
  };

  return (
    <header className="fixed top-0 w-full z-50 bg-surface-container-lowest/96 dark:bg-[#060913]/95 backdrop-blur-xl border-b border-outline-variant/45 shadow-[0_4px_24px_rgba(2,6,18,0.5)] print:hidden">
      <div className="h-16 max-w-[1440px] mx-auto px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-3">
        {/* Brand Identity */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={() => handleNav('domov')}
          className="flex items-center gap-2 sm:gap-2.5 text-left group shrink-0 cursor-pointer rounded-lg py-1 min-h-[40px]"
        >
          <img
            src={IMAGES.brandLogo}
            alt="Logo Observatórium Orion Arnutovce"
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg object-cover border border-primary/45 shadow-sm shrink-0 group-hover:scale-105 transition-transform duration-200"
          />
          <span className="font-headline-sm text-[13.5px] sm:text-[15px] text-on-surface group-hover:text-primary transition-colors whitespace-nowrap truncate max-w-[165px] sm:max-w-none tracking-tight">
            Observatórium Orion
          </span>
        </motion.button>

        {/* SPŠT-Inspired Desktop Multi-Level Dropdown Navigation */}
        <nav
          ref={navContainerRef}
          aria-label="Hlavná navigácia"
          className="hidden lg:flex items-center gap-0.5 xl:gap-1"
          onMouseLeave={scheduleClose}
        >
          {HEADER_NAV_CATEGORIES.map((cat) => {
            const hasMenu = Boolean(cat.items && cat.items.length > 0);
            const isOpen = openCategoryId === cat.id;
            const isActive = isCategoryActive(cat);

            if (!hasMenu) {
              return (
                <button
                  key={cat.id}
                  ref={(el) => {
                    topButtonRefs.current[cat.id] = el;
                  }}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onMouseEnter={closeAllDesktopMenus}
                  onClick={() => cat.page && handleNav(cat.page, cat.options)}
                  className={`relative inline-flex items-center whitespace-nowrap shrink-0 px-2.5 xl:px-3 py-2 rounded-lg text-[12.5px] xl:text-[13px] font-medium transition-colors cursor-pointer border ${
                    isActive
                      ? 'bg-[#F59E0B] text-[#060913] font-semibold border-[#F59E0B] shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/55 border-transparent'
                  }`}
                >
                  {cat.label}
                </button>
              );
            }

            return (
              <div
                key={cat.id}
                className="relative"
                onMouseEnter={() => {
                  clearHoverTimer();
                  setOpenCategoryId(cat.id);
                  setOpenSubItemId(null);
                }}
              >
                <button
                  ref={(el) => {
                    topButtonRefs.current[cat.id] = el;
                  }}
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={isOpen}
                  aria-controls={`menu-${cat.id}`}
                  aria-current={isActive ? 'page' : undefined}
                  onKeyDown={(e) => handleTopTriggerKeyDown(e, cat)}
                  onClick={() => {
                    if (cat.page) {
                      handleNav(cat.page, cat.options);
                    } else {
                      clearHoverTimer();
                      setOpenCategoryId((prev) => (prev === cat.id ? null : cat.id));
                      setOpenSubItemId(null);
                    }
                  }}
                  className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 px-2.5 xl:px-3 py-2 rounded-lg text-[12.5px] xl:text-[13px] font-medium transition-colors cursor-pointer border ${
                    isActive
                      ? 'bg-[#F59E0B] text-[#060913] font-semibold border-[#F59E0B] shadow-sm'
                      : isOpen
                      ? 'bg-surface-container-high dark:bg-[#0D1323] text-on-surface border-amber-500/45'
                      : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/55 border-transparent'
                  }`}
                >
                  <span>{cat.label}</span>
                  <span
                    className={`material-symbols-outlined text-[16px] transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  >
                    expand_more
                  </span>
                </button>

                <AnimatePresence>
                  {isOpen && cat.items && (
                    <motion.div
                      key={`dropdown-${cat.id}`}
                      initial={{ opacity: 0, y: 6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.98 }}
                      transition={{ duration: 0.12, ease: OPTIC_EASE }}
                      className={`absolute top-full pt-2 z-50 ${
                        cat.alignRight ? 'right-0' : 'left-0'
                      }`}
                    >
                      <ul
                        id={`menu-${cat.id}`}
                        role="menu"
                        aria-label={cat.label}
                        className="w-72 rounded-2xl bg-surface-container-low dark:bg-[#0D1323] border border-outline-variant/45 dark:border-[#18243A] shadow-2xl p-2 flex flex-col gap-0.5"
                      >
                        {cat.items.map((item, idx) => {
                          const hasChildren = Boolean(item.children && item.children.length > 0);
                          const itemActive = isLeafActive(item);
                          const subOpen = openSubItemId === item.id;

                          return (
                            <li
                              key={item.id}
                              role="none"
                              className="relative"
                              onMouseEnter={() => {
                                clearHoverTimer();
                                setOpenSubItemId(hasChildren ? item.id : null);
                              }}
                              onMouseMove={() => {
                                if (hasChildren && openSubItemId !== item.id) {
                                  clearHoverTimer();
                                  setOpenSubItemId(item.id);
                                }
                              }}
                            >
                              <button
                                id={`menuitem-btn-${item.id}`}
                                type="button"
                                role="menuitem"
                                aria-haspopup={hasChildren ? 'menu' : undefined}
                                aria-expanded={hasChildren ? subOpen : undefined}
                                onKeyDown={(e) =>
                                  handleLevel2KeyDown(e, cat, item, idx, cat.items!.length)
                                }
                                onClick={() => executeLeafAction(item)}
                                className={`w-full text-left px-3 py-2.5 rounded-xl text-[13px] font-medium transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                                  itemActive
                                    ? 'bg-[#F59E0B]/18 text-[#F59E0B] font-semibold border border-[#F59E0B]/40'
                                    : subOpen
                                    ? 'bg-surface-container-high text-on-surface'
                                    : 'text-on-surface hover:bg-surface-container-high/80'
                                }`}
                              >
                                <span className="flex items-center gap-2.5 min-w-0">
                                  <span
                                    className={`material-symbols-outlined text-[17px] shrink-0 ${
                                      itemActive ? 'text-[#F59E0B]' : 'text-on-surface-variant'
                                    }`}
                                    aria-hidden="true"
                                  >
                                    {item.icon}
                                  </span>
                                  <span className="truncate">{item.label}</span>
                                </span>
                                {hasChildren && (
                                  <span
                                    className={`material-symbols-outlined text-[16px] shrink-0 transition-transform ${
                                      cat.alignRight ? 'rotate-180' : ''
                                    } ${subOpen ? 'text-[#F59E0B]' : 'text-on-surface-variant'}`}
                                    aria-hidden="true"
                                  >
                                    chevron_right
                                  </span>
                                )}
                              </button>

                              {/* Level 3 Nested Submenu with zero-gap hover bridge */}
                              {hasChildren && subOpen && item.children && (
                                <div
                                  className={`absolute top-0 z-50 ${
                                    cat.alignRight ? 'right-full pr-1.5' : 'left-full pl-1.5'
                                  }`}
                                >
                                  <motion.ul
                                    id={`submenu-${item.id}`}
                                    role="menu"
                                    aria-label={item.label}
                                    initial={{ opacity: 0, x: cat.alignRight ? 4 : -4 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ duration: 0.12, ease: OPTIC_EASE }}
                                    className="w-[272px] rounded-2xl bg-surface-container-low dark:bg-[#0D1323] border border-outline-variant/45 dark:border-[#1E293B] shadow-2xl p-2 flex flex-col gap-0.5"
                                  >
                                    <li
                                      role="none"
                                      className="px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-on-surface-variant border-b border-outline-variant/25 mb-1"
                                    >
                                      {item.label}
                                    </li>
                                    {item.children.map((child, cIdx) => {
                                      const childActive = isLeafActive(child);
                                      return (
                                        <li key={child.id} role="none">
                                          <button
                                            type="button"
                                            role="menuitem"
                                            onKeyDown={(e) =>
                                              handleLevel3KeyDown(
                                                e,
                                                cat.id,
                                                item.id,
                                                cIdx,
                                                item.children!.length
                                              )
                                            }
                                            onClick={() => executeLeafAction(child)}
                                            className={`w-full text-left px-3 py-2 rounded-xl text-[12.5px] font-medium transition-colors flex items-center gap-2.5 cursor-pointer ${
                                              childActive
                                                ? 'bg-[#F59E0B] text-[#060913] font-semibold'
                                                : 'text-on-surface hover:bg-surface-container-high/80'
                                            }`}
                                          >
                                            <span
                                              className={`material-symbols-outlined text-[16px] shrink-0 ${
                                                childActive
                                                  ? 'text-[#060913]'
                                                  : 'text-on-surface-variant'
                                              }`}
                                              aria-hidden="true"
                                            >
                                              {child.icon}
                                            </span>
                                            <span className="truncate">{child.label}</span>
                                          </button>
                                        </li>
                                      );
                                    })}
                                  </motion.ul>
                                </div>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {onOpenQuickNav && (
            <button
              type="button"
              onClick={onOpenQuickNav}
              aria-label="Rýchla navigácia a vyhľadávanie sekcií (Ctrl+K)"
              title="Rýchly skok (Ctrl+K)"
              className="h-10 px-2.5 xl:px-3 rounded-lg bg-surface-container dark:bg-[#0D1323] hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface border border-outline-variant/45 inline-flex items-center gap-1.5 text-xs transition-colors cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                search
              </span>
              <span className="hidden xl:inline font-medium">Hľadať</span>
              <kbd className="hidden xl:inline text-[10px] font-mono px-1.5 py-0.5 rounded bg-surface-container-lowest border border-outline-variant/40">
                ⌘K
              </kbd>
            </button>
          )}

          {weather && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() =>
                handleNav('aktualne-na-oblohe', { skySection: 'pozorovacie-podmienky' })
              }
              title={
                weather.isFallback
                  ? 'Meteorologické údaje sú momentálne nedostupné'
                  : weather.isStale
                  ? `Zastarané meranie Open-Meteo · Aktualizované o ${weather.lastUpdated ?? '—'}`
                  : `Live Open-Meteo · Aktualizované o ${weather.lastUpdated ?? 'teraz'}`
              }
              className="hidden 2xl:inline-flex items-center gap-1.5 h-10 px-2.5 rounded-lg bg-surface-container/85 dark:bg-[#0D1323] hover:bg-surface-container-high border border-outline-variant/45 text-[11px] font-mono text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer whitespace-nowrap"
            >
              <span
                aria-hidden="true"
                className={`material-symbols-outlined text-[14px] ${
                  weather.isFallback
                    ? 'text-error'
                    : weather.isStale
                    ? 'text-tertiary'
                    : weather.isGood
                    ? 'text-primary'
                    : 'text-electric'
                }`}
              >
                {weather.isFallback ? 'cloud_off' : weather.isStale ? 'schedule' : 'cloud_done'}
              </span>
              <span>
                {weather.isFallback
                  ? 'Offline'
                  : weather.isStale
                  ? `Zastarané · ${weather.clouds}`
                  : weather.clouds}
              </span>
            </motion.button>
          )}

          {onToggleTheme && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={onToggleTheme}
              title={theme === 'dark' ? 'Prepnúť na svetlý režim' : 'Prepnúť na tmavý režim'}
              aria-label={theme === 'dark' ? 'Prepnúť na svetlý režim' : 'Prepnúť na tmavý režim'}
              className="w-10 h-10 rounded-lg bg-surface-container dark:bg-[#0D1323] hover:bg-surface-container-high text-on-surface flex items-center justify-center transition-colors cursor-pointer border border-outline-variant/45 shrink-0"
            >
              <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
                {theme === 'dark' ? 'light_mode' : 'dark_mode'}
              </span>
            </motion.button>
          )}

          <button
            type="button"
            aria-label={mobileOpen ? 'Zavrieť menu' : 'Otvoriť menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden w-10 h-10 rounded-lg bg-surface-container dark:bg-[#0D1323] hover:bg-surface-container-high text-on-surface flex items-center justify-center transition-colors cursor-pointer border border-outline-variant/45 shrink-0"
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              {mobileOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Responsive Mobile & Tablet Multi-Level Accordion Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: OPTIC_EASE }}
            className="lg:hidden bg-surface-container-low/98 dark:bg-[#060913]/98 backdrop-blur-xl border-t border-outline-variant/40 px-4 py-4 shadow-2xl max-h-[84dvh] overflow-y-auto flex flex-col gap-3"
          >
            {/* Mobile Quick Search Filter */}
            <div className="flex items-center gap-2 bg-surface-container-lowest dark:bg-[#0D1323] border border-outline-variant/45 rounded-xl px-3 min-h-[44px]">
              <span
                className="material-symbols-outlined text-[19px] text-on-surface-variant shrink-0"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="text"
                inputMode="search"
                value={mobileFilter}
                onChange={(e) => setMobileFilter(e.target.value)}
                placeholder="Hľadať sekciu (napr. planéty, slnko, encyklopédia)…"
                aria-label="Filtrovať sekcie v mobilnom menu"
                className="flex-1 min-w-0 bg-transparent text-sm text-on-surface placeholder:text-on-surface-variant/75 focus:outline-none py-2"
              />
              {mobileFilter && (
                <button
                  type="button"
                  onClick={() => setMobileFilter('')}
                  aria-label="Vymazať filter"
                  className="text-xs font-mono text-on-surface-variant px-2 py-1 cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>

            {mobileFilter.trim() ? (
              <div className="flex flex-col gap-1.5">
                <div className="text-[10px] font-mono uppercase tracking-wider text-on-surface-variant px-1">
                  Výsledky ({mobileSearchResults.length})
                </div>
                {mobileSearchResults.length === 0 ? (
                  <p className="text-sm text-on-surface-variant px-2 py-4">
                    Žiadna sekcia nezodpovedá hľadaniu „{mobileFilter}“.
                  </p>
                ) : (
                  mobileSearchResults.map((res) => (
                    <button
                      key={res.id}
                      type="button"
                      onClick={() => {
                        if (res.kind === 'action') {
                          if (res.action === 'toggle-theme') {
                            setMobileOpen(false);
                            onToggleTheme?.();
                          }
                        } else if (res.page) {
                          handleNav(res.page, res.options);
                        }
                      }}
                      className="w-full text-left px-3.5 py-2.5 min-h-[44px] rounded-xl bg-surface-container dark:bg-[#0D1323] hover:bg-surface-container-high text-on-surface flex items-center gap-3 cursor-pointer"
                    >
                      <span
                        className="material-symbols-outlined text-[19px] text-[#F59E0B] shrink-0"
                        aria-hidden="true"
                      >
                        {res.icon}
                      </span>
                      <div className="flex flex-col min-w-0">
                        <span className="text-sm font-medium truncate">{res.label}</span>
                        <span className="text-[11px] text-on-surface-variant truncate">
                          {res.breadcrumbLabel}
                        </span>
                      </div>
                    </button>
                  ))
                )}
              </div>
            ) : (
              <nav aria-label="Mobilná navigácia" className="flex flex-col gap-2">
                {HEADER_NAV_CATEGORIES.map((cat) => {
                  const hasItems = Boolean(cat.items && cat.items.length > 0);
                  const catActive = isCategoryActive(cat);
                  const catExpanded = expandedMobileCatId === cat.id;

                  if (!hasItems) {
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        aria-current={catActive ? 'page' : undefined}
                        onClick={() => cat.page && handleNav(cat.page, cat.options)}
                        className={`w-full text-left px-4 py-3 min-h-[46px] rounded-xl text-sm font-semibold flex items-center justify-between cursor-pointer ${
                          catActive
                            ? 'bg-[#F59E0B] text-[#060913]'
                            : 'bg-surface-container dark:bg-[#0D1323] text-on-surface'
                        }`}
                      >
                        <span>{cat.label}</span>
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          arrow_forward
                        </span>
                      </button>
                    );
                  }

                  return (
                    <div
                      key={cat.id}
                      className="rounded-xl bg-surface-container dark:bg-[#0D1323] border border-outline-variant/35 overflow-hidden"
                    >
                      <button
                        type="button"
                        aria-expanded={catExpanded}
                        onClick={() =>
                          setExpandedMobileCatId((prev) => (prev === cat.id ? null : cat.id))
                        }
                        className={`w-full text-left px-4 py-3 min-h-[46px] text-sm font-semibold flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                          catActive
                            ? 'text-[#F59E0B]'
                            : 'text-on-surface hover:bg-surface-container-high/50'
                        }`}
                      >
                        <span>{cat.label}</span>
                        <span
                          className={`material-symbols-outlined text-[20px] transition-transform duration-200 ${
                            catExpanded ? 'rotate-180 text-[#F59E0B]' : ''
                          }`}
                          aria-hidden="true"
                        >
                          expand_more
                        </span>
                      </button>

                      <AnimatePresence initial={false}>
                        {catExpanded && cat.items && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.18, ease: OPTIC_EASE }}
                            className="border-t border-outline-variant/25 px-2 py-2 flex flex-col gap-1 bg-surface-container-lowest/45"
                          >
                            {cat.items.map((item) => {
                              const hasChildren = Boolean(item.children && item.children.length > 0);
                              const itemActive = isLeafActive(item);
                              const subExpanded = expandedMobileSubId === item.id;

                              if (!hasChildren) {
                                return (
                                  <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => executeLeafAction(item)}
                                    className={`w-full text-left px-3 py-2.5 min-h-[44px] rounded-lg text-[13px] font-medium flex items-center gap-2.5 cursor-pointer ${
                                      itemActive
                                        ? 'bg-[#F59E0B] text-[#060913] font-semibold'
                                        : 'text-on-surface hover:bg-surface-container-high/60'
                                    }`}
                                  >
                                    <span
                                      className="material-symbols-outlined text-[17px] shrink-0"
                                      aria-hidden="true"
                                    >
                                      {item.icon}
                                    </span>
                                    <span>{item.label}</span>
                                  </button>
                                );
                              }

                              return (
                                <div key={item.id} className="flex flex-col gap-1">
                                  <button
                                    type="button"
                                    aria-expanded={subExpanded}
                                    onClick={() =>
                                      setExpandedMobileSubId((prev) =>
                                        prev === item.id ? null : item.id
                                      )
                                    }
                                    className={`w-full text-left px-3 py-2.5 min-h-[44px] rounded-lg text-[13px] font-medium flex items-center justify-between gap-2 cursor-pointer ${
                                      itemActive
                                        ? 'text-[#F59E0B] font-semibold bg-[#F59E0B]/10'
                                        : 'text-on-surface hover:bg-surface-container-high/60'
                                    }`}
                                  >
                                    <span className="flex items-center gap-2.5 min-w-0">
                                      <span
                                        className="material-symbols-outlined text-[17px] shrink-0"
                                        aria-hidden="true"
                                      >
                                        {item.icon}
                                      </span>
                                      <span className="truncate">{item.label}</span>
                                    </span>
                                    <span
                                      className={`material-symbols-outlined text-[18px] transition-transform ${
                                        subExpanded ? 'rotate-180 text-[#F59E0B]' : ''
                                      }`}
                                      aria-hidden="true"
                                    >
                                      expand_more
                                    </span>
                                  </button>

                                  {subExpanded && item.children && (
                                    <div className="pl-5 pr-1 pb-1 flex flex-col gap-1 border-l-2 border-[#F59E0B]/35 ml-4">
                                      {item.children.map((child) => {
                                        const childActive = isLeafActive(child);
                                        return (
                                          <button
                                            key={child.id}
                                            type="button"
                                            onClick={() => executeLeafAction(child)}
                                            className={`w-full text-left px-3 py-2 min-h-[42px] rounded-lg text-xs font-medium flex items-center gap-2 cursor-pointer ${
                                              childActive
                                                ? 'bg-[#F59E0B] text-[#060913] font-semibold'
                                                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/60'
                                            }`}
                                          >
                                            <span
                                              className="material-symbols-outlined text-[15px] shrink-0"
                                              aria-hidden="true"
                                            >
                                              {child.icon}
                                            </span>
                                            <span>{child.label}</span>
                                          </button>
                                        );
                                      })}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}

              </nav>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

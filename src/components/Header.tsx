import React, { useEffect, useRef, useState } from 'react';
import type { DeviceFamilyGroup, DeviceId } from '../types';
import { DEVICE_GROUPS, normalizeDeviceId } from '../devices';
import { LOCALE_LABELS, LOCALE_NAMES, SUPPORTED_LOCALES, type TranslationKey } from '../i18n/translations';
import { useI18n } from '../i18n/useI18n';

interface HeaderProps {
  selectedDeviceId: DeviceId;
  onSelectDevice: (id: DeviceId) => void;
  onResetCamera: () => void;
  onShare: () => void;
  shareStatus: string | null;
  onExportPng?: () => void;
}

const GROUP_LABEL_KEYS: Record<DeviceFamilyGroup, TranslationKey> = {
  'google-pixel': 'devices.group.google-pixel',
  'galaxy-modern': 'devices.group.galaxy-modern',
  'galaxy-classic-ultra': 'devices.group.galaxy-classic-ultra',
  'oneplus-mobvoi': 'devices.group.oneplus-mobvoi',
};

export const DeviceOptions: React.FC = () => {
  const { t } = useI18n();
  return (
    <>
      {DEVICE_GROUPS.map((group) => (
        <optgroup key={group.id} label={t(GROUP_LABEL_KEYS[group.id])}>
          {group.devices.map((device) => (
            <option key={device.id} value={device.id}>
              {device.name} — {(device.activeDisplayDiameterMm / 25.4).toFixed(2)}&quot; • {device.resolutionPx.width}×{device.resolutionPx.height}
            </option>
          ))}
        </optgroup>
      ))}
    </>
  );
};

export const Header: React.FC<HeaderProps> = ({ selectedDeviceId, onSelectDevice, onResetCamera, onShare, shareStatus, onExportPng }) => {
  const { locale, setLocale, t } = useI18n();
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langSwitcherRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!langMenuOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (langSwitcherRef.current && !langSwitcherRef.current.contains(event.target as Node)) {
        setLangMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLangMenuOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [langMenuOpen]);

  return (
    <header className="app-header">
      <div className="brand-section">
        <a className="studio-mark notranslate" translate="no" href="https://wristandpocket.dev/" title={t('header.studioTitle')}>
          <span>W</span>&amp;<span>P</span>
        </a>
        <span className="brand-divider" aria-hidden="true">/</span>
        <h1 className="brand-title notranslate" translate="no">WearView</h1>
        <div className="privacy-pill" title={t('header.privacyTitle')}>
          <span className="privacy-dot"></span>
          <span>{t('header.privacyBadge')}</span>
        </div>
      </div>

      <div className="device-dropdown-wrapper device-select">
        <label htmlFor="device-selector" className="device-dropdown-label">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="7" />
            <polyline points="12 9 12 12 13.5 13.5" />
            <path d="M16.51 17.35l-.35 3.83a2 2 0 0 1-2 1.82H9.83a2 2 0 0 1-2-1.82l-.35-3.83m.01-10.7l.35-3.83A2 2 0 0 1 9.83 1h4.35a2 2 0 0 1 2 1.82l.35 3.83" />
          </svg>
          <span className="sr-only">{t('header.deviceSr')}</span>
        </label>
        <select
          id="device-selector"
          className="device-dropdown-select"
          translate="no"
          value={normalizeDeviceId(selectedDeviceId)}
          onChange={(e) => onSelectDevice(normalizeDeviceId(e.target.value))}
          aria-label={t('header.deviceAria')}
        >
          <DeviceOptions />
        </select>
        <span className="device-dropdown-arrow" aria-hidden="true">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </span>
      </div>

      {onExportPng && (
        <button
          type="button"
          className="btn-secondary reset-btn"
          onClick={onExportPng}
          title={t('header.exportPngTitle')}
          aria-label={t('header.exportPngAria')}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          <span className="reset-label">{t('header.exportPng')}</span>
        </button>
      )}

      <button
        type="button"
        className="btn-secondary reset-btn"
        onClick={onShare}
        title={t('header.shareTitle')}
        aria-label={t('header.shareAria')}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
          <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
        </svg>
        <span className="reset-label" aria-live="polite">{shareStatus ?? t('header.copyLink')}</span>
      </button>

      <a
        className="btn-secondary reset-btn"
        href="https://wristandpocket.dev/tools/wearview/"
        title={t('header.docsTitle')}
        style={{ textDecoration: 'none' }}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
        <span className="reset-label">{t('header.docs')}</span>
      </a>

      <button
        type="button"
        className="btn-secondary reset-btn"
        onClick={onResetCamera}
        title={t('header.resetTitle')}
        aria-label={t('header.resetAria')}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
          <path d="M3 3v5h5" />
        </svg>
        <span className="reset-label">{t('header.resetView')}</span>
      </button>

      <div className="lang-switcher" ref={langSwitcherRef}>
        <button
          type="button"
          className="lang-trigger"
          onClick={() => setLangMenuOpen((open) => !open)}
          aria-expanded={langMenuOpen}
          aria-haspopup="menu"
          aria-label={t('header.languageLabel')}
          title={LOCALE_NAMES[locale]}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <line x1="2" y1="12" x2="22" y2="12" />
            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
          </svg>
          <span>{LOCALE_LABELS[locale]}</span>
          <svg className="lang-chevron" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>

        {langMenuOpen && (
          <div className="lang-menu" role="menu" aria-label={t('header.languageLabel')}>
            {SUPPORTED_LOCALES.map((loc) => (
              <button
                key={loc}
                type="button"
                role="menuitemradio"
                aria-checked={locale === loc}
                className={`lang-option ${locale === loc ? 'active' : ''}`}
                onClick={() => {
                  setLocale(loc);
                  setLangMenuOpen(false);
                }}
                lang={loc}
              >
                {LOCALE_LABELS[loc]} · {LOCALE_NAMES[loc]}
              </button>
            ))}
          </div>
        )}
      </div>
    </header>
  );
};

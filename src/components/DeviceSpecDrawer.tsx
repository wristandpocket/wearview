import React from 'react';
import type { DeviceArchetype, DeviceSpec, GlassType } from '../types';
import { calculateScreenToBodyRatio, normalizeDeviceId } from '../devices';
import type { TranslationKey } from '../i18n/translations';
import { useI18n } from '../i18n/useI18n';

interface DeviceSpecDrawerProps {
  spec: DeviceSpec;
}

const ARCHETYPE_KEYS: Record<DeviceArchetype, TranslationKey> = {
  'domed-pebble': 'specs.archetype.domed-pebble',
  'flat-minimalist': 'specs.archetype.flat-minimalist',
  'classic-rotating-bezel': 'specs.archetype.classic-rotating-bezel',
  'squircle-cushion-ultra': 'specs.archetype.squircle-cushion-ultra',
  'asymmetric-chrono': 'specs.archetype.asymmetric-chrono',
  'rugged-tactical': 'specs.archetype.rugged-tactical',
};

const MATERIAL_KEYS: Record<string, TranslationKey> = {
  'pixel-watch-41': 'specs.material.pixel-watch-41',
  'pixel-watch-3-41': 'specs.material.pixel-watch-3-41',
  'pixel-watch-3-45': 'specs.material.pixel-watch-3-45',
  'pixel-watch-4-41': 'specs.material.pixel-watch-4-41',
  'pixel-watch-4-45': 'specs.material.pixel-watch-4-45',
  'galaxy-watch-7-40': 'specs.material.galaxy-watch-7-40',
  'galaxy-watch-7-44': 'specs.material.galaxy-watch-7-44',
  'galaxy-watch-6-40': 'specs.material.galaxy-watch-6-40',
  'galaxy-watch-6-44': 'specs.material.galaxy-watch-6-44',
  'galaxy-watch-5-40': 'specs.material.galaxy-watch-5-40',
  'galaxy-watch-5-44': 'specs.material.galaxy-watch-5-44',
  'galaxy-watch-8-classic-46': 'specs.material.galaxy-watch-8-classic-46',
  'galaxy-watch-6-classic-43': 'specs.material.galaxy-watch-6-classic-43',
  'galaxy-watch-6-classic-47': 'specs.material.galaxy-watch-6-classic-47',
  'galaxy-watch-5-pro-45': 'specs.material.galaxy-watch-5-pro-45',
  'galaxy-watch-4-classic-46': 'specs.material.galaxy-watch-4-classic-46',
  'galaxy-watch-ultra-47': 'specs.material.galaxy-watch-ultra-47',
  'oneplus-watch-3-46': 'specs.material.oneplus-watch-3-46',
  'oneplus-watch-2-46': 'specs.material.oneplus-watch-2-46',
  'xiaomi-watch-2-pro-46': 'specs.material.xiaomi-watch-2-pro-46',
  'ticwatch-pro-5-48': 'specs.material.ticwatch-pro-5-48',
};

const NOTES_KEYS: Record<string, TranslationKey> = {
  'pixel-watch-41': 'specs.notes.pixel-watch-41',
  'pixel-watch-3-41': 'specs.notes.pixel-watch-3-41',
  'pixel-watch-3-45': 'specs.notes.pixel-watch-3-45',
  'pixel-watch-4-41': 'specs.notes.pixel-watch-4-41',
  'pixel-watch-4-45': 'specs.notes.pixel-watch-4-45',
  'galaxy-watch-7-40': 'specs.notes.galaxy-watch-7-40',
  'galaxy-watch-7-44': 'specs.notes.galaxy-watch-7-44',
  'galaxy-watch-6-40': 'specs.notes.galaxy-watch-6-40',
  'galaxy-watch-6-44': 'specs.notes.galaxy-watch-6-44',
  'galaxy-watch-5-40': 'specs.notes.galaxy-watch-5-40',
  'galaxy-watch-5-44': 'specs.notes.galaxy-watch-5-44',
  'galaxy-watch-8-classic-46': 'specs.notes.galaxy-watch-8-classic-46',
  'galaxy-watch-6-classic-43': 'specs.notes.galaxy-watch-6-classic-43',
  'galaxy-watch-6-classic-47': 'specs.notes.galaxy-watch-6-classic-47',
  'galaxy-watch-5-pro-45': 'specs.notes.galaxy-watch-5-pro-45',
  'galaxy-watch-4-classic-46': 'specs.notes.galaxy-watch-4-classic-46',
  'galaxy-watch-ultra-47': 'specs.notes.galaxy-watch-ultra-47',
  'oneplus-watch-3-46': 'specs.notes.oneplus-watch-3-46',
  'oneplus-watch-2-46': 'specs.notes.oneplus-watch-2-46',
  'xiaomi-watch-2-pro-46': 'specs.notes.xiaomi-watch-2-pro-46',
  'ticwatch-pro-5-48': 'specs.notes.ticwatch-pro-5-48',
};

export const DeviceSpecDrawer: React.FC<DeviceSpecDrawerProps> = ({ spec }) => {
  const { t } = useI18n();
  const canonicalId = normalizeDeviceId(spec.id);
  const screenToBodyRatio = calculateScreenToBodyRatio(spec);
  const displayInches = (spec.activeDisplayDiameterMm / 25.4).toFixed(2);

  const glassLabels: Record<GlassType, string> = {
    'flat-sapphire-rim': t('specs.glass.flat-sapphire-rim'),
    'domed-pebble-glass': t('specs.glass.domed-pebble-glass'),
    'classic-sunken-sapphire': t('specs.glass.classic-sunken-sapphire'),
    'cushion-sunken-sapphire': t('specs.glass.cushion-sunken-sapphire'),
    '2.5d-sapphire': t('specs.glass.2.5d-sapphire'),
  };

  const rows: Array<{ label: string; value: string; estimated?: boolean; mono?: boolean }> = [
    {
      label: t('specs.activeDisplay'),
      value: `${spec.activeDisplayDiameterMm} mm (${displayInches}")`,
      mono: true,
    },
    {
      label: t('specs.resolution'),
      value: `${spec.resolutionPx.width}×${spec.resolutionPx.height} px (${spec.ppi} PPI)`,
      mono: true,
    },
    {
      label: t('specs.caseDimensions'),
      value: `${spec.caseDiameterMm} × ${spec.caseHeightMm} × ${spec.caseThicknessMm} mm`,
      mono: true,
    },
    {
      label: t('specs.bezelBorder'),
      value: `${spec.bezelRadialWidthMm} mm`,
      mono: true,
    },
    {
      label: t('specs.screenToBody'),
      value: `${screenToBodyRatio.toFixed(1)}%`,
      mono: true,
    },
    {
      label: t('specs.lugWidth'),
      value: `${spec.lugWidthMm} mm${spec.lugToLugMm ? ` ${t('specs.lugToLug', { mm: spec.lugToLugMm })}` : ''}`,
      mono: true,
    },
    {
      label: t('specs.architecture'),
      value: ARCHETYPE_KEYS[spec.archetype] ? t(ARCHETYPE_KEYS[spec.archetype]) : spec.archetype,
    },
    {
      label: t('specs.glass'),
      value: glassLabels[spec.glassType] ?? spec.glassType,
    },
    {
      label: t('specs.caseMaterial'),
      value: MATERIAL_KEYS[canonicalId] ? t(MATERIAL_KEYS[canonicalId]) : spec.caseMaterialName,
    },
  ];

  const localizedNotes = NOTES_KEYS[canonicalId] ? t(NOTES_KEYS[canonicalId]) : spec.notes;

  return (
    <div className="spec-drawer">
      <div className="section-label">
        <span>{t('specs.title')}</span>
        <span className="section-tag">{t('specs.tag')}</span>
      </div>
      <dl className="spec-table">
        {rows.map((row) => (
          <div className="spec-row" key={row.label}>
            <dt>{row.label}</dt>
            <dd className={`spec-value ${row.mono ? 'mono' : ''} ${row.estimated ? 'estimated' : ''}`}>{row.value}</dd>
          </div>
        ))}
      </dl>
      <p className="hint-text">{localizedNotes}</p>
    </div>
  );
};

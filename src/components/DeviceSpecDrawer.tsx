import React from 'react';
import type { DeviceSpec, GlassType } from '../types';
import { calculateScreenToBodyRatio } from '../devices';
import { useI18n } from '../i18n/useI18n';

interface DeviceSpecDrawerProps {
  spec: DeviceSpec;
}

export const DeviceSpecDrawer: React.FC<DeviceSpecDrawerProps> = ({ spec }) => {
  const { t } = useI18n();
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
      value: spec.archetype,
    },
    {
      label: t('specs.glass'),
      value: glassLabels[spec.glassType] ?? spec.glassType,
    },
    {
      label: t('specs.caseMaterial'),
      value: spec.caseMaterialName,
    },
  ];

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
      <p className="hint-text">{spec.notes}</p>
    </div>
  );
};

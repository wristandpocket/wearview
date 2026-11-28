import React from 'react';
import type { DeviceSpec } from '../types';
import { useI18n } from '../i18n/useI18n';

export const SpecPill: React.FC<{ spec: DeviceSpec; children?: React.ReactNode }> = ({ spec, children }) => (
  <div className={`spec-pill ${children ? 'interactive' : ''}`}>
    {children ?? <strong>{spec.name}</strong>}
    <span className="spec-pill-detail">
      {spec.activeDisplayDiameterMm} mm ({(spec.activeDisplayDiameterMm / 25.4).toFixed(2)}&quot;) ·{' '}
      <span className="spec-highlight">{spec.resolutionPx.width}×{spec.resolutionPx.height}</span>{' '}
      ({spec.ppi} PPI) · {spec.caseDiameterMm}×{spec.caseHeightMm} mm
    </span>
  </div>
);

interface ViewportOverlayProps {
  deviceSpec: DeviceSpec;
  hasImage: boolean;
  webglError: string | null;
  realSize: boolean;
  notice: string | null;
  onRecalibrate: () => void;
  onDismissNotice: () => void;
}

export const ViewportOverlay: React.FC<ViewportOverlayProps> = ({
  deviceSpec,
  hasImage,
  webglError,
  realSize,
  notice,
  onRecalibrate,
  onDismissNotice,
}) => {
  const { t } = useI18n();

  if (webglError) {
    return (
      <div className="viewport-error" role="alert">
        <h2>{t('overlay.webglErrorTitle')}</h2>
        <p>{webglError}</p>
        <p className="viewport-error-hint">{t('overlay.webglErrorHint')}</p>
      </div>
    );
  }

  return (
    <>
      {realSize && (
        <div className="real-size-badge" role="status">
          <span className="real-size-dot" aria-hidden="true" />
          <span>
            {t('overlay.realSizeBadge', {
              caseDiameter: deviceSpec.caseDiameterMm,
              lugWidth: deviceSpec.lugWidthMm,
            })}
          </span>
          <button type="button" className="badge-link" onClick={onRecalibrate}>{t('overlay.recalibrate')}</button>
        </div>
      )}

      {notice && !realSize && (
        <div className="real-size-badge warning" role="status">
          <span>{notice}</span>
          <button type="button" className="badge-link" onClick={onDismissNotice} aria-label={t('overlay.dismissAria')}>✕</button>
        </div>
      )}

      {!hasImage && <div className="empty-hint">{t('overlay.emptyHint')}</div>}

      <div className="viewport-nav-hint" aria-hidden="true">
        <span className="hint-pointer">{realSize ? t('overlay.navPointerReal') : t('overlay.navPointer')}</span>
        <span className="hint-touch">{realSize ? t('overlay.navTouchReal') : t('overlay.navTouch')}</span>
      </div>
    </>
  );
};

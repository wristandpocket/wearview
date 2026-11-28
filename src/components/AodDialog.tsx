import React from 'react';
import type { AodAnalysisResult } from '../utils/aodAnalysis';
import { useI18n } from '../i18n/useI18n';

interface AodDialogProps {
  analysis: AodAnalysisResult | null;
  onClose: () => void;
}

export const AodDialog: React.FC<AodDialogProps> = ({ analysis, onClose }) => {
  const { t } = useI18n();
  if (!analysis) return null;

  const { oprPercent, litPixels, circlePixels, averageLuminance, isCompliant, burnInRisk, hotspotCount, heatmapDataUrl } = analysis;

  let badgeColor = '#22c55e'; // green
  let statusText = t('aod.statusCompliant');
  if (burnInRisk === 'moderate') {
    badgeColor = '#eab308'; // yellow
    statusText = t('aod.statusModerate');
  } else if (burnInRisk === 'high') {
    badgeColor = '#ef4444'; // red
    statusText = t('aod.statusHigh');
  }

  return (
    <div
      className="dialog-backdrop"
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.75)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 100,
        backdropFilter: 'blur(4px)',
        padding: '20px',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="dialog-card"
        style={{
          background: 'var(--wp-bg-surface-elevated)',
          border: '1px solid var(--wp-border-medium)',
          borderRadius: '14px',
          padding: '22px 24px',
          maxWidth: '480px',
          width: '100%',
          color: 'var(--wp-text-primary)',
          boxShadow: '0 20px 45px rgba(0,0,0,0.6)',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}
        role="dialog"
        aria-labelledby="aod-dialog-title"
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 id="aod-dialog-title" style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>
            {t('aod.title')}
          </h2>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#94a3b8',
              fontSize: '18px',
              cursor: 'pointer',
              padding: '4px',
            }}
            aria-label={t('aod.closeAria')}
          >
            ✕
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              padding: '6px 14px',
              borderRadius: '20px',
              background: badgeColor,
              color: '#000000',
              fontWeight: 700,
              fontSize: '15px',
              letterSpacing: '0.02em',
            }}
          >
            {t('aod.oprPrefix', { opr: oprPercent })}
          </div>
          <div style={{ fontSize: '13px', fontWeight: 500, color: badgeColor }}>
            {statusText}
          </div>
        </div>

        <p style={{ margin: 0, fontSize: '13px', color: '#94a3b8', lineHeight: 1.5 }}>
          {t('aod.descriptionBefore')}<b>{t('aod.descriptionBold')}</b>{t('aod.descriptionAfter')}
        </p>

        {heatmapDataUrl && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              background: 'var(--wp-bg-sunken)',
              border: '1px solid #334155',
              borderRadius: '10px',
              padding: '12px 16px',
            }}
          >
            <img
              src={heatmapDataUrl}
              alt={t('aod.heatmapAlt')}
              style={{
                width: '96px',
                height: '96px',
                borderRadius: '50%',
                border: '1px solid #475569',
                flexShrink: 0,
              }}
            />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px', color: '#cbd5e1' }}>
              <div style={{ fontWeight: 600, color: '#f8fafc', marginBottom: '2px' }}>{t('aod.heatmapTitle')}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#0a0f1c', border: '1px solid #475569', display: 'inline-block' }} />
                <span>{t('aod.heatmapUnlit')}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#12c2dc', display: 'inline-block' }} />
                <span>{t('aod.heatmapLit')}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#ef4444', display: 'inline-block' }} />
                <span>{t('aod.heatmapHotspot')}</span>
              </div>
            </div>
          </div>
        )}

        <div
          style={{
            background: 'var(--wp-bg-sunken)',
            border: '1px solid #334155',
            borderRadius: '10px',
            padding: '12px 16px',
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '10px',
            fontSize: '13px',
          }}
        >
          <div>
            <div style={{ color: '#94a3b8', fontSize: '11px' }}>{t('aod.litPixels')}</div>
            <div style={{ fontWeight: 600, marginTop: '2px' }}>
              {litPixels.toLocaleString()} / {circlePixels.toLocaleString()}
            </div>
          </div>
          <div>
            <div style={{ color: '#94a3b8', fontSize: '11px' }}>{t('aod.avgLuminance')}</div>
            <div style={{ fontWeight: 600, marginTop: '2px' }}>
              {(averageLuminance * 100).toFixed(1)}%
            </div>
          </div>
          <div>
            <div style={{ color: '#94a3b8', fontSize: '11px' }}>{t('aod.hotspots')}</div>
            <div style={{ fontWeight: 600, marginTop: '2px', color: hotspotCount > 0 ? '#f59e0b' : 'inherit' }}>
              {t('aod.pxUnit', { count: hotspotCount.toLocaleString() })}
            </div>
          </div>
          <div>
            <div style={{ color: '#94a3b8', fontSize: '11px' }}>{t('aod.complianceLabel')}</div>
            <div style={{ fontWeight: 600, marginTop: '2px', color: isCompliant ? '#22c55e' : '#ef4444' }}>
              {isCompliant ? t('aod.compliancePass') : t('aod.complianceFail')}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '4px' }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: '8px 20px',
              borderRadius: '8px',
              border: 'none',
              background: 'var(--wp-accent, #3b82f6)',
              color: '#ffffff',
              fontWeight: 600,
              fontSize: '13px',
              cursor: 'pointer',
            }}
          >
            {t('aod.done')}
          </button>
        </div>
      </div>
    </div>
  );
};

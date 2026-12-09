import React from 'react';

const TONE_MAP = {
  lavender: { bg: 'var(--pastel-lavender)', color: 'var(--muted-lavender)' },
  mint: { bg: 'var(--pastel-mint)', color: 'var(--muted-green)' },
  blue: { bg: 'var(--pastel-blue)', color: 'var(--muted-blue)' },
  peach: { bg: 'var(--pastel-peach)', color: 'var(--muted-coral)' },
  yellow: { bg: 'var(--pastel-yellow)', color: 'var(--muted-amber)' },
};

export function DashboardCard({ label, value, subtitle, icon: Icon, tone = 'lavender' }) {
  const palette = TONE_MAP[tone] || TONE_MAP.lavender;

  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <span className="stat-card-label">{label}</span>
        {Icon && (
          <div
            className="stat-card-icon"
            style={{ backgroundColor: palette.bg, color: palette.color }}
          >
            <Icon size={17} strokeWidth={1.9} />
          </div>
        )}
      </div>
      <div className="stat-card-value">{value}</div>
      {subtitle && <div className="stat-card-sub">{subtitle}</div>}
    </div>
  );
}

export default DashboardCard;

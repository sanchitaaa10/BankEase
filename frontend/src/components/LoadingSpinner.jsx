import React from 'react';

export function LoadingSpinner({ fullScreen = false, message = 'Loading...' }) {
  if (fullScreen) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '12px',
          backgroundColor: 'var(--bg-secondary)',
          color: 'var(--text-secondary)',
        }}
      >
        <div
          style={{
            width: 32,
            height: 32,
            border: '3px solid var(--border-color)',
            borderTopColor: 'var(--muted-lavender)',
            borderRadius: '50%',
            animation: 'spin 0.8s linear infinite',
          }}
        />
        <span style={{ fontSize: 14 }}>{message}</span>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px 0', display: 'flex', justifyContent: 'center' }}>
      <div
        style={{
          width: 24,
          height: 24,
          border: '2.5px solid var(--border-color)',
          borderTopColor: 'var(--muted-lavender)',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
        }}
      />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

export function SkeletonCards({ count = 4 }) {
  return (
    <div className="cards-grid">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="stat-card">
          <div className="skeleton" style={{ height: 14, width: '50%', marginBottom: 14 }} />
          <div className="skeleton" style={{ height: 26, width: '75%', marginBottom: 8 }} />
          <div className="skeleton" style={{ height: 12, width: '40%' }} />
        </div>
      ))}
    </div>
  );
}

export default LoadingSpinner;

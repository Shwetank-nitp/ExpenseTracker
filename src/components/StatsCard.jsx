import React from 'react';

export function StatsCard({ title, value, icon: Icon, colorClass, gradient }) {
  return (
    <div className="glass-card stat-card">
      <div 
        className="stat-icon" 
        style={{ 
          background: gradient || 'rgba(255,255,255,0.05)',
          color: colorClass || 'var(--text-primary)'
        }}
      >
        <Icon size={24} />
      </div>
      <div className="stat-info">
        <span className="stat-label">{title}</span>
        <span className="stat-value">{value}</span>
      </div>
    </div>
  );
}

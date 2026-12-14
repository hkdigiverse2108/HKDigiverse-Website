import { Link } from 'react-router-dom';
import { ChevronRight, TrendingUp, Inbox } from 'lucide-react';

export function Card({ title, action, children, className = '', style }) {
  return (
    <div className={`adm-card ${className}`.trim()} style={style}>
      {(title || action) && (
        <div className="adm-card-head">
          {title && <h3>{title}</h3>}
          {action}
        </div>
      )}
      {children}
    </div>
  );
}

export function StatCard({ label, value, icon: Icon, trend, trendTone = 'up' }) {
  return (
    <div className="adm-stat-card">
      <div className="adm-stat-top">
        <span className="adm-stat-label">{label}</span>
        {Icon && (
          <div className="adm-stat-icon">
            <Icon size={18} />
          </div>
        )}
      </div>
      <div className="adm-stat-val-row">
        <span className="adm-stat-val">{value}</span>
        {trend && (
          <span className={`adm-stat-trend ${trendTone}`}>
            {trendTone === 'up' && <TrendingUp size={12} />}
            {trend}
          </span>
        )}
      </div>
    </div>
  );
}

export function Badge({ tone = 'neutral', children }) {
  return <span className={`adm-badge ${tone}`}>{children}</span>;
}

export function Tabs({ items = [], value, onChange }) {
  return (
    <div className="adm-tabs" role="tablist">
      {items.map((item) => {
        const Icon = item.icon;
        const active = value === item.value;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={active}
            className={`adm-tab-btn ${active ? 'active' : ''}`}
            onClick={() => onChange(item.value)}
          >
            {Icon && <Icon size={14} />}
            <span>{item.label}</span>
            {item.count !== undefined && <span style={{ opacity: 0.75, fontSize: 11.5 }}>({item.count})</span>}
          </button>
        );
      })}
    </div>
  );
}

export function PageHeader({ title, description, action }) {
  return (
    <div className="adm-page-header">
      <div>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}

export function Breadcrumb({ items = [] }) {
  return (
    <nav className="adm-breadcrumb" aria-label="Breadcrumb">
      {items.map((item, idx) => (
        <span key={idx} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          {idx > 0 && <ChevronRight size={12} />}
          {item.to ? (
            <Link to={item.to} style={{ color: 'inherit', textDecoration: 'none' }}>{item.label}</Link>
          ) : (
            <span style={{ fontWeight: 600, color: 'var(--adm-text)' }}>{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function Skeleton({ height = 18, width = '100%', style }) {
  return <div className="adm-skeleton" style={{ height, width, ...style }} />;
}

export function EmptyState({ icon: Icon = Inbox, title = 'Nothing here yet', description, action }) {
  return (
    <div className="adm-empty">
      <div className="adm-empty-icon">
        <Icon size={26} />
      </div>
      <h4 style={{ margin: '0 0 6px', fontSize: 16, color: 'var(--adm-text)' }}>{title}</h4>
      {description && <p style={{ margin: '0 auto 16px', maxWidth: 360, fontSize: 13.5 }}>{description}</p>}
      {action}
    </div>
  );
}

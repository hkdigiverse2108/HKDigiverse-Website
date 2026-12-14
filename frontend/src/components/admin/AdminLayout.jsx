import { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Users,
  Settings,
  Image,
  Briefcase,
  MessageSquareQuote,
  FileText,
  Layers,
  FolderOpen,
  LogOut,
  ExternalLink,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Bell,
  Sun,
  Moon,
  ChevronDown,
  UserCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';
import { api, resolveMediaUrl } from '../../services/apiClient';
import { Breadcrumb, Dropdown, IconButton, Modal } from '../../admin/ui';
import '../../styles/admin.css';

const NAV_GROUPS = [
  {
    label: 'Main',
    items: [
      { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
      { to: '/admin/leads', label: 'Leads & Follow-ups', icon: Users, badgeKey: 'leads' },
    ],
  },
  {
    label: 'Content',
    items: [
      { to: '/admin/logos', label: 'Brand Logos', icon: Image },
      { to: '/admin/services', label: 'Services', icon: Briefcase },
      { to: '/admin/testimonials', label: 'Testimonials & Reels', icon: MessageSquareQuote },
      { to: '/admin/blogs', label: 'SEO Blogs', icon: FileText },
      { to: '/admin/content', label: 'FAQ, About & Cases', icon: Layers },
    ],
  },
  {
    label: 'Manage',
    items: [
      { to: '/admin/media', label: 'Media Library', icon: FolderOpen },
      { to: '/admin/settings', label: 'Site Settings', icon: Settings },
      { to: '/admin/profile', label: 'My Profile', icon: UserCircle },
    ],
  },
];

const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const { siteData, backendOnline } = useSite();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');
  const [leadCount, setLeadCount] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    api.get('/leads').then((res) => {
      if (Array.isArray(res?.items)) {
        const openLeads = res.items.filter((l) => l.status === 'New Lead' || l.status === 'Hot Lead').length;
        setLeadCount(openLeads || res.items.length);
      }
    }).catch(() => {});
  }, [location.pathname]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((o) => !o);
        setCmdQuery('');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const activeItem = ALL_NAV_ITEMS.find((n) =>
    n.end ? location.pathname === n.to : location.pathname.startsWith(n.to)
  );

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const filteredCmds = ALL_NAV_ITEMS.filter((item) =>
    item.label.toLowerCase().includes(cmdQuery.toLowerCase())
  );

  return (
    <div className={`admin-scope ${darkMode ? 'adm-dark' : ''}`}>
      <div className="adm-shell">
        <aside className={`adm-sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
          <div className="adm-brand">
            <img src={resolveMediaUrl(siteData.config.logoHeader)} alt="HK DigiVerse Logo" />
            {!collapsed && (
              <div className="adm-brand-text">
                <b>HK DigiVerse</b>
                <small>ADMIN &amp; CRM</small>
              </div>
            )}
            <button
              type="button"
              className="adm-collapse-btn"
              onClick={() => setCollapsed((c) => !c)}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
            </button>
            <button
              type="button"
              className="adm-mobile-menu-btn adm-collapse-btn"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation"
            >
              <X size={16} />
            </button>
          </div>

          <div className="adm-nav-scroll">
            {NAV_GROUPS.map((group) => (
              <div key={group.label}>
                <div className="adm-nav-group-label">{collapsed ? '•••' : group.label}</div>
                <nav className="adm-nav-group" aria-label={group.label}>
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const badge = item.badgeKey === 'leads' && leadCount ? leadCount : null;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.end}
                        title={collapsed ? item.label : undefined}
                        className={({ isActive }) => `adm-nav-link ${isActive ? 'active' : ''}`}
                        onClick={() => setMobileOpen(false)}
                      >
                        <Icon size={17} style={{ flexShrink: 0 }} />
                        {!collapsed && <span style={{ flex: 1 }}>{item.label}</span>}
                        {!collapsed && badge !== null && <span className="adm-nav-badge">{badge}</span>}
                      </NavLink>
                    );
                  })}
                </nav>
              </div>
            ))}
          </div>

          <div className="adm-sidebar-foot">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="adm-nav-link"
              title={collapsed ? 'View Live Website' : undefined}
            >
              <ExternalLink size={16} style={{ flexShrink: 0 }} />
              {!collapsed && <span>View Live Website</span>}
            </a>
            <button
              type="button"
              className="adm-nav-link"
              onClick={handleLogout}
              title={collapsed ? 'Sign Out' : undefined}
            >
              <LogOut size={16} style={{ flexShrink: 0 }} />
              {!collapsed && <span>Sign Out</span>}
            </button>
          </div>
        </aside>

        <div className="adm-main">
          <header className="adm-topbar">
            <div className="adm-topbar-left">
              <IconButton
                className="adm-mobile-menu-btn"
                onClick={() => setMobileOpen(true)}
                aria-label="Open menu"
              >
                <Menu size={17} />
              </IconButton>

              <div className="adm-topbar-title">
                <h1>{activeItem?.label || 'Admin Panel'}</h1>
                <Breadcrumb
                  items={[
                    { label: 'Admin', to: '/admin' },
                    ...(activeItem && activeItem.to !== '/admin' ? [{ label: activeItem.label }] : [{ label: 'Overview' }]),
                  ]}
                />
              </div>
            </div>

            <div className="adm-topbar-right">
              <button
                type="button"
                className="adm-cmd-trigger"
                onClick={() => {
                  setCmdOpen(true);
                  setCmdQuery('');
                }}
              >
                <Search size={14} />
                <span>Quick jump…</span>
                <span className="adm-kbd">Ctrl K</span>
              </button>

              {/* <span className={`adm-status-pill ${backendOnline ? 'online' : 'offline'}`}>
                <span>{backendOnline ? '●' : '○'}</span>
                {backendOnline ? 'API Connected' : 'Preview Mode'}
              </span> */}

              <IconButton
                onClick={() => setDarkMode((d) => !d)}
                aria-label="Toggle dark mode"
                title={darkMode ? 'Light theme' : 'Dark theme'}
              >
                {darkMode ? <Sun size={16} /> : <Moon size={16} />}
              </IconButton>

              <Dropdown
                trigger={
                  <IconButton aria-label="Notifications" title="Notifications">
                    <Bell size={16} />
                  </IconButton>
                }
              >
                <div style={{ padding: '6px 10px', fontSize: 12, fontWeight: 700, color: 'var(--adm-text-mut)' }}>
                  Notifications
                </div>
                <button type="button" className="adm-dropdown-item" onClick={() => navigate('/admin/leads')}>
                  Check today’s follow-ups &amp; Google Meets →
                </button>
                <button type="button" className="adm-dropdown-item" onClick={() => navigate('/admin/settings')}>
                  Review SEO &amp; site settings →
                </button>
              </Dropdown>

              <Dropdown
                trigger={
                  <button
                    type="button"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '4px 8px 4px 4px',
                      borderRadius: 99,
                      border: '1px solid var(--adm-border)',
                      background: 'var(--adm-surface)',
                      color: 'var(--adm-text)',
                      cursor: 'pointer',
                    }}
                  >
                    <span
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        background: 'var(--adm-navy)',
                        color: 'var(--adm-lime)',
                        display: 'grid',
                        placeItems: 'center',
                        fontWeight: 700,
                        fontSize: 12,
                      }}
                    >
                      {(user?.name || 'A')[0].toUpperCase()}
                    </span>
                    <span style={{ fontSize: 13, fontWeight: 600 }}>{user?.name || 'Admin'}</span>
                    <ChevronDown size={14} color="#63738b" />
                  </button>
                }
              >
                <div style={{ padding: '8px 10px', borderBottom: '1px solid var(--adm-border)', marginBottom: 4 }}>
                  <div style={{ fontSize: 13, fontWeight: 700 }}>{user?.name || 'Admin'}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--adm-text-mut)' }}>{user?.email || ''}</div>
                </div>
                <button type="button" className="adm-dropdown-item" onClick={() => navigate('/admin/profile')}>
                  <UserCircle size={14} /> My Profile &amp; Password
                </button>
                <button type="button" className="adm-dropdown-item" onClick={() => navigate('/admin/settings')}>
                  <Settings size={14} /> Site Settings
                </button>
                <button type="button" className="adm-dropdown-item" style={{ color: '#dc2626' }} onClick={handleLogout}>
                  <LogOut size={14} /> Sign Out
                </button>
              </Dropdown>
            </div>
          </header>

          <motion.main
            key={location.pathname}
            className="adm-content"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
          >
            <Outlet />
          </motion.main>
        </div>
      </div>

      <Modal open={cmdOpen} title="Quick Navigation" onClose={() => setCmdOpen(false)} width={460}>
        <input
          autoFocus
          className="adm-input"
          placeholder="Type a page name (e.g. Leads, Blogs, Media)…"
          value={cmdQuery}
          onChange={(e) => setCmdQuery(e.target.value)}
          style={{ marginBottom: 12 }}
        />
        <div style={{ display: 'grid', gap: 4 }}>
          {filteredCmds.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.to}
                type="button"
                className="adm-dropdown-item"
                style={{ padding: '10px 12px', border: '1px solid var(--adm-border)' }}
                onClick={() => {
                  navigate(item.to);
                  setCmdOpen(false);
                }}
              >
                <Icon size={16} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </Modal>
    </div>
  );
}

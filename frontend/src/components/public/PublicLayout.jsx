import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useSite } from '../../context/SiteContext';
import { resolveMediaUrl } from '../../services/apiClient';
import SocialIcon from '../common/SocialIcon';
import '../../styles/public.css';

export function buildWaUrl(waNumber, message) {
  return `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;
}

export default function PublicLayout() {
  const { siteData } = useSite();
  const [menuOpen, setMenuOpen] = useState(false);

  const { config, testimonials, faqs, contact } = siteData;
  const featuredTest = testimonials[0];
  const footerFaqs = faqs.filter((f) => f.showInFooter);

  return (
    <div className="pub-root">
      <div className="bg" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>

      <header className="pub-header">
        <div className="nav glass">
          <Link to="/" className="logo" onClick={() => setMenuOpen(false)}>
            <img src={resolveMediaUrl(config.logoHeader)} alt={`${config.companyName} logo`} />
            <span>
              <b>HariKrushn DigiVerse</b>
              <small>LLP</small>
            </span>
          </Link>

          <nav id="nav" className={menuOpen ? 'open' : ''}>
            <ul>
              <li><NavLink to="/" end className={({ isActive }) => (isActive ? 'on' : '')} onClick={() => setMenuOpen(false)}>Home</NavLink></li>
              <li><NavLink to="/about-us" className={({ isActive }) => (isActive ? 'on' : '')} onClick={() => setMenuOpen(false)}>About Us</NavLink></li>
              <li><NavLink to="/services" className={({ isActive }) => (isActive ? 'on' : '')} onClick={() => setMenuOpen(false)}>Services</NavLink></li>
              <li><NavLink to="/portfolio" className={({ isActive }) => (isActive ? 'on' : '')} onClick={() => setMenuOpen(false)}>Portfolio</NavLink></li>
              <li><NavLink to="/blogs" className={({ isActive }) => (isActive ? 'on' : '')} onClick={() => setMenuOpen(false)}>Blogs</NavLink></li>
              <li><NavLink to="/contact-us" className={({ isActive }) => (isActive ? 'on' : '')} onClick={() => setMenuOpen(false)}>Contact Us</NavLink></li>
            </ul>
          </nav>

          <Link to="/#lead" className="btn b2 hn">Let’s talk →</Link>
          <button
            type="button"
            className="burger"
            aria-label="Menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            ☰
          </button>
        </div>
      </header>

      <main className="pub-content">
        <Outlet />
      </main>

      <footer className="pub-footer">
        <div className="fi">
          <div className="fg">
            <div>
              <div className="fl">
                <img src={resolveMediaUrl(config.logoFooter)} alt={config.companyName} />
                <span>HariKrushn<br />DigiVerse LLP</span>
              </div>
              <p>
                {config.footerDescription || `${config.tagline}. Websites, apps, AI automation and performance marketing for brands that want to grow.`}
              </p>
              <div className="so">
                {(contact?.socials || []).map((s, idx) => (
                  <a key={`${s.label}-${idx}`} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.label}>
                    <SocialIcon icon={s.short || s.label} size={17} />
                  </a>
                ))}
              </div>
            </div>

            <div>
              <h5>Testimonial</h5>
              {featuredTest && (
                <div className="ft">
                  <span className="s">{'★'.repeat(featuredTest.rating || 5)}</span>
                  <p style={{ margin: '6px 0' }}>“{featuredTest.quote}”</p>
                  <b style={{ color: '#fff' }}>{featuredTest.name} · {featuredTest.brand}</b>
                </div>
              )}
            </div>

            <div>
              <h5>FAQ</h5>
              {footerFaqs.map((f) => (
                <details key={f.id}>
                  <summary>{f.question}</summary>
                  <p>{f.answer}</p>
                </details>
              ))}
            </div>

            <div>
              <h5>More pages</h5>
              <ul>
                <li><Link to="/">Home</Link></li>
                <li><Link to="/about-us">About Us</Link></li>
                <li><Link to="/services">Services</Link></li>
                <li><Link to="/portfolio">Portfolio</Link></li>
                <li><Link to="/blogs">Blogs</Link></li>
                <li><Link to="/faq">FAQ</Link></li>
                <li><Link to="/testimonials">Testimonial</Link></li>
                <li><Link to="/contact-us">Contact Us</Link></li>
                <li><Link to="/admin/login" style={{ color: '#a8c94a' }}>Admin Panel</Link></li>
              </ul>
            </div>
          </div>

          <div className="cp">
            <span>© {new Date().getFullYear()} {config.companyName}. All rights reserved.</span>
            <span className="hand" style={{ fontSize: 20, color: 'var(--lime)' }}>{config.tagline}</span>
          </div>
        </div>
      </footer>

      <a
        className="fab"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
        href={buildWaUrl(config.waNumber, 'Hi HariKrushn DigiVerse, I want to grow my business.')}
      >
        <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
          <path d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.6c-2 0-3.9-.5-5.6-1.5l-.4-.2-3.9 1 1-3.8-.3-.4A10.6 10.6 0 1 1 16 26.6zm5.8-7.9c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1-.3-.2-1.4-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.2-.2-.3 0-.5.1-.7l.5-.6.3-.5c.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.2-1.2 2.9s1.2 3.4 1.4 3.6c.2.2 2.4 3.7 5.9 5.2 2.9 1.1 3.5.9 4.1.8.6-.1 1.9-.8 2.2-1.6.3-.8.3-1.4.2-1.6-.1-.1-.3-.2-.6-.4z" />
        </svg>
      </a>

      <div className="mbar" role="navigation" aria-label="Quick contact">
        <a className="c" href={`tel:${config.phoneTel}`}>📞 Call</a>
        <a
          className="w"
          target="_blank"
          rel="noopener noreferrer"
          href={buildWaUrl(config.waNumber, 'Hi HariKrushn DigiVerse, I want to grow my business.')}
        >
          💬 WhatsApp
        </a>
        <Link className="l" to="/#lead">Free plan →</Link>
      </div>
    </div>
  );
}

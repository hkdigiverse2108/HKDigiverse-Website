import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSite } from '../../context/SiteContext';
import { resolveMediaUrl } from '../../services/apiClient';

export default function AboutPage() {
  const { siteData } = useSite();
  const { about, config } = siteData;

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = `About Us – Integrated Tech & Marketing Team | ${config.companyName}`;
  }, [config.companyName]);

  return (
    <>
      <section className="pub-section" style={{ paddingBottom: 10 }}>
        <div className="wrap" style={{ textAlign: 'center' }}>
          <span className="hand" style={{ fontSize: 28 }}>hello, we’re</span>
          <h1 style={{ fontSize: 'clamp(36px,5.5vw,66px)' }}>About HariKrushn DigiVerse</h1>
          <p className="lead" style={{ margin: '16px auto 0' }}>
            {config.tagline} — that’s not just our tagline, it’s how we work every single day.
          </p>
        </div>
      </section>

      <section className="pub-section" style={{ paddingTop: 20 }}>
        <div className="wrap">
          {about.map((item, idx) => (
            <div key={item.id} className={`ab ${idx % 2 ? 'r' : ''}`}>
              <div className="pic">
                <img src={resolveMediaUrl(item.photo)} alt={item.title} loading="lazy" />
              </div>
              <div>
                <span className="hand">{item.subtitle}</span>
                <h2>{item.title}</h2>
                {(item.description || []).map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="pub-section" style={{ paddingTop: 20 }}>
        <div className="wrap">
          <div className="cb">
            <span className="hand" style={{ fontSize: 28, position: 'relative' }}>let’s work together</span>
            <h2>Have a project in mind?</h2>
            <p>Tell us what you’re building — we’ll reply within 2 working hours.</p>
            <div className="cta">
              <Link className="btn b2" to="/contact-us">Contact us</Link>
              <Link className="btn b3" to="/">Back to home</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

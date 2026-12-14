import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSite } from '../../context/SiteContext';
import { resolveMediaUrl } from '../../services/apiClient';

export default function PortfolioPage() {
  const { siteData } = useSite();
  const { logos, stats, config } = siteData;
  const sorted = [...logos].sort((a, b) => (a.priority || 999) - (b.priority || 999));

  const perSlide = 20;
  const totalSlides = Math.max(1, Math.ceil(sorted.length / perSlide));
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = `Portfolio – Brands We Have Helped Grow | ${config.companyName}`;
  }, [config.companyName]);

  const currentLogos = sorted.slice(slide * perSlide, slide * perSlide + perSlide);

  return (
    <>
      <section className="pub-section" style={{ paddingBottom: 20 }}>
        <div className="wrap" style={{ textAlign: 'center' }}>
          <nav className="crumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link> › Portfolio
          </nav>
          <span className="hand" style={{ fontSize: 28 }}>brands we’ve grown with</span>
          <h1 style={{ fontSize: 'clamp(36px,5.5vw,66px)' }}>Our Portfolio &amp; Clients</h1>
          <p className="lead" style={{ margin: '16px auto 26px', maxWidth: 680 }}>
            We build long-term partnerships through honest, data-driven work. We learn your goals, shape a plan around them and keep improving until growth becomes steady.
          </p>
          <Link className="btn b1" to="/contact-us">Book a call with us →</Link>
        </div>
      </section>

      {stats.slice(1, 4).length > 0 && (
        <section className="pub-section" style={{ padding: '20px 0' }}>
          <div className="wrap">
            <div className="stats" style={{ gridTemplateColumns: `repeat(${stats.slice(1, 4).length}, 1fr)`, maxWidth: 760, margin: 'auto' }}>
              {stats.slice(1, 4).map((s) => (
                <div key={s.id} className="st glass">
                  <b>{s.n}<i>{s.suffix}</i></b>
                  <span>{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {sorted.length > 0 && (
        <section className="pub-section">
          <div className="wrap">
            <div className="ey"><span className="hand">trusted by</span></div>
            <h2>Brands that grow with us</h2>
            <div className="cgrid">
              {currentLogos.map((c) => (
                <div key={c.id} className="lg" role="img" aria-label={`${c.name} logo`}>
                  <img src={resolveMediaUrl(c.src)} alt={`${c.name} logo`} loading="lazy" />
                </div>
              ))}
            </div>
            {totalSlides > 1 && (
              <div className="cnav">
                <button type="button" className="ar" onClick={() => setSlide((s) => (s - 1 + totalSlides) % totalSlides)}>‹</button>
                <div className="dots">
                  {Array.from({ length: totalSlides }, (_, i) => (
                    <button
                      key={i}
                      type="button"
                      className={`dot ${i === slide ? 'on' : ''}`}
                      onClick={() => setSlide(i)}
                      aria-label={`Slide ${i + 1}`}
                    />
                  ))}
                </div>
                <span className="cc">Slide {slide + 1} of {totalSlides}</span>
                <button type="button" className="ar" onClick={() => setSlide((s) => (s + 1) % totalSlides)}>›</button>
              </div>
            )}
          </div>
        </section>
      )}

      <section className="pub-section">
        <div className="wrap">
          <div className="ey"><span className="hand">let’s talk it through</span></div>
          <h2>Let’s schedule a call</h2>
          <div className="callwrap">
            <div className="ct l">
              <div className="ci">
                <h3>Onboarding call</h3>
                <div className="avs">
                  <span style={{ background: '#14294a' }}>AK</span>
                  <span style={{ background: '#7f9f22' }}>RP</span>
                  <span style={{ background: '#3d6a8f' }}>MS</span>
                </div>
                <p>We set goals, access and timelines so work starts smoothly.</p>
              </div>
              <div className="ci">
                <h3>Discovery call</h3>
                <div className="avs">
                  <span style={{ background: '#1f3d6b' }}>DP</span>
                  <span style={{ background: '#a8c94a', color: '#14294a' }}>HK</span>
                  <span style={{ background: '#14294a' }}>NS</span>
                </div>
                <p>We learn your business, customers and what success looks like.</p>
              </div>
            </div>

            <div className="vc glass">
              <div className="vs">
                <span className="live">Live call</span>
                <div className="vt">
                  <div>AK<small>Strategy</small></div>
                  <div>RP<small>Design</small></div>
                </div>
                <div className="bigav">HK</div>
                <div className="vctl"><span>🎤</span><span>📹</span><span>📞</span></div>
              </div>
              <Link className="vbtn" to="/contact-us">Book a Call</Link>
            </div>

            <div className="ct r">
              <div className="ci">
                <h3>Regular catch-up</h3>
                <div className="avs">
                  <span style={{ background: '#7f9f22' }}>VS</span>
                  <span style={{ background: '#14294a' }}>JP</span>
                  <span style={{ background: '#3d6a8f' }}>TK</span>
                </div>
                <p>Short, friendly check-ins on progress, results and next steps.</p>
              </div>
              <div className="ci">
                <h3>Final delivery call</h3>
                <div className="avs">
                  <span style={{ background: '#14294a' }}>MR</span>
                  <span style={{ background: '#a8c94a', color: '#14294a' }}>SK</span>
                  <span style={{ background: '#1f3d6b' }}>AD</span>
                </div>
                <p>We walk you through the finished work and hand everything over.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

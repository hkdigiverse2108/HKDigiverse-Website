import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSite } from '../../context/SiteContext';
import { resolveMediaUrl } from '../../services/apiClient';
import { buildWaUrl } from '../../components/public/PublicLayout';
import LeadHeroForm from '../../components/public/LeadHeroForm';
import TestimonialsSlider from '../../components/public/TestimonialsSlider';
import ReelsCarousel from '../../components/public/ReelsCarousel';
import BlogCard from '../../components/public/BlogCard';

export default function HomePage({ scrollTarget }) {
  const { siteData } = useSite();
  const location = useLocation();
  const { config, hero, stats, logos, services, testimonials, reels, blogs, faqs } = siteData;

  const [rotText, setRotText] = useState('');
  const [svcIdx, setSvcIdx] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);

  // Rotational typewriter effect for hero
  useEffect(() => {
    const words = hero.rotationalLines?.length ? hero.rotationalLines : ['business'];
    let wi = 0;
    let ci = 0;
    let del = false;
    let timer;

    function tick() {
      const w = words[wi % words.length];
      ci += del ? -1 : 1;
      setRotText(w.slice(0, ci));
      let delay = del ? 45 : 95;
      if (!del && ci === w.length) {
        del = true;
        delay = 1400;
      } else if (del && ci === 0) {
        del = false;
        wi = (wi + 1) % words.length;
        delay = 300;
      }
      timer = setTimeout(tick, delay);
    }
    tick();
    return () => clearTimeout(timer);
  }, [hero.rotationalLines]);

  // Scroll to #lead or #svc when navigated to /services or /#lead
  useEffect(() => {
    const targetId = scrollTarget || (location.hash === '#lead' ? 'lead' : null);
    if (targetId) {
      setTimeout(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    } else {
      window.scrollTo(0, 0);
    }
  }, [scrollTarget, location.hash]);

  const sortedLogos = [...logos].sort((a, b) => (a.priority || 999) - (b.priority || 999)).slice(0, 15);
  const activeService = services[svcIdx] || services[0];
  const homeFaqs = faqs.filter((f) => f.showOnHome);

  return (
    <>
      {/* Hero */}
      <section className="hero">
        <div className="wrap hg">
          <div>
            <span className="pill glass">{hero.tagline}</span>
            <h1>
              {hero.headlineLine1}
              <br />
              {hero.headlineLine2Prefix}{' '}
              <em>
                {hero.headlineHighlight}
                <svg viewBox="0 0 300 14" preserveAspectRatio="none">
                  <path d="M2 9C60 2 120 12 180 5S270 8 298 4" fill="none" stroke="#a8c94a" strokeWidth="5" strokeLinecap="round" />
                </svg>
              </em>
              <br />
              {hero.headlineLine3Prefix} <span className="rot">{rotText}</span>
            </h1>
            <p className="lead">{hero.description}</p>
            <div className="cta">
              <a className="btn b1" href={`tel:${config.phoneTel}`}>📞 Book a free call</a>
              <Link className="btn b3" to="/portfolio">See our work</Link>
            </div>
            <div className="sig">
              <div className="av">
                <span style={{ background: '#14294a' }}>AK</span>
                <span style={{ background: '#7f9f22' }}>RP</span>
                <span style={{ background: '#3d6a8f' }}>MS</span>
                <span style={{ background: '#1f3d6b' }}>DP</span>
                <span style={{ background: '#a8c94a', color: '#14294a' }}>HK</span>
              </div>
              <div className="big">{stats[0] ? `${stats[0].n}${stats[0].suffix}` : ''}</div>
              <p>
                <span className="hand">Real people, real team.</span>
                team members working on your growth
              </p>
            </div>
          </div>

          <div id="lead" style={{ scrollMarginTop: 110 }} className="form glass">
            <span className="note">free audit ✨</span>
            <LeadHeroForm />
          </div>
        </div>
      </section>

      {/* Marquee */}
      {services.length > 0 && (
        <div className="mq">
          <div className="mt">
            {[...services, ...services].map((s, idx) => (
              <span key={`${s.id}-${idx}`}>{s.name}</span>
            ))}
          </div>
        </div>
      )}

      {/* Stats */}
      {stats.length > 0 && (
        <section className="pub-section" style={{ paddingTop: 20 }}>
          <div className="wrap">
            <div className="stats">
              {stats.map((s) => (
                <div key={s.id} className="st glass">
                  <b>
                    {s.n}
                    <i>{s.suffix}</i>
                  </b>
                  <span>{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Brand Logos */}
      {sortedLogos.length > 0 && (
        <section className="pub-section">
          <div className="wrap">
            <div className="ey"><span className="hand">our people</span></div>
            <h2>Brands that grew with us</h2>
            <div
              className="clients"
              style={
                sortedLogos.length < 5
                  ? { display: 'flex', flexWrap: 'wrap', justifyContent: 'center' }
                  : undefined
              }
            >
              {sortedLogos.map((c) => (
                <div
                  key={c.id}
                  className="cl"
                  title={c.name}
                  style={sortedLogos.length < 5 ? { width: 170, maxWidth: '100%' } : undefined}
                >
                  <img src={resolveMediaUrl(c.src)} alt={`${c.name} logo`} loading="lazy" />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Services Explorer */}
      {services.length > 0 && activeService && (
        <section id="svc" className="pub-section" style={{ scrollMarginTop: 100 }}>
          <div className="wrap">
            <div className="ey"><span className="hand">hover around</span></div>
            <h2>What can we build for you?</h2>
            <div className="ex glass">
              <div className="tabs">
                {services.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    className={`tab ${i === svcIdx ? 'on' : ''}`}
                    onMouseEnter={() => setSvcIdx(i)}
                    onClick={() => setSvcIdx(i)}
                  >
                    <span>{s.emoji}</span>
                    {s.name}
                  </button>
                ))}
              </div>
              <div className="pn">
                <h3>{activeService.emoji} {activeService.name}</h3>
                <p>{activeService.subtitle}</p>
                <div className="tg">
                  {(activeService.subServices || []).map((sub, i) => (
                    <div key={i}>
                      {sub.title}
                      <small>{sub.subtitle}</small>
                    </div>
                  ))}
                </div>
                <div className="cta">
                  <a
                    className="btn b1"
                    target="_blank"
                    rel="noopener noreferrer"
                    href={buildWaUrl(config.waNumber, `Hi HariKrushn DigiVerse, I am interested in ${activeService.name}. Please share details.`)}
                  >
                    💬 Chat on WhatsApp
                  </a>
                  <Link className="btn b3" to="/contact-us">Details →</Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Why Us (Static as requested) */}
      <section className="pub-section">
        <div className="wrap">
          <div className="ey"><span className="hand">why us</span></div>
          <h2>Small-team care, big-team power</h2>
          <div className="why">
            <div className="wy glass"><div className="n">01.</div><h4>One team, one roof</h4><p>Strategy, design, code and ads under one roof — nobody passing the blame.</p></div>
            <div className="wy glass"><div className="n">02.</div><h4>Numbers you can read</h4><p>Simple weekly reports focused on leads and revenue, not vanity metrics.</p></div>
            <div className="wy glass"><div className="n">03.</div><h4>We stay after launch</h4><p>Support, fixes and fresh ideas long after the project goes live.</p></div>
          </div>
        </div>
      </section>

      {/* How We Work */}
      <section className="pub-section">
        <div className="wrap">
          <div className="ey"><span className="hand">how we work</span></div>
          <h2>From first chat to real growth</h2>
          <div className="steps">
            <div className="sp glass"><h4>Discover</h4><p>We listen first — your business, goals and customers.</p></div>
            <div className="sp glass"><h4>Strategize</h4><p>A clear, customized roadmap you actually understand.</p></div>
            <div className="sp glass"><h4>Design &amp; Develop</h4><p>We build it, show you progress, and tweak together.</p></div>
            <div className="sp glass"><h4>Launch</h4><p>Smooth go-live with testing and training included.</p></div>
            <div className="sp glass"><h4>Optimize &amp; Grow</h4><p>Keep improving performance month after month.</p></div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      {testimonials.length > 0 && (
        <section className="pub-section">
          <div className="wrap">
            <div className="ey"><span className="hand">kind words</span></div>
            <h2>What our clients say</h2>
            <TestimonialsSlider testimonials={testimonials} onlyHome />
            {reels.length === 0 && (
              <div style={{ textAlign: 'center', marginTop: 18 }}>
                <Link className="btn b3" to="/testimonials">See all testimonials →</Link>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Reels */}
      {reels.length > 0 && (
        <section className="pub-section">
          <div className="wrap">
            <div className="ey"><span className="hand">straight from our clients</span></div>
            <h2>Real clients. Real results.</h2>
            <ReelsCarousel reels={reels} />
            <div style={{ textAlign: 'center', marginTop: 18 }}>
              <Link className="btn b3" to="/testimonials">See all testimonials →</Link>
            </div>
          </div>
        </section>
      )}

      {/* Blogs */}
      {blogs.length > 0 && (
        <section className="pub-section">
          <div className="wrap">
            <div className="ey"><span className="hand">fresh reads</span></div>
            <h2>Insights, ideas &amp; inspiration</h2>
            <div
              className="bl"
              style={
                blogs.slice(0, 3).length < 3
                  ? {
                      gridTemplateColumns: `repeat(${blogs.slice(0, 3).length}, minmax(260px, 380px))`,
                      justifyContent: 'center',
                    }
                  : undefined
              }
            >
              {blogs.slice(0, 3).map((post) => (
                <BlogCard key={post.id} post={post} />
              ))}
            </div>
            <div style={{ textAlign: 'center', marginTop: 30 }}>
              <Link className="btn b1" to="/blogs">View all articles →</Link>
            </div>
          </div>
        </section>
      )}

      {/* FAQs */}
      {homeFaqs.length > 0 && (
        <section id="faqs" className="pub-section" style={{ scrollMarginTop: 100 }}>
          <div className="wrap">
            <div className="ey"><span className="hand">got questions?</span></div>
            <h2>Your questions, answered</h2>
            <div className="fq glass">
              {homeFaqs.map((f, i) => (
                <div key={f.id} className={`q ${openFaq === i ? 'o' : ''}`}>
                  <button type="button" onClick={() => setOpenFaq(openFaq === i ? -1 : i)}>
                    {f.question}
                  </button>
                  <div>{f.answer}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Final CTA */}
      <section className="pub-section" style={{ paddingTop: 20 }}>
        <div className="wrap">
          <div className="cb">
            <span className="hand" style={{ fontSize: 28, position: 'relative' }}>your next chapter starts here</span>
            <h2>Ready to grow your business?</h2>
            <p>Share your idea over a free 20-minute call. We’ll tell you honestly what will work.</p>
            <div className="cta">
              <Link className="btn b2" to="/contact-us">Book your free consultation</Link>
              <a
                className="btn b3"
                target="_blank"
                rel="noopener noreferrer"
                href={buildWaUrl(config.waNumber, 'Hi HariKrushn DigiVerse, I would like to talk to your experts.')}
              >
                Talk to our experts
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

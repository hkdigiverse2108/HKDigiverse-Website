import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ResponsiveContainer, AreaChart, Area, Tooltip, XAxis, YAxis } from 'recharts';
import { useSite } from '../../context/SiteContext';
import { api, resolveMediaUrl } from '../../services/apiClient';
import SocialIcon from '../../components/common/SocialIcon';
import { buildWaUrl } from '../../components/public/PublicLayout';

function cleanPhone(v) {
  let d = String(v || '').replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  return d;
}

function getGoogleMapEmbedSrc(mapLink, address) {
  const link = String(mapLink || '').trim();
  if (link.includes('/maps/embed') || link.includes('output=embed')) {
    return link;
  }
  if (link) {
    try {
      const parsed = new URL(link);
      const qParam = parsed.searchParams.get('q') || parsed.searchParams.get('query');
      if (qParam) {
        return `https://maps.google.com/maps?q=${encodeURIComponent(qParam)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
      }
      const coords = link.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
      if (coords) {
        return `https://maps.google.com/maps?q=${coords[1]},${coords[2]}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
      }
      const place = link.match(/\/maps\/place\/([^/]+)/);
      if (place) {
        return `https://maps.google.com/maps?q=${encodeURIComponent(decodeURIComponent(place[1].replace(/\+/g, ' ')))}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
      }
    } catch {
      // Fall back to address below
    }
  }
  const query = String(address || '').trim();
  if (!query) return '';
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
}

const SERVICE_OPTIONS = [
  'Website / App',
  'Meta & Google Ads',
  'SEO',
  'Social Media',
  'AI Automation',
  'Custom Software',
];

const BUDGET_OPTIONS = [
  'Less than ₹50,000',
  '₹50,000 – ₹1 lakh',
  '₹1 – 5 lakh',
  '₹5 – 10 lakh',
  'More than ₹10 lakh',
];

export default function ContactPage() {
  const { siteData } = useSite();
  const { contact, logos, caseStudies, config } = siteData;

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    url: '',
    services: [],
    budget: '',
    hp: '',
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = `Contact Us – Get a Free Consultation | ${config.companyName}`;
  }, [config.companyName]);

  const toggleService = (svc) => {
    setForm((prev) => ({
      ...prev,
      services: prev.services.includes(svc)
        ? prev.services.filter((s) => s !== svc)
        : [...prev.services, svc],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.hp) return;

    const nextErr = {};
    if (form.name.trim().length < 2) nextErr.name = 'Please enter your name.';
    if (form.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) {
      nextErr.email = 'Enter a valid email or leave it empty.';
    }
    const cleaned = cleanPhone(form.phone);
    if (!/^[6-9]\d{9}$/.test(cleaned)) nextErr.phone = 'Enter a valid 10-digit mobile number.';
    if (!form.budget) nextErr.budget = 'Please choose a budget range.';

    if (Object.keys(nextErr).length > 0) {
      setErrors(nextErr);
      return;
    }

    setSubmitting(true);
    setApiError('');
    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: cleaned,
      url: form.url.trim(),
      service: form.services.join(', '),
      budget: form.budget,
      source: 'Contact page form',
    };

    try {
      await api.post('/leads', payload);
      setSubmitted(payload);
    } catch (err) {
      setApiError(err.message || 'Could not submit your request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const sortedLogos = [...logos].sort((a, b) => (a.priority || 999) - (b.priority || 999)).slice(0, 20);

  return (
    <>
      <section className="pub-section" style={{ paddingBottom: 20 }}>
        <div className="wrap" style={{ textAlign: 'center' }}>
          <nav className="crumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link> › Contact Us
          </nav>
          <span className="hand" style={{ fontSize: 28 }}>say hello</span>
          <h1 style={{ fontSize: 'clamp(36px,5.5vw,66px)' }}>Let’s talk about your growth</h1>
          <p className="lead" style={{ margin: '16px auto 0', maxWidth: 640 }}>
            Fill in the form and a growth expert will call you back within 2 working hours — or message us on WhatsApp right now.
          </p>
        </div>
      </section>

      <section className="pub-section" style={{ paddingTop: 20 }}>
        <div className="wrap">
          <div className="cw">
            <aside className="lc glass">
              <div className="tp">
                <img src={resolveMediaUrl(contact.teamPhoto)} alt="HariKrushn DigiVerse LLP Team" />
              </div>
              <h3>Follow Us</h3>
              <div className="soc2">
                {(contact.socials || []).map((s, idx) => (
                  <a key={`${s.label}-${idx}`} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.label}>
                    <SocialIcon icon={s.short || s.label} size={18} />
                  </a>
                ))}
              </div>
              <div className="dt">
                <div><b>ADDRESS</b>{contact.address}</div>
                <div><b>PHONE / WHATSAPP</b><a href={`tel:${config.phoneTel}`}>{contact.phone}</a></div>
                <div><b>EMAIL</b><a href={`mailto:${contact.email}`}>{contact.email}</a></div>
                <div><b>WORKING HOURS</b>{contact.workingHours}</div>
              </div>
              {(() => {
                const embedSrc = getGoogleMapEmbedSrc(contact.mapLink, contact.address);
                const openHref = contact.mapLink || (contact.address ? `https://maps.google.com/?q=${encodeURIComponent(contact.address)}` : '#');
                return (
                  <div style={{ marginTop: 14 }}>
                    {embedSrc && (
                      <div
                        style={{
                          borderRadius: 16,
                          overflow: 'hidden',
                          border: '1px solid rgba(20, 41, 74, 0.12)',
                          background: 'rgba(255,255,255,0.65)',
                          height: 210,
                          marginBottom: 8,
                        }}
                      >
                        <iframe
                          title="Office Location Map"
                          src={embedSrc}
                          width="100%"
                          height="100%"
                          style={{ border: 0, display: 'block' }}
                          loading="lazy"
                          referrerPolicy="no-referrer-when-downgrade"
                          allowFullScreen
                        />
                      </div>
                    )}
                    <a
                      className="mp"
                      href={openHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ marginTop: 0, height: 'auto', padding: '10px 14px', flexDirection: 'row', justifyContent: 'space-between' }}
                    >
                      <span style={{ fontSize: 16 }}>📍</span>
                      <small style={{ fontWeight: 600 }}>{contact.mapLabel || 'Open in Google Maps →'}</small>
                    </a>
                  </div>
                );
              })()}
            </aside>

            <div className="cfc glass">
              {submitted ? (
                <div className="ok">
                  <div className="tick">✓</div>
                  <h3>Thank you, {submitted.name.split(' ')[0]}!</h3>
                  <p style={{ margin: '10px auto 22px', maxWidth: 380, color: 'var(--mut)' }}>
                    Your request is in. A growth expert will call <b>+91 {submitted.phone}</b> within 2 working hours (Mon–Sat, 10 AM – 7 PM).
                  </p>
                  <a
                    className="btn b2"
                    target="_blank"
                    rel="noopener noreferrer"
                    href={buildWaUrl(
                      config.waNumber,
                      `Hi HariKrushn DigiVerse, I just requested a free growth plan.\nName: ${submitted.name}\nPhone: +91 ${submitted.phone}\nNeed: ${submitted.service || 'General'}\nBudget: ${submitted.budget}`
                    )}
                  >
                    💬 Get a faster reply on WhatsApp
                  </a>
                </div>
              ) : (
                <>
                  <h2 style={{ textAlign: 'left', margin: '0 0 6px', fontSize: 'clamp(24px,3vw,32px)' }}>
                    Tell us about your business
                  </h2>
                  <p className="fs">Takes 1 minute. No spam, just a helpful call.</p>

                  <form className="lf-form" onSubmit={handleSubmit} noValidate>
                    <label className="hp" aria-hidden="true">
                      Leave empty
                      <input value={form.hp} onChange={(e) => setForm({ ...form, hp: e.target.value })} tabIndex={-1} autoComplete="off" />
                    </label>

                    <label>
                      Name *
                      <input
                        className={`in ${errors.name ? 'bad' : ''}`}
                        placeholder="Enter your full name"
                        value={form.name}
                        onChange={(e) => {
                          setForm({ ...form, name: e.target.value });
                          if (errors.name) setErrors({ ...errors, name: '' });
                        }}
                      />
                    </label>
                    {errors.name && <span className="err">{errors.name}</span>}

                    <label>
                      Email <span style={{ fontWeight: 400, color: 'var(--mut)' }}>(optional)</span>
                      <input
                        className={`in ${errors.email ? 'bad' : ''}`}
                        type="email"
                        placeholder="you@company.com"
                        value={form.email}
                        onChange={(e) => {
                          setForm({ ...form, email: e.target.value });
                          if (errors.email) setErrors({ ...errors, email: '' });
                        }}
                      />
                    </label>
                    {errors.email && <span className="err">{errors.email}</span>}

                    <label>
                      Phone *
                      <div className="ph">
                        <span>+91</span>
                        <input
                          className={`in ${errors.phone ? 'bad' : ''}`}
                          type="tel"
                          inputMode="numeric"
                          placeholder="98765 43210"
                          value={form.phone}
                          onChange={(e) => {
                            setForm({ ...form, phone: e.target.value });
                            if (errors.phone) setErrors({ ...errors, phone: '' });
                          }}
                        />
                      </div>
                    </label>
                    {errors.phone && <span className="err">{errors.phone}</span>}

                    <label>
                      Your website or business Instagram <span style={{ fontWeight: 400, color: 'var(--mut)' }}>(optional)</span>
                      <input
                        className="in"
                        placeholder="www.yourbusiness.com or @yourbrand"
                        value={form.url}
                        onChange={(e) => setForm({ ...form, url: e.target.value })}
                      />
                    </label>

                    <fieldset>
                      <legend>What do you need help with?</legend>
                      <div className="chk">
                        {(siteData.services?.length ? siteData.services.map((s) => s.name) : SERVICE_OPTIONS).map((svc) => (
                          <label key={svc}>
                            <input
                              type="checkbox"
                              checked={form.services.includes(svc)}
                              onChange={() => toggleService(svc)}
                            />
                            <span>{svc}</span>
                          </label>
                        ))}
                      </div>
                    </fieldset>

                    <fieldset>
                      <legend>Your monthly marketing budget *</legend>
                      <div className="rad">
                        {BUDGET_OPTIONS.map((b) => (
                          <label key={b}>
                            <input
                              type="radio"
                              name="bud"
                              checked={form.budget === b}
                              onChange={() => {
                                setForm({ ...form, budget: b });
                                if (errors.budget) setErrors({ ...errors, budget: '' });
                              }}
                            />
                            <span>{b}</span>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                    {errors.budget && <span className="err" style={{ marginTop: 6 }}>{errors.budget}</span>}
                    {apiError && <span className="err" style={{ marginTop: 6 }}>{apiError}</span>}

                    <button className="btn b2 sub" type="submit" disabled={submitting}>
                      {submitting ? 'Sending…' : 'Get my free growth plan →'}
                    </button>
                    <small style={{ display: 'block', textAlign: 'center', fontSize: 12, color: 'var(--mut)', marginTop: 10 }}>
                      🔒 We never share your details. No spam, ever.
                    </small>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {sortedLogos.length > 0 && (
        <section className="pub-section">
          <div className="wrap">
            <div className="ey"><span className="hand">trusted by</span></div>
            <h2>Brands that grow with us</h2>
            <div className="cgrid">
              {sortedLogos.map((c) => (
                <div key={c.id} className="lg" role="img" aria-label={`${c.name} logo`}>
                  <img src={resolveMediaUrl(c.src)} alt={`${c.name} logo`} loading="lazy" />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {caseStudies.length > 0 && (
        <section className="pub-section">
          <div className="wrap">
            <div className="ey"><span className="hand">real results</span></div>
            <h2>Case studies</h2>
            {caseStudies.map((c, i) => {
              const chartSeries = (c.chartData || []).map((val, idx) => ({
                month: c.chartLabels?.[idx] || `M${idx + 1}`,
                value: Number(val) || 0,
              }));
              const cleanProblems = (c.problems || []).filter((x) => String(x || '').trim());
              const cleanGrowth = (c.growth || []).filter((x) => String(x || '').trim());
              return (
                <article key={c.id} className={`csr glass ${i % 2 ? 'r' : ''}`}>
                  <div>
                    <h3>{c.title}</h3>
                    {cleanProblems.length > 0 && (
                      <>
                        <h4>PROBLEM STATEMENT</h4>
                        <ul>
                          {cleanProblems.map((x, idx) => <li key={idx}>{x}</li>)}
                        </ul>
                      </>
                    )}
                    {c.about && (
                      <>
                        <h4>ABOUT THE BRAND</h4>
                        <p>{c.about}</p>
                      </>
                    )}
                    {cleanGrowth.length > 0 && (
                      <>
                        <h4>GROWTH WITH HARIKRUSHN DIGIVERSE</h4>
                        <ul>
                          {cleanGrowth.map((x, idx) => <li key={idx}>{x}</li>)}
                        </ul>
                      </>
                    )}
                  </div>

                  <div className="cv">
                    {(c.metrics || []).length > 0 && (
                      <div className="kp">
                        {(c.metrics || []).map((m, idx) => (
                          <div key={idx}>
                            {m.label}
                            <b>{m.value}</b>
                          </div>
                        ))}
                      </div>
                    )}
                    {chartSeries.length > 0 && (
                      <div style={{ width: '100%', height: 145 }}>
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={chartSeries} margin={{ top: 10, right: 8, left: 8, bottom: 0 }}>
                            <defs>
                              <linearGradient id={`csGrad-${i}`} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#a8c94a" stopOpacity={0.5} />
                                <stop offset="100%" stopColor="#a8c94a" stopOpacity={0} />
                              </linearGradient>
                            </defs>
                            <XAxis
                              dataKey="month"
                              tick={{ fontSize: 11, fill: '#6b7a90' }}
                              axisLine={false}
                              tickLine={false}
                            />
                            <YAxis hide domain={['auto', 'auto']} />
                            <Tooltip
                              contentStyle={{ borderRadius: 10, border: 'none', fontSize: 12 }}
                              formatter={(val) => [`${val}${c.chartUnit ?? '%'}`, c.chartMetricName || 'Growth Index']}
                            />
                            <Area
                              type="monotone"
                              dataKey="value"
                              stroke="#7f9f22"
                              strokeWidth={3}
                              dot={{ r: 3, fill: '#7f9f22', strokeWidth: 0 }}
                              activeDot={{ r: 5 }}
                              fill={`url(#csGrad-${i})`}
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    )}
                    {c.chartCaption !== '' && (
                      <small>{c.chartCaption || 'Verified client growth trajectory'}</small>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </>
  );
}

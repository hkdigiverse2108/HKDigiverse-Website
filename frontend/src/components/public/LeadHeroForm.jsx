import { useState } from 'react';
import { api } from '../../services/apiClient';
import { useSite } from '../../context/SiteContext';
import { buildWaUrl } from './PublicLayout';

function cleanPhone(v) {
  let d = String(v || '').replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  return d;
}

export default function LeadHeroForm() {
  const { siteData } = useSite();
  const [form, setForm] = useState({ name: '', phone: '', service: '', budget: '', city: '', hp: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.hp) return;

    const nextErr = {};
    if (form.name.trim().length < 2) nextErr.name = 'Please enter your name.';
    const cleaned = cleanPhone(form.phone);
    if (!/^[6-9]\d{9}$/.test(cleaned)) nextErr.phone = 'Enter a valid 10-digit mobile number.';
    if (!form.service) nextErr.service = 'Please choose a service.';

    if (Object.keys(nextErr).length > 0) {
      setErrors(nextErr);
      return;
    }

    setSubmitting(true);
    setApiError('');
    const payload = {
      name: form.name.trim(),
      phone: cleaned,
      service: form.service,
      budget: form.budget,
      city: form.city.trim(),
      source: 'Home hero form',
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

  if (submitted) {
    const msg = `Hi HariKrushn DigiVerse, I just requested a free growth plan.\nName: ${submitted.name}\nPhone: +91 ${submitted.phone}\nCity: ${submitted.city || 'N/A'}\nNeed: ${submitted.service}\nBudget: ${submitted.budget || 'Not specified'}`;
    return (
      <div className="ok">
        <div className="tick">✓</div>
        <h3>Thank you, {submitted.name.split(' ')[0]}!</h3>
        <p style={{ margin: '10px auto 20px', color: 'var(--mut)' }}>
          Your request is in. A growth expert will call <b>+91 {submitted.phone}</b> within 2 working hours (Mon–Sat, 10 AM – 7 PM).
        </p>
        <a
          className="btn b2"
          target="_blank"
          rel="noopener noreferrer"
          href={buildWaUrl(siteData.config.waNumber, msg)}
        >
          💬 Get a faster reply on WhatsApp
        </a>
      </div>
    );
  }

  return (
    <>
      <h3>Get your free growth plan</h3>
      <p>Takes 30 seconds. A growth expert calls you within 2 working hours.</p>
      <form onSubmit={handleSubmit} noValidate>
        <label className="hp" aria-hidden="true">
          Leave empty
          <input value={form.hp} onChange={(e) => setForm({ ...form, hp: e.target.value })} tabIndex={-1} autoComplete="off" />
        </label>

        <input
          className={errors.name ? 'bad' : ''}
          placeholder="Your name *"
          value={form.name}
          onChange={(e) => {
            setForm({ ...form, name: e.target.value });
            if (errors.name) setErrors({ ...errors, name: '' });
          }}
        />
        {errors.name && <span className="err">{errors.name}</span>}

        <input
          type="tel"
          inputMode="numeric"
          className={errors.phone ? 'bad' : ''}
          placeholder="Phone / WhatsApp number *"
          value={form.phone}
          onChange={(e) => {
            setForm({ ...form, phone: e.target.value });
            if (errors.phone) setErrors({ ...errors, phone: '' });
          }}
        />
        {errors.phone && <span className="err">{errors.phone}</span>}

        <div className="row2">
          <select
            className={errors.service ? 'bad' : ''}
            value={form.service}
            onChange={(e) => {
              setForm({ ...form, service: e.target.value });
              if (errors.service) setErrors({ ...errors, service: '' });
            }}
          >
            <option value="">Service you need *</option>
            {(siteData.services || []).map((svc) => (
              <option key={svc.id} value={svc.name}>{svc.name}</option>
            ))}
            <option value="Not sure yet">Not sure yet</option>
          </select>

          <select value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })}>
            <option value="">Monthly budget</option>
            <option>Less than ₹50,000</option>
            <option>₹50,000 – ₹1 lakh</option>
            <option>₹1 – 5 lakh</option>
            <option>More than ₹5 lakh</option>
          </select>
        </div>
        {errors.service && <span className="err">{errors.service}</span>}

        <input
          placeholder="Your city"
          value={form.city}
          onChange={(e) => setForm({ ...form, city: e.target.value })}
        />

        {apiError && <span className="err" style={{ marginTop: 0 }}>{apiError}</span>}

        <button className="btn b2" type="submit" disabled={submitting}>
          {submitting ? 'Sending…' : 'Send me my free plan →'}
        </button>

        <div className="trust">
          <span>No spam</span>
          <span>No lock-in</span>
          <span>Reply in 2 hrs</span>
        </div>
      </form>
    </>
  );
}

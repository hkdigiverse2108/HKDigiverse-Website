import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSite } from '../../context/SiteContext';
import { buildWaUrl } from '../../components/public/PublicLayout';

export default function FaqPage() {
  const { siteData } = useSite();
  const { faqs, config } = siteData;
  const [openIdx, setOpenIdx] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = `FAQ – Websites, Ads, SEO & AI Automation | ${config.companyName}`;
  }, [config.companyName]);

  return (
    <section className="pub-section" style={{ paddingBottom: 40 }}>
      <div className="wrap">
        <div className="ey"><span className="hand">frequently asked</span></div>
        <h2 style={{ fontSize: 'clamp(34px,5vw,60px)' }}>Your Questions. Our Answers.</h2>
        <div className="fq glass">
          {faqs.map((f, i) => (
            <div key={f.id} className={`q ${openIdx === i ? 'o' : ''}`}>
              <button type="button" onClick={() => setOpenIdx(openIdx === i ? -1 : i)}>
                {f.question}
              </button>
              <div>{f.answer}</div>
            </div>
          ))}
        </div>
        <div style={{ textAlign: 'center', marginTop: 34 }}>
          <p style={{ color: 'var(--mut)', marginBottom: 14 }}>Still have a question? We’re happy to help.</p>
          <div className="cta" style={{ justifyContent: 'center' }}>
            <a
              className="btn b1"
              target="_blank"
              rel="noopener noreferrer"
              href={buildWaUrl(config.waNumber, 'Hi HariKrushn DigiVerse, I have a question.')}
            >
              💬 Ask on WhatsApp
            </a>
            <Link className="btn b3" to="/contact-us">Contact us</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

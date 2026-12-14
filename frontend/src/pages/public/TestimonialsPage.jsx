import { useEffect } from 'react';
import { useSite } from '../../context/SiteContext';
import TestimonialsSlider from '../../components/public/TestimonialsSlider';
import ReelsCarousel from '../../components/public/ReelsCarousel';

export default function TestimonialsPage() {
  const { siteData } = useSite();
  const { testimonials, reels, config } = siteData;

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = `Client Testimonials | ${config.companyName}`;
  }, [config.companyName]);

  return (
    <>
      {testimonials.length > 0 && (
        <section className="pub-section" style={{ paddingBottom: 30 }}>
          <div className="wrap">
            <div className="ey"><span className="hand">kind words</span></div>
            <h2 style={{ fontSize: 'clamp(34px,5vw,60px)' }}>What our clients say</h2>
            <TestimonialsSlider testimonials={testimonials} onlyHome={false} />
          </div>
        </section>
      )}

      {reels.length > 0 && (
        <section className="pub-section" style={{ paddingTop: 20 }}>
          <div className="wrap">
            <div className="ey"><span className="hand">straight from our clients</span></div>
            <h2>Real clients. Real results.</h2>
            <ReelsCarousel reels={reels} />
          </div>
        </section>
      )}

      {testimonials.length === 0 && reels.length === 0 && (
        <section className="pub-section">
          <div className="wrap" style={{ textAlign: 'center', padding: '40px 0' }}>
            <div className="ey"><span className="hand">kind words</span></div>
            <h2>What our clients say</h2>
            <p className="lead" style={{ margin: '12px auto 0' }}>No client testimonials or video reels added yet.</p>
          </div>
        </section>
      )}
    </>
  );
}

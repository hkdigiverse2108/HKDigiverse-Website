import { useState, useRef, useEffect } from 'react';
import { resolveMediaUrl } from '../../services/apiClient';

function parseReelEmbed(url) {
  const s = String(url || '').trim();
  const yt = s.match(/(?:shorts\/|v=|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
  if (yt) {
    return { type: 'iframe', src: `https://www.youtube.com/embed/${yt[1]}?autoplay=1&rel=0` };
  }
  const ig = s.match(/instagram\.com\/(?:reel|reels|p)\/([A-Za-z0-9_-]+)/i);
  if (ig) {
    return { type: 'iframe', src: `https://www.instagram.com/reel/${ig[1]}/embed/` };
  }
  return { type: 'video', src: s };
}

export default function ReelsCarousel({ reels = [] }) {
  const trackRef = useRef(null);
  const [paused, setPaused] = useState(false);
  const [canScroll, setCanScroll] = useState(false);
  const [activeReel, setActiveReel] = useState(null);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) {
      setCanScroll(false);
      return undefined;
    }
    const updateScrollState = () => {
      setCanScroll(el.scrollWidth > el.clientWidth + 2);
    };
    updateScrollState();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateScrollState) : null;
    observer?.observe(el);
    window.addEventListener('resize', updateScrollState);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', updateScrollState);
    };
  }, [reels.length]);

  useEffect(() => {
    if (paused || !canScroll || reels.length <= 1) return undefined;
    const timer = setInterval(() => {
      const el = trackRef.current;
      if (!el) return;
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 4) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        el.scrollBy({ left: 254, behavior: 'smooth' });
      }
    }, 3500);
    return () => clearInterval(timer);
  }, [paused, canScroll, reels.length]);

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') setActiveReel(null);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!reels.length) return null;

  const embed = activeReel ? parseReelEmbed(activeReel.youtubeUrl) : null;

  return (
    <>
      {canScroll && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginBottom: 6 }}>
          <button
            type="button"
            className="ar"
            aria-label="Scroll left"
            onClick={() => trackRef.current?.scrollBy({ left: -280, behavior: 'smooth' })}
          >
            ‹
          </button>
          <button
            type="button"
            className="ar"
            aria-label="Scroll right"
            onClick={() => trackRef.current?.scrollBy({ left: 280, behavior: 'smooth' })}
          >
            ›
          </button>
        </div>
      )}

      <div
        className="reels"
        ref={trackRef}
        style={{ justifyContent: canScroll ? 'flex-start' : 'center' }}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onTouchStart={() => setPaused(true)}
        onTouchEnd={() => setPaused(false)}
      >
        {reels.map((r) => (
          <div
            key={r.id}
            className="reel glass"
            role="button"
            tabIndex={0}
            aria-label={`Watch testimonial by ${r.clientName}`}
            onClick={() => setActiveReel(r)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setActiveReel(r);
              }
            }}
          >
            <img
              className="rthumb"
              src={resolveMediaUrl(r.thumbnail)}
              alt={`${r.clientName} - ${r.companyName}`}
              loading="lazy"
            />
            <div className="rp">▶</div>
            <div className="rc">
              <b>{r.clientName}</b>
              <small>{r.companyName}</small>
            </div>
          </div>
        ))}
      </div>

      {activeReel && (
        <div className="rmodal" role="dialog" aria-modal="true" onClick={() => setActiveReel(null)}>
          <div className="rmodal-box" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="rmodal-close"
              aria-label="Close video"
              onClick={() => setActiveReel(null)}
            >
              ✕
            </button>
            {embed?.type === 'iframe' ? (
              <iframe
                src={embed.src}
                title={activeReel.clientName}
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <video
                src={embed?.src}
                controls
                autoPlay
                playsInline
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            )}
          </div>
        </div>
      )}
    </>
  );
}

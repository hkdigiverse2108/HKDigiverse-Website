import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export default function TestimonialsSlider({ testimonials = [], onlyHome = false }) {
  const list = onlyHome ? testimonials.filter((t) => t.showOnHome).slice(0, 10) : testimonials;
  const items = list.length ? list : testimonials;
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!items.length || paused) return undefined;
    const timer = setInterval(() => {
      setIdx((i) => (i + 1) % items.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [items.length, paused]);

  if (!items.length) return null;
  const current = items[idx % items.length];
  const stars = '★'.repeat(Math.max(1, Math.min(5, current.rating || 5)));

  return (
    <div
      className="tc glass"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={current.id || idx}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25 }}
        >
          <q>{current.quote}</q>
          <div className="who" style={items.length <= 1 ? { justifyContent: 'center' } : undefined}>
            {items.length > 1 && (
              <button
                type="button"
                className="ar"
                aria-label="Previous"
                onClick={() => setIdx((i) => (i - 1 + items.length) % items.length)}
              >
                ‹
              </button>
            )}
            <div>
              <b>{current.name}</b>
              <br />
              <small style={{ color: 'var(--mut)' }}>{current.brand}</small>
              <br />
              <span className="stars">{stars}</span>
            </div>
            {items.length > 1 && (
              <button
                type="button"
                className="ar"
                aria-label="Next"
                onClick={() => setIdx((i) => (i + 1) % items.length)}
              >
                ›
              </button>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { useSite } from '../../context/SiteContext';
import BlogCard from '../../components/public/BlogCard';

export default function BlogsPage() {
  const { siteData } = useSite();
  const { blogs, config } = siteData;
  const [cat, setCat] = useState('All');
  const [query, setQuery] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = `Blog – SEO, Digital Marketing & Web Development Insights | ${config.companyName}`;
  }, [config.companyName]);

  const categories = ['All', ...Array.from(new Set(blogs.map((b) => b.category)))];
  const filtered = blogs.filter(
    (p) =>
      (cat === 'All' || p.category === cat) &&
      (p.title + ' ' + p.excerpt + ' ' + (p.keywords || []).join(' ')).toLowerCase().includes(query.toLowerCase())
  );

  return (
    <>
      <section className="pub-section" style={{ paddingBottom: 20 }}>
        <div className="wrap" style={{ textAlign: 'center' }}>
          <span className="hand" style={{ fontSize: 28 }}>fresh reads</span>
          <h1 style={{ fontSize: 'clamp(36px,5.5vw,64px)' }}>Insights, ideas &amp; inspiration</h1>
          <p className="lead" style={{ margin: '14px auto 28px' }}>
            Practical guides on SEO, performance marketing, AI and web development — written by the people who do the work.
          </p>
          <input
            className="bs"
            type="search"
            placeholder="Search articles…"
            aria-label="Search articles"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="chips">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                className={`chip ${cat === c ? 'on' : ''}`}
                onClick={() => setCat(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="pub-section" style={{ paddingTop: 10 }}>
        <div className="wrap">
          <div className="bl">
            {filtered.length ? (
              filtered.map((post) => <BlogCard key={post.id} post={post} />)
            ) : (
              <p style={{ gridColumn: '1/-1', textAlign: 'center', color: 'var(--mut)' }}>No articles found.</p>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

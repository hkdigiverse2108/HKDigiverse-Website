import { useEffect, useState } from 'react';
import { Link, useParams, Navigate } from 'react-router-dom';
import { useSite } from '../../context/SiteContext';
import { resolveMediaUrl } from '../../services/apiClient';
import BlogCard from '../../components/public/BlogCard';

export default function BlogDetailPage() {
  const { slug } = useParams();
  const { siteData } = useSite();
  const { blogs, config } = siteData;
  const [copied, setCopied] = useState(false);

  const post = blogs.find((b) => b.id === slug);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!post) return;
    document.title = `${post.title} | ${config.companyName}`;

    let descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) descMeta.content = post.excerpt;

    let kwMeta = document.querySelector('meta[name="keywords"]');
    if (!kwMeta) {
      kwMeta = document.createElement('meta');
      kwMeta.name = 'keywords';
      document.head.appendChild(kwMeta);
    }
    kwMeta.content = (post.keywords || []).join(', ');

    const oldLd = document.getElementById('blog-jsonld');
    if (oldLd) oldLd.remove();
    const ld = document.createElement('script');
    ld.id = 'blog-jsonld';
    ld.type = 'application/ld+json';
    ld.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: post.title,
      description: post.excerpt,
      datePublished: post.date,
      keywords: (post.keywords || []).join(', '),
      image: resolveMediaUrl(post.image),
      author: { '@type': 'Organization', name: config.companyName },
      publisher: { '@type': 'Organization', name: config.companyName },
    });
    document.head.appendChild(ld);

    return () => {
      const s = document.getElementById('blog-jsonld');
      if (s) s.remove();
    };
  }, [post, config.companyName]);

  if (!post) return <Navigate to="/blogs" replace />;

  const related = blogs.filter((b) => b.id !== post.id).slice(0, 3);
  const wordCount = (post.excerpt + ' ' + (post.sections || []).map((s) => s.body).join(' ')).length;
  const readTime = `${Math.max(3, Math.round(wordCount / 900))} min read`;

  const copyLink = () => {
    navigator.clipboard?.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <>
      <section className="pub-section" style={{ paddingTop: 36 }}>
        <div className="wrap">
          <nav className="crumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link> › <Link to="/blogs">Blogs</Link> › {post.category}
          </nav>

          <div className="hb">
            <img src={resolveMediaUrl(post.image)} alt={post.title} />
            <span>HariKrushn DigiVerse</span>
          </div>

          <article className="art glass">
            <h1>{post.title}</h1>
            <div className="meta">
              <b>{post.category}</b>
              <time dateTime={post.date}>{post.date}</time>
              <span>{readTime}</span>
            </div>

            <div className="share">
              <button type="button" onClick={copyLink}>
                {copied ? '✓ Copied' : '🔗 Copy link'}
              </button>
              <a
                target="_blank"
                rel="noopener noreferrer"
                href={`https://wa.me/?text=${encodeURIComponent(`${post.title} ${window.location.href}`)}`}
              >
                Share on WhatsApp
              </a>
            </div>

            <div className="toc">
              <b>In this article</b>
              <ol>
                {(post.sections || []).map((s, i) => (
                  <li key={i}>
                    <button
                      type="button"
                      onClick={() => document.getElementById(`sec-${i}`)?.scrollIntoView({ behavior: 'smooth' })}
                    >
                      {s.heading}
                    </button>
                  </li>
                ))}
              </ol>
            </div>

            <p><strong>{post.excerpt}</strong></p>

            {(post.sections || []).map((s, i) => (
              <div key={i}>
                <h2 id={`sec-${i}`}>{s.heading}</h2>
                <p>{s.body}</p>
              </div>
            ))}

            <div className="au">
              <i>HK</i>
              <div>
                <b>HariKrushn DigiVerse Team</b>
                <small>Digital marketing, development &amp; AI specialists</small>
              </div>
            </div>
          </article>

          <h2 style={{ textAlign: 'center', margin: '64px 0 28px' }}>Keep reading</h2>
          <div className="bl">
            {related.map((item) => (
              <BlogCard key={item.id} post={item} />
            ))}
          </div>
        </div>
      </section>

      <section className="pub-section" style={{ paddingTop: 10 }}>
        <div className="wrap">
          <div className="cb">
            <span className="hand" style={{ fontSize: 28, position: 'relative' }}>let’s grow together</span>
            <h2>Ready to put this into action?</h2>
            <p>Book a free call and we’ll show you where to start.</p>
            <div className="cta">
              <Link className="btn b2" to="/contact-us">Book your free consultation</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

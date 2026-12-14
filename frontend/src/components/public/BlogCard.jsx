import { Link } from 'react-router-dom';
import { resolveMediaUrl } from '../../services/apiClient';

export default function BlogCard({ post }) {
  return (
    <Link className="po glass" to={`/blogs/${post.id}`}>
      <div className="im">
        <img src={resolveMediaUrl(post.image)} alt={post.title} loading="lazy" />
      </div>
      <div className="bd">
        <small>{post.category} · {post.date}</small>
        <h3>{post.title}</h3>
        <p>{post.excerpt}</p>
        <span className="rm">Read more →</span>
      </div>
    </Link>
  );
}

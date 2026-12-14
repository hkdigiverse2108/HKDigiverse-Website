import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, Mail, ArrowRight, ShieldCheck, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';
import { resolveMediaUrl } from '../../services/apiClient';
import { Button } from '../../admin/ui';
import '../../styles/admin.css';

export default function AdminLoginPage() {
  const { login } = useAuth();
  const { siteData } = useSite();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }

    setLoading(true);
    try {
      await login(email.trim(), password);
      toast.success('Welcome back!');
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid credentials or backend API unavailable.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-scope">
      <div className="adm-login-wrap">
        <motion.div
          className="adm-login-card"
          initial={{ opacity: 0, y: 14, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <img
              src={resolveMediaUrl(siteData.config.logoHeader)}
              alt="HK DigiVerse"
              style={{ width: 44, height: 44, objectFit: 'contain' }}
            />
            <div>
              <h2 style={{ margin: 0, fontFamily: "'Bricolage Grotesque', sans-serif", fontSize: 22 }}>
                Admin Portal
              </h2>
              <small style={{ color: 'var(--adm-text-mut)' }}>HariKrushn DigiVerse LLP</small>
            </div>
          </div>
{/* 
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '8px 12px',
              borderRadius: 10,
              background: '#f5f6f1',
              fontSize: 12.5,
              color: '#4b5a70',
              marginBottom: 18,
            }}
          >
            <ShieldCheck size={16} color="#7f9f22" />
            <span>Backend-verified JWT + Redis session security</span>
          </div> */}

          {error && (
            <div
              role="alert"
              style={{
                padding: '10px 12px',
                borderRadius: 10,
                background: 'var(--adm-error-bg)',
                color: 'var(--adm-error-fg)',
                fontSize: 13,
                marginBottom: 14,
              }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="adm-field">
              <label className="adm-label" htmlFor="adm-login-email">Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: 12, top: 12, color: '#7c8aa0' }} />
                <input
                  id="adm-login-email"
                  type="email"
                  className="adm-input"
                  style={{ paddingLeft: 38 }}
                  placeholder="admin@harikrushndigiverse.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="adm-field">
              <label className="adm-label" htmlFor="adm-login-pass">Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{ position: 'absolute', left: 12, top: 12, color: '#7c8aa0' }} />
                <input
                  id="adm-login-pass"
                  type={showPassword ? 'text' : 'password'}
                  className="adm-input"
                  style={{ paddingLeft: 38, paddingRight: 40 }}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  style={{
                    position: 'absolute',
                    right: 10,
                    top: 10,
                    border: 0,
                    background: 'transparent',
                    cursor: 'pointer',
                    color: '#5d6b80',
                    display: 'grid',
                    placeItems: 'center',
                    padding: 2,
                  }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <Button type="submit" variant="primary" style={{ width: '100%', marginTop: 8, padding: '11px 16px' }} disabled={loading}>
              {loading ? 'Verifying…' : 'Sign In'}
              <ArrowRight size={16} />
            </Button>
          </form>

          <div style={{ textAlign: 'center', marginTop: 18, fontSize: 13 }}>
            <Link to="/" style={{ color: 'var(--adm-text-mut)', textDecoration: 'underline' }}>
              ← Back to Public Website
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

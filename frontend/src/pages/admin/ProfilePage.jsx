import { useState, useEffect } from 'react';
import { User, Lock, Save, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/apiClient';
import { Badge, Button, Card, Input, PageHeader } from '../../admin/ui';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();

  const [profile, setProfile] = useState({ name: user?.name || '', email: user?.email || '' });
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwords, setPasswords] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [pwError, setPwError] = useState('');
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    if (user) {
      setProfile({ name: user.name || '', email: user.email || '' });
    }
  }, [user]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (profile.name.trim().length < 2) {
      toast.error('Name must be at least 2 characters');
      return;
    }
    setSavingProfile(true);
    try {
      const res = await api.put('/auth/profile', {
        name: profile.name.trim(),
        email: profile.email.trim(),
      });
      if (res?.user) {
        updateUser(res.user);
      }
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(err.message || 'Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPwError('');

    if (!passwords.oldPassword) {
      setPwError('Please enter your old password.');
      return;
    }
    if (passwords.newPassword.length < 6) {
      setPwError('New password must be at least 6 characters.');
      return;
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      setPwError('New password and confirm password do not match.');
      return;
    }

    setSavingPw(true);
    try {
      await api.put('/auth/password', {
        old_password: passwords.oldPassword,
        new_password: passwords.newPassword,
      });
      setPasswords({ oldPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Password changed successfully');
    } catch (err) {
      setPwError(err.message || 'Failed to change password');
      toast.error(err.message || 'Failed to change password');
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="My Profile & Security"
        description="Update your admin name, login email, and account password."
      />

      <div className="adm-bento-2" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <Card title="Profile Details">
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid var(--adm-border)' }}>
            <div
              style={{
                width: 54,
                height: 54,
                borderRadius: '50%',
                background: 'var(--adm-navy)',
                color: 'var(--adm-lime)',
                display: 'grid',
                placeItems: 'center',
                fontWeight: 800,
                fontSize: 20,
                flexShrink: 0,
              }}
            >
              {(profile.name || 'A')[0].toUpperCase()}
            </div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 700 }}>{profile.name || 'Admin'}</div>
              <div style={{ fontSize: 13, color: 'var(--adm-text-mut)', marginBottom: 4 }}>{profile.email}</div>
              <Badge tone="success"><ShieldCheck size={12} /> {user?.role || 'admin'}</Badge>
            </div>
          </div>

          <form onSubmit={handleProfileSubmit}>
            <Input
              label="Full Name"
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              placeholder="Enter your name"
              required
            />
            <Input
              label="Login Email"
              type="email"
              value={profile.email}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              placeholder="admin@harikrushndigiverse.com"
              required
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
              <Button type="submit" variant="primary" disabled={savingProfile}>
                <Save size={15} /> {savingProfile ? 'Saving…' : 'Save Profile'}
              </Button>
            </div>
          </form>
        </Card>

        <Card title="Change Password">
          <form onSubmit={handlePasswordSubmit}>
            {pwError && (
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
                {pwError}
              </div>
            )}

            <div className="adm-field">
              <label className="adm-label" htmlFor="old-pw">Old Password *</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="old-pw"
                  type={showOld ? 'text' : 'password'}
                  className="adm-input"
                  style={{ paddingRight: 40 }}
                  placeholder="Enter current password"
                  value={passwords.oldPassword}
                  onChange={(e) => setPasswords({ ...passwords, oldPassword: e.target.value })}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowOld((s) => !s)}
                  aria-label={showOld ? 'Hide old password' : 'Show old password'}
                  style={{ position: 'absolute', right: 10, top: 10, border: 0, background: 'transparent', cursor: 'pointer', color: 'var(--adm-text-mut)' }}
                >
                  {showOld ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="adm-field">
              <label className="adm-label" htmlFor="new-pw">New Password *</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="new-pw"
                  type={showNew ? 'text' : 'password'}
                  className="adm-input"
                  style={{ paddingRight: 40 }}
                  placeholder="Minimum 6 characters"
                  value={passwords.newPassword}
                  onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowNew((s) => !s)}
                  aria-label={showNew ? 'Hide new password' : 'Show new password'}
                  style={{ position: 'absolute', right: 10, top: 10, border: 0, background: 'transparent', cursor: 'pointer', color: 'var(--adm-text-mut)' }}
                >
                  {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="adm-field">
              <label className="adm-label" htmlFor="confirm-pw">Confirm New Password *</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="confirm-pw"
                  type={showConfirm ? 'text' : 'password'}
                  className="adm-input"
                  style={{ paddingRight: 40 }}
                  placeholder="Re-enter new password"
                  value={passwords.confirmPassword}
                  onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((s) => !s)}
                  aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                  style={{ position: 'absolute', right: 10, top: 10, border: 0, background: 'transparent', cursor: 'pointer', color: 'var(--adm-text-mut)' }}
                >
                  {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
              <Button type="submit" variant="lime" disabled={savingPw}>
                <Lock size={15} /> {savingPw ? 'Updating…' : 'Update Password'}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { Save, Globe, Sparkles, BarChart3, Share2, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useSite } from '../../context/SiteContext';
import { api } from '../../services/apiClient';
import SocialIcon, { SOCIAL_ICON_OPTIONS, normalizeSocialKey } from '../../components/common/SocialIcon';
import { Button, Card, IconButton, ImagePicker, Input, PageHeader, Select, Tabs, Textarea } from '../../admin/ui';

export default function SettingsPage() {
  const { siteData, updateSection, refreshSiteData } = useSite();
  const [tab, setTab] = useState('brand');
  const [config, setConfig] = useState(siteData.config);
  const [hero, setHero] = useState(siteData.hero);
  const [stats, setStats] = useState(siteData.stats);
  const [contact, setContact] = useState(siteData.contact);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!dirty) {
      setConfig(siteData.config);
      setHero(siteData.hero);
      setStats(siteData.stats);
      setContact(siteData.contact);
    }
  }, [siteData, dirty]);

  const markDirty = () => {
    if (!dirty) setDirty(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/admin/settings', { config, hero, stats, contact });
      updateSection('config', config);
      updateSection('hero', hero);
      updateSection('stats', stats);
      updateSection('contact', contact);
      await refreshSiteData();
      setDirty(false);
      toast.success('Site settings saved');
    } catch (err) {
      toast.error(err.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave}>
      <PageHeader
        title="Site Settings"
        description="Manage logos, hero copy, dynamic stats, contact info, and footer social links."
        action={
          <Tabs
            value={tab}
            onChange={setTab}
            items={[
              { value: 'brand', label: 'Brand & Contact', icon: Globe },
              { value: 'hero', label: 'Hero & Footer', icon: Sparkles },
              { value: 'stats', label: 'Stats Numbers', icon: BarChart3 },
              { value: 'social', label: 'Social Links', icon: Share2 },
            ]}
          />
        }
      />

      {tab === 'brand' && (
        <div style={{ display: 'grid', gap: 18 }}>
          <Card title="Logos & Visual Identity">
            <div className="adm-form-grid">
              <ImagePicker
                label="Header Logo"
                helper="Recommended transparent PNG/SVG"
                folder="settings"
                value={config.logoHeader}
                contain
                onChange={(url) => { setConfig({ ...config, logoHeader: url }); markDirty(); }}
              />
              <ImagePicker
                label="Footer Logo"
                helper="Displayed on dark navy footer"
                folder="settings"
                previewBg="#14294a"
                value={config.logoFooter}
                contain
                onChange={(url) => { setConfig({ ...config, logoFooter: url }); markDirty(); }}
              />
              <ImagePicker
                label="Contact Page Team Photo"
                helper="Displayed in the Contact Us sidebar"
                folder="team"
                value={contact.teamPhoto}
                onChange={(url) => { setContact({ ...contact, teamPhoto: url }); markDirty(); }}
              />
            </div>
          </Card>

          <Card title="Contact & Business Details">
            <div className="adm-form-grid">
              <Input
                label="Phone Display"
                value={config.phoneDisplay}
                onChange={(e) => { setConfig({ ...config, phoneDisplay: e.target.value }); markDirty(); }}
              />
              <Input
                label="WhatsApp Number (with 91)"
                helper="Used for all WhatsApp CTAs across the site"
                value={config.waNumber}
                onChange={(e) => { setConfig({ ...config, waNumber: e.target.value }); markDirty(); }}
              />
              <Input
                label="Office Address"
                value={contact.address}
                onChange={(e) => { setContact({ ...contact, address: e.target.value }); markDirty(); }}
              />
              <Input
                label="Contact Email"
                type="email"
                value={contact.email}
                onChange={(e) => { setContact({ ...contact, email: e.target.value }); markDirty(); }}
              />
              <Input
                label="Working Hours"
                value={contact.workingHours}
                onChange={(e) => { setContact({ ...contact, workingHours: e.target.value }); markDirty(); }}
              />
              <Input
                label="Google Maps Link"
                value={contact.mapLink}
                onChange={(e) => { setContact({ ...contact, mapLink: e.target.value }); markDirty(); }}
              />
            </div>
          </Card>
        </div>
      )}

      {tab === 'hero' && (
        <Card title="Hero Section & Footer Copy">
          <div className="adm-form-grid">
            <Input
              label="Tagline Pill"
              value={hero.tagline}
              maxLength={60}
              showCount
              onChange={(e) => { setHero({ ...hero, tagline: e.target.value }); markDirty(); }}
            />
            <Input
              label="Rotational Lines (comma-separated)"
              helper="Cycles automatically in the hero headline"
              value={(hero.rotationalLines || []).join(', ')}
              onChange={(e) => {
                setHero({
                  ...hero,
                  rotationalLines: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                });
                markDirty();
              }}
            />
            <Input
              label="Headline Line 1"
              value={hero.headlineLine1 || ''}
              onChange={(e) => { setHero({ ...hero, headlineLine1: e.target.value }); markDirty(); }}
            />
            <Input
              label="Headline Highlight Word"
              value={hero.headlineHighlight || ''}
              onChange={(e) => { setHero({ ...hero, headlineHighlight: e.target.value }); markDirty(); }}
            />
          </div>

          <Textarea
            label="Hero Description"
            value={hero.description}
            maxLength={240}
            showCount
            onChange={(e) => { setHero({ ...hero, description: e.target.value }); markDirty(); }}
          />

          <Textarea
            label="Footer Description"
            value={config.footerDescription || ''}
            maxLength={200}
            showCount
            onChange={(e) => { setConfig({ ...config, footerDescription: e.target.value }); markDirty(); }}
          />
        </Card>
      )}

      {tab === 'stats' && (
        <Card title="Dynamic Stats Numbers">
          <div className="adm-form-grid">
            {stats.map((st, idx) => (
              <div key={st.id} style={{ display: 'grid', gridTemplateColumns: '110px 1fr', gap: 10 }}>
                <Input
                  label="Number"
                  type="number"
                  value={st.n}
                  onChange={(e) => {
                    const next = [...stats];
                    next[idx] = { ...st, n: Number(e.target.value) };
                    setStats(next);
                    markDirty();
                  }}
                />
                <Input
                  label="Label"
                  value={st.label}
                  onChange={(e) => {
                    const next = [...stats];
                    next[idx] = { ...st, label: e.target.value };
                    setStats(next);
                    markDirty();
                  }}
                />
              </div>
            ))}
          </div>
        </Card>
      )}

      {tab === 'social' && (
        <Card
          title="Footer & Contact Social Media Links"
          action={
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setContact({
                  ...contact,
                  socials: [...(contact.socials || []), { label: 'Instagram', short: 'instagram', url: 'https://instagram.com' }],
                });
                markDirty();
              }}
            >
              <Plus size={14} /> Add Social Link
            </Button>
          }
        >
          {(contact.socials || []).map((soc, idx) => {
            const iconKey = normalizeSocialKey(soc.short || soc.label);
            return (
              <div key={idx} style={{ display: 'grid', gridTemplateColumns: '44px 160px 1fr 1.4fr auto', gap: 10, alignItems: 'end', marginBottom: 10 }}>
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    background: 'var(--adm-navy)',
                    color: 'var(--adm-lime)',
                    display: 'grid',
                    placeItems: 'center',
                    marginBottom: 14,
                  }}
                  title={soc.label}
                >
                  <SocialIcon icon={iconKey} size={18} />
                </div>
                <Select
                  label={idx === 0 ? 'Icon' : undefined}
                  value={iconKey}
                  options={SOCIAL_ICON_OPTIONS}
                  onChange={(e) => {
                    const next = [...contact.socials];
                    const selected = SOCIAL_ICON_OPTIONS.find((o) => o.value === e.target.value);
                    next[idx] = { ...soc, short: e.target.value, label: selected?.label || soc.label };
                    setContact({ ...contact, socials: next });
                    markDirty();
                  }}
                />
                <Input
                  label={idx === 0 ? 'Platform' : undefined}
                  value={soc.label}
                  onChange={(e) => {
                    const next = [...contact.socials];
                    next[idx] = { ...soc, label: e.target.value };
                    setContact({ ...contact, socials: next });
                    markDirty();
                  }}
                />
                <Input
                  label={idx === 0 ? 'Profile URL' : undefined}
                  value={soc.url}
                  onChange={(e) => {
                    const next = [...contact.socials];
                    next[idx] = { ...soc, url: e.target.value };
                    setContact({ ...contact, socials: next });
                    markDirty();
                  }}
                />
                <IconButton
                  variant="danger"
                  style={{ marginBottom: 14 }}
                  aria-label="Remove social link"
                  onClick={() => {
                    setContact({ ...contact, socials: contact.socials.filter((_, i) => i !== idx) });
                    markDirty();
                  }}
                >
                  <Trash2 size={14} />
                </IconButton>
              </div>
            );
          })}
        </Card>
      )}

      <div className="adm-sticky-bar">
        <span style={{ fontSize: 13.5, fontWeight: 500 }}>
          {dirty ? '● You have unsaved changes' : 'All settings synced'}
        </span>
        <Button type="submit" variant="lime" disabled={saving}>
          <Save size={15} /> {saving ? 'Saving…' : 'Save All Settings'}
        </Button>
      </div>
    </form>
  );
}

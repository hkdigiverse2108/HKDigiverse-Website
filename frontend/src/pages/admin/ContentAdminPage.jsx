import { useState, useEffect } from 'react';
import { Plus, Trash2, Save, HelpCircle, Users, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';
import { useSite } from '../../context/SiteContext';
import { api } from '../../services/apiClient';
import { Button, Card, ConfirmDialog, IconButton, ImagePicker, Input, PageHeader, Switch, Tabs, Textarea } from '../../admin/ui';

export default function ContentAdminPage() {
  const { siteData, updateSection, refreshSiteData } = useSite();
  const [tab, setTab] = useState('faqs');
  const [faqs, setFaqs] = useState(siteData.faqs);
  const [about, setAbout] = useState(siteData.about);
  const [caseStudies, setCaseStudies] = useState(siteData.caseStudies);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    setFaqs(siteData.faqs);
    setAbout(siteData.about);
    setCaseStudies(siteData.caseStudies);
  }, [siteData.faqs, siteData.about, siteData.caseStudies]);

  const saveAll = async () => {
    try {
      await api.put('/admin/content', { faqs, about, caseStudies });
      updateSection('faqs', faqs);
      updateSection('about', about);
      updateSection('caseStudies', caseStudies);
      await refreshSiteData();
      toast.success('Content updated');
    } catch (err) {
      toast.error(err.message || 'Failed to save content');
    }
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.type === 'faq') setFaqs((p) => p.filter((x) => x.id !== deleteTarget.id));
    if (deleteTarget.type === 'about') setAbout((p) => p.filter((x) => x.id !== deleteTarget.id));
    if (deleteTarget.type === 'cs') setCaseStudies((p) => p.filter((x) => x.id !== deleteTarget.id));
    setDeleteTarget(null);
    toast.success('Item deleted');
  };

  return (
    <div>
      <PageHeader
        title="FAQs, About Us & Case Studies"
        description="Manage homepage/footer FAQs, alternating About Us stories, and client case study metrics."
        action={
          <Button variant="primary" onClick={saveAll}>
            <Save size={15} /> Save All Changes
          </Button>
        }
      />

      <Card
        title={
          <Tabs
            value={tab}
            onChange={setTab}
            items={[
              { value: 'faqs', label: 'FAQs', icon: HelpCircle, count: faqs.length },
              { value: 'about', label: 'About Us', icon: Users, count: about.length },
              { value: 'cs', label: 'Case Studies', icon: TrendingUp, count: caseStudies.length },
            ]}
          />
        }
      >
        {tab === 'faqs' && (
          <div style={{ display: 'grid', gap: 14 }}>
            {faqs.map((f, idx) => (
              <div key={f.id} style={{ padding: 16, borderRadius: 12, border: '1px solid var(--adm-border)', background: 'var(--adm-surface-2)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, marginBottom: 10 }}>
                  <input
                    className="adm-input"
                    value={f.question}
                    onChange={(e) => { const n = [...faqs]; n[idx] = { ...f, question: e.target.value }; setFaqs(n); }}
                    placeholder="Question"
                  />
                  <IconButton variant="danger" onClick={() => setDeleteTarget({ type: 'faq', id: f.id })} aria-label="Delete FAQ">
                    <Trash2 size={14} />
                  </IconButton>
                </div>
                <Textarea
                  rows={2}
                  value={f.answer}
                  onChange={(e) => { const n = [...faqs]; n[idx] = { ...f, answer: e.target.value }; setFaqs(n); }}
                  placeholder="Answer"
                />
                <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
                  <Switch
                    label="Show on Home Page"
                    checked={!!f.showOnHome}
                    onChange={(val) => { const n = [...faqs]; n[idx] = { ...f, showOnHome: val }; setFaqs(n); }}
                  />
                  <Switch
                    label="Show in Footer"
                    checked={!!f.showInFooter}
                    onChange={(val) => { const n = [...faqs]; n[idx] = { ...f, showInFooter: val }; setFaqs(n); }}
                  />
                </div>
              </div>
            ))}
            <div>
              <Button variant="secondary" onClick={() => setFaqs([...faqs, { id: `fq-${Date.now()}`, question: '', answer: '', showOnHome: true, showInFooter: false }])}>
                <Plus size={15} /> Add FAQ
              </Button>
            </div>
          </div>
        )}

        {tab === 'about' && (
          <div style={{ display: 'grid', gap: 16 }}>
            {about.map((a, idx) => (
              <div key={a.id} style={{ padding: 16, borderRadius: 12, border: '1px solid var(--adm-border)', background: 'var(--adm-surface-2)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <b style={{ fontSize: 13.5 }}>Section #{idx + 1} ({idx % 2 === 0 ? 'Image Left' : 'Image Right'})</b>
                  <IconButton variant="danger" onClick={() => setDeleteTarget({ type: 'about', id: a.id })} aria-label="Delete section">
                    <Trash2 size={14} />
                  </IconButton>
                </div>
                <div className="adm-form-grid">
                  <Input label="Subtitle" value={a.subtitle} onChange={(e) => { const n = [...about]; n[idx] = { ...a, subtitle: e.target.value }; setAbout(n); }} />
                  <Input label="Title" value={a.title} onChange={(e) => { const n = [...about]; n[idx] = { ...a, title: e.target.value }; setAbout(n); }} />
                </div>
                <ImagePicker
                  label="Section Photo"
                  folder="about"
                  value={a.photo}
                  onChange={(url) => { const n = [...about]; n[idx] = { ...a, photo: url }; setAbout(n); }}
                />
                <Textarea
                  label="Description (separate paragraphs with a blank line)"
                  rows={3}
                  value={(a.description || []).join('\n\n')}
                  onChange={(e) => { const n = [...about]; n[idx] = { ...a, description: e.target.value.split('\n\n') }; setAbout(n); }}
                />
              </div>
            ))}
            <div>
              <Button variant="secondary" onClick={() => setAbout([...about, { id: `ab-${Date.now()}`, photo: '/assets/about-team.jpg', subtitle: 'our story', title: 'New Section', description: ['Add description here.'] }])}>
                <Plus size={15} /> Add About Section
              </Button>
            </div>
          </div>
        )}

        {tab === 'cs' && (
          <div style={{ display: 'grid', gap: 16 }}>
            {caseStudies.map((cs, idx) => (
              <div key={cs.id} style={{ padding: 16, borderRadius: 12, border: '1px solid var(--adm-border)', background: 'var(--adm-surface-2)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, marginBottom: 10 }}>
                  <input
                    className="adm-input"
                    value={cs.title}
                    onChange={(e) => { const n = [...caseStudies]; n[idx] = { ...cs, title: e.target.value }; setCaseStudies(n); }}
                  />
                  <IconButton variant="danger" onClick={() => setDeleteTarget({ type: 'cs', id: cs.id })} aria-label="Delete case study">
                    <Trash2 size={14} />
                  </IconButton>
                </div>
                <div className="adm-form-grid">
                  <Input
                    label="Chart Series (comma-separated)"
                    value={(cs.chartData || []).join(', ')}
                    onChange={(e) => {
                      const pts = e.target.value.split(',').map((v) => Number(v.trim())).filter((v) => !Number.isNaN(v));
                      const n = [...caseStudies]; n[idx] = { ...cs, chartData: pts }; setCaseStudies(n);
                    }}
                  />
                  <Input
                    label="About the Brand"
                    value={cs.about}
                    onChange={(e) => { const n = [...caseStudies]; n[idx] = { ...cs, about: e.target.value }; setCaseStudies(n); }}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10 }}>
                  {(cs.metrics || []).map((m, mi) => (
                    <div key={mi} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                      <input
                        className="adm-input"
                        placeholder="Label"
                        value={m.label}
                        onChange={(e) => {
                          const n = [...caseStudies];
                          const metrics = [...(cs.metrics || [])];
                          metrics[mi] = { ...m, label: e.target.value };
                          n[idx] = { ...cs, metrics };
                          setCaseStudies(n);
                        }}
                      />
                      <input
                        className="adm-input"
                        placeholder="Value"
                        value={m.value}
                        onChange={(e) => {
                          const n = [...caseStudies];
                          const metrics = [...(cs.metrics || [])];
                          metrics[mi] = { ...m, value: e.target.value };
                          n[idx] = { ...cs, metrics };
                          setCaseStudies(n);
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
            <div>
              <Button variant="secondary" onClick={() => setCaseStudies([...caseStudies, { id: `cs-${Date.now()}`, title: 'New Case Study', problems: ['Problem 1'], about: 'Brand overview', growth: ['Growth result 1'], metrics: [{ label: 'Revenue', value: '₹1 Cr' }, { label: 'ROAS', value: '4.0×' }, { label: 'Orders', value: '5,000+' }], chartData: [15, 28, 42, 60, 80, 95] }])}>
                <Plus size={15} /> Add Case Study
              </Button>
            </div>
          </div>
        )}
      </Card>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Confirm Delete"
        message="Are you sure you want to delete this content item?"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

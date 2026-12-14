import { useState, useEffect } from 'react';
import { Plus, Edit3, Trash2, MessageSquareQuote, Video } from 'lucide-react';
import { toast } from 'sonner';
import { useSite } from '../../context/SiteContext';
import { api, resolveMediaUrl } from '../../services/apiClient';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  DataTable,
  EmptyState,
  IconButton,
  ImagePicker,
  Input,
  Modal,
  PageHeader,
  Select,
  Switch,
  Tabs,
  Textarea,
} from '../../admin/ui';

export default function TestimonialsReelsPage() {
  const { siteData, updateSection, refreshSiteData } = useSite();
  const [tab, setTab] = useState('testimonials');
  const [testimonials, setTestimonials] = useState(siteData.testimonials);
  const [reels, setReels] = useState(siteData.reels);

  const [editTest, setEditTest] = useState(null);
  const [editReel, setEditReel] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    setTestimonials(siteData.testimonials);
    setReels(siteData.reels);
  }, [siteData.testimonials, siteData.reels]);

  const saveTestimonial = async (e) => {
    e.preventDefault();
    const exists = testimonials.some((t) => t.id === editTest.id);
    const next = exists ? testimonials.map((t) => (t.id === editTest.id ? editTest : t)) : [editTest, ...testimonials];
    try {
      await api.put('/admin/testimonials', { testimonials: next });
      setTestimonials(next);
      updateSection('testimonials', next);
      await refreshSiteData();
      toast.success('Testimonial saved');
      setEditTest(null);
    } catch (err) {
      toast.error(err.message || 'Failed to save testimonial');
    }
  };

  const saveReel = async (e) => {
    e.preventDefault();
    const exists = reels.some((r) => r.id === editReel.id);
    const next = exists ? reels.map((r) => (r.id === editReel.id ? editReel : r)) : [editReel, ...reels];
    try {
      await api.put('/admin/reels', { reels: next });
      setReels(next);
      updateSection('reels', next);
      await refreshSiteData();
      toast.success('Reel saved');
      setEditReel(null);
    } catch (err) {
      toast.error(err.message || 'Failed to save reel');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      if (deleteTarget.type === 'testimonial') {
        const next = testimonials.filter((t) => t.id !== deleteTarget.item.id);
        await api.put('/admin/testimonials', { testimonials: next });
        setTestimonials(next);
        updateSection('testimonials', next);
      } else {
        const next = reels.filter((r) => r.id !== deleteTarget.item.id);
        await api.put('/admin/reels', { reels: next });
        setReels(next);
        updateSection('reels', next);
      }
      await refreshSiteData();
      setDeleteTarget(null);
      toast.success('Deleted');
    } catch (err) {
      toast.error(err.message || 'Failed to delete');
    }
  };

  const columns = [
    { key: 'name', header: 'Client', render: (t) => <b>{t.name}</b> },
    { key: 'brand', header: 'Brand', render: (t) => t.brand },
    { key: 'rating', header: 'Rating', render: (t) => <span style={{ color: '#7f9f22' }}>{'★'.repeat(t.rating || 5)}</span> },
    { key: 'home', header: 'Home Page', render: (t) => <Badge tone={t.showOnHome ? 'success' : 'neutral'}>{t.showOnHome ? 'Shown' : 'Hidden'}</Badge> },
    {
      key: 'actions',
      header: 'Actions',
      render: (t) => (
        <div style={{ display: 'flex', gap: 6 }}>
          <IconButton onClick={() => setEditTest({ ...t })} aria-label="Edit"><Edit3 size={14} /></IconButton>
          <IconButton variant="danger" onClick={() => setDeleteTarget({ type: 'testimonial', item: t })} aria-label="Delete"><Trash2 size={14} /></IconButton>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Testimonials & Video Reels"
        description="Manage client reviews and YouTube Shorts video testimonials."
        action={
          tab === 'testimonials' ? (
            <Button variant="primary" onClick={() => setEditTest({ id: `t-${Date.now()}`, name: '', brand: '', rating: 5, quote: '', showOnHome: true })}>
              <Plus size={15} /> Add Testimonial
            </Button>
          ) : (
            <Button variant="primary" onClick={() => setEditReel({ id: `r-${Date.now()}`, clientName: '', companyName: '', youtubeUrl: '', thumbnail: '/assets/reels/reel-1.svg' })}>
              <Plus size={15} /> Add Video Reel
            </Button>
          )
        }
      />

      <Card
        title={
          <Tabs
            value={tab}
            onChange={setTab}
            items={[
              { value: 'testimonials', label: 'Text Testimonials', icon: MessageSquareQuote, count: testimonials.length },
              { value: 'reels', label: 'Video Reels', icon: Video, count: reels.length },
            ]}
          />
        }
      >
        {tab === 'testimonials' ? (
          <DataTable columns={columns} data={testimonials} emptyTitle="No testimonials yet" />
        ) : reels.length === 0 ? (
          <EmptyState icon={Video} title="No video reels yet" description="Add YouTube Shorts client video testimonials." />
        ) : (
          <div className="adm-media-grid">
            {reels.map((r) => (
              <div key={r.id} className="adm-media-card" style={{ padding: 12 }}>
                <img src={resolveMediaUrl(r.thumbnail)} alt={r.clientName} style={{ width: '100%', aspectRatio: '9/14', objectFit: 'cover', borderRadius: 10, marginBottom: 10 }} />
                <b style={{ display: 'block', fontSize: 14 }}>{r.clientName}</b>
                <div style={{ fontSize: 12, color: 'var(--adm-text-mut)', marginBottom: 10 }}>{r.companyName}</div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <IconButton onClick={() => setEditReel({ ...r })} aria-label="Edit reel"><Edit3 size={14} /></IconButton>
                  <IconButton variant="danger" onClick={() => setDeleteTarget({ type: 'reel', item: r })} aria-label="Delete reel"><Trash2 size={14} /></IconButton>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Modal open={!!editTest} title="Testimonial" onClose={() => setEditTest(null)}>
        {editTest && (
          <form onSubmit={saveTestimonial}>
            <div className="adm-form-grid">
              <Input label="Person Name" value={editTest.name} onChange={(e) => setEditTest({ ...editTest, name: e.target.value })} required />
              <Input label="Brand / Company" value={editTest.brand} onChange={(e) => setEditTest({ ...editTest, brand: e.target.value })} required />
              <Select
                label="Rating (1–5)"
                value={editTest.rating}
                options={[5, 4, 3, 2, 1].map((n) => ({ value: n, label: `${n} Stars` }))}
                onChange={(e) => setEditTest({ ...editTest, rating: Number(e.target.value) })}
              />
              <div className="adm-field" style={{ justifyContent: 'center', paddingTop: 18 }}>
                <Switch label="Show on Home Page (max 10)" checked={!!editTest.showOnHome} onChange={(val) => setEditTest({ ...editTest, showOnHome: val })} />
              </div>
            </div>
            <Textarea label="Review Quote" value={editTest.quote} onChange={(e) => setEditTest({ ...editTest, quote: e.target.value })} required />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <Button variant="secondary" onClick={() => setEditTest(null)}>Cancel</Button>
              <Button type="submit" variant="primary">Save</Button>
            </div>
          </form>
        )}
      </Modal>

      <Modal open={!!editReel} title="Client Video Reel (YouTube Shorts / Instagram)" onClose={() => setEditReel(null)}>
        {editReel && (
          <form onSubmit={saveReel}>
            <div className="adm-form-grid">
              <Input label="Client Name" value={editReel.clientName} onChange={(e) => setEditReel({ ...editReel, clientName: e.target.value })} required />
              <Input label="Company Name" value={editReel.companyName} onChange={(e) => setEditReel({ ...editReel, companyName: e.target.value })} required />
            </div>
            <Input
              label="YouTube Shorts / Instagram Reel URL"
              placeholder="https://www.youtube.com/shorts/... or https://www.instagram.com/reel/..."
              value={editReel.youtubeUrl}
              onChange={(e) => setEditReel({ ...editReel, youtubeUrl: e.target.value })}
              required
            />
            <ImagePicker
              label="Thumbnail Image"
              folder="reels"
              value={editReel.thumbnail}
              onChange={(url) => setEditReel({ ...editReel, thumbnail: url })}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <Button variant="secondary" onClick={() => setEditReel(null)}>Cancel</Button>
              <Button type="submit" variant="primary">Save Reel</Button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Confirm Delete"
        message="Are you sure you want to remove this item?"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

import { useState, useEffect } from 'react';
import { Plus, Edit3, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useSite } from '../../context/SiteContext';
import { api, resolveMediaUrl } from '../../services/apiClient';
import CommonDatePicker from '../../components/common/CommonDatePicker';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  DataTable,
  IconButton,
  ImagePicker,
  Input,
  Modal,
  PageHeader,
  Textarea,
} from '../../admin/ui';

export default function BlogsAdminPage() {
  const { siteData, updateSection, refreshSiteData } = useSite();
  const [blogs, setBlogs] = useState(siteData.blogs);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    setBlogs(siteData.blogs);
  }, [siteData.blogs]);

  const openNew = () =>
    setEditing({
      id: `blog-${Date.now()}`,
      category: 'SEO',
      date: new Date().toISOString().slice(0, 10),
      image: '/assets/blog-seo.jpg',
      title: '',
      subtitle: '',
      keywords: ['HariKrushn DigiVerse'],
      excerpt: '',
      sections: [{ heading: '', body: '' }],
    });

  const saveBlog = async (e) => {
    e.preventDefault();
    const exists = blogs.some((b) => b.id === editing.id);
    const next = exists ? blogs.map((b) => (b.id === editing.id ? editing : b)) : [editing, ...blogs];
    try {
      await api.put('/admin/blogs', { blogs: next });
      setBlogs(next);
      updateSection('blogs', next);
      await refreshSiteData();
      toast.success('SEO Blog saved');
      setEditing(null);
    } catch (err) {
      toast.error(err.message || 'Failed to save blog');
    }
  };

  const handleDelete = async () => {
    const next = blogs.filter((b) => b.id !== deleteTarget.id);
    try {
      await api.put('/admin/blogs', { blogs: next });
      setBlogs(next);
      updateSection('blogs', next);
      await refreshSiteData();
      setDeleteTarget(null);
      toast.success('Blog deleted');
    } catch (err) {
      toast.error(err.message || 'Failed to delete blog');
    }
  };

  const columns = [
    {
      key: 'image',
      header: 'Cover',
      render: (b) => <img src={resolveMediaUrl(b.image)} alt={b.title} style={{ width: 64, height: 42, objectFit: 'cover', borderRadius: 8 }} />,
    },
    {
      key: 'title',
      header: 'Title & Keywords',
      render: (b) => (
        <div>
          <b>{b.title}</b>
          <div style={{ fontSize: 11.5, color: 'var(--adm-text-mut)' }}>{(b.keywords || []).join(', ')}</div>
        </div>
      ),
    },
    { key: 'category', header: 'Category', render: (b) => <Badge tone="info">{b.category}</Badge> },
    { key: 'date', header: 'Date', render: (b) => b.date },
    {
      key: 'actions',
      header: 'Actions',
      render: (b) => (
        <div style={{ display: 'flex', gap: 6 }}>
          <IconButton onClick={() => setEditing(JSON.parse(JSON.stringify(b)))} aria-label="Edit blog"><Edit3 size={14} /></IconButton>
          <IconButton variant="danger" onClick={() => setDeleteTarget(b)} aria-label="Delete blog"><Trash2 size={14} /></IconButton>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="SEO Blogs"
        description="Publish SEO-structured articles with meta keywords, cover images, and sections."
        action={
          <Button variant="primary" onClick={openNew}>
            <Plus size={15} /> New SEO Blog
          </Button>
        }
      />

      <Card>
        <DataTable columns={columns} data={blogs} emptyTitle="No blog articles yet" />
      </Card>

      <Modal open={!!editing} title="SEO Blog Editor" onClose={() => setEditing(null)} width={760}>
        {editing && (
          <form onSubmit={saveBlog}>
            <div className="adm-form-grid">
              <Input label="Title" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} required />
              <Input label="Category" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })} required />
              <div className="adm-field">
                <CommonDatePicker
                  label="Publish Date"
                  value={editing.date}
                  onChange={(d) => setEditing({ ...editing, date: d })}
                  showPresets={false}
                />
              </div>
              <ImagePicker
                label="Cover Image"
                folder="blogs"
                value={editing.image}
                onChange={(url) => setEditing({ ...editing, image: url })}
              />
            </div>

            <Input
              label="SEO Keywords (comma-separated)"
              value={(editing.keywords || []).join(', ')}
              onChange={(e) => setEditing({ ...editing, keywords: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })}
            />

            <Textarea
              label="Excerpt / Meta Description"
              rows={2}
              maxLength={220}
              showCount
              value={editing.excerpt}
              onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
              required
            />

            <div className="adm-field">
              <span className="adm-label">Article Sections</span>
              {(editing.sections || []).map((sec, idx) => (
                <div key={idx} style={{ padding: 12, borderRadius: 12, border: '1px solid var(--adm-border)', marginBottom: 10 }}>
                  <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                    <input
                      className="adm-input"
                      placeholder="Section Heading"
                      value={sec.heading}
                      onChange={(e) => {
                        const next = [...editing.sections];
                        next[idx] = { ...sec, heading: e.target.value };
                        setEditing({ ...editing, sections: next });
                      }}
                    />
                    <IconButton
                      variant="danger"
                      onClick={() => setEditing({ ...editing, sections: editing.sections.filter((_, i) => i !== idx) })}
                      aria-label="Remove section"
                    >
                      <Trash2 size={14} />
                    </IconButton>
                  </div>
                  <textarea
                    rows={2}
                    className="adm-textarea"
                    placeholder="Section content…"
                    value={sec.body}
                    onChange={(e) => {
                      const next = [...editing.sections];
                      next[idx] = { ...sec, body: e.target.value };
                      setEditing({ ...editing, sections: next });
                    }}
                  />
                </div>
              ))}
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setEditing({ ...editing, sections: [...(editing.sections || []), { heading: '', body: '' }] })}
              >
                <Plus size={14} /> Add Section
              </Button>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <Button variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
              <Button type="submit" variant="primary">Save Blog</Button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Blog Article?"
        message={`Permanently delete "${deleteTarget?.title}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

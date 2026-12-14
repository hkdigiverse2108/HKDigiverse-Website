import { useState, useEffect, useCallback } from 'react';
import { FolderOpen, Upload, Trash2, Search, Copy, Eye, Image as ImageIcon } from 'lucide-react';
import { toast } from 'sonner';
import { api, resolveMediaUrl } from '../../services/apiClient';
import { Button, Card, ConfirmDialog, EmptyState, IconButton, Modal, PageHeader, Skeleton, Tabs } from '../../admin/ui';

const FOLDERS = ['settings', 'about', 'services', 'clients', 'blogs', 'reels', 'team'];

function formatBytes(bytes) {
  if (!bytes) return 'Static asset';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(2)} MB`;
}

export default function MediaLibraryPage() {
  const [folder, setFolder] = useState('about');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [dragging, setDragging] = useState(false);
  const [previewItem, setPreviewItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.get(`/media?folder=${encodeURIComponent(folder)}`);
      setItems(Array.isArray(data?.items) ? data.items : []);
    } catch (err) {
      toast.error(err.message || 'Failed to load media from API');
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [folder]);

  useEffect(() => { load(); }, [load]);

  const uploadFiles = async (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    const fd = new FormData();
    fd.append('folder', folder);
    files.forEach((f) => fd.append('files', f));
    try {
      const res = await api.upload('/media/upload', fd);
      if (Array.isArray(res?.uploaded)) {
        setItems((prev) => [...res.uploaded, ...prev]);
        toast.success(`Uploaded ${res.uploaded.length} file(s) to ${folder}/`);
      }
    } catch (err) {
      toast.error(err.message || 'Start backend to persist uploads');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.del(`/media/${deleteTarget.id}`);
      setItems((prev) => prev.filter((x) => x.id !== deleteTarget.id));
      setDeleteTarget(null);
      toast.success('Image deleted');
    } catch (err) {
      toast.error(err.message || 'Failed to delete image');
    }
  };

  const copyUrl = (url) => {
    navigator.clipboard?.writeText(url);
    toast.success('Image URL copied');
  };

  const filtered = items.filter(
    (i) => i.folder === folder && i.filename.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div>
      <PageHeader
        title="Media Library"
        description="Upload, organize by folder, preview, and reuse images without base64 bloat."
        action={
          <label className="adm-btn adm-btn-primary">
            <Upload size={15} /> Upload to {folder}/
            <input type="file" accept="image/*" multiple hidden onChange={(e) => { uploadFiles(e.target.files); e.target.value = ''; }} />
          </label>
        }
      />

      <Card>
        <div className="adm-card-head">
          <Tabs
            value={folder}
            onChange={setFolder}
            items={FOLDERS.map((f) => ({ value: f, label: f, icon: FolderOpen }))}
          />
          <div style={{ position: 'relative', minWidth: 220 }}>
            <Search size={15} style={{ position: 'absolute', left: 11, top: 11, color: '#7c8aa0' }} />
            <input
              className="adm-input"
              style={{ paddingLeft: 34 }}
              placeholder="Search filename…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        <div
          className={`adm-dropzone ${dragging ? 'dragging' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            uploadFiles(e.dataTransfer.files);
          }}
        >
          <Upload size={22} color="#7f9f22" style={{ marginBottom: 6 }} />
          <div style={{ fontSize: 13.5, fontWeight: 600 }}>Drag &amp; drop images here to upload into <code>{folder}/</code></div>
          <div style={{ fontSize: 12, color: 'var(--adm-text-mut)', marginTop: 2 }}>PNG, JPG, WebP, SVG supported</div>
        </div>

        {loading ? (
          <div className="adm-media-grid">
            {[0, 1, 2, 3].map((i) => <Skeleton key={i} height={170} />)}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={ImageIcon}
            title={`No images in ${folder}/`}
            description="Drag & drop files above or click Upload to add images to this folder."
          />
        ) : (
          <div className="adm-media-grid">
            {filtered.map((item) => (
              <div key={item.id} className="adm-media-card">
                <div className="adm-media-thumb" onClick={() => setPreviewItem(item)}>
                  <img src={resolveMediaUrl(item.url)} alt={item.filename} loading="lazy" />
                </div>
                <div style={{ padding: 10 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={item.filename}>
                    {item.filename}
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--adm-text-mut)', marginBottom: 8 }}>
                    {formatBytes(item.size)} · {item.filename.split('.').pop()?.toUpperCase()}
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <IconButton onClick={() => setPreviewItem(item)} title="Preview" aria-label="Preview image"><Eye size={14} /></IconButton>
                    <IconButton onClick={() => copyUrl(item.url)} title="Copy URL" aria-label="Copy URL"><Copy size={14} /></IconButton>
                    <IconButton variant="danger" onClick={() => setDeleteTarget(item)} title="Delete" aria-label="Delete image" style={{ marginLeft: 'auto' }}>
                      <Trash2 size={14} />
                    </IconButton>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Modal open={!!previewItem} title={previewItem?.filename || 'Preview'} onClose={() => setPreviewItem(null)} width={560}>
        {previewItem && (
          <div>
            <img
              src={resolveMediaUrl(previewItem.url)}
              alt={previewItem.filename}
              style={{ width: '100%', maxHeight: 360, objectFit: 'contain', borderRadius: 12, background: 'var(--adm-surface-2)', marginBottom: 14 }}
            />
            <div style={{ display: 'flex', gap: 8 }}>
              <input className="adm-input" readOnly value={previewItem.url} />
              <Button variant="primary" onClick={() => copyUrl(previewItem.url)}>
                <Copy size={14} /> Copy URL
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Image?"
        message={`Delete "${deleteTarget?.filename}" from ${deleteTarget?.folder}/?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

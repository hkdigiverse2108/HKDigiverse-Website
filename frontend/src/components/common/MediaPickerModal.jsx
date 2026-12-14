import { useState, useEffect, useCallback } from 'react';
import { FolderOpen, Upload, Trash2, Check, Image as ImageIcon } from 'lucide-react';
import { toast } from 'sonner';
import { api, resolveMediaUrl } from '../../services/apiClient';
import { ConfirmDialog, EmptyState, IconButton, Modal, Skeleton, Tabs } from '../../admin/ui';

const FOLDERS = ['settings', 'about', 'services', 'clients', 'blogs', 'reels', 'team'];

export default function MediaPickerModal({
  open,
  defaultFolder = 'about',
  selectedUrl = '',
  onSelect,
  onClose,
}) {
  const [folder, setFolder] = useState(defaultFolder);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (defaultFolder) setFolder(defaultFolder);
  }, [defaultFolder]);

  const loadMedia = useCallback(async () => {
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

  useEffect(() => {
    if (open) loadMedia();
  }, [open, loadMedia]);

  const filtered = items.filter((item) => item.folder === folder);

  const uploadFiles = async (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('folder', folder);
      files.forEach((f) => formData.append('files', f));
      const res = await api.upload('/media/upload', formData);
      if (Array.isArray(res?.uploaded)) {
        setItems((prev) => [...res.uploaded, ...prev]);
        toast.success(`Uploaded ${res.uploaded.length} file(s) to ${folder}/`);
      }
    } catch (err) {
      toast.error(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.del(`/media/${deleteTarget.id}`);
      setItems((prev) => prev.filter((x) => x.id !== deleteTarget.id));
      toast.success('Image deleted');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err.message || 'Failed to delete image');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <Modal open={open} title="Media Library — Choose or Upload Image" onClose={onClose} width={820}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 14 }}>
          <Tabs
            value={folder}
            onChange={setFolder}
            items={FOLDERS.map((f) => ({ value: f, label: f, icon: FolderOpen }))}
          />

          <label className="adm-btn adm-btn-primary">
            <Upload size={15} />
            {uploading ? 'Uploading…' : `Upload to ${folder}/`}
            <input
              type="file"
              accept="image/*"
              multiple
              hidden
              disabled={uploading}
              onChange={(e) => {
                uploadFiles(e.target.files);
                e.target.value = '';
              }}
            />
          </label>
        </div>

        <div
          className={`adm-dropzone ${dragging ? 'dragging' : ''}`}
          style={{ padding: '16px 14px', marginBottom: 16 }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            uploadFiles(e.dataTransfer.files);
          }}
        >
          <Upload size={18} color="#7f9f22" style={{ marginBottom: 4 }} />
          <div style={{ fontSize: 13, fontWeight: 600 }}>
            Drag &amp; drop images here to upload into <code>{folder}/</code>
          </div>
        </div>

        {loading ? (
          <div className="adm-media-grid">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} height={140} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={ImageIcon}
            title={`No images in ${folder}/ yet`}
            description="Upload an image above to use and reuse it across your website."
          />
        ) : (
          <div className="adm-media-grid">
            {filtered.map((item) => {
              const isSelected = selectedUrl === item.url;
              return (
                <div
                  key={item.id}
                  className="adm-media-card"
                  style={isSelected ? { border: '2px solid var(--adm-lime-d)' } : undefined}
                >
                  <div
                    className="adm-media-thumb"
                    onClick={() => {
                      onSelect(item.url);
                      onClose();
                    }}
                  >
                    <img src={resolveMediaUrl(item.url)} alt={item.filename} loading="lazy" />
                    {isSelected && (
                      <span
                        style={{
                          position: 'absolute',
                          top: 8,
                          right: 8,
                          width: 24,
                          height: 24,
                          borderRadius: '50%',
                          background: 'var(--adm-lime-d)',
                          color: '#fff',
                          display: 'grid',
                          placeItems: 'center',
                        }}
                      >
                        <Check size={14} />
                      </span>
                    )}
                  </div>
                  <div style={{ padding: '8px 10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                    <span style={{ fontSize: 12, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={item.filename}>
                      {item.filename}
                    </span>
                    <IconButton
                      variant="danger"
                      style={{ width: 28, height: 28 }}
                      title="Delete image"
                      aria-label="Delete image"
                      onClick={() => setDeleteTarget(item)}
                    >
                      <Trash2 size={13} />
                    </IconButton>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Image?"
        message={`Remove "${deleteTarget?.filename}" from the ${deleteTarget?.folder}/ folder? Any section using it will lose this image.`}
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}

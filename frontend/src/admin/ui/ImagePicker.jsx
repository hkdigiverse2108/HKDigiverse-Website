import { useState } from 'react';
import { Image as ImageIcon, Upload } from 'lucide-react';
import { resolveMediaUrl } from '../../services/apiClient';
import MediaPickerModal from '../../components/common/MediaPickerModal';
import { Button } from './Button';

export default function ImagePicker({
  label,
  helper,
  value,
  folder = 'about',
  onChange,
  previewBg = 'var(--adm-surface-2)',
  contain = false,
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="adm-field">
      {label && <span className="adm-label">{label}</span>}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          padding: 12,
          borderRadius: 12,
          border: '1px solid var(--adm-border)',
          background: 'var(--adm-surface)',
        }}
      >
        <div
          style={{
            width: 68,
            height: 52,
            borderRadius: 9,
            background: previewBg,
            overflow: 'hidden',
            display: 'grid',
            placeItems: 'center',
            flexShrink: 0,
            border: '1px solid var(--adm-border)',
          }}
        >
          {value ? (
            <img
              src={resolveMediaUrl(value)}
              alt={label || 'Selected'}
              style={{ width: '100%', height: '100%', objectFit: contain ? 'contain' : 'cover', padding: contain ? 4 : 0 }}
            />
          ) : (
            <ImageIcon size={20} color="#94a3b8" />
          )}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 12.5, color: 'var(--adm-text-mut)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: 6 }}>
            {value || 'No image selected'}
          </div>
          <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
            <Upload size={13} /> Choose / Upload Image
          </Button>
        </div>
      </div>
      {helper && <span className="adm-helper">{helper}</span>}

      <MediaPickerModal
        open={open}
        defaultFolder={folder}
        selectedUrl={value || ''}
        onSelect={(url) => onChange(url)}
        onClose={() => setOpen(false)}
      />
    </div>
  );
}

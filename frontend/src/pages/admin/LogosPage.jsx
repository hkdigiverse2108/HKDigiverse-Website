import { useState, useEffect } from 'react';
import { Plus, ArrowUp, ArrowDown, Trash2, GripVertical, Image as ImageIcon } from 'lucide-react';
import { toast } from 'sonner';
import { useSite } from '../../context/SiteContext';
import { api, resolveMediaUrl } from '../../services/apiClient';
import MediaPickerModal from '../../components/common/MediaPickerModal';
import { Badge, Button, Card, ConfirmDialog, EmptyState, IconButton, PageHeader } from '../../admin/ui';

export default function LogosPage() {
  const { siteData, updateSection, refreshSiteData } = useSite();
  const [logos, setLogos] = useState([...siteData.logos].sort((a, b) => a.priority - b.priority));
  const [pickerOpen, setPickerOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [dragIdx, setDragIdx] = useState(null);

  useEffect(() => {
    setLogos([...siteData.logos].sort((a, b) => a.priority - b.priority));
  }, [siteData.logos]);

  const persist = async (next) => {
    const normalized = next.map((item, idx) => ({ ...item, priority: idx + 1 }));
    try {
      await api.put('/admin/logos/reorder', { logos: normalized });
      setLogos(normalized);
      updateSection('logos', normalized);
      await refreshSiteData();
    } catch (err) {
      toast.error(err.message || 'Failed to save logos');
    }
  };

  const move = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= logos.length) return;
    const copy = [...logos];
    const [removed] = copy.splice(idx, 1);
    copy.splice(target, 0, removed);
    persist(copy);
    toast.success('Priority updated');
  };

  const handleDrop = (targetIdx) => {
    if (dragIdx === null || dragIdx === targetIdx) return;
    const copy = [...logos];
    const [dragged] = copy.splice(dragIdx, 1);
    copy.splice(targetIdx, 0, dragged);
    setDragIdx(null);
    persist(copy);
    toast.success('Logo order saved');
  };

  const addLogo = (url) => {
    const newItem = {
      id: `logo-${Date.now()}`,
      name: `Brand ${logos.length + 1}`,
      src: url,
      priority: logos.length + 1,
    };
    persist([...logos, newItem]);
    toast.success('Logo added');
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    persist(logos.filter((l) => l.id !== deleteTarget.id));
    setDeleteTarget(null);
    toast.success('Logo removed');
  };

  return (
    <div>
      <PageHeader
        title="Brand Logos"
        description="Drag cards or use arrows to set priority. Top 15 logos appear on the Home page."
        action={
          <Button variant="primary" onClick={() => setPickerOpen(true)}>
            <Plus size={15} /> Add Logo from Media
          </Button>
        }
      />

      <Card>
        {logos.length === 0 ? (
          <EmptyState
            icon={ImageIcon}
            title="No brand logos added"
            description="Upload transparent PNG/SVG client logos to showcase on the home and portfolio pages."
            action={<Button variant="primary" onClick={() => setPickerOpen(true)}><Plus size={15} /> Add Logo</Button>}
          />
        ) : (
          <div className="adm-media-grid">
            {logos.map((logo, idx) => (
              <div
                key={logo.id}
                draggable
                onDragStart={() => setDragIdx(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDrop(idx)}
                className="adm-media-card"
                style={{ padding: 14, textAlign: 'center', cursor: 'grab', opacity: dragIdx === idx ? 0.5 : 1 }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <Badge tone={idx < 15 ? 'success' : 'neutral'}>#{idx + 1}</Badge>
                  <GripVertical size={15} color="#94a3b8" />
                </div>
                <img
                  src={resolveMediaUrl(logo.src)}
                  alt={logo.name}
                  style={{ width: 84, height: 84, objectFit: 'contain', margin: '0 auto 10px', display: 'block' }}
                />
                <div style={{ fontSize: 13.5, fontWeight: 600, marginBottom: 10 }}>{logo.name}</div>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 6 }}>
                  <IconButton onClick={() => move(idx, -1)} disabled={idx === 0} title="Move Up" aria-label="Move up">
                    <ArrowUp size={14} />
                  </IconButton>
                  <IconButton onClick={() => move(idx, 1)} disabled={idx === logos.length - 1} title="Move Down" aria-label="Move down">
                    <ArrowDown size={14} />
                  </IconButton>
                  <IconButton variant="danger" onClick={() => setDeleteTarget(logo)} title="Delete" aria-label="Delete logo">
                    <Trash2 size={14} />
                  </IconButton>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <MediaPickerModal open={pickerOpen} defaultFolder="clients" onSelect={addLogo} onClose={() => setPickerOpen(false)} />
      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Brand Logo?"
        message={`Remove "${deleteTarget?.name}" from the client logos grid?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

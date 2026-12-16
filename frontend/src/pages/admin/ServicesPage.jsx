import { useState, useEffect } from 'react';
import { Plus, Edit3, Trash2, Briefcase, ArrowUp, ArrowDown, GripVertical } from 'lucide-react';
import { toast } from 'sonner';
import { useSite } from '../../context/SiteContext';
import { api } from '../../services/apiClient';
import { Badge, Button, Card, ConfirmDialog, DataTable, EmptyState, IconButton, Input, Modal, PageHeader } from '../../admin/ui';

export default function ServicesPage() {
  const { siteData, updateSection, refreshSiteData } = useSite();
  const [services, setServices] = useState(siteData.services);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    setServices(siteData.services);
  }, [siteData.services]);

  const openNew = () =>
    setEditing({
      id: `svc-${Date.now()}`,
      emoji: '🚀',
      name: '',
      subtitle: '',
      subServices: [{ title: '', subtitle: '' }],
    });

  const saveService = async (e) => {
    e.preventDefault();
    const exists = services.some((s) => s.id === editing.id);
    const next = exists ? services.map((s) => (s.id === editing.id ? editing : s)) : [...services, editing];
    try {
      await api.put('/admin/services', { services: next });
      setServices(next);
      updateSection('services', next);
      await refreshSiteData();
      toast.success('Service saved');
      setEditing(null);
    } catch (err) {
      toast.error(err.message || 'Failed to save service');
    }
  };

  const handleDelete = async () => {
    const next = services.filter((s) => s.id !== deleteTarget.id);
    try {
      await api.put('/admin/services', { services: next });
      setServices(next);
      updateSection('services', next);
      await refreshSiteData();
      setDeleteTarget(null);
      toast.success('Service deleted');
    } catch (err) {
      toast.error(err.message || 'Failed to delete service');
    }
  };

  const reorderService = async (fromIdx, toIdx) => {
    if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0 || fromIdx >= services.length || toIdx >= services.length) {
      return;
    }
    const next = [...services];
    const [removed] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, removed);
    const prev = services;
    setServices(next);
    try {
      await api.put('/admin/services', { services: next });
      updateSection('services', next);
      await refreshSiteData();
      toast.success('Service priority updated');
    } catch (err) {
      setServices(prev);
      toast.error(err.message || 'Failed to reorder services');
    }
  };

  const moveService = (idx, dir) => reorderService(idx, idx + dir);

  const columns = [
    {
      key: 'priority',
      header: 'Order',
      render: (s, idx) => {
        const order = services.findIndex((x) => x.id === s.id) + 1;
        return (
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'grab' }} title="Drag row to reorder">
            <GripVertical size={15} style={{ color: 'var(--adm-text-mut)' }} />
            <Badge tone="neutral">#{order || idx + 1}</Badge>
          </div>
        );
      },
    },
    {
      key: 'name',
      header: 'Service',
      render: (s) => <b>{s.emoji} {s.name}</b>,
    },
    {
      key: 'subtitle',
      header: 'Subtitle',
      render: (s) => <span style={{ color: 'var(--adm-text-mut)' }}>{s.subtitle}</span>,
    },
    {
      key: 'subServices',
      header: 'Sub-services',
      render: (s) => <Badge tone="info">{(s.subServices || []).length} items</Badge>,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (s) => {
        const idx = services.findIndex((x) => x.id === s.id);
        return (
          <div style={{ display: 'flex', gap: 6 }}>
            <IconButton
              disabled={idx <= 0}
              onClick={() => moveService(idx, -1)}
              aria-label="Move up"
              title="Move up"
            >
              <ArrowUp size={14} />
            </IconButton>
            <IconButton
              disabled={idx === -1 || idx >= services.length - 1}
              onClick={() => moveService(idx, 1)}
              aria-label="Move down"
              title="Move down"
            >
              <ArrowDown size={14} />
            </IconButton>
            <IconButton onClick={() => setEditing(JSON.parse(JSON.stringify(s)))} aria-label="Edit service" title="Edit">
              <Edit3 size={14} />
            </IconButton>
            <IconButton variant="danger" onClick={() => setDeleteTarget(s)} aria-label="Delete service" title="Delete">
              <Trash2 size={14} />
            </IconButton>
          </div>
        );
      },
    },
  ];

  return (
    <div>
      <PageHeader
        title="Services & Sub-Services"
        description="Manage service categories, emojis, descriptions, and sub-service tags."
        action={
          <Button variant="primary" onClick={openNew}>
            <Plus size={15} /> Add Service
          </Button>
        }
      />

      <Card>
        {services.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title="No services configured"
            description="Add your first service category to display it in the Services Explorer."
            action={<Button variant="primary" onClick={openNew}><Plus size={15} /> Add Service</Button>}
          />
        ) : (
          <DataTable columns={columns} data={services} pageSize={50} onRowReorder={reorderService} />
        )}
      </Card>

      <Modal open={!!editing} title="Edit Service" onClose={() => setEditing(null)} width={640}>
        {editing && (
          <form onSubmit={saveService}>
            <div className="adm-form-grid">
              <Input
                label="Emoji"
                value={editing.emoji}
                onChange={(e) => setEditing({ ...editing, emoji: e.target.value })}
                required
              />
              <Input
                label="Service Name"
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                required
              />
            </div>

            <Input
              label="Subtitle"
              value={editing.subtitle}
              onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })}
              required
            />

            <div className="adm-field">
              <span className="adm-label">Sub-Services</span>
              {(editing.subServices || []).map((sub, idx) => (
                <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 8, marginBottom: 8 }}>
                  <input
                    className="adm-input"
                    placeholder="Title (e.g. React.js)"
                    value={sub.title}
                    onChange={(e) => {
                      const next = [...editing.subServices];
                      next[idx] = { ...sub, title: e.target.value };
                      setEditing({ ...editing, subServices: next });
                    }}
                  />
                  <input
                    className="adm-input"
                    placeholder="Tag (e.g. FRONTEND)"
                    value={sub.subtitle}
                    onChange={(e) => {
                      const next = [...editing.subServices];
                      next[idx] = { ...sub, subtitle: e.target.value };
                      setEditing({ ...editing, subServices: next });
                    }}
                  />
                  <IconButton
                    variant="danger"
                    onClick={() => setEditing({ ...editing, subServices: editing.subServices.filter((_, i) => i !== idx) })}
                    aria-label="Remove sub-service"
                  >
                    <Trash2 size={14} />
                  </IconButton>
                </div>
              ))}
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setEditing({ ...editing, subServices: [...(editing.subServices || []), { title: '', subtitle: '' }] })}
              >
                <Plus size={14} /> Add Sub-service
              </Button>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <Button variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
              <Button type="submit" variant="primary">Save Service</Button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Service?"
        message={`Delete "${deleteTarget?.name}" and its sub-services?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

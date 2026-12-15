import { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Edit3,
  Trash2,
  Archive,
  ArchiveRestore,
  LayoutGrid,
  Table as TableIcon,
  Plus,
  MessageSquarePlus,
  ExternalLink,
  Phone,
  Mail,
  MapPin,
} from 'lucide-react';
import { toast } from 'sonner';
import { api } from '../../services/apiClient';
import CommonDatePicker from '../../components/common/CommonDatePicker';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  DataTable,
  Drawer,
  IconButton,
  Input,
  Modal,
  PageHeader,
  Select,
  Switch,
  Tabs,
  Textarea,
} from '../../admin/ui';

const STATUSES = [
  'All',
  'New Lead',
  'Hot Lead',
  'Follow-up',
  'On Hold',
  'Quotation Sent',
  'Google Meet Done',
  'Converted',
  'Lost',
  'Archived',
];

const SOURCE_FILTERS = [
  { value: 'All', label: 'All Sources' },
  { value: 'Home hero form', label: 'Free Growth Plan (Hero)' },
  { value: 'Contact page form', label: 'Contact Us Form' },
  { value: 'Manual', label: 'Manual / Direct' },
];

function statusTone(status) {
  if (status === 'Hot Lead' || status === 'On Hold') return 'warn';
  if (status === 'Converted') return 'success';
  if (status === 'Lost') return 'danger';
  if (status === 'Archived') return 'neutral';
  if (status === 'Follow-up' || status === 'Quotation Sent' || status === 'Google Meet Done') return 'purple';
  return 'info';
}

function formatSourceLabel(source) {
  if (source === 'Home hero form') return 'Growth Plan';
  if (source === 'Contact page form') return 'Contact Us';
  return source || 'Website';
}

function isLikelyUrl(val) {
  const s = String(val || '').trim();
  return Boolean(s && !/\s/.test(s) && /\.[a-z]{2,}/i.test(s));
}

function formatDateTime(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export default function LeadsPage() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('table');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sourceFilter, setSourceFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null);
  const [remarkDraft, setRemarkDraft] = useState('');
  const [addingRemark, setAddingRemark] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newLead, setNewLead] = useState({
    name: '',
    phone: '',
    email: '',
    city: '',
    url: '',
    service: '',
    budget: '',
    source: 'Manual',
  });

  const loadLeads = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/leads');
      setLeads(Array.isArray(res?.items) ? res.items : []);
    } catch (err) {
      toast.error(err.message || 'Failed to load leads from API');
      setLeads([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLeads();
  }, [loadLeads]);

  const openLeadDrawer = (lead) => {
    setEditing({ ...lead, remarks: Array.isArray(lead.remarks) ? lead.remarks : [] });
    setRemarkDraft('');
  };

  const filtered = leads.filter((l) => {
    const matchStatus = statusFilter === 'All' ? l.status !== 'Archived' : l.status === statusFilter;
    const matchSource =
      sourceFilter === 'All'
        ? true
        : sourceFilter === 'Manual'
          ? l.source !== 'Home hero form' && l.source !== 'Contact page form'
          : l.source === sourceFilter;
    const remarksText = (l.remarks || []).map((r) => r.text).join(' ');
    const matchQuery = `${l.name} ${l.phone} ${l.email || ''} ${l.city || ''} ${l.url || ''} ${l.service || ''} ${l.businessCategory || ''} ${l.notes || ''} ${l.lostReason || ''} ${remarksText}`
      .toLowerCase()
      .includes(query.toLowerCase());
    return matchStatus && matchSource && matchQuery;
  });

  const handleAddRemark = async () => {
    if (!editing || !remarkDraft.trim()) return;
    setAddingRemark(true);
    try {
      const res = await api.post(`/leads/${editing.id}/remarks`, {
        text: remarkDraft.trim(),
        status: editing.status,
      });
      const updatedRemarks = res?.remarks || [res.remark, ...(editing.remarks || [])];
      const nextLead = { ...editing, remarks: updatedRemarks, notes: remarkDraft.trim() };
      setEditing(nextLead);
      setLeads((prev) => prev.map((l) => (l.id === editing.id ? { ...l, remarks: updatedRemarks, notes: remarkDraft.trim(), status: editing.status } : l)));
      setRemarkDraft('');
      toast.success('Remark added to lead timeline');
    } catch (err) {
      toast.error(err.message || 'Failed to add remark');
    } finally {
      setAddingRemark(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      let updatedLead = { ...editing };
      if (remarkDraft.trim()) {
        const res = await api.post(`/leads/${editing.id}/remarks`, {
          text: remarkDraft.trim(),
          status: editing.status,
        });
        updatedLead = {
          ...updatedLead,
          remarks: res?.remarks || updatedLead.remarks,
          notes: remarkDraft.trim(),
        };
      }
      await api.patch(`/leads/${editing.id}`, updatedLead);
      setLeads((prev) => prev.map((l) => (l.id === editing.id ? updatedLead : l)));
      toast.success('Lead updated');
      setEditing(null);
      setRemarkDraft('');
    } catch (err) {
      toast.error(err.message || 'Failed to update lead');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateLead = async (e) => {
    e.preventDefault();
    if (!newLead.name.trim() || !newLead.phone.trim()) {
      toast.error('Name and Phone are required');
      return;
    }
    try {
      const res = await api.post('/leads', newLead);
      if (res?.lead) {
        setLeads((prev) => [res.lead, ...prev]);
      } else {
        await loadLeads();
      }
      toast.success('Lead added to CRM');
      setShowCreateModal(false);
      setNewLead({ name: '', phone: '', email: '', city: '', url: '', service: '', budget: '', source: 'Manual' });
    } catch (err) {
      toast.error(err.message || 'Failed to create lead');
    }
  };

  const handleArchiveToggle = async (lead) => {
    const isArchived = lead.status === 'Archived';
    const nextStatus = isArchived ? lead.previousStatus || 'New Lead' : 'Archived';
    const patch = isArchived
      ? { status: nextStatus }
      : { status: 'Archived', previousStatus: lead.status };

    try {
      await api.patch(`/leads/${lead.id}`, patch);
      setLeads((prev) => prev.map((x) => (x.id === lead.id ? { ...x, ...patch } : x)));
      toast.success(isArchived ? `Restored to ${nextStatus}` : 'Moved to Archive');
    } catch (err) {
      toast.error(err.message || 'Failed to update archive status');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.del(`/leads/${deleteTarget.id}`);
      setLeads((prev) => prev.filter((l) => l.id !== deleteTarget.id));
      toast.success('Lead deleted');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err.message || 'Failed to delete lead');
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Client & Contact',
      render: (l) => (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <b>{l.name}</b>
            <Badge tone={l.source === 'Contact page form' ? 'purple' : 'info'}>
              {formatSourceLabel(l.source)}
            </Badge>
          </div>
          <div style={{ fontSize: 12, color: 'var(--adm-text-mut)', marginTop: 2 }}>
            +91 {l.phone}
            {l.city ? ` · ${l.city}` : ''}
          </div>
          {l.email && (
            <div style={{ fontSize: 12, color: 'var(--adm-text-mut)' }}>{l.email}</div>
          )}
          {l.url && (
            isLikelyUrl(l.url) ? (
              <a
                href={l.url.startsWith('http') ? l.url : `https://${l.url}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                style={{ fontSize: 11.5, color: 'var(--adm-lime-d)', display: 'inline-flex', alignItems: 'center', gap: 3 }}
              >
                {l.url} <ExternalLink size={11} />
              </a>
            ) : (
              <div style={{ fontSize: 11.5, color: 'var(--adm-text-mut)', marginTop: 1 }}>{l.url}</div>
            )
          )}
        </div>
      ),
    },
    {
      key: 'service',
      header: 'Service & Category',
      render: (l) => (
        <div>
          <div>{l.service || '—'}</div>
          <small style={{ color: 'var(--adm-text-mut)' }}>{l.businessCategory || '—'}</small>
        </div>
      ),
    },
    {
      key: 'budget',
      header: 'Budget / Quote',
      render: (l) => (
        <div>
          <div>{l.budget || '—'}</div>
          {l.quotation && <small style={{ color: 'var(--adm-lime-d)', fontWeight: 700 }}>{l.quotation}</small>}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (l) => (
        <div>
          <Badge tone={statusTone(l.status)}>{l.status}</Badge>
          {(l.status === 'On Hold' || l.status === 'Lost') && l.lostReason && (
            <div style={{ fontSize: 11.5, color: 'var(--adm-text-mut)', marginTop: 4, maxWidth: 160 }}>
              {l.lostReason}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'followup',
      header: 'Follow-up & Remarks',
      render: (l) => {
        const latestRemark = l.remarks?.[0]?.text || l.notes;
        return (
          <div style={{ maxWidth: 220 }}>
            <div style={{ fontSize: 13 }}>{l.nextFollowupDate || 'Not scheduled'}</div>
            {latestRemark && (
              <div
                style={{
                  fontSize: 12,
                  color: 'var(--adm-text-mut)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
                title={latestRemark}
              >
                {latestRemark}
              </div>
            )}
          </div>
        );
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (l) => (
        <div style={{ display: 'flex', gap: 6 }} onClick={(e) => e.stopPropagation()}>
          <IconButton title="Edit / Remarks / Follow-up" onClick={() => openLeadDrawer(l)}>
            <Edit3 size={14} />
          </IconButton>
          <IconButton
            title={l.status === 'Archived' ? 'Restore from Archive' : 'Move to Archive'}
            onClick={() => handleArchiveToggle(l)}
          >
            {l.status === 'Archived' ? <ArchiveRestore size={14} /> : <Archive size={14} />}
          </IconButton>
          <IconButton variant="danger" title="Delete" onClick={() => setDeleteTarget(l)}>
            <Trash2 size={14} />
          </IconButton>
        </div>
      ),
    },
  ];

  const kanbanCols = [
    { title: 'New & Hot', items: filtered.filter((l) => l.status === 'New Lead' || l.status === 'Hot Lead') },
    { title: 'Follow-up & Quoted', items: filtered.filter((l) => ['Follow-up', 'Quotation Sent', 'Google Meet Done'].includes(l.status)) },
    { title: 'On Hold', items: filtered.filter((l) => l.status === 'On Hold') },
    { title: 'Converted', items: filtered.filter((l) => l.status === 'Converted') },
    { title: 'Lost & Archived', items: filtered.filter((l) => l.status === 'Lost' || l.status === 'Archived') },
  ];

  return (
    <div>
      <PageHeader
        title="Leads & Follow-ups LMS"
        description="Manage Growth Plan & Contact Us enquiries, On Hold leads, quotations, Google Meets, and timestamped remarks."
        action={
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <Button variant="primary" onClick={() => setShowCreateModal(true)}>
              <Plus size={15} /> Add Lead
            </Button>
            <Tabs
              value={viewMode}
              onChange={setViewMode}
              items={[
                { value: 'table', label: 'Table', icon: TableIcon },
                { value: 'kanban', label: 'Kanban', icon: LayoutGrid },
              ]}
            />
          </div>
        }
      />

      <Card>
        <div style={{ display: 'grid', gap: 12, marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', flex: '1 1 280px', maxWidth: 420 }}>
              <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#7c8aa0', pointerEvents: 'none' }} />
              <input
                className="adm-input"
                style={{ paddingLeft: 36, width: '100%' }}
                placeholder="Search name, phone, email, remarks…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

            <div style={{ minWidth: 220 }}>
              <Select
                value={sourceFilter}
                options={SOURCE_FILTERS}
                onChange={(e) => setSourceFilter(e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {STATUSES.map((s) => {
              const count = s === 'All'
                ? leads.filter((l) => l.status !== 'Archived').length
                : leads.filter((l) => l.status === s).length;
              return (
                <Button
                  key={s}
                  size="sm"
                  variant={statusFilter === s ? 'primary' : 'secondary'}
                  onClick={() => setStatusFilter(s)}
                >
                  {s} ({count})
                </Button>
              );
            })}
          </div>
        </div>

        {viewMode === 'table' ? (
          <DataTable
            columns={columns}
            data={filtered}
            loading={loading}
            emptyTitle="No leads yet"
            emptyDescription="Leads submitted from Free Growth Plan or Contact Us will appear here."
            onRowClick={openLeadDrawer}
          />
        ) : (
          <div className="adm-kanban">
            {kanbanCols.map((col) => (
              <div key={col.title} className="adm-kanban-col">
                <div className="adm-kanban-col-head">
                  <span>{col.title}</span>
                  <Badge tone="neutral">{col.items.length}</Badge>
                </div>
                {col.items.map((item) => (
                  <div key={item.id} className="adm-kanban-card" onClick={() => openLeadDrawer(item)}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 6 }}>
                      <b style={{ fontSize: 13.5 }}>{item.name}</b>
                      <Badge tone={statusTone(item.status)}>{item.status}</Badge>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--adm-text-mut)', marginBottom: 4 }}>
                      {formatSourceLabel(item.source)} · {item.service || '—'}
                    </div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--adm-lime-d)' }}>
                      {item.quotation || item.budget || '—'}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </Card>

      <Drawer
        open={!!editing}
        title={editing ? `Lead Details — ${editing.name}` : 'Lead Details'}
        onClose={() => setEditing(null)}
      >
        {editing && (
          <form onSubmit={handleSave}>
            {/* Full Submitted Enquiry Info */}
            <div
              style={{
                padding: 14,
                borderRadius: 12,
                border: '1px solid var(--adm-border)',
                background: 'var(--adm-surface-2)',
                marginBottom: 16,
                display: 'grid',
                gap: 8,
                fontSize: 13,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <Badge tone={editing.source === 'Contact page form' ? 'purple' : 'info'}>
                    {formatSourceLabel(editing.source)}
                  </Badge>
                  <span style={{ color: 'var(--adm-text-mut)', fontSize: 12 }}>
                    Submitted: {formatDateTime(editing.createdAt)}
                  </span>
                </div>
                <Badge tone={statusTone(editing.status)}>{editing.status}</Badge>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 8, marginTop: 4 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Phone size={13} />
                  <a href={`tel:+91${editing.phone}`} style={{ color: 'inherit', fontWeight: 600 }}>+91 {editing.phone}</a>
                </div>
                {editing.email && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Mail size={13} />
                    <a href={`mailto:${editing.email}`} style={{ color: 'inherit' }}>{editing.email}</a>
                  </div>
                )}
                {editing.city && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <MapPin size={13} />
                    <span>{editing.city}</span>
                  </div>
                )}
                {editing.url && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <ExternalLink size={13} />
                    <a
                      href={editing.url.startsWith('http') ? editing.url : `https://${editing.url}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: 'var(--adm-lime-d)', wordBreak: 'break-all' }}
                    >
                      {editing.url}
                    </a>
                  </div>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, paddingTop: 6, borderTop: '1px solid var(--adm-border)' }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--adm-text-mut)', textTransform: 'uppercase' }}>Requested Service</div>
                  <b>{editing.service || '—'}</b>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--adm-text-mut)', textTransform: 'uppercase' }}>Client Budget</div>
                  <b>{editing.budget || '—'}</b>
                </div>
              </div>
            </div>

            <div className="adm-form-grid">
              <Select
                label="Lead Status"
                value={editing.status}
                options={STATUSES.filter((s) => s !== 'All')}
                onChange={(e) => setEditing({ ...editing, status: e.target.value })}
              />
              <Input
                label="Business Category"
                value={editing.businessCategory || ''}
                onChange={(e) => setEditing({ ...editing, businessCategory: e.target.value })}
                placeholder="e.g. Fashion D2C, Real Estate"
              />
              <Input
                label="Quotation Sent"
                value={editing.quotation || ''}
                onChange={(e) => setEditing({ ...editing, quotation: e.target.value })}
                placeholder="e.g. ₹1,20,000"
              />
              <div className="adm-field">
                <CommonDatePicker
                  label="Next Follow-up Date"
                  value={editing.nextFollowupDate || ''}
                  onChange={(d) => setEditing({ ...editing, nextFollowupDate: d, followupDone: false })}
                />
              </div>
              <div className="adm-field">
                <CommonDatePicker
                  label="Google Meet Date & Time"
                  value={editing.meetDate || ''}
                  onChange={(d) => setEditing({ ...editing, meetDate: d })}
                  enableTime
                  timeValue={editing.meetTime || '11:00'}
                  onTimeChange={(t) => setEditing({ ...editing, meetTime: t })}
                />
              </div>
              <div className="adm-field" style={{ justifyContent: 'center', paddingTop: 18 }}>
                <Switch
                  label="Google Meet Completed"
                  checked={!!editing.meetDone}
                  onChange={(val) => setEditing({ ...editing, meetDone: val })}
                />
              </div>
            </div>

            <Input
              label="On Hold / Lost / Rejection Reason"
              value={editing.lostReason || ''}
              onChange={(e) => setEditing({ ...editing, lostReason: e.target.value })}
              placeholder="e.g. Client asked to follow up next month / Budget mismatch"
            />

            <Textarea
              label="Telecaller Summary Note"
              rows={2}
              value={editing.notes || ''}
              onChange={(e) => setEditing({ ...editing, notes: e.target.value })}
            />

            {/* Timestamped Remarks Section */}
            <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--adm-border)' }}>
              <label className="adm-label" style={{ display: 'block', marginBottom: 6 }}>
                Remarks & Activity Log ({(editing.remarks || []).length})
              </label>
              <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                <input
                  className="adm-input"
                  placeholder="Write a remark (call outcome, client feedback, next step)…"
                  value={remarkDraft}
                  onChange={(e) => setRemarkDraft(e.target.value)}
                />
                <Button
                  type="button"
                  variant="secondary"
                  disabled={addingRemark || !remarkDraft.trim()}
                  onClick={handleAddRemark}
                >
                  <MessageSquarePlus size={14} /> {addingRemark ? 'Adding…' : 'Add Remark'}
                </Button>
              </div>

              {(editing.remarks || []).length > 0 ? (
                <div style={{ display: 'grid', gap: 8, maxHeight: 220, overflowY: 'auto' }}>
                  {(editing.remarks || []).map((r) => (
                    <div
                      key={r.id}
                      style={{
                        padding: '10px 12px',
                        borderRadius: 10,
                        border: '1px solid var(--adm-border)',
                        background: 'var(--adm-surface-2)',
                        fontSize: 13,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <Badge tone={statusTone(r.status)}>{r.status}</Badge>
                          <span style={{ fontSize: 11.5, color: 'var(--adm-text-mut)' }}>{r.author || 'Admin'}</span>
                        </div>
                        <span style={{ fontSize: 11.5, color: 'var(--adm-text-mut)' }}>{formatDateTime(r.createdAt)}</span>
                      </div>
                      <div>{r.text}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ fontSize: 12.5, color: 'var(--adm-text-mut)' }}>
                  No remarks added yet. Add a remark above to track call history.
                </div>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
              <Button variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
              <Button type="submit" variant="primary" disabled={saving}>
                {saving ? 'Saving…' : 'Save Lead Changes'}
              </Button>
            </div>
          </form>
        )}
      </Drawer>

      <Modal
        open={showCreateModal}
        title="Add New Lead Manually"
        onClose={() => setShowCreateModal(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowCreateModal(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleCreateLead}>Create Lead</Button>
          </>
        }
      >
        <form onSubmit={handleCreateLead} style={{ display: 'grid', gap: 10 }}>
          <div className="adm-form-grid">
            <Input
              label="Client Name *"
              value={newLead.name}
              onChange={(e) => setNewLead({ ...newLead, name: e.target.value })}
            />
            <Input
              label="Phone Number *"
              value={newLead.phone}
              onChange={(e) => setNewLead({ ...newLead, phone: e.target.value })}
            />
            <Input
              label="Email"
              value={newLead.email}
              onChange={(e) => setNewLead({ ...newLead, email: e.target.value })}
            />
            <Input
              label="City"
              value={newLead.city}
              onChange={(e) => setNewLead({ ...newLead, city: e.target.value })}
            />
            <Input
              label="Service"
              value={newLead.service}
              onChange={(e) => setNewLead({ ...newLead, service: e.target.value })}
              placeholder="e.g. Website / App, Meta Ads"
            />
            <Input
              label="Budget"
              value={newLead.budget}
              onChange={(e) => setNewLead({ ...newLead, budget: e.target.value })}
              placeholder="e.g. ₹50,000 – ₹1 lakh"
            />
          </div>
          <Input
            label="Website / Social Link"
            value={newLead.url}
            onChange={(e) => setNewLead({ ...newLead, url: e.target.value })}
            placeholder="https://..."
          />
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Lead?"
        message={`Permanently remove "${deleteTarget?.name}"? You can also Archive it instead.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

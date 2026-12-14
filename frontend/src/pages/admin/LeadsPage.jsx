import { useState, useEffect, useCallback } from 'react';
import { Search, Edit3, Trash2, Archive, ArchiveRestore, LayoutGrid, Table as TableIcon } from 'lucide-react';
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
  PageHeader,
  Select,
  Switch,
  Tabs,
  Textarea,
} from '../../admin/ui';

const STATUSES = ['All', 'New Lead', 'Hot Lead', 'Follow-up', 'Quotation Sent', 'Google Meet Done', 'Converted', 'Lost', 'Archived'];

function statusTone(status) {
  if (status === 'Hot Lead') return 'warn';
  if (status === 'Converted') return 'success';
  if (status === 'Lost') return 'danger';
  if (status === 'Archived') return 'neutral';
  if (status === 'Follow-up' || status === 'Quotation Sent' || status === 'Google Meet Done') return 'purple';
  return 'info';
}

export default function LeadsPage() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('table');
  const [statusFilter, setStatusFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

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

  const filtered = leads.filter((l) => {
    const matchStatus =
      statusFilter === 'All' ? l.status !== 'Archived' : l.status === statusFilter;
    const matchQuery = `${l.name} ${l.phone} ${l.service} ${l.businessCategory || ''}`
      .toLowerCase()
      .includes(query.toLowerCase());
    return matchStatus && matchQuery;
  });

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      await api.patch(`/leads/${editing.id}`, editing);
      setLeads((prev) => prev.map((l) => (l.id === editing.id ? editing : l)));
      toast.success('Lead updated');
      setEditing(null);
    } catch (err) {
      toast.error(err.message || 'Failed to update lead');
    } finally {
      setSaving(false);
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
      header: 'Client',
      render: (l) => (
        <div>
          <b>{l.name}</b>
          <div style={{ fontSize: 12, color: 'var(--adm-text-mut)' }}>+91 {l.phone}</div>
        </div>
      ),
    },
    {
      key: 'service',
      header: 'Category & Service',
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
      render: (l) => <Badge tone={statusTone(l.status)}>{l.status}</Badge>,
    },
    {
      key: 'followup',
      header: 'Next Follow-up',
      render: (l) => <span style={{ fontSize: 13 }}>{l.nextFollowupDate || 'Not scheduled'}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (l) => (
        <div style={{ display: 'flex', gap: 6 }} onClick={(e) => e.stopPropagation()}>
          <IconButton title="Edit / Follow-up" onClick={() => setEditing({ ...l })}>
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
    { title: 'Converted', items: filtered.filter((l) => l.status === 'Converted') },
    { title: 'Lost & Archived', items: filtered.filter((l) => l.status === 'Lost' || l.status === 'Archived') },
  ];

  return (
    <div>
      <PageHeader
        title="Leads & Follow-ups CRM"
        description="Manage inbound enquiries, quotations, Google Meet schedules, and follow-up reminders."
        action={
          <Tabs
            value={viewMode}
            onChange={setViewMode}
            items={[
              { value: 'table', label: 'Table', icon: TableIcon },
              { value: 'kanban', label: 'Kanban', icon: LayoutGrid },
            ]}
          />
        }
      />

      <Card>
        <div className="adm-card-head">
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {STATUSES.map((s) => (
              <Button
                key={s}
                size="sm"
                variant={statusFilter === s ? 'primary' : 'secondary'}
                onClick={() => setStatusFilter(s)}
              >
                {s}
              </Button>
            ))}
          </div>

          <div style={{ position: 'relative', minWidth: 240 }}>
            <Search size={15} style={{ position: 'absolute', left: 11, top: 11, color: '#7c8aa0' }} />
            <input
              className="adm-input"
              style={{ paddingLeft: 34 }}
              placeholder="Search leads…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        {viewMode === 'table' ? (
          <DataTable
            columns={columns}
            data={filtered}
            loading={loading}
            emptyTitle="No leads yet"
            emptyDescription="Leads submitted from the website Hero or Contact form will appear here."
            onRowClick={(row) => setEditing({ ...row })}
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
                  <div key={item.id} className="adm-kanban-card" onClick={() => setEditing({ ...item })}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 6 }}>
                      <b style={{ fontSize: 13.5 }}>{item.name}</b>
                      <Badge tone={statusTone(item.status)}>{item.status}</Badge>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--adm-text-mut)', marginBottom: 4 }}>{item.service || '—'}</div>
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
              label="Lose / Rejection Reason (if Lost or Archived)"
              value={editing.lostReason || ''}
              onChange={(e) => setEditing({ ...editing, lostReason: e.target.value })}
              placeholder="e.g. Budget mismatch, went with another vendor"
            />

            <Textarea
              label="Telecaller Follow-up Notes"
              rows={4}
              value={editing.notes || ''}
              onChange={(e) => setEditing({ ...editing, notes: e.target.value })}
            />

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 12 }}>
              <Button variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
              <Button type="submit" variant="primary" disabled={saving}>
                {saving ? 'Saving…' : 'Save Lead Changes'}
              </Button>
            </div>
          </form>
        )}
      </Drawer>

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

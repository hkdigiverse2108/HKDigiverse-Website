import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { format, addDays } from 'date-fns';
import { Users, Flame, Video, CalendarCheck, CheckCircle2, ArrowUpRight, Settings } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { toast } from 'sonner';
import { api } from '../../services/apiClient';
import { Badge, Button, Card, EmptyState, PageHeader, Skeleton, StatCard } from '../../admin/ui';

const TODAY = format(new Date(), 'yyyy-MM-dd');
const TOMORROW = format(addDays(new Date(), 1), 'yyyy-MM-dd');

export default function DashboardPage() {
  const navigate = useNavigate();
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);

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

  const todaysFollowups = leads.filter((l) => l.nextFollowupDate === TODAY && !l.followupDone && l.status !== 'Archived');
  const tomorrowsFollowups = leads.filter((l) => l.nextFollowupDate === TOMORROW && !l.followupDone && l.status !== 'Archived');
  const todaysMeets = leads.filter((l) => l.meetDate === TODAY && !l.meetDone && l.status !== 'Archived');
  const hotLeads = leads.filter((l) => l.status === 'Hot Lead');
  const convertedLeads = leads.filter((l) => l.status === 'Converted');

  const markFollowupDone = async (id) => {
    try {
      await api.patch(`/leads/${id}`, { followupDone: true });
      setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, followupDone: true } : l)));
      toast.success('Follow-up marked complete and cleared from today’s queue');
    } catch (err) {
      toast.error(err.message || 'Failed to update follow-up');
    }
  };

  const pipelineChart = [
    { stage: 'New', count: leads.filter((l) => l.status === 'New Lead').length },
    { stage: 'Hot', count: hotLeads.length },
    { stage: 'Follow-up', count: leads.filter((l) => l.status === 'Follow-up').length },
    { stage: 'On Hold', count: leads.filter((l) => l.status === 'On Hold').length },
    { stage: 'Quoted', count: leads.filter((l) => l.status === 'Quotation Sent').length },
    { stage: 'Converted', count: convertedLeads.length },
  ];

  return (
    <div>
      <PageHeader
        title="Overview"
        description="Track inbound leads, scheduled follow-ups, Google Meets, and conversion pipeline."
        action={
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Button variant="secondary" onClick={() => navigate('/admin/settings')}>
              <Settings size={15} /> Site Settings
            </Button>
            <Button variant="primary" onClick={() => navigate('/admin/leads')}>
              View All Leads <ArrowUpRight size={15} />
            </Button>
          </div>
        }
      />

      {loading ? (
        <div className="adm-bento-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="adm-stat-card">
              <Skeleton height={16} width="50%" />
              <Skeleton height={32} width="40%" />
            </div>
          ))}
        </div>
      ) : (
        <div className="adm-bento-4">
          <StatCard label="Total Leads" value={leads.length} icon={Users} trend={`${convertedLeads.length} converted`} />
          <StatCard label="Hot Leads" value={hotLeads.length} icon={Flame} trend="High intent" />
          <StatCard label="Today’s Follow-ups" value={todaysFollowups.length} icon={CalendarCheck} trend={`Tomorrow: ${tomorrowsFollowups.length}`} trendTone="neutral" />
          <StatCard label="Today’s Google Meets" value={todaysMeets.length} icon={Video} trend="Scheduled" trendTone="neutral" />
        </div>
      )}

      <div className="adm-bento-2">
        <Card
          title={`Today’s Follow-ups (${todaysFollowups.length})`}
          action={<Badge tone="neutral">Tomorrow: {tomorrowsFollowups.length} due</Badge>}
        >
          {loading ? (
            <div style={{ display: 'grid', gap: 10 }}>
              <Skeleton height={38} />
              <Skeleton height={38} />
            </div>
          ) : todaysFollowups.length === 0 ? (
            <EmptyState
              icon={CheckCircle2}
              title="No follow-ups due today"
              description="Submitted leads with today’s follow-up date will appear here."
            />
          ) : (
            <div className="adm-table-scroll">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Lead</th>
                    <th>Service</th>
                    <th>Quotation</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {todaysFollowups.map((l) => (
                    <tr key={l.id}>
                      <td>
                        <b>{l.name}</b>
                        <div style={{ fontSize: 12, color: 'var(--adm-text-mut)' }}>+91 {l.phone}</div>
                      </td>
                      <td>{l.service || '—'}</td>
                      <td>{l.quotation || '—'}</td>
                      <td>
                        <Button variant="lime" size="sm" onClick={() => markFollowupDone(l.id)}>
                          <CheckCircle2 size={14} /> Mark Done
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card title="Lead Pipeline Overview">
          <div style={{ width: '100%', height: 250 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pipelineChart}>
                <XAxis dataKey="stage" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis allowDecimals={false} fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid rgba(20,41,74,0.1)', fontSize: 13 }} />
                <Bar dataKey="count" fill="#14294a" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card
        title={`Today’s Google Meet Schedule (${todaysMeets.length})`}
        action={
          <Button variant="ghost" size="sm" onClick={() => navigate('/admin/leads')}>
            Open CRM →
          </Button>
        }
      >
        {todaysMeets.length === 0 ? (
          <EmptyState
            icon={Video}
            title="No Google Meets scheduled today"
            description="Schedule a Google Meet from the Leads & Follow-ups drawer."
          />
        ) : (
          <div className="adm-table-scroll">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Category</th>
                  <th>Time</th>
                  <th>Notes</th>
                </tr>
              </thead>
              <tbody>
                {todaysMeets.map((m) => (
                  <tr key={m.id}>
                    <td><b>{m.name}</b> (+91 {m.phone})</td>
                    <td>{m.businessCategory || 'General'}</td>
                    <td><Badge tone="purple">{m.meetTime || '11:00'}</Badge></td>
                    <td style={{ color: 'var(--adm-text-mut)' }}>{m.notes || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

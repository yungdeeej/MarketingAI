import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Megaphone, Eye, Edit2, Archive } from 'lucide-react';
import { useCompany } from '../hooks/useCompany';
import { useToast } from '../hooks/useToast';
import { api } from '../lib/api';
import StatusBadge from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';
import { TableSkeleton } from '../components/Skeleton';

export default function Campaigns() {
  const { currentCompany } = useCompany();
  const { addToast } = useToast();
  const queryClient = useQueryClient();
  const [slideOver, setSlideOver] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState(null);
  const [selectedCampaign, setSelectedCampaign] = useState(null);

  const [form, setForm] = useState({
    name: '', objective: 'awareness', status: 'draft',
    budget: '', start_date: '', end_date: '', notes: '',
  });

  const { data: campaigns = [], isLoading } = useQuery({
    queryKey: ['campaigns', currentCompany?.id],
    queryFn: () => api.campaigns.list(currentCompany?.id),
    enabled: !!currentCompany?.id,
  });

  const { data: campaignContent = [] } = useQuery({
    queryKey: ['content', currentCompany?.id, 'campaign', selectedCampaign?.id],
    queryFn: () => api.content.list(currentCompany.id),
    enabled: !!selectedCampaign?.id && !!currentCompany?.id,
    select: (data) => data.filter((c) => c.campaign_id === selectedCampaign?.id),
  });

  const createMutation = useMutation({
    mutationFn: (data) => editingCampaign
      ? api.campaigns.update(editingCampaign.id, data)
      : api.campaigns.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      setSlideOver(false);
      resetForm();
      addToast(editingCampaign ? 'Campaign updated' : 'Campaign created', 'success');
    },
    onError: (err) => addToast(err.message, 'error'),
  });

  const resetForm = () => {
    setForm({ name: '', objective: 'awareness', status: 'draft', budget: '', start_date: '', end_date: '', notes: '' });
    setEditingCampaign(null);
  };

  const openEdit = (campaign) => {
    setEditingCampaign(campaign);
    setForm({
      name: campaign.name,
      objective: campaign.objective || 'awareness',
      status: campaign.status,
      budget: campaign.budget || '',
      start_date: campaign.start_date || '',
      end_date: campaign.end_date || '',
      notes: campaign.notes || '',
    });
    setSlideOver(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) { addToast('Name is required', 'warning'); return; }
    createMutation.mutate({
      ...form,
      company_id: currentCompany.id,
      budget: form.budget ? Number(form.budget) : null,
      start_date: form.start_date || null,
      end_date: form.end_date || null,
    });
  };

  if (!currentCompany) {
    return <EmptyState icon={Megaphone} title="Select a company" description="Choose a company to manage campaigns" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-h1 text-text-primary">Campaigns</h1>
        <button onClick={() => { resetForm(); setSlideOver(true); }} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> New Campaign
        </button>
      </div>

      {isLoading ? (
        <TableSkeleton />
      ) : campaigns.length === 0 ? (
        <EmptyState
          icon={Megaphone}
          title="No campaigns yet"
          description="Create your first campaign to organize content around objectives."
          action={<button onClick={() => setSlideOver(true)} className="btn-primary">Create Campaign</button>}
        />
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-elevated text-text-secondary text-meta text-left">
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Objective</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Date Range</th>
                <th className="px-4 py-3">Budget</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {campaigns.map((c) => (
                <tr key={c.id} className="border-b border-border hover:bg-hover transition-colors">
                  <td className="px-4 py-3 text-body text-text-primary font-medium">{c.name}</td>
                  <td className="px-4 py-3 text-meta text-text-secondary capitalize">{(c.objective || '—').replace('_', ' ')}</td>
                  <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
                  <td className="px-4 py-3 text-meta text-text-secondary">
                    {c.start_date && c.end_date ? `${c.start_date} — ${c.end_date}` : '—'}
                  </td>
                  <td className="px-4 py-3 text-meta text-text-secondary">
                    {c.budget ? `$${Number(c.budget).toLocaleString()}` : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => setSelectedCampaign(c)} className="text-text-muted hover:text-text-primary transition-colors" title="View">
                        <Eye size={16} />
                      </button>
                      <button onClick={() => openEdit(c)} className="text-text-muted hover:text-text-primary transition-colors" title="Edit">
                        <Edit2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedCampaign && (
        <div className="card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-h3 text-text-primary">{selectedCampaign.name}</h2>
            <button onClick={() => setSelectedCampaign(null)} className="text-text-muted hover:text-text-primary">✕</button>
          </div>
          {campaignContent.length === 0 ? (
            <p className="text-meta text-text-muted">No content items in this campaign</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {campaignContent.map((item) => (
                <div key={item.id} className="bg-elevated border border-border rounded-card p-4">
                  <StatusBadge status={item.status} />
                  <p className="text-body text-text-primary capitalize mt-2">{item.type.replace('_', ' ')}</p>
                  <p className="text-meta text-text-muted capitalize">{item.platform.replace('_', ' ')}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {slideOver && (
        <div className="fixed inset-y-0 right-0 w-[400px] bg-surface border-l border-border z-40 overflow-y-auto animate-slide-right">
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-h3 text-text-primary">
                {editingCampaign ? 'Edit Campaign' : 'New Campaign'}
              </h2>
              <button type="button" onClick={() => { setSlideOver(false); resetForm(); }} className="text-text-muted hover:text-text-primary">✕</button>
            </div>

            <div>
              <label className="block text-meta text-text-secondary mb-1.5">Name *</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input w-full" required />
            </div>
            <div>
              <label className="block text-meta text-text-secondary mb-1.5">Objective</label>
              <select value={form.objective} onChange={(e) => setForm({ ...form, objective: e.target.value })} className="input w-full">
                {['awareness', 'lead_gen', 'enrollment', 'promo', 'retention'].map((o) => (
                  <option key={o} value={o}>{o.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase())}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-meta text-text-secondary mb-1.5">Status</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="input w-full">
                {['draft', 'active', 'paused', 'completed'].map((s) => (
                  <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-meta text-text-secondary mb-1.5">Budget</label>
              <input type="number" value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} className="input w-full" placeholder="0" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-meta text-text-secondary mb-1.5">Start Date</label>
                <input type="date" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} className="input w-full" />
              </div>
              <div>
                <label className="block text-meta text-text-secondary mb-1.5">End Date</label>
                <input type="date" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} className="input w-full" />
              </div>
            </div>
            <div>
              <label className="block text-meta text-text-secondary mb-1.5">Notes</label>
              <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={3} className="input w-full" />
            </div>
            <button type="submit" disabled={createMutation.isPending} className="btn-primary w-full">
              {editingCampaign ? 'Update Campaign' : 'Create Campaign'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

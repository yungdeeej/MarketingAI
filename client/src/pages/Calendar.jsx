import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, Calendar as CalIcon } from 'lucide-react';
import { useCompany } from '../hooks/useCompany';
import { useToast } from '../hooks/useToast';
import { api } from '../lib/api';
import StatusBadge from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';
import { CardSkeleton } from '../components/Skeleton';

const platformRows = ['instagram', 'facebook', 'tiktok', 'google_ads'];
const platformLabels = { instagram: 'Instagram', facebook: 'Facebook', tiktok: 'TikTok', google_ads: 'Google Ads' };

export default function ContentCalendar() {
  const { currentCompany } = useCompany();
  const { addToast } = useToast();
  const queryClient = useQueryClient();
  const [view, setView] = useState('week');
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedItem, setSelectedItem] = useState(null);
  const [selectedIds, setSelectedIds] = useState(new Set());

  const { data: content = [], isLoading } = useQuery({
    queryKey: ['content', currentCompany?.id],
    queryFn: () => api.content.list(currentCompany.id),
    enabled: !!currentCompany?.id,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => api.content.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['content'] });
      addToast('Content updated', 'success');
    },
    onError: (err) => addToast(err.message, 'error'),
  });

  const weekDays = useMemo(() => {
    const now = new Date();
    const start = new Date(now);
    start.setDate(start.getDate() - start.getDay() + 1 + weekOffset * 7);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      return d;
    });
  }, [weekOffset]);

  const toggleSelect = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const bulkAction = (status) => {
    selectedIds.forEach((id) => {
      updateMutation.mutate({ id, data: { status } });
    });
    setSelectedIds(new Set());
  };

  if (!currentCompany) {
    return <EmptyState icon={CalIcon} title="Select a company" description="Choose a company to view the content calendar" />;
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="font-display text-h1 text-text-primary">Content Calendar</h1>
        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: 7 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-h1 text-text-primary">Content Calendar</h1>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-surface border border-border rounded-button p-0.5">
            {['week', 'month'].map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`px-3 py-1 rounded-badge text-meta transition-colors capitalize ${
                  view === v ? 'bg-accent-muted text-accent' : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
          <button onClick={() => setWeekOffset((p) => p - 1)} className="btn-secondary p-2">
            <ChevronLeft size={16} />
          </button>
          <button onClick={() => setWeekOffset(0)} className="btn-secondary px-3 text-meta">
            Today
          </button>
          <button onClick={() => setWeekOffset((p) => p + 1)} className="btn-secondary p-2">
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {selectedIds.size > 0 && (
        <div className="card p-3 flex items-center gap-3">
          <span className="text-meta text-text-secondary">{selectedIds.size} selected</span>
          <button onClick={() => bulkAction('approved')} className="btn-secondary text-meta">Approve</button>
          <button onClick={() => bulkAction('archived')} className="btn-secondary text-meta">Archive</button>
          <button onClick={() => setSelectedIds(new Set())} className="text-meta text-text-muted hover:text-text-primary ml-auto">Clear</button>
        </div>
      )}

      <div className="overflow-x-auto">
        <div className="min-w-[800px]">
          <div className="grid grid-cols-[120px_repeat(7,1fr)] gap-1">
            <div className="p-2" />
            {weekDays.map((d) => (
              <div key={d.toISOString()} className="p-2 text-center">
                <p className="text-meta text-text-muted">{d.toLocaleDateString('en', { weekday: 'short' })}</p>
                <p className="font-display text-h4 text-text-primary">{d.getDate()}</p>
              </div>
            ))}

            {platformRows.map((platform) => (
              <>
                <div key={platform} className="p-2 flex items-center">
                  <span className="text-meta text-text-secondary">{platformLabels[platform]}</span>
                </div>
                {weekDays.map((day) => {
                  const dayItems = content.filter((c) => {
                    if (c.platform !== platform || !c.scheduled_at) return false;
                    const sd = new Date(c.scheduled_at);
                    return sd.toDateString() === day.toDateString();
                  });

                  return (
                    <div key={`${platform}-${day.toISOString()}`} className="bg-surface border border-border rounded-button p-1.5 min-h-[72px]">
                      {dayItems.map((item) => (
                        <div
                          key={item.id}
                          onClick={() => setSelectedItem(item)}
                          className="bg-elevated rounded-badge p-1.5 mb-1 cursor-pointer hover:bg-hover transition-colors text-left"
                        >
                          <div className="flex items-center gap-1">
                            <input
                              type="checkbox"
                              checked={selectedIds.has(item.id)}
                              onChange={(e) => { e.stopPropagation(); toggleSelect(item.id); }}
                              className="w-3 h-3"
                            />
                            <StatusBadge status={item.status} />
                          </div>
                          <p className="text-meta text-text-secondary truncate mt-0.5 capitalize">
                            {item.type.replace('_', ' ')}
                          </p>
                        </div>
                      ))}
                    </div>
                  );
                })}
              </>
            ))}
          </div>
        </div>
      </div>

      {selectedItem && (
        <div className="fixed inset-y-0 right-0 w-96 bg-surface border-l border-border z-40 overflow-y-auto animate-slide-right">
          <div className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-h3 text-text-primary capitalize">
                {selectedItem.type.replace('_', ' ')}
              </h3>
              <button onClick={() => setSelectedItem(null)} className="text-text-muted hover:text-text-primary">✕</button>
            </div>
            <StatusBadge status={selectedItem.status} />
            <p className="text-meta text-text-secondary capitalize">{selectedItem.platform.replace('_', ' ')}</p>
            {selectedItem.copy?.caption && (
              <div>
                <label className="text-meta text-text-muted block mb-1">Caption</label>
                <p className="text-body text-text-secondary">{selectedItem.copy.caption}</p>
              </div>
            )}
            {selectedItem.image_url && (
              <img src={selectedItem.image_url} alt="" className="w-full rounded-card border border-border" />
            )}
            <div className="flex gap-2 pt-2">
              {selectedItem.status === 'draft' && (
                <button
                  onClick={() => { updateMutation.mutate({ id: selectedItem.id, data: { status: 'approved' } }); setSelectedItem(null); }}
                  className="btn-primary text-meta flex-1"
                >
                  Approve
                </button>
              )}
              {(selectedItem.status === 'approved' || selectedItem.status === 'scheduled') && (
                <button
                  onClick={() => { updateMutation.mutate({ id: selectedItem.id, data: { status: 'published' } }); setSelectedItem(null); }}
                  className="btn-primary text-meta flex-1"
                >
                  Publish
                </button>
              )}
              <button
                onClick={() => { updateMutation.mutate({ id: selectedItem.id, data: { status: 'archived' } }); setSelectedItem(null); }}
                className="btn-destructive text-meta flex-1"
              >
                Archive
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

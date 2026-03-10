import { useQuery, useMutation } from '@tanstack/react-query';
import { BarChart3, Eye, MousePointer, DollarSign, Sparkles, RefreshCw, Loader2, Download } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useCompany } from '../hooks/useCompany';
import { useToast } from '../hooks/useToast';
import { api } from '../lib/api';
import { CardSkeleton } from '../components/Skeleton';
import EmptyState from '../components/EmptyState';
import { useState } from 'react';

export default function Analytics() {
  const { currentCompany } = useCompany();
  const { addToast } = useToast();
  const [insights, setInsights] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['analytics', currentCompany?.id],
    queryFn: () => api.analytics.get(currentCompany.id),
    enabled: !!currentCompany?.id,
  });

  const insightsMutation = useMutation({
    mutationFn: () => api.analytics.generateInsights(currentCompany.id),
    onSuccess: (data) => {
      setInsights(data.insights);
      addToast('Insights generated', 'success');
    },
    onError: (err) => addToast(err.message, 'error'),
  });

  if (!currentCompany) {
    return <EmptyState icon={BarChart3} title="Select a company" description="Choose a company to view analytics" />;
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="font-display text-h1 text-text-primary">Analytics</h1>
        <div className="grid grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <CardSkeleton key={i} />)}
        </div>
      </div>
    );
  }

  const totals = data?.totals || { reach: 0, impressions: 0, clicks: 0, avg_ctr: '0', avg_cpl: '0' };
  const content = data?.content || [];

  const stats = [
    { label: 'Total Reach', value: totals.reach.toLocaleString(), icon: Eye },
    { label: 'Total Impressions', value: totals.impressions.toLocaleString(), icon: BarChart3 },
    { label: 'Avg CTR', value: `${totals.avg_ctr}%`, icon: MousePointer },
    { label: 'Avg CPL', value: `$${totals.avg_cpl}`, icon: DollarSign },
  ];

  const chartData = content
    .filter((c) => c.published_at)
    .sort((a, b) => new Date(a.published_at) - new Date(b.published_at))
    .map((c) => ({
      date: new Date(c.published_at).toLocaleDateString('en', { month: 'short', day: 'numeric' }),
      reach: c.performance?.reach || 0,
      impressions: c.performance?.impressions || 0,
    }));

  const topContent = [...content]
    .sort((a, b) => (b.performance?.reach || 0) - (a.performance?.reach || 0))
    .slice(0, 10);

  const handleCsvExport = async () => {
    try {
      const blob = await api.generate.csvExport(currentCompany.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'google-ads-export.csv';
      a.click(); URL.revokeObjectURL(url);
      addToast('Google Ads CSV exported', 'success');
    } catch { addToast('No Google Ads content to export', 'warning'); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-h1 text-text-primary">Analytics</h1>
        <button onClick={handleCsvExport} className="btn-secondary flex items-center gap-2 text-meta">
          <Download size={14} /> Export Google Ads CSV
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className="card p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-button bg-accent-muted flex items-center justify-center">
                <Icon size={18} className="text-accent" strokeWidth={1.5} />
              </div>
              <span className="text-meta text-text-secondary">{label}</span>
            </div>
            <p className="font-display text-h2 text-text-primary">{value}</p>
          </div>
        ))}
      </div>

      {chartData.length > 0 && (
        <div className="card p-6">
          <h2 className="font-display text-h3 text-text-primary mb-4">Performance Over Time</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" />
              <XAxis dataKey="date" stroke="#8B8B9E" fontSize={12} />
              <YAxis stroke="#8B8B9E" fontSize={12} />
              <Tooltip
                contentStyle={{
                  background: '#18181F',
                  border: '1px solid rgba(255,255,255,0.12)',
                  borderRadius: '8px',
                  color: '#F0F0F5',
                }}
              />
              <Legend />
              <Line type="monotone" dataKey="reach" stroke="#6C63FF" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="impressions" stroke="#3B82F6" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {topContent.length > 0 && (
        <div className="card overflow-hidden">
          <div className="p-5 border-b border-border">
            <h2 className="font-display text-h3 text-text-primary">Top Performing Content</h2>
          </div>
          <table className="w-full">
            <thead>
              <tr className="bg-elevated text-text-secondary text-meta text-left">
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Platform</th>
                <th className="px-4 py-3">Reach</th>
                <th className="px-4 py-3">CTR</th>
                <th className="px-4 py-3">Published</th>
              </tr>
            </thead>
            <tbody>
              {topContent.map((c) => (
                <tr key={c.id} className="border-b border-border hover:bg-hover transition-colors">
                  <td className="px-4 py-3 text-body text-text-primary capitalize">{c.type.replace('_', ' ')}</td>
                  <td className="px-4 py-3 text-meta text-text-secondary capitalize">{c.platform.replace('_', ' ')}</td>
                  <td className="px-4 py-3 text-body text-text-primary">{(c.performance?.reach || 0).toLocaleString()}</td>
                  <td className="px-4 py-3 text-body text-text-primary">{c.performance?.ctr || '0'}%</td>
                  <td className="px-4 py-3 text-meta text-text-muted">
                    {c.published_at ? new Date(c.published_at).toLocaleDateString() : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Sparkles size={18} className="text-accent" strokeWidth={1.5} />
            <h2 className="font-display text-h3 text-text-primary">AI Insights</h2>
            <span className="text-meta text-accent bg-accent-muted px-2 py-0.5 rounded-badge">AI Generated</span>
          </div>
          <button
            onClick={() => insightsMutation.mutate()}
            disabled={insightsMutation.isPending}
            className="btn-secondary flex items-center gap-2 text-meta"
          >
            {insightsMutation.isPending ? (
              <><Loader2 size={14} className="animate-spin" /> Generating...</>
            ) : (
              <><RefreshCw size={14} /> Regenerate Insights</>
            )}
          </button>
        </div>
        <div className="text-body text-text-secondary whitespace-pre-line">
          {insights || (content.length > 0
            ? 'Click "Regenerate Insights" to get an AI-powered analysis of your content performance.'
            : 'Start publishing content to see AI-powered analytics insights here.')}
        </div>
      </div>
    </div>
  );
}

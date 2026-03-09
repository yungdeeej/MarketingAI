import { useQuery } from '@tanstack/react-query';
import { BarChart3, Eye, Megaphone, TrendingUp, Sparkles } from 'lucide-react';
import { useCompany } from '../hooks/useCompany';
import { api } from '../lib/api';
import StatusBadge from '../components/StatusBadge';
import { CardSkeleton } from '../components/Skeleton';
import EmptyState from '../components/EmptyState';

const platformIcons = {
  instagram: '📸',
  facebook: '📘',
  tiktok: '🎵',
  google_ads: '📊',
  email: '✉️',
};

export default function Dashboard() {
  const { currentCompany } = useCompany();

  const { data: content = [], isLoading } = useQuery({
    queryKey: ['content', currentCompany?.id],
    queryFn: () => api.content.list(currentCompany.id),
    enabled: !!currentCompany?.id,
  });

  const { data: campaigns = [] } = useQuery({
    queryKey: ['campaigns', currentCompany?.id],
    queryFn: () => api.campaigns.list(currentCompany?.id),
    enabled: !!currentCompany?.id,
  });

  if (!currentCompany) {
    return (
      <EmptyState
        icon={Sparkles}
        title="Welcome to Marketing Autopilot"
        description="Create a brand profile to get started with AI-powered content generation."
        action={<a href="/brand" className="btn-primary inline-flex items-center gap-2">Set Up Brand</a>}
      />
    );
  }

  const now = new Date();
  const thisMonth = content.filter((c) => {
    const d = new Date(c.created_at);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  const published = content.filter((c) => c.status === 'published');
  const avgReach = published.length > 0
    ? Math.round(published.reduce((s, c) => s + (c.performance?.reach || 0), 0) / published.length)
    : 0;

  const activeCampaigns = campaigns.filter((c) => c.status === 'active').length;

  const platformCounts = {};
  published.forEach((c) => {
    platformCounts[c.platform] = (platformCounts[c.platform] || 0) + 1;
  });
  const topPlatform = Object.entries(platformCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A';

  const stats = [
    { label: 'Posts This Month', value: thisMonth.length, icon: BarChart3 },
    { label: 'Avg. Reach', value: avgReach.toLocaleString(), icon: Eye },
    { label: 'Active Campaigns', value: activeCampaigns, icon: Megaphone },
    { label: 'Top Platform', value: topPlatform.replace('_', ' '), icon: TrendingUp },
  ];

  const statusOrder = ['draft', 'approved', 'scheduled', 'published'];
  const columns = statusOrder.map((status) => ({
    status,
    items: content.filter((c) => c.status === status).slice(0, 8),
  }));

  const next7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d;
  });

  const scheduledContent = content.filter((c) => c.status === 'scheduled' && c.scheduled_at);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="font-display text-h1 text-text-primary">Dashboard</h1>
        <div className="grid grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <CardSkeleton key={i} />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-h1 text-text-primary">Dashboard</h1>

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

      <div>
        <h2 className="font-display text-h3 text-text-primary mb-4">Content Pipeline</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {columns.map(({ status, items }) => (
            <div key={status} className="space-y-3">
              <div className="flex items-center gap-2 mb-2">
                <StatusBadge status={status} />
                <span className="text-meta text-text-muted">{items.length}</span>
              </div>
              {items.length === 0 ? (
                <div className="card p-4 text-center text-text-muted text-meta">No items</div>
              ) : (
                items.map((item) => (
                  <div key={item.id} className="card p-4 hover:translate-y-[-2px] transition-transform duration-150 cursor-pointer">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-base">{platformIcons[item.platform] || '📄'}</span>
                      <span className="text-meta text-text-secondary capitalize">{item.type.replace('_', ' ')}</span>
                    </div>
                    {item.image_url && (
                      <img src={item.image_url} alt="" className="w-full h-20 object-cover rounded mb-2" />
                    )}
                    <p className="text-meta text-text-muted">
                      {new Date(item.created_at).toLocaleDateString()}
                    </p>
                  </div>
                ))
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="card p-6">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles size={18} className="text-accent" strokeWidth={1.5} />
          <h3 className="font-display text-h4 text-text-primary">AI Insights</h3>
          <span className="text-meta text-accent bg-accent-muted px-2 py-0.5 rounded-badge">AI Generated</span>
        </div>
        <p className="text-body text-text-secondary whitespace-pre-line">
          {published.length > 0
            ? `Your content is performing well this month. With ${thisMonth.length} posts created and ${published.length} published, you're building consistent presence. ${topPlatform !== 'N/A' ? `${topPlatform} is your strongest channel — consider doubling down there.` : 'Start publishing to see platform insights.'} Keep experimenting with content types to find what resonates best with your audience.`
            : 'Start creating and publishing content to see AI-powered insights and recommendations here.'}
        </p>
      </div>

      <div>
        <h2 className="font-display text-h3 text-text-primary mb-4">Upcoming Schedule</h2>
        <div className="grid grid-cols-7 gap-2">
          {next7Days.map((day) => {
            const dayContent = scheduledContent.filter((c) => {
              const sd = new Date(c.scheduled_at);
              return sd.toDateString() === day.toDateString();
            });
            return (
              <div key={day.toISOString()} className="card p-3 text-center">
                <p className="text-meta text-text-muted mb-1">
                  {day.toLocaleDateString('en', { weekday: 'short' })}
                </p>
                <p className="font-display text-h4 text-text-primary mb-2">
                  {day.getDate()}
                </p>
                <p className="text-meta text-accent font-medium">
                  {dayContent.length > 0 ? `${dayContent.length} post${dayContent.length > 1 ? 's' : ''}` : '—'}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const statusConfig = {
  draft: { bg: 'rgba(90,90,112,0.12)', color: '#5A5A70', border: 'rgba(90,90,112,0.2)' },
  approved: { bg: 'rgba(59,130,246,0.12)', color: '#3B82F6', border: 'rgba(59,130,246,0.2)' },
  scheduled: { bg: 'rgba(245,158,11,0.12)', color: '#F59E0B', border: 'rgba(245,158,11,0.2)' },
  published: { bg: 'rgba(34,197,94,0.12)', color: '#22C55E', border: 'rgba(34,197,94,0.2)' },
  archived: { bg: 'rgba(90,90,112,0.08)', color: '#5A5A70', border: 'rgba(90,90,112,0.15)' },
  active: { bg: 'rgba(34,197,94,0.12)', color: '#22C55E', border: 'rgba(34,197,94,0.2)' },
  paused: { bg: 'rgba(245,158,11,0.12)', color: '#F59E0B', border: 'rgba(245,158,11,0.2)' },
  completed: { bg: 'rgba(59,130,246,0.12)', color: '#3B82F6', border: 'rgba(59,130,246,0.2)' },
};

export default function StatusBadge({ status }) {
  const config = statusConfig[status] || statusConfig.draft;
  return (
    <span
      className="status-badge capitalize"
      style={{
        background: config.bg,
        color: config.color,
        border: `1px solid ${config.border}`,
      }}
    >
      {status}
    </span>
  );
}

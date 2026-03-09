import { Inbox } from 'lucide-react';

export default function EmptyState({ icon: Icon = Inbox, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rounded-full bg-elevated flex items-center justify-center mb-4">
        <Icon size={28} strokeWidth={1.5} className="text-text-muted" />
      </div>
      <h3 className="font-display text-h4 text-text-primary mb-2">{title}</h3>
      {description && (
        <p className="text-meta text-text-secondary max-w-md mb-6">{description}</p>
      )}
      {action}
    </div>
  );
}

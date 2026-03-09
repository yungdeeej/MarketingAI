import { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Upload, Image, Copy, Trash2, Filter } from 'lucide-react';
import { useCompany } from '../hooks/useCompany';
import { useToast } from '../hooks/useToast';
import { api } from '../lib/api';
import EmptyState from '../components/EmptyState';
import { CardSkeleton } from '../components/Skeleton';

const assetTypes = ['all', 'logo', 'image', 'template', 'font', 'video'];

export default function Assets() {
  const { currentCompany } = useCompany();
  const { addToast } = useToast();
  const queryClient = useQueryClient();
  const fileRef = useRef(null);
  const [filterType, setFilterType] = useState('all');
  const [dragOver, setDragOver] = useState(false);

  const [uploadForm, setUploadForm] = useState({ name: '', asset_type: 'image', url: '' });

  const { data: assets = [], isLoading } = useQuery({
    queryKey: ['assets', currentCompany?.id, filterType],
    queryFn: () => api.assets.list(currentCompany?.id, filterType === 'all' ? undefined : filterType),
    enabled: !!currentCompany?.id,
  });

  const createMutation = useMutation({
    mutationFn: (data) => api.assets.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assets'] });
      setUploadForm({ name: '', asset_type: 'image', url: '' });
      addToast('Asset added', 'success');
    },
    onError: (err) => addToast(err.message, 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.assets.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assets'] });
      addToast('Asset deleted', 'success');
    },
    onError: (err) => addToast(err.message, 'error'),
  });

  const handleUpload = (e) => {
    e.preventDefault();
    if (!uploadForm.name || !uploadForm.url) {
      addToast('Name and URL are required', 'warning');
      return;
    }
    createMutation.mutate({
      ...uploadForm,
      company_id: currentCompany.id,
    });
  };

  const copyUrl = (url) => {
    navigator.clipboard.writeText(url);
    addToast('URL copied', 'info');
  };

  if (!currentCompany) {
    return <EmptyState icon={Image} title="Select a company" description="Choose a company to manage assets" />;
  }

  const typeBadgeColor = {
    logo: 'bg-accent-muted text-accent',
    image: 'bg-info/15 text-info',
    template: 'bg-warning/15 text-warning',
    font: 'bg-success/15 text-success',
    video: 'bg-error/15 text-error',
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-h1 text-text-primary">Brand Assets</h1>

      <div
        className={`card p-8 border-2 border-dashed transition-colors ${
          dragOver ? 'border-accent bg-accent-muted' : 'border-border'
        }`}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); }}
      >
        <form onSubmit={handleUpload} className="space-y-4">
          <div className="text-center mb-4">
            <Upload size={32} className="text-text-muted mx-auto mb-2" strokeWidth={1.5} />
            <p className="text-body text-text-secondary">Add an asset by providing a URL</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <input
              value={uploadForm.name}
              onChange={(e) => setUploadForm({ ...uploadForm, name: e.target.value })}
              placeholder="Asset name"
              className="input"
              required
            />
            <select
              value={uploadForm.asset_type}
              onChange={(e) => setUploadForm({ ...uploadForm, asset_type: e.target.value })}
              className="input"
            >
              {assetTypes.filter((t) => t !== 'all').map((t) => (
                <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
              ))}
            </select>
            <input
              value={uploadForm.url}
              onChange={(e) => setUploadForm({ ...uploadForm, url: e.target.value })}
              placeholder="https://..."
              className="input"
              type="url"
              required
            />
            <button type="submit" disabled={createMutation.isPending} className="btn-primary">
              Add Asset
            </button>
          </div>
        </form>
      </div>

      <div className="flex items-center gap-2">
        <Filter size={16} className="text-text-muted" />
        {assetTypes.map((type) => (
          <button
            key={type}
            onClick={() => setFilterType(type)}
            className={`px-3 py-1 rounded-badge text-meta transition-colors capitalize ${
              filterType === type ? 'bg-accent-muted text-accent' : 'text-text-secondary hover:text-text-primary hover:bg-hover'
            }`}
          >
            {type}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <CardSkeleton key={i} />)}
        </div>
      ) : assets.length === 0 ? (
        <EmptyState
          icon={Image}
          title="No assets yet"
          description="Upload brand assets like logos, images, and templates to keep everything organized."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {assets.map((asset) => (
            <div key={asset.id} className="card overflow-hidden group">
              <div className="h-40 bg-elevated flex items-center justify-center overflow-hidden">
                {['logo', 'image', 'template'].includes(asset.asset_type) ? (
                  <img src={asset.url} alt={asset.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-h2">{asset.asset_type === 'video' ? '🎬' : '🔤'}</span>
                )}
              </div>
              <div className="p-3">
                <p className="text-body text-text-primary font-medium truncate">{asset.name}</p>
                <span className={`inline-block mt-1 px-2 py-0.5 rounded-badge text-meta ${typeBadgeColor[asset.asset_type] || 'bg-elevated text-text-secondary'}`}>
                  {asset.asset_type}
                </span>
                <div className="flex items-center gap-2 mt-3 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => copyUrl(asset.url)} className="btn-secondary text-meta flex items-center gap-1 flex-1">
                    <Copy size={12} /> Copy URL
                  </button>
                  <button onClick={() => deleteMutation.mutate(asset.id)} className="btn-destructive text-meta p-2">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

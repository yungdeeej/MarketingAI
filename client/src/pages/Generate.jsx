import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Sparkles, Copy, RefreshCw, Save, CalendarCheck, X, Loader2, Image } from 'lucide-react';
import { useCompany } from '../hooks/useCompany';
import { useToast } from '../hooks/useToast';
import { api } from '../lib/api';
import Modal from '../components/Modal';

const contentTypes = ['post', 'story', 'reel', 'ad', 'video_script'];
const platforms = ['instagram', 'facebook', 'tiktok', 'google_ads'];
const goals = ['awareness', 'lead_gen', 'enrollment', 'promo'];

export default function Generate() {
  const { currentCompany } = useCompany();
  const { addToast } = useToast();

  const [form, setForm] = useState({
    content_type: 'post',
    platform: 'instagram',
    campaign_goal: 'awareness',
    topic: '',
  });

  const [result, setResult] = useState(null);
  const [editedCaption, setEditedCaption] = useState('');
  const [editedHashtags, setEditedHashtags] = useState([]);
  const [generatedImage, setGeneratedImage] = useState(null);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [scheduleDate, setScheduleDate] = useState('');
  const [scheduleTime, setScheduleTime] = useState('');

  const generateMutation = useMutation({
    mutationFn: () => api.generate.content({ ...form, company_id: currentCompany.id }),
    onSuccess: (data) => {
      setResult(data);
      setEditedCaption(data.caption || '');
      setEditedHashtags(data.hashtags || []);
      setGeneratedImage(null);
      addToast('Content generated successfully', 'success');
    },
    onError: (err) => addToast(err.message, 'error'),
  });

  const imageMutation = useMutation({
    mutationFn: (prompt) => api.generate.image({ prompt }),
    onSuccess: (data) => {
      setGeneratedImage(data.image_url);
      addToast('Image generated', 'success');
    },
    onError: (err) => addToast(err.message, 'error'),
  });

  const saveMutation = useMutation({
    mutationFn: (data) => api.content.create(data),
    onSuccess: () => addToast('Content saved as draft', 'success'),
    onError: (err) => addToast(err.message, 'error'),
  });

  const handleSave = (status = 'draft', scheduledAt = null) => {
    saveMutation.mutate({
      company_id: currentCompany.id,
      type: form.content_type,
      platform: form.platform,
      status,
      copy: {
        caption: editedCaption,
        hashtags: editedHashtags,
        cta: result?.cta,
      },
      image_prompt: result?.image_prompt,
      image_url: generatedImage,
      video_script: result?.video_script,
      scheduled_at: scheduledAt,
    });
    if (scheduleOpen) setScheduleOpen(false);
  };

  const handleSchedule = () => {
    if (!scheduleDate || !scheduleTime) {
      addToast('Please select date and time', 'warning');
      return;
    }
    handleSave('scheduled', `${scheduleDate}T${scheduleTime}:00`);
  };

  const removeHashtag = (index) => {
    setEditedHashtags((prev) => prev.filter((_, i) => i !== index));
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    addToast('Copied to clipboard', 'info');
  };

  if (!currentCompany) {
    return (
      <div className="text-center py-16">
        <p className="text-text-secondary">Select a company to generate content</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-h1 text-text-primary">Generate Content</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6 space-y-5">
          <h2 className="font-display text-h3 text-text-primary">Brief Builder</h2>

          <div>
            <label className="block text-meta text-text-secondary mb-1.5">Content Type</label>
            <select
              value={form.content_type}
              onChange={(e) => setForm({ ...form, content_type: e.target.value })}
              className="input w-full"
            >
              {contentTypes.map((t) => (
                <option key={t} value={t}>{t.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase())}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-meta text-text-secondary mb-1.5">Platform</label>
            <select
              value={form.platform}
              onChange={(e) => setForm({ ...form, platform: e.target.value })}
              className="input w-full"
            >
              {platforms.map((p) => (
                <option key={p} value={p}>{p.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase())}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-meta text-text-secondary mb-1.5">Goal</label>
            <select
              value={form.campaign_goal}
              onChange={(e) => setForm({ ...form, campaign_goal: e.target.value })}
              className="input w-full"
            >
              {goals.map((g) => (
                <option key={g} value={g}>{g.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase())}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-meta text-text-secondary mb-1.5">Topic / Offer (optional)</label>
            <input
              type="text"
              value={form.topic}
              onChange={(e) => setForm({ ...form, topic: e.target.value })}
              placeholder="e.g. Summer sale, new product launch..."
              className="input w-full"
            />
          </div>

          <button
            onClick={() => generateMutation.mutate()}
            disabled={generateMutation.isPending}
            className="btn-cta w-full flex items-center justify-center gap-2"
          >
            {generateMutation.isPending ? (
              <><Loader2 size={18} className="animate-spin" /> Generating...</>
            ) : (
              <><Sparkles size={18} /> Generate</>
            )}
          </button>
        </div>

        {result && (
          <div className="space-y-5">
            <div className="card p-6 space-y-4">
              <h3 className="font-display text-h4 text-text-primary">Caption & Copy</h3>
              <textarea
                value={editedCaption}
                onChange={(e) => setEditedCaption(e.target.value)}
                rows={5}
                className="input w-full resize-y"
              />
              <div className="flex justify-between items-center">
                <span className="text-meta text-text-muted">{editedCaption.length} characters</span>
                <button onClick={() => copyToClipboard(editedCaption)} className="btn-secondary flex items-center gap-1.5 text-meta">
                  <Copy size={14} /> Copy
                </button>
              </div>
            </div>

            <div className="card p-6">
              <h3 className="font-display text-h4 text-text-primary mb-3">Hashtags</h3>
              <div className="flex flex-wrap gap-2">
                {editedHashtags.map((tag, i) => (
                  <span key={i} className="inline-flex items-center gap-1 bg-accent-muted text-accent px-3 py-1 rounded-full text-meta">
                    {tag}
                    <button onClick={() => removeHashtag(i)} className="hover:text-white transition-colors">
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {result.ad_variations && (
              <div className="card p-6">
                <h3 className="font-display text-h4 text-text-primary mb-3">Ad Variations</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {result.ad_variations.map((ad, i) => (
                    <div key={i} className="bg-elevated rounded-button p-4 border border-border space-y-2">
                      <p className="font-medium text-text-primary text-body">{ad.headline}</p>
                      <p className="text-meta text-text-secondary">{ad.primary_text}</p>
                      <p className="text-meta text-text-muted">{ad.description}</p>
                      <button
                        onClick={() => copyToClipboard(`${ad.headline}\n${ad.primary_text}\n${ad.description}`)}
                        className="btn-secondary text-meta flex items-center gap-1 mt-2"
                      >
                        <Copy size={12} /> Copy
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="card p-6 space-y-3">
              <h3 className="font-display text-h4 text-text-primary">Image Prompt</h3>
              <p className="text-body text-text-secondary bg-elevated rounded-button p-3 border border-border">
                {result.image_prompt}
              </p>
              <button
                onClick={() => imageMutation.mutate(result.image_prompt)}
                disabled={imageMutation.isPending}
                className="btn-secondary flex items-center gap-2"
              >
                {imageMutation.isPending ? (
                  <><Loader2 size={16} className="animate-spin" /> Generating...</>
                ) : (
                  <><Image size={16} /> Generate Image</>
                )}
              </button>
              {generatedImage && (
                <img src={generatedImage} alt="Generated" className="w-full rounded-card border border-border mt-3" />
              )}
            </div>

            {result.video_script && (
              <div className="card p-6">
                <h3 className="font-display text-h4 text-text-primary mb-3">Video Script</h3>
                <div className="space-y-3">
                  {[
                    { label: 'Hook', value: result.video_script.hook },
                    { label: 'Value Prop', value: result.video_script.value_prop },
                    { label: 'CTA', value: result.video_script.cta },
                    { label: 'B-Roll Notes', value: result.video_script.broll_notes },
                  ].map(({ label, value }) => (
                    <div key={label} className="bg-elevated rounded-button p-3 border border-border">
                      <span className="text-meta text-accent font-medium block mb-1">{label}</span>
                      <p className="text-body text-text-secondary">{value}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {result && (
        <div className="sticky bottom-0 bg-base/90 backdrop-blur-sm border-t border-border py-4 -mx-6 px-6 flex items-center gap-3">
          <button
            onClick={() => handleSave('draft')}
            disabled={saveMutation.isPending}
            className="btn-secondary flex items-center gap-2"
          >
            <Save size={16} /> Save as Draft
          </button>
          <button
            onClick={() => setScheduleOpen(true)}
            className="btn-primary flex items-center gap-2"
          >
            <CalendarCheck size={16} /> Approve & Schedule
          </button>
          <button
            onClick={() => generateMutation.mutate()}
            disabled={generateMutation.isPending}
            className="btn-secondary flex items-center gap-2 ml-auto"
          >
            <RefreshCw size={16} /> Regenerate
          </button>
        </div>
      )}

      <Modal isOpen={scheduleOpen} onClose={() => setScheduleOpen(false)} title="Schedule Content">
        <div className="space-y-4">
          <div>
            <label className="block text-meta text-text-secondary mb-1.5">Date</label>
            <input
              type="date"
              value={scheduleDate}
              onChange={(e) => setScheduleDate(e.target.value)}
              className="input w-full"
            />
          </div>
          <div>
            <label className="block text-meta text-text-secondary mb-1.5">Time</label>
            <input
              type="time"
              value={scheduleTime}
              onChange={(e) => setScheduleTime(e.target.value)}
              className="input w-full"
            />
          </div>
          <div>
            <label className="block text-meta text-text-secondary mb-1.5">Platform</label>
            <input type="text" value={form.platform.replace('_', ' ')} readOnly className="input w-full opacity-60" />
          </div>
          <button onClick={handleSchedule} className="btn-primary w-full">Confirm Schedule</button>
        </div>
      </Modal>
    </div>
  );
}

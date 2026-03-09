import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Building2, ChevronRight, ChevronLeft, Check, Plus, X } from 'lucide-react';
import { useCompany } from '../hooks/useCompany';
import { useToast } from '../hooks/useToast';
import { api } from '../lib/api';

const steps = [
  { title: 'Company Basics', description: 'Name, Industry, Tagline' },
  { title: 'Audience', description: 'Target demographics' },
  { title: 'Voice & Tone', description: 'Brand personality' },
  { title: 'Content Pillars', description: 'Key topics' },
  { title: 'Promotions', description: 'Current offers' },
  { title: 'Brand Colors', description: 'Visual identity' },
];

const tones = ['professional', 'casual', 'inspirational', 'urgent', 'playful'];

export default function BrandSetup() {
  const { currentCompany, selectCompany } = useCompany();
  const { addToast } = useToast();
  const queryClient = useQueryClient();
  const [step, setStep] = useState(0);

  const [form, setForm] = useState({
    name: '',
    industry: '',
    tagline: '',
    audience_description: '',
    tone: 'professional',
    voice_notes: '',
    content_pillars: [''],
    active_promotions: '',
    brand_colors: { primary: '#6C63FF', secondary: '#111118', accent: '#22C55E' },
  });

  useEffect(() => {
    if (currentCompany) {
      setForm({
        name: currentCompany.name || '',
        industry: currentCompany.industry || '',
        tagline: currentCompany.tagline || '',
        audience_description: currentCompany.audience_description || '',
        tone: currentCompany.tone || 'professional',
        voice_notes: currentCompany.brand_profile?.voice_notes || '',
        content_pillars: currentCompany.content_pillars?.length > 0 ? currentCompany.content_pillars : [''],
        active_promotions: currentCompany.active_promotions || '',
        brand_colors: currentCompany.brand_colors || { primary: '#6C63FF', secondary: '#111118', accent: '#22C55E' },
      });
    }
  }, [currentCompany]);

  const saveMutation = useMutation({
    mutationFn: (data) =>
      currentCompany ? api.companies.update(currentCompany.id, data) : api.companies.create(data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      selectCompany(data);
      addToast(currentCompany ? 'Brand profile updated' : 'Brand profile created', 'success');
    },
    onError: (err) => addToast(err.message, 'error'),
  });

  const handleSave = () => {
    if (!form.name.trim()) {
      addToast('Company name is required', 'warning');
      setStep(0);
      return;
    }

    const pillars = form.content_pillars.filter((p) => p.trim());
    saveMutation.mutate({
      name: form.name,
      industry: form.industry,
      tagline: form.tagline,
      audience_description: form.audience_description,
      tone: form.tone,
      content_pillars: pillars,
      active_promotions: form.active_promotions,
      brand_colors: form.brand_colors,
    });
  };

  const addPillar = () => {
    if (form.content_pillars.length < 5) {
      setForm({ ...form, content_pillars: [...form.content_pillars, ''] });
    }
  };

  const removePillar = (index) => {
    setForm({ ...form, content_pillars: form.content_pillars.filter((_, i) => i !== index) });
  };

  const updatePillar = (index, value) => {
    const pillars = [...form.content_pillars];
    pillars[index] = value;
    setForm({ ...form, content_pillars: pillars });
  };

  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-meta text-text-secondary mb-1.5">Company Name *</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input w-full" required />
            </div>
            <div>
              <label className="block text-meta text-text-secondary mb-1.5">Industry</label>
              <input value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} className="input w-full" placeholder="e.g. Education, E-commerce, SaaS..." />
            </div>
            <div>
              <label className="block text-meta text-text-secondary mb-1.5">Tagline</label>
              <input value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} className="input w-full" placeholder="Your brand's tagline" />
            </div>
          </div>
        );
      case 1:
        return (
          <div>
            <label className="block text-meta text-text-secondary mb-1.5">Target Audience Description</label>
            <textarea
              value={form.audience_description}
              onChange={(e) => setForm({ ...form, audience_description: e.target.value })}
              rows={6}
              className="input w-full"
              placeholder="Describe your target audience: demographics, pain points, desires, and what outcome they're looking for..."
            />
          </div>
        );
      case 2:
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-meta text-text-secondary mb-1.5">Brand Tone</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {tones.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setForm({ ...form, tone: t })}
                    className={`px-4 py-2.5 rounded-button border text-body capitalize transition-all ${
                      form.tone === t
                        ? 'border-accent bg-accent-muted text-accent'
                        : 'border-border text-text-secondary hover:border-border-strong hover:bg-hover'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-meta text-text-secondary mb-1.5">Brand Voice Notes</label>
              <textarea
                value={form.voice_notes}
                onChange={(e) => setForm({ ...form, voice_notes: e.target.value })}
                rows={4}
                className="input w-full"
                placeholder="Any additional notes about how your brand communicates..."
              />
            </div>
          </div>
        );
      case 3:
        return (
          <div className="space-y-3">
            <p className="text-meta text-text-secondary">Add up to 5 content pillars — key themes your content revolves around.</p>
            {form.content_pillars.map((pillar, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  value={pillar}
                  onChange={(e) => updatePillar(i, e.target.value)}
                  className="input flex-1"
                  placeholder={`Pillar ${i + 1}`}
                />
                {form.content_pillars.length > 1 && (
                  <button type="button" onClick={() => removePillar(i)} className="text-text-muted hover:text-error transition-colors">
                    <X size={16} />
                  </button>
                )}
              </div>
            ))}
            {form.content_pillars.length < 5 && (
              <button type="button" onClick={addPillar} className="btn-secondary flex items-center gap-1 text-meta">
                <Plus size={14} /> Add Pillar
              </button>
            )}
          </div>
        );
      case 4:
        return (
          <div>
            <label className="block text-meta text-text-secondary mb-1.5">Active Promotions & Key Messages</label>
            <textarea
              value={form.active_promotions}
              onChange={(e) => setForm({ ...form, active_promotions: e.target.value })}
              rows={6}
              className="input w-full"
              placeholder="List current offers, seasonal campaigns, or key messages you want to promote..."
            />
          </div>
        );
      case 5:
        return (
          <div className="space-y-4">
            {['primary', 'secondary', 'accent'].map((key) => (
              <div key={key} className="flex items-center gap-4">
                <label className="text-body text-text-secondary capitalize w-24">{key}</label>
                <input
                  type="color"
                  value={form.brand_colors[key]}
                  onChange={(e) => setForm({ ...form, brand_colors: { ...form.brand_colors, [key]: e.target.value } })}
                  className="w-12 h-10 rounded-button border border-border cursor-pointer bg-transparent"
                />
                <input
                  value={form.brand_colors[key]}
                  onChange={(e) => setForm({ ...form, brand_colors: { ...form.brand_colors, [key]: e.target.value } })}
                  className="input w-32"
                />
                <div
                  className="w-20 h-10 rounded-button border border-border"
                  style={{ background: form.brand_colors[key] }}
                />
              </div>
            ))}
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="font-display text-h1 text-text-primary">Brand Setup</h1>

      <div className="flex items-center gap-1 overflow-x-auto pb-2">
        {steps.map((s, i) => (
          <button
            key={i}
            onClick={() => setStep(i)}
            className={`flex items-center gap-2 px-3 py-2 rounded-button text-meta whitespace-nowrap transition-all ${
              i === step
                ? 'bg-accent-muted text-accent'
                : i < step
                ? 'text-success'
                : 'text-text-muted hover:text-text-secondary'
            }`}
          >
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-meta border ${
              i === step
                ? 'border-accent bg-accent text-white'
                : i < step
                ? 'border-success bg-success text-white'
                : 'border-border'
            }`}>
              {i < step ? <Check size={12} /> : i + 1}
            </span>
            <span className="hidden sm:inline">{s.title}</span>
            {i < steps.length - 1 && <ChevronRight size={14} className="text-text-muted ml-1" />}
          </button>
        ))}
      </div>

      <div className="card p-6">
        <h2 className="font-display text-h3 text-text-primary mb-1">{steps[step].title}</h2>
        <p className="text-meta text-text-muted mb-5">{steps[step].description}</p>
        {renderStep()}
      </div>

      <div className="flex items-center justify-between">
        <button
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0}
          className="btn-secondary flex items-center gap-2 disabled:opacity-30"
        >
          <ChevronLeft size={16} /> Previous
        </button>

        {step < steps.length - 1 ? (
          <button onClick={() => setStep((s) => s + 1)} className="btn-primary flex items-center gap-2">
            Next <ChevronRight size={16} />
          </button>
        ) : (
          <button
            onClick={handleSave}
            disabled={saveMutation.isPending}
            className="btn-primary flex items-center gap-2"
          >
            <Check size={16} /> {currentCompany ? 'Update Profile' : 'Create Profile'}
          </button>
        )}
      </div>
    </div>
  );
}

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Swords, Loader2, Target, Lightbulb, Megaphone, ArrowRight } from 'lucide-react';
import { useCompany } from '../hooks/useCompany';
import { useToast } from '../hooks/useToast';
import { api } from '../lib/api';
import EmptyState from '../components/EmptyState';

export default function Competitors() {
  const { currentCompany } = useCompany();
  const { addToast } = useToast();

  const [competitorName, setCompetitorName] = useState('');
  const [competitorDescription, setCompetitorDescription] = useState('');
  const [analysis, setAnalysis] = useState(null);

  const analyzeMutation = useMutation({
    mutationFn: () => api.generate.competitorAnalysis({
      company_id: currentCompany.id,
      competitor_name: competitorName,
      competitor_description: competitorDescription,
    }),
    onSuccess: (data) => {
      setAnalysis(data);
      addToast('Competitor analysis complete', 'success');
    },
    onError: (err) => addToast(err.message, 'error'),
  });

  const handleAnalyze = (e) => {
    e.preventDefault();
    if (!competitorName.trim() || !competitorDescription.trim()) {
      addToast('Please fill in both fields', 'warning');
      return;
    }
    analyzeMutation.mutate();
  };

  if (!currentCompany) {
    return <EmptyState icon={Swords} title="Select a company" description="Choose a company to run competitor analysis" />;
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-h1 text-text-primary">Competitor Analysis</h1>

      <form onSubmit={handleAnalyze} className="card p-6 space-y-4">
        <p className="text-body text-text-secondary">
          Enter a competitor's details and let AI analyze positioning, content gaps, and counter-messaging strategies.
        </p>
        <div>
          <label className="block text-meta text-text-secondary mb-1.5">Competitor Name</label>
          <input
            value={competitorName}
            onChange={(e) => setCompetitorName(e.target.value)}
            className="input w-full"
            placeholder="e.g. General Assembly, Codecademy, Coursera..."
            required
          />
        </div>
        <div>
          <label className="block text-meta text-text-secondary mb-1.5">What do they offer?</label>
          <textarea
            value={competitorDescription}
            onChange={(e) => setCompetitorDescription(e.target.value)}
            className="input w-full"
            rows={3}
            placeholder="Describe their key offerings, target audience, pricing, and messaging..."
            required
          />
        </div>
        <button type="submit" disabled={analyzeMutation.isPending} className="btn-primary flex items-center gap-2">
          {analyzeMutation.isPending ? <><Loader2 size={16} className="animate-spin" /> Analyzing...</> : <><Swords size={16} /> Analyze Competitor</>}
        </button>
      </form>

      {analysis && (
        <div className="space-y-6">
          {/* SWOT-style Positioning Map */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="card p-5">
              <h3 className="font-display text-h4 text-success mb-3">Our Strengths</h3>
              <ul className="space-y-2">
                {analysis.positioning_map.our_strengths.map((s, i) => (
                  <li key={i} className="text-body text-text-secondary flex gap-2"><span className="text-success mt-1">+</span>{s}</li>
                ))}
              </ul>
            </div>
            <div className="card p-5">
              <h3 className="font-display text-h4 text-warning mb-3">Their Strengths</h3>
              <ul className="space-y-2">
                {analysis.positioning_map.their_strengths.map((s, i) => (
                  <li key={i} className="text-body text-text-secondary flex gap-2"><span className="text-warning mt-1">!</span>{s}</li>
                ))}
              </ul>
            </div>
            <div className="card p-5">
              <h3 className="font-display text-h4 text-info mb-3">Opportunities</h3>
              <ul className="space-y-2">
                {analysis.positioning_map.opportunities.map((s, i) => (
                  <li key={i} className="text-body text-text-secondary flex gap-2"><Target size={14} className="text-info mt-1 flex-shrink-0" />{s}</li>
                ))}
              </ul>
            </div>
            <div className="card p-5">
              <h3 className="font-display text-h4 text-error mb-3">Threats</h3>
              <ul className="space-y-2">
                {analysis.positioning_map.threats.map((s, i) => (
                  <li key={i} className="text-body text-text-secondary flex gap-2"><span className="text-error mt-1">!</span>{s}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Content Gaps */}
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-4">
              <Lightbulb size={18} className="text-warning" strokeWidth={1.5} />
              <h3 className="font-display text-h3 text-text-primary">Content Gap Opportunities</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {analysis.content_gaps.map((gap, i) => (
                <div key={i} className="bg-elevated rounded-button p-4 border border-border">
                  <p className="text-body text-text-secondary">{gap}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Counter-Messaging */}
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-4">
              <Swords size={18} className="text-accent" strokeWidth={1.5} />
              <h3 className="font-display text-h3 text-text-primary">Counter-Messaging Playbook</h3>
            </div>
            <div className="space-y-4">
              {analysis.counter_messaging.map((cm, i) => (
                <div key={i} className="bg-elevated rounded-card p-5 border border-border">
                  <div className="flex items-start gap-3 mb-3">
                    <span className="px-2 py-0.5 rounded-badge text-meta bg-error/10 text-error border border-error/20">Their Claim</span>
                    <p className="text-body text-text-secondary">{cm.their_claim}</p>
                  </div>
                  <div className="flex items-start gap-3 mb-3">
                    <span className="px-2 py-0.5 rounded-badge text-meta bg-success/10 text-success border border-success/20 whitespace-nowrap">Our Response</span>
                    <p className="text-body text-text-primary">{cm.our_response}</p>
                  </div>
                  <div className="flex items-center gap-2 mt-3 pt-3 border-t border-border">
                    <ArrowRight size={14} className="text-accent" />
                    <span className="text-meta text-accent font-medium">Post Idea:</span>
                    <span className="text-meta text-text-secondary">{cm.suggested_post_topic}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recommended Campaigns */}
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-4">
              <Megaphone size={18} className="text-accent" strokeWidth={1.5} />
              <h3 className="font-display text-h3 text-text-primary">Recommended Campaigns</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {analysis.recommended_campaigns.map((c, i) => (
                <div key={i} className="bg-elevated rounded-card p-5 border border-border hover:border-border-strong transition-colors">
                  <h4 className="font-display text-h4 text-text-primary mb-2">{c.name}</h4>
                  <span className="text-meta text-accent bg-accent-muted px-2 py-0.5 rounded-badge capitalize">{c.objective}</span>
                  <p className="text-body text-text-secondary mt-3">{c.key_message}</p>
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {c.content_types.map((ct) => (
                      <span key={ct} className="text-meta text-text-muted bg-hover px-2 py-0.5 rounded-badge capitalize">{ct.replace('_', ' ')}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

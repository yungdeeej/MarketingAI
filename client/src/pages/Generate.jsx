import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import {
  Sparkles, Copy, RefreshCw, Save, CalendarCheck, X, Loader2, Image,
  Users, Target, Zap, BarChart3, FlaskConical, ChevronDown, ChevronUp,
} from 'lucide-react';
import { useCompany } from '../hooks/useCompany';
import { useToast } from '../hooks/useToast';
import { api } from '../lib/api';
import Modal from '../components/Modal';

const EDUCATION_TEMPLATES = [
  { id: 'enrollment_urgency', name: 'Enrollment Deadline Push', description: 'Create urgency around enrollment closing dates', category: 'enrollment', defaults: { content_type: 'ad', campaign_goal: 'enrollment', topic: 'Enrollment closes in [X] days — seats are limited. Lock in your spot and save with early-bird pricing.' } },
  { id: 'student_success', name: 'Student Success Story', description: 'Showcase a student transformation journey', category: 'social_proof', defaults: { content_type: 'reel', campaign_goal: 'awareness', topic: 'Student spotlight: from [previous role] to [new role] in [X] weeks. Hear their story.' } },
  { id: 'course_launch', name: 'New Course Announcement', description: 'Drive excitement for a new program launch', category: 'launch', defaults: { content_type: 'post', campaign_goal: 'awareness', topic: 'Introducing our newest program: [course name]. Designed for [audience] who want to [outcome].' } },
  { id: 'webinar_invite', name: 'Free Webinar Invite', description: 'Top-of-funnel lead gen through free educational content', category: 'lead_gen', defaults: { content_type: 'ad', campaign_goal: 'lead_gen', topic: 'Free live masterclass: [topic]. Learn [key takeaway] in 60 minutes. Limited seats.' } },
  { id: 'alumni_testimonial', name: 'Alumni Testimonial', description: 'Leverage alumni success for credibility', category: 'social_proof', defaults: { content_type: 'post', campaign_goal: 'enrollment', topic: '"[Quote from alumni about outcome]" — [Name], [Current Role] at [Company]. Graduate of [Program].' } },
  { id: 'behind_the_scenes', name: 'Day in the Life', description: 'Show prospective students what the experience looks like', category: 'engagement', defaults: { content_type: 'story', campaign_goal: 'awareness', topic: 'A real day inside our [program] bootcamp: morning standup, hands-on projects, mentor sessions, and more.' } },
  { id: 'career_stats', name: 'Career Outcome Stats', description: 'Data-driven post about graduate outcomes', category: 'social_proof', defaults: { content_type: 'post', campaign_goal: 'enrollment', topic: 'Our graduates see an average [X]% salary increase within 6 months. Here are the numbers.' } },
  { id: 'scholarship_promo', name: 'Scholarship / Financial Aid', description: 'Remove price objection with scholarship messaging', category: 'enrollment', defaults: { content_type: 'ad', campaign_goal: 'enrollment', topic: 'Scholarships available: up to [X]% off tuition. Apply by [date]. Don\'t let cost hold you back.' } },
  { id: 'industry_insight', name: 'Industry Trend Report', description: 'Position brand as thought leader', category: 'thought_leadership', defaults: { content_type: 'post', campaign_goal: 'awareness', topic: '[Industry] hiring is up [X]% this quarter. Here\'s what skills employers actually want.' } },
  { id: 'open_house', name: 'Open House / Info Session', description: 'Drive attendance to admissions events', category: 'lead_gen', defaults: { content_type: 'ad', campaign_goal: 'lead_gen', topic: 'Virtual open house this [day]. Meet instructors, tour the platform, and get your questions answered live.' } },
  { id: 'comparison', name: 'Us vs. Traditional Education', description: 'Differentiate from universities', category: 'positioning', defaults: { content_type: 'post', campaign_goal: 'awareness', topic: '4 years and $120K for a degree, or 12 weeks and a fraction of the cost for job-ready skills.' } },
  { id: 'employer_partner', name: 'Employer Partnership', description: 'Showcase hiring partners for credibility', category: 'social_proof', defaults: { content_type: 'post', campaign_goal: 'enrollment', topic: 'Our graduates now work at [Partner 1], [Partner 2], and [Partner 3].' } },
];

const STUDENT_PERSONAS = [
  { id: 'career_switcher', name: 'The Career Switcher', age: '28-40', pain: 'Stuck in a dead-end career, wants to break into tech', desire: 'A clear path to a new career without a 4-year degree', hooks: ['It\'s not too late to pivot.', 'No CS degree? No problem.', 'Your second act starts here.'], objections: ['Can I learn at my age?', 'Will employers hire bootcamp grads?', 'I can\'t quit my job to study'] },
  { id: 'upskiller', name: 'The Upskiller', age: '25-35', pain: 'Plateauing in career, needs new skills for promotion', desire: 'Targeted learning that translates to a raise', hooks: ['Your manager won\'t promote you for doing the same thing.', 'The skill gap is smaller than you think.'], objections: ['No time with full-time job', 'My company should pay', 'Will this help me get promoted?'] },
  { id: 'fresh_grad', name: 'The Fresh Graduate', age: '21-26', pain: 'Has a degree but can\'t land a job', desire: 'Portfolio-building skills that make them hireable', hooks: ['Your degree got you the interview. We\'ll get you the job.', '4 years of theory. 12 weeks of doing.'], objections: ['Already spent too much on education', 'How is this different from YouTube?', 'What if I still can\'t get hired?'] },
  { id: 'parent_learner', name: 'The Parent Learner', age: '30-45', pain: 'Wants better career but has zero schedule flexibility', desire: 'Flexible, self-paced learning around family', hooks: ['Learn after bedtime. Launch a career by breakfast.', 'Built for the busiest people in the room.'], objections: ['No free time', 'What if I fall behind?', 'Is the investment worth it for my family?'] },
  { id: 'entrepreneur', name: 'The Aspiring Founder', age: '25-38', pain: 'Has a business idea but lacks technical skills', desire: 'Enough tech literacy to build an MVP', hooks: ['Stop paying devs to build your vision.', 'The best founders understand the code.'], objections: ['Don\'t need to be a developer', 'Just need to hire right people', 'Is this relevant for non-tech founders?'] },
];

const FUNNEL_STAGES = [
  { id: 'awareness', name: 'Awareness', description: 'Attract new prospects' },
  { id: 'consideration', name: 'Consideration', description: 'Educate & build trust' },
  { id: 'decision', name: 'Decision', description: 'Overcome objections' },
  { id: 'action', name: 'Action', description: 'Drive enrollment' },
  { id: 'retention', name: 'Retention', description: 'Keep students engaged' },
];

const TEMPLATE_CATEGORIES = {
  enrollment: { label: 'Enrollment', color: '#22C55E' },
  social_proof: { label: 'Social Proof', color: '#F59E0B' },
  launch: { label: 'Launch', color: '#6C63FF' },
  lead_gen: { label: 'Lead Gen', color: '#3B82F6' },
  engagement: { label: 'Engagement', color: '#EC4899' },
  thought_leadership: { label: 'Thought Leadership', color: '#8B5CF6' },
  positioning: { label: 'Positioning', color: '#EF4444' },
};

const contentTypes = ['post', 'story', 'reel', 'ad', 'video_script', 'email'];
const platforms = ['instagram', 'facebook', 'tiktok', 'google_ads', 'email'];
const goals = ['awareness', 'lead_gen', 'enrollment', 'promo', 'retention'];

export default function Generate() {
  const { currentCompany } = useCompany();
  const { addToast } = useToast();

  const [form, setForm] = useState({ content_type: 'post', platform: 'instagram', campaign_goal: 'awareness', topic: '' });
  const [selectedPersona, setSelectedPersona] = useState(null);
  const [selectedFunnel, setSelectedFunnel] = useState(null);
  const [showTemplates, setShowTemplates] = useState(false);
  const [templateFilter, setTemplateFilter] = useState('all');
  const [showPersonas, setShowPersonas] = useState(false);
  const [showFunnel, setShowFunnel] = useState(false);

  const [result, setResult] = useState(null);
  const [editedCaption, setEditedCaption] = useState('');
  const [editedHashtags, setEditedHashtags] = useState([]);
  const [generatedImage, setGeneratedImage] = useState(null);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [scheduleDate, setScheduleDate] = useState('');
  const [scheduleTime, setScheduleTime] = useState('');
  const [abVariants, setAbVariants] = useState(null);
  const [contentScore, setContentScore] = useState(null);

  const generateMutation = useMutation({
    mutationFn: () => api.generate.content({
      ...form, company_id: currentCompany.id,
      ...(selectedPersona ? { persona: selectedPersona } : {}),
      ...(selectedFunnel ? { funnel_stage: selectedFunnel } : {}),
    }),
    onSuccess: (data) => {
      setResult(data); setEditedCaption(data.caption || ''); setEditedHashtags(data.hashtags || []);
      setGeneratedImage(null); setAbVariants(null); setContentScore(null);
      addToast('Content generated successfully', 'success');
    },
    onError: (err) => addToast(err.message, 'error'),
  });

  const imageMutation = useMutation({
    mutationFn: (prompt) => api.generate.image({ prompt }),
    onSuccess: (data) => { setGeneratedImage(data.image_url); addToast('Image generated', 'success'); },
    onError: (err) => addToast(err.message, 'error'),
  });

  const abMutation = useMutation({
    mutationFn: () => api.generate.abVariants({
      company_id: currentCompany.id, platform: form.platform,
      original_content: { caption: editedCaption, cta: result?.cta, ad_variations: result?.ad_variations },
    }),
    onSuccess: (data) => { setAbVariants(data); addToast('A/B variants generated', 'success'); },
    onError: (err) => addToast(err.message, 'error'),
  });

  const scoreMutation = useMutation({
    mutationFn: () => api.generate.score({
      company_id: currentCompany.id, platform: form.platform, content_type: form.content_type,
      content: { caption: editedCaption, cta: result?.cta, hashtags: editedHashtags, ad_variations: result?.ad_variations },
    }),
    onSuccess: (data) => { setContentScore(data); addToast('Content scored', 'success'); },
    onError: (err) => addToast(err.message, 'error'),
  });

  const saveMutation = useMutation({
    mutationFn: (data) => api.content.create(data),
    onSuccess: () => addToast('Content saved as draft', 'success'),
    onError: (err) => addToast(err.message, 'error'),
  });

  const handleSave = (status = 'draft', scheduledAt = null) => {
    saveMutation.mutate({
      company_id: currentCompany.id, type: form.content_type, platform: form.platform, status,
      copy: { caption: editedCaption, hashtags: editedHashtags, cta: result?.cta },
      image_prompt: result?.image_prompt, image_url: generatedImage,
      video_script: result?.video_script, scheduled_at: scheduledAt,
    });
    if (scheduleOpen) setScheduleOpen(false);
  };

  const handleSchedule = () => {
    if (!scheduleDate || !scheduleTime) { addToast('Please select date and time', 'warning'); return; }
    handleSave('scheduled', `${scheduleDate}T${scheduleTime}:00`);
  };

  const applyTemplate = (t) => {
    setForm({ ...form, content_type: t.defaults.content_type, campaign_goal: t.defaults.campaign_goal, topic: t.defaults.topic });
    setShowTemplates(false);
    addToast(`Template applied: ${t.name}`, 'info');
  };

  const removeHashtag = (i) => setEditedHashtags((prev) => prev.filter((_, idx) => idx !== i));
  const copyToClipboard = (text) => { navigator.clipboard.writeText(text); addToast('Copied to clipboard', 'info'); };
  const getScoreColor = (s) => s >= 80 ? 'text-success' : s >= 60 ? 'text-warning' : 'text-error';

  const filteredTemplates = templateFilter === 'all' ? EDUCATION_TEMPLATES : EDUCATION_TEMPLATES.filter((t) => t.category === templateFilter);

  if (!currentCompany) {
    return <div className="text-center py-16"><p className="text-text-secondary">Select a company to generate content</p></div>;
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-h1 text-text-primary">Generate Content</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-5">
          {/* Quick Templates */}
          <div className="card p-5">
            <button onClick={() => setShowTemplates(!showTemplates)} className="flex items-center justify-between w-full">
              <div className="flex items-center gap-2">
                <Zap size={18} className="text-warning" strokeWidth={1.5} />
                <span className="font-display text-h4 text-text-primary">Quick Templates</span>
                <span className="text-meta text-accent bg-accent-muted px-2 py-0.5 rounded-badge">Education</span>
              </div>
              {showTemplates ? <ChevronUp size={16} className="text-text-muted" /> : <ChevronDown size={16} className="text-text-muted" />}
            </button>
            {showTemplates && (
              <div className="mt-4 space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  <button onClick={() => setTemplateFilter('all')} className={`px-2.5 py-1 rounded-badge text-meta transition-colors ${templateFilter === 'all' ? 'bg-accent-muted text-accent' : 'text-text-muted hover:text-text-secondary'}`}>All</button>
                  {Object.entries(TEMPLATE_CATEGORIES).map(([key, cat]) => (
                    <button key={key} onClick={() => setTemplateFilter(key)}
                      className={`px-2.5 py-1 rounded-badge text-meta transition-colors ${templateFilter === key ? 'text-white' : 'text-text-muted hover:text-text-secondary'}`}
                      style={templateFilter === key ? { background: `${cat.color}22`, color: cat.color } : {}}>
                      {cat.label}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-1 gap-2 max-h-[300px] overflow-y-auto">
                  {filteredTemplates.map((t) => (
                    <button key={t.id} onClick={() => applyTemplate(t)}
                      className="text-left bg-elevated border border-border rounded-button p-3 hover:border-border-strong hover:bg-hover transition-all group">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-body text-text-primary group-hover:text-accent transition-colors">{t.name}</span>
                        <span className="text-meta px-1.5 py-0.5 rounded-badge" style={{ background: `${TEMPLATE_CATEGORIES[t.category]?.color}15`, color: TEMPLATE_CATEGORIES[t.category]?.color }}>
                          {TEMPLATE_CATEGORIES[t.category]?.label}
                        </span>
                      </div>
                      <p className="text-meta text-text-muted mt-1">{t.description}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Brief Builder */}
          <div className="card p-6 space-y-5">
            <h2 className="font-display text-h3 text-text-primary">Brief Builder</h2>
            <div>
              <label className="block text-meta text-text-secondary mb-1.5">Content Type</label>
              <select value={form.content_type} onChange={(e) => setForm({ ...form, content_type: e.target.value })} className="input w-full">
                {contentTypes.map((t) => <option key={t} value={t}>{t.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase())}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-meta text-text-secondary mb-1.5">Platform</label>
              <select value={form.platform} onChange={(e) => setForm({ ...form, platform: e.target.value })} className="input w-full">
                {platforms.map((p) => <option key={p} value={p}>{p.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase())}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-meta text-text-secondary mb-1.5">Goal</label>
              <select value={form.campaign_goal} onChange={(e) => setForm({ ...form, campaign_goal: e.target.value })} className="input w-full">
                {goals.map((g) => <option key={g} value={g}>{g.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase())}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-meta text-text-secondary mb-1.5">Topic / Offer</label>
              <textarea value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} placeholder="e.g. Spring enrollment 30% off, student success story..." className="input w-full" rows={2} />
            </div>

            {/* Persona Targeting */}
            <div>
              <button onClick={() => setShowPersonas(!showPersonas)} className="flex items-center gap-2 text-body text-text-secondary hover:text-text-primary transition-colors">
                <Users size={16} strokeWidth={1.5} /><span>Target Persona</span>
                {selectedPersona && <span className="text-meta text-accent bg-accent-muted px-2 py-0.5 rounded-badge">{selectedPersona.name}</span>}
                {showPersonas ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>
              {showPersonas && (
                <div className="mt-3 space-y-2">
                  <button onClick={() => setSelectedPersona(null)}
                    className={`w-full text-left px-3 py-2 rounded-button text-meta transition-all ${!selectedPersona ? 'bg-accent-muted text-accent border border-accent/20' : 'border border-border text-text-muted hover:text-text-secondary'}`}>
                    No specific persona (broad targeting)
                  </button>
                  {STUDENT_PERSONAS.map((p) => (
                    <button key={p.id} onClick={() => { setSelectedPersona(p); setShowPersonas(false); }}
                      className={`w-full text-left px-3 py-2.5 rounded-button transition-all ${selectedPersona?.id === p.id ? 'bg-accent-muted text-accent border border-accent/20' : 'border border-border text-text-secondary hover:border-border-strong hover:bg-hover'}`}>
                      <span className="font-medium text-body">{p.name}</span>
                      <span className="text-meta text-text-muted ml-2">Age {p.age}</span>
                      <p className="text-meta text-text-muted mt-0.5 line-clamp-1">{p.pain}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Funnel Stage */}
            <div>
              <button onClick={() => setShowFunnel(!showFunnel)} className="flex items-center gap-2 text-body text-text-secondary hover:text-text-primary transition-colors">
                <Target size={16} strokeWidth={1.5} /><span>Funnel Stage</span>
                {selectedFunnel && <span className="text-meta text-accent bg-accent-muted px-2 py-0.5 rounded-badge capitalize">{selectedFunnel}</span>}
                {showFunnel ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>
              {showFunnel && (
                <div className="mt-3 flex flex-wrap gap-2">
                  <button onClick={() => setSelectedFunnel(null)}
                    className={`px-3 py-1.5 rounded-button text-meta transition-all ${!selectedFunnel ? 'bg-accent-muted text-accent border border-accent/20' : 'border border-border text-text-muted hover:text-text-secondary'}`}>
                    Auto
                  </button>
                  {FUNNEL_STAGES.map((s) => (
                    <button key={s.id} onClick={() => { setSelectedFunnel(s.id); setShowFunnel(false); }}
                      className={`px-3 py-1.5 rounded-button text-meta transition-all ${selectedFunnel === s.id ? 'bg-accent-muted text-accent border border-accent/20' : 'border border-border text-text-muted hover:text-text-secondary'}`}>
                      {s.name} <span className="text-text-muted ml-1">· {s.description}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button onClick={() => generateMutation.mutate()} disabled={generateMutation.isPending} className="btn-cta w-full flex items-center justify-center gap-2">
              {generateMutation.isPending ? <><Loader2 size={18} className="animate-spin" /> Generating...</> : <><Sparkles size={18} /> Generate</>}
            </button>
          </div>
        </div>

        {/* Results Panel */}
        {result && (
          <div className="space-y-5">
            {/* Content Score */}
            <div className="card p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BarChart3 size={18} className="text-accent" strokeWidth={1.5} />
                  <h3 className="font-display text-h4 text-text-primary">Content Score</h3>
                </div>
                <button onClick={() => scoreMutation.mutate()} disabled={scoreMutation.isPending} className="btn-secondary text-meta flex items-center gap-1.5">
                  {scoreMutation.isPending ? <Loader2 size={14} className="animate-spin" /> : <BarChart3 size={14} />}
                  {contentScore ? 'Rescore' : 'Score Content'}
                </button>
              </div>
              {contentScore && (
                <div className="mt-4 space-y-3">
                  <div className="flex items-center gap-4">
                    <div className={`font-display text-h1 ${getScoreColor(contentScore.overall_score)}`}>{contentScore.overall_score}</div>
                    <div className="flex-1 space-y-1.5">
                      {contentScore.dimensions.map((dim) => (
                        <div key={dim.name} className="flex items-center gap-2">
                          <span className="text-meta text-text-muted w-28 truncate">{dim.name}</span>
                          <div className="flex-1 h-1.5 bg-elevated rounded-full overflow-hidden">
                            <div className="h-full rounded-full transition-all" style={{ width: `${dim.score}%`, background: dim.score >= 80 ? '#22C55E' : dim.score >= 60 ? '#F59E0B' : '#EF4444' }} />
                          </div>
                          <span className={`text-meta font-medium ${getScoreColor(dim.score)}`}>{dim.score}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="bg-elevated rounded-button p-3 border border-border">
                    <span className="text-meta text-accent font-medium">Top Suggestion:</span>
                    <p className="text-meta text-text-secondary mt-1">{contentScore.top_suggestion}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Caption */}
            <div className="card p-6 space-y-4">
              <h3 className="font-display text-h4 text-text-primary">Caption & Copy</h3>
              <textarea value={editedCaption} onChange={(e) => setEditedCaption(e.target.value)} rows={5} className="input w-full resize-y" />
              <div className="flex justify-between items-center">
                <span className="text-meta text-text-muted">{editedCaption.length} characters</span>
                <button onClick={() => copyToClipboard(editedCaption)} className="btn-secondary flex items-center gap-1.5 text-meta"><Copy size={14} /> Copy</button>
              </div>
            </div>

            {/* Hashtags */}
            <div className="card p-6">
              <h3 className="font-display text-h4 text-text-primary mb-3">Hashtags</h3>
              <div className="flex flex-wrap gap-2">
                {editedHashtags.map((tag, i) => (
                  <span key={i} className="inline-flex items-center gap-1 bg-accent-muted text-accent px-3 py-1 rounded-full text-meta">
                    {tag}
                    <button onClick={() => removeHashtag(i)} className="hover:text-white transition-colors"><X size={12} /></button>
                  </span>
                ))}
              </div>
            </div>

            {/* Ad Variations */}
            {result.ad_variations && (
              <div className="card p-6">
                <h3 className="font-display text-h4 text-text-primary mb-3">Ad Variations</h3>
                <div className="grid grid-cols-1 gap-3">
                  {result.ad_variations.map((ad, i) => (
                    <div key={i} className="bg-elevated rounded-button p-4 border border-border space-y-2">
                      <p className="font-medium text-text-primary text-body">{ad.headline}</p>
                      <p className="text-meta text-text-secondary">{ad.primary_text}</p>
                      <p className="text-meta text-text-muted">{ad.description}</p>
                      <button onClick={() => copyToClipboard(`${ad.headline}\n${ad.primary_text}\n${ad.description}`)} className="btn-secondary text-meta flex items-center gap-1 mt-2">
                        <Copy size={12} /> Copy
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* A/B Test Variants */}
            <div className="card p-6">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <FlaskConical size={18} className="text-info" strokeWidth={1.5} />
                  <h3 className="font-display text-h4 text-text-primary">A/B Test Variants</h3>
                </div>
                <button onClick={() => abMutation.mutate()} disabled={abMutation.isPending} className="btn-secondary text-meta flex items-center gap-1.5">
                  {abMutation.isPending ? <Loader2 size={14} className="animate-spin" /> : <FlaskConical size={14} />}
                  Generate Variants
                </button>
              </div>
              {abVariants?.variants ? (
                <div className="space-y-3">
                  {abVariants.variants.map((v, i) => (
                    <div key={i} className="bg-elevated rounded-button p-4 border border-border">
                      <span className="text-meta font-medium text-accent">{v.label}</span>
                      <p className="text-meta text-info mt-1 italic">{v.hypothesis}</p>
                      <p className="text-body text-text-primary mt-2">{v.caption}</p>
                      <div className="flex items-center gap-3 mt-2">
                        <span className="text-meta text-text-muted">CTA: {v.cta}</span>
                        <button onClick={() => { setEditedCaption(v.caption); addToast('Variant applied', 'info'); }} className="btn-secondary text-meta">Use This</button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-meta text-text-muted">Generate A/B test variants to compare different messaging angles.</p>
              )}
            </div>

            {/* Image Prompt */}
            <div className="card p-6 space-y-3">
              <h3 className="font-display text-h4 text-text-primary">Image Prompt</h3>
              <p className="text-body text-text-secondary bg-elevated rounded-button p-3 border border-border">{result.image_prompt}</p>
              <button onClick={() => imageMutation.mutate(result.image_prompt)} disabled={imageMutation.isPending} className="btn-secondary flex items-center gap-2">
                {imageMutation.isPending ? <><Loader2 size={16} className="animate-spin" /> Generating...</> : <><Image size={16} /> Generate Image</>}
              </button>
              {generatedImage && <img src={generatedImage} alt="Generated" className="w-full rounded-card border border-border mt-3" />}
            </div>

            {/* Video Script */}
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

      {/* Action Bar */}
      {result && (
        <div className="sticky bottom-0 bg-base/90 backdrop-blur-sm border-t border-border py-4 -mx-6 px-6 flex items-center gap-3">
          <button onClick={() => handleSave('draft')} disabled={saveMutation.isPending} className="btn-secondary flex items-center gap-2">
            <Save size={16} /> Save as Draft
          </button>
          <button onClick={() => setScheduleOpen(true)} className="btn-primary flex items-center gap-2">
            <CalendarCheck size={16} /> Approve & Schedule
          </button>
          <button onClick={() => generateMutation.mutate()} disabled={generateMutation.isPending} className="btn-secondary flex items-center gap-2 ml-auto">
            <RefreshCw size={16} /> Regenerate
          </button>
        </div>
      )}

      <Modal isOpen={scheduleOpen} onClose={() => setScheduleOpen(false)} title="Schedule Content">
        <div className="space-y-4">
          <div><label className="block text-meta text-text-secondary mb-1.5">Date</label><input type="date" value={scheduleDate} onChange={(e) => setScheduleDate(e.target.value)} className="input w-full" /></div>
          <div><label className="block text-meta text-text-secondary mb-1.5">Time</label><input type="time" value={scheduleTime} onChange={(e) => setScheduleTime(e.target.value)} className="input w-full" /></div>
          <div><label className="block text-meta text-text-secondary mb-1.5">Platform</label><input type="text" value={form.platform.replace('_', ' ')} readOnly className="input w-full opacity-60" /></div>
          <button onClick={handleSchedule} className="btn-primary w-full">Confirm Schedule</button>
        </div>
      </Modal>
    </div>
  );
}

import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';
import { supabaseAdmin } from '../services/supabase.js';
import { generateContent, generateABVariants, scoreContent, analyzeCompetitor } from '../services/claude.js';
import { generateImage } from '../services/imageGen.js';

export const generateRouter = Router();

const generateSchema = z.object({
  company_id: z.string().uuid(),
  content_type: z.enum(['post', 'story', 'reel', 'ad', 'video_script', 'email']),
  platform: z.enum(['instagram', 'facebook', 'tiktok', 'google_ads', 'email']),
  campaign_goal: z.enum(['awareness', 'lead_gen', 'enrollment', 'promo', 'retention']),
  topic: z.string().optional(),
  persona: z.object({
    id: z.string(),
    name: z.string(),
    age: z.string(),
    pain: z.string(),
    desire: z.string(),
    hooks: z.array(z.string()),
    objections: z.array(z.string()),
  }).optional(),
  funnel_stage: z.string().optional(),
});

generateRouter.post('/', validate(generateSchema), async (req, res) => {
  try {
    const { company_id, content_type, platform, campaign_goal, topic, persona, funnel_stage } = req.validatedBody;

    const { data: company, error } = await supabaseAdmin
      .from('companies')
      .select('*')
      .eq('id', company_id)
      .single();

    if (error || !company) {
      return res.status(404).json({ error: 'Company not found', code: 'NOT_FOUND' });
    }

    const options = {};
    if (persona) options.persona = persona;
    if (funnel_stage) options.funnelStage = funnel_stage;

    const content = await generateContent(company, content_type, platform, campaign_goal, topic, options);
    res.json(content);
  } catch (err) {
    console.error('Generation error:', err);
    res.status(500).json({ error: 'Content generation failed', code: 'GENERATION_ERROR' });
  }
});

const imageSchema = z.object({
  prompt: z.string().min(1),
  style: z.string().optional(),
});

generateRouter.post('/image', validate(imageSchema), async (req, res) => {
  try {
    const { prompt, style } = req.validatedBody;
    const result = await generateImage(prompt, style);
    res.json(result);
  } catch (err) {
    console.error('Image generation error:', err);
    res.status(500).json({ error: 'Image generation failed', code: 'IMAGE_GEN_ERROR' });
  }
});

const abSchema = z.object({
  company_id: z.string().uuid(),
  platform: z.string(),
  original_content: z.object({
    caption: z.string(),
    cta: z.string().optional(),
    ad_variations: z.array(z.object({
      headline: z.string().optional(),
      primary_text: z.string().optional(),
      description: z.string().optional(),
    })).optional(),
  }),
});

generateRouter.post('/ab-variants', validate(abSchema), async (req, res) => {
  try {
    const { company_id, platform, original_content } = req.validatedBody;

    const { data: company, error } = await supabaseAdmin
      .from('companies')
      .select('*')
      .eq('id', company_id)
      .single();

    if (error || !company) {
      return res.status(404).json({ error: 'Company not found', code: 'NOT_FOUND' });
    }

    const variants = await generateABVariants(company, original_content, platform);
    res.json(variants);
  } catch (err) {
    console.error('A/B variant error:', err);
    res.status(500).json({ error: 'A/B variant generation failed', code: 'AB_ERROR' });
  }
});

const scoreSchema = z.object({
  company_id: z.string().uuid(),
  platform: z.string(),
  content_type: z.string(),
  content: z.object({
    caption: z.string(),
    cta: z.string().optional(),
    hashtags: z.array(z.string()).optional(),
    ad_variations: z.array(z.object({
      headline: z.string().optional(),
      primary_text: z.string().optional(),
      description: z.string().optional(),
    })).optional(),
  }),
});

generateRouter.post('/score', validate(scoreSchema), async (req, res) => {
  try {
    const { company_id, platform, content_type, content } = req.validatedBody;

    const { data: company, error } = await supabaseAdmin
      .from('companies')
      .select('*')
      .eq('id', company_id)
      .single();

    if (error || !company) {
      return res.status(404).json({ error: 'Company not found', code: 'NOT_FOUND' });
    }

    const score = await scoreContent(company, content, platform, content_type);
    res.json(score);
  } catch (err) {
    console.error('Score error:', err);
    res.status(500).json({ error: 'Content scoring failed', code: 'SCORE_ERROR' });
  }
});

const competitorSchema = z.object({
  company_id: z.string().uuid(),
  competitor_name: z.string().min(1),
  competitor_description: z.string().min(1),
});

generateRouter.post('/competitor-analysis', validate(competitorSchema), async (req, res) => {
  try {
    const { company_id, competitor_name, competitor_description } = req.validatedBody;

    const { data: company, error } = await supabaseAdmin
      .from('companies')
      .select('*')
      .eq('id', company_id)
      .single();

    if (error || !company) {
      return res.status(404).json({ error: 'Company not found', code: 'NOT_FOUND' });
    }

    const analysis = await analyzeCompetitor(company, competitor_name, competitor_description);
    res.json(analysis);
  } catch (err) {
    console.error('Competitor analysis error:', err);
    res.status(500).json({ error: 'Competitor analysis failed', code: 'COMPETITOR_ERROR' });
  }
});

generateRouter.post('/csv-export', async (req, res) => {
  try {
    const { company_id } = req.body;
    if (!company_id) {
      return res.status(400).json({ error: 'company_id required', code: 'VALIDATION_ERROR' });
    }

    const { data: content, error } = await supabaseAdmin
      .from('content_items')
      .select('*')
      .eq('company_id', company_id)
      .eq('platform', 'google_ads')
      .in('status', ['approved', 'scheduled', 'published']);

    if (error) {
      return res.status(400).json({ error: error.message, code: 'QUERY_ERROR' });
    }

    const headers = ['Campaign', 'Ad Group', 'Headline 1', 'Headline 2', 'Headline 3', 'Description 1', 'Description 2', 'Final URL', 'Path 1', 'Path 2'];
    const rows = (content || []).map((item) => {
      const copy = item.copy || {};
      const headline = copy.headline || '';
      const parts = headline.split(' — ');
      return [
        'Marketing Autopilot Campaign',
        item.type || 'Default',
        parts[0] || headline,
        copy.cta || '',
        '',
        copy.primary_text || '',
        copy.description || '',
        '',
        'enroll',
        'now',
      ].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',');
    });

    const csv = [headers.join(','), ...rows].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=google-ads-export.csv');
    res.send(csv);
  } catch (err) {
    console.error('CSV export error:', err);
    res.status(500).json({ error: 'CSV export failed', code: 'EXPORT_ERROR' });
  }
});

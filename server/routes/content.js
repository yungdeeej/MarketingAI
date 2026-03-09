import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';
import { supabaseAdmin } from '../services/supabase.js';

export const contentRouter = Router();

const contentSchema = z.object({
  company_id: z.string().uuid(),
  type: z.enum(['post', 'story', 'reel', 'ad', 'video_script', 'email']),
  platform: z.enum(['instagram', 'facebook', 'tiktok', 'google_ads', 'email']),
  status: z.enum(['draft', 'approved', 'scheduled', 'published', 'archived']).default('draft'),
  copy: z.object({
    caption: z.string().optional(),
    headline: z.string().optional(),
    primary_text: z.string().optional(),
    description: z.string().optional(),
    hashtags: z.array(z.string()).optional(),
    cta: z.string().optional(),
  }).optional(),
  image_prompt: z.string().optional(),
  image_url: z.string().optional(),
  video_script: z.object({
    hook: z.string().optional(),
    value_prop: z.string().optional(),
    cta: z.string().optional(),
    broll_notes: z.string().optional(),
  }).optional(),
  campaign_id: z.string().uuid().optional().nullable(),
  scheduled_at: z.string().optional().nullable(),
});

contentRouter.post('/', validate(contentSchema), async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('content_items')
      .insert(req.validatedBody)
      .select()
      .single();

    if (error) {
      return res.status(400).json({ error: error.message, code: 'INSERT_ERROR' });
    }
    res.status(201).json(data);
  } catch (err) {
    console.error('Content create error:', err);
    res.status(500).json({ error: 'Failed to save content', code: 'INTERNAL_ERROR' });
  }
});

contentRouter.get('/:company_id', async (req, res) => {
  try {
    const { company_id } = req.params;
    const { status, type, platform } = req.query;

    let query = supabaseAdmin
      .from('content_items')
      .select('*')
      .eq('company_id', company_id)
      .order('scheduled_at', { ascending: true, nullsFirst: false });

    if (status) query = query.eq('status', status);
    if (type) query = query.eq('type', type);
    if (platform) query = query.eq('platform', platform);

    const { data, error } = await query;

    if (error) {
      return res.status(400).json({ error: error.message, code: 'QUERY_ERROR' });
    }
    res.json(data);
  } catch (err) {
    console.error('Content fetch error:', err);
    res.status(500).json({ error: 'Failed to fetch content', code: 'INTERNAL_ERROR' });
  }
});

const patchSchema = z.object({
  status: z.enum(['draft', 'approved', 'scheduled', 'published', 'archived']).optional(),
  scheduled_at: z.string().optional().nullable(),
  copy: z.object({
    caption: z.string().optional(),
    headline: z.string().optional(),
    primary_text: z.string().optional(),
    description: z.string().optional(),
    hashtags: z.array(z.string()).optional(),
    cta: z.string().optional(),
  }).optional(),
  image_url: z.string().optional(),
}).refine((data) => Object.keys(data).length > 0, { message: 'At least one field is required' });

contentRouter.patch('/:id', validate(patchSchema), async (req, res) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabaseAdmin
      .from('content_items')
      .update(req.validatedBody)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return res.status(400).json({ error: error.message, code: 'UPDATE_ERROR' });
    }
    res.json(data);
  } catch (err) {
    console.error('Content update error:', err);
    res.status(500).json({ error: 'Failed to update content', code: 'INTERNAL_ERROR' });
  }
});

import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';
import { supabaseAdmin } from '../services/supabase.js';

export const companiesRouter = Router();

const companySchema = z.object({
  name: z.string().min(1),
  industry: z.string().optional(),
  tagline: z.string().optional(),
  tone: z.enum(['professional', 'casual', 'inspirational', 'urgent', 'playful']).optional(),
  audience_description: z.string().optional(),
  content_pillars: z.array(z.string()).optional(),
  active_promotions: z.string().optional(),
  brand_colors: z.object({
    primary: z.string().optional(),
    secondary: z.string().optional(),
    accent: z.string().optional(),
  }).optional(),
  brand_profile: z.record(z.unknown()).optional(),
});

companiesRouter.get('/', async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('companies')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(400).json({ error: error.message, code: 'QUERY_ERROR' });
    }
    res.json(data);
  } catch (err) {
    console.error('Companies fetch error:', err);
    res.status(500).json({ error: 'Failed to fetch companies', code: 'INTERNAL_ERROR' });
  }
});

companiesRouter.get('/:id', async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('companies')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (error) {
      return res.status(404).json({ error: 'Company not found', code: 'NOT_FOUND' });
    }
    res.json(data);
  } catch (err) {
    console.error('Company fetch error:', err);
    res.status(500).json({ error: 'Failed to fetch company', code: 'INTERNAL_ERROR' });
  }
});

companiesRouter.post('/', validate(companySchema), async (req, res) => {
  try {
    const body = req.validatedBody;
    body.brand_profile = {
      name: body.name,
      industry: body.industry,
      tagline: body.tagline,
      tone: body.tone,
      audience_description: body.audience_description,
      content_pillars: body.content_pillars,
      active_promotions: body.active_promotions,
      brand_colors: body.brand_colors,
    };

    const { data, error } = await supabaseAdmin
      .from('companies')
      .insert(body)
      .select()
      .single();

    if (error) {
      return res.status(400).json({ error: error.message, code: 'INSERT_ERROR' });
    }
    res.status(201).json(data);
  } catch (err) {
    console.error('Company create error:', err);
    res.status(500).json({ error: 'Failed to create company', code: 'INTERNAL_ERROR' });
  }
});

companiesRouter.patch('/:id', validate(companySchema.partial()), async (req, res) => {
  try {
    const body = req.validatedBody;
    if (body.name || body.industry || body.tone) {
      const { data: existing } = await supabaseAdmin
        .from('companies')
        .select('*')
        .eq('id', req.params.id)
        .single();

      if (existing) {
        body.brand_profile = {
          ...existing.brand_profile,
          ...body,
        };
      }
    }

    const { data, error } = await supabaseAdmin
      .from('companies')
      .update(body)
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) {
      return res.status(400).json({ error: error.message, code: 'UPDATE_ERROR' });
    }
    res.json(data);
  } catch (err) {
    console.error('Company update error:', err);
    res.status(500).json({ error: 'Failed to update company', code: 'INTERNAL_ERROR' });
  }
});

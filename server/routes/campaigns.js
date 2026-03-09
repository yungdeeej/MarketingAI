import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';
import { supabaseAdmin } from '../services/supabase.js';

export const campaignsRouter = Router();

const campaignSchema = z.object({
  company_id: z.string().uuid(),
  name: z.string().min(1),
  objective: z.enum(['awareness', 'lead_gen', 'enrollment', 'promo', 'retention']).optional(),
  status: z.enum(['active', 'paused', 'completed', 'draft']).default('draft'),
  budget: z.number().optional().nullable(),
  start_date: z.string().optional().nullable(),
  end_date: z.string().optional().nullable(),
  notes: z.string().optional(),
});

campaignsRouter.get('/', async (req, res) => {
  try {
    const { company_id } = req.query;
    let query = supabaseAdmin.from('campaigns').select('*').order('created_at', { ascending: false });
    if (company_id) query = query.eq('company_id', company_id);

    const { data, error } = await query;
    if (error) return res.status(400).json({ error: error.message, code: 'QUERY_ERROR' });
    res.json(data);
  } catch (err) {
    console.error('Campaigns fetch error:', err);
    res.status(500).json({ error: 'Failed to fetch campaigns', code: 'INTERNAL_ERROR' });
  }
});

campaignsRouter.get('/:id', async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('campaigns')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (error) return res.status(404).json({ error: 'Campaign not found', code: 'NOT_FOUND' });
    res.json(data);
  } catch (err) {
    console.error('Campaign fetch error:', err);
    res.status(500).json({ error: 'Failed to fetch campaign', code: 'INTERNAL_ERROR' });
  }
});

campaignsRouter.post('/', validate(campaignSchema), async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('campaigns')
      .insert(req.validatedBody)
      .select()
      .single();

    if (error) return res.status(400).json({ error: error.message, code: 'INSERT_ERROR' });
    res.status(201).json(data);
  } catch (err) {
    console.error('Campaign create error:', err);
    res.status(500).json({ error: 'Failed to create campaign', code: 'INTERNAL_ERROR' });
  }
});

campaignsRouter.patch('/:id', validate(campaignSchema.partial()), async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('campaigns')
      .update(req.validatedBody)
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) return res.status(400).json({ error: error.message, code: 'UPDATE_ERROR' });
    res.json(data);
  } catch (err) {
    console.error('Campaign update error:', err);
    res.status(500).json({ error: 'Failed to update campaign', code: 'INTERNAL_ERROR' });
  }
});

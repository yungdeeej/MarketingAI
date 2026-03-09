import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';
import { supabaseAdmin } from '../services/supabase.js';

export const assetsRouter = Router();

const assetSchema = z.object({
  company_id: z.string().uuid(),
  asset_type: z.enum(['logo', 'image', 'template', 'font', 'video']),
  name: z.string().min(1),
  url: z.string().url(),
  metadata: z.record(z.unknown()).optional(),
});

assetsRouter.get('/', async (req, res) => {
  try {
    const { company_id, asset_type } = req.query;
    let query = supabaseAdmin.from('brand_assets').select('*').order('created_at', { ascending: false });
    if (company_id) query = query.eq('company_id', company_id);
    if (asset_type) query = query.eq('asset_type', asset_type);

    const { data, error } = await query;
    if (error) return res.status(400).json({ error: error.message, code: 'QUERY_ERROR' });
    res.json(data);
  } catch (err) {
    console.error('Assets fetch error:', err);
    res.status(500).json({ error: 'Failed to fetch assets', code: 'INTERNAL_ERROR' });
  }
});

assetsRouter.post('/', validate(assetSchema), async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('brand_assets')
      .insert(req.validatedBody)
      .select()
      .single();

    if (error) return res.status(400).json({ error: error.message, code: 'INSERT_ERROR' });
    res.status(201).json(data);
  } catch (err) {
    console.error('Asset create error:', err);
    res.status(500).json({ error: 'Failed to create asset', code: 'INTERNAL_ERROR' });
  }
});

assetsRouter.delete('/:id', async (req, res) => {
  try {
    const { error } = await supabaseAdmin
      .from('brand_assets')
      .delete()
      .eq('id', req.params.id);

    if (error) return res.status(400).json({ error: error.message, code: 'DELETE_ERROR' });
    res.json({ success: true });
  } catch (err) {
    console.error('Asset delete error:', err);
    res.status(500).json({ error: 'Failed to delete asset', code: 'INTERNAL_ERROR' });
  }
});

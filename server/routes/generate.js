import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';
import { supabaseAdmin } from '../services/supabase.js';
import { generateContent } from '../services/claude.js';
import { generateImage } from '../services/imageGen.js';

export const generateRouter = Router();

const generateSchema = z.object({
  company_id: z.string().uuid(),
  content_type: z.enum(['post', 'story', 'reel', 'ad', 'video_script', 'email']),
  platform: z.enum(['instagram', 'facebook', 'tiktok', 'google_ads', 'email']),
  campaign_goal: z.enum(['awareness', 'lead_gen', 'enrollment', 'promo', 'retention']),
  topic: z.string().optional(),
});

generateRouter.post('/', validate(generateSchema), async (req, res) => {
  try {
    const { company_id, content_type, platform, campaign_goal, topic } = req.validatedBody;

    const { data: company, error } = await supabaseAdmin
      .from('companies')
      .select('*')
      .eq('id', company_id)
      .single();

    if (error || !company) {
      return res.status(404).json({ error: 'Company not found', code: 'NOT_FOUND' });
    }

    const content = await generateContent(company, content_type, platform, campaign_goal, topic);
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

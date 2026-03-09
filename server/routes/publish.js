import { Router } from 'express';
import { supabaseAdmin } from '../services/supabase.js';
import { publishToInstagram, publishToFacebook } from '../services/meta.js';

export const publishRouter = Router();

publishRouter.post('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { data: content, error } = await supabaseAdmin
      .from('content_items')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !content) {
      return res.status(404).json({ error: 'Content not found', code: 'NOT_FOUND' });
    }

    if (content.status !== 'approved' && content.status !== 'scheduled') {
      return res.status(400).json({
        error: 'Content must be approved or scheduled before publishing',
        code: 'INVALID_STATUS',
      });
    }

    let metaResult;
    const caption = content.copy?.caption || '';

    if (content.platform === 'instagram') {
      metaResult = await publishToInstagram(content.image_url, caption);
    } else if (content.platform === 'facebook') {
      metaResult = await publishToFacebook(caption, content.image_url);
    } else {
      return res.status(400).json({
        error: `Publishing to ${content.platform} is not yet supported`,
        code: 'UNSUPPORTED_PLATFORM',
      });
    }

    const { data: updated, error: updateError } = await supabaseAdmin
      .from('content_items')
      .update({
        status: 'published',
        published_at: new Date().toISOString(),
        meta_post_id: metaResult.id,
      })
      .eq('id', id)
      .select()
      .single();

    if (updateError) {
      return res.status(500).json({ error: 'Published but failed to update status', code: 'UPDATE_ERROR' });
    }

    res.json(updated);
  } catch (err) {
    console.error('Publish error:', err);
    await supabaseAdmin
      .from('content_items')
      .update({ status: 'draft' })
      .eq('id', req.params.id);

    res.status(500).json({ error: 'Publishing failed', code: 'PUBLISH_ERROR' });
  }
});

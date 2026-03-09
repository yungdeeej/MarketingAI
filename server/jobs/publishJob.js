import { Queue, Worker } from 'bullmq';
import IORedis from 'ioredis';
import { supabaseAdmin } from '../services/supabase.js';
import { publishToInstagram, publishToFacebook } from '../services/meta.js';

const redisUrl = process.env.REDIS_URL;
let connection = null;
let publishQueue = null;

if (redisUrl) {
  connection = new IORedis(redisUrl, { maxRetriesPerRequest: null });

  publishQueue = new Queue('content-publish', { connection });

  const worker = new Worker(
    'content-publish',
    async (job) => {
      const { contentId } = job.data;

      const { data: content, error } = await supabaseAdmin
        .from('content_items')
        .select('*')
        .eq('id', contentId)
        .single();

      if (error || !content) {
        throw new Error('Content not found');
      }

      const caption = content.copy?.caption || '';
      let metaResult;

      if (content.platform === 'instagram') {
        metaResult = await publishToInstagram(content.image_url, caption);
      } else if (content.platform === 'facebook') {
        metaResult = await publishToFacebook(caption, content.image_url);
      } else {
        throw new Error(`Unsupported platform: ${content.platform}`);
      }

      await supabaseAdmin
        .from('content_items')
        .update({
          status: 'published',
          published_at: new Date().toISOString(),
          meta_post_id: metaResult.id,
        })
        .eq('id', contentId);

      return { contentId, metaPostId: metaResult.id };
    },
    {
      connection,
      concurrency: 5,
      limiter: { max: 10, duration: 60000 },
    }
  );

  worker.on('completed', (job, result) => {
    console.log(`Published content ${result.contentId} successfully`);
  });

  worker.on('failed', async (job, err) => {
    console.error(`Publish job failed for ${job.data.contentId}:`, err.message);
    await supabaseAdmin
      .from('content_items')
      .update({ status: 'draft' })
      .eq('id', job.data.contentId);
  });
}

export async function schedulePublish(contentId, publishAt) {
  if (!publishQueue) {
    console.warn('Redis not configured — publish queue disabled');
    return null;
  }

  const delay = new Date(publishAt).getTime() - Date.now();
  const job = await publishQueue.add(
    'publish',
    { contentId },
    {
      delay: Math.max(0, delay),
      attempts: 3,
      backoff: { type: 'exponential', delay: 60000 },
    }
  );
  return job.id;
}

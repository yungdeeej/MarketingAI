import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config({ path: '../.env' });

const supabase = createClient(
  process.env.SUPABASE_URL || 'http://localhost:54321',
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || ''
);

async function seed() {
  console.log('Seeding database...');

  const { data: company, error: companyErr } = await supabase
    .from('companies')
    .insert({
      name: 'Horizon Academy',
      industry: 'Education',
      tagline: 'Learn Without Limits',
      tone: 'inspirational',
      audience_description: 'Ambitious professionals aged 25-40 looking to upskill in tech, design, and business. They value flexibility, practical learning, and career outcomes over traditional credentials.',
      content_pillars: ['Student Success Stories', 'Industry Insights', 'Course Highlights', 'Career Tips', 'Behind the Scenes'],
      active_promotions: 'Spring Enrollment: 30% off all courses through April. New AI & Machine Learning bootcamp launching next month. Free webinar series every Thursday.',
      brand_colors: { primary: '#6C63FF', secondary: '#111118', accent: '#22C55E' },
      brand_profile: {
        name: 'Horizon Academy',
        industry: 'Education',
        tagline: 'Learn Without Limits',
        tone: 'inspirational',
        audience_description: 'Ambitious professionals aged 25-40 looking to upskill in tech, design, and business.',
        content_pillars: ['Student Success Stories', 'Industry Insights', 'Course Highlights', 'Career Tips', 'Behind the Scenes'],
        active_promotions: 'Spring Enrollment: 30% off all courses through April.',
      },
    })
    .select()
    .single();

  if (companyErr) {
    console.error('Failed to create company:', companyErr);
    return;
  }

  console.log('Created company:', company.name);

  const { data: campaign, error: campaignErr } = await supabase
    .from('campaigns')
    .insert({
      company_id: company.id,
      name: 'Spring Enrollment Drive',
      objective: 'enrollment',
      status: 'active',
      budget: 5000,
      start_date: '2026-03-01',
      end_date: '2026-04-30',
      notes: 'Push enrollment for Q2 with focus on new AI bootcamp and 30% discount.',
    })
    .select()
    .single();

  if (campaignErr) {
    console.error('Failed to create campaign:', campaignErr);
  } else {
    console.log('Created campaign:', campaign.name);
  }

  const now = new Date();
  const contentItems = [
    {
      company_id: company.id,
      type: 'post',
      platform: 'instagram',
      status: 'published',
      copy: {
        caption: 'Your career transformation starts with one decision. Our spring cohort is enrolling now — 30% off all courses. Over 2,000 students have already made the leap. Will you be next? 🚀',
        hashtags: ['#onlinelearning', '#careerchange', '#upskill', '#techcareers', '#horizonacademy', '#learnwithourlimits'],
        cta: 'Tap the link in bio to claim your spot.',
      },
      image_prompt: 'Professional woman at laptop with confident smile, modern coworking space, warm lighting, aspirational mood, clean composition',
      image_url: 'https://placehold.co/1200x675/111118/6C63FF?text=Student+Success',
      campaign_id: campaign?.id,
      scheduled_at: new Date(now.getTime() - 5 * 86400000).toISOString(),
      published_at: new Date(now.getTime() - 5 * 86400000).toISOString(),
      meta_post_id: 'mock_ig_001',
      performance: { reach: 3420, impressions: 8750, clicks: 245, ctr: '2.80', cpl: '1.20' },
    },
    {
      company_id: company.id,
      type: 'reel',
      platform: 'instagram',
      status: 'published',
      copy: {
        caption: 'From barista to backend developer in 6 months. Sarah\'s story is proof that with the right tools, anything is possible. Watch her journey. 💪',
        hashtags: ['#successstory', '#coding', '#careerswitch', '#inspiration', '#horizonacademy'],
        cta: 'Start your story — link in bio.',
      },
      video_script: {
        hook: 'Six months ago, she was making lattes. Today, she builds apps.',
        value_prop: 'Horizon Academy\'s bootcamp gave Sarah the skills, mentorship, and confidence to land her dream job.',
        cta: 'Ready to write your own story? Enroll today.',
        broll_notes: 'Show Sarah at coffee shop (before), then coding at desk (after), graduation moment, new office.',
      },
      campaign_id: campaign?.id,
      scheduled_at: new Date(now.getTime() - 3 * 86400000).toISOString(),
      published_at: new Date(now.getTime() - 3 * 86400000).toISOString(),
      meta_post_id: 'mock_ig_002',
      performance: { reach: 8900, impressions: 21000, clicks: 580, ctr: '2.76', cpl: '0.85' },
    },
    {
      company_id: company.id,
      type: 'ad',
      platform: 'facebook',
      status: 'published',
      copy: {
        caption: 'The tech industry isn\'t waiting. Neither should you. Enroll in our spring cohort and save 30%.',
        headline: 'Launch Your Tech Career in 12 Weeks',
        primary_text: 'Horizon Academy\'s intensive bootcamps have helped 2,000+ professionals transition into high-paying tech roles. Hands-on curriculum. Real mentors. Real results.',
        description: 'Spring enrollment open — 30% off until April 30.',
        hashtags: ['#techbootcamp', '#careerchange'],
        cta: 'Enroll Now →',
      },
      image_url: 'https://placehold.co/1200x628/111118/6C63FF?text=Spring+Enrollment+30%25+Off',
      campaign_id: campaign?.id,
      scheduled_at: new Date(now.getTime() - 2 * 86400000).toISOString(),
      published_at: new Date(now.getTime() - 2 * 86400000).toISOString(),
      meta_post_id: 'mock_fb_001',
      performance: { reach: 12500, impressions: 34000, clicks: 890, ctr: '2.62', cpl: '1.45' },
    },
    {
      company_id: company.id,
      type: 'post',
      platform: 'instagram',
      status: 'approved',
      copy: {
        caption: '5 skills every professional needs in 2026 (and where to learn them):\n\n1. AI & Machine Learning\n2. Data Analytics\n3. Full-Stack Development\n4. UX Design\n5. Cloud Architecture\n\nWe teach all five. Spring enrollment is open with 30% off.',
        hashtags: ['#futureofwork', '#techskills', '#2026skills', '#upskilling', '#horizonacademy'],
        cta: 'Which skill are you learning first? Comment below!',
      },
      image_url: 'https://placehold.co/1080x1080/111118/6C63FF?text=Top+5+Skills+2026',
      campaign_id: campaign?.id,
      scheduled_at: new Date(now.getTime() + 1 * 86400000).toISOString(),
    },
    {
      company_id: company.id,
      type: 'story',
      platform: 'instagram',
      status: 'scheduled',
      copy: {
        caption: 'POLL: What\'s holding you back from learning something new? A) Time B) Money C) Don\'t know where to start. We solve all three — tap to learn more.',
        hashtags: ['#poll', '#learning', '#horizonacademy'],
        cta: 'Swipe up for details!',
      },
      scheduled_at: new Date(now.getTime() + 2 * 86400000).toISOString(),
    },
    {
      company_id: company.id,
      type: 'post',
      platform: 'facebook',
      status: 'scheduled',
      copy: {
        caption: 'Meet your future instructor: Dr. Maya Chen has 15 years in AI research and has mentored 500+ students through career transitions. She leads our new AI & Machine Learning bootcamp launching next month.',
        hashtags: ['#meettheteam', '#AIbootcamp', '#machineLearning', '#horizonacademy'],
        cta: 'Join the waitlist — link in comments.',
      },
      image_url: 'https://placehold.co/1200x675/111118/6C63FF?text=Meet+Dr.+Maya+Chen',
      campaign_id: campaign?.id,
      scheduled_at: new Date(now.getTime() + 3 * 86400000).toISOString(),
    },
    {
      company_id: company.id,
      type: 'video_script',
      platform: 'tiktok',
      status: 'draft',
      copy: {
        caption: 'Day in the life of a Horizon Academy student 📚',
        hashtags: ['#dayinthelife', '#student', '#bootcamp', '#techlife'],
        cta: 'Follow for more behind the scenes!',
      },
      video_script: {
        hook: 'What does a day in the life of a coding bootcamp student actually look like?',
        value_prop: 'Morning standup, paired programming sessions, mentor office hours, and a supportive community that keeps you going.',
        cta: 'This could be your day. Link in bio to learn more.',
        broll_notes: 'Morning routine, logging in, standup meeting on Zoom, coding on dual monitors, slack messages, lunch break, afternoon session, celebration when code works.',
      },
    },
    {
      company_id: company.id,
      type: 'ad',
      platform: 'google_ads',
      status: 'draft',
      copy: {
        headline: 'Switch to Tech — No CS Degree Needed',
        primary_text: 'Horizon Academy bootcamps are designed for career changers. 12-week programs with job placement support. Spring enrollment: 30% off.',
        description: 'Join 2,000+ graduates who landed tech jobs. Flexible schedules available.',
        cta: 'Get Started Free',
      },
      campaign_id: campaign?.id,
    },
  ];

  const { data: insertedContent, error: contentErr } = await supabase
    .from('content_items')
    .insert(contentItems)
    .select();

  if (contentErr) {
    console.error('Failed to create content items:', contentErr);
  } else {
    console.log(`Created ${insertedContent.length} content items`);
  }

  const assets = [
    {
      company_id: company.id,
      asset_type: 'logo',
      name: 'Horizon Academy Logo',
      url: 'https://placehold.co/400x100/111118/6C63FF?text=Horizon+Academy',
    },
    {
      company_id: company.id,
      asset_type: 'image',
      name: 'Campus Hero Shot',
      url: 'https://placehold.co/1920x1080/111118/6C63FF?text=Campus+Hero',
    },
    {
      company_id: company.id,
      asset_type: 'template',
      name: 'Social Post Template',
      url: 'https://placehold.co/1080x1080/111118/6C63FF?text=Post+Template',
    },
  ];

  const { error: assetErr } = await supabase.from('brand_assets').insert(assets);
  if (assetErr) {
    console.error('Failed to create assets:', assetErr);
  } else {
    console.log('Created brand assets');
  }

  console.log('Seeding complete!');
}

seed().catch(console.error);

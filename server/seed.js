import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config({ path: '../.env' });

const supabase = createClient(
  process.env.SUPABASE_URL || 'http://localhost:54321',
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || ''
);

async function seed() {
  console.log('Seeding database with education marketing data...');

  const { data: company, error: companyErr } = await supabase
    .from('companies')
    .insert({
      name: 'Horizon Academy',
      industry: 'Education',
      tagline: 'Learn Without Limits',
      tone: 'inspirational',
      audience_description: 'Ambitious professionals aged 25-40 looking to upskill in tech, design, and business. They value flexibility, practical learning, and career outcomes over traditional credentials. Many are career switchers, working parents, or recent graduates struggling to find meaningful employment.',
      content_pillars: ['Student Success Stories', 'Industry Insights', 'Course Highlights', 'Career Tips', 'Behind the Scenes'],
      active_promotions: 'Spring Enrollment: 30% off all courses through April. New AI & Machine Learning bootcamp launching next month. Free webinar series every Thursday. Scholarships available for underrepresented groups.',
      brand_colors: { primary: '#6C63FF', secondary: '#111118', accent: '#22C55E' },
      brand_profile: {
        name: 'Horizon Academy',
        industry: 'Education',
        tagline: 'Learn Without Limits',
        tone: 'inspirational',
        audience_description: 'Ambitious professionals aged 25-40 looking to upskill in tech, design, and business.',
        content_pillars: ['Student Success Stories', 'Industry Insights', 'Course Highlights', 'Career Tips', 'Behind the Scenes'],
        active_promotions: 'Spring Enrollment: 30% off all courses through April.',
        voice_notes: 'We speak directly to the person who knows they deserve more but needs the right push. We never talk down. We never oversell. We let our students speak for us.',
      },
    })
    .select()
    .single();

  if (companyErr) {
    console.error('Failed to create company:', companyErr);
    return;
  }
  console.log('Created company:', company.name);

  const campaigns = [
    {
      company_id: company.id,
      name: 'Spring Enrollment Drive',
      objective: 'enrollment',
      status: 'active',
      budget: 8000,
      start_date: '2026-03-01',
      end_date: '2026-04-30',
      notes: 'Primary enrollment push for Q2. 30% discount on all programs. Focus on career switchers and upskillers. Target CPL: $1.50.',
    },
    {
      company_id: company.id,
      name: 'AI Bootcamp Launch',
      objective: 'awareness',
      status: 'active',
      budget: 3000,
      start_date: '2026-03-15',
      end_date: '2026-04-15',
      notes: 'Build waitlist for new AI & ML bootcamp. Lead with industry demand data. Target: 500 waitlist signups.',
    },
    {
      company_id: company.id,
      name: 'Student Stories Series',
      objective: 'awareness',
      status: 'active',
      budget: 1500,
      start_date: '2026-03-01',
      end_date: '2026-05-31',
      notes: 'Ongoing social proof campaign. Feature one graduate per week across all platforms. Reels + carousels perform best.',
    },
    {
      company_id: company.id,
      name: 'Thursday Webinar Series',
      objective: 'lead_gen',
      status: 'active',
      budget: 500,
      start_date: '2026-03-01',
      end_date: '2026-06-30',
      notes: 'Free weekly webinars on trending tech topics. Each webinar is a top-of-funnel lead magnet with enrollment CTA at the end.',
    },
  ];

  const { data: insertedCampaigns, error: campaignErr } = await supabase
    .from('campaigns')
    .insert(campaigns)
    .select();

  if (campaignErr) {
    console.error('Failed to create campaigns:', campaignErr);
  } else {
    console.log(`Created ${insertedCampaigns.length} campaigns`);
  }

  const springCampaign = insertedCampaigns?.find((c) => c.name === 'Spring Enrollment Drive');
  const aiCampaign = insertedCampaigns?.find((c) => c.name === 'AI Bootcamp Launch');
  const storiesCampaign = insertedCampaigns?.find((c) => c.name === 'Student Stories Series');
  const webinarCampaign = insertedCampaigns?.find((c) => c.name === 'Thursday Webinar Series');

  const now = new Date();
  const contentItems = [
    // PUBLISHED — High performing student success reel
    {
      company_id: company.id,
      type: 'reel',
      platform: 'instagram',
      status: 'published',
      copy: {
        caption: 'From barista to backend developer in 6 months. Sarah didn\'t have a CS degree. She didn\'t have connections. She had commitment — and Horizon Academy had the roadmap. Watch her story.',
        hashtags: ['#careerchange', '#codelife', '#bootcamp', '#techcareers', '#womenintech', '#horizonacademy', '#learntocode'],
        cta: 'Start your story — link in bio.',
      },
      video_script: {
        hook: 'Six months ago, she was making lattes. Today, she builds apps for a Fortune 500.',
        value_prop: 'Horizon Academy\'s bootcamp gave Sarah the skills, the mentorship, and the confidence to land her dream job in 24 weeks.',
        cta: 'Ready to write your own story? Enroll today and save 30%.',
        broll_notes: 'Sarah at coffee shop (before), then coding at desk (after), mentor session, graduation, new office with team.',
      },
      campaign_id: storiesCampaign?.id,
      scheduled_at: new Date(now.getTime() - 4 * 86400000).toISOString(),
      published_at: new Date(now.getTime() - 4 * 86400000).toISOString(),
      meta_post_id: 'mock_ig_001',
      performance: { reach: 12400, impressions: 31000, clicks: 890, ctr: '2.87', cpl: '0.72' },
    },
    // PUBLISHED — Enrollment ad (Facebook)
    {
      company_id: company.id,
      type: 'ad',
      platform: 'facebook',
      status: 'published',
      copy: {
        caption: 'The tech industry isn\'t waiting. Neither should you.',
        headline: 'Launch Your Tech Career in 12 Weeks',
        primary_text: 'Horizon Academy\'s intensive bootcamps have helped 2,000+ professionals transition into high-paying tech roles. Hands-on curriculum. 1-on-1 mentors. 93% job placement rate. Spring enrollment: 30% off all programs.',
        description: 'Limited seats available — Spring cohort closes April 30.',
        hashtags: ['#techbootcamp', '#careerchange'],
        cta: 'Enroll Now',
      },
      image_url: 'https://placehold.co/1200x628/111118/6C63FF?text=Launch+Your+Career+in+12+Weeks',
      campaign_id: springCampaign?.id,
      scheduled_at: new Date(now.getTime() - 3 * 86400000).toISOString(),
      published_at: new Date(now.getTime() - 3 * 86400000).toISOString(),
      meta_post_id: 'mock_fb_001',
      performance: { reach: 18500, impressions: 42000, clicks: 1240, ctr: '2.95', cpl: '1.32' },
    },
    // PUBLISHED — Social proof carousel
    {
      company_id: company.id,
      type: 'post',
      platform: 'instagram',
      status: 'published',
      copy: {
        caption: '2,847 career changers. 93% job placement. Average salary increase: $34K.\n\nThese aren\'t promises. They\'re results from real Horizon Academy graduates who started exactly where you are right now.\n\nThe spring cohort has 30% off. But seats are filling fast.',
        hashtags: ['#careerchange', '#bootcamp', '#techsalary', '#codingbootcamp', '#horizonacademy', '#datascience', '#webdev'],
        cta: 'See if you qualify — link in bio.',
      },
      image_url: 'https://placehold.co/1080x1080/111118/22C55E?text=93%25+Job+Placement',
      campaign_id: springCampaign?.id,
      scheduled_at: new Date(now.getTime() - 2 * 86400000).toISOString(),
      published_at: new Date(now.getTime() - 2 * 86400000).toISOString(),
      meta_post_id: 'mock_ig_002',
      performance: { reach: 8900, impressions: 22000, clicks: 680, ctr: '3.09', cpl: '0.95' },
    },
    // PUBLISHED — Industry insight (thought leadership)
    {
      company_id: company.id,
      type: 'post',
      platform: 'facebook',
      status: 'published',
      copy: {
        caption: 'AI jobs grew 47% in Q1 2026. Meanwhile, 68% of companies say they can\'t find qualified candidates.\n\nThe gap between demand and supply has never been wider. That gap? It\'s your opportunity.\n\nOur new AI & Machine Learning bootcamp launches next month. Get on the waitlist.',
        hashtags: ['#AIjobs', '#machinelearning', '#futureofwork', '#techcareers', '#datascience'],
        cta: 'Join the waitlist — link in post.',
      },
      image_url: 'https://placehold.co/1200x675/111118/3B82F6?text=AI+Jobs+Up+47%25',
      campaign_id: aiCampaign?.id,
      scheduled_at: new Date(now.getTime() - 1 * 86400000).toISOString(),
      published_at: new Date(now.getTime() - 1 * 86400000).toISOString(),
      meta_post_id: 'mock_fb_002',
      performance: { reach: 6200, impressions: 15400, clicks: 420, ctr: '2.73', cpl: '1.55' },
    },
    // APPROVED — Webinar promo ad
    {
      company_id: company.id,
      type: 'ad',
      platform: 'instagram',
      status: 'approved',
      copy: {
        caption: 'Free Live Masterclass: "How to Break Into AI Without a PhD"\n\nThis Thursday at 7pm ET. Learn:\n- The 3 AI skills every employer wants\n- How to build a portfolio in 30 days\n- Real salary data for entry-level AI roles\n\n60 minutes. No fluff. No sales pitch (okay, maybe a tiny one).',
        hashtags: ['#freewebinar', '#AI', '#machinelearning', '#careerchange', '#horizonacademy'],
        cta: 'Reserve your spot — link in bio.',
      },
      image_url: 'https://placehold.co/1080x1080/111118/6C63FF?text=Free+AI+Masterclass',
      campaign_id: webinarCampaign?.id,
      scheduled_at: new Date(now.getTime() + 1 * 86400000).toISOString(),
    },
    // SCHEDULED — Career switcher targeted ad
    {
      company_id: company.id,
      type: 'ad',
      platform: 'facebook',
      status: 'scheduled',
      copy: {
        caption: 'You\'re not "too old" to switch careers. You\'re exactly the right age.',
        headline: 'Your Second Act Starts Here',
        primary_text: 'Most Horizon Academy students are 28-40. They come from retail, hospitality, teaching, and finance. They leave as software developers, data analysts, and UX designers. Age isn\'t a barrier — it\'s an advantage.',
        description: 'Career changers welcome. No experience required. 30% off spring enrollment.',
        cta: 'See if you qualify',
      },
      image_url: 'https://placehold.co/1200x628/111118/6C63FF?text=Your+Second+Act',
      campaign_id: springCampaign?.id,
      scheduled_at: new Date(now.getTime() + 2 * 86400000).toISOString(),
    },
    // SCHEDULED — Behind the scenes story
    {
      company_id: company.id,
      type: 'story',
      platform: 'instagram',
      status: 'scheduled',
      copy: {
        caption: 'POLL: What\'s the #1 thing holding you back from learning something new?\n\nA) Time\nB) Money\nC) Don\'t know where to start\nD) Fear of failing\n\nWe built Horizon Academy to solve all four. Swipe up to see how.',
        hashtags: ['#poll', '#learning', '#horizonacademy', '#bootcamp'],
        cta: 'Swipe up for details!',
      },
      scheduled_at: new Date(now.getTime() + 2.5 * 86400000).toISOString(),
    },
    // SCHEDULED — Instructor spotlight
    {
      company_id: company.id,
      type: 'post',
      platform: 'facebook',
      status: 'scheduled',
      copy: {
        caption: 'Meet your future instructor: Dr. Maya Chen.\n\n15 years in AI research. Former ML lead at Google. Published 40+ papers. Mentored 500+ students through career transitions.\n\nShe doesn\'t just teach theory — she teaches what actually gets you hired.\n\nShe leads our new AI & Machine Learning bootcamp. Waitlist is open.',
        hashtags: ['#meettheteam', '#AIbootcamp', '#machineLearning', '#horizonacademy', '#mentor'],
        cta: 'Join the waitlist — link in comments.',
      },
      image_url: 'https://placehold.co/1200x675/111118/6C63FF?text=Meet+Dr.+Maya+Chen',
      campaign_id: aiCampaign?.id,
      scheduled_at: new Date(now.getTime() + 3 * 86400000).toISOString(),
    },
    // DRAFT — Comparison post
    {
      company_id: company.id,
      type: 'post',
      platform: 'instagram',
      status: 'draft',
      copy: {
        caption: 'Traditional university:\n- 4 years\n- $120,000 average debt\n- Theoretical curriculum\n- No job guarantee\n\nHorizon Academy:\n- 12 weeks\n- A fraction of the cost\n- Hands-on, project-based\n- 93% job placement\n\nSame destination. Different route. Choose wisely.',
        hashtags: ['#bootcampvscollege', '#edtech', '#careerchange', '#codingbootcamp', '#horizonacademy'],
        cta: 'Ready to take the faster path? Link in bio.',
      },
    },
    // DRAFT — TikTok day-in-the-life
    {
      company_id: company.id,
      type: 'video_script',
      platform: 'tiktok',
      status: 'draft',
      copy: {
        caption: 'POV: You quit your 9-5 and joined a coding bootcamp',
        hashtags: ['#dayinthelife', '#bootcamp', '#codelife', '#techlife', '#pov', '#careertok'],
        cta: 'Follow for daily bootcamp content!',
      },
      video_script: {
        hook: 'POV: You finally took the leap. Here\'s what day one at a coding bootcamp actually looks like.',
        value_prop: '8am: Coffee + morning standup with your cohort. 9am: Paired programming — you struggle, but your partner keeps you going. 11am: 1-on-1 with your mentor (she used to work at Stripe). 2pm: Build a real feature for your portfolio project. 5pm: Community Slack is blowing up with wins. This is what learning should feel like.',
        cta: 'This could be your day. Link in bio.',
        broll_notes: 'Morning routine, opening laptop, Zoom standup faces, coding on screen (real code), mentor call, slack notifications, celebration GIF, sunset closing.',
      },
    },
    // DRAFT — Parent learner email
    {
      company_id: company.id,
      type: 'email',
      platform: 'email',
      status: 'draft',
      copy: {
        caption: 'Subject: You don\'t need more hours in the day. You need the right program.\n\nHey [First Name],\n\nWe know you\'re juggling a lot. Kids, work, life — the idea of adding "learn to code" to your plate feels impossible.\n\nBut here\'s the thing: our Flex Track was built specifically for you.\n\n- Study at your own pace (evening + weekend friendly)\n- Miss a session? Recorded lessons available 24/7\n- Dedicated mentor who works around YOUR schedule\n- Slack community of parents who get it\n\nYou don\'t need to choose between your family and your future.\n\nSpring enrollment is 30% off. And we have scholarships specifically for parents.\n\n→ Learn more about Flex Track',
        hashtags: [],
        cta: 'Explore Flex Track',
      },
    },
    // DRAFT — Google Ads
    {
      company_id: company.id,
      type: 'ad',
      platform: 'google_ads',
      status: 'draft',
      copy: {
        headline: 'Switch to Tech — No CS Degree Needed',
        primary_text: 'Horizon Academy bootcamps: 12-week programs with 93% job placement. 1-on-1 mentorship. Flexible scheduling. Spring enrollment: 30% off.',
        description: 'Join 2,000+ graduates who landed tech jobs. Apply free.',
        cta: 'Apply Now',
      },
      campaign_id: springCampaign?.id,
    },
    // DRAFT — Google Ads variant 2
    {
      company_id: company.id,
      type: 'ad',
      platform: 'google_ads',
      status: 'approved',
      copy: {
        headline: 'Learn AI in 12 Weeks — Avg $34K Salary Increase',
        primary_text: 'New AI & Machine Learning bootcamp by Horizon Academy. Taught by ex-Google ML lead. Hands-on projects. Career coaching included.',
        description: 'Limited seats. Waitlist open now.',
        cta: 'Join Waitlist',
      },
      campaign_id: aiCampaign?.id,
    },
    // PUBLISHED — Scholarship post
    {
      company_id: company.id,
      type: 'post',
      platform: 'instagram',
      status: 'published',
      copy: {
        caption: 'Don\'t let cost be the reason you don\'t invest in yourself.\n\nWe\'re offering scholarships covering up to 50% of tuition for:\n- Single parents\n- Veterans\n- First-generation college students\n- Career changers from underrepresented backgrounds\n\nPlus, spring enrollment is already 30% off.\n\nYou have the ambition. We\'ll handle the rest.',
        hashtags: ['#scholarship', '#edtech', '#diversityintech', '#bootcamp', '#horizonacademy', '#financialaid'],
        cta: 'Apply for a scholarship — link in bio.',
      },
      image_url: 'https://placehold.co/1080x1080/111118/22C55E?text=Scholarships+Available',
      campaign_id: springCampaign?.id,
      scheduled_at: new Date(now.getTime() - 6 * 86400000).toISOString(),
      published_at: new Date(now.getTime() - 6 * 86400000).toISOString(),
      meta_post_id: 'mock_ig_003',
      performance: { reach: 5600, impressions: 14200, clicks: 390, ctr: '2.75', cpl: '1.10' },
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
    { company_id: company.id, asset_type: 'logo', name: 'Horizon Academy Logo (Dark)', url: 'https://placehold.co/400x100/111118/6C63FF?text=Horizon+Academy' },
    { company_id: company.id, asset_type: 'logo', name: 'Horizon Academy Logo (Light)', url: 'https://placehold.co/400x100/F0F0F5/111118?text=Horizon+Academy' },
    { company_id: company.id, asset_type: 'image', name: 'Campus Hero Shot', url: 'https://placehold.co/1920x1080/111118/6C63FF?text=Campus+Hero' },
    { company_id: company.id, asset_type: 'image', name: 'Student Collaboration', url: 'https://placehold.co/1200x675/111118/22C55E?text=Students+Collaborating' },
    { company_id: company.id, asset_type: 'image', name: 'Graduation Ceremony', url: 'https://placehold.co/1200x675/111118/F59E0B?text=Graduation+2026' },
    { company_id: company.id, asset_type: 'template', name: 'Instagram Post Template', url: 'https://placehold.co/1080x1080/111118/6C63FF?text=Post+Template' },
    { company_id: company.id, asset_type: 'template', name: 'Facebook Ad Template', url: 'https://placehold.co/1200x628/111118/6C63FF?text=Ad+Template' },
    { company_id: company.id, asset_type: 'template', name: 'Story Template', url: 'https://placehold.co/1080x1920/111118/6C63FF?text=Story+Template' },
  ];

  const { error: assetErr } = await supabase.from('brand_assets').insert(assets);
  if (assetErr) {
    console.error('Failed to create assets:', assetErr);
  } else {
    console.log(`Created ${assets.length} brand assets`);
  }

  console.log('\nSeeding complete! Summary:');
  console.log('- 1 company (Horizon Academy - Education)');
  console.log(`- ${campaigns.length} campaigns (enrollment, awareness, lead gen)`);
  console.log(`- ${contentItems.length} content items across all statuses and platforms`);
  console.log(`- ${assets.length} brand assets`);
}

seed().catch(console.error);

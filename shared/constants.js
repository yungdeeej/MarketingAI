export const CONTENT_TYPES = ['post', 'story', 'reel', 'ad', 'video_script', 'email'];
export const PLATFORMS = ['instagram', 'facebook', 'tiktok', 'google_ads', 'email'];
export const CONTENT_STATUSES = ['draft', 'approved', 'scheduled', 'published', 'archived'];
export const TONES = ['professional', 'casual', 'inspirational', 'urgent', 'playful'];
export const CAMPAIGN_OBJECTIVES = ['awareness', 'lead_gen', 'enrollment', 'promo', 'retention'];
export const CAMPAIGN_STATUSES = ['active', 'paused', 'completed', 'draft'];
export const ASSET_TYPES = ['logo', 'image', 'template', 'font', 'video'];

export const EDUCATION_TEMPLATES = [
  {
    id: 'enrollment_urgency',
    name: 'Enrollment Deadline Push',
    description: 'Create urgency around enrollment closing dates',
    category: 'enrollment',
    defaults: {
      content_type: 'ad',
      campaign_goal: 'enrollment',
      topic: 'Enrollment closes in [X] days — seats are limited. Lock in your spot and save with early-bird pricing.',
    },
  },
  {
    id: 'student_success',
    name: 'Student Success Story',
    description: 'Showcase a student transformation journey',
    category: 'social_proof',
    defaults: {
      content_type: 'reel',
      campaign_goal: 'awareness',
      topic: 'Student spotlight: from [previous role] to [new role] in [X] weeks. Hear their story.',
    },
  },
  {
    id: 'course_launch',
    name: 'New Course Announcement',
    description: 'Drive excitement for a new program launch',
    category: 'launch',
    defaults: {
      content_type: 'post',
      campaign_goal: 'awareness',
      topic: 'Introducing our newest program: [course name]. Designed for [audience] who want to [outcome].',
    },
  },
  {
    id: 'webinar_invite',
    name: 'Free Webinar Invite',
    description: 'Top-of-funnel lead gen through free educational content',
    category: 'lead_gen',
    defaults: {
      content_type: 'ad',
      campaign_goal: 'lead_gen',
      topic: 'Free live masterclass: [topic]. Learn [key takeaway] in 60 minutes. Limited seats.',
    },
  },
  {
    id: 'alumni_testimonial',
    name: 'Alumni Testimonial',
    description: 'Leverage alumni success for credibility',
    category: 'social_proof',
    defaults: {
      content_type: 'post',
      campaign_goal: 'enrollment',
      topic: '"[Quote from alumni about outcome]" — [Name], [Current Role] at [Company]. Graduate of [Program].',
    },
  },
  {
    id: 'behind_the_scenes',
    name: 'Day in the Life',
    description: 'Show prospective students what the experience looks like',
    category: 'engagement',
    defaults: {
      content_type: 'story',
      campaign_goal: 'awareness',
      topic: 'A real day inside our [program] bootcamp: morning standup, hands-on projects, mentor sessions, and more.',
    },
  },
  {
    id: 'career_stats',
    name: 'Career Outcome Stats',
    description: 'Data-driven post about graduate outcomes',
    category: 'social_proof',
    defaults: {
      content_type: 'post',
      campaign_goal: 'enrollment',
      topic: 'Our graduates see an average [X]% salary increase within 6 months. Here are the numbers.',
    },
  },
  {
    id: 'scholarship_promo',
    name: 'Scholarship / Financial Aid',
    description: 'Remove price objection with scholarship messaging',
    category: 'enrollment',
    defaults: {
      content_type: 'ad',
      campaign_goal: 'enrollment',
      topic: 'Scholarships available: up to [X]% off tuition. Apply by [date]. Don\'t let cost hold you back.',
    },
  },
  {
    id: 'industry_insight',
    name: 'Industry Trend Report',
    description: 'Position brand as thought leader with timely insights',
    category: 'thought_leadership',
    defaults: {
      content_type: 'post',
      campaign_goal: 'awareness',
      topic: '[Industry] hiring is up [X]% this quarter. Here\'s what skills employers actually want (and how to get them).',
    },
  },
  {
    id: 'open_house',
    name: 'Open House / Info Session',
    description: 'Drive attendance to admissions events',
    category: 'lead_gen',
    defaults: {
      content_type: 'ad',
      campaign_goal: 'lead_gen',
      topic: 'Virtual open house this [day]. Meet instructors, tour the platform, and get your questions answered live.',
    },
  },
  {
    id: 'comparison',
    name: 'Us vs. Traditional Education',
    description: 'Differentiate from universities and competitors',
    category: 'positioning',
    defaults: {
      content_type: 'post',
      campaign_goal: 'awareness',
      topic: '4 years and $120K for a degree, or 12 weeks and a fraction of the cost for job-ready skills. Choose wisely.',
    },
  },
  {
    id: 'employer_partner',
    name: 'Employer Partnership',
    description: 'Showcase hiring partners for credibility',
    category: 'social_proof',
    defaults: {
      content_type: 'post',
      campaign_goal: 'enrollment',
      topic: 'Our graduates now work at [Partner 1], [Partner 2], and [Partner 3]. Your next employer could be on this list.',
    },
  },
];

export const STUDENT_PERSONAS = [
  {
    id: 'career_switcher',
    name: 'The Career Switcher',
    age: '28-40',
    pain: 'Stuck in a dead-end career, wants to break into tech but fears they\'re "too old" or unqualified',
    desire: 'A clear, structured path to a new career without going back to a 4-year university',
    hooks: ['It\'s not too late to pivot.', 'No CS degree? No problem.', 'Your second act starts here.'],
    objections: ['Can I really learn this at my age?', 'Will employers hire bootcamp grads?', 'I can\'t afford to quit my job to study'],
  },
  {
    id: 'upskiller',
    name: 'The Upskiller',
    age: '25-35',
    pain: 'Already in tech or business but plateauing. Needs new skills to get promoted or stay relevant',
    desire: 'Targeted, fast learning that directly translates to a raise or promotion',
    hooks: ['Your manager won\'t promote you for doing the same thing.', 'The skill gap between you and your next role is smaller than you think.'],
    objections: ['I don\'t have time with a full-time job', 'My company should pay for this', 'Will this actually help me get promoted?'],
  },
  {
    id: 'fresh_grad',
    name: 'The Fresh Graduate',
    age: '21-26',
    pain: 'Has a degree but can\'t land a job. Feels like college didn\'t prepare them for real work',
    desire: 'Practical, portfolio-building skills that make them hireable immediately',
    hooks: ['Your degree got you the interview. We\'ll get you the job.', '4 years of theory. 12 weeks of doing.'],
    objections: ['I already spent so much on education', 'How is this different from YouTube tutorials?', 'What if I still can\'t get hired?'],
  },
  {
    id: 'parent_learner',
    name: 'The Parent Learner',
    age: '30-45',
    pain: 'Wants to provide a better life for their family but has zero schedule flexibility',
    desire: 'Flexible, self-paced learning that works around family responsibilities',
    hooks: ['Learn after bedtime. Launch a new career by breakfast.', 'Built for the busiest people in the room.'],
    objections: ['I literally have no free time', 'What if I fall behind?', 'Is the investment worth it for my family?'],
  },
  {
    id: 'entrepreneur',
    name: 'The Aspiring Founder',
    age: '25-38',
    pain: 'Has a business idea but lacks the technical skills to build an MVP',
    desire: 'Enough technical literacy to build, manage, or credibly hire a dev team',
    hooks: ['Stop paying devs to build your vision. Learn to build it yourself.', 'The best founders understand the code.'],
    objections: ['I don\'t need to be a developer', 'I just need to hire the right people', 'Is this relevant for non-tech founders?'],
  },
];

export const ENROLLMENT_FUNNEL_STAGES = [
  { id: 'awareness', name: 'Awareness', description: 'Attract new prospects', contentTypes: ['reel', 'post'], goals: ['awareness'] },
  { id: 'consideration', name: 'Consideration', description: 'Educate & build trust', contentTypes: ['post', 'ad', 'video_script'], goals: ['awareness', 'lead_gen'] },
  { id: 'decision', name: 'Decision', description: 'Overcome objections', contentTypes: ['ad', 'post', 'email'], goals: ['enrollment', 'lead_gen'] },
  { id: 'action', name: 'Action', description: 'Drive enrollment', contentTypes: ['ad', 'email'], goals: ['enrollment', 'promo'] },
  { id: 'retention', name: 'Retention', description: 'Keep students engaged', contentTypes: ['post', 'story', 'email'], goals: ['retention'] },
];

export const TEMPLATE_CATEGORIES = {
  enrollment: { label: 'Enrollment', color: '#22C55E' },
  social_proof: { label: 'Social Proof', color: '#F59E0B' },
  launch: { label: 'Launch', color: '#6C63FF' },
  lead_gen: { label: 'Lead Gen', color: '#3B82F6' },
  engagement: { label: 'Engagement', color: '#EC4899' },
  thought_leadership: { label: 'Thought Leadership', color: '#8B5CF6' },
  positioning: { label: 'Positioning', color: '#EF4444' },
};

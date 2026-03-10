import Anthropic from '@anthropic-ai/sdk';

const anthropic = process.env.ANTHROPIC_API_KEY
  ? new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  : null;

export async function generateContent(company, contentType, platform, campaignGoal, topic, options = {}) {
  if (!anthropic) {
    return getMockContent(company, contentType, platform, topic, options);
  }

  const personaBlock = options.persona
    ? `\nTARGET PERSONA: "${options.persona.name}" — Age ${options.persona.age}
- Core Pain Point: ${options.persona.pain}
- Primary Desire: ${options.persona.desire}
- Messaging Hooks That Work: ${options.persona.hooks.join(' | ')}
- Key Objections to Address: ${options.persona.objections.join(' | ')}
Write specifically to this persona. Address their fears. Speak to their desire. Use language they'd use.`
    : '';

  const funnelBlock = options.funnelStage
    ? `\nFUNNEL STAGE: ${options.funnelStage.toUpperCase()}
${options.funnelStage === 'awareness' ? 'Focus on pattern interrupts, curiosity, and broad emotional appeal. Do NOT hard-sell.' : ''}
${options.funnelStage === 'consideration' ? 'Focus on education, social proof, and building authority. Show, don\'t tell.' : ''}
${options.funnelStage === 'decision' ? 'Focus on overcoming objections, risk reversal, and testimonials. Address "why not" before "why."' : ''}
${options.funnelStage === 'action' ? 'Focus on urgency, scarcity, clear CTA, and deadline-driven copy. Make enrolling feel like the obvious next step.' : ''}
${options.funnelStage === 'retention' ? 'Focus on community, progress celebration, and continued value. Make them feel seen and proud.' : ''}`
    : '';

  const systemPrompt = `
You are a world-class marketing strategist and copywriter working exclusively for ${company.name}.

BRAND BRIEFING:
- Industry: ${company.industry}
- Tagline: "${company.tagline}"
- Tone: ${company.tone}
- Target Audience: ${company.audience_description}
- Content Pillars: ${(company.content_pillars || []).join(', ')}
- Active Promotions: ${company.active_promotions || 'None currently'}
${personaBlock}
${funnelBlock}

WRITING RULES:
- Never sound like AI. Sound like a real marketing team.
- Use active voice. Be specific. Avoid clichés.
- Match tone perfectly: ${company.tone}
- Always include a clear, direct call to action.
- For ads: lead with the benefit, not the feature.
- For social: hook within the first 5 words.
- For education: lead with transformation, not curriculum. Sell the outcome, not the course.
- Use power words: "transform", "launch", "master", "land", "unlock", "proven".
- Avoid weak words: "learn", "classes", "program" alone (pair with outcomes).

OUTPUT: Return ONLY a valid JSON object. No markdown. No preamble.
Schema: { "caption": string, "hashtags": string[], "cta": string, "ad_variations": [{"headline": string, "primary_text": string, "description": string}], "image_prompt": string, "video_script": {"hook": string, "value_prop": string, "cta": string, "broll_notes": string} }
`;

  const userPrompt = `Generate a ${contentType} for ${platform}. Goal: ${campaignGoal}. ${topic ? `Topic/Offer: ${topic}` : ''}`;

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 2048,
    system: systemPrompt,
    messages: [{ role: 'user', content: userPrompt }],
  });

  const text = response.content[0].text;
  return JSON.parse(text);
}

export async function generateABVariants(company, originalContent, platform) {
  if (!anthropic) {
    return getMockABVariants(originalContent);
  }

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 2048,
    system: `You are an A/B testing specialist for education marketing. Given an original piece of content, generate 2 alternative versions that test different psychological angles.

Variant A: Test a different emotional hook (e.g., if original uses aspiration, try fear of missing out)
Variant B: Test a different structural approach (e.g., if original is long-form, try punchy/short; if list, try narrative)

For each variant, explain the hypothesis being tested.

Brand: ${company.name} | Tone: ${company.tone} | Platform: ${platform}

OUTPUT: Return ONLY valid JSON. Schema: { "variants": [{ "label": string, "hypothesis": string, "caption": string, "cta": string, "headline": string }] }`,
    messages: [{ role: 'user', content: `Original content:\nCaption: ${originalContent.caption}\nCTA: ${originalContent.cta}\nHeadline: ${originalContent.ad_variations?.[0]?.headline || 'N/A'}` }],
  });

  return JSON.parse(response.content[0].text);
}

export async function scoreContent(company, content, platform, contentType) {
  if (!anthropic) {
    return getMockScore(content);
  }

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1024,
    system: `You are a marketing performance analyst specializing in education content. Score the following content on a 1-100 scale across these dimensions, and provide a brief rationale for each:

1. Hook Strength — Will it stop the scroll? (Weight: 25%)
2. Emotional Resonance — Does it tap into genuine pain/desire? (Weight: 20%)
3. Clarity of CTA — Is the next step obvious and compelling? (Weight: 20%)
4. Brand Alignment — Does it match the brand voice? (Weight: 15%)
5. Platform Fit — Is it optimized for ${platform}? (Weight: 10%)
6. Conversion Potential — Will it drive ${contentType === 'ad' ? 'clicks/enrollments' : 'engagement/shares'}? (Weight: 10%)

Brand: ${company.name} | Industry: ${company.industry} | Tone: ${company.tone}

OUTPUT: Return ONLY valid JSON. Schema: { "overall_score": number, "dimensions": [{"name": string, "score": number, "rationale": string}], "top_suggestion": string }`,
    messages: [{ role: 'user', content: `Caption: ${content.caption}\nCTA: ${content.cta}\nHashtags: ${(content.hashtags || []).join(', ')}\nHeadline: ${content.ad_variations?.[0]?.headline || 'N/A'}` }],
  });

  return JSON.parse(response.content[0].text);
}

export async function analyzeCompetitor(company, competitorName, competitorDescription) {
  if (!anthropic) {
    return getMockCompetitorAnalysis(company.name, competitorName);
  }

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 2048,
    system: `You are a competitive marketing intelligence analyst specializing in the education industry. Analyze the competitive positioning between two brands and provide strategic content recommendations.

OUTPUT: Return ONLY valid JSON. Schema: {
  "positioning_map": { "our_strengths": string[], "their_strengths": string[], "opportunities": string[], "threats": string[] },
  "content_gaps": string[],
  "counter_messaging": [{ "their_claim": string, "our_response": string, "suggested_post_topic": string }],
  "recommended_campaigns": [{ "name": string, "objective": string, "key_message": string, "content_types": string[] }]
}`,
    messages: [{
      role: 'user',
      content: `OUR BRAND: ${company.name}\nIndustry: ${company.industry}\nTagline: ${company.tagline}\nAudience: ${company.audience_description}\nPillars: ${(company.content_pillars || []).join(', ')}\n\nCOMPETITOR: ${competitorName}\nDescription: ${competitorDescription}`,
    }],
  });

  return JSON.parse(response.content[0].text);
}

export async function generateInsights(company, performanceData) {
  if (!anthropic) {
    return getMockInsights();
  }

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1024,
    system: `You are a marketing analytics expert specializing in education industry metrics. Analyze the following performance data and provide actionable insights. Focus on:
- Enrollment funnel health (awareness to leads to enrollment)
- Content type performance (which formats drive enrollments vs engagement)
- Platform ROI comparison
- Timing patterns (when does education content perform best?)
Be specific and data-driven. Include concrete next steps.`,
    messages: [{
      role: 'user',
      content: `Company: ${company.name}\nPerformance Data:\n${JSON.stringify(performanceData, null, 2)}\n\nProvide a weekly performance summary with actionable recommendations.`,
    }],
  });

  return response.content[0].text;
}

function getMockContent(company, contentType, platform, topic, options = {}) {
  const persona = options.persona;
  const personaHook = persona ? persona.hooks[Math.floor(Math.random() * persona.hooks.length)] : '';

  const isEducation = (company.industry || '').toLowerCase().includes('educ');

  const caption = isEducation
    ? `${personaHook ? personaHook + ' ' : ''}${topic || 'Your career transformation starts with one decision.'} At ${company.name}, we don't just teach skills — we build careers. Our graduates don't wait for opportunities. They create them. ${company.active_promotions || 'Enrollment is open now.'}`
    : `Exciting news from ${company.name}! ${topic || 'Check out our latest offerings'} that will transform how you think about ${company.industry}. We've been working hard to bring you something special. Don't miss out.`;

  return {
    caption,
    hashtags: isEducation
      ? ['#careerchange', '#learntocode', '#techcareers', '#bootcamp', '#upskill', `#${(company.name || 'brand').replace(/\s+/g, '').toLowerCase()}`, '#futureproof']
      : ['#marketing', '#growth', `#${(company.industry || 'business').replace(/\s+/g, '')}`, '#innovation', '#trending'],
    cta: isEducation
      ? 'Apply now — your future self will thank you. Link in bio.'
      : 'Get started today — tap the link in bio!',
    ad_variations: isEducation
      ? [
          { headline: 'Land a Tech Job in 12 Weeks', primary_text: `${company.name} has helped 2,000+ professionals switch careers. Hands-on curriculum. Real mentors. Real results.`, description: `${company.active_promotions || 'Enrollment open — limited seats.'}` },
          { headline: `${personaHook || 'Your Second Act Starts Here'}`, primary_text: `Stop dreaming about a career change. ${company.name} gives you the roadmap, the skills, and the support to make it happen.`, description: 'Join our next cohort and transform your career.' },
          { headline: 'From Zero to Hired', primary_text: `93% of ${company.name} graduates land jobs within 6 months. No CS degree required. No experience needed. Just commitment.`, description: 'See if you qualify — free consultation.' },
        ]
      : [
          { headline: `Transform Your ${company.industry} Game`, primary_text: `${company.name} brings you cutting-edge solutions.`, description: 'Start your journey today.' },
          { headline: `${company.name}: Built Different`, primary_text: `Stop settling for average.`, description: 'Join thousands of satisfied customers.' },
          { headline: `Ready to Level Up?`, primary_text: `${company.name} has the answer.`, description: 'Limited time offer — act now.' },
        ],
    image_prompt: isEducation
      ? `Diverse group of young professionals collaborating around laptops in a modern, bright learning space. One person has an "aha moment" expression. Warm, aspirational lighting. Clean, minimal background. The mood is energetic and forward-looking. Brand: "${company.name}". Photorealistic, 4K.`
      : `Professional marketing photo for ${company.industry} brand "${company.name}". ${topic || 'Modern, clean aesthetic'}. High-end commercial photography style.`,
    video_script: {
      hook: isEducation
        ? `${personaHook || 'Six months ago, they had no tech experience. Today, they build apps for a living.'}`
        : `What if you could ${topic || 'achieve more with less effort'}?`,
      value_prop: isEducation
        ? `${company.name}'s intensive bootcamp doesn't just teach code — it builds problem solvers. With 1-on-1 mentorship, real-world projects, and career coaching, our students don't just learn. They launch.`
        : `${company.name} makes it possible with our proven solutions.`,
      cta: isEducation
        ? 'Your transformation starts with one click. Enroll today.'
        : 'Follow for more tips and tap the link to get started.',
      broll_notes: isEducation
        ? 'Student coding at laptop (focused), mentor whiteboard session, graduation celebration, student at new job (smiling at desk), campus/platform tour, slack community screenshots, before/after career timeline.'
        : `Show product/service in action, happy customers, behind-the-scenes of ${company.name}.`,
    },
  };
}

function getMockABVariants(originalContent) {
  return {
    variants: [
      {
        label: 'Variant A — Fear of Missing Out',
        hypothesis: 'Testing FOMO angle: urgency and scarcity drive higher click-through than aspirational messaging',
        caption: `Every day you wait is another day your future competitors are learning the skills you need. The next cohort starts soon — and seats are already 70% full. Don't be the one who "meant to sign up."`,
        cta: 'Claim your seat before it\'s gone',
        headline: 'Seats Are Filling Fast',
      },
      {
        label: 'Variant B — Social Proof Stack',
        hypothesis: 'Testing credibility-first: leading with numbers and outcomes outperforms emotional hooks',
        caption: `2,847 career changers. 93% job placement rate. Average salary increase: $34K. These aren't promises — they're results from real graduates who started exactly where you are right now.`,
        cta: 'See the data. Start your journey.',
        headline: '2,847 Career Changes and Counting',
      },
    ],
  };
}

function getMockScore(content) {
  const caption = content.caption || '';
  const hookScore = caption.length > 0 && caption.split(' ').length <= 8 ? 82 : caption.length > 200 ? 68 : 75;
  const emotionScore = 78;
  const ctaScore = 72;
  const brandScore = 80;
  const platformScore = 70;
  const conversionScore = 74;
  const overall = Math.round(hookScore * 0.25 + emotionScore * 0.20 + ctaScore * 0.20 + brandScore * 0.15 + platformScore * 0.10 + conversionScore * 0.10);

  return {
    overall_score: overall,
    dimensions: [
      { name: 'Hook Strength', score: hookScore, rationale: 'The opening line creates curiosity but could be more specific. Try leading with a surprising statistic or a direct challenge to the reader.' },
      { name: 'Emotional Resonance', score: emotionScore, rationale: 'Taps into career aspiration effectively. Could strengthen by naming the specific fear (job stagnation, being left behind) before presenting the solution.' },
      { name: 'Clarity of CTA', score: ctaScore, rationale: 'CTA is present but could be more action-specific. Instead of "learn more," try "See if you qualify" or "Claim your free consultation."' },
      { name: 'Brand Alignment', score: brandScore, rationale: 'Tone matches the brand voice well. The language feels authentic and on-brand.' },
      { name: 'Platform Fit', score: platformScore, rationale: 'Content length could be optimized for the platform. Consider shorter copy for Stories/Reels and longer for Facebook ads.' },
      { name: 'Conversion Potential', score: conversionScore, rationale: 'Solid foundation. Adding a deadline or scarcity element could push conversion rate up by 15-25%.' },
    ],
    top_suggestion: 'Add a specific deadline or seat count to create urgency. Education content with scarcity elements converts 23% better than those without. Try: "Only 12 seats left in the March cohort."',
  };
}

function getMockCompetitorAnalysis(ourName, competitorName) {
  return {
    positioning_map: {
      our_strengths: [
        'Personalized mentorship model',
        'Flexible scheduling for working professionals',
        'Career outcomes guarantee',
        'Strong alumni network and community',
      ],
      their_strengths: [
        'Brand recognition and market presence',
        'Wider course catalog',
        'Lower price point on some offerings',
        'Established enterprise partnerships',
      ],
      opportunities: [
        'Emphasize 1-on-1 mentorship as a differentiator — they don\'t offer it',
        'Target working parents with flexible scheduling messaging',
        'Lead with placement rate data — our outcomes are stronger',
        'Create comparison content that highlights ROI, not just cost',
      ],
      threats: [
        'They may undercut pricing to gain market share',
        'Their brand awareness means higher organic search volume',
        'They could replicate our mentorship model',
        'Free content from YouTube/Coursera competes for attention at top of funnel',
      ],
    },
    content_gaps: [
      'No one in this space is doing "salary before vs. after" content well — own this format',
      'Employer perspective content: "What hiring managers actually look for" — positions us as industry insiders',
      'Long-form student journey documentary content (5-10 min YouTube) — builds deep trust',
      'Interactive ROI calculator content — "See your potential salary increase"',
    ],
    counter_messaging: [
      {
        their_claim: 'Largest course catalog in online education',
        our_response: 'More courses doesn\'t mean better outcomes. We focus on fewer programs, deeper mastery, and guaranteed career support.',
        suggested_post_topic: '"We teach 5 programs. They teach 500. Here\'s why that matters for your career."',
      },
      {
        their_claim: 'Most affordable bootcamp option',
        our_response: 'The cheapest option is the one that actually gets you hired. Our 93% placement rate means your investment pays for itself.',
        suggested_post_topic: '"The true cost of a cheap bootcamp: 3 things they don\'t tell you"',
      },
      {
        their_claim: 'Learn at your own pace',
        our_response: 'Self-paced sounds great until you\'re stuck at 2am with no one to help. Our live mentorship means you never learn alone.',
        suggested_post_topic: '"Why self-paced learning has a 94% dropout rate (and what works instead)"',
      },
    ],
    recommended_campaigns: [
      {
        name: 'Outcomes Over Everything',
        objective: 'enrollment',
        key_message: `At ${ourName}, we don't sell courses. We sell career transformations — backed by data.`,
        content_types: ['post', 'ad', 'video_script'],
      },
      {
        name: 'The Mentorship Advantage',
        objective: 'awareness',
        key_message: 'Every student gets a dedicated mentor. Not a chatbot. Not a forum. A real person who\'s been where you want to go.',
        content_types: ['reel', 'post', 'story'],
      },
      {
        name: 'Real Students, Real Results',
        objective: 'lead_gen',
        key_message: 'Don\'t take our word for it. Hear from graduates who made the leap.',
        content_types: ['reel', 'video_script', 'ad'],
      },
    ],
  };
}

function getMockInsights() {
  return `**Weekly Performance Summary — Education Marketing**

• Enrollment-focused content is driving 2.4x more clicks than awareness content this week. Double down on bottom-funnel ads with clear enrollment CTAs and deadline urgency.

• Reels featuring student success stories generated 8,900 reach — 3.2x higher than static posts. Student transformation content is your #1 performing format. Plan 2-3 more this week.

• Facebook ads are delivering the lowest CPL ($1.45) vs Instagram ($1.85). Consider shifting 20% more budget to Facebook for enrollment campaigns.

• Thursday and Sunday posts saw 40% higher engagement than midweek content. Education audiences browse career content on evenings and weekends — schedule your best content for Thu 7pm and Sun 10am.

• The "Spring Enrollment 30% Off" messaging is showing fatigue (CTR dropped 0.3% from last week). Test new angles: lead with career outcomes or student stories instead of discount percentage.

• Action items: (1) Create 2 more student success Reels, (2) A/B test "career outcomes" vs "discount" headline on Facebook ads, (3) Schedule high-performing content for Thursday evening slots.`;
}

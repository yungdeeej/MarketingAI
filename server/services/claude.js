import Anthropic from '@anthropic-ai/sdk';

const anthropic = process.env.ANTHROPIC_API_KEY
  ? new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  : null;

export async function generateContent(company, contentType, platform, campaignGoal, topic) {
  if (!anthropic) {
    return getMockContent(company, contentType, platform, topic);
  }

  const systemPrompt = `
You are a world-class marketing strategist and copywriter working exclusively for ${company.name}.

BRAND BRIEFING:
- Industry: ${company.industry}
- Tagline: "${company.tagline}"
- Tone: ${company.tone}
- Target Audience: ${company.audience_description}
- Content Pillars: ${(company.content_pillars || []).join(', ')}
- Active Promotions: ${company.active_promotions || 'None currently'}

WRITING RULES:
- Never sound like AI. Sound like a real marketing team.
- Use active voice. Be specific. Avoid clichés.
- Match tone perfectly: ${company.tone}
- Always include a clear, direct call to action.
- For ads: lead with the benefit, not the feature.
- For social: hook within the first 5 words.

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

export async function generateInsights(company, performanceData) {
  if (!anthropic) {
    return getMockInsights();
  }

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1024,
    system: 'You are a marketing analytics expert. Analyze the following performance data and provide actionable insights in 3-5 bullet points. Be specific and data-driven.',
    messages: [{
      role: 'user',
      content: `Company: ${company.name}\nPerformance Data:\n${JSON.stringify(performanceData, null, 2)}\n\nProvide a weekly performance summary with actionable recommendations.`,
    }],
  });

  return response.content[0].text;
}

function getMockContent(company, contentType, platform, topic) {
  return {
    caption: `Exciting news from ${company.name}! ${topic || 'Check out our latest offerings'} that will transform how you think about ${company.industry}. We've been working hard to bring you something special, and it's finally here. Don't miss out on this opportunity to level up. Link in bio for details.`,
    hashtags: ['#marketing', '#growth', `#${(company.industry || 'business').replace(/\s+/g, '')}`, '#innovation', '#trending', '#mustfollow', '#newlaunch'],
    cta: 'Get started today — tap the link in bio!',
    ad_variations: [
      { headline: `Transform Your ${company.industry} Game`, primary_text: `${company.name} brings you cutting-edge solutions. ${topic || 'Discover what sets us apart.'}`, description: 'Start your journey today with a free consultation.' },
      { headline: `${company.name}: Built Different`, primary_text: `Stop settling for average. ${topic || 'Our approach delivers real results.'}`, description: 'Join thousands of satisfied customers.' },
      { headline: `Ready to Level Up?`, primary_text: `${company.name} has the answer. ${topic || 'Premium quality, unmatched service.'}`, description: 'Limited time offer — act now.' },
    ],
    image_prompt: `Professional marketing photo for ${company.industry} brand "${company.name}". ${topic || 'Modern, clean aesthetic'}. High-end commercial photography style, studio lighting, vibrant colors matching brand identity. Photorealistic, 4K quality.`,
    video_script: {
      hook: `What if you could ${topic || 'achieve more with less effort'}?`,
      value_prop: `${company.name} makes it possible with our proven ${company.industry} solutions that deliver measurable results.`,
      cta: 'Follow for more tips and tap the link to get started.',
      broll_notes: `Show product/service in action, happy customers, behind-the-scenes of ${company.name}, team collaboration shots.`,
    },
  };
}

function getMockInsights() {
  return `**Weekly Performance Summary**

• Overall engagement is trending upward by 12% compared to last week, driven primarily by video content on Instagram.
• Your top-performing post reached 2,400 people with a 4.2% engagement rate — well above the industry average of 2.1%.
• Ad campaigns show strong CTR (2.8%) but CPL is slightly above target. Consider narrowing audience targeting to improve efficiency.
• Recommendation: Double down on short-form video content. Your Reels consistently outperform static posts by 3x in reach.
• Action item: Schedule 2 more video posts this week to capitalize on the momentum. Focus on behind-the-scenes and customer stories.`;
}

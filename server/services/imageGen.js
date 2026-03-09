export async function generateImage(prompt, style) {
  const apiKey = process.env.FAL_API_KEY;

  if (!apiKey) {
    return {
      image_url: `https://placehold.co/1920x1080/111118/6C63FF?text=${encodeURIComponent('AI Generated Image')}&font=raleway`,
    };
  }

  const response = await fetch('https://fal.run/fal-ai/flux/dev', {
    method: 'POST',
    headers: {
      Authorization: `Key ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      prompt: style ? `${prompt}, ${style} style` : prompt,
      image_size: 'landscape_16_9',
      num_inference_steps: 28,
      guidance_scale: 3.5,
      num_images: 1,
      enable_safety_checker: true,
    }),
  });

  if (!response.ok) {
    throw new Error(`fal.ai API error: ${response.status}`);
  }

  const result = await response.json();
  return { image_url: result.images[0].url };
}

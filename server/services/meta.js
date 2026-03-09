const META_BASE_URL = 'https://graph.facebook.com/v18.0';

export async function publishToInstagram(imageUrl, caption) {
  const accessToken = process.env.META_ACCESS_TOKEN;
  if (!accessToken) {
    return { id: `mock_ig_${Date.now()}`, mock: true };
  }

  const containerRes = await fetch(`${META_BASE_URL}/me/media`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      image_url: imageUrl,
      caption,
      access_token: accessToken,
    }),
  });

  if (!containerRes.ok) throw new Error(`IG container creation failed: ${containerRes.status}`);
  const container = await containerRes.json();

  const publishRes = await fetch(`${META_BASE_URL}/me/media_publish`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      creation_id: container.id,
      access_token: accessToken,
    }),
  });

  if (!publishRes.ok) throw new Error(`IG publish failed: ${publishRes.status}`);
  return publishRes.json();
}

export async function publishToFacebook(message, imageUrl) {
  const accessToken = process.env.META_ACCESS_TOKEN;
  if (!accessToken) {
    return { id: `mock_fb_${Date.now()}`, mock: true };
  }

  const endpoint = imageUrl
    ? `${META_BASE_URL}/me/photos`
    : `${META_BASE_URL}/me/feed`;

  const body = imageUrl
    ? { url: imageUrl, message, access_token: accessToken }
    : { message, access_token: accessToken };

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) throw new Error(`FB publish failed: ${res.status}`);
  return res.json();
}

export async function fetchInsights(postId) {
  const accessToken = process.env.META_ACCESS_TOKEN;
  if (!accessToken) {
    return {
      reach: Math.floor(Math.random() * 5000) + 500,
      impressions: Math.floor(Math.random() * 10000) + 1000,
      clicks: Math.floor(Math.random() * 500) + 50,
      ctr: (Math.random() * 5 + 1).toFixed(2),
      cpl: (Math.random() * 3 + 0.5).toFixed(2),
    };
  }

  const res = await fetch(
    `${META_BASE_URL}/${postId}/insights?metric=reach,impressions&access_token=${accessToken}`
  );

  if (!res.ok) throw new Error(`Insights fetch failed: ${res.status}`);
  return res.json();
}

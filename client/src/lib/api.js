const API_BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(body.error || `HTTP ${res.status}`);
  }

  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('text/csv')) {
    return res.blob();
  }

  return res.json();
}

export const api = {
  companies: {
    list: () => request('/companies'),
    get: (id) => request(`/companies/${id}`),
    create: (data) => request('/companies', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/companies/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  },
  content: {
    list: (companyId, params) => {
      const qs = params ? '?' + new URLSearchParams(params).toString() : '';
      return request(`/content/${companyId}${qs}`);
    },
    create: (data) => request('/content', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/content/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  },
  generate: {
    content: (data) => request('/generate', { method: 'POST', body: JSON.stringify(data) }),
    image: (data) => request('/generate/image', { method: 'POST', body: JSON.stringify(data) }),
    abVariants: (data) => request('/generate/ab-variants', { method: 'POST', body: JSON.stringify(data) }),
    score: (data) => request('/generate/score', { method: 'POST', body: JSON.stringify(data) }),
    competitorAnalysis: (data) => request('/generate/competitor-analysis', { method: 'POST', body: JSON.stringify(data) }),
    csvExport: (companyId) => request('/generate/csv-export', { method: 'POST', body: JSON.stringify({ company_id: companyId }) }),
  },
  campaigns: {
    list: (companyId) => request(`/campaigns${companyId ? `?company_id=${companyId}` : ''}`),
    get: (id) => request(`/campaigns/${id}`),
    create: (data) => request('/campaigns', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/campaigns/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  },
  assets: {
    list: (companyId, assetType) => {
      const params = new URLSearchParams();
      if (companyId) params.set('company_id', companyId);
      if (assetType) params.set('asset_type', assetType);
      const qs = params.toString();
      return request(`/assets${qs ? `?${qs}` : ''}`);
    },
    create: (data) => request('/assets', { method: 'POST', body: JSON.stringify(data) }),
    delete: (id) => request(`/assets/${id}`, { method: 'DELETE' }),
  },
  analytics: {
    get: (companyId) => request(`/analytics/${companyId}`),
    generateInsights: (companyId) => request(`/analytics/${companyId}/insights`, { method: 'POST' }),
  },
  publish: {
    publish: (id) => request(`/publish/${id}`, { method: 'POST' }),
  },
};

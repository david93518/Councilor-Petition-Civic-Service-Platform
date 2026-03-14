import axios from 'axios';

/** 取得圖片 base URL。一律用同源（經 proxy），避免 Chrome 跨域阻擋圖片 */
function getUploadsBase(): string {
  if (typeof window === 'undefined') return '';
  return window.location.origin;
}

/** 將 filePath 或路徑 (如 media/xxx.jpg、/placeholders/xxx.png) 轉成完整圖片 URL */
export function uploadsUrl(filePath: string | null | undefined): string {
  if (!filePath) return '';
  let path = String(filePath).replace(/\\/g, '/').trim();
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  const base = getUploadsBase();
  if (path.startsWith('/placeholders/')) return `${base}${path}`;
  path = path.replace(/^\/+/, '').replace(/^uploads\//, '');
  return `${base}/uploads/${path}`;
}

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

export const publicApi = {
  getCouncilor: () => api.get('/public/councilor'),
  getPosts: (params?: { page?: number; limit?: number; postTypeId?: number }) =>
    api.get('/public/posts', { params }),
  getPost: (id: number) => api.get(`/public/posts/by-id/${id}`),
  getPostBySlug: (slug: string) => api.get(`/public/posts/slug/${slug}`),
  getPostTypes: () => api.get('/public/post-types'),
  getPage: (code: string) => api.get(`/public/pages/${code}`),
  getFaq: () => api.get('/public/faq'),
  getSettings: () => api.get('/public/settings'),
  getHomeBlocks: () => api.get('/public/home-blocks'),
};

export const petitionApi = {
  getCaptcha: () => api.get<{ token: string; image: string }>('/captcha'),
  submit: (data: Record<string, unknown>) => api.post('/petitions/public', data),
  query: (caseNumber: string, queryPassword: string, captchaToken: string, captchaAnswer: string) =>
    api.get('/petitions/public/query', { params: { caseNumber, queryPassword, captchaToken, captchaAnswer } }),
  getCategories: () => api.get('/petitions/categories'),
};

export default api;

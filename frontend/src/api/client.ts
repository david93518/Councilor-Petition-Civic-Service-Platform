import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  // FormData 必須讓瀏覽器自動設定 Content-Type（含 boundary），不可手動設定
  if (config.data instanceof FormData) {
    delete (config.headers as Record<string, unknown>)['Content-Type'];
  }
  return config;
});

/** 取得圖片完整 URL，支援相對路徑 */
export function getImageUrl(pathOrUrl: string | null | undefined): string {
  if (!pathOrUrl) return '';
  if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://')) return pathOrUrl;
  return pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl.replace(/^\/+/, '')}`;
}

/** 使用 fetch 上傳檔案（fetch 對 FormData 會自動設定正確 Content-Type + boundary，避免 axios multipart 問題） */
export async function uploadFile(file: File): Promise<{ id: number; path: string }> {
  const token = localStorage.getItem('token');
  if (!token) throw new Error('請先登入');
  const fd = new FormData();
  fd.append('file', file);
  try {
    const res = await fetch('/api/media/upload', {
      method: 'POST',
      credentials: 'include',
      headers: { Authorization: `Bearer ${token}` },
      body: fd,
      // 不設定 Content-Type，讓 fetch 自動加上 multipart/form-data; boundary=...
    });
    let data: { id?: number; path?: string; message?: string } = {};
    try {
      const text = await res.text();
      if (text) data = JSON.parse(text) as typeof data;
    } catch {
      // 伺服器回傳非 JSON（如 502 HTML）時略過
    }
    if (!res.ok) {
      if (res.status === 401) {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
      const msg = data.message || (res.status === 401 ? '請重新登入' : '上傳失敗');
      throw new Error(msg);
    }
    const path = (data.path || '').replace(/\\/g, '/');
    return { id: data.id!, path: path.startsWith('/') ? path : `/${path}` };
  } catch (err: unknown) {
    if (err instanceof Error) throw err;
    throw new Error('上傳失敗');
  }
}

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;

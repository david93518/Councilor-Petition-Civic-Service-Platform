/**
 * 圖片上傳專用 API（與 axios 分離，避免 multipart 干擾）
 * 使用 XMLHttpRequest 確保 FormData 正確傳送
 */

const MAX_SIZE = 10 * 1024 * 1024; // 10MB
const ACCEPT = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

export interface UploadResult {
  id: number;
  path: string;
}

export function validateImageFile(file: File): string | null {
  if (file.size > MAX_SIZE) return '檔案不得超過 10MB';
  if (!ACCEPT.includes(file.type)) return '僅支援 JPG、PNG、GIF、WebP 格式';
  return null;
}

export function uploadImage(file: File): Promise<UploadResult> {
  const err = validateImageFile(file);
  if (err) return Promise.reject(new Error(err));

  const token = localStorage.getItem('token');
  if (!token) return Promise.reject(new Error('請先登入'));

  const formData = new FormData();
  formData.append('file', file);

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const url = '/api/media/upload';

    xhr.open('POST', url);
    xhr.withCredentials = true;
    xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    // 不設定 Content-Type，讓瀏覽器自動加上 multipart/form-data; boundary=...

    xhr.onload = () => {
      // status 0 = 連線失敗（後端未啟動、CORS、網路問題）
      if (xhr.status === 0) {
        reject(new Error('無法連線到伺服器，請確認後端已啟動 (localhost:3000)'));
        return;
      }
      if (xhr.status === 401) {
        localStorage.removeItem('token');
        reject(new Error('登入已過期，請重新登入'));
        alert('登入已過期，請重新登入');
        window.location.href = '/login';
        return;
      }
      if (xhr.status === 404) {
        reject(new Error('上傳 API 找不到，請確認後端已啟動且 Vite 代理設定正確'));
        return;
      }
      let data: { id?: number; path?: string; message?: string };
      try {
        data = JSON.parse(xhr.responseText || '{}');
      } catch {
        reject(new Error(`伺服器回應格式錯誤 (status: ${xhr.status})`));
        return;
      }
      if (xhr.status >= 200 && xhr.status < 300) {
        const rawPath = data.path || '';
        const path = String(rawPath).replace(/\\/g, '/').trim();
        const id = data.id;
        if (!path) {
          reject(new Error('伺服器回傳的資料不完整'));
          return;
        }
        resolve({
          id: typeof id === 'number' ? id : 0,
          path: path.startsWith('/') ? path : `/${path}`,
        });
      } else {
        reject(new Error(data.message || `上傳失敗 (${xhr.status})`));
      }
    };

    xhr.onerror = () => reject(new Error('網路錯誤，請檢查：1) 後端是否已啟動 2) 是否在正確網址 (localhost:5173)'));
    xhr.ontimeout = () => reject(new Error('上傳逾時 (60秒)'));

    xhr.timeout = 60000; // 60 秒
    xhr.send(formData);
  });
}

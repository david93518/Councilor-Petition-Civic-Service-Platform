import { useState, useEffect } from 'react';
import api from '../../api/client';
import ImageUpload from '../../components/ImageUpload';

/** 確保 photoUrl 為可顯示的完整路徑 */
function toDisplayUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const s = String(url).trim();
  if (!s) return null;
  if (s.startsWith('http://') || s.startsWith('https://')) return s;
  return s.startsWith('/') ? s : `/${s}`;
}

export default function CouncilorEdit() {
  const [loading, setLoading] = useState(false);
  const [list, setList] = useState<Array<{ id: number; name: string; district?: string }>>([]);
  const [current, setCurrent] = useState<number | null>(null);
  const [form, setForm] = useState({
    name: '',
    district: '',
    party: '',
    tagline: '',
    photoUrl: '',
    aboutContent: '',
    serviceOfficeName: '',
    serviceAddress: '',
    servicePhone: '',
    serviceEmail: '',
    contactContent: '',
    isActive: true,
  });

  useEffect(() => {
    api.get('/councilor').then((res) => {
      const arr = res.data || [];
      setList(arr);
      if (arr.length > 0 && !current) setCurrent(arr[0].id);
    }).catch(() => setList([]));
  }, []);

  useEffect(() => {
    if (!current) return;
    api.get(`/councilor/${current}`).then((res) => {
      const d = res.data;
      setForm({
        name: d.name || '',
        district: d.district || '',
        party: d.party || '',
        tagline: d.tagline || '',
        photoUrl: d.photoUrl || '',
        aboutContent: d.aboutContent || '',
        serviceOfficeName: d.serviceOfficeName || '',
        serviceAddress: d.serviceAddress || '',
        servicePhone: d.servicePhone || '',
        serviceEmail: d.serviceEmail || '',
        contactContent: d.contactContent || '',
        isActive: d.isActive !== false,
      });
    }).catch(() => {});
  }, [current]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!current) return;
    setLoading(true);
    try {
      await api.put(`/councilor/${current}`, form);
      alert('已儲存');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 style={{ fontSize: 24, marginBottom: 24 }}>議員主資料</h1>
      <p style={{ color: '#64748b', marginBottom: 24 }}>
        編輯此筆主資料後，前端「關於我們」、「聯絡我們」等頁面會自動顯示。一筆主資料對應全站內容。
      </p>

      {list.length > 0 && (
        <form onSubmit={handleSubmit} style={{ maxWidth: 700 }}>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 6 }}>議員姓名 *</label>
            <input
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              required
              style={{ width: '100%', padding: '10px 12px', border: '1px solid #e2e8f0', borderRadius: 6 }}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
            <div>
              <label style={{ display: 'block', marginBottom: 6 }}>選區</label>
              <input
                value={form.district}
                onChange={(e) => setForm((f) => ({ ...f, district: e.target.value }))}
                placeholder="例：範例選區"
                style={{ width: '100%', padding: '10px 12px', border: '1px solid #e2e8f0', borderRadius: 6 }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 6 }}>政黨</label>
              <input
                value={form.party}
                onChange={(e) => setForm((f) => ({ ...f, party: e.target.value }))}
                placeholder="例：無黨籍"
                style={{ width: '100%', padding: '10px 12px', border: '1px solid #e2e8f0', borderRadius: 6 }}
              />
            </div>
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 6 }}>標語</label>
            <input
              value={form.tagline}
              onChange={(e) => setForm((f) => ({ ...f, tagline: e.target.value }))}
              placeholder="例：科技議員"
              style={{ width: '100%', padding: '10px 12px', border: '1px solid #e2e8f0', borderRadius: 6 }}
            />
          </div>

          <ImageUpload
            label="議員照片"
            previewUrl={toDisplayUrl(form.photoUrl)}
            onSuccess={(res) => {
              const url = res.path.startsWith('/') ? res.path : `/${res.path}`;
              setForm((prev) => ({ ...prev, photoUrl: url }));
            }}
            onClear={() => setForm((prev) => ({ ...prev, photoUrl: '' }))}
            maxWidth={200}
            maxHeight={200}
          />

          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 6 }}>或輸入圖片網址</label>
            <input
              value={form.photoUrl}
              onChange={(e) => setForm((f) => ({ ...f, photoUrl: e.target.value }))}
              placeholder="例：/uploads/media/xxx.jpg 或 https://..."
              style={{ width: '100%', padding: '10px 12px', border: '1px solid #e2e8f0', borderRadius: 6 }}
            />
          </div>

          <h3 style={{ marginTop: 24, marginBottom: 12 }}>關於我們 - 詳細介紹</h3>
          <div style={{ marginBottom: 16 }}>
            <textarea
              value={form.aboutContent}
              onChange={(e) => setForm((f) => ({ ...f, aboutContent: e.target.value }))}
              rows={8}
              placeholder="可填 HTML，或純文字。前端「關於我們」頁會顯示此內容。"
              style={{ width: '100%', padding: '10px 12px', border: '1px solid #e2e8f0', borderRadius: 6 }}
            />
          </div>

          <h3 style={{ marginTop: 24, marginBottom: 12 }}>聯絡我們</h3>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 6 }}>服務處名稱</label>
            <input
              value={form.serviceOfficeName}
              onChange={(e) => setForm((f) => ({ ...f, serviceOfficeName: e.target.value }))}
              placeholder="例：XXX 議員服務處"
              style={{ width: '100%', padding: '10px 12px', border: '1px solid #e2e8f0', borderRadius: 6 }}
            />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 6 }}>服務處地址</label>
            <input
              value={form.serviceAddress}
              onChange={(e) => setForm((f) => ({ ...f, serviceAddress: e.target.value }))}
              style={{ width: '100%', padding: '10px 12px', border: '1px solid #e2e8f0', borderRadius: 6 }}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
            <div>
              <label style={{ display: 'block', marginBottom: 6 }}>聯絡電話</label>
              <input
                value={form.servicePhone}
                onChange={(e) => setForm((f) => ({ ...f, servicePhone: e.target.value }))}
                style={{ width: '100%', padding: '10px 12px', border: '1px solid #e2e8f0', borderRadius: 6 }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 6 }}>Email</label>
              <input
                type="email"
                value={form.serviceEmail}
                onChange={(e) => setForm((f) => ({ ...f, serviceEmail: e.target.value }))}
                style={{ width: '100%', padding: '10px 12px', border: '1px solid #e2e8f0', borderRadius: 6 }}
              />
            </div>
          </div>
          <div style={{ marginBottom: 24 }}>
            <label style={{ display: 'block', marginBottom: 6 }}>聯絡說明（補充文字）</label>
            <textarea
              value={form.contactContent}
              onChange={(e) => setForm((f) => ({ ...f, contactContent: e.target.value }))}
              rows={3}
              placeholder="可填補充說明"
              style={{ width: '100%', padding: '10px 12px', border: '1px solid #e2e8f0', borderRadius: 6 }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{ padding: '10px 24px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 6 }}
          >
            {loading ? '儲存中...' : '儲存'}
          </button>
        </form>
      )}

      {list.length === 0 && (
        <p style={{ color: '#64748b' }}>尚無議員主資料，請先執行 seed 或由管理員建立。</p>
      )}
    </div>
  );
}

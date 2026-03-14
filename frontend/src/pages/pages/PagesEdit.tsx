import { useState, useEffect } from 'react';
import api from '../../api/client';

const PAGES = [
  { code: 'about', name: '關於我們' },
  { code: 'contact', name: '聯絡我們' },
];

export default function PagesEdit() {
  const [tab, setTab] = useState('about');
  const [form, setForm] = useState({ name: '', content: '', isPublished: true });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get(`/pages/${tab}`).then((res) => {
      const p = res.data;
      setForm({
        name: p.name || '',
        content: p.content || '',
        isPublished: p.isPublished !== false,
      });
    }).catch(() => setForm({ name: '', content: '', isPublished: true }));
  }, [tab]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.put(`/pages/${tab}`, form);
      alert('已儲存');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 style={{ fontSize: 24, marginBottom: 24 }}>頁面內容</h1>
      <p style={{ color: '#64748b', marginBottom: 24 }}>
        編輯「關於我們」、「聯絡我們」的內文。議員主資料（姓名、聯絡資訊）請至「議員主資料」編輯。
      </p>

      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        {PAGES.map((p) => (
          <button
            key={p.code}
            type="button"
            onClick={() => setTab(p.code)}
            style={{
              padding: '8px 16px',
              background: tab === p.code ? '#2563eb' : '#f1f5f9',
              color: tab === p.code ? '#fff' : '#334155',
              border: 'none',
              borderRadius: 6,
              cursor: 'pointer',
            }}
          >
            {p.name}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} style={{ maxWidth: 800 }}>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', marginBottom: 6 }}>頁面標題</label>
          <input
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            style={{ width: '100%', padding: '10px 12px', border: '1px solid #e2e8f0', borderRadius: 6 }}
          />
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', marginBottom: 6 }}>內文（支援 HTML）</label>
          <textarea
            value={form.content}
            onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
            rows={12}
            style={{ width: '100%', padding: '10px 12px', border: '1px solid #e2e8f0', borderRadius: 6, fontFamily: 'monospace' }}
          />
        </div>
        <div style={{ marginBottom: 24 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) => setForm((f) => ({ ...f, isPublished: e.target.checked }))}
            />
            發布
          </label>
        </div>
        <button
          type="submit"
          disabled={loading}
          style={{ padding: '10px 24px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 6 }}
        >
          {loading ? '儲存中...' : '儲存'}
        </button>
      </form>
    </div>
  );
}

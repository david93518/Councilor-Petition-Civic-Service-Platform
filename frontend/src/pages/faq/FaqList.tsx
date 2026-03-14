import { useState, useEffect } from 'react';
import api from '../../api/client';

export default function FaqList() {
  const [items, setItems] = useState<Array<{ id: number; question: string; answer: string; sortOrder: number; isPublished: boolean }>>([]);
  const [editing, setEditing] = useState<number | 'new' | null>(null);
  const [form, setForm] = useState({ question: '', answer: '', sortOrder: 0, isPublished: true });
  const [loading, setLoading] = useState(false);

  const load = () => {
    api.get('/faq').then((res) => setItems(res.data || [])).catch(() => []);
  };

  useEffect(() => load(), []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editing === 'new') {
        await api.post('/faq', form);
      } else if (editing) {
        await api.put(`/faq/${editing}`, form);
      }
      setEditing(null);
      setForm({ question: '', answer: '', sortOrder: 0, isPublished: true });
      load();
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('確定刪除此筆 FAQ？')) return;
    await api.delete(`/faq/${id}`);
    load();
    if (editing === id) setEditing(null);
  };

  return (
    <div>
      <h1 style={{ fontSize: 24, marginBottom: 24 }}>常見問題（FAQ）</h1>
      <p style={{ color: '#64748b', marginBottom: 24 }}>
        新增、修改或刪除常見問題，前端「常見問題」頁會自動顯示。
      </p>

      <button
        type="button"
        onClick={() => { setEditing('new'); setForm({ question: '', answer: '', sortOrder: items.length, isPublished: true }); }}
        style={{ marginBottom: 24, padding: '8px 16px', background: '#22c55e', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' }}
      >
        + 新增 FAQ
      </button>

      {editing && (
        <form onSubmit={handleSave} style={{ marginBottom: 24, padding: 16, background: '#f8fafc', borderRadius: 8 }}>
          <h3>{editing === 'new' ? '新增' : '編輯'}</h3>
          <div style={{ marginBottom: 12 }}>
            <label style={{ display: 'block', marginBottom: 4 }}>問題</label>
            <input
              value={form.question}
              onChange={(e) => setForm((f) => ({ ...f, question: e.target.value }))}
              required
              style={{ width: '100%', padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 6 }}
            />
          </div>
          <div style={{ marginBottom: 12 }}>
            <label style={{ display: 'block', marginBottom: 4 }}>回答</label>
            <textarea
              value={form.answer}
              onChange={(e) => setForm((f) => ({ ...f, answer: e.target.value }))}
              required
              rows={4}
              style={{ width: '100%', padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 6 }}
            />
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) => setForm((f) => ({ ...f, isPublished: e.target.checked }))}
              />
              發布
            </label>
            <button type="submit" disabled={loading} style={{ padding: '6px 16px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 6 }}>
              {loading ? '儲存中...' : '儲存'}
            </button>
            <button type="button" onClick={() => setEditing(null)} style={{ padding: '6px 16px', background: '#94a3b8', color: '#fff', border: 'none', borderRadius: 6 }}>
              取消
            </button>
          </div>
        </form>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {items.map((item) => (
          <div
            key={item.id}
            style={{
              padding: 16,
              background: 'white',
              border: '1px solid #e2e8f0',
              borderRadius: 8,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
            }}
          >
            <div>
              <strong>{item.question}</strong>
              <p style={{ margin: '8px 0 0', color: '#64748b', fontSize: 14 }}>{item.answer.slice(0, 80)}...</p>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                onClick={() => { setEditing(item.id); setForm({ question: item.question, answer: item.answer, sortOrder: item.sortOrder, isPublished: item.isPublished }); }}
                style={{ padding: '6px 12px', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' }}
              >
                編輯
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item.id)}
                style={{ padding: '6px 12px', background: '#ef4444', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' }}
              >
                刪除
              </button>
            </div>
          </div>
        ))}
      </div>

      {items.length === 0 && !editing && (
        <p style={{ color: '#64748b' }}>尚無常見問題</p>
      )}
    </div>
  );
}

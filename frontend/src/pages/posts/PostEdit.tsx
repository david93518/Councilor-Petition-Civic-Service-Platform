import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/client';
import ImageUpload from '../../components/ImageUpload';

/** 將 coverMedia.filePath（如 media/xxx.jpg）轉成 /uploads/media/xxx.jpg */
function toUploadsUrl(filePath: string | null | undefined): string | null {
  if (!filePath) return null;
  const p = String(filePath).replace(/\\/g, '/').replace(/^\/+/, '');
  return `/uploads/${p}`;
}

export default function PostEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = !id;
  const [types, setTypes] = useState<Array<{ id: number; name: string }>>([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '',
    postTypeId: 0,
    content: '',
    excerpt: '',
    status: 'draft',
    coverMediaId: undefined as number | undefined,
  });
  const [coverPreviewUrl, setCoverPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    api.get('/posts/types').then((res) => setTypes(res.data));
    if (!isNew && id) {
      api.get(`/posts/${id}`).then((res) => {
        const p = res.data;
        setForm({
          title: p.title,
          postTypeId: p.postTypeId,
          content: p.content || '',
          excerpt: p.excerpt || '',
          status: p.status,
          coverMediaId: p.coverMediaId ?? undefined,
        });
        const path = (p.coverMedia as { filePath?: string } | null)?.filePath;
        setCoverPreviewUrl(toUploadsUrl(path));
      });
    }
  }, [id, isNew]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { ...form };
      if (!payload.coverMediaId) delete (payload as Record<string, unknown>).coverMediaId;
      if (isNew) {
        await api.post('/posts', payload);
      } else {
        await api.put(`/posts/${id}`, payload);
      }
      navigate('/posts');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 style={{ fontSize: 24, marginBottom: 24 }}>{isNew ? '新增文章' : '編輯文章'}</h1>
      <form onSubmit={handleSubmit} style={{ maxWidth: 600 }}>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', marginBottom: 6 }}>標題</label>
          <input
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            required
            style={{ width: '100%', padding: '10px 12px', border: '1px solid #e2e8f0', borderRadius: 6 }}
          />
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', marginBottom: 6 }}>類型</label>
          <select
            value={form.postTypeId}
            onChange={(e) => setForm((f) => ({ ...f, postTypeId: parseInt(e.target.value, 10) }))}
            style={{ width: '100%', padding: '10px 12px', border: '1px solid #e2e8f0', borderRadius: 6 }}
          >
            <option value={0}>請選擇</option>
            {types.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </div>

        <ImageUpload
          label="封面圖片"
          previewUrl={coverPreviewUrl}
          onSuccess={(res) => {
            setForm((prev) => ({ ...prev, coverMediaId: res.id }));
            const url = res.path.startsWith('/') ? res.path : `/${res.path}`;
            setCoverPreviewUrl(url);
          }}
          onClear={() => {
            setForm((prev) => ({ ...prev, coverMediaId: undefined }));
            setCoverPreviewUrl(null);
          }}
          maxWidth={300}
          maxHeight={200}
        />

        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', marginBottom: 6 }}>內文</label>
          <textarea
            value={form.content}
            onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
            rows={8}
            style={{ width: '100%', padding: '10px 12px', border: '1px solid #e2e8f0', borderRadius: 6 }}
          />
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', marginBottom: 6 }}>摘要 / SEO 描述</label>
          <textarea
            value={form.excerpt}
            onChange={(e) => setForm((f) => ({ ...f, excerpt: e.target.value }))}
            rows={2}
            style={{ width: '100%', padding: '10px 12px', border: '1px solid #e2e8f0', borderRadius: 6 }}
          />
        </div>
        <div style={{ marginBottom: 24 }}>
          <label style={{ display: 'block', marginBottom: 6 }}>狀態</label>
          <select
            value={form.status}
            onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
            style={{ padding: '10px 12px', border: '1px solid #e2e8f0', borderRadius: 6 }}
          >
            <option value="draft">草稿</option>
            <option value="pending">待審核</option>
            <option value="published">已發布</option>
            <option value="archived">已封存</option>
          </select>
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

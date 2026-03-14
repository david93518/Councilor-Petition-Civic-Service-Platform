import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';

const statusMap: Record<string, string> = {
  draft: '草稿',
  pending: '待審核',
  published: '已發布',
  archived: '已封存',
};

export default function PostsList() {
  const [data, setData] = useState<{ items: Array<Record<string, unknown>> } | null>(null);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState<number | null>(null);

  const handleDelete = async (id: number) => {
    if (!confirm('確定要刪除此文章？刪除後將無法復原。')) return;
    setDeleting(id);
    try {
      await api.delete(`/posts/${id}`);
      setData((prev) => prev ? { ...prev, items: prev.items.filter((p) => p.id !== id) } : prev);
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      alert(e.response?.data?.message || '刪除失敗');
    } finally {
      setDeleting(null);
    }
  };

  useEffect(() => {
    setLoading(true);
    setError('');
    const params = status ? { status } : {};
    api
      .get('/posts', { params })
      .then((res) => setData(res.data))
      .catch((err) => {
        setData({ items: [] });
        setError(err.response?.data?.message || '載入失敗，請檢查網路或重新登入');
      })
      .finally(() => setLoading(false));
  }, [status]);

  if (loading && !data) return <div>載入中...</div>;
  if (error && (!data || data.items.length === 0)) {
    return <div style={{ color: '#dc2626', padding: 24 }}>{error}</div>;
  }
  if (!data) return null;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ fontSize: 24 }}>文章管理</h1>
        <Link to="/posts/new" style={{ padding: '8px 16px', background: '#2563eb', color: '#fff', borderRadius: 6 }}>
          新增文章
        </Link>
      </div>

      <div style={{ marginBottom: 16 }}>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          style={{ padding: '8px 12px', borderRadius: 6, border: '1px solid #e2e8f0' }}
        >
          <option value="">全部狀態</option>
          {Object.entries(statusMap).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
      </div>

      <div style={{ background: '#fff', borderRadius: 8, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f8fafc' }}>
              <th style={{ padding: 12, textAlign: 'left' }}>標題</th>
              <th style={{ padding: 12, textAlign: 'left' }}>類型</th>
              <th style={{ padding: 12, textAlign: 'left' }}>狀態</th>
              <th style={{ padding: 12, textAlign: 'left' }}>作者</th>
              <th style={{ padding: 12, textAlign: 'left' }}>建立時間</th>
              <th style={{ padding: 12 }}></th>
            </tr>
          </thead>
          <tbody>
            {data.items.map((post: Record<string, unknown>) => (
              <tr key={post.id as number} style={{ borderTop: '1px solid #e2e8f0' }}>
                <td style={{ padding: 12 }}>{post.title as string}</td>
                <td style={{ padding: 12 }}>
                  {(post.postType as { name?: string })?.name ?? '-'}
                </td>
                <td style={{ padding: 12 }}>{statusMap[post.status as string] ?? post.status}</td>
                <td style={{ padding: 12 }}>
                  {(post.author as { name?: string })?.name ?? '-'}
                </td>
                <td style={{ padding: 12 }}>
                  {new Date(post.createdAt as string).toLocaleDateString('zh-TW')}
                </td>
                <td style={{ padding: 12, display: 'flex', gap: 12, alignItems: 'center' }}>
                  <Link to={`/posts/${post.id}`} style={{ color: '#2563eb' }}>編輯</Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(post.id as number)}
                    disabled={deleting === (post.id as number)}
                    style={{ color: '#dc2626', background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontSize: 14 }}
                  >
                    {deleting === (post.id as number) ? '刪除中...' : '刪除'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

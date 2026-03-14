import { useState, useEffect } from 'react';
import api from '../api/client';

export default function LoginLogs() {
  const [data, setData] = useState<{ items: Array<Record<string, unknown>>; total: number; page: number } | null>(null);
  const [email, setEmail] = useState('');
  const [page, setPage] = useState(1);

  const load = () => {
    api
      .get('/auth/login-logs', { params: { page, limit: 30, email: email || undefined } })
      .then((r) => setData(r.data))
      .catch(() => setData(null));
  };

  useEffect(() => load(), [page]);
  useEffect(() => {
    const t = setTimeout(() => load(), 300);
    return () => clearTimeout(t);
  }, [email]);

  const items = data?.items ?? [];

  return (
    <div>
      <h1 style={{ fontSize: 24, marginBottom: 24 }}>登入紀錄</h1>
      <div style={{ marginBottom: 16 }}>
        <input
          placeholder="依 Email 搜尋"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{ padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 6, width: 200 }}
        />
      </div>
      <div style={{ background: '#fff', borderRadius: 8, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f8fafc' }}>
              <th style={{ padding: 12, textAlign: 'left' }}>Email</th>
              <th style={{ padding: 12, textAlign: 'left' }}>結果</th>
              <th style={{ padding: 12, textAlign: 'left' }}>IP</th>
              <th style={{ padding: 12, textAlign: 'left' }}>時間</th>
            </tr>
          </thead>
          <tbody>
            {items.map((row: Record<string, unknown>, i: number) => (
              <tr key={i} style={{ borderTop: '1px solid #e2e8f0' }}>
                <td style={{ padding: 12 }}>{row.email as string}</td>
                <td style={{ padding: 12 }}>
                  <span style={{ color: row.success ? '#22c55e' : '#dc2626' }}>
                    {(row.success as boolean) ? '成功' : '失敗'}
                  </span>
                </td>
                <td style={{ padding: 12 }}>{(row.ipAddress as string) || '-'}</td>
                <td style={{ padding: 12 }}>
                  {row.createdAt ? new Date(row.createdAt as string).toLocaleString('zh-TW') : '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data && data.total > 30 && (
        <div style={{ marginTop: 16, display: 'flex', gap: 8 }}>
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            style={{ padding: '6px 12px', border: '1px solid #e2e8f0', borderRadius: 6 }}
          >
            上一頁
          </button>
          <span style={{ lineHeight: '32px' }}>
            第 {page} 頁，共 {Math.ceil(data.total / 30)} 頁
          </span>
          <button
            disabled={page >= Math.ceil(data.total / 30)}
            onClick={() => setPage((p) => p + 1)}
            style={{ padding: '6px 12px', border: '1px solid #e2e8f0', borderRadius: 6 }}
          >
            下一頁
          </button>
        </div>
      )}
    </div>
  );
}

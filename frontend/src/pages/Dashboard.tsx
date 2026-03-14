import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';

export default function Dashboard() {
  const [stats, setStats] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    api.get('/dashboard/stats').then((res) => setStats(res.data));
  }, []);

  if (!stats) return <div>載入中...</div>;

  const today = stats.today as { newPetitions?: number; closedPetitions?: number };
  const overdue = stats.overdue as Array<{ id: number; caseNumber: string; category?: { name: string } }>;
  const pendingPosts = stats.pendingPosts as number;

  return (
    <div>
      <h1 style={{ fontSize: 24, marginBottom: 24 }}>工作台</h1>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 32 }}>
        <Card title="今日新案件" value={today?.newPetitions ?? 0} />
        <Card title="待回覆案件" value={stats.pendingReply as number} />
        <Card title="處理中" value={stats.inProgress as number} />
        <Card title="今日已結案" value={today?.closedPetitions ?? 0} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        <div style={{ background: '#fff', borderRadius: 8, padding: 20, border: '1px solid #e2e8f0' }}>
          <h3 style={{ marginBottom: 16 }}>超過 3 天未處理案件</h3>
          {overdue?.length ? (
            <ul style={{ listStyle: 'none' }}>
              {overdue.map((p) => (
                <li key={p.id} style={{ padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
                  <Link to={`/petitions/${p.id}`} style={{ color: '#2563eb' }}>
                    {p.caseNumber} - {p.category?.name}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p style={{ color: '#64748b' }}>無</p>
          )}
        </div>
        <div style={{ background: '#fff', borderRadius: 8, padding: 20, border: '1px solid #e2e8f0' }}>
          <h3 style={{ marginBottom: 16 }}>待審核文章</h3>
          <p style={{ fontSize: 18 }}>{pendingPosts}</p>
          {pendingPosts > 0 && (
            <Link to="/posts?status=pending" style={{ color: '#2563eb' }}>前往審核 →</Link>
          )}
        </div>
      </div>

      <div style={{ marginTop: 24, display: 'flex', gap: 12 }}>
        <Link
          to="/posts/new"
          style={{
            padding: '10px 20px',
            background: '#2563eb',
            color: '#fff',
            borderRadius: 6,
          }}
        >
          新增文章
        </Link>
        <Link
          to="/petitions"
          style={{
            padding: '10px 20px',
            background: '#0f172a',
            color: '#fff',
            borderRadius: 6,
          }}
        >
          查看案件
        </Link>
      </div>
    </div>
  );
}

function Card({ title, value }: { title: string; value: number }) {
  return (
    <div style={{ background: '#fff', borderRadius: 8, padding: 20, border: '1px solid #e2e8f0' }}>
      <div style={{ fontSize: 14, color: '#64748b' }}>{title}</div>
      <div style={{ fontSize: 28, fontWeight: 700, marginTop: 8 }}>{value}</div>
    </div>
  );
}

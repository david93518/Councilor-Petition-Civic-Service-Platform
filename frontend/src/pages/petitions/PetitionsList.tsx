import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../api/client';

const statusMap: Record<string, string> = {
  received: '已收件',
  pending_contact: '待聯絡',
  in_progress: '處理中',
  pending_supplement: '待補件',
  forwarded: '已轉單位',
  closed: '已結案',
  rejected: '不受理',
};

export default function PetitionsList() {
  const navigate = useNavigate();
  const [data, setData] = useState<{ items: Array<Record<string, unknown>> } | null>(null);
  const [status, setStatus] = useState('');
  const [caseSearch, setCaseSearch] = useState('');
  const [caseSearching, setCaseSearching] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    const params = status ? { status } : {};
    api
      .get('/petitions', { params })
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

  const handleCaseSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!caseSearch.trim()) return;
    setCaseSearching(true);
    setError('');
    try {
      const res = await api.get(`/petitions/by-case/${encodeURIComponent(caseSearch.trim())}`);
      navigate(`/petitions/${res.data.id}`);
    } catch {
      setError('查無此案件');
    } finally {
      setCaseSearching(false);
    }
  };

  return (
    <div>
      <h1 style={{ fontSize: 24, marginBottom: 24 }}>陳情案件</h1>

      <form onSubmit={handleCaseSearch} style={{ marginBottom: 16, display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <input
          value={caseSearch}
          onChange={(e) => setCaseSearch(e.target.value)}
          placeholder="輸入案件編號查詢"
          style={{ padding: '8px 12px', borderRadius: 6, border: '1px solid #e2e8f0', width: 200 }}
        />
        <button type="submit" disabled={caseSearching} style={{ padding: '8px 16px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 6 }}>
          {caseSearching ? '查詢中...' : '查詢'}
        </button>
      </form>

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
              <th style={{ padding: 12, textAlign: 'left' }}>案件編號</th>
              <th style={{ padding: 12, textAlign: 'left' }}>分類</th>
              <th style={{ padding: 12, textAlign: 'left' }}>陳情人</th>
              <th style={{ padding: 12, textAlign: 'left' }}>狀態</th>
              <th style={{ padding: 12, textAlign: 'left' }}>指派人</th>
              <th style={{ padding: 12, textAlign: 'left' }}>建立時間</th>
              <th style={{ padding: 12 }}></th>
            </tr>
          </thead>
          <tbody>
            {data.items.map((p: Record<string, unknown>) => (
              <tr key={p.id as number} style={{ borderTop: '1px solid #e2e8f0' }}>
                <td style={{ padding: 12 }}>{p.caseNumber as string}</td>
                <td style={{ padding: 12 }}>{(p.category as { name?: string })?.name ?? '-'}</td>
                <td style={{ padding: 12 }}>{p.petitionerName as string}</td>
                <td style={{ padding: 12 }}>{statusMap[p.status as string] ?? p.status}</td>
                <td style={{ padding: 12 }}>{(p.assignee as { name?: string })?.name ?? '-'}</td>
                <td style={{ padding: 12 }}>
                  {new Date(p.createdAt as string).toLocaleDateString('zh-TW')}
                </td>
                <td style={{ padding: 12 }}>
                  <Link to={`/petitions/${p.id}`} style={{ color: '#2563eb' }}>詳情</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

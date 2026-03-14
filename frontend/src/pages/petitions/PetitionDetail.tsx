import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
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

export default function PetitionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [petition, setPetition] = useState<Record<string, unknown> | null>(null);
  const [users, setUsers] = useState<Array<{ id: string; name: string }>>([]);
  const [commentType, setCommentType] = useState<'internal' | 'reply'>('internal');
  const [commentContent, setCommentContent] = useState('');
  const [loading, setLoading] = useState(false);

  const load = () => {
    if (!id) return;
    api.get(`/petitions/${id}`).then((res) => setPetition(res.data));
  };

  useEffect(() => {
    load();
    api.get('/users').then((res) => setUsers(res.data));
  }, [id]);

  const handleAssign = async (assigneeId: string) => {
    await api.put(`/petitions/${id}/assign`, { assigneeId: assigneeId || null });
    load();
  };

  const handleStatusChange = async (status: string) => {
    await api.put(`/petitions/${id}/status`, { status });
    load();
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentContent.trim()) return;
    setLoading(true);
    try {
      await api.post(`/petitions/${id}/comments`, { type: commentType, content: commentContent });
      setCommentContent('');
      load();
    } finally {
      setLoading(false);
    }
  };

  if (!petition) return <div>載入中...</div>;

  const comments = petition.comments as Array<{ type: string; content: string; author?: { name: string }; createdAt: string }>;
  const status = petition.status as string;
  const isTerminal = status === 'closed' || status === 'rejected';

  return (
    <div>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ fontSize: 24 }}>案件 {petition.caseNumber as string}</h1>
        <button onClick={() => navigate('/petitions')} style={{ padding: '8px 16px', border: '1px solid #e2e8f0', borderRadius: 6, background: '#fff' }}>
          返回列表
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        <div style={{ background: '#fff', borderRadius: 8, padding: 20, border: '1px solid #e2e8f0' }}>
          <h3 style={{ marginBottom: 16 }}>案件資訊</h3>
          <p><strong>分類：</strong>{(petition.category as { name?: string })?.name}</p>
          <p><strong>狀態：</strong>{statusMap[status]}</p>
          <p><strong>陳情人：</strong>{petition.petitionerName as string}</p>
          <p><strong>電話：</strong>{petition.petitionerPhone as string}</p>
          <p><strong>Email：</strong>{petition.petitionerEmail as string}</p>
          <p><strong>地址：</strong>{petition.petitionerAddress as string || '-'}</p>
          <p><strong>描述：</strong>{petition.description as string}</p>

          {!isTerminal && (
            <>
              <hr style={{ margin: '16px 0', border: 'none', borderTop: '1px solid #e2e8f0' }} />
              <div style={{ marginBottom: 12 }}>
                <label>指派助理：</label>
                <select
                  value={petition.assigneeId as string || ''}
                  onChange={(e) => handleAssign(e.target.value)}
                  style={{ marginLeft: 8, padding: '6px 10px' }}
                >
                  <option value="">未指派</option>
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>{u.name}</option>
                  ))}
                </select>
              </div>
              <div style={{ marginBottom: 12 }}>
                <label>變更狀態：</label>
                <select
                  value={status}
                  onChange={(e) => handleStatusChange(e.target.value)}
                  style={{ marginLeft: 8, padding: '6px 10px' }}
                >
                  {Object.entries(statusMap).filter(([k]) => k !== status).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </div>
            </>
          )}
        </div>

        <div style={{ background: '#fff', borderRadius: 8, padding: 20, border: '1px solid #e2e8f0' }}>
          <h3 style={{ marginBottom: 16 }}>回覆 / 備註</h3>
          {comments?.map((c, i) => (
            <div key={i} style={{ padding: '12px 0', borderBottom: '1px solid #f1f5f9' }}>
              <span style={{ fontSize: 12, color: '#64748b' }}>
                {c.author?.name} · {c.type === 'reply' ? '對外回覆' : '內部備註'} · {new Date(c.createdAt).toLocaleString('zh-TW')}
              </span>
              <p style={{ marginTop: 4 }}>{c.content}</p>
            </div>
          ))}

          {!isTerminal && (
            <form onSubmit={handleAddComment} style={{ marginTop: 16 }}>
              <select
                value={commentType}
                onChange={(e) => setCommentType(e.target.value as 'internal' | 'reply')}
                style={{ marginBottom: 8, padding: '6px 10px' }}
              >
                <option value="internal">內部備註</option>
                <option value="reply">對外回覆</option>
              </select>
              <textarea
                value={commentContent}
                onChange={(e) => setCommentContent(e.target.value)}
                placeholder="輸入回覆或備註..."
                rows={3}
                style={{ width: '100%', padding: '10px 12px', border: '1px solid #e2e8f0', borderRadius: 6, marginBottom: 8 }}
              />
              <button type="submit" disabled={loading} style={{ padding: '8px 16px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 6 }}>
                送出
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

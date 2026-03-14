import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { petitionApi } from '../api/client';

const statusMap: Record<string, string> = {
  received: '已收件',
  pending_contact: '待聯絡',
  in_progress: '處理中',
  pending_supplement: '待補件',
  forwarded: '已轉單位',
  closed: '已結案',
  rejected: '不受理',
};

export default function PetitionQuery() {
  const [caseNumber, setCaseNumber] = useState('');
  const [queryPassword, setQueryPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState('');
  const [captcha, setCaptcha] = useState<{ token: string; image: string } | null>(null);
  const [captchaAnswer, setCaptchaAnswer] = useState('');

  useEffect(() => {
    petitionApi.getCaptcha().then((r) => setCaptcha(r.data)).catch(() => setCaptcha(null));
  }, []);

  const refreshCaptcha = () => {
    petitionApi.getCaptcha().then((r) => {
      setCaptcha(r.data);
      setCaptchaAnswer('');
    }).catch(() => setCaptcha(null));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResult(null);
    if (!captcha || !captchaAnswer.trim()) {
      setError('請輸入驗證碼');
      return;
    }
    setLoading(true);
    try {
      const res = await petitionApi.query(caseNumber, queryPassword, captcha.token, captchaAnswer.trim());
      if (res.data) setResult(res.data);
      else setError('查無此案件，請確認案件編號與查詢密碼是否正確');
    } catch (err: unknown) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message || '查詢失敗，請稍後再試');
      refreshCaptcha();
    } finally {
      setLoading(false);
    }
  };

  const comments = result?.comments as Array<{ content: string; createdAt: string }> | undefined;

  return (
    <div style={{ maxWidth: 600, margin: '0 auto', padding: '3rem 2rem' }}>
      <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.75rem', marginBottom: '0.5rem' }}>案件查詢</h1>
      <p style={{ color: 'var(--color-text-muted)', marginBottom: '2rem' }}>
        請輸入案件編號及查詢密碼（送出陳情時系統會顯示）
      </p>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>案件編號</label>
          <input
            required
            value={caseNumber}
            onChange={(e) => setCaseNumber(e.target.value)}
            placeholder="例：C202503130001"
            style={{ width: '100%', padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: 8 }}
          />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>查詢密碼</label>
          <input
            required
            value={queryPassword}
            onChange={(e) => setQueryPassword(e.target.value)}
            placeholder="送出陳情時顯示的 6 碼密碼"
            style={{ width: '100%', padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: 8 }}
          />
        </div>
        {captcha && (
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>驗證碼 *</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <img src={captcha.image} alt="驗證碼" style={{ height: 40, borderRadius: 4, border: '1px solid #e2e8f0' }} />
              <button type="button" onClick={refreshCaptcha} style={{ fontSize: 12, color: 'var(--color-mid)' }}>換一張</button>
              <input
                required
                value={captchaAnswer}
                onChange={(e) => setCaptchaAnswer(e.target.value)}
                placeholder="請輸入圖中文字"
                autoComplete="off"
                style={{ width: 120, padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: 8 }}
              />
            </div>
          </div>
        )}
        {error && <p style={{ color: '#dc2626', fontSize: '0.9rem' }}>{error}</p>}
        <button
          type="submit"
          disabled={loading}
          style={{
            padding: '0.875rem',
            background: 'var(--color-deep)',
            color: 'white',
            border: 'none',
            borderRadius: 8,
            fontWeight: 600,
          }}
        >
          {loading ? '查詢中...' : '查詢'}
        </button>
      </form>

      {result && (
        <div style={{ background: 'var(--color-light)', padding: '1.5rem', borderRadius: 12 }}>
          <h3 style={{ marginBottom: '1rem' }}>案件 {String(result.caseNumber)}</h3>
          <p><strong>狀態：</strong>{statusMap[result.status as string] ?? ''}</p>
          <p><strong>分類：</strong>{String((result.category as { name?: string })?.name ?? '')}</p>
          <p><strong>描述：</strong>{String(result.description ?? '')}</p>
          {comments?.length ? (
            <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #e2e8f0' }}>
              <strong>回覆：</strong>
              {comments.map((c, i) => (
                <div key={i} style={{ marginTop: '0.5rem', padding: '0.75rem', background: 'white', borderRadius: 8 }}>
                  <p>{c.content}</p>
                  <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                    {new Date(c.createdAt).toLocaleString('zh-TW')}
                  </span>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      )}

      <p style={{ marginTop: '2rem' }}>
        <Link to="/petition" style={{ color: 'var(--color-mid)' }}>← 返回陳情表單</Link>
      </p>
    </div>
  );
}

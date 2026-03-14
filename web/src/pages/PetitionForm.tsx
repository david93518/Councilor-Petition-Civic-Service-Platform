import { useState, useEffect } from 'react';
import { petitionApi } from '../api/client';

export default function PetitionForm() {
  const [categories, setCategories] = useState<Array<{ id: number; name: string }>>([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<{ caseNumber: string; queryPassword: string } | null>(null);
  const [error, setError] = useState('');
  const [captcha, setCaptcha] = useState<{ token: string; image: string } | null>(null);
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [form, setForm] = useState({
    categoryId: 0,
    district: '',
    petitionerName: '',
    petitionerPhone: '',
    petitionerEmail: '',
    petitionerAddress: '',
    description: '',
    consentAccepted: false,
  });

  useEffect(() => {
    petitionApi.getCategories().then((r) => setCategories(r.data)).catch(() => {});
    refreshCaptcha();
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
    if (!form.categoryId) {
      setError('請選擇案件分類');
      return;
    }
    if (!form.consentAccepted) {
      setError('請同意個資蒐集與利用條款');
      return;
    }
    if (!captcha) {
      setError('請稍候，驗證碼載入中');
      return;
    }
    if (!captchaAnswer.trim()) {
      setError('請輸入驗證碼');
      return;
    }
    setLoading(true);
    try {
      const res = await petitionApi.submit({
        categoryId: form.categoryId,
        district: form.district || undefined,
        petitionerName: form.petitionerName,
        petitionerPhone: form.petitionerPhone,
        petitionerEmail: form.petitionerEmail,
        petitionerAddress: form.petitionerAddress || undefined,
        description: form.description,
        consentAccepted: true,
        captchaToken: captcha.token,
        captchaAnswer: captchaAnswer.trim(),
      });
      setSuccess({
        caseNumber: res.data.caseNumber,
        queryPassword: res.data.queryPassword,
      });
      setForm({
        categoryId: 0,
        district: '',
        petitionerName: '',
        petitionerPhone: '',
        petitionerEmail: '',
        petitionerAddress: '',
        description: '',
        consentAccepted: false,
      });
      refreshCaptcha();
    } catch (err: unknown) {
      refreshCaptcha();
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message || '送出失敗，請稍後再試');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 600, margin: '0 auto', padding: '3rem 2rem' }}>
      <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.75rem', marginBottom: '0.5rem' }}>線上陳情</h1>
      <p style={{ color: 'var(--color-text-muted)', marginBottom: '2rem' }}>
        請填寫以下資料，我們將儘速為您處理
      </p>

      {success && (
        <div
          style={{
            background: 'rgba(34,197,94,0.1)',
            border: '1px solid #22c55e',
            color: '#15803d',
            padding: '1.5rem',
            borderRadius: 12,
            marginBottom: '1.5rem',
          }}
        >
          <p style={{ fontWeight: 600, marginBottom: '0.75rem' }}>陳情已送出！</p>
          <p>案件編號：<strong>{success.caseNumber}</strong></p>
          <p>查詢密碼：<strong>{success.queryPassword}</strong></p>
          <p style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>
            查詢網址：<a href="/petition/query" style={{ color: 'var(--color-mid)' }}>立即查詢案件</a>
          </p>
          <p style={{ fontSize: '0.85rem', marginTop: '0.75rem', color: '#15803d' }}>
            請妥善保存案件編號與查詢密碼，以便查詢案件進度。系統將同步寄送通知信至您填寫的 Email。
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>案件分類 *</label>
          <select
            required
            value={form.categoryId}
            onChange={(e) => setForm((f) => ({ ...f, categoryId: parseInt(e.target.value, 10) }))}
            style={{ width: '100%', padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: 8 }}
          >
            <option value={0}>請選擇</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>選區</label>
          <input
            value={form.district}
            onChange={(e) => setForm((f) => ({ ...f, district: e.target.value }))}
            placeholder="例：中正區"
            style={{ width: '100%', padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: 8 }}
          />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>姓名 *</label>
          <input
            required
            value={form.petitionerName}
            onChange={(e) => setForm((f) => ({ ...f, petitionerName: e.target.value }))}
            style={{ width: '100%', padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: 8 }}
          />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>電話 *</label>
          <input
            required
            type="tel"
            value={form.petitionerPhone}
            onChange={(e) => setForm((f) => ({ ...f, petitionerPhone: e.target.value }))}
            style={{ width: '100%', padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: 8 }}
          />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Email *</label>
          <input
            required
            type="email"
            value={form.petitionerEmail}
            onChange={(e) => setForm((f) => ({ ...f, petitionerEmail: e.target.value }))}
            style={{ width: '100%', padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: 8 }}
          />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>地址</label>
          <input
            value={form.petitionerAddress}
            onChange={(e) => setForm((f) => ({ ...f, petitionerAddress: e.target.value }))}
            placeholder="方便我們前往會勘"
            style={{ width: '100%', padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: 8 }}
          />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>陳情內容 *</label>
          <textarea
            required
            rows={5}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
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
        <div>
          <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={form.consentAccepted}
              onChange={(e) => setForm((f) => ({ ...f, consentAccepted: e.target.checked }))}
            />
            <span style={{ fontSize: '0.9rem' }}>
              我同意服務處依個人資料保護法蒐集、處理及利用本人所提供之個人資料，以供案件處理與聯繫使用。
            </span>
          </label>
        </div>
        {error && <p style={{ color: '#dc2626', fontSize: '0.9rem' }}>{error}</p>}
        <button
          type="submit"
          disabled={loading}
          style={{
            padding: '0.875rem 1.5rem',
            background: 'var(--color-deep)',
            color: 'white',
            border: 'none',
            borderRadius: 8,
            fontWeight: 600,
          }}
        >
          {loading ? '送出中...' : '送出陳情'}
        </button>
      </form>
    </div>
  );
}

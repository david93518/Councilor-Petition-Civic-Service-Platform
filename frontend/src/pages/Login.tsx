import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../hooks/useAuth';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [captcha, setCaptcha] = useState<{ token: string; image: string } | null>(null);
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const refreshCaptcha = () => {
    api.get('/captcha').then((r) => {
      setCaptcha(r.data);
      setCaptchaAnswer('');
    }).catch(() => setCaptcha(null));
  };

  useEffect(() => {
    refreshCaptcha();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!captcha || !captchaAnswer.trim()) {
      setError('請輸入驗證碼');
      return;
    }
    setLoading(true);
    try {
      await login(email, password, captcha.token, captchaAnswer.trim());
      navigate('/dashboard');
    } catch (err: unknown) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message || '登入失敗');
      refreshCaptcha();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
      }}
    >
      <div
        style={{
          background: '#fff',
          padding: 40,
          borderRadius: 12,
          boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)',
          width: '100%',
          maxWidth: 400,
        }}
      >
        <h1 style={{ fontSize: 24, marginBottom: 8, color: '#1e293b' }}>議員服務系統</h1>
        <p style={{ color: '#64748b', marginBottom: 24 }}>請登入以繼續</p>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 6, fontSize: 14, fontWeight: 500 }}>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{ width: '100%', padding: '10px 12px', border: '1px solid #e2e8f0', borderRadius: 6 }}
            />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 6, fontSize: 14, fontWeight: 500 }}>密碼</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{ width: '100%', padding: '10px 12px', border: '1px solid #e2e8f0', borderRadius: 6 }}
            />
          </div>
          {captcha && (
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 14, fontWeight: 500 }}>驗證碼 *</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <img src={captcha.image} alt="驗證碼" style={{ height: 40, borderRadius: 4, border: '1px solid #e2e8f0' }} />
                <button type="button" onClick={refreshCaptcha} style={{ fontSize: 12, color: '#64748b' }}>換一張</button>
                <input
                  required
                  value={captchaAnswer}
                  onChange={(e) => setCaptchaAnswer(e.target.value)}
                  placeholder="請輸入圖中文字"
                  autoComplete="off"
                  style={{ flex: 1, padding: '10px 12px', border: '1px solid #e2e8f0', borderRadius: 6 }}
                />
              </div>
            </div>
          )}
          {error && <div style={{ color: '#dc2626', marginBottom: 16, fontSize: 14 }}>{error}</div>}
          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: 12,
              background: '#2563eb',
              color: '#fff',
              border: 'none',
              borderRadius: 6,
              fontSize: 16,
            }}
          >
            {loading ? '登入中...' : '登入'}
          </button>
        </form>
      </div>
    </div>
  );
}

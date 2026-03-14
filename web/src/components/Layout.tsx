import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { publicApi } from '../api/client';

export default function Layout({ children }: { children: React.ReactNode }) {
  const [councilor, setCouncilor] = useState<{ name?: string; serviceAddress?: string; servicePhone?: string } | null>(null);
  const [settings, setSettings] = useState<Record<string, string>>({});

  useEffect(() => {
    publicApi.getCouncilor().then((res) => setCouncilor(res.data)).catch(() => setCouncilor(null));
    publicApi.getSettings().then((res) => setSettings(res.data)).catch(() => {});
  }, []);

  const name = councilor?.name ? `${councilor.name}服務處` : (settings.councilor_name || '議員服務處');
  const address = councilor?.serviceAddress || settings.service_address;
  const phone = councilor?.servicePhone || settings.service_phone;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header
        style={{
          background: 'linear-gradient(135deg, var(--color-deep) 0%, var(--color-primary) 100%)',
          color: 'white',
          padding: '1rem 2rem',
          position: 'sticky',
          top: 0,
          zIndex: 100,
          boxShadow: 'var(--shadow)',
        }}
      >
        <nav
          style={{
            maxWidth: 1200,
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <Link to="/" style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', fontWeight: 600 }}>
            {name}
          </Link>
          <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <Link to="/news" style={{ opacity: 0.9 }}>最新消息</Link>
            <Link to="/about" style={{ opacity: 0.9 }}>關於我們</Link>
            <Link to="/faq" style={{ opacity: 0.9 }}>常見問題</Link>
            <Link to="/contact" style={{ opacity: 0.9 }}>聯絡我們</Link>
            <Link to="/petition/query" style={{ opacity: 0.9 }}>案件查詢</Link>
            <Link
              to="/petition"
              style={{
                background: 'var(--color-accent)',
                color: 'var(--color-deep)',
                padding: '0.5rem 1rem',
                borderRadius: 6,
                fontWeight: 600,
              }}
            >
              我要陳情
            </Link>
          </div>
        </nav>
      </header>

      <main style={{ flex: 1 }}>{children}</main>

      <footer
        style={{
          background: 'var(--color-deep)',
          color: 'rgba(255,255,255,0.85)',
          padding: '2.5rem 2rem',
          marginTop: '4rem',
        }}
      >
        <div style={{ maxWidth: 1200, margin: '0 auto', textAlign: 'center' }}>
          <p style={{ fontSize: '0.9rem', marginBottom: '0.5rem' }}>{name}</p>
          <p style={{ fontSize: '0.8rem', opacity: 0.7 }}>
            {address && <span>{address} · </span>}
            {phone && <span>{phone}</span>}
          </p>
          <p style={{ fontSize: '0.75rem', opacity: 0.6, marginTop: '1rem' }}>
            © {new Date().getFullYear()} 版權所有
          </p>
        </div>
      </footer>
    </div>
  );
}

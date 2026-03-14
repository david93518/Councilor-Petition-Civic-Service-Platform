import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { publicApi, uploadsUrl } from '../api/client';

export default function Home() {
  const [councilor, setCouncilor] = useState<{ name?: string } | null>(null);
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [posts, setPosts] = useState<{ items: Array<Record<string, unknown>> } | null>(null);
  const [faq, setFaq] = useState<Array<{ question: string; answer: string }>>([]);

  useEffect(() => {
    publicApi.getCouncilor().then((r) => setCouncilor(r.data)).catch(() => setCouncilor(null));
    publicApi.getSettings().then((r) => setSettings(r.data)).catch(() => {});
    publicApi.getPosts({ limit: 6 }).then((r) => setPosts(r.data)).catch(() => {});
    publicApi.getFaq().then((r) => setFaq(r.data.slice(0, 5))).catch(() => {});
  }, []);

  const name = councilor?.name || settings.councilor_name || '議員';
  const primaryColor = (settings.primary_color as string) || '#c4903a';

  return (
    <div>
      {/* Hero */}
      <section
        style={{
          background: 'linear-gradient(135deg, var(--color-deep) 0%, var(--color-primary) 50%, #2c5282 100%)',
          color: 'white',
          padding: '4rem 2rem',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(circle at 20% 80%, rgba(196,144,58,0.15) 0%, transparent 50%)',
            pointerEvents: 'none',
          }}
        />
        <div style={{ position: 'relative', maxWidth: 700, margin: '0 auto' }}>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(1.75rem, 4vw, 2.5rem)', marginBottom: '1rem', lineHeight: 1.3 }}>
            {name}服務處
          </h1>
          <p style={{ fontSize: '1.1rem', opacity: 0.9, marginBottom: '2rem' }}>
            傾聽您的聲音，為選民服務
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link
              to="/petition"
              style={{
                display: 'inline-block',
                background: primaryColor,
                color: 'var(--color-deep)',
                padding: '0.875rem 2rem',
                borderRadius: 8,
                fontWeight: 600,
                fontSize: '1rem',
              }}
            >
              線上陳情
            </Link>
            <Link
              to="/petition/query"
              style={{
                display: 'inline-block',
                background: 'rgba(255,255,255,0.2)',
                color: 'white',
                padding: '0.875rem 2rem',
                borderRadius: 8,
                fontWeight: 600,
                fontSize: '1rem',
                border: '2px solid rgba(255,255,255,0.8)',
              }}
            >
              案件查詢
            </Link>
          </div>
        </div>
      </section>

      {/* 最新消息 */}
      <section style={{ maxWidth: 1200, margin: '0 auto', padding: '4rem 2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '2rem' }}>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.75rem', color: 'var(--color-deep)' }}>
            最新消息
          </h2>
          <Link to="/news" style={{ color: 'var(--color-mid)', fontWeight: 500 }}>查看全部 →</Link>
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: '1.5rem',
          }}
        >
          {posts?.items?.length ? (
            posts.items.map((p: Record<string, unknown>) => (
              <Link
                key={p.id as number}
                to={`/news/${p.id}`}
                style={{
                  background: 'white',
                  borderRadius: 12,
                  overflow: 'hidden',
                  boxShadow: 'var(--shadow)',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.transform = 'translateY(-4px)';
                  e.currentTarget.style.boxShadow = 'var(--shadow-lg)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.transform = 'none';
                  e.currentTarget.style.boxShadow = 'var(--shadow)';
                }}
              >
                {p.coverMedia ? (
                  <div
                    style={{
                      height: 180,
                      background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-mid) 100%)',
                      backgroundImage: (p.coverMedia as { filePath?: string })?.filePath
                        ? `url(${uploadsUrl((p.coverMedia as { filePath: string }).filePath)})`
                        : undefined,
                      backgroundSize: 'cover',
                    }}
                  />
                ) : (
                  <div
                    style={{
                      height: 180,
                      background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-mid) 100%)',
                    }}
                  />
                )}
                <div style={{ padding: '1.25rem' }}>
                  <span
                    style={{
                      fontSize: '0.75rem',
                      color: 'var(--color-accent)',
                      fontWeight: 600,
                      textTransform: 'uppercase',
                    }}
                  >
                    {(p.postType as { name?: string })?.name}
                  </span>
                  <h3 style={{ fontSize: '1.1rem', marginTop: '0.5rem', color: 'var(--color-text)' }}>
                    {p.title as string}
                  </h3>
                  <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', marginTop: '0.5rem' }}>
                    {new Date(p.publishedAt as string).toLocaleDateString('zh-TW')}
                  </p>
                </div>
              </Link>
            ))
          ) : (
            <p style={{ gridColumn: '1/-1', color: 'var(--color-text-muted)', textAlign: 'center', padding: '2rem' }}>
              尚無最新消息
            </p>
          )}
        </div>
      </section>

      {/* 陳情入口 + FAQ */}
      <section
        style={{
          background: 'var(--color-light)',
          padding: '4rem 2rem',
        }}
      >
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '3rem', alignItems: 'start' }}>
          <div
            style={{
              background: 'white',
              padding: '2rem',
              borderRadius: 12,
              boxShadow: 'var(--shadow)',
            }}
          >
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', marginBottom: '1rem', color: 'var(--color-deep)' }}>
              需要協助？
            </h3>
            <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.5rem' }}>
              您可透過線上表單提交陳情案件，我們將儘速為您處理。
            </p>
            <Link
              to="/petition"
              style={{
                display: 'inline-block',
                background: 'var(--color-deep)',
                color: 'white',
                padding: '0.75rem 1.5rem',
                borderRadius: 8,
                fontWeight: 600,
              }}
            >
              我要陳情
            </Link>
            <Link
              to="/petition/query"
              style={{
                display: 'inline-block',
                marginLeft: '1rem',
                color: 'var(--color-mid)',
                fontWeight: 500,
              }}
            >
              查詢案件
            </Link>
          </div>
          <div>
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', marginBottom: '1rem', color: 'var(--color-deep)' }}>
              常見問題
            </h3>
            {faq.length ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {faq.map((item, i) => (
                  <div
                    key={i}
                    style={{
                      background: 'white',
                      padding: '1rem 1.25rem',
                      borderRadius: 8,
                      boxShadow: 'var(--shadow-sm)',
                    }}
                  >
                    <p style={{ fontWeight: 500, fontSize: '0.95rem' }}>{item.question}</p>
                  </div>
                ))}
                <Link to="/faq" style={{ color: 'var(--color-mid)', fontWeight: 500, marginTop: '0.5rem' }}>
                  查看更多 →
                </Link>
              </div>
            ) : (
              <p style={{ color: 'var(--color-text-muted)' }}>尚無常見問題</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

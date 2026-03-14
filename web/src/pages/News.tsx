import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { publicApi, uploadsUrl } from '../api/client';

export default function News() {
  const [data, setData] = useState<{ items: Array<Record<string, unknown>> } | null>(null);
  const [types, setTypes] = useState<Array<{ id: number; name: string; code: string }>>([]);
  const [filter, setFilter] = useState<number | ''>('');

  useEffect(() => {
    publicApi.getPostTypes().then((r) => setTypes(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    const params = filter ? { postTypeId: filter, limit: 12 } : { limit: 12 };
    publicApi.getPosts(params).then((r) => setData(r.data)).catch(() => {});
  }, [filter]);

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '3rem 2rem' }}>
      <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', marginBottom: '0.5rem', color: 'var(--color-deep)' }}>
        最新消息
      </h1>
      <p style={{ color: 'var(--color-text-muted)', marginBottom: '2rem' }}>即時掌握服務處動態</p>

      {types.length > 0 && (
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
          <button
            onClick={() => setFilter('')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: 8,
              border: filter === '' ? '2px solid var(--color-deep)' : '1px solid #e2e8f0',
              background: filter === '' ? 'var(--color-deep)' : 'white',
              color: filter === '' ? 'white' : 'var(--color-text)',
            }}
          >
            全部
          </button>
          {types.map((t) => (
            <button
              key={t.id}
              onClick={() => setFilter(t.id)}
              style={{
                padding: '0.5rem 1rem',
                borderRadius: 8,
                border: filter === t.id ? '2px solid var(--color-deep)' : '1px solid #e2e8f0',
                background: filter === t.id ? 'var(--color-deep)' : 'white',
                color: filter === t.id ? 'white' : 'var(--color-text)',
              }}
            >
              {t.name}
            </button>
          ))}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
        {data?.items?.map((p: Record<string, unknown>) => (
          <Link
            key={p.id as number}
            to={`/news/${p.id}`}
            style={{
              background: 'white',
              borderRadius: 12,
              overflow: 'hidden',
              boxShadow: 'var(--shadow)',
            }}
          >
            <div
              style={{
                height: 200,
                background: (p.coverMedia as { filePath?: string })?.filePath
                  ? `url(${uploadsUrl((p.coverMedia as { filePath: string }).filePath)})`
                  : 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-mid) 100%)',
                backgroundSize: 'cover',
              }}
            />
            <div style={{ padding: '1.25rem' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-accent)', fontWeight: 600 }}>
                {(p.postType as { name?: string })?.name}
              </span>
              <h3 style={{ fontSize: '1.1rem', marginTop: '0.5rem' }}>{p.title as string}</h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', marginTop: '0.5rem' }}>
                {new Date(p.publishedAt as string).toLocaleDateString('zh-TW')}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

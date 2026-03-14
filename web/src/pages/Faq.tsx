import { useState, useEffect } from 'react';
import { publicApi } from '../api/client';

export default function Faq() {
  const [items, setItems] = useState<Array<{ question: string; answer: string }>>([]);

  useEffect(() => {
    publicApi.getFaq().then((r) => setItems(r.data)).catch(() => []);
  }, []);

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '3rem 2rem' }}>
      <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.75rem', marginBottom: '0.5rem' }}>常見問題</h1>
      <p style={{ color: 'var(--color-text-muted)', marginBottom: '2rem' }}>
        若仍有疑問，歡迎與我們聯絡
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {items.map((item, i) => (
          <div
            key={i}
            style={{
              background: 'white',
              padding: '1.25rem 1.5rem',
              borderRadius: 12,
              boxShadow: 'var(--shadow-sm)',
              border: '1px solid #f1f5f9',
            }}
          >
            <h3 style={{ fontSize: '1.05rem', marginBottom: '0.75rem', color: 'var(--color-deep)' }}>
              {item.question}
            </h3>
            <p style={{ color: 'var(--color-text-muted)', lineHeight: 1.7 }}>{item.answer}</p>
          </div>
        ))}
      </div>

      {items.length === 0 && (
        <p style={{ color: 'var(--color-text-muted)' }}>尚無常見問題</p>
      )}
    </div>
  );
}

import { useState, useEffect } from 'react';
import { publicApi, uploadsUrl } from '../api/client';

export default function About() {
  const [page, setPage] = useState<{ name: string; content: string } | null>(null);
  const [settings, setSettings] = useState<Record<string, string | number>>({});
  const [councilor, setCouncilor] = useState<{ name?: string; district?: string; party?: string; tagline?: string; photoUrl?: string; aboutContent?: string } | null>(null);

  useEffect(() => {
    publicApi.getCouncilor().then((r) => setCouncilor(r.data)).catch(() => setCouncilor(null));
    publicApi.getPage('about').then((r) => setPage(r.data)).catch(() => setPage(null));
    publicApi.getSettings().then((r) => setSettings(r.data)).catch(() => ({}));
  }, []);

  const name = councilor?.name || (settings.councilor_name as string) || page?.name || '議員';
  const district = councilor?.district || (settings.district as string) || '';
  const party = councilor?.party || (settings.party as string) || '';
  const tagline = councilor?.tagline || (settings.councilor_tagline as string) || '';
  const photoUrl = councilor?.photoUrl || (settings.councilor_photo_url as string) || '';

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '3rem 2rem' }}>
      {/* 議員簡介區塊 */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '2.5rem',
          alignItems: 'start',
          marginBottom: '3rem',
        }}
      >
        <div
          style={{
            aspectRatio: '3/4',
            maxWidth: 320,
            borderRadius: 12,
            overflow: 'hidden',
            boxShadow: 'var(--shadow-lg)',
            background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-mid) 100%)',
          }}
        >
          {photoUrl ? (
            <img
              src={uploadsUrl(photoUrl)}
              alt={name}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <div
              style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontSize: '4rem',
                fontFamily: 'var(--font-serif)',
              }}
            >
              {name.charAt(0)}
            </div>
          )}
        </div>
        <div>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', marginBottom: '0.5rem', color: 'var(--color-deep)' }}>
            {name}議員
          </h1>
          {(district || party || tagline) && (
            <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.5rem', fontSize: '1rem' }}>
              {[tagline, party, district].filter(Boolean).join(' · ')}
            </p>
          )}
          <p style={{ lineHeight: 1.8, color: 'var(--color-text)' }}>
            {name}議員深耕{district || '地方'}，以「科技服務選民」為理念，推動智慧城市與數位便民。
            秉持「傾聽民意、反映民意、解決民困」，為選民服務。
          </p>
        </div>
      </div>

      {/* 詳細介紹 */}
      <div
        style={{
          lineHeight: 1.8,
          fontSize: '1.05rem',
        }}
        dangerouslySetInnerHTML={{
          __html:
            councilor?.aboutContent ||
            page?.content ||
            `<p>歡迎來到${name}服務處。我們致力於傾聽選民心聲，為民服務。</p>`,
        }}
      />
    </div>
  );
}

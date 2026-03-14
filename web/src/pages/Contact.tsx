import { useState, useEffect } from 'react';
import { publicApi } from '../api/client';

export default function Contact() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [page, setPage] = useState<{ content?: string } | null>(null);
  const [councilor, setCouncilor] = useState<{
    serviceOfficeName?: string;
    serviceAddress?: string;
    servicePhone?: string;
    serviceEmail?: string;
    contactContent?: string;
  } | null>(null);

  useEffect(() => {
    publicApi.getCouncilor().then((r) => setCouncilor(r.data)).catch(() => setCouncilor(null));
    publicApi.getSettings().then((r) => setSettings(r.data)).catch(() => {});
    publicApi.getPage('contact').then((r) => setPage(r.data)).catch(() => setPage(null));
  }, []);

  const address = councilor?.serviceAddress || settings.service_address;
  const phone = councilor?.servicePhone || settings.service_phone;
  const email = councilor?.serviceEmail || settings.service_email;
  const contactContent = councilor?.contactContent || page?.content;

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '3rem 2rem' }}>
      <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.75rem', marginBottom: '1.5rem' }}>聯絡我們</h1>

      <div
        style={{
          display: 'grid',
          gap: '1.5rem',
          background: 'var(--color-light)',
          padding: '2rem',
          borderRadius: 12,
        }}
      >
        {councilor?.serviceOfficeName && (
          <div>
            <h3 style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', marginBottom: '0.25rem' }}>服務處</h3>
            <p>{councilor.serviceOfficeName}</p>
          </div>
        )}
        {address && (
          <div>
            <h3 style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', marginBottom: '0.25rem' }}>服務處地址</h3>
            <p>{address}</p>
          </div>
        )}
        {phone && (
          <div>
            <h3 style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', marginBottom: '0.25rem' }}>聯絡電話</h3>
            <p><a href={`tel:${phone}`}>{phone}</a></p>
          </div>
        )}
        {email && (
          <div>
            <h3 style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', marginBottom: '0.25rem' }}>Email</h3>
            <p><a href={`mailto:${email}`}>{email}</a></p>
          </div>
        )}
      </div>

      {contactContent && (
        <div
          style={{ marginTop: '2rem', lineHeight: 1.8 }}
          dangerouslySetInnerHTML={{ __html: contactContent }}
        />
      )}
    </div>
  );
}

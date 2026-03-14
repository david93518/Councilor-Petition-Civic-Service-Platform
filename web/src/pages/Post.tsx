import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { publicApi, uploadsUrl } from '../api/client';

export default function Post() {
  const { id } = useParams();
  const [post, setPost] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    if (!id) return;
    publicApi.getPost(parseInt(id, 10)).then((r) => setPost(r.data)).catch(() => setPost(null));
  }, [id]);

  if (!post) return <div style={{ padding: '4rem 2rem', textAlign: 'center' }}>載入中或文章不存在</div>;

  const authorName = (post.author as { name?: string } | undefined)?.name;
  const authorSuffix = authorName ? ` · ${authorName}` : '';
  const coverMedia = post.coverMedia as { filePath?: string } | undefined;
  const hasCover = coverMedia?.filePath;

  return (
    <article style={{ maxWidth: 800, margin: '0 auto', padding: '3rem 2rem' }}>
      <Link to="/news" style={{ color: 'var(--color-mid)', marginBottom: '1rem', display: 'inline-block' }}>← 返回列表</Link>
      <span style={{ fontSize: '0.8rem', color: 'var(--color-accent)', fontWeight: 600 }}>
        {String((post.postType as { name?: string })?.name ?? '')}
      </span>
      <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.75rem', marginTop: '0.5rem', marginBottom: '1rem', lineHeight: 1.4 }}>
        {String(post.title ?? '')}
      </h1>
      <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
        {new Date(post.publishedAt as string).toLocaleDateString('zh-TW')}
        {authorSuffix}
      </p>
      <div
        style={{
          marginTop: '2rem',
          borderRadius: 12,
          overflow: 'hidden',
          height: 360,
          background: hasCover
            ? `url(${uploadsUrl(coverMedia!.filePath)}) center/cover`
            : 'linear-gradient(135deg, var(--color-deep) 0%, var(--color-mid) 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'rgba(255,255,255,0.6)',
          fontSize: '1.25rem',
        }}
      >
        {!hasCover && (String((post.postType as { name?: string })?.name ?? '最新消息'))}
      </div>
      <div
        style={{
          marginTop: '2rem',
          fontSize: '1.05rem',
          lineHeight: 1.8,
        }}
        dangerouslySetInnerHTML={{ __html: (post.content as string) || '' }}
      />
    </article>
  );
}

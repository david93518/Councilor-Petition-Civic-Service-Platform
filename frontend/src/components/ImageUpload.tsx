import { useRef, useState, useEffect } from 'react';
import { uploadImage, validateImageFile } from '../api/upload';

export interface ImageUploadResult {
  id: number;
  path: string;
}

interface ImageUploadProps {
  /** 目前預覽用圖片 URL（編輯時從後端載入） */
  previewUrl?: string | null;
  /** 上傳成功時回呼，path 已正規化為 /uploads/... */
  onSuccess: (result: ImageUploadResult) => void;
  /** 使用者按下移除時回呼 */
  onClear: () => void;
  label?: string;
  maxWidth?: number;
  maxHeight?: number;
}

export default function ImageUpload(props: ImageUploadProps) {
  const {
    previewUrl,
    onSuccess,
    onClear,
    label = '圖片',
    maxWidth = 300,
    maxHeight = 200,
  } = props;

  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [previewFailMsg, setPreviewFailMsg] = useState<string | null>(null);
  const [currentPreview, setCurrentPreview] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // 當父層傳入的 previewUrl 變更時同步顯示（切換議員、載入文章、上傳成功後父層更新）
  useEffect(() => {
    setCurrentPreview(previewUrl ?? null);
  }, [previewUrl]);

  const displayUrl = currentPreview || previewUrl || null;
  // 開發或 Docker 本機時直接從後端載入，避免 proxy 導致圖片無法顯示
  const hostname = typeof window !== 'undefined' ? window.location.hostname : '';
  const useBackendDirect =
    (hostname === 'localhost' || hostname === '127.0.0.1') &&
    displayUrl &&
    displayUrl.startsWith('/uploads');
  const imageSrc = useBackendDirect
    ? `http://${hostname}:3000${displayUrl}`
    : (displayUrl ?? undefined);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const validationErr = validateImageFile(file);
    if (validationErr) {
      setError(validationErr);
      setSuccessMsg(null);
      return;
    }
    setError(null);
    setSuccessMsg(null);
    setPreviewFailMsg(null);
    setUploading(true);

    try {
      const result = await uploadImage(file);
      const url = result.path.startsWith('/') ? result.path : `/${result.path}`;
      setCurrentPreview(url);
      setSuccessMsg('上傳成功');
      onSuccess(result);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '上傳失敗';
      setError(msg);
      setSuccessMsg(null);
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = () => {
    setCurrentPreview(null);
    setError(null);
    setSuccessMsg(null);
    setPreviewFailMsg(null);
    onClear();
  };

  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: 'block', marginBottom: 6 }}>{label}</label>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp"
          disabled={uploading}
          onChange={handleFileChange}
          style={{ display: 'block' }}
        />
        {uploading && <span style={{ color: '#2563eb', fontSize: 14, fontWeight: 500 }}>上傳中，請稍候...</span>}
        {successMsg && !uploading && <span style={{ color: '#16a34a', fontSize: 14 }}>✓ {successMsg}</span>}
        {error && !uploading && (
          <div style={{ padding: '8px 12px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 6, color: '#dc2626', fontSize: 14, maxWidth: 400 }}>
            ✗ {error}
          </div>
        )}
        {previewFailMsg && !uploading && (
          <div style={{ padding: '8px 12px', background: '#fefce8', border: '1px solid #fef08a', borderRadius: 6, color: '#854d0e', fontSize: 14, maxWidth: 400 }}>
            ⓘ {previewFailMsg}
          </div>
        )}
      </div>
      {displayUrl ? (
        <div style={{ marginTop: 8, display: 'flex', alignItems: 'flex-start', gap: 8 }}>
          <img
            src={imageSrc ?? undefined}
            alt="預覽"
            style={{
              maxWidth,
              maxHeight,
              objectFit: 'contain',
              borderRadius: 8,
              border: '1px solid #e2e8f0',
            }}
            onError={(e) => {
              const el = e.target as HTMLImageElement;
              el.style.display = 'none';
              setPreviewFailMsg('預覽無法載入，但檔案已上傳成功，儲存後前台應可正常顯示');
            }}
          />
          <button
            type="button"
            onClick={handleRemove}
            style={{
              padding: '4px 12px',
              fontSize: 14,
              color: '#dc2626',
              background: '#fef2f2',
              border: '1px solid #fecaca',
              borderRadius: 6,
              cursor: 'pointer',
            }}
          >
            移除
          </button>
        </div>
      ) : (
        <p style={{ marginTop: 6, fontSize: 13, color: '#64748b' }}>
          支援 JPG、PNG、GIF、WebP，單檔最大 10MB
        </p>
      )}
    </div>
  );
}

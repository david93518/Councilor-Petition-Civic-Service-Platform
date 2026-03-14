import { Injectable } from '@nestjs/common';
import { create } from 'svg-captcha';

/** 圖形驗證碼，防止機器人濫用。儲存於記憶體，重啟後清空。 */
@Injectable()
export class CaptchaService {
  private readonly store = new Map<string, { answer: string; expiresAt: number }>();
  private readonly TTL_MS = 5 * 60 * 1000; // 5 分鐘
  private readonly CLEAN_INTERVAL = 60 * 1000; // 每分鐘清理過期

  constructor() {
    setInterval(() => this.cleanExpired(), this.CLEAN_INTERVAL);
  }

  generate(): { token: string; image: string } {
    const captcha = create({
      size: 4,
      noise: 2,
      color: true,
      background: '#f8f9fa',
      width: 120,
      height: 40,
      ignoreChars: '0oO1lI', // 排除易混淆字元
    });
    const token = `cap_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
    this.store.set(token, {
      answer: (captcha.text || '').toLowerCase().trim(),
      expiresAt: Date.now() + this.TTL_MS,
    });
    const image = `data:image/svg+xml;base64,${Buffer.from(captcha.data || '').toString('base64')}`;
    return { token, image };
  }

  verify(token: string, userAnswer: string): boolean {
    const entry = this.store.get(token);
    if (!entry) return false;
    this.store.delete(token);
    if (Date.now() > entry.expiresAt) return false;
    return String(userAnswer).toLowerCase().trim() === entry.answer;
  }

  private cleanExpired() {
    const now = Date.now();
    for (const [k, v] of this.store) {
      if (v.expiresAt < now) this.store.delete(k);
    }
  }
}

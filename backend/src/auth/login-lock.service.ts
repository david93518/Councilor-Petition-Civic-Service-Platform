import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const MAX_FAILS = 5;
const LOCK_MINUTES = 15;

@Injectable()
export class LoginLockService {
  constructor(private prisma: PrismaService) {}

  async isLocked(email: string): Promise<boolean> {
    const lock = await this.prisma.loginLock.findUnique({
      where: { email: email.toLowerCase().trim() },
    });
    if (!lock?.lockedUntil) return false;
    if (new Date() >= lock.lockedUntil) {
      await this.prisma.loginLock.delete({ where: { email: lock.email } });
      return false;
    }
    return true;
  }

  async recordFail(email: string): Promise<void> {
    const key = email.toLowerCase().trim();
    const now = new Date();
    const lock = await this.prisma.loginLock.upsert({
      where: { email: key },
      update: {},
      create: { email: key },
    });
    const failCount = lock.failCount + 1;
    const lockedUntil = failCount >= MAX_FAILS ? new Date(now.getTime() + LOCK_MINUTES * 60 * 1000) : null;
    await this.prisma.loginLock.update({
      where: { email: key },
      data: { failCount, lockedUntil },
    });
  }

  async clearLock(email: string): Promise<void> {
    await this.prisma.loginLock.deleteMany({
      where: { email: email.toLowerCase().trim() },
    });
  }

  getRemainingMinutes(email: string): Promise<number> {
    return this.prisma.loginLock.findUnique({
      where: { email: email.toLowerCase().trim() },
    }).then((lock) => {
      if (!lock?.lockedUntil) return 0;
      const remaining = (lock.lockedUntil.getTime() - Date.now()) / 60000;
      return Math.max(0, Math.ceil(remaining));
    });
  }
}

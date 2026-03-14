import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  // 權限（細粒度，建立/編輯帳號時用開關選擇）
  const perms = [
    { code: 'users.read', name: '查看帳號', module: 'users' },
    { code: 'users.create', name: '新增帳號', module: 'users' },
    { code: 'users.update', name: '編輯帳號', module: 'users' },
    { code: 'users.delete', name: '刪除帳號', module: 'users' },
    { code: 'posts.manage', name: '文章管理', module: 'posts' },
    { code: 'petitions.manage', name: '陳情案件管理', module: 'petitions' },
    { code: 'petitions.assign', name: '指派案件', module: 'petitions' },
    { code: 'councilor.manage', name: '議員主資料', module: 'councilor' },
    { code: 'faq.manage', name: '常見問題', module: 'faq' },
    { code: 'settings.manage', name: '網站設定', module: 'settings' },
    { code: 'pages.manage', name: '頁面管理', module: 'pages' },
    { code: 'login_logs.read', name: '查看登入紀錄', module: 'auth' },
  ];
  const permissions = await Promise.all(
    perms.map((p) => prisma.permission.upsert({ where: { code: p.code }, update: {}, create: p })),
  );

  // 角色（保留供參考，實際權限以 UserPermission 為主）
  const roles = await Promise.all([
    prisma.role.upsert({ where: { code: 'admin' }, update: {}, create: { code: 'admin', name: '系統管理員', description: '最高權限' } }),
    prisma.role.upsert({ where: { code: 'councilor' }, update: {}, create: { code: 'councilor', name: '議員', description: '審核、結案' } }),
    prisma.role.upsert({ where: { code: 'director' }, update: {}, create: { code: 'director', name: '主任', description: '指派、統計' } }),
    prisma.role.upsert({ where: { code: 'assistant' }, update: {}, create: { code: 'assistant', name: '助理', description: '處理案件、新增文章' } }),
  ]);

  // 預設管理員 (密碼: admin123)，給予全部權限
  const passwordHash = await bcrypt.hash('admin123', 10);
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      passwordHash,
      name: '系統管理員',
      isActive: true,
    },
  });

  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: adminUser.id, roleId: roles[0].id } },
    update: {},
    create: { userId: adminUser.id, roleId: roles[0].id },
  });

  // 管理員取得全部權限（UserPermission）
  for (const perm of permissions) {
    await prisma.userPermission.upsert({
      where: { userId_permissionId: { userId: adminUser.id, permissionId: perm.id } },
      update: {},
      create: { userId: adminUser.id, permissionId: perm.id },
    });
  }

  // 文章類型
  const postTypes = [
    { code: 'news', name: '新聞稿', sortOrder: 1 },
    { code: 'activity', name: '活動紀錄', sortOrder: 2 },
    { code: 'policy', name: '政見', sortOrder: 3 },
    { code: 'statement', name: '聲明', sortOrder: 4 },
    { code: 'achievement', name: '服務成果', sortOrder: 5 },
    { code: 'announcement', name: '選區公告', sortOrder: 6 },
  ];
  for (const pt of postTypes) {
    await prisma.postType.upsert({ where: { code: pt.code }, update: {}, create: pt });
  }

  // 案件分類
  const categories = [
    { code: 'traffic', name: '交通', sortOrder: 1, isSystem: true },
    { code: 'road', name: '路平', sortOrder: 2, isSystem: true },
    { code: 'streetlight', name: '路燈', sortOrder: 3, isSystem: true },
    { code: 'ditch', name: '水溝', sortOrder: 4, isSystem: true },
    { code: 'building', name: '建管', sortOrder: 5, isSystem: true },
    { code: 'social', name: '社福', sortOrder: 6, isSystem: true },
    { code: 'education', name: '教育', sortOrder: 7, isSystem: true },
    { code: 'env', name: '環保', sortOrder: 8, isSystem: true },
    { code: 'security', name: '治安', sortOrder: 9, isSystem: true },
    { code: 'other', name: '其他', sortOrder: 10, isSystem: true },
  ];
  for (const c of categories) {
    await prisma.petitionCategory.upsert({ where: { code: c.code }, update: {}, create: c });
  }

  // 首頁區塊
  const blocks = [
    { blockKey: 'latest_news', name: '最新消息', sortOrder: 1, config: { limit: 6 } },
    { blockKey: 'events', name: '活動行程', sortOrder: 2, config: { limit: 5 } },
    { blockKey: 'achievements', name: '服務成果', sortOrder: 3, config: { limit: 6 } },
    { blockKey: 'faq', name: 'FAQ', sortOrder: 4, config: { limit: 5 } },
    { blockKey: 'petition_entry', name: '陳情入口', sortOrder: 5, config: {} },
  ];
  for (const b of blocks) {
    await prisma.homeBlock.upsert({ where: { blockKey: b.blockKey }, update: {}, create: b });
  }

  // 預設頁面
  const pages = [
    { code: 'about', name: '議員介紹' },
    { code: 'service_info', name: '服務處資訊' },
    { code: 'contact', name: '聯絡方式' },
    { code: 'faq', name: 'FAQ' },
    { code: 'policy', name: '政見' },
  ];
  for (const p of pages) {
    await prisma.page.upsert({
      where: { code: p.code },
      update: {},
      create: { ...p, content: '', isPublished: false },
    });
  }

  // 網站設定
  const settings = [
    { key: 'councilor_name', value: '議員姓名', type: 'string', description: '議員名稱' },
    { key: 'district', value: '', type: 'string', description: '選區' },
    { key: 'party', value: '', type: 'string', description: '政黨' },
    { key: 'service_address', value: '', type: 'string', description: '服務處地址' },
    { key: 'service_phone', value: '', type: 'string', description: '服務處電話' },
    { key: 'service_email', value: '', type: 'string', description: '服務處 Email' },
    { key: 'logo_url', value: '', type: 'string', description: 'Logo 網址' },
    { key: 'primary_color', value: '#2563eb', type: 'string', description: '主色' },
    { key: 'banner_url', value: '', type: 'string', description: 'Banner 網址' },
  ];
  for (const s of settings) {
    await prisma.siteSetting.upsert({
      where: { key: s.key },
      update: {},
      create: s,
    });
  }

  console.log('Seed 完成！預設管理員：admin@example.com / admin123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

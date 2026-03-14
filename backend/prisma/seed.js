const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  const roles = await Promise.all([
    prisma.role.upsert({ where: { code: 'admin' }, update: {}, create: { code: 'admin', name: '系統管理員', description: '最高權限，管理帳號與系統' } }),
    prisma.role.upsert({ where: { code: 'councilor' }, update: {}, create: { code: 'councilor', name: '議員', description: '審核文章、結案、查看全部' } }),
    prisma.role.upsert({ where: { code: 'director' }, update: {}, create: { code: 'director', name: '主任', description: '指派案件、統計、審核' } }),
    prisma.role.upsert({ where: { code: 'assistant' }, update: {}, create: { code: 'assistant', name: '助理', description: '處理案件、新增文章、回覆' } }),
  ]);

  const hash = (p) => bcrypt.hashSync(p, 10);

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: { email: 'admin@example.com', passwordHash: hash('admin123'), name: '系統管理員', isActive: true },
  });
  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: adminUser.id, roleId: roles[0].id } },
    update: {},
    create: { userId: adminUser.id, roleId: roles[0].id },
  });

  // 假助理
  const assistant1 = await prisma.user.upsert({
    where: { email: 'assistant1@example.com' },
    update: {},
    create: { email: 'assistant1@example.com', passwordHash: hash('assistant123'), name: '王小明', phone: '0912-345-678', isActive: true },
  });
  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: assistant1.id, roleId: roles[3].id } },
    update: {},
    create: { userId: assistant1.id, roleId: roles[3].id },
  });

  const assistant2 = await prisma.user.upsert({
    where: { email: 'assistant2@example.com' },
    update: {},
    create: { email: 'assistant2@example.com', passwordHash: hash('assistant123'), name: '李小華', phone: '0923-456-789', isActive: true },
  });
  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: assistant2.id, roleId: roles[3].id } },
    update: {},
    create: { userId: assistant2.id, roleId: roles[3].id },
  });

  const director = await prisma.user.upsert({
    where: { email: 'director@example.com' },
    update: {},
    create: { email: 'director@example.com', passwordHash: hash('director123'), name: '陳主任', phone: '0934-567-890', isActive: true },
  });
  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: director.id, roleId: roles[2].id } },
    update: {},
    create: { userId: director.id, roleId: roles[2].id },
  });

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

  // 假資料用佔位圖（專案內 web/public/placeholders/）
  const PLACEHOLDER = {
    councilor: '/placeholders/councilor.png',
    news: '/placeholders/road.png',
    activity: '/placeholders/event-forum.png',
    achievement: '/placeholders/ceremony.png',
  };

  // 議員主資料（一筆對應全站）
  const councilorCount = await prisma.councilor.count();
  if (councilorCount === 0) {
    await prisma.councilor.create({
      data: {
        name: '正成功',
        district: '範例選區',
        party: '無黨籍',
        tagline: '為民服務',
        photoUrl: PLACEHOLDER.councilor,
        aboutContent: null,
        serviceOfficeName: '正成功議員服務處',
        serviceAddress: '範例市範例區範例路123號',
        servicePhone: '(02) 2345-6789',
        serviceEmail: 'service@example.com',
        contactContent: '歡迎來電或親臨服務處，我們將竭誠為您服務。',
        sortOrder: 0,
        isActive: true,
      },
    });
  }

  const aboutContent = `<div class="councilor-intro">
<h2>正成功議員 - 範例選區</h2>
<p>正成功議員深耕地方多年，以「為民服務」為核心理念，致力於推動地方建設、傾聽選民心聲。</p>
<h3>學歷</h3>
<ul>
<li>範例大學研究所碩士</li>
<li>範例大學學士</li>
</ul>
<h3>經歷</h3>
<ul>
<li>範例選區第○屆議員</li>
<li>市議會委員</li>
<li>地方發展促進會顧問</li>
</ul>
<h3>服務理念</h3>
<p>「傾聽選民、為民服務」是從政的初心。從地方建設、線上陳情系統到選民服務，持續推動便民措施。每一件陳情案都會透過系統追蹤、透明處理。</p>
</div>`;

  await prisma.page.upsert({
    where: { code: 'about' },
    update: { content: aboutContent, isPublished: true },
    create: { code: 'about', name: '議員介紹', content: aboutContent, isPublished: true },
  });

  const otherPages = [
    { code: 'service_info', name: '服務處資訊' },
    { code: 'contact', name: '聯絡方式' },
    { code: 'faq', name: 'FAQ' },
    { code: 'policy', name: '政見' },
  ];
  for (const p of otherPages) {
    await prisma.page.upsert({ where: { code: p.code }, update: {}, create: { ...p, content: '', isPublished: false } });
  }

  const settings = [
    { key: 'councilor_name', value: '正成功', type: 'string', description: '議員名稱' },
    { key: 'district', value: '範例選區', type: 'string', description: '選區' },
    { key: 'party', value: '無黨籍', type: 'string', description: '政黨' },
    { key: 'councilor_tagline', value: '為民服務', type: 'string', description: '議員標語' },
    { key: 'service_address', value: '範例市範例區範例路123號', type: 'string', description: '服務處地址' },
    { key: 'service_phone', value: '(02) 2345-6789', type: 'string', description: '服務處電話' },
    { key: 'service_email', value: 'service@example.com', type: 'string', description: '服務處 Email' },
    { key: 'councilor_photo_url', value: PLACEHOLDER.councilor, type: 'string', description: '議員照片' },
    { key: 'logo_url', value: '', type: 'string', description: 'Logo 網址' },
    { key: 'primary_color', value: '#c4903a', type: 'string', description: '主色' },
    { key: 'banner_url', value: '', type: 'string', description: 'Banner 網址' },
  ];
  for (const s of settings) {
    await prisma.siteSetting.upsert({ where: { key: s.key }, update: { value: s.value }, create: s });
  }

  // 假 FAQ
  const faqs = [
    { question: '如何線上陳情？', answer: '請至「我要陳情」填寫表單，填妥基本資料與陳情內容後送出，系統會產生案件編號與查詢密碼供您查詢。' },
    { question: '如何查詢案件進度？', answer: '請至「案件查詢」輸入案件編號及查詢密碼（送出陳情時會顯示），即可查看目前狀態與回覆。' },
    { question: '服務處開放時間？', answer: '週一至週五 09:00-18:00，亦可先來電預約。' },
    { question: '主要推動什麼服務？', answer: '智慧路燈、線上陳情系統、地方建設、選民服務等。' },
  ];
  const existingFaq = await prisma.faq.count();
  if (existingFaq === 0) {
    for (let i = 0; i < faqs.length; i++) {
      await prisma.faq.create({ data: { ...faqs[i], sortOrder: i + 1, isPublished: true } });
    }
  }

  // 假文章（含封面佔位圖）
  const newsType = await prisma.postType.findFirst({ where: { code: 'news' } });
  const achievementType = await prisma.postType.findFirst({ where: { code: 'achievement' } });
  const activityType = await prisma.postType.findFirst({ where: { code: 'activity' } });
  if (newsType && achievementType && activityType) {
    const PLACEHOLDER_OFFICE = '/placeholders/office-system.png';
    const postsData = [
      { title: '智慧路燈正式啟用', slug: 'smart-streetlight-demo', content: '<p>範例選區智慧路燈系統正式啟用，提升維護效率。</p>', postTypeId: newsType.id, coverUrl: PLACEHOLDER.news },
      { title: '正成功議員推動線上陳情系統', slug: 'online-petition-demo', content: '<p>為便民服務，推動線上陳情系統，民眾可 24 小時提交案件並查詢進度。</p>', postTypeId: newsType.id, coverUrl: PLACEHOLDER_OFFICE },
      { title: '里長座談會', slug: 'village-meeting-demo', content: '<p>本週與各里里長座談，討論路平、水溝清淤等議題。</p>', postTypeId: activityType.id, coverUrl: PLACEHOLDER.activity },
      { title: '範例路路面改善案完工', slug: 'road-complete-demo', content: '<p>範例路路面改善工程已完工，行車更順暢。</p>', postTypeId: achievementType.id, coverUrl: PLACEHOLDER.achievement },
    ];
    for (const p of postsData) {
      const { coverUrl, ...post } = p;
      const existing = await prisma.post.findUnique({ where: { slug: post.slug } });
      if (!existing) {
        const media = await prisma.media.create({
          data: {
            fileName: `cover-${post.slug}.jpg`,
            filePath: coverUrl,
            fileType: 'image',
            fileSize: 0,
            mimeType: 'image/jpeg',
          },
        });
        await prisma.post.create({
          data: { ...post, authorId: adminUser.id, coverMediaId: media.id },
        });
      }
    }
  }

  // 假陳情案件
  const trafficCat = await prisma.petitionCategory.findFirst({ where: { code: 'traffic' } });
  const roadCat = await prisma.petitionCategory.findFirst({ where: { code: 'road' } });
  const envCat = await prisma.petitionCategory.findFirst({ where: { code: 'env' } });
  if (trafficCat && roadCat && envCat) {
    const petitions = [
      { categoryId: trafficCat.id, district: '範例選區', petitionerName: '張先生', petitionerPhone: '0911-222-333', petitionerEmail: 'chang@example.com', petitionerAddress: '範例區範例路100號', description: '範例路交叉口紅綠燈故障，請協助修復。', status: 'closed', assigneeId: assistant1.id },
      { categoryId: roadCat.id, district: '範例選區', petitionerName: '李女士', petitionerPhone: '0922-333-444', petitionerEmail: 'lee@example.com', petitionerAddress: '範例區範例街50號', description: '範例街路面坑洞，機車行駛危險。', status: 'in_progress', assigneeId: assistant2.id },
      { categoryId: envCat.id, district: '範例選區', petitionerName: '王先生', petitionerPhone: '0933-444-555', petitionerEmail: 'wang@example.com', description: '社區旁水溝有異味，疑有阻塞。', status: 'received' },
    ];
    const today = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    for (let i = 0; i < petitions.length; i++) {
      let caseNum = `C${today}${String(1001 + i).padStart(4, '0')}`;
      while (await prisma.petition.findUnique({ where: { caseNumber: caseNum } })) {
        caseNum = `C${today}${String(2000 + Math.floor(Math.random() * 8000)).padStart(4, '0')}`;
      }
      await prisma.petition.create({
        data: {
          caseNumber: caseNum,
          queryPassword: ['ABC123', 'DEF456', 'GHI789'][i] || 'DEMO01',
          ...petitions[i],
          consentAccepted: true,
          consentAt: new Date(),
          receivedAt: new Date(),
        },
      }).catch(() => {});
    }
  }

  console.log('Seed 完成！');
  console.log('管理員：admin@example.com / admin123');
  console.log('主任：director@example.com / director123');
  console.log('助理：assistant1@example.com、assistant2@example.com / assistant123');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());

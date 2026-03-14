# 議員陳情系統

> 結合陳情系統與議員宣傳功能的網站，讓民眾更快速提出問題，讓民意代表更清楚地方需求，讓政治可以被看見、被理解、被參與。

---

## 為什麼要建這個系統？

在台灣的政治環境中，很多民眾如果想向立委、議員或里長陳情，往往只能透過打電話、寄 email，或傳 LINE 訊息。這些方式雖然行之有年，但對許多人來說仍然不夠方便，也缺乏一個能被整理、追蹤與有效回應的平台。

因此，我開始思考，是否能建立一個更簡單、更透明的方式，讓民眾的聲音更容易被聽見，也讓民意代表更有效率地理解真正的需求。

於是，我打造了一個結合陳情系統與議員宣傳功能的網站，希望能把民眾陳情、地方需求、政策溝通與議員服務整合在同一個平台上。民眾可以更快速地提出自己的問題與想法，而議員或民意代表也能更清楚地了解地方真正關心的議題。同時，這個平台也能成為議員向民眾說明政策、分享服務成果的橋樑，讓政治不再只是遙遠的制度，而是可以被看見、被理解、被參與的公共服務。

我希望透過這個平台，讓民眾與民意代表之間的距離更近一點，讓每一個聲音都能更容易被傳達，也讓公共事務變得更加透明、有效率、更有溫度。

或許這只是一個小小的開始，但如果它能讓更多人願意關心社會、參與公共事務，甚至讓台灣的政治環境多一點開放、多一點理解、多一點進步，那麼這個系統的存在就有了真正的價值。

我相信，好的科技不只是工具，更是一種能推動社會變得更好的力量。也希望這個平台，能為台灣的政治環境帶來一點點正向的改變。

如果你是科技人，或是議員及相關人士，也非常歡迎你和我分享你的想法；如果你也認同這樣的方向，想一起協作、一起把這件事做得更好，我都很期待能有機會交流與合作。

---

## 一、系統架構

```mermaid
flowchart TB
    subgraph 使用者
        U1[民眾<br/>瀏覽官網、線上陳情、案件查詢]
        U2[後台人員<br/>助理、主任、管理員]
    end

    subgraph 前端
        WEB[官網 web<br/>React + Vite<br/>port 5175 或 5174]
        FE[後台 frontend<br/>React + Vite<br/>port 5173]
    end

    subgraph 後端
        API[NestJS API<br/>port 3000]
    end

    subgraph 儲存
        DB[(PostgreSQL 16)]
        UPLOAD[uploads/<br/>圖片儲存]
    end

    U1 --> WEB
    U2 --> FE
    WEB --> API
    FE --> API
    API --> DB
    API --> UPLOAD
```

| 元件 | 技術 | Port | 說明 |
|------|------|------|------|
| 官網 (web) | React + Vite | 5175 (Docker) / 5174 (本機) | 民眾瀏覽最新消息、議員介紹、線上陳情、案件查詢 |
| 後台 (frontend) | React + Vite | 5173 | 登入管理文章、陳情案件、帳號等 |
| 後端 (backend) | NestJS + Prisma | 3000 | API 服務 |
| 資料庫 (db) | PostgreSQL 16 | 5432 | 資料儲存 |
| 圖片 | uploads/ | - | 儲存在後端，經 `/uploads/` 存取 |

---

## 二、功能說明

### 民眾端（官網）

| 功能 | 說明 |
|------|------|
| 最新消息 | 依類型篩選（新聞稿、活動紀錄、政見、服務成果等） |
| 關於我們 | 議員介紹、服務處資訊 |
| 常見問題 | FAQ |
| 聯絡我們 | 聯絡方式 |
| 我要陳情 | 填寫表單送出陳情，含圖形驗證碼 |
| 案件查詢 | 以「案件編號 + 查詢密碼」查詢進度（免登入），含圖形驗證碼 |

### 後台端

| 功能 | 說明 |
|------|------|
| 工作台 | 總覽 |
| 文章管理 | 新聞稿、活動紀錄、政見、聲明、服務成果、選區公告 |
| 陳情案件 | 查看、指派、變更狀態、回覆民眾、上傳附件 |
| 議員主資料 | 服務處名稱、地址、電話、Email、關於我們等 |
| 頁面內容 | 議員介紹、服務處資訊、聯絡方式、FAQ、政見等頁面 |
| 常見問題 | FAQ 管理 |
| 帳號管理 | 新增/編輯/刪除帳號，以權限開關分配權限 |
| 登入紀錄 | 查詢登入成功/失敗紀錄 |

---

## 三、權限說明

系統採**細粒度權限**，建立或編輯帳號時可依需求勾選權限（系統管理員擁有全部權限）。

| 權限 | 說明 | 對應後台功能 |
|------|------|--------------|
| users.read | 查看帳號 | 帳號管理列表 |
| users.create | 新增帳號 | 新增使用者 |
| users.update | 編輯帳號 | 編輯、重設密碼 |
| users.delete | 刪除帳號 | 刪除使用者 |
| posts.manage | 文章管理 | 文章管理 |
| petitions.manage | 陳情案件管理 | 陳情案件 |
| petitions.assign | 指派案件 | 案件指派 |
| councilor.manage | 議員主資料 | 議員主資料 |
| faq.manage | 常見問題 | 常見問題 |
| settings.manage | 網站設定 | 網站設定 |
| pages.manage | 頁面管理 | 頁面內容 |
| login_logs.read | 查看登入紀錄 | 登入紀錄 |

---

## 四、兩種啟動方式

系統提供兩種啟動方式，請依需求選擇：

| 方式 | 適合誰 | 需求 | 說明 |
|------|--------|------|------|
| **Docker** | 想快速建起來、正式上線、不想裝 Node.js | 安裝 Docker Desktop | 一鍵啟動所有服務（資料庫、後端、後台、官網） |
| **本機 npm** | 開發者、要改程式、除錯 | Node.js 18+、Docker（只跑資料庫） | 資料庫用 Docker，後端/後台/官網用 npm 各別啟動 |

> 詳細步驟與對外上線教學（租伺服器、買網域、DNS、Google Search Console）請見 [docs/05-完整部署教學.md](docs/05-完整部署教學.md)。

---

## 五、Docker 方式（一鍵啟動）

### 前置需求

- 安裝 [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- 不需安裝 Node.js

### 步驟 1：取得專案

```powershell
# 若從 Git 複製
git clone <專案網址>
cd 議員陳情系統

# 或解壓專案壓縮檔到資料夾，並進入該資料夾
```

### 步驟 2：啟動所有服務

在專案根目錄（有 `docker-compose.yml` 的資料夾）開啟 PowerShell：

```powershell
docker compose up -d --build
```

等待約 3～5 分鐘，直到所有容器建置完成。

### 步驟 3：同步資料庫與建立預設資料

```powershell
docker compose exec backend npx prisma db push
docker compose exec backend npx prisma db seed
```

看到「Seed 完成！」即表示成功。

### 步驟 4：開啟系統

| 用途 | 網址 |
|------|------|
| 後台 | http://localhost:5173 |
| 官網 | http://localhost:5175 |

**預設管理員**：`admin@example.com` / `admin123`

> ⚠️ **安全提醒**：首次登入後請立即點選右上角「修改密碼」。

---

## 六、本機 npm 方式（開發用）

適合需要修改程式或除錯的開發者。**僅用 Docker 跑資料庫**，其餘用 npm 啟動。

### 步驟 1：安裝 Node.js

至 https://nodejs.org/ 下載 LTS 版並安裝。

### 步驟 2：啟動資料庫

```powershell
docker compose up -d db
```

### 步驟 3：設定後端

```powershell
cd backend
copy .env.example .env
npm install
npx prisma generate
npx prisma db push
npx prisma db seed
npm run start:dev
```

看到「應用已啟動」表示後端就緒。

### 步驟 4：啟動後台

另開 PowerShell：

```powershell
cd frontend
npm install
npm run dev
```

### 步驟 5：啟動官網（可選）

再開一個 PowerShell：

```powershell
cd web
npm install
npm run dev
```

### 本機存取網址

| 用途 | 網址 |
|------|------|
| 後台 | http://localhost:5173 |
| 官網 | http://localhost:5174 |

---

## 七、帳號與密碼

### 預設帳號（seed 後）

| 角色 | Email | 密碼 |
|------|-------|------|
| 系統管理員 | admin@example.com | admin123 |
| 主任 | director@example.com | director123 |
| 助理 | assistant1@example.com | assistant123 |
| 助理 | assistant2@example.com | assistant123 |

### 密碼更換

- **自己修改**：登入後點選右上角「修改密碼」
- **管理員幫員工重設**：帳號管理 → 編輯該使用者 → 於「管理員重設密碼」輸入新密碼後按「重設密碼」

密碼不可寫死或長期使用預設值，請務必定期更換。

### 新增帳號

1. 使用 `admin@example.com` 登入
2. 左側「帳號管理」→「新增帳號」
3. 填寫 Email、姓名、密碼
4. 以權限開關選擇要給予的權限
5. 儲存

---

## 八、圖片上傳

| 項目 | 說明 |
|------|------|
| 儲存位置 | Docker：volume `backend_uploads`；本機：`backend/uploads/` |
| 單檔上限 | 10MB |
| 支援格式 | JPG、PNG、GIF、WebP |
| 權限 | 僅已登入後台使用者可上傳 |

---

## 九、資安防護

- **圖形驗證碼**：陳情、案件查詢、後台登入皆有
- **登入失敗鎖定**：同一 Email 連續 5 次錯誤，鎖定 15 分鐘
- **登入紀錄**：成功/失敗皆記錄
- **速率限制**：登入、陳情、查詢皆有限流
- **安全標頭**：helmet

詳見 `docs/04-資安防護說明.md`。

---

## 十、正式環境部署

1. 修改 `JWT_SECRET` 為強隨機字串（至少 32 字元）
2. 修改資料庫密碼
3. 使用 HTTPS（透過 Nginx 等反向代理）
4. 設定 `NODE_ENV=production`

常用環境變數：`DATABASE_URL`、`JWT_SECRET`、`STORAGE_PATH`。

---

## 十一、常見問題

### 登入失敗

- 確認 Email、密碼正確（區分大小寫）
- 確認已執行 `npx prisma db seed`
- 忘記密碼可請管理員在「帳號管理」→ 編輯 → 重設密碼

### 圖片不顯示

- 確認後端與官網皆正常啟動
- Docker 部署時請重建：`docker compose up -d --build web`

### Port 被佔用

| 服務 | Port |
|------|------|
| 後端 | 3000 |
| 後台 | 5173 |
| 官網 | 5175（Docker）/ 5174（本機） |
| 資料庫 | 5432 |

可於 `docker-compose.yml` 或各專案 `vite.config.ts` 修改。

---

## 十二、延伸閱讀

- **[完整部署教學](docs/05-完整部署教學.md)**：租伺服器、取得對外 IP、購買網域、設定 DNS、提交 Google Search Console
- 其他技術文件見 `docs/` 資料夾

---

## 聯絡與合作

若你認同這個方向，想一起協作或交流想法，歡迎聯絡：

- **Email**：david93518@gmail.com
- **Facebook**：https://www.facebook.com/david93518/

技術文件可參考專案內 `docs/` 資料夾。

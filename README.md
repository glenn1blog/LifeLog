# LifeLog

LifeLog 是使用 React、Vite 與 Firebase 建立的個人生活紀錄 WebApp。使用者以 Google 帳號登入後，可以管理自己的分類、項目與 LifeLog 紀錄，並將照片上傳至 Firebase Storage。

本專案只有前端，不包含後端 API、Express、Next.js、Firebase Admin SDK 或 service account key。

## 功能

- Firebase Authentication Google 登入與登出
- 依使用者 `uid` 隔離的分類、項目與紀錄
- Firestore 即時資料列表
- 紀錄日期時間、標題、備註、金額與自訂 key/value
- Firebase Storage 多張圖片上傳
- 查詢單一項目的最近紀錄
- GitHub Pages 自動部署 workflow

## 技術

- React
- Vite
- JavaScript
- Firebase Authentication
- Cloud Firestore
- Firebase Storage
- 純 CSS

## 1. 建立 Firebase 專案

1. 前往 [Firebase Console](https://console.firebase.google.com/)。
2. 建立一個 Firebase 專案。
3. 在「專案設定」的「您的應用程式」新增 Web 應用程式。
4. 保留 Firebase 提供的 Web App 設定，稍後填入 `.env`。

Firebase Web 設定中的 API key 是供前端 SDK 識別專案使用，不是 service account 私鑰。資料安全必須由 Authentication 與 Security Rules 保護。

## 2. 啟用 Google 登入

1. 開啟 Firebase Console 的 **Authentication**。
2. 點選 **Sign-in method**。
3. 啟用 **Google** provider。
4. 選擇支援電子郵件並儲存。
5. 本機測試時，確認 `localhost` 位於 Authentication 的授權網域。

部署到 GitHub Pages 時，還要將 `<你的 GitHub 帳號>.github.io` 加入 Firebase Authentication 的授權網域。

## 3. 建立 Firestore

1. 開啟 **Firestore Database**。
2. 建立資料庫並選擇適合使用者的 region。
3. 將本專案的 `firestore.rules` 貼到 Firestore 的 Rules 頁面並發布。

資料結構：

```text
users/{uid}
users/{uid}/categories/{categoryId}
users/{uid}/items/{itemId}
users/{uid}/logs/{logId}
```

所有查詢都直接使用目前登入者的 `uid` 組成路徑。Security Rules 也要求 `request.auth.uid == uid`。

## 4. 啟用 Storage

1. 開啟 **Storage**。
2. 建立預設 bucket。
3. 將本專案的 `storage.rules` 貼到 Storage 的 Rules 頁面並發布。

圖片路徑格式：

```text
users/{uid}/logs/{logId}/{fileName}
```

範例 Rules 只允許登入者讀寫自己 `uid` 下的圖片，且限制為圖片類型與 10 MB 以下。

若 Firebase Console 尚未提供 Storage 建立功能，可能需要將 Firebase 專案升級為支援 Storage 的計費方案；請以 Firebase Console 當下顯示的方案要求為準。

## 5. 設定環境變數

複製 `.env.example` 為 `.env`，並填入 Firebase Web App 設定：

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

請勿將 `.env`、service account key 或 Firebase Admin SDK 憑證提交到 Git。

## 6. 安裝與啟動

需要 Node.js 20.19+ 或 22.12+。

```bash
npm install
npm run dev
```

Vite 會顯示本機網址，預設通常是 `http://localhost:5173`。

正式建置：

```bash
npm run build
npm run preview
```

## 7. 發布 Security Rules

也可以安裝 Firebase CLI 後由專案根目錄發布：

```bash
firebase login
firebase use --add
firebase deploy --only firestore:rules,storage
```

`firebase.json` 已指向本專案的兩個 rules 檔案。

## 8. 部署到 GitHub Pages

專案已包含 `.github/workflows/deploy-pages.yml`，推送至 `main` 分支後可自動部署。

1. 將專案推送到 GitHub。
2. 在 repository 的 **Settings > Pages**，將 Source 選為 **GitHub Actions**。
3. 在 **Settings > Secrets and variables > Actions** 建立下列 repository secrets：

```text
VITE_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID
```

4. 將 GitHub Pages 網域加入 Firebase Authentication 授權網域。
5. 推送 `main`，或在 Actions 頁面手動執行 workflow。

Vite 使用相對 `base: "./"`，可部署在 GitHub Pages 的 repository 子路徑。

## Security Rules 注意事項

本專案提供的 rules 是 MVP 範例，已處理最重要的使用者資料隔離。正式使用前可再加入欄位白名單、欄位型別、字串長度、檔案數量與更細的資料驗證。

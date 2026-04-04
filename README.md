# PURE Fashion — 從 Google Stitch 到 React 網站完整流程

## 專案概述

本專案將 Google Stitch 設計的電商網站「E-commerce - Fashion（PURE）」轉換為可連動的 React 網頁應用程式，完整保留原始設計系統。

---

## 工具與技術棧

- **設計來源：** Google Stitch（專案 ID：`2783772119785606355`）
- **前端框架：** Vite + React + TypeScript
- **路由：** React Router v6
- **樣式：** Tailwind CSS（CDN，搭配 PURE 設計 token）
- **字體：** Inter（Google Fonts）
- **圖示：** Material Symbols Outlined

---

## 完整流程

### Step 1：查看 Google Stitch 專案

使用 Stitch MCP 工具列出所有專案：

```
mcp__stitch__list_projects
```

找到目標專案：**E-commerce - Fashion**
- 專案 ID：`2783772119785606355`
- 裝置類型：Mobile
- 色彩模式：Light
- 設計主題：The Ethereal Archive

---

### Step 2：讀取 Design System（Design MD）

從專案的 `designTheme.designMd` 欄位取得設計規範，包含：

**核心設計原則（The Ethereal Archive）：**
- **No-Line Rule：** 禁止使用 1px 實線分隔區塊，改用背景色差定義邊界
- **Surface 層次系統：**
  - Layer 0（Base）：`surface` `#f7f9fb`
  - Layer 1（Cards）：`surface-container-lowest` `#ffffff`
  - Layer 2（Overlay/Nav）：`surface` 70% opacity + 20px backdrop-blur
- **主色系：** `primary` `#515f74`（Slate Charcoal），CTA 使用 45° 漸層
- **字體：** Inter，仿高端時尚雜誌排版
- **留白原則：** 若覺得留白夠了，再加 20%

---

### Step 3：列出所有畫面

使用 Stitch MCP 列出專案所有 screen：

```
mcp__stitch__list_screens { projectId: "2783772119785606355" }
```

共取得 **14 個有效畫面**：

| 畫面名稱 | Screen ID |
|---------|-----------|
| PURE Landing Page | `380422970d6645afb3f8fb8ef086dcde` |
| PURE Product Detail Page | `74184ef6ac4e4f35822c98cfd8672815` |
| PURE All Essentials | `ce2e188e2a2a45478685a2227f5d566f` |
| PURE Search Results | `c41e9eb6902640fdbd868a13a79aa170` |
| PURE Wishlist | `ce4d82282bfb4a449d197c046e26c9d8` |
| PURE Checkout: Information | `344dbbece11747e5a89d6e84163d8dff` |
| Shopping Cart Drawer | `081471597911414e989f5e4b67ae0069` |
| Order Confirmation | `f2e6766442c448d5a30ba41906b85240` |
| PURE Order History | `af6e8dae2b8143d1b965326be4061099` |
| PURE Support Center | `661e054d9e4f4a6c8a1c99db9991bf9e` |
| PURE Contact Us | `f9925ef91a6441f595d1ba8b00947dc1` |
| PURE About Us | `1783630f63f94d88b064cf5b59bfdd00` |
| Login & Sign-up | `949a66004de64b83883bc4fa21ebd7ab` |
| 404 Not Found | `d01ddc69992c4972abcf4a7b6afbe056` |

---

### Step 4：取得每個畫面的 HTML 下載連結

對每個 screen 呼叫：

```
mcp__stitch__get_screen { name: "projects/{projectId}/screens/{screenId}" }
```

每個 screen 回傳 `htmlCode.downloadUrl`，為 Google Cloud Storage 的暫時性連結。

---

### Step 5：下載所有 HTML 檔案

由於路徑含中文字元，需使用 `cd` 先切換目錄再以相對路徑執行 curl：

```bash
cd "<專案目錄>"
curl -L -sS "<downloadUrl>" -o ".stitch/designs/<page>.html"
```

**注意事項：**
- 下載連結有時效性，需在取得後盡快下載
- Windows 路徑含中文時，絕對路徑會導致 curl error 23（write error），需改用相對路徑
- 可以並行下載所有檔案加速：在每個 curl 指令後加 `&`，最後加 `wait`

下載的 14 個檔案存放於 `.stitch/designs/`：
```
landing.html / product.html / essentials.html / search.html
wishlist.html / checkout.html / cart.html / confirmation.html
orders.html / support.html / contact.html / about.html
login.html / notfound.html
```

---

### Step 6：建立 Vite + React 專案

```bash
npm create vite@latest pure-fashion -- --template react-ts
cd pure-fashion
npm install
npm install react-router-dom @types/react-router-dom tailwindcss @tailwindcss/vite
```

---

### Step 7：設定 Tailwind + PURE 設計 Token

**vite.config.ts** — 加入 Tailwind Vite plugin：

```ts
import tailwindcss from '@tailwindcss/vite'
export default defineConfig({ plugins: [react(), tailwindcss()] })
```

**index.html** — 載入 Tailwind CDN 並注入完整 PURE 色彩 token：

```html
<script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
<script>
  tailwind.config = {
    theme: {
      extend: {
        colors: {
          "primary": "#515f74",
          "surface": "#f7f9fb",
          "on-surface": "#2a3439",
          "surface-container-lowest": "#ffffff",
          "surface-container-low": "#f0f4f7",
          // ... 完整 token 見 index.html
        }
      }
    }
  }
</script>
```

---

### Step 8：建立 StitchPage 共用元件

**`src/components/StitchPage.tsx`** — 核心元件，負責：
1. 從 HTML 字串中擷取 `<body>` 內容
2. 用 `dangerouslySetInnerHTML` 渲染 Stitch 原始 HTML
3. 用 `useEffect` 攔截點擊事件，根據 link 文字/href 對應 React Router 路由

```tsx
const ROUTE_MAP = {
  'home': '/', 'shop': '/essentials', 'search': '/search',
  'product': '/product', 'cart': '/cart', 'checkout': '/checkout',
  // ...
};
```

**`src/vite-env.d.ts`** — 宣告 HTML raw import 型別：

```ts
declare module '*.html?raw' {
  const content: string;
  export default content;
}
```

---

### Step 9：建立各頁面元件

每個頁面元件格式如下，透過 Vite 的 `?raw` 機制直接 import HTML 字串：

```tsx
// src/pages/LandingPage.tsx
import StitchPage from '../components/StitchPage';
import htmlContent from '../../public/designs/landing.html?raw';

const LandingPage: React.FC = () => <StitchPage htmlContent={htmlContent} />;
export default LandingPage;
```

---

### Step 10：設定 React Router

**`src/App.tsx`** — 用 `lazy + Suspense` 做 code splitting，配置所有路由：

```tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Suspense, lazy } from 'react';

const LandingPage    = lazy(() => import('./pages/LandingPage'));
const ProductPage    = lazy(() => import('./pages/ProductPage'));
// ...

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<div />}>
        <Routes>
          <Route path="/"             element={<LandingPage />} />
          <Route path="/product"      element={<ProductPage />} />
          <Route path="/essentials"   element={<EssentialsPage />} />
          <Route path="/search"       element={<SearchPage />} />
          <Route path="/wishlist"     element={<WishlistPage />} />
          <Route path="/cart"         element={<CartPage />} />
          <Route path="/checkout"     element={<CheckoutPage />} />
          <Route path="/confirmation" element={<ConfirmationPage />} />
          <Route path="/orders"       element={<OrdersPage />} />
          <Route path="/support"      element={<SupportPage />} />
          <Route path="/contact"      element={<ContactPage />} />
          <Route path="/about"        element={<AboutPage />} />
          <Route path="/login"        element={<LoginPage />} />
          <Route path="*"             element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
```

---

### Step 11：啟動開發伺服器

```bash
npm run dev
```

打開瀏覽器前往：`http://localhost:5173`

---

## 專案結構

```
pure-fashion/
├── public/
│   └── designs/              # Stitch 原始 HTML 檔案（14 個頁面）
│       ├── landing.html
│       ├── product.html
│       └── ...
├── src/
│   ├── components/
│   │   └── StitchPage.tsx    # 核心渲染元件 + 路由攔截
│   ├── pages/                # 各頁面元件（14 個）
│   │   ├── LandingPage.tsx
│   │   ├── ProductPage.tsx
│   │   └── ...
│   ├── App.tsx               # 路由設定
│   ├── main.tsx              # React 進入點
│   ├── index.css             # 全域樣式
│   └── vite-env.d.ts         # HTML ?raw 型別宣告
├── .stitch/
│   └── designs/              # Stitch HTML 備份
├── index.html                # 主 HTML（含 Tailwind CDN + PURE token）
├── vite.config.ts
├── tsconfig.json
└── package.json
```

---

## 路由對照表

| URL 路徑 | 頁面名稱 |
|---------|---------|
| `/` | PURE Landing Page（首頁） |
| `/product` | Product Detail Page（商品詳情） |
| `/essentials` | All Essentials（商品列表） |
| `/search` | Search Results（搜尋結果） |
| `/wishlist` | Wishlist（願望清單） |
| `/cart` | Shopping Cart（購物車） |
| `/checkout` | Checkout: Information（結帳） |
| `/confirmation` | Order Confirmation（訂單確認） |
| `/orders` | Order History（訂單歷史） |
| `/support` | Support Center（客服中心） |
| `/contact` | Contact Us（聯絡我們） |
| `/about` | About Us（關於我們） |
| `/login` | Login & Sign-up（登入／註冊） |
| `/*` | 404 Not Found |

---

## 常見問題

**Q: curl 下載失敗（error 23）？**
A: Windows 路徑含中文時需先 `cd` 到專案目錄，再使用相對路徑。

**Q: Stitch HTML 下載連結失效？**
A: 連結有時效性，需重新呼叫 `mcp__stitch__get_screen` 取得新連結。

**Q: 點擊連結沒有跳頁？**
A: `StitchPage.tsx` 的 `ROUTE_MAP` 對應關鍵字，可依實際 HTML 內容的 link 文字調整。

---

## 重新產生流程（更新設計時）

1. 呼叫 `mcp__stitch__get_screen` 取得最新 HTML 下載連結
2. 重新下載 HTML：`curl -L -sS "<url>" -o "public/designs/<page>.html"`
3. 重新啟動 dev server：`npm run dev`

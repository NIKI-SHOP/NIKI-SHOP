# NIKI SHOP

靜態網站（無需後端）：

- `index.html` 頁面結構
- `style.css` 樣式
- `app.js` 商品資料、購物車、下單邏輯（頂部可改 `EMAIL`、`PAY_NAME`、`ENDPOINT`）
- `images/` 商品圖與 GCash/InstaPay 收款 QR（`pay-qr.webp`）

本機預覽：`python3 -m http.server 8000` 然後開 http://localhost:8000

## 接上 Google 試算表（Apps Script）

1. 新建 Google 試算表 → 擴充功能 → Apps Script，把 `apps-script/Code.gs` 全部貼進去
2. 專案設定 → 指令碼屬性 → 新增 `ADMIN_PW` = 你的後台密碼
3. 部署 → 新增部署作業 → 類型「網頁應用程式」→ 執行身分「我」、存取權「所有人」→ 授權
4. 複製 `/exec` 結尾的網址，貼到 `app.js` 第 3 行的 `ENDPOINT`
5. 開網站 → 頁尾 Shop admin → 輸入密碼 → 按「Import the 7 default products」

試算表會自動建立 Products / Cats / Orders 三個分頁。改 `Code.gs` 後要「管理部署作業 → 編輯 → 新版本」才會生效。

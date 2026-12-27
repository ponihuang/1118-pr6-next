# PR6 主系統前端

本目錄是 Vue 3 管理介面。新接手時先看 [開發規範](AGENTS.md) 與 [前端架構](docs/ARCHITECTURE.md)。前後端共同遵循的行為、權限及串接狀態在 [共用文件入口](../doc/README.md)。

## 第一次啟動

在儲存庫根目錄開啟 PowerShell。使用 [package.json](package.json) 指定的 Node.js `^22.12.0 || >=24.0.0` 與 npm。端對端測試使用本機 Google Chrome。保留上層的 `doc/`，契約產生及測試會從相鄰目錄讀取 YAML。

```powershell
Set-Location .\frontend
node --version
npm --version
npm ci
npm run demo
```

等 Vite 顯示建置完成，再用瀏覽器開啟 `frontend/preview/index.html`。這是單檔離線預覽，使用記憶體內的模擬資料，重新整理即還原。OTP 圖片已遮蔽，請勿輸入真實帳密或密鑰。修改原始碼後須重新執行 `npm run demo`。

## 依目的選擇入口

以下指令都從 `frontend/` 執行。

| 目的 | 指令 | 行為 |
| --- | --- | --- |
| 不依賴後端檢視頁面 | `npm run demo` | [預覽設定](vite.demo.config.ts) 產出單檔，使用 [模擬入口](tests/demo/main.ts) |
| 本機開發及熱更新 | `npm run dev -- --host 127.0.0.1 --port 5174 --strictPort` | [一般入口](src/main.ts) 發送正常 API 請求。使用空閒連接埠，依終端機輸出的網址開啟 |
| 核對介面變更 | `npm run api:check` | 比對產生檔、操作表與契約測試，不改寫檔案 |
| 編譯應用程式 | `npm run build` | 先型別檢查，再建置至 `dist/`。以建置完成訊息為準 |
| 本機檢視編譯結果 | `npm run preview -- --host 127.0.0.1 --port 4174 --strictPort` | 提供 `dist/`，仍須正常 API。與 `preview/index.html` 不同 |

[一般 Vite 設定](vite.config.ts) 沒有內建 API 代理。只啟動開發伺服器不會自動有登入服務。需要真實串接時，使用團隊授權的同來源測試環境，讓應用程式路徑與 API 正確分流。只做畫面驗收時可用離線版或 [瀏覽器測試](docs/TESTING.md)。

## 環境設定

未覆寫時使用預設值。需要本機設定才從 [.env.example](.env.example) 複製到未追蹤的 `.env.local`，保留既有設定，修改後重啟自己啟動的開發伺服器。`VITE_` 值會提供給瀏覽器，不能放登入憑證或密鑰。

| 變數 | 範例預設值 | 使用情境 |
| --- | --- | --- |
| `VITE_BASE_URL` | `/` | 應用程式的基底路徑。若掛在子路徑，資產及瀏覽器路由也要一致 |
| `VITE_API_URL` | `/api/v1` | 同來源根相對路徑，不能填外站網址。更動前核對工作階段 Cookie 的適用路徑 |
| `VITE_LOGIN_URL` | 空白 | 預設使用應用程式基底下的 `login`。覆寫時須同來源且避免導向目前頁面 |
| `VITE_SYSTEM_UUID` | 空白 | 預設在獲授權系統中唯一比對 `system_setting`。無法唯一辨識才設定已確認的主系統 UUID |

## 常見問題

- **登入頁顯示請求失敗**　確認正在用哪個入口。同來源 API 若回傳 HTML，先檢查路由分流。不要把正式入口改接測試資料。
- **登入後無法辨識主系統**　核對系統清單與 UUID。只有特定選單缺少時再比對選單代碼和 [權限規格](../doc/PERMISSIONS.md)。
- **產生檔過期**　先比對 [OpenAPI](../doc/openapi.yaml) 和既有差異，確認修改已協調後再依 [功能開發指南](docs/FEATURE_GUIDE.md) 重新產生。
- **想驗證某一頁**　依 [測試指南](docs/TESTING.md) 選擇案例。UI 文字與外觀範例在 [介面規範](docs/UI_GUIDE.md)。

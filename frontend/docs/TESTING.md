# 前端測試與交付

指令從 `frontend/` 執行，安裝方式見 [README](../README.md)。先查既有案例，修改行為時補足能重現問題與驗證結果的案例。文件變更檢查連結、路徑、指令、操作名稱及與程式的一致性。

## 選擇驗證範圍

| 變更 | 優先檢查 | 代表案例 |
| --- | --- | --- |
| 選單、詳情、身分判斷 | 路由唯一性、主系統辨識、未授權與唯讀 | [pages.spec.ts](../src/app/pages.spec.ts)、[navigation.spec.ts](../src/app/navigation.spec.ts) |
| 商業規則與資料轉換 | 合法、空白、錯誤型別及邊界值 | [帳號](../src/features/accounts/model.spec.ts)、[權限](../src/features/permissions/model.spec.ts)、[域名](../src/features/domains/model.spec.ts) |
| API、欄位或錯誤處理 | 產生檔、請求位置、必填性、範例及成功回應 | [共用 client](../src/shared/api/client.spec.ts)、[契約](../tests/contracts/api.spec.ts) |
| 帳號、OTP、群組及成員 | 初綁與重綁、失效、身分限制、保留草稿、逾時與遲到回應 | [management.spec.ts](../tests/e2e/management.spec.ts) |
| 身分、站台、域名、IP、登入日誌及機器人 | 切站隔離、輪詢中止、操作確認、唯讀、空結果與重試 | [system.spec.ts](../tests/e2e/system.spec.ts) |
| 操作日誌 | 日期含結束日、已套用條件、第一頁及手機日期面板 | [operation-log.spec.ts](../tests/e2e/operation-log.spec.ts) |
| 版面、手機及離線預覽 | 各路由、選單收合、減少動畫、無外部請求 | [demo.spec.ts](../tests/e2e/demo.spec.ts) |

## 執行方式

先跑相關案例，以下兩行可分別使用。第一行只跑選定的單元測試，不會取代契約檢查。第二行用本機 Chrome 對正常入口攔截 API。

```powershell
npm exec -- vitest run src/features/accounts/model.spec.ts
npm exec -- playwright test tests/e2e/management.spec.ts --output=test-results/accounts-check
```

功能交付前的完整檢查如下。每個步驟都應確認成功才繼續。請用未使用過的輸出名稱。

```powershell
npm run check:format
npm run lint
npm test
npm run build
$runName = Get-Date -Format 'yyyyMMdd-HHmmss'
npm run test:e2e -- --output="test-results/run-$runName"
```

- `npm test` 先比對 OpenAPI 產生檔，再執行 Vitest，包含契約測試。只查契約可用 `npm run api:check`。兩者重疊的案例不要重複計數。若規格改動導致不一致，依 [開發指南](FEATURE_GUIDE.md#新增或修改-api) 查明後再產生。
- `npm run build` 包含 `npm run typecheck` 及 Vite 建置。確認退出碼及本次 `built in` 訊息，舊 `dist/` 留存不能證明本次成功。
- `npm run test:e2e` 先重建離線版再跑 Playwright。單獨執行 `demo.spec.ts` 前須先 `npm run demo`。一般測試使用 [backend.ts](../tests/e2e/backend.ts) 模擬，離線版使用 [demo/main.ts](../tests/demo/main.ts)。
- [Playwright 設定](../playwright.config.ts) 使用 Chrome、單一 worker 及 `127.0.0.1:43619`。不沿用既有服務。連接埠占用時先確認是否有其他測試在跑，不停止他人的程序。
- `--output` 隔離 Playwright 產物，但測試另將參考圖寫到固定的 `test-results/previews/`。如需保留舊圖，先另存。`npm run verify` 會使用預設輸出目錄，有既有產物時優先逐步執行上方指令。
- `check:format` 和 ESLint 不涵蓋這些 Markdown。改文件時另檢查相對連結、大小寫、圖片、標題錨點、程式片段來源及 `git diff --check`。應用程式測試不依賴 Markdown 排版。

## 應補的案例

以下為選案清單，依實際變更挑選。未執行的不可在交接中列為通過。

| 情境 | 驗收重點 |
| --- | --- |
| 成功及空狀態 | 寫入後重讀、刪除末頁最後一筆、搜尋零筆、改變每頁筆數 |
| 權限 | 隱藏時不查功能資料，唯讀不能寫入，可操作僅對授權目標。詳情與父頁一致 |
| API 失敗 | 401 與 403 分開處理。422 允許修正，5xx 不顯示內部訊息。逾時不自動重送寫入 |
| 連續操作 | 快速切換條件、群組或站台不套用舊結果。重複點擊只送出一次，離頁取消讀取及輪詢 |
| 桌機及窄螢幕 | 1440 × 900 檢查桌機，390 × 844 檢查手機，日期面板另查 320 × 620。表格可捲動，整頁不可橫向溢出 |
| 敏感資料 | 只用模擬值，不把密碼、OTP、圖片、Cookie 或密鑰寫入 fixture 呼叫紀錄、附件或 PR。讀取設定只回傳密鑰狀態 |

## 如何新增及回報測試

1. 純邏輯測試就近放 `*.spec.ts`。契約案例從 YAML 取得規格。若操作有前置狀態，如檢測進度或 OTP 確認，使用獨立 fixture 依序建立測試前提。
2. 在 [fixtures](../tests/fixtures) 模擬正常及異常回應。瀏覽器案例優先使用角色、標籤及可見文字定位。對同名的下拉選項及表單文字限定容器。用請求次數及可見結果驗證防重送，不只看成功提示。
3. 交付時列出執行版本、指令、通過與失敗、未驗證項目及影響。真實後端只在明確授權的測試環境驗收，更新 [整合紀錄](../../doc/INTEGRATION.md)。

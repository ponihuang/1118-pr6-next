# 主系統前端開發規範

本檔只適用於 `frontend/` 及其子目錄。以下相對路徑與指令都以這個目錄為準。不得把這些規範寫入倉庫根目錄、其他團隊或個人的全域設定。

## 開始修改前

- 先看 `git status -sb`、`git diff --stat -- <檔案>` 與相關測試，保留其他人未提交的工作。
- 依需求修改對應功能，維持既有 Vue 3、TypeScript、Element Plus、Pinia 與 SCSS 寫法。不要自行改變選單順序、欄位、操作流程或新增依賴。
- 介面沿用原版樣式，預設簡體中文。程式識別字用英文，開發說明用繁體中文。

## 新增或修改功能

1. 在 `src/features/<功能>/index.ts` 匯出 `pages`，用 `satisfies FeaturePage[]` 檢查型別。參考 `accounts` 與 `permissions`。只有登入、首頁和個人改密碼使用非選單入口。
2. 一般頁面用 `kind: 'menu'`，`key` 是後端選單代碼，由它產生路徑。設定 `title`、`order`、延遲載入的 `component`，僅在選單名稱與標題不同時設定 `label`。詳細頁放在父項的 `details`，沿用權限。由 `props` 挑選該頁需要的共用資料。
3. 頁面放在功能目錄，功能專用元件放 `components/`，狀態與頁面流程放 `composables/`，純業務規則放 `model.ts`。依實際需要建立檔案。
4. `src/app/` 整合路由、登入狀態、導覽和版面。只透過功能入口引用功能。功能間不直接匯入彼此內部實作。`src/shared/` 不依賴 app 或任何業務功能。
5. 優先使用 `shared/ui` 的 AppPage、AppTable、SearchForm、DateRangePicker、StatusBadge、FormDialog、PermissionButton、DeleteDialog 和 confirmAction。表格欄位內容用插槽組合。可共用的讀取、分頁和儲存流程放 `shared/composables/`。
6. 依授權顯示功能。唯讀時不可觸發寫入，未授權不可載入資料。前端按鈕限制不取代後端授權。日期選擇使用年月日，紀錄保留原始時間。

## API 與資料

- 以 `../doc/openapi.yaml` 為串接契約，`../doc/API.md` 為操作說明。規格有變動時先協調前後端，再執行 `npm run api:generate` 和 `npm run api:check`，一併檢查產生的 `src/shared/api/openapi.d.ts`、`endpoints.ts`。不要手動修改產生檔。
- 在功能的 `schema.ts` 匯出 `commands`，使用 `command(operationId, shape)` 對照 OpenAPI 的路徑、查詢及 JSON 欄位，並用 Zod 驗證實際值。共用導覽放在 `src/app/schema.ts`。在對應的 `api.ts` 呼叫 `request`，回應先用 `decode` 或 `parsePage` 驗證。不得在元件自行呼叫 Axios、fetch 或拼接 API 路徑。
- 主系統使用同來源 `/api/v1` 和伺服器管理的 HttpOnly Cookie。讀取支援 AbortSignal，避免逾時或遲到的回應覆蓋新資料。寫入防重複，逾時先核對結果。不要記錄登入憑證、密碼、OTP、密鑰或 QR 圖片。
- 模擬服務放 `tests/fixtures/`，離線預覽放 `tests/demo/`。正式入口不可引用測試資料。測試只依賴 OpenAPI 契約，不解析 Markdown 排版。

## 驗證

- 使用專案指定的 Node 版本與 npm。首次安裝執行 `npm ci`。純邏輯測試就近放在 `*.spec.ts`，API 文件對照在 `tests/contracts/`，瀏覽器操作在 `tests/e2e/`。
- 依變更執行 `npm run check:format`、`npm run lint`、`npm test`、`npm run build`。功能交付前執行 `npm run test:e2e -- --output=test-results/<本次名稱>`，指定獨立輸出目錄以保留其他測試產物。
- 介面變更核對桌機、窄螢幕、唯讀、空資料與錯誤狀態。只用模擬資料測試，除非已獲明確授權接入指定環境。說明實際通過和未驗證的範圍。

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

- 功能的 `schema.ts` 匯出 `commands`，以 `shared/api/command.ts` 的 `command` 與 Zod 定義送出欄位。共用導覽指令放 `src/app/schema.ts`。請求型別從 schema 推導，保留既有欄位名稱、數字或字串、空字串及省略欄位的差別。
- 在功能的 `api.ts` 或該功能的專用 API 檔呼叫 `request`。回應先經 `decode` 或 `parsePage` 驗證再使用。不得直接呼叫 Axios、fetch 或自行編碼 JDATA。新的介面先核對 API 文件，尚未確認的服務保持明確未接入狀態。
- 讀取支援 AbortSignal。避免遲到的回應覆蓋新資料。寫入避免重複送出，逾時先核對結果。不要記錄密碼、Token、OTP、密鑰或 QR 圖片。
- API 有異動時，核對倉庫的 `doc/API.md` 對應頁面與範例。測試資料放 `tests/fixtures/`，離線預覽放 `tests/demo/`。正式入口不可引用測試資料。

## 驗證

- 使用專案指定的 Node 版本與 npm。首次安裝執行 `npm ci`。純邏輯測試就近放在 `*.spec.ts`，API 文件對照在 `tests/contracts/`，瀏覽器操作在 `tests/e2e/`。
- 依變更執行 `npm run check:format`、`npm run lint`、`npm test`、`npm run build`。功能交付前執行 `npm run test:e2e -- --output=test-results/<本次名稱>`，指定獨立輸出目錄以保留其他測試產物。
- 介面變更核對桌機、窄螢幕、唯讀、空資料與錯誤狀態。只用模擬資料測試，除非已獲明確授權接入指定環境。說明實際通過和未驗證的範圍。

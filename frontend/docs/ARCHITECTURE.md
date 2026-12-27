# 主系統前端架構

先找功能入口，再沿著「頁面 → 行為 → API → 契約」閱讀。新增頁面、修改 API 與交付清單見 [功能開發指南](FEATURE_GUIDE.md)。

## 目錄及依賴方向

| 位置 | 負責 | 不放在這裡的內容 |
| --- | --- | --- |
| [src/app](../src/app) | 啟動、路由、工作階段、授權選單與共用版面 | 個別表單、欄位驗證及其他模組內部狀態 |
| [src/features](../src/features) | 以業務區分頁面、元件、流程、規則及資料轉換 | 直接引用其他功能內部檔案或 app store |
| [src/shared](../src/shared) | 無業務依賴的 API 基礎設施、型別、UI、樣式及通用流程 | 特定選單代碼或功能的請求流程 |
| [tests](../tests) | 模擬資料、離線入口、契約與瀏覽器驗證 | 正式入口依賴的程式 |

`app` 透過功能的 `index.ts` 載入公開入口。`app` 與各功能都可使用 `shared`。共享介面放在 [feature.ts](../src/shared/feature.ts)，路徑別名 `@/` 指向 `src/`。部分邊界由 [ESLint](../eslint.config.js) 檢查，新增跨層需求時先檢視資料所有權，再決定是否抽成共用模組。

## 從進站到顯示畫面

1. [main.ts](../src/main.ts) 呼叫 [createAdminApp](../src/app/create.ts)，將 Pinia 和 Vue Router 安裝到以 [AppShell](../src/app/layouts/AppShell.vue) 為根的應用程式。
2. [pages.ts](../src/app/pages.ts) 透過 `import.meta.glob` 讀取 `features/*/index.ts` 的具名匯出 `pages`。註冊資訊立即載入，頁面元件延遲載入。`kind: 'menu'` 以 `key` 產生路徑，依 `order` 排序。`details` 沿用父項權限，不建立第二個選單。重複路徑會報錯。
3. [router.ts](../src/app/router.ts) 對登入頁以外的路由執行 [session.check()](../src/app/session.ts)。舊查詢會中止。若必須先改密碼，不載入一般導覽。其餘情況依 [app/api.ts](../src/app/api.ts) 讀取授權系統，再查一次主系統選單。
4. [navigation.ts](../src/app/navigation.ts) 比對主系統、處理選單權限並組合切換網址。查詢失敗時清空可用導覽，顯示重試。未授權時由版面顯示無權限提示，不掛載功能頁。
5. `AppShell` 以 `route.fullPath` 作為頁面 key。更換群組等查詢參數會重新建立頁面，舊頁須在卸載時停止輪詢及取消讀取。`writable` 由版面傳入，其餘資料只透過入口的 `props(context)` 挑選。
6. 一般網站使用 History 路由，直接開啟離線檔案使用 Hash 路由。未知路徑回到首頁。網站直接重整深層網址時，伺服器須能將應用路由送回入口，同時保留 API 的正常回應。

## 頁面索引

現有 7 個功能模組、9 個主選單、3 個非選單入口及 1 個詳情頁。表中為瀏覽器路徑，API 路徑另查 [共用操作說明](../../doc/API.md)。

| 功能入口 | 路徑 | 首先查看 |
| --- | --- | --- |
| [identity](../src/features/identity/index.ts) | `/login`、`/`、`/change_password`、`/modify_super_password` | 登入、首頁與兩種改密碼模式，最後一項是選單頁 |
| [domains](../src/features/domains/index.ts) | `/domain_setup` | 完整列表、本機篩選、憑證與檢測任務 |
| [accounts](../src/features/accounts/index.ts) | `/admin_setup` | 帳號 CRUD、本人綁定與重綁 |
| [permissions](../src/features/permissions/index.ts) | `/page_setup`、`/page_setup_content` | 群組清單、權限樹與成員。詳情 query 使用 `uuid`、`name` |
| [settings](../src/features/settings/index.ts) | `/param_setup` | 站台選擇與兩張獨立表單 |
| [whitelist](../src/features/whitelist/index.ts) | `/whiteip_list` | 開關、批次勾選與已刪除紀錄 |
| [monitoring](../src/features/monitoring/index.ts) | `/login_info`、`/operationLog`、`/robot_connect_status` | 登入、操作紀錄與狀態輪詢。保留 `operationLog` 的大小寫 |

## 資料如何流動

```text
doc/openapi.yaml
    → scripts/openapi.mjs → openapi.d.ts（編譯用型別）與 endpoints.ts（執行用端點表）

頁面或 composable
    → 功能 api.ts → request(command, fields, signal)
    → buildRequest 依 schema.ts 驗證輸入、套用端點表 → Axios
    ← request 核對 HTTP 成功狀態、解析 data 或 204
    ← 功能 api.ts 以 decode / parsePage 驗證回應並轉換為畫面資料
```

- [command.ts](../src/shared/api/command.ts) 依產生型別約束輸入，Zod 驗證實際收到的值。型別通過不代表網路回應正確。[client.ts](../src/shared/api/client.ts) 將路徑參數取出後，GET 其餘欄位置於 query，其他方法有剩餘欄位才送 JSON。若新契約要在寫入操作同時使用 query 與 body，先評估共用 client 的能力。
- 請求逾時上限為 20 秒。受保護的 401 觸發登入導向，403 顯示無權限。可公開的 API 錯誤交給 `errorText`。寫入結果不確定時先查證，避免重送。
- 正式入口不載入 fixtures。[離線版](../tests/demo/main.ts) 以 Axios adapter 回應。[端對端測試](../tests/e2e/backend.ts) 在瀏覽器攔截 API。兩者共用 [模擬服務](../tests/fixtures/index.ts)，都不能證明後端已完成。

## 狀態應該放在哪裡

| 資料生命週期 | 選擇 | 使用注意 |
| --- | --- | --- |
| 跨頁登入及導覽 | [session store](../src/app/session.ts) | 僅保存畫面所需身分與授權，不保存密碼或 Cookie |
| 單一查詢 | [useResource](../src/shared/composables/useResource.ts) | 掛載時載入。刷新失敗保留上次資料，切換目標時要核對識別碼，避免舊資料可編輯 |
| 伺服器分頁 | [usePagedList](../src/shared/composables/usePagedList.ts) | `refresh(page, size)`，新請求中止舊請求，超出末頁會更正頁碼 |
| 已取得完整清單 | [useLocalPage](../src/shared/composables/useLocalPage.ts) | 先篩選再分頁，不把後端的一頁當全部資料 |
| 寫入中、錯誤與成功提示 | [useSave](../src/shared/composables/useSave.ts) | 同一實例防重複送出，獨立表單用獨立實例，跨表單限制由頁面協調 |
| 跨分頁草稿、非同步任務 | [權限編輯](../src/features/permissions/composables/usePermissionEditor.ts)、[域名檢測](../src/features/domains/composables/useDomainCheck.ts) | 功能內 composable 管理目標、草稿、離開確認與清理 |
| 表單輸入、彈窗或當頁篩選 | 頁面或功能元件的 `ref`、`computed` | 離頁清除敏感輸入，不放入持久化儲存或網址 |

## 架構決策索引

[0001 技術選型](decisions/0001-vue3-typescript.md) · [0002 功能分層](decisions/0002-feature-based-architecture.md) · [0003 UI 元件](decisions/0003-element-plus-ui.md) · [0004 狀態管理](decisions/0004-state-management.md)

技術替換、依賴方向或共用狀態責任改變時，在本目錄的 `decisions/` 新增紀錄並更新索引。跨團隊的契約與登入決策見 [共用文件入口](../../doc/README.md)。

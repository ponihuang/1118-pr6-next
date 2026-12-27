# 功能開發指南

開始前讀 [AGENTS.md](../AGENTS.md)。先找相同資料流的現有功能，沿用已驗證的寫法。只改一個欄位時不必建立整套新目錄。

## 從哪裡開始

| 需求 | 參考程式 | 最容易漏掉的條件 |
| --- | --- | --- |
| 清單、新增或編輯 | [帳號清單](../src/features/accounts/AccountList.vue)、[欄位轉換](../src/features/accounts/model.ts) | 新增和修改的可送欄位不同，不直接送整列資料 |
| 搜尋及翻頁 | [操作日誌](../src/features/monitoring/LogPage.vue)、[查詢轉換](../src/features/monitoring/operationLog.ts) | 先保存已套用條件，再從第 1 頁查詢 |
| 權限樹與成員 | [權限編輯](../src/features/permissions/composables/usePermissionEditor.ts)、[群組 API](../src/features/permissions/api.ts) | 成員儲存後只同步成員，不丟掉未存權限 |
| 批次操作 | [白名單](../src/features/whitelist/WhitelistPage.vue) | 換篩選或頁籤時清空勾選，只確認本次目標 |
| 長時間任務 | [檢測流程](../src/features/domains/composables/useDomainCheck.ts) | 建立和查進度分離，重試保留任務編號 |
| 多目標設定 | [網站設定](../src/features/settings/SiteSettings.vue) | 切換後取消舊讀取，回應必須對應所選目標 |
| 登入與個人設定 | [登入頁](../src/features/identity/LoginPage.vue)、[密碼頁](../src/features/identity/PasswordPage.vue) | 強制改密碼與一般登入的導向不同 |

## 新增選單頁

以下用已存在的域名管理示範。實作新功能時換成已確認的選單代碼與順序，不要重複註冊範例。

1. 確認 [業務規則](../../doc/BUSINESS_RULES.md)、[授權](../../doc/PERMISSIONS.md) 和 [整合狀態](../../doc/INTEGRATION.md)。列出此次可以讀寫的對象、失敗行為及明確排除項目。
2. 在 `src/features/<功能>/` 以 `index.ts` 公開頁面。主畫面用 Vue 單檔元件。只有需要時才增加 `components/`、`composables/`、`model.ts` 和對應測試。API 與結構驗證分別放 `api.ts`、`schema.ts`。
3. 以 [FeaturePage](../src/shared/feature.ts) 宣告，`key` 不含前導斜線，`title` 顯示於頁面，`label` 只在選單文字不同時提供。`writable` 由版面注入。`props` 只挑該頁所需資料。

```ts
import type { FeaturePage } from '@/shared/feature'

export const pages = [
  {
    kind: 'menu',
    key: 'domain_setup',
    order: 10,
    title: '域名管理',
    component: () => import('./DomainPage.vue'),
    props: ({ systems }) => ({ systems }),
  },
] satisfies FeaturePage[]
```

4. 路由會自動發現入口，不需再手動加到 router、側欄或操作日誌選項。詳情頁用父項 `details`，參考 [群組入口](../src/features/permissions/index.ts)。新增獨立權限則須先確認後端選單。不能用 `personal` 避開授權。
5. 在 [模擬服務](../tests/fixtures/index.ts) 的選單回應加入授權案例，再檢查隱藏、唯讀、可操作及直接輸入網址的行為。模擬選單只能用於測試。
6. 按 [UI 規範](UI_GUIDE.md) 組合畫面。寫入入口及送出流程都要考慮唯讀、重複提交和操作對象變更。離頁清除計時器、舊請求與敏感輸入。

## 新增或修改 API

1. 從 [OpenAPI](../../doc/openapi.yaml) 找 `operationId` 及使用的共用結構。先確認是否已有操作能滿足需求。規格變動先協調相容性及影響，避免在前端私自加入欄位或自行猜測預設值。
2. 規格獲確認後，從 `frontend/` 執行以下指令。若產生檔已有他人工作，先協調。不要直接編輯或挑選某一側的產生檔。

```powershell
git diff --stat -- src/shared/api/openapi.d.ts src/shared/api/endpoints.ts
npm run api:generate
git diff -- src/shared/api/openapi.d.ts src/shared/api/endpoints.ts
```

3. 在功能 `schema.ts` 匯出具名 `commands`。操作名稱要與 YAML 一致，路徑、查詢與本文欄位的必填性要吻合。共用導覽放 `src/app/schema.ts`。回應先以 Zod 驗證，再轉成畫面所需欄位。
4. 依 [帳號 API](../src/features/accounts/api.ts) 的現有模式串接。下例只摘錄列表部分，`accountRow` 由同一功能的 schema 定義。

```ts
// schema.ts
import { command, pageFields } from '@/shared/api/command'
export const commands = { list: command('listAccounts', pageFields) }
```

```ts
// api.ts
import { request } from '@/shared/api/client'
import { pageParams, parsePage } from '@/shared/api/page'
import { accountRow, commands } from './schema'

export async function getAccounts(page: number, signal: AbortSignal, size: number) {
  const data = await request(commands.list, pageParams(page, size), signal)
  return parsePage(data, accountRow)
}
```

5. 一般回應使用 `decode`，分頁回應使用 `parsePage`。`204` 沒有本文。若同一操作有不同成功狀態，確認每種情況能從現有 client 取得足夠的資料。元件不自行組 URL 或呼叫 Axios。
6. 更新 fixtures、範例、必要的前置狀態及錯誤案例。契約測試會對每個操作使用獨立模擬服務，像 OTP 確認、進度查詢需先建立待確認綁定或任務。先執行 `npm run api:check`，再依 [測試指南](TESTING.md) 補行為驗證。

## 提交前逐項核對

- [ ] 只修改需求涉及的檔案。確認新增的功能代碼唯一，選單順序、頁面標題及授權範圍正確。
- [ ] 受影響的輸入、回應驗證、模擬服務與測試已同步。必要時檢查產生檔的實際差異。
- [ ] 驗證成功、空資料、唯讀及失敗流程。測試報告分開標示模擬與實際整合。
- [ ] 依 [文件索引](../AGENTS.md) 同步受影響的主要來源。新增或移除頁面時也核對頁面索引、手機路由測試、權限表和整合進度。
- [ ] 交接時附上 Issue、變更行為、驗證指令與結果、未定事項，列出需其他團隊配合的操作與版本。

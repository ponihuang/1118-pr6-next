# 主系統前後端整合進度

基準為 [PR #6](https://github.com/ponihuang/1118-pr6-next/pull/6) 合併版本 `8a7e0dd`，與 `frontend` 的 `90becb2` 內容相同。契約見 [OpenAPI 1.1.0](openapi.yaml)，基底為 `/api/v1`。以下是對應該版本的驗證紀錄，不能推論其他環境已部署。

## 交付狀態

每列以 `operationId` 對照契約。**已接**表示前端已有呼叫流程。**模擬通過**表示該操作的請求與模擬成功回應通過契約測試，不代表所有分支均有瀏覽器測試。**待確認**表示尚未取得後端實作證據。**未驗證**表示尚未在雙方指定環境對接。

| 功能 | 契約中的操作 | 前端 | 模擬服務 | 後端實作 | 實際整合 |
| --- | --- | --- | --- | --- | --- |
| 登入與工作階段 | `getSourceIp`、`login`、`getSession`、`logout` | 已接 | 模擬通過 | 待確認 | 未驗證 |
| 系統與選單 | `listSystems`、`getMenu`、`getServerTime` | 已接 | 模擬通過 | 待確認 | 未驗證 |
| 首頁及密碼 | `getDashboard`、`changePassword`、`changeSuperPassword` | 已接 | 模擬通過 | 待確認 | 未驗證 |
| 帳號管理 | `listAccounts`、`createAccount`、`updateAccount`、`deleteAccount` | 已接 | 模擬通過 | 待確認 | 未驗證 |
| 本人 OTP | `beginOtpEnrollment`、`getOwnQr`、`confirmOtpEnrollment` | 已接 | 模擬通過 | 待確認 | 未驗證 |
| 群組與授權 | `listGroups`、`createGroup`、`deleteGroup`、`getGroup`、`replacePermissions`、`replaceMembers` | 已接 | 模擬通過 | 待確認 | 未驗證 |
| 域名與憑證 | `listDomains`、`createDomain`、`updateDomain`、`configureCertificate` | 已接 | 模擬通過 | 待確認 | 未驗證 |
| 域名檢測 | `checkDomains`、`getDomainCheck` | 已接 | 模擬通過 | 待確認 | 未驗證 |
| 網站設定 | `listSites`、`updateFrontend`、`getSiteSettings`、`updateSiteSettings` | 已接 | 模擬通過 | 待確認 | 未驗證 |
| IP 白名單 | `listIps`、`createIp`、`getIpStatus`、`setIpStatus`、`updateIp`、`removeIps` | 已接 | 模擬通過 | 待確認 | 未驗證 |
| 登入日誌 | `listLoginLogs` | 已接 | 模擬通過 | 待確認 | 未驗證 |
| 操作日誌 | `listOperationLogs` | 已接 | 模擬通過 | 待確認 | 未驗證 |
| 機器人狀態 | `listRobots` | 已接 | 模擬通過 | 待確認 | 未驗證 |

## 驗證紀錄

| 日期 | 版本與環境 | 證據 | 未涵蓋項目 |
| --- | --- | --- | --- |
| 2026-12-27 | `90becb2`、契約 1.1.0，本機模擬服務與 Chrome | [契約測試](../frontend/tests/contracts/api.spec.ts) 48 項通過，涵蓋 42 個操作。另有 [27 項瀏覽器測試](../frontend/tests/e2e) 通過 | 未連接真實服務，未驗證持久化、實際授權、驗證器及背景工作 |

## 建議的對接順序

1. **環境及登入**　記錄兩端提交、契約版本及測試環境代號。確認同來源路徑、伺服器工作階段、強制改密碼、登出及失效導向。確認請求到達指定測試服務，停用測試攔截的做法是使用正常應用入口，保留正式認證流程。
2. **導覽與授權**　先讓測試帳號取得主系統及選單。依 [權限矩陣](PERMISSIONS.md#功能矩陣) 對照隱藏、唯讀、可操作及不同資料範圍。缺選單時先釐清主系統識別與授權。
3. **讀取與分頁**　驗證有資料、空結果、最後一頁、日期邊界、主系統範圍與失敗後的狀態。比較欄位型別、HTTP 狀態及錯誤格式。
4. **有副作用的操作**　限指定測試環境與可復原資料。逐筆確認寫入後重讀，特別驗證群組與成員獨立儲存、站台隔離、密鑰保留、OTP 替換與任務重查。涉及憑證、存取限制及帳號刪除時先確認測試範圍與還原方式。
5. **完成及回歸**　對照 [串接驗收](API.md#串接驗收)，附通過與失敗案例。只有取得指定版本的實際結果才改為「已驗證」。若部分操作通過，拆列或逐項記錄，避免整組誤標完成。

## 如何接續更新

- 後端提供對應提交或 PR 後，先改後端欄。若實際驗收失敗，在整合欄標「阻塞」並連結 Issue，記錄預期、實際結果與待處理端。契約或行為再變更時受影響列改「待複驗」，保留舊版證據。
- 同一變更補上驗證紀錄。只附經遮蔽的錯誤代碼及必要欄位，不貼帳密、Cookie、OTP 圖片、密鑰或原始請求紀錄。
- 下列格式可直接用於 PR 或測試交接。

```text
功能與 operationId
契約版本、前端提交、後端提交、環境代號與日期
案例前提（角色、授權、站台與測試資料類型）
操作、預期行為、實際結果及寫入後重讀
通過、阻塞或待複驗，附證據或 Issue 連結
未驗證範圍與後續負責端
```

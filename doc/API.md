# PR6 主系統 REST API v1

[OpenAPI 3.1 規格](./openapi.yaml) 是前後端共用的串接契約。這份說明依 13 個畫面整理 32 條路徑、42 個操作，供開發與驗收查閱。欄位型別、必填條件、範例、HTTP 狀態和 `operationId` 以 YAML 為準。

**實作狀態**　前端與模擬服務已切換至 v1，後端待同步實作。這次變更不向下相容，沒有舊單一入口、表單封裝或失敗後自動切換舊版的機制。前端與後端需協調上線，切換時須重新登入。

## 如何閱讀與維護

- 可將 `openapi.yaml` 直接匯入支援 OpenAPI 3.1 的本機文件工具。展開 `paths` 查詢方法與參數，`components.schemas` 查詢共用的請求與回應欄位。規格不含正式主機、真實憑證或測試帳密。
- 修改 API 時先協調規格，維持 `operationId` 唯一且穩定。前端、後端可以各自實作。若只是重排這份說明或搬移原始碼，不必變更契約。
- 本文只說明資料流與容易誤解的業務規則。前端型別與端點表由 YAML 產生。測試不解析 Markdown，也不要求文件保留前端原始碼的檔案路徑。

## 通訊與登入

所有路徑使用同來源基底 `/api/v1`。下表省略基底。GET 使用路徑與查詢字串，路徑參數不重複放入查詢或本文，含本文的寫入使用 `Content-Type: application/json`。字串採 UTF-8，密碼與 OTP 不進入網址。每個寫入請求包含 `X-Requested-With: XMLHttpRequest`，後端須驗證來源與標頭，拒絕不受信任的跨來源寫入。

1. 登入頁先呼叫 `GET /auth/ip` 顯示來源 IP，再呼叫 `POST /auth/session`。這兩項可匿名使用。帳號與 OTP 去除首尾空白，密碼保留原值，OTP 保留前導零。未填 OTP 時送空字串。
2. 登入成功回傳 `200` 與 `data.username`、`data.level`、`data.mustChangePassword`。後端建立新的工作階段，設定 `pr6_session` Cookie，使用 `HttpOnly`、`Secure`、`SameSite=Lax` 和 `Path=/api/v1`。前端不自行保存登入憑證。工作階段與 OTP 圖片使用 `Cache-Control: no-store`。
3. 進入受保護頁面前用 `GET /auth/session` 取得目前使用者。強制改密碼時略過選單，只能改密碼或登出，後端也必須執行相同限制。改密碼成功後，後續讀取工作階段應回傳 `mustChangePassword: false`。
4. 登出使用 `DELETE /auth/session`。後端撤銷工作階段並以相同 Cookie 名稱與路徑設定 `Max-Age=0`，回傳 `204`。前端確認成功才清空畫面狀態。

```http
POST /api/v1/auth/session HTTP/1.1
Content-Type: application/json
X-Requested-With: XMLHttpRequest

{"username":"demo.user","password":"<登入密碼>","otp":""}
```

```json
{"data":{"username":"demo.user","level":"99","mustChangePassword":false}}
```

### 成功與錯誤

| HTTP 狀態 | 規則 |
| --- | --- |
| 200 | 成功，從 `data` 讀取物件或陣列。 |
| 201 | 新增帳號、群組、域名或 IP 成功，回傳 `{"data":{"id":"101"}}`。群組回傳的 `id` 是該群組 UUID。建立待確認的 OTP 綁定時另回傳 `expiresAt`。 |
| 202 | 接受域名檢測，回傳 `data.id`、`status`、`completed`、`total`。 |
| 204 | 操作完成，沒有本文。前端依頁面需求重新讀取。 |
| 401 | 登入失敗或工作階段失效。匿名請求留在登入頁，受保護請求導回登入。 |
| 403 | 無操作權限或來源不符。後端須自行驗證使用者與資料範圍。 |
| 404、409、410、422、429 | 目標不存在、資料衝突、待確認綁定失效、參數不符或請求過多。`error.message` 使用可公開的簡體中文。 |
| 5xx、連線錯誤、逾時 | 前端顯示一般錯誤。等待上限 20 秒，寫入逾時先重讀狀態，避免重複執行。 |

```json
{"error":{"code":"FORBIDDEN","message":"没有操作权限"}}
```

## 頁面與操作對照

### 共用導覽與本人設定

| 畫面 | HTTP 操作 | 使用時機 |
| --- | --- | --- |
| 登入 `/login` | `GET /auth/ip`、`POST /auth/session` | 顯示來源 IP，驗證帳號、密碼及 OTP。 |
| 共用登入狀態 | `GET /auth/session`、`DELETE /auth/session` | 路由驗證與登出。 |
| 主選單 | `GET /systems`、`GET /systems/{systemId}/menu` | 取授權系統，使用主系統 UUID 讀取選單。 |
| 側欄時間 | `GET /server-time` | `unixTime` 為秒，`zone` 是顯示名稱。 |
| 首頁 `/` | `GET /dashboard` | `majorError` 為空時不顯示告警。 |
| 修改密碼 `/change_password` | `PUT /me/password` | 同時支援本人與強制改密碼。確認欄只在前端比對。 |
| 超級密碼 `/modify_super_password` | `PUT /me/super-password` | 核對本人登入密碼及舊超級密碼。 |

主系統優先以 `VITE_SYSTEM_UUID` 識別。未指定時由 `englishName` 或 `indexUrl` 中的 `system_setting` 路徑段識別，必須唯一。`sidebar[].children[].url` 對應選單代碼，`level` 使用字串 `"0"` 隱藏、`"1"` 唯讀、`"2"` 可操作。省略時唯讀，未知值不顯示。群組詳情沿用群組列表權限。

### 帳號與群組

| 畫面 | HTTP 操作 | 使用時機 |
| --- | --- | --- |
| 帳號管理 `/admin_setup` | `GET /accounts`、`POST /accounts` | 分頁與新增。新增可選等級 `"0"` 子帳號、`"99"` 一般管理員。 |
| 編輯及刪除帳號 | `PATCH /accounts/{id}`、`DELETE /accounts/{id}` | 更新只送 `name`、`active`、`otpEnabled`、`robot`，不得重設其他權限或密碼。 |
| 本人 OTP 綁定與重綁 | `POST /me/otp/enrollments` | 本人密碼 `password` 必填，已綁定時另須驗證原驗證器的 `currentOtp`。成功回傳待確認的 `id` 與 `expiresAt`。 |
| 讀取新 QR 圖片 | `GET /me/otp/qr-code?enrollmentId=…` | 限同一工作階段的本人取得待確認圖片。禁止讀取既有種子。 |
| 確認新 OTP | `POST /me/otp/enrollments/{enrollmentId}/confirm` | 本文只傳新驗證器的 `otp`，六位數字字串。驗證成功回 `204`，重新讀取帳號清單。 |
| 權限管理 `/page_setup` | `GET /groups`、`POST /groups`、`DELETE /groups/{groupId}` | 列表、新增與刪除，`groupId` 使用群組的 `uuid`。 |
| 群組權限 `/page_setup_content` | `GET /groups/{groupId}` | 權限樹及成員名單。畫面網址的 `name` 不用送到 API。 |
| 權限儲存 | `PUT /groups/{groupId}/permissions` | 只送完整 `permissions` 樹，保留節點識別欄及跨頁草稿。 |
| 成員儲存 | `PUT /groups/{groupId}/members` | 以 `memberIds` 取代完整成員 UUID 陣列，空陣列代表清空。 |

權限子項一致時父層使用相同層級，不一致時父層送空字串。沒有子項的功能必須有明確權限。`availableMembers` 與 `members` 應成對提供，UUID 不得重複，名單不可用時仍可讀取權限樹。更新成員若回 `200` 應附兩組名單，若回 `204`，前端重新讀取詳情且保留未儲存的權限草稿。

### OTP 驗收條件

- 帳號清單的 `otpEnabled` 代表登入是否要求 OTP，`otpBound` 代表是否已有綁定。修改帳號不得改寫綁定狀態。入口只提供給具寫入權限的本人，三個操作皆由伺服器驗證本人、工作階段和權限。
- 重新綁定不限次數。每次產生新的短效待確認綁定，前一個待確認編號立即失效。原驗證器在取消、逾期或新碼驗證失敗時仍有效。成功時須在同一次交易內檢查目前綁定版本、替換種子並消耗待確認編號，防止重送與並行覆寫。登出時撤銷待確認綁定。
- `enrollmentId` 只供定位，不能當成授權憑證。後端設定有效期限及嘗試次數上限。失效回 `410`，驗證碼錯誤回 `422`，超過限制回 `429`。遺失舊驗證器時不可略過驗證。密碼、OTP、種子、圖片與密鑰不得進入日誌。圖片和待確認回應均禁止快取。關閉視窗清除輸入與圖片。

### 域名、網站及 IP

| 畫面 | HTTP 操作 | 使用時機 |
| --- | --- | --- |
| 域名管理 `/domain_setup` | `GET /domains`、`POST /domains`、`PUT /domains/{id}` | 讀取授權域名、新增、完整更新。用途為 `frontend`、`backend`、`api`。 |
| 域名檢測 | `POST /domains/checks`、`GET /domains/checks/{checkId}/progress` | 建立時不帶本文。`202` 回傳任務，使用 `data.id` 查詢進度，成功後重讀列表。 |
| 配置憑證 | `PUT /domains/{id}/certificate` | 不帶本文，配置後重新讀取 `certificate` 狀態。 |
| 網站設定 `/param_setup` | `GET /settings/frontends`、`PATCH /settings/frontend` | 清單每筆含唯一 `siteId`、`name` 及 `disabled`。寫入必傳 `siteId` 和 `disabled`，`true` 代表關閉前台。 |
| 時區與機器人密鑰 | `GET /settings/site?siteId=…`、`PATCH /settings/site` | 讀取回傳 `siteId`、`disabled`、`timeZone`、`timeZoneLocked` 和 `robotKeyConfigured`。寫入必傳 `siteId`、`timeZone`。`robotKey` 只在更換時傳送，省略保留原值，回應不可包含密鑰。 |
| IP 白名單 `/whiteip_list` | `GET /ip-allowlist`、`POST /ip-allowlist` | `deleted` 必填，省略 `enabled` 表示全部狀態。新增支援 IPv4、IPv6。 |
| 白名單總開關 | `GET /ip-allowlist/status`、`PUT /ip-allowlist/status` | 讀取或設定 `enabled` 布林值。 |
| 單筆開關、刪除 | `PATCH /ip-allowlist/{id}`、`POST /ip-allowlist/batch-delete` | 單筆開關只送 `enabled`。單筆及批次刪除均送非空 `ids` 陣列。 |

單站自動選取，多站先選擇再讀取。後端逐站檢查權限，禁止把無效或缺少的 `siteId` 套到預設站台。切換站台時取消前一次讀取，清空未送出的密鑰。`robotKeyConfigured` 只表示有無設定，不可回傳遮罩或原值。前台開關與時區分開儲存。

域名任務按 `queued`、`running` 至 `succeeded` 或 `failed` 更新。`completed` 不可超過 `total`，成功時兩者相等。同一授權範圍只保留一個執行中的任務，重複建立須回傳原任務。前端每次收到回應後間隔一秒再查，最多連續查詢 120 次。查詢中斷或達上限後可手動繼續查詢同一任務。離開頁面停止輪詢。任務完成表示結果可讀取，個別域名仍可能異常。

域名不含協定或路徑，可帶開頭 `*.` 或連接埠 1 到 65535。列表採前端篩選與分頁。檢測狀態為 `unchecked`、`ok`、`error`。時區代碼 `"1"` 至 `"4"` 依序為美東、北京、巴西與越南。時區鎖定後只可傳原時區。

### 日誌與監控

| 畫面 | HTTP 操作 | 回傳範圍 |
| --- | --- | --- |
| 登入日誌 `/login_info` | `GET /logs/logins` | 伺服器先排除登出事件，才計算總數與分頁。 |
| 操作日誌 `/operationLog` | `GET /logs/operations` | 伺服器只取主系統資料。不接受子系統、權限層級或系統識別參數。 |
| 機器人狀態 `/robot_connect_status` | `GET /robots` | `online` 為布林值。前端預設每 15 秒更新，可停止或切換頻率。 |

帳號、群組、兩種日誌統一使用 `page` 與 `pageSize`，兩者皆為整數。頁碼從 1 起，單頁最多 1000 筆。登入日誌預設每頁 10 筆，其他三頁預設 25 筆。`total` 為篩選後、分頁前的總數。空清單也必須傳回 `items: []`。

```http
GET /api/v1/logs/operations?page=1&pageSize=25&startDate=2026-12-24&endDate=2026-12-24&action=2 HTTP/1.1
```

```json
{
  "data": {
    "total": 1,
    "items": [{
      "id": "1032",
      "createdAt": "2026-12-24 15:18:05",
      "username": "demo.user",
      "ip": "192.0.2.12",
      "menu": "帐号管理",
      "action": "2",
      "changes": [
        {"label": "管理员帐号", "before": "demo.user"},
        {"label": "启用状态", "before": "停用", "after": "启用", "kind": "1"}
      ]
    }]
  }
}
```

日期只送 `YYYY-MM-DD`，依站台時區包含起迄日。後端可使用「起日零時以上、迄日次日零時以前」避免遺漏最後一秒的事件。其他可選條件為 `username`、`ip`、`menuId`、`action`。未設定的條件省略。動作 `"1"`、`"2"`、`"3"` 依序為新增、修改、刪除。`changes` 第一項為操作目標，修改動作的後續項目可提供異動前後值。敏感資料必須在伺服器端遮蔽。

## 串接驗收

- 核對登入、登出、工作階段逾期、強制改密碼，以及直接存取未授權資源。驗證跨站台隔離及唯讀帳號無法寫入。
- 分開驗證權限樹與成員寫入。確認同日查詢的邊界、登入日誌筆數、主系統範圍及各清單空結果。
- 核對 OTP 初綁、重綁、錯碼、逾期與重送。模擬服務只驗證格式與流程，真實驗證器、伺服器授權和併發交易須另做整合測試。驗證域名任務失敗、重試及完成後的列表，憑證配置維持同步。
- 本機模擬檢查可在 `frontend/` 執行 `npm run api:generate` 及 `npm run api:check`。這兩項無法證明正式後端已實作，仍需使用測試環境做雙方串接驗收。

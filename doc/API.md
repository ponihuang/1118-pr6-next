# PR6 主系統 REST API v1

[OpenAPI 3.1 規格](./openapi.yaml) 是前後端共用的串接契約。這份說明依 13 個畫面整理 29 條路徑、39 個操作，供開發與驗收查閱。欄位型別、必填條件、範例、HTTP 狀態和 `operationId` 以 YAML 為準。

**實作狀態**　前端與模擬服務已切換至 v1，後端待同步實作。這次變更不向下相容，沒有舊單一入口、表單封裝或失敗後自動切換舊版的機制。前端與後端需協調上線，切換時須重新登入。

## 如何閱讀與維護

- 可將 `openapi.yaml` 直接匯入支援 OpenAPI 3.1 的本機文件工具。展開 `paths` 查詢方法與參數，`components.schemas` 查詢共用的請求與回應欄位。規格不含正式主機、真實憑證或測試帳密。
- 修改 API 時先協調規格，維持 `operationId` 唯一且穩定。前端、後端可以各自實作。若只是重排這份說明或搬移原始碼，不必變更契約。
- 本文只說明資料流與容易誤解的業務規則。前端型別與端點表由 YAML 產生。測試不解析 Markdown，也不要求文件保留前端原始碼的檔案路徑。

## 通訊與登入

所有路徑使用同來源基底 `/api/v1`。下表省略基底。GET 使用路徑與查詢字串，識別碼只放在相應的路徑段，含本文的寫入使用 `Content-Type: application/json`。字串採 UTF-8，密碼與 OTP 不進入網址。每個寫入請求包含 `X-Requested-With: XMLHttpRequest`，後端須驗證來源與標頭，拒絕不受信任的跨來源寫入。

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
| 201 | 新增帳號、群組、域名或 IP 成功，回傳 `{"data":{"id":"101"}}`。群組回傳的 `id` 是該群組 UUID。 |
| 204 | 操作完成，沒有本文。前端依頁面需求重新讀取。 |
| 401 | 登入失敗或工作階段失效。匿名請求留在登入頁，受保護請求導回登入。 |
| 403 | 無操作權限或來源不符。後端須自行驗證使用者與資料範圍。 |
| 404、409、422 | 目標不存在、資料衝突或參數不符。`error.message` 使用可公開的簡體中文。 |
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
| 本人 OTP 圖片 | `GET /me/otp/qr-code` | 伺服器依工作階段識別本人。帳號清單不回傳圖片。讀取不得覆蓋現有綁定，關閉彈窗後清除圖片。 |
| 權限管理 `/page_setup` | `GET /groups`、`POST /groups`、`DELETE /groups/{groupId}` | 列表、新增與刪除，`groupId` 使用群組的 `uuid`。 |
| 群組權限 `/page_setup_content` | `GET /groups/{groupId}` | 權限樹及成員名單。畫面網址的 `name` 不用送到 API。 |
| 權限儲存 | `PUT /groups/{groupId}/permissions` | 只送完整 `permissions` 樹，保留節點識別欄及跨頁草稿。 |
| 成員儲存 | `PUT /groups/{groupId}/members` | 以 `memberIds` 取代完整成員 UUID 陣列，空陣列代表清空。 |

權限子項一致時父層使用相同層級，不一致時父層送空字串。沒有子項的功能必須有明確權限。`availableMembers` 與 `members` 應成對提供，UUID 不得重複，名單不可用時仍可讀取權限樹。更新成員若回 `200` 應附兩組名單，若回 `204`，前端重新讀取詳情且保留未儲存的權限草稿。

### 域名、網站及 IP

| 畫面 | HTTP 操作 | 使用時機 |
| --- | --- | --- |
| 域名管理 `/domain_setup` | `GET /domains`、`POST /domains`、`PUT /domains/{id}` | 讀取授權域名、新增、完整更新。用途為 `frontend`、`backend`、`api`。 |
| 域名檢測 | `POST /domains/checks` | 不帶本文，檢測所有授權域名。完成後回 `204`，前端重讀列表。 |
| 配置憑證 | `PUT /domains/{id}/certificate` | 不帶本文，配置後重新讀取 `certificate` 狀態。 |
| 網站設定 `/param_setup` | `GET /settings/frontends`、`PATCH /settings/frontend` | `disabled: true` 代表關閉前台。多站且目標不明時禁止寫入。 |
| 時區與機器人密鑰 | `GET /settings/site`、`PATCH /settings/site` | `timeZoneLocked` 決定是否可選時區。`robotKey` 只在更換時傳送，省略保留原值，回應不可包含密鑰。 |
| IP 白名單 `/whiteip_list` | `GET /ip-allowlist`、`POST /ip-allowlist` | `deleted` 必填，省略 `enabled` 表示全部狀態。新增支援 IPv4、IPv6。 |
| 白名單總開關 | `GET /ip-allowlist/status`、`PUT /ip-allowlist/status` | 讀取或設定 `enabled` 布林值。 |
| 單筆開關、刪除 | `PATCH /ip-allowlist/{id}`、`POST /ip-allowlist/batch-delete` | 單筆開關只送 `enabled`。單筆及批次刪除均送非空 `ids` 陣列。 |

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

- 核對登入、登出、工作階段逾期、強制改密碼，以及直接存取未授權資源。驗證多站限制與唯讀帳號無法寫入。
- 分開驗證權限樹與成員寫入。確認同日查詢的邊界、登入日誌筆數、主系統範圍及各清單空結果。
- 目前域名檢測與憑證配置按同步完成設計。若後端需要背景作業，上線前先協調 `202` 與任務狀態契約。本人 OTP 讀取不含重新綁定或重設程序。
- 本機模擬檢查可在 `frontend/` 執行 `npm run api:generate` 及 `npm run api:check`。這兩項無法證明正式後端已實作，仍需使用測試環境做雙方串接驗收。

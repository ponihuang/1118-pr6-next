# 主系統後台 API 對照表

這份文件依主系統前端的 13 個頁面整理 33 個 `app.func` 指令，包含共用導覽、彈窗與分頁。先從頁面找到指令，再把表格中的「額外參數」併入請求的 `data`。回傳欄列出前端實際讀取的資料。

**範圍**　以目前 [frontend 原始碼](../frontend/src/) 為準，參照 [GitHub 需求 #1](https://github.com/ponihuang/1118-pr6-next/issues/1)。文件描述前端的請求與預期回應，尚未以正式 API 驗證。域名管理的 4 個前端方法另外列出，不計入 33 個指令。

## 頁面索引

| 頁面 | 前端路由 | 主要操作 |
| --- | --- | --- |
| [共用導覽](#共用導覽) | 除 `/login` 以外的頁面 | 驗證登入、可用系統、選單、時間、登出 |
| [登入](#登入) | `/login` | 來源 IP、帳號登入與 OTP |
| [首頁](#首頁) | `/` | 重大告警 |
| [修改密碼](#修改密碼) | `/change_password` | 本人改密碼、強制改密碼 |
| [域名管理](#域名管理) | `/domain_setup` | 列表、新增與修改、檢測、憑證，待接 API |
| [帳號管理](#帳號管理) | `/admin_setup` | 帳號列表、新增、編輯、刪除、本人 OTP 圖片 |
| [權限管理](#權限管理) | `/page_setup` | 群組列表、新增、刪除 |
| [群組權限](#群組權限) | `/page_setup_content?uuid=…&name=…` | 權限樹、成員名單、兩者獨立儲存 |
| [超級密碼](#超級密碼) | `/modify_super_password` | 驗證管理者及原超級密碼後修改 |
| [網站設定](#網站設定) | `/param_setup` | 前台開關、時區、機器人密鑰 |
| [IP 白名單](#ip-白名單) | `/whiteip_list` | 清單、總開關、單筆開關、新增、刪除、已刪除清單 |
| [登入日誌](#登入日誌) | `/login_info` | 只列登入的帳號、IP、時間 |
| [操作日誌](#操作日誌) | `/operationLog` | 查詢主系統操作與變更內容 |
| [機器人狀態](#機器人狀態) | `/robot_connect_status` | 連線狀態、定時更新 |

[請求與回應](#請求與回應) · [分頁對照](#分頁對照) · [待後端確認](#待後端確認)

## 請求與回應

### 傳送方式

所有指令共用 `POST` 至 `VITE_API_URL`，逾時為 20 秒。瀏覽器以 `FormData` 傳送 `multipart/form-data`，唯一的表單欄位是 `JDATA`。上表路由供瀏覽器導覽使用。`admin.pageList` 表示 `app = "admin"` 與 `func = "pageList"`，大小寫須一致。

以帳號管理第一頁為例，編碼前的完整請求為

```json
{
  "token": "<目前登入工作階段>",
  "data": {
    "mod": "sys",
    "app": "admin",
    "func": "pageList",
    "page": "1",
    "rows": "25"
  }
}
```

| 欄位 | 型別 | 傳送規則 |
| --- | --- | --- |
| `token` | string | `login.ip`、`login.login` 固定送 `""`。其餘讀取同名 Cookie。欄位位於外層。 |
| `data.mod` | string | 主系統固定 `"sys"`，不從網址取得，也不隨篩選條件改變。 |
| `data.app`、`data.func` | string | 依各頁指令的句點拆成兩個欄位。 |
| 其餘 `data` 欄位 | 依各頁表格 | 將額外參數直接展開，不多包一層 `params`。只有明列 `list` 的指令才使用該欄位。 |

```ts
const json = JSON.stringify({ token, data: { ...fields, mod: 'sys', app, func } })
const form = new FormData()
const raw = app === 'login' && func === 'connect'
form.append('JDATA', raw ? json : encodeURIComponent(json))
```

`login.connect` 直接使用 JSON 字串。其他指令對整個 JSON 做一次 `encodeURIComponent`，後端取出欄位後做一次對應解碼再解析。不要對內層欄位重複編碼。範例中的 `<…>` 是佔位文字，請勿在文件或日誌保留真正的登入憑證、密碼、驗證碼、密鑰或 QR 圖片。

### 欄位與範例說明

- 請求範例的引號代表字串。除特別標註可省略外，前端會送出範例中的每個鍵。`""`、`[]` 與省略欄位的意義不同。`{}` 表示只需要共用欄位。
- 回傳欄一律從回應的 `data` 開始。`OK` 表示只檢查成功狀態，不依賴 `data`。`欄位?` 表示可省略，`T[]` 表示陣列。標記「可空」的欄位也接受 `null`。
- `ID` 接受去除首尾空白後非空的字串或安全整數，前端轉成字串再使用。`Flag` 接受 `0`、`1` 或字串 `"0"`、`"1"`，寫入時傳字串，正反意義見個別欄位。
- `Count` 接受非負整數或純數字字串。日期時間的顯示值由後端提供字串，另有說明的 `unixtime` 除外。

### 成功及錯誤

```json
{
  "result": "1",
  "data": { "totalColumns": "0", "pageData": [] }
}
```

```json
{
  "result": "0",
  "error": ["没有操作权限", "0"]
}
```

| 條件 | 前端行為 |
| --- | --- |
| `result` 為 `1` 或 `"1"` | 讀取 `data`，依各頁格式驗證。成功但格式不符時顯示資料錯誤。 |
| 其他 `result` | `error` 可省略，提供時須為陣列。優先顯示可公開的 `error[0]` 字串。已登入指令若 `error[1]` 為 `1` 或 `"1"`，或 `login.connect` 回報失敗，導回登入頁。 |
| HTTP 401 | 來源 IP 或登入請求顯示登入失敗，其餘導回登入頁。 |
| HTTP 403 | 顯示沒有操作權限。畫面停用按鈕之外，後端也須檢查每個操作的授權與資料範圍。 |
| 逾時或連線錯誤 | 顯示錯誤。寫入逾時無法判定是否成功，先重讀資料，前端不自動重送寫入。 |

實作見 [共用請求](../frontend/src/shared/api/client.ts)、[登入導向](../frontend/src/shared/api/browser.ts) 與 [分頁解析](../frontend/src/shared/api/page.ts)。

## 分頁對照

| 使用頁面 | 首頁請求 | 回應的 `data` |
| --- | --- | --- |
| 帳號管理、權限管理 | `page="1"`、`rows="25"`，均為字串 | `{ totalColumns: Count, pageData: Row[] }` |
| 登入日誌 | `page=1`、`rows=10`，均為數字 | `{ totalColumns: Count, pageData: Row[] }` |
| 操作日誌 | `list.offset=0`、`list.limit=25`，均為數字 | `{ total: Count, list: Row[] }` |
| 域名管理 | 取得完整陣列，前端先篩選再按每頁 25 筆切頁 | `Domain[]`，尚無正式傳輸格式 |
| IP 白名單、機器人狀態 | 不送分頁參數 | 完整陣列 |

伺服器分頁可選每頁 `10 / 25 / 100 / 500 / 1000` 筆。`page` 從 1 起算。`offset = (page - 1) × limit`。總數應為套用全部條件後、分頁前的筆數。空結果回傳空陣列與總數 0，避免使用 `null`。切換每頁筆數回到第一頁。

## 共用導覽

每次進入受保護路由，先驗證登入狀態。一般流程接著讀取可用系統、主系統選單，再依權限載入頁面。強制改密碼期間略過兩筆選單請求，只允許進入修改密碼頁及登出。

| 指令 | 額外參數範例 | 回傳與用途 |
| --- | --- | --- |
| `login.connect` | `{}` | OK。路由驗證，唯一不做 URI 編碼的請求。 |
| `sidemenu.systemReadList` | `{}` | `System[]`，登入者可用的系統。 |
| `sidemenu.systemReadOne` | `{"uuid":"main","name":"系统设置"}` | `{ sidebar: Section[] }`。兩個字串取自選定主系統，皆送出。 |
| `login.time` | `{}` | `{ zone: string, unixtime: number }`。時間戳為秒，也接受可轉數字的值。側欄掛載時讀一次，前端每秒推進。 |
| `login.logout` | `{}` | OK。後端使工作階段失效，前端清除登入相關 Cookie 並導回登入頁。 |

| 回傳位置 | 型別與規則 |
| --- | --- |
| `System.uuid`、`System.name` | `ID`、`string`，供選單載入及域名設定選項使用。 |
| `System.english_name?`、`System.index_url?` | 可空字串。優先用 `VITE_SYSTEM_UUID` 比對。未指定時依 `english_name="system_setting"` 或路徑中的 `system_setting` 段識別，須唯一符合。 |
| `sidebar[].children?` | 可空陣列。子項需要 `url: string`，移除開頭的 `/` 後與前端選單代碼比對。 |
| `sidebar[].children[].level?` | `2` 可操作、`1` 唯讀、`0` 隱藏，接受對應數字字串。省略時唯讀，其他未知值隱藏。群組權限頁沿用 `page_setup`。 |

切換系統使用同來源站內路徑，連結帶 `id=uuid`、`name=name`、`ename=english_name`。這三個是網址參數。帳號等級與選單權限分開判斷。時鐘目前使用 `zone` 作標籤，時間數字以瀏覽器本地時間格式化。

來源　[路由守衛](../frontend/src/app/router.ts)、[工作階段](../frontend/src/app/session.ts)、[共用請求](../frontend/src/app/api.ts)、[選單](../frontend/src/app/navigation.ts)、[時鐘](../frontend/src/app/layouts/ServerClock.vue)。

## 登入

`/login` · [登入 API](../frontend/src/features/identity/api.ts) · [登入表單](../frontend/src/features/identity/LoginPage.vue)

| 指令 | 額外參數範例 | 回傳與用途 |
| --- | --- | --- |
| `login.ip` | `{}` | 非空字串，例如 `"192.0.2.8"`。讀取成功才可送出登入。 |
| `login.login` | `{"username":"demo.user","pasw":"<登入密碼>","secret":""}` | `{ token: string, level: ID, change_password?: string }`。`token` 須非空，`change_password` 可空。 |

`username` 必填，去除首尾空白。`pasw` 必填，保留原值。`secret` 為 OTP 字串，保留前導零，去除首尾空白。沒有輸入時仍送 `""`，交由後端依帳號判定是否需要驗證。來源 IP 供顯示與本機記錄，登入請求不附 `ip`。

成功後保存 `token`、`level`、`username`、`userip`。若 `change_password` 為非空字串且不等於 `"pass"`，前端設定 `pr6_password_change=required` 並導向 `/change_password`，其餘導向首頁。

## 首頁

`/` · [告警顯示](../frontend/src/features/identity/DashboardPage.vue)

| 指令 | 額外參數範例 | 回傳與用途 |
| --- | --- | --- |
| `report.list` | `{}` | `{ major_error?: string }`。可空字串，去除首尾空白後有內容才顯示告警。沒有告警可回 `{}`。 |

## 修改密碼

`/change_password` · [密碼表單](../frontend/src/features/identity/PasswordPage.vue)

| 指令 | 額外參數範例 | 回傳與用途 |
| --- | --- | --- |
| `admin.pwdEdit` | `{"pasw":"<目前密碼>","new_pasw":"<新密碼>"}` | OK。清除強制改密碼標記。強制流程回首頁，一般修改留在原頁。 |

兩欄均為必填字串。確認新密碼只在畫面核對，須與 `new_pasw` 相同。畫面提示至少 6 碼、含英文字母與數字且不可有空白或特殊字元。目前送出前只驗證必填與一致性，實際密碼政策需後端驗證。

## 域名管理

`/domain_setup` · **待接 API** · [服務型別](../frontend/src/features/domains/model.ts) · [欄位與操作](../frontend/src/features/domains/DomainPage.vue) · [預覽實作](../frontend/tests/demo/services.ts)

主系統已定義以下 4 個前端方法，只有離線預覽注入模擬服務。正式入口尚無對應的 `app`、`func` 或 HTTP 欄位對照。下表使用前端欄位名稱，供後端確認。可選系統取自 `sidemenu.systemReadList`。

| 前端方法 | 輸入 | 預期結果 |
| --- | --- | --- |
| `domains(signal)` | 無業務參數，`signal` 只用於取消請求 | `Domain[]`。依 `systemId` 在前端篩選，空字串代表全部。 |
| `save(row)` | `{"id":"","systemId":"main","usage":"后台","host":"admin.example.com:8443"}` | 新增時 `id=""`，修改時帶既有 `id`。成功後清空篩選、回第一頁並重讀。 |
| `check()` | 無參數 | 檢測所有可操作的域名，與畫面目前的篩選值無關。完成後重讀。 |
| `certificate(id)` | 目標域名的 `id` 字串 | 確認後提交指定域名的憑證設定，再重讀。提交成功與憑證已生效是兩種狀態。 |

| `Domain` 欄位 | 型別 | 方向與限制 |
| --- | --- | --- |
| `id` | string | 列表與修改使用域名紀錄識別碼，新增時固定送空字串。 |
| `systemId` | string | 必填，對應系統的 `uuid`。 |
| `usage` | string | 必填，`"前台"`、`"后台"`、`"API"`。新增預設 `"前台"`。 |
| `host` | string | 必填，去除首尾空白並轉小寫。可含開頭 `*.` 或連接埠 `1–65535`。不含協定、路徑。 |
| `certificate` | boolean | 只讀。`true` 已配置，`false` 未配置。 |
| `status` | string | 只讀。`"未检测"`、`"正常"`、`"异常"`。 |
| `checkedAt?` | string | 只讀。上次檢測時間，省略或空字串時顯示破折號。 |

域名本體限 253 字元，至少兩段，每段 1 至 63 個英數字或連字號，首尾不可為連字號，最後一段至少有一個英文字母。可用 `*.example.com:8443`。畫面不直接連線至輸入的域名。此頁沒有刪除操作。

## 帳號管理

`/admin_setup` · [帳號 API](../frontend/src/features/accounts/api.ts) · [欄位轉換](../frontend/src/features/accounts/model.ts) · [新增與編輯](../frontend/src/features/accounts/components/AccountDialog.vue)

| 指令 | 額外參數範例 | 回傳與用途 |
| --- | --- | --- |
| `admin.pageList` | `{"page":"1","rows":"25"}` | `{ totalColumns: Count, pageData: Account[] }`，本人 QR 視窗也會重讀當頁。 |
| `admin.new` | `{"username":"demo.user","pasw":"<初始密碼>","name":"測試員","level":"0","is_robot":"0","is_enable_supw":"0","supw_admin":"0"}` | OK。新增完成後回第一頁。 |
| `admin.edit` | `{"id":"101","name":"測試員","is_robot":"0","is_disable":"0","otp_disable":"0"}` | OK。只更新可編輯欄位後重讀當頁。 |
| `admin.del` | `{"id":"101"}` | OK。使用帳號紀錄的 `id`，確認刪除後重讀當頁。 |

### 帳號欄位

| 欄位 | 列表回傳 | 新增送出 | 編輯送出 | 說明 |
| --- | --- | --- | --- | --- |
| `id` | ID | — | 必填 | 編輯及刪除的目標。 |
| `username` | 非空 string | 必填 | — | 登入帳號，去除首尾空白。 |
| `pasw` | — | 必填 | — | 初始密碼，不可全空白，保留原值。 |
| `name` | 可省略、可空 string | 必填 | 必填 | 暱稱，去除首尾空白後不可為空。 |
| `level` | ID | 必填 | — | `"0"` 子帳號、`"99"` 一般管理員、`"999"` 最高管理員、`"9999"` 系統管理員。 |
| `is_robot` | Flag | 必填 | 必填 | `"1"` 是機器人，`"0"` 為一般帳號。預設 `"0"`。 |
| `is_disable` | Flag | — | 必填 | `"0"` 啟用帳號，`"1"` 停用。 |
| `otp_disable` | Flag | — | 必填 | `"0"` 啟用 OTP 驗證，`"1"` 停用。不能據此判定是否綁定。 |
| `is_enable_supw`、`supw_admin` | — | 固定 `"0"` | — | 兩欄僅於新增送出，編輯不應重設超級密碼設定。 |
| `last_ip?`、`last_date?`、`edit_date?` | 可空 string | — | — | 上次登入 IP、上次登入時間、最後更新時間。 |
| `qrcode?` | 本人圖片來源 | — | — | 一般列表不保留此欄，開啟本人視窗後才讀取。 |

表中「必填」的寫入值均以字串傳送。只有登入者等級為 `99`、`999`、`9999` 時，畫面才提供新增一般管理員並預設 `"99"`，其他等級只提供 `"0"`。三個狀態欄位任一缺漏或無法識別，該列不可編輯。新增帳號的啟用及 OTP 預設值由後端決定。

### 本人 OTP 圖片

有寫入權限且帳號為本人時，前端可開啟 [OTP 視窗](../frontend/src/features/accounts/components/QrDialog.vue)。預覽服務會隱藏已綁定帳號的入口。正式入口尚未提供獨立的綁定狀態服務。

目前重讀 `admin.pageList`，以 `id` 與本人 `username` 比對，再接受同來源 HTTP(S) 圖片網址或 Base64 的 PNG、JPEG、GIF、WebP 圖片。關閉即清除。後端應避免回傳其他人的 QR 資料。現有請求只讀取圖片，沒有送出確認綁定或換發指令，無法據此判定重掃是否會讓舊綁定失效。

## 權限管理

`/page_setup` · [群組 API](../frontend/src/features/permissions/api.ts) · [群組列表](../frontend/src/features/permissions/GroupList.vue)

| 指令 | 額外參數範例 | 回傳與用途 |
| --- | --- | --- |
| `groupauth.getGroupList` | `{"page":"1","rows":"25"}` | `{ totalColumns: Count, pageData: Group[] }`。每筆需 `id: ID`、`uuid: ID`、`name: string`，名稱不可空。 |
| `groupauth.groupNew` | `{"name":"稽核組"}` | OK。名稱去除首尾空白後必填，成功回第一頁。 |
| `groupauth.groupDel` | `{"id":"6"}` | OK。使用群組 `id`，刪除後重讀當頁。 |

**群組識別碼**　刪除使用 `id`。開啟群組權限時將 `uuid`、`name` 放入路由查詢參數，後續的權限和成員寫入使用群組 `uuid`。

## 群組權限

`/page_setup_content` · [結構與驗證](../frontend/src/features/permissions/schema.ts) · [權限規則](../frontend/src/features/permissions/model.ts) · [權限編輯](../frontend/src/features/permissions/composables/usePermissionEditor.ts) · [成員視窗](../frontend/src/features/permissions/components/MemberDialog.vue)

網址範例為 `/page_setup_content?uuid=group-1&name=稽核組`。`uuid` 去除首尾空白後不可空，缺少時不呼叫 API。若網址缺 `name`，讀取時傳 `""`。後續成員更新優先使用後端回傳的群組名稱。

| 指令 | 額外參數範例 | 回傳與用途 |
| --- | --- | --- |
| `groupauth.getGroupNewInfo` | `{"uuid":"group-1","name":"稽核組"}` | 群組詳情。必須有 `authBar`，可附 `name` 和兩組成員陣列。 |
| `groupauth.groupUpdateMenu` | `{"uuid":"group-1","authBar":[{"label":"主系统","children":[{"label":"帐号管理","level":"1"}]}]}` | OK。送所有分頁的完整權限樹，範例假設只有一個獨立功能。 |
| `groupauth.groupUpdateUsers` | `{"uuid":"group-1","name":"稽核組","addedUsers":[{"username":"demo.user","uuid":"user-2"}]}` | 優先回傳更新後的兩組成員陣列。若只回 OK，前端重讀詳情同步名單。 |

### 詳情回應範例

```json
{
  "result": "1",
  "data": {
    "name": "稽核組",
    "authBar": [
      {
        "id": 1,
        "label": "主系统",
        "children": [
          {
            "label": "帐号与权限",
            "level": "",
            "children": [
              { "code": 1, "label": "帐号管理", "level": "1" },
              { "code": 2, "label": "权限管理", "level": "0" }
            ]
          },
          { "label": "登录日志", "level": "1", "children": [] }
        ]
      }
    ],
    "allowedListUserData": [
      { "id": "101", "username": "demo.reader", "uuid": "user-1" }
    ],
    "addedUsers": [
      { "id": "102", "user_name": "demo.user", "user_uuid": "user-2" }
    ]
  }
}
```

### 權限與成員寫入規則

| 欄位 | 規則 |
| --- | --- |
| `authBar[]` | 每個系統有 `label: string` 及 `children: Section[]`。節點原有的 `id`、`code` 等識別欄需完整保留。 |
| `Section` | `label` 必填。無子功能時本身需有 `level`。有子功能時每個子項都需 `label`、`level`。 |
| `level` | `"0"` 禁用、`"1"` 唯讀、`"2"` 可操作。可讀取對應數字，送出時統一為字串。子項權限一致時父層採相同值，混合時父層送 `""`。 |
| `allowedListUserData[]` | 可加入的成員。每人須有 `id: ID`、帳號 `username` 或 `user_name`、識別碼 `uuid` 或 `user_uuid`。帳號不可空。 |
| `addedUsers[]` 回傳 | 已加入成員，格式同上。兩個陣列可為空，成員 UUID 不能在任何一處重複。名單缺漏或格式錯誤時不能編輯成員。 |
| `addedUsers[]` 送出 | 每人只送 `username` 與成員 `uuid` 字串。送出選取後的完整名單，清空用 `[]`。外層 `uuid` 仍為群組 UUID。 |

權限儲存不附成員，成員儲存不附權限樹。成員更新成功但重讀失敗時提示核對名單，保留其他分頁的權限草稿，不再送一次寫入。

## 超級密碼

`/modify_super_password` · [密碼 API](../frontend/src/features/identity/api.ts)

| 指令 | 額外參數範例 | 回傳與用途 |
| --- | --- | --- |
| `admin.supwEdit` | `{"pasw":"<管理者密碼>","supw":"<原超級密碼>","new_supw":"<新超級密碼>"}` | OK。三個欄位均為必填字串，成功清空表單。 |

`pasw` 用於驗證管理者本人。此頁修改 `new_supw`，不送一般密碼頁的 `new_pasw`。

## 網站設定

`/param_setup` · [設定 API](../frontend/src/features/settings/api.ts) · [儲存條件](../frontend/src/features/settings/SiteSettings.vue)

頁面分別讀取站台清單與系統設定。兩個儲存按鈕各自送出及重讀對應區塊。現行請求沒有站台識別碼，只有清單恰好一筆且具寫入權限時可儲存。

| 指令 | 額外參數範例 | 回傳與用途 |
| --- | --- | --- |
| `paramsetup.bkdReadParamList` | `{}` | 至少一筆 `{ is_disable: Flag, name?: string }` 的陣列，名稱可空。 |
| `paramsetup.bkdUpdateParamList` | `{"req_disable":"0"}` | OK。必填字串 `"0"` 開啟前台、`"1"` 關閉前台。只在狀態有改變且確認後送出。 |
| `sitesetting.read` | `{}` | `time_zone?` 可為字串或數字，`edit_date?` 為字串。兩欄均可空。 |
| `sitesetting.edit` | `{"time_zone":"2","robotkey":"<新機器人密鑰>"}` | OK。必送 `time_zone`。只有換密鑰時才附 `robotkey`，成功後清空輸入框。 |

| 欄位 | 套用規則 |
| --- | --- |
| `is_disable` → `req_disable` | 回傳鍵與寫入鍵不同，值的方向相同。切換前台開關不附時區或密鑰。 |
| `time_zone` | 寫入時使用字串。`"1"` 美東、`"2"` 北京、`"3"` 巴西、`"4"` 越南。 |
| `edit_date` | 只有精確等於 `""` 才開放選時區。有值、`null` 或省略均鎖定。 |
| `robotkey` | 去除首尾空白。時區可改且有變動時，允許只送 `{"time_zone":"2"}`。鎖定後須輸入新密鑰並一併傳回原時區。前端不讀取舊密鑰。 |

## IP 白名單

`/whiteip_list` · [白名單 API](../frontend/src/features/whitelist/api.ts) · [列表與總開關](../frontend/src/features/whitelist/WhitelistPage.vue) · [新增與刪除](../frontend/src/features/whitelist/components/IpDialog.vue)

| 指令 | 額外參數範例 | 回傳與用途 |
| --- | --- | --- |
| `ipset.list` | `{"open":"2","type":"0"}` | `IpRow[]`。切換頁籤或狀態時重讀。 |
| `ipset.switchstat` | `{}` | `data` 直接回傳一個 `Flag`，代表整體白名單是否啟用。 |
| `ipset.switch` | `{"stat":"1"}` | OK。`stat` 是新的總開關值，`"1"` 開、`"0"` 關。完成後重讀總開關。 |
| `ipset.create` | `{"ip":"192.0.2.88"}` | OK。必填 IPv4 或 IPv6 位址字串，去除首尾空白，成功後重讀清單。 |
| `ipset.edit` | `{"ip":"192.0.2.1","id":"1","open":"0"}` | OK。帶回該列 IP 與 ID，`open` 為新的單筆狀態，`"1"` 開、`"0"` 關。 |
| `ipset.multidel` | `{"list":["1","2"]}` | OK。`list` 為非空 ID 字串陣列。單筆刪除也送陣列，例如 `{"list":["1"]}`。 |

- 一般清單用 `type="0"`，`open="2"` 全部、`"1"` 開啟、`"0"` 關閉。已刪除清單固定 `type="1"`、`open="2"`，僅供查閱。
- `IpRow` 必須含 `id: ID` 和非空的 `ip_address: string`。`create_name?`、`edit_name?` 為可空字串。`open?` 為可空的 `Flag`，缺值時不顯示該列開關。
- 讀取欄位用 `ip_address`，新增及變更狀態用 `ip`。新增表單只比對當前已載入資料，後端仍須檢查重複 IP。

## 登入日誌

`/login_info` · [登入日誌 API](../frontend/src/features/monitoring/api.ts) · [列表](../frontend/src/features/monitoring/LoginLogPage.vue)

| 指令 | 額外參數範例 | 回傳與用途 |
| --- | --- | --- |
| `login.log` | `{"page":1,"rows":10}` | `{ totalColumns: Count, pageData: LoginRow[] }`。只送數字分頁參數。 |

| `LoginRow` 欄位 | 型別 | 畫面用途 |
| --- | --- | --- |
| `create_name` | string | 管理員帳號。 |
| `client_ip?` | 可空 string | 上次登入 IP。 |
| `create_date` | string | 登入時間，保留時分秒。 |
| `action?` | 可空 string | 只用來排除非登入資料，不顯示操作欄。 |

純登入清單可省略 `action`。若有提供，前端保留空值與 `登录`、`登入`、`登錄`、`login`，英文忽略大小寫。請後端在分頁前排除登出，再計算 `totalColumns`。若舊 API混合回傳多頁登入與登出，前端只能過濾當頁，無法精確推算跨頁總數。

## 操作日誌

`/operationLog` · [搜尋參數](../frontend/src/features/monitoring/operationLog.ts) · [回傳驗證](../frontend/src/features/monitoring/schema.ts) · [列表](../frontend/src/features/monitoring/LogPage.vue) · [日期元件](../frontend/src/shared/ui/DateRangePicker.vue)

**主系統專用，待聯測。** 依 PlayerTag 操作日誌的資料格式實作，固定送 `mod="sys"`。後端應在取數與計算總數時使用相同的主系統範圍。沒有子系統篩選、系統名稱欄或匯出請求。「系统编号」對應日誌紀錄 `id`。

| 指令 | 額外參數範例 | 回傳與用途 |
| --- | --- | --- |
| `action_log.list` | `{"list":{"area_start":"","area_end":"","create_name":"","ip":"","menu_id":"","action":"","authority":2,"limit":25,"offset":0}}` | `{ total: Count, list: OperationRow[] }`。所有搜尋與分頁欄位都放在 `data.list`。 |

### 搜尋欄位

| `list` 內的鍵 | 型別及預設 | 畫面與傳送規則 |
| --- | --- | --- |
| `area_start` | string，`""` | 開始日期加 `00:00:00`。 |
| `area_end` | string，`""` | 結束日期加 `23:59:59`，含結束日。未選日期或清空時兩欄皆送空字串。 |
| `create_name` | string，`""` | 操作人，去除首尾空白。 |
| `ip` | string，`""` | 操作 IP，去除首尾空白。 |
| `menu_id` | string，`""` | 功能頁面，預設全部。選項取自有權限的主系統選單，目前送選單代碼，實際值待確認。 |
| `action` | string，`""` | 全部送空字串，`"1"` 新增、`"2"` 修改、`"3"` 刪除。 |
| `authority` | number，`2` | 固定為操作日誌完整清單。與選單的讀寫權限無關。 |
| `limit` | number，`25` | 每頁筆數。 |
| `offset` | number，`0` | 略過的筆數。按「搜寻」從零開始，換頁沿用上次送出的搜尋條件。 |

功能頁代碼對應 [主系統選單](../frontend/src/app/pages.ts) 的 `key`，即頁面索引中的選單路徑移除開頭 `/`。群組權限沿用 `page_setup`。登入、首頁及個人改密碼沒有獨立選單代碼。

### 同日搜尋範例

畫面只選年月日。前端直接組合起訖時間字串，不轉換成 UTC。以下為解碼後的 `data`，示範查詢當天修改帳號的紀錄。

```json
{
  "mod": "sys",
  "app": "action_log",
  "func": "list",
  "list": {
    "area_start": "2026-12-24 00:00:00",
    "area_end": "2026-12-24 23:59:59",
    "create_name": "alex.chen",
    "ip": "192.0.2.12",
    "menu_id": "admin_setup",
    "action": "2",
    "authority": 2,
    "limit": 25,
    "offset": 0
  }
}
```

### 操作日誌回應範例

以下為同日搜尋在 [模擬 API](../frontend/tests/fixtures/index.ts) 的回應。範例中的 `mod` 與 `menu_id` 是模擬資料附加欄位，前端讀取列表時不要求這兩欄，也不顯示系統欄。

```json
{
  "result": "1",
  "data": {
    "total": "1",
    "list": [
      {
        "id": "1032",
        "mod": "sys",
        "menu_id": "admin_setup",
        "create_date": "2026-12-24 15:18:05",
        "create_name": "alex.chen",
        "ip": "192.0.2.12",
        "menu": "帐号管理",
        "action": "2",
        "remark": [
          ["管理员帐号", "kevin.wu"],
          ["启用状态", "停用", "启用", "1"]
        ]
      }
    ]
  }
}
```

| `OperationRow` 欄位 | 型別與顯示方式 |
| --- | --- |
| `id` | ID，日誌流水號。 |
| `create_date`、`create_name` | string，操作時間與操作人。表格保留完整時間。 |
| `ip?` | 可空 string，操作來源 IP。與登入日誌的 `client_ip` 鍵名不同。 |
| `menu` | string，功能頁面顯示名稱。查詢時另用 `menu_id`。 |
| `action` | 前端轉字串後須為 `"1"`、`"2"`、`"3"`。 |
| `remark?` | 可空二維陣列，無內容顯示破折號。內層元素可為字串、數字、布林值或 `null`。 |

`remark[0]` 用 `[欄名, 對象]` 辨識操作目標。後續項目在新增、刪除時顯示 `[欄名, 值]`。修改時用 `[欄名, 舊值, 新值, 類型]`，類型 `"0"` 只顯示第一個值，其他類型顯示變更前後。密碼、密鑰與驗證資料不應寫入日誌，前端另依敏感欄名遮蔽值。

## 機器人狀態

`/robot_connect_status` · [狀態 API](../frontend/src/features/monitoring/api.ts) · [更新頻率](../frontend/src/features/monitoring/RobotStatus.vue)

| 指令 | 額外參數範例 | 回傳與用途 |
| --- | --- | --- |
| `admin.status` | `{}` | `{ username: string, name?: string, status: Flag }[]`。`name` 可空，`1` 連線中、`0` 離線。 |

進頁時立即讀取，預設每 15 秒更新一次。可選停止、15、30、60、120 秒。更新頻率只存在前端，前一筆讀取尚未完成時不重複發送，離開頁面停止輪詢。

## 待後端確認

| 功能 | 串接前需要確認的事項 |
| --- | --- |
| 域名管理 | 列表、儲存、檢測與配置憑證的正式指令、欄位名稱、狀態值。若檢測或憑證為非同步工作，還需確認如何取得最終結果。 |
| 操作日誌 | 確認主系統是否支援 `action_log.list` 的 `authority=2`、`menu_id` 使用的代碼、日期所屬時區，以及列表與總數皆排除子系統。 |
| 登入日誌 | 確認 `login.log` 在分頁前只計登入紀錄。現有請求沒有事件類型參數。 |
| 帳號與 OTP | 確認 `admin.edit` 省略 `is_enable_supw`、`supw_admin` 會保留原值。另確認本人現有綁定狀態、QR 圖片有效期、重新綁定及舊綁定失效規則。 |
| 網站設定 | 確認省略 `robotkey` 保留原值、`edit_date` 的鎖定語意及多站設定的目標識別方式。 |

[回到頁面索引](#頁面索引)

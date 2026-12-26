// 由 doc/openapi.yaml 產生。執行 npm run api:generate 更新，請勿手動修改。
export interface paths {
  '/auth/ip': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    /** 取得登入來源 IP */
    get: operations['getSourceIp']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/auth/session': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    /**
     * 驗證目前工作階段
     * @description 失效時回 401。強制改密碼期間後端須限制其他受保護操作。
     */
    get: operations['getSession']
    put?: never
    /**
     * 登入並建立工作階段
     * @description 成功時伺服器須設定工作階段 Cookie，依 mustChangePassword 決定是否強制改密碼。
     */
    post: operations['login']
    /**
     * 登出並使伺服器工作階段失效
     * @description 成功時清除工作階段 Cookie。
     */
    delete: operations['logout']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/systems': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    /** 列出可用系統 */
    get: operations['listSystems']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/systems/{systemId}/menu': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    /**
     * 取得指定系統的授權選單
     * @description level 0 隱藏、1 唯讀、2 可操作。未帶 level 時唯讀。
     */
    get: operations['getMenu']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/server-time': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    /**
     * 讀取伺服器時間
     * @description unixTime 單位為秒。
     */
    get: operations['getServerTime']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/dashboard': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    /** 取得首頁重大告警 */
    get: operations['getDashboard']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/me/password': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    /** 修改登入密碼 */
    put: operations['changePassword']
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/me/super-password': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    /** 修改超級密碼 */
    put: operations['changeSuperPassword']
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/me/otp/enrollments': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    /**
     * 建立本人待確認的 OTP 綁定
     * @description 依工作階段識別本人並重新驗證密碼。已綁定者必須同時驗證 currentOtp，缺少或錯誤時拒絕。
     *     建立成功即作廢先前待確認的綁定，原本生效的驗證器仍有效。限制嘗試次數，不可記錄密碼、OTP 或種子。
     */
    post: operations['beginOtpEnrollment']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/me/otp/qr-code': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    /**
     * 讀取本人 OTP 圖片
     * @description 僅能讀取本人在目前工作階段尚未到期的待確認圖片。不可讀取使用中的種子。圖片本身同樣須驗證權限及禁止快取。
     */
    get: operations['getOwnQr']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/me/otp/enrollments/{enrollmentId}/confirm': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    /**
     * 驗證新 OTP 並完成初次綁定或重綁
     * @description 僅限本人與原工作階段。檢查期限及嘗試次數，驗證成功才可一次完成替換、消耗待確認綁定並使舊種子失效。
     *     驗證失敗、取消或逾期均保留原綁定。過期、已使用或已作廢回 410，驗證碼錯誤回 422，超過次數回 429。
     */
    post: operations['confirmOtpEnrollment']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/accounts': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    /**
     * 分頁讀取帳號
     * @description 禁止在列表回傳密碼、OTP 種子或 QR 圖片。
     */
    get: operations['listAccounts']
    put?: never
    /** 新增帳號 */
    post: operations['createAccount']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/accounts/{id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    /** 刪除帳號 */
    delete: operations['deleteAccount']
    options?: never
    head?: never
    /** 更新可編輯的帳號欄位 */
    patch: operations['updateAccount']
    trace?: never
  }
  '/groups': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    /** 分頁讀取群組 */
    get: operations['listGroups']
    put?: never
    /**
     * 新增群組
     * @description 回傳的 id 為群組 UUID。
     */
    post: operations['createGroup']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/groups/{groupId}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    /** 讀取群組權限樹和成員 */
    get: operations['getGroup']
    put?: never
    post?: never
    /** 刪除指定 UUID 的群組 */
    delete: operations['deleteGroup']
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/groups/{groupId}/permissions': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    /**
     * 取代群組完整權限樹
     * @description 保留原始節點識別欄，送出所有頁面的完整權限，不修改成員。
     */
    put: operations['replacePermissions']
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/groups/{groupId}/members': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    /**
     * 取代群組完整成員名單
     * @description 送成員 UUID 陣列，空陣列代表清空。200 回傳完整名單，204 時重新讀取群組。
     */
    put: operations['replaceMembers']
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/domains': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    /** 列出可管理的域名 */
    get: operations['listDomains']
    put?: never
    /** 新增域名 */
    post: operations['createDomain']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/domains/{id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    /** 更新域名 */
    put: operations['updateDomain']
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/domains/checks': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    /**
     * 檢測全部授權域名
     * @description 只檢測已授權的域名。同一授權範圍已有執行中任務時回傳原任務，避免重複排程。
     */
    post: operations['checkDomains']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/domains/checks/{checkId}/progress': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    /**
     * 查詢域名檢測進度
     * @description 僅回傳授權範圍內的任務。完成時列表已可讀取最新結果。個別域名異常與任務執行失敗分開判斷。
     */
    get: operations['getDomainCheck']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/domains/{id}/certificate': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    /**
     * 為指定域名配置憑證
     * @description 完成後重新讀取 certificate 狀態。
     */
    put: operations['configureCertificate']
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/settings/frontends': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    /** 讀取前台開關清單 */
    get: operations['listSites']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/settings/frontend': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    /**
     * 更新指定站台前台開關
     * @description 逐站檢查權限，禁止以預設站台替代缺少或無效的 siteId。
     */
    patch: operations['updateFrontend']
    trace?: never
  }
  '/settings/site': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    /**
     * 讀取站台時區及鎖定狀態
     * @description 依 siteId 驗證權限，僅回傳密鑰設定狀態，禁止回傳機器人密鑰。
     */
    get: operations['getSiteSettings']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    /**
     * 更新時區或機器人密鑰
     * @description 依 siteId 驗證權限。省略 robotKey 時必須保留原值。時區已鎖定時只能送原時區。
     */
    patch: operations['updateSiteSettings']
    trace?: never
  }
  '/ip-allowlist': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    /** 讀取白名單與已刪除資料 */
    get: operations['listIps']
    put?: never
    /** 新增 IPv4 或 IPv6 白名單 */
    post: operations['createIp']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/ip-allowlist/status': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    /** 讀取白名單總開關 */
    get: operations['getIpStatus']
    /** 設定白名單總開關 */
    put: operations['setIpStatus']
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/ip-allowlist/{id}': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    /** 設定單筆白名單開關 */
    patch: operations['updateIp']
    trace?: never
  }
  '/ip-allowlist/batch-delete': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    /** 刪除一筆或多筆白名單 */
    post: operations['removeIps']
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/logs/logins': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    /**
     * 分頁讀取登入日誌
     * @description 只計入登入事件，排除登出後才計算總數和分頁。
     */
    get: operations['listLoginLogs']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/logs/operations': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    /**
     * 搜尋主系統操作日誌
     * @description 只包含主系統。日期以站台時區計算，含結束日。action 1 新增、2 修改、3 刪除。敏感欄位必須在伺服器端遮蔽。
     */
    get: operations['listOperationLogs']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/robots': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    /** 讀取機器人連線狀態 */
    get: operations['listRobots']
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
}
export type webhooks = Record<string, never>
export interface components {
  schemas: {
    /** @description 不透明識別碼。以字串傳送，不接受路徑分隔符號。 */
    Id: string
    NonEmpty: string
    /** @description 僅供提交，禁止記入日誌及回傳。 */
    Password: string
    NullableText: string | null
    /**
     * Format: date
     * @description 站台時區的日期，起日和迄日均計入。
     */
    Date: string
    Address: string
    /** @description 小寫 DNS 名稱，可含前置萬用字元以及 1 到 65535 的連接埠。主機名長度上限 253。最後一段須有英文字母。 */
    Host: string
    /**
     * @example {
     *       "error": {
     *         "code": "FORBIDDEN",
     *         "message": "没有操作权限"
     *       }
     *     }
     */
    ErrorResponse: {
      error: {
        code: string
        /** @description 可直接顯示的簡體中文訊息。 */
        message: string
      }
    }
    LoginInput: {
      username: components['schemas']['NonEmpty']
      password: components['schemas']['Password']
      /** @description 保留前導零，無 OTP 時送空字串。 */
      otp: string
    }
    Session: {
      username: components['schemas']['NonEmpty']
      level: components['schemas']['Id']
      mustChangePassword: boolean
    }
    SourceIp: {
      ip: components['schemas']['Address']
    }
    ServerTime: {
      zone: components['schemas']['NonEmpty']
      unixTime: number
    }
    System: {
      uuid: components['schemas']['Id']
      name: string
      englishName?: components['schemas']['NullableText']
      indexUrl?: components['schemas']['NullableText']
    }
    MenuItem: {
      url: string
      /** @enum {string} */
      level?: '0' | '1' | '2'
    }
    MenuSection: {
      children: components['schemas']['MenuItem'][]
    }
    Menu: {
      sidebar: components['schemas']['MenuSection'][]
    }
    Dashboard: {
      majorError?: components['schemas']['NullableText']
    }
    PasswordInput: {
      currentPassword: components['schemas']['Password']
      newPassword: components['schemas']['Password']
    }
    SuperPasswordInput: {
      password: components['schemas']['Password']
      currentSuperPassword: components['schemas']['Password']
      newSuperPassword: components['schemas']['Password']
    }
    /** @description 六位數字字串，保留前導零。禁止記錄與回傳。 */
    OtpCode: string
    BeginOtpEnrollment: {
      password: components['schemas']['Password']
      /** @description 已綁定時必填，須由舊驗證器產生。 */
      currentOtp?: components['schemas']['OtpCode']
    }
    OtpEnrollment: {
      id: components['schemas']['Id']
      /** Format: date-time */
      expiresAt: string
    }
    ConfirmOtpEnrollment: {
      otp: components['schemas']['OtpCode']
    }
    OwnQrCode: {
      /** @description 僅限本人，同來源圖片路徑或點陣圖 data URL。 */
      image: string
    }
    Account: {
      id: components['schemas']['Id']
      username: components['schemas']['NonEmpty']
      name: string
      level: components['schemas']['Id']
      active: boolean
      otpEnabled: boolean
      /** @description 本人已完成綁定，與登入是否強制 OTP 分開。 */
      readonly otpBound: boolean
      robot: boolean
      lastIp?: components['schemas']['NullableText']
      lastLoginAt?: components['schemas']['NullableText']
      updatedAt?: components['schemas']['NullableText']
    }
    CreateAccount: {
      username: components['schemas']['NonEmpty']
      password: components['schemas']['Password']
      name: components['schemas']['NonEmpty']
      /** @enum {string} */
      level: '0' | '99'
      robot: boolean
    }
    UpdateAccount: {
      name: components['schemas']['NonEmpty']
      active: boolean
      otpEnabled: boolean
      robot: boolean
    }
    Created: {
      id: components['schemas']['Id']
    }
    Group: {
      uuid: components['schemas']['Id']
      name: components['schemas']['NonEmpty']
    }
    CreateGroup: {
      name: components['schemas']['NonEmpty']
    }
    Member: {
      id: components['schemas']['Id']
      uuid: components['schemas']['Id']
      username: components['schemas']['NonEmpty']
    }
    Membership: {
      availableMembers: components['schemas']['Member'][]
      members: components['schemas']['Member'][]
    }
    PermissionLeaf: {
      id?: number | string
      code?: number | string
      label: string
      /** @enum {string} */
      level: '0' | '1' | '2'
    } & {
      [key: string]: unknown
    }
    /** @description 無子項時必須提供有效層級。子項混合時父層用空字串。 */
    PermissionSection: {
      id?: number | string
      code?: number | string
      label: string
      /** @enum {string} */
      level?: '' | '0' | '1' | '2'
      children?: components['schemas']['PermissionLeaf'][]
    } & {
      [key: string]: unknown
    }
    PermissionSystem: {
      id?: number | string
      code?: number | string
      label: string
      children: components['schemas']['PermissionSection'][]
    } & {
      [key: string]: unknown
    }
    GroupDetail: {
      name: components['schemas']['NonEmpty']
      permissions: components['schemas']['PermissionSystem'][]
      availableMembers?: components['schemas']['Member'][]
      members?: components['schemas']['Member'][]
    }
    UpdatePermissions: {
      permissions: components['schemas']['PermissionSystem'][]
    }
    UpdateMembers: {
      memberIds: components['schemas']['Id'][]
    }
    DomainCheck: {
      id: components['schemas']['Id']
      /** @enum {string} */
      status: 'queued' | 'running' | 'succeeded' | 'failed'
      /** @description 已檢測筆數，不得超過 total。 */
      completed: number
      /** @description 建立時的總筆數，任務成功時等於 completed。 */
      total: number
    }
    Site: {
      siteId: components['schemas']['Id']
      name: string
      disabled: boolean
    }
    UpdateFrontend: {
      siteId: components['schemas']['Id']
      disabled: boolean
    }
    SiteSettings: {
      siteId: components['schemas']['Id']
      /** @enum {string} */
      timeZone: '1' | '2' | '3' | '4'
      timeZoneLocked: boolean
      disabled: boolean
      robotKeyConfigured: boolean
    }
    UpdateSettings: {
      siteId: components['schemas']['Id']
      /** @enum {string} */
      timeZone: '1' | '2' | '3' | '4'
      robotKey?: components['schemas']['Password']
    }
    EnabledInput: {
      enabled: boolean
    }
    IpEntry: {
      id: components['schemas']['Id']
      ip: components['schemas']['Address']
      enabled: boolean
      createdBy?: components['schemas']['NullableText']
      updatedBy?: components['schemas']['NullableText']
    }
    CreateIp: {
      ip: components['schemas']['Address']
    }
    RemoveIps: {
      ids: components['schemas']['Id'][]
    }
    LoginEvent: {
      username: string
      ip?: components['schemas']['NullableText']
      createdAt: string
    }
    Change: {
      label: string
      before?: components['schemas']['NullableText']
      after?: components['schemas']['NullableText']
      kind?: components['schemas']['NullableText']
    }
    OperationEvent: {
      id: components['schemas']['Id']
      username: string
      ip?: components['schemas']['NullableText']
      createdAt: string
      menu: string
      /** @enum {string} */
      action: '1' | '2' | '3'
      changes: components['schemas']['Change'][]
    }
    Robot: {
      username: string
      name?: components['schemas']['NullableText']
      online: boolean
    }
    AccountsPage: {
      total: number
      items: components['schemas']['Account'][]
    }
    GroupsPage: {
      total: number
      items: components['schemas']['Group'][]
    }
    LoginsPage: {
      total: number
      items: components['schemas']['LoginEvent'][]
    }
    OperationsPage: {
      total: number
      items: components['schemas']['OperationEvent'][]
    }
    DomainInput: {
      systemId: components['schemas']['Id']
      /** @enum {string} */
      usage: 'frontend' | 'backend' | 'api'
      host: components['schemas']['Host']
    }
    Domain: {
      id: components['schemas']['Id']
      systemId: components['schemas']['Id']
      /** @enum {string} */
      usage: 'frontend' | 'backend' | 'api'
      host: components['schemas']['Host']
      certificate: boolean
      /** @enum {string} */
      status: 'unchecked' | 'ok' | 'error'
      checkedAt?: components['schemas']['NullableText']
    }
  }
  responses: {
    /** @description 登入驗證失敗或工作階段失效。 */
    Unauthenticated: {
      headers: {
        [name: string]: unknown
      }
      content: {
        'application/json': components['schemas']['ErrorResponse']
      }
    }
    /** @description 權限不足或來源不符。 */
    Forbidden: {
      headers: {
        [name: string]: unknown
      }
      content: {
        'application/json': components['schemas']['ErrorResponse']
      }
    }
    /** @description 其他錯誤，例如 404 查無資料、409 狀態衝突、422 欄位錯誤或 5xx。 */
    Error: {
      headers: {
        [name: string]: unknown
      }
      content: {
        'application/json': components['schemas']['ErrorResponse']
      }
    }
  }
  parameters: {
    /** @description 後端必須比對寫入來源，並拒絕缺少這個標頭的寫入。 */
    RequestedWith: 'XMLHttpRequest'
  }
  requestBodies: never
  headers: {
    /** @description 登入建立，登出時設 Max-Age=0。Path=/api/v1，HttpOnly、Secure、SameSite=Lax。 */
    SessionCookie: string
    NoStore: 'no-store'
  }
  pathItems: never
}
export type $defs = Record<string, never>
export interface operations {
  getSourceIp: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      /** @description 操作成功。 */
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': {
            data: components['schemas']['SourceIp']
          }
        }
      }
      401: components['responses']['Unauthenticated']
      403: components['responses']['Forbidden']
      default: components['responses']['Error']
    }
  }
  getSession: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      /** @description 操作成功。 */
      200: {
        headers: {
          'Cache-Control': components['headers']['NoStore']
          [name: string]: unknown
        }
        content: {
          'application/json': {
            data: components['schemas']['Session']
          }
        }
      }
      401: components['responses']['Unauthenticated']
      403: components['responses']['Forbidden']
      default: components['responses']['Error']
    }
  }
  login: {
    parameters: {
      query?: never
      header: {
        /** @description 後端必須比對寫入來源，並拒絕缺少這個標頭的寫入。 */
        'X-Requested-With': components['parameters']['RequestedWith']
      }
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        /**
         * @example {
         *       "username": "demo.user",
         *       "password": "<密碼>",
         *       "otp": ""
         *     }
         */
        'application/json': components['schemas']['LoginInput']
      }
    }
    responses: {
      /** @description 操作成功。 */
      200: {
        headers: {
          'Cache-Control': components['headers']['NoStore']
          'Set-Cookie': components['headers']['SessionCookie']
          [name: string]: unknown
        }
        content: {
          'application/json': {
            data: components['schemas']['Session']
          }
        }
      }
      401: components['responses']['Unauthenticated']
      403: components['responses']['Forbidden']
      default: components['responses']['Error']
    }
  }
  logout: {
    parameters: {
      query?: never
      header: {
        /** @description 後端必須比對寫入來源，並拒絕缺少這個標頭的寫入。 */
        'X-Requested-With': components['parameters']['RequestedWith']
      }
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      /** @description 操作完成，無回應本文。 */
      204: {
        headers: {
          'Cache-Control': components['headers']['NoStore']
          'Set-Cookie': components['headers']['SessionCookie']
          [name: string]: unknown
        }
        content?: never
      }
      401: components['responses']['Unauthenticated']
      403: components['responses']['Forbidden']
      default: components['responses']['Error']
    }
  }
  listSystems: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      /** @description 操作成功。 */
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': {
            data: components['schemas']['System'][]
          }
        }
      }
      401: components['responses']['Unauthenticated']
      403: components['responses']['Forbidden']
      default: components['responses']['Error']
    }
  }
  getMenu: {
    parameters: {
      query?: never
      header?: never
      path: {
        /** @example main */
        systemId: components['schemas']['Id']
      }
      cookie?: never
    }
    requestBody?: never
    responses: {
      /** @description 操作成功。 */
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': {
            data: components['schemas']['Menu']
          }
        }
      }
      401: components['responses']['Unauthenticated']
      403: components['responses']['Forbidden']
      default: components['responses']['Error']
    }
  }
  getServerTime: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      /** @description 操作成功。 */
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': {
            data: components['schemas']['ServerTime']
          }
        }
      }
      401: components['responses']['Unauthenticated']
      403: components['responses']['Forbidden']
      default: components['responses']['Error']
    }
  }
  getDashboard: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      /** @description 操作成功。 */
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': {
            data: components['schemas']['Dashboard']
          }
        }
      }
      401: components['responses']['Unauthenticated']
      403: components['responses']['Forbidden']
      default: components['responses']['Error']
    }
  }
  changePassword: {
    parameters: {
      query?: never
      header: {
        /** @description 後端必須比對寫入來源，並拒絕缺少這個標頭的寫入。 */
        'X-Requested-With': components['parameters']['RequestedWith']
      }
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        /**
         * @example {
         *       "currentPassword": "<目前密碼>",
         *       "newPassword": "<新密碼>"
         *     }
         */
        'application/json': components['schemas']['PasswordInput']
      }
    }
    responses: {
      /** @description 操作完成，無回應本文。 */
      204: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: components['responses']['Unauthenticated']
      403: components['responses']['Forbidden']
      default: components['responses']['Error']
    }
  }
  changeSuperPassword: {
    parameters: {
      query?: never
      header: {
        /** @description 後端必須比對寫入來源，並拒絕缺少這個標頭的寫入。 */
        'X-Requested-With': components['parameters']['RequestedWith']
      }
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        /**
         * @example {
         *       "password": "<管理者密碼>",
         *       "currentSuperPassword": "<原超級密碼>",
         *       "newSuperPassword": "<新超級密碼>"
         *     }
         */
        'application/json': components['schemas']['SuperPasswordInput']
      }
    }
    responses: {
      /** @description 操作完成，無回應本文。 */
      204: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: components['responses']['Unauthenticated']
      403: components['responses']['Forbidden']
      default: components['responses']['Error']
    }
  }
  beginOtpEnrollment: {
    parameters: {
      query?: never
      header: {
        /** @description 後端必須比對寫入來源，並拒絕缺少這個標頭的寫入。 */
        'X-Requested-With': components['parameters']['RequestedWith']
      }
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        /**
         * @example {
         *       "password": "<本人密碼>"
         *     }
         */
        'application/json': components['schemas']['BeginOtpEnrollment']
      }
    }
    responses: {
      /** @description 待確認的綁定，僅限當前帳號與工作階段。 */
      201: {
        headers: {
          'Cache-Control': components['headers']['NoStore']
          [name: string]: unknown
        }
        content: {
          'application/json': {
            data: components['schemas']['OtpEnrollment']
          }
        }
      }
      401: components['responses']['Unauthenticated']
      403: components['responses']['Forbidden']
      default: components['responses']['Error']
    }
  }
  getOwnQr: {
    parameters: {
      query: {
        /** @example enrollment-1 */
        enrollmentId: components['schemas']['Id']
      }
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      /** @description 操作成功。 */
      200: {
        headers: {
          'Cache-Control': components['headers']['NoStore']
          [name: string]: unknown
        }
        content: {
          'application/json': {
            data: components['schemas']['OwnQrCode']
          }
        }
      }
      401: components['responses']['Unauthenticated']
      403: components['responses']['Forbidden']
      default: components['responses']['Error']
    }
  }
  confirmOtpEnrollment: {
    parameters: {
      query?: never
      header: {
        /** @description 後端必須比對寫入來源，並拒絕缺少這個標頭的寫入。 */
        'X-Requested-With': components['parameters']['RequestedWith']
      }
      path: {
        /** @example enrollment-1 */
        enrollmentId: components['schemas']['Id']
      }
      cookie?: never
    }
    requestBody: {
      content: {
        /**
         * @example {
         *       "otp": "012345"
         *     }
         */
        'application/json': components['schemas']['ConfirmOtpEnrollment']
      }
    }
    responses: {
      /** @description 操作完成，無回應本文。 */
      204: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: components['responses']['Unauthenticated']
      403: components['responses']['Forbidden']
      410: components['responses']['Error']
      422: components['responses']['Error']
      429: components['responses']['Error']
      default: components['responses']['Error']
    }
  }
  listAccounts: {
    parameters: {
      query: {
        /** @example 1 */
        page: number
        /** @example 25 */
        pageSize: number
      }
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      /** @description 操作成功。 */
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': {
            data: components['schemas']['AccountsPage']
          }
        }
      }
      401: components['responses']['Unauthenticated']
      403: components['responses']['Forbidden']
      default: components['responses']['Error']
    }
  }
  createAccount: {
    parameters: {
      query?: never
      header: {
        /** @description 後端必須比對寫入來源，並拒絕缺少這個標頭的寫入。 */
        'X-Requested-With': components['parameters']['RequestedWith']
      }
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        /**
         * @example {
         *       "username": "demo.user",
         *       "name": "測試員",
         *       "password": "<初始密碼>",
         *       "level": "0",
         *       "robot": false
         *     }
         */
        'application/json': components['schemas']['CreateAccount']
      }
    }
    responses: {
      /** @description 操作成功。 */
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': {
            data: components['schemas']['Created']
          }
        }
      }
      401: components['responses']['Unauthenticated']
      403: components['responses']['Forbidden']
      default: components['responses']['Error']
    }
  }
  deleteAccount: {
    parameters: {
      query?: never
      header: {
        /** @description 後端必須比對寫入來源，並拒絕缺少這個標頭的寫入。 */
        'X-Requested-With': components['parameters']['RequestedWith']
      }
      path: {
        /** @example 101 */
        id: components['schemas']['Id']
      }
      cookie?: never
    }
    requestBody?: never
    responses: {
      /** @description 操作完成，無回應本文。 */
      204: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: components['responses']['Unauthenticated']
      403: components['responses']['Forbidden']
      default: components['responses']['Error']
    }
  }
  updateAccount: {
    parameters: {
      query?: never
      header: {
        /** @description 後端必須比對寫入來源，並拒絕缺少這個標頭的寫入。 */
        'X-Requested-With': components['parameters']['RequestedWith']
      }
      path: {
        /** @example 101 */
        id: components['schemas']['Id']
      }
      cookie?: never
    }
    requestBody: {
      content: {
        /**
         * @example {
         *       "name": "測試員",
         *       "active": true,
         *       "otpEnabled": true,
         *       "robot": false
         *     }
         */
        'application/json': components['schemas']['UpdateAccount']
      }
    }
    responses: {
      /** @description 操作完成，無回應本文。 */
      204: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: components['responses']['Unauthenticated']
      403: components['responses']['Forbidden']
      default: components['responses']['Error']
    }
  }
  listGroups: {
    parameters: {
      query: {
        /** @example 1 */
        page: number
        /** @example 25 */
        pageSize: number
      }
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      /** @description 操作成功。 */
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': {
            data: components['schemas']['GroupsPage']
          }
        }
      }
      401: components['responses']['Unauthenticated']
      403: components['responses']['Forbidden']
      default: components['responses']['Error']
    }
  }
  createGroup: {
    parameters: {
      query?: never
      header: {
        /** @description 後端必須比對寫入來源，並拒絕缺少這個標頭的寫入。 */
        'X-Requested-With': components['parameters']['RequestedWith']
      }
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        /**
         * @example {
         *       "name": "稽核組"
         *     }
         */
        'application/json': components['schemas']['CreateGroup']
      }
    }
    responses: {
      /** @description 操作成功。 */
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': {
            data: components['schemas']['Created']
          }
        }
      }
      401: components['responses']['Unauthenticated']
      403: components['responses']['Forbidden']
      default: components['responses']['Error']
    }
  }
  getGroup: {
    parameters: {
      query?: never
      header?: never
      path: {
        /** @example group-1 */
        groupId: components['schemas']['Id']
      }
      cookie?: never
    }
    requestBody?: never
    responses: {
      /** @description 操作成功。 */
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': {
            data: components['schemas']['GroupDetail']
          }
        }
      }
      401: components['responses']['Unauthenticated']
      403: components['responses']['Forbidden']
      default: components['responses']['Error']
    }
  }
  deleteGroup: {
    parameters: {
      query?: never
      header: {
        /** @description 後端必須比對寫入來源，並拒絕缺少這個標頭的寫入。 */
        'X-Requested-With': components['parameters']['RequestedWith']
      }
      path: {
        /** @example group-1 */
        groupId: components['schemas']['Id']
      }
      cookie?: never
    }
    requestBody?: never
    responses: {
      /** @description 操作完成，無回應本文。 */
      204: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: components['responses']['Unauthenticated']
      403: components['responses']['Forbidden']
      default: components['responses']['Error']
    }
  }
  replacePermissions: {
    parameters: {
      query?: never
      header: {
        /** @description 後端必須比對寫入來源，並拒絕缺少這個標頭的寫入。 */
        'X-Requested-With': components['parameters']['RequestedWith']
      }
      path: {
        /** @example group-1 */
        groupId: components['schemas']['Id']
      }
      cookie?: never
    }
    requestBody: {
      content: {
        /**
         * @example {
         *       "permissions": [
         *         {
         *           "label": "主系统",
         *           "id": 1,
         *           "children": [
         *             {
         *               "label": "帐号管理",
         *               "level": "1",
         *               "code": 10
         *             }
         *           ]
         *         }
         *       ]
         *     }
         */
        'application/json': components['schemas']['UpdatePermissions']
      }
    }
    responses: {
      /** @description 操作完成，無回應本文。 */
      204: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: components['responses']['Unauthenticated']
      403: components['responses']['Forbidden']
      default: components['responses']['Error']
    }
  }
  replaceMembers: {
    parameters: {
      query?: never
      header: {
        /** @description 後端必須比對寫入來源，並拒絕缺少這個標頭的寫入。 */
        'X-Requested-With': components['parameters']['RequestedWith']
      }
      path: {
        /** @example group-1 */
        groupId: components['schemas']['Id']
      }
      cookie?: never
    }
    requestBody: {
      content: {
        /**
         * @example {
         *       "memberIds": [
         *         "1",
         *         "2"
         *       ]
         *     }
         */
        'application/json': components['schemas']['UpdateMembers']
      }
    }
    responses: {
      /** @description 操作成功。 */
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': {
            data: components['schemas']['Membership']
          }
        }
      }
      /** @description 已儲存，須重新讀取群組。 */
      204: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: components['responses']['Unauthenticated']
      403: components['responses']['Forbidden']
      default: components['responses']['Error']
    }
  }
  listDomains: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      /** @description 操作成功。 */
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': {
            data: components['schemas']['Domain'][]
          }
        }
      }
      401: components['responses']['Unauthenticated']
      403: components['responses']['Forbidden']
      default: components['responses']['Error']
    }
  }
  createDomain: {
    parameters: {
      query?: never
      header: {
        /** @description 後端必須比對寫入來源，並拒絕缺少這個標頭的寫入。 */
        'X-Requested-With': components['parameters']['RequestedWith']
      }
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        /**
         * @example {
         *       "systemId": "main",
         *       "usage": "backend",
         *       "host": "admin.example.com"
         *     }
         */
        'application/json': components['schemas']['DomainInput']
      }
    }
    responses: {
      /** @description 操作成功。 */
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': {
            data: components['schemas']['Created']
          }
        }
      }
      401: components['responses']['Unauthenticated']
      403: components['responses']['Forbidden']
      default: components['responses']['Error']
    }
  }
  updateDomain: {
    parameters: {
      query?: never
      header: {
        /** @description 後端必須比對寫入來源，並拒絕缺少這個標頭的寫入。 */
        'X-Requested-With': components['parameters']['RequestedWith']
      }
      path: {
        /** @example 1 */
        id: components['schemas']['Id']
      }
      cookie?: never
    }
    requestBody: {
      content: {
        /**
         * @example {
         *       "systemId": "main",
         *       "usage": "backend",
         *       "host": "admin.example.com"
         *     }
         */
        'application/json': components['schemas']['DomainInput']
      }
    }
    responses: {
      /** @description 操作完成，無回應本文。 */
      204: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: components['responses']['Unauthenticated']
      403: components['responses']['Forbidden']
      default: components['responses']['Error']
    }
  }
  checkDomains: {
    parameters: {
      query?: never
      header: {
        /** @description 後端必須比對寫入來源，並拒絕缺少這個標頭的寫入。 */
        'X-Requested-With': components['parameters']['RequestedWith']
      }
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      /** @description 已接受檢測任務。 */
      202: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': {
            data: components['schemas']['DomainCheck']
          }
        }
      }
      401: components['responses']['Unauthenticated']
      403: components['responses']['Forbidden']
      default: components['responses']['Error']
    }
  }
  getDomainCheck: {
    parameters: {
      query?: never
      header?: never
      path: {
        /** @example check-1 */
        checkId: components['schemas']['Id']
      }
      cookie?: never
    }
    requestBody?: never
    responses: {
      /** @description 任務目前狀態。 */
      200: {
        headers: {
          'Cache-Control': components['headers']['NoStore']
          [name: string]: unknown
        }
        content: {
          'application/json': {
            data: components['schemas']['DomainCheck']
          }
        }
      }
      401: components['responses']['Unauthenticated']
      403: components['responses']['Forbidden']
      default: components['responses']['Error']
    }
  }
  configureCertificate: {
    parameters: {
      query?: never
      header: {
        /** @description 後端必須比對寫入來源，並拒絕缺少這個標頭的寫入。 */
        'X-Requested-With': components['parameters']['RequestedWith']
      }
      path: {
        /** @example 1 */
        id: components['schemas']['Id']
      }
      cookie?: never
    }
    requestBody?: never
    responses: {
      /** @description 操作完成，無回應本文。 */
      204: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: components['responses']['Unauthenticated']
      403: components['responses']['Forbidden']
      default: components['responses']['Error']
    }
  }
  listSites: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      /** @description 操作成功。 */
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': {
            data: components['schemas']['Site'][]
          }
        }
      }
      401: components['responses']['Unauthenticated']
      403: components['responses']['Forbidden']
      default: components['responses']['Error']
    }
  }
  updateFrontend: {
    parameters: {
      query?: never
      header: {
        /** @description 後端必須比對寫入來源，並拒絕缺少這個標頭的寫入。 */
        'X-Requested-With': components['parameters']['RequestedWith']
      }
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        /**
         * @example {
         *       "siteId": "main",
         *       "disabled": false
         *     }
         */
        'application/json': components['schemas']['UpdateFrontend']
      }
    }
    responses: {
      /** @description 操作完成，無回應本文。 */
      204: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: components['responses']['Unauthenticated']
      403: components['responses']['Forbidden']
      default: components['responses']['Error']
    }
  }
  getSiteSettings: {
    parameters: {
      query: {
        /** @example main */
        siteId: components['schemas']['Id']
      }
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      /** @description 操作成功。 */
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': {
            data: components['schemas']['SiteSettings']
          }
        }
      }
      401: components['responses']['Unauthenticated']
      403: components['responses']['Forbidden']
      default: components['responses']['Error']
    }
  }
  updateSiteSettings: {
    parameters: {
      query?: never
      header: {
        /** @description 後端必須比對寫入來源，並拒絕缺少這個標頭的寫入。 */
        'X-Requested-With': components['parameters']['RequestedWith']
      }
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        /**
         * @example {
         *       "siteId": "main",
         *       "timeZone": "2"
         *     }
         */
        'application/json': components['schemas']['UpdateSettings']
      }
    }
    responses: {
      /** @description 操作完成，無回應本文。 */
      204: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: components['responses']['Unauthenticated']
      403: components['responses']['Forbidden']
      default: components['responses']['Error']
    }
  }
  listIps: {
    parameters: {
      query: {
        /** @example false */
        deleted: boolean
        enabled?: boolean
      }
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      /** @description 操作成功。 */
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': {
            data: components['schemas']['IpEntry'][]
          }
        }
      }
      401: components['responses']['Unauthenticated']
      403: components['responses']['Forbidden']
      default: components['responses']['Error']
    }
  }
  createIp: {
    parameters: {
      query?: never
      header: {
        /** @description 後端必須比對寫入來源，並拒絕缺少這個標頭的寫入。 */
        'X-Requested-With': components['parameters']['RequestedWith']
      }
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        /**
         * @example {
         *       "ip": "192.0.2.88"
         *     }
         */
        'application/json': components['schemas']['CreateIp']
      }
    }
    responses: {
      /** @description 操作成功。 */
      201: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': {
            data: components['schemas']['Created']
          }
        }
      }
      401: components['responses']['Unauthenticated']
      403: components['responses']['Forbidden']
      default: components['responses']['Error']
    }
  }
  getIpStatus: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      /** @description 操作成功。 */
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': {
            data: components['schemas']['EnabledInput']
          }
        }
      }
      401: components['responses']['Unauthenticated']
      403: components['responses']['Forbidden']
      default: components['responses']['Error']
    }
  }
  setIpStatus: {
    parameters: {
      query?: never
      header: {
        /** @description 後端必須比對寫入來源，並拒絕缺少這個標頭的寫入。 */
        'X-Requested-With': components['parameters']['RequestedWith']
      }
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        /**
         * @example {
         *       "enabled": true
         *     }
         */
        'application/json': components['schemas']['EnabledInput']
      }
    }
    responses: {
      /** @description 操作完成，無回應本文。 */
      204: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: components['responses']['Unauthenticated']
      403: components['responses']['Forbidden']
      default: components['responses']['Error']
    }
  }
  updateIp: {
    parameters: {
      query?: never
      header: {
        /** @description 後端必須比對寫入來源，並拒絕缺少這個標頭的寫入。 */
        'X-Requested-With': components['parameters']['RequestedWith']
      }
      path: {
        /** @example 1 */
        id: components['schemas']['Id']
      }
      cookie?: never
    }
    requestBody: {
      content: {
        /**
         * @example {
         *       "enabled": false
         *     }
         */
        'application/json': components['schemas']['EnabledInput']
      }
    }
    responses: {
      /** @description 操作完成，無回應本文。 */
      204: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: components['responses']['Unauthenticated']
      403: components['responses']['Forbidden']
      default: components['responses']['Error']
    }
  }
  removeIps: {
    parameters: {
      query?: never
      header: {
        /** @description 後端必須比對寫入來源，並拒絕缺少這個標頭的寫入。 */
        'X-Requested-With': components['parameters']['RequestedWith']
      }
      path?: never
      cookie?: never
    }
    requestBody: {
      content: {
        /**
         * @example {
         *       "ids": [
         *         "1",
         *         "2"
         *       ]
         *     }
         */
        'application/json': components['schemas']['RemoveIps']
      }
    }
    responses: {
      /** @description 操作完成，無回應本文。 */
      204: {
        headers: {
          [name: string]: unknown
        }
        content?: never
      }
      401: components['responses']['Unauthenticated']
      403: components['responses']['Forbidden']
      default: components['responses']['Error']
    }
  }
  listLoginLogs: {
    parameters: {
      query: {
        /** @example 1 */
        page: number
        /** @example 10 */
        pageSize: number
      }
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      /** @description 操作成功。 */
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': {
            data: components['schemas']['LoginsPage']
          }
        }
      }
      401: components['responses']['Unauthenticated']
      403: components['responses']['Forbidden']
      default: components['responses']['Error']
    }
  }
  listOperationLogs: {
    parameters: {
      query: {
        /** @example 1 */
        page: number
        /** @example 25 */
        pageSize: number
        startDate?: components['schemas']['Date']
        endDate?: components['schemas']['Date']
        username?: components['schemas']['NonEmpty']
        ip?: components['schemas']['NonEmpty']
        menuId?: components['schemas']['Id']
        action?: '1' | '2' | '3'
      }
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      /** @description 操作成功。 */
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': {
            data: components['schemas']['OperationsPage']
          }
        }
      }
      401: components['responses']['Unauthenticated']
      403: components['responses']['Forbidden']
      default: components['responses']['Error']
    }
  }
  listRobots: {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    requestBody?: never
    responses: {
      /** @description 操作成功。 */
      200: {
        headers: {
          [name: string]: unknown
        }
        content: {
          'application/json': {
            data: components['schemas']['Robot'][]
          }
        }
      }
      401: components['responses']['Unauthenticated']
      403: components['responses']['Forbidden']
      default: components['responses']['Error']
    }
  }
}

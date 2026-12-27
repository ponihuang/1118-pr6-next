# 主系統介面規範

沿用原版後台的配置、背景、控制項及操作順序。畫面預設簡體中文，開發說明使用繁體中文。修改頁面前先核對同類功能及 [已確認的業務差異](../../doc/BUSINESS_RULES.md#已確認的範圍與歷史差異)。

## 介面參考

以下兩張原圖來自 `90becb2` 的 [離線瀏覽器測試](../tests/e2e/demo.spec.ts)，使用模擬帳號與範例域名。比對版面與狀態即可，示例資料及時間不屬於需求。

| [桌機 1440 × 900](images/domains.png) | [手機 390 × 844](images/domain_setup-mobile.png) |
| --- | --- |
| ![桌機域名管理，左側選單與同列操作工具](images/domains.png) | ![手機域名管理，收合選單、工具換行及可捲動表格](images/domain_setup-mobile.png) |

只有確認介面基準改變時才更新參考圖。依 [測試指南](TESTING.md) 重跑離線測試後核對 `test-results/previews/` 下的同名檔案，再挑選必要原圖。不要提交整個測試目錄、私人環境截圖、真實帳密或 QR 圖片。

## 樣式來源

| 需要調整 | 主要來源 | 現有基準 |
| --- | --- | --- |
| 背景、字體、色彩與表格 | [base.scss](../src/shared/styles/base.scss) | 沿用原背景與白字。主色 `--el-color-primary`，新增按鈕 `--pr6-add`，表格線 `--pr6-grid`。頁標題由 AppPage 顯示 |
| 卡片、按鈕、分頁與對話框 | [components.scss](../src/shared/styles/components.scss) | 透明 ElCard，`.pr6-button` 最小寬 70px、左右內距 8px。新增加上 `.add` |
| 搜尋列與設定頁 | [forms.scss](../src/shared/styles/forms.scss) | `.search-box` 可換行，`.page-form` 對齊欄位。窄螢幕使用既有單欄規則 |
| 頂列、側欄、動畫 | [shell.scss](../src/app/layouts/shell.scss)、[AppShell](../src/app/layouts/AppShell.vue) | 桌機展開 200px、收合 65px，760px 以下含 760px 改手機模式。尊重減少動態效果偏好 |

優先用現有變數與 class。單頁表格最小寬度或特有欄位調整放在該頁 scoped style。若要改共用選擇器，先找出共用頁面並一起驗收。不要為單頁複製背景、佈景或全域 Element Plus 設定。

## 常用組合與文字

- **列表**　[AppPage](../src/shared/ui/AppPage.vue) 取路由標題。ElCard 內放操作列、錯誤提示與 `.table-wrap`，再用 [AppTable](../src/shared/ui/AppTable.vue) 傳入 `headers`、`loading`、`empty`。插槽只放資料列。唯讀移除欄位時要同步調整表頭及列，保留欄位時明確顯示唯讀。
- **分頁**　[ListPager](../src/shared/ui/ListPager.vue) 放在表格捲動容器外。傳入 `size` 才顯示每頁筆數選擇，改變筆數回第一頁。預設筆數依 [業務規則](../../doc/BUSINESS_RULES.md)。
- **搜尋**　[SearchForm](../src/shared/ui/SearchForm.vue) 保留既有按鈕「搜寻」，按 Enter 與點擊共用送出流程。日期用 [DateRangePicker](../src/shared/ui/DateRangePicker.vue) 的 `YYYY-MM-DD`，手機用單月面板。列表顯示原始事件時間。
- **操作**　主列表的新增按鈕用「新增」，彈窗標題才標示對象。可用 [PermissionButton](../src/shared/ui/PermissionButton.vue) 控制寫入入口。主動作文字沿用該流程的「保存」或「送出」。圖示按鈕須有可辨識目標的名稱。
- **狀態**　[StatusBadge](../src/shared/ui/StatusBadge.vue) 搭配文字。檢測進度顯示排隊或處理中以及完成筆數。偵測失敗與個別域名異常分開呈現。
- **表單**　一般彈窗優先使用 [FormDialog](../src/shared/ui/FormDialog.vue)，未通過驗證時保留可修正欄位並顯示原因。敏感欄位按流程清除。寫入期間避免重送及誤關閉。
- **確認**　切換前台或配置憑證使用 [confirmAction](../src/shared/ui/confirmAction.ts)，確認內容要指出目標及結果。[DeleteDialog](../src/shared/ui/DeleteDialog.vue) 傳入 `count` 時會要求輸入 `Delete`。批次操作要讓使用者核對清單及筆數。

## 驗收畫面

| 狀態 | 要看到的行為 |
| --- | --- |
| 首次讀取、空結果 | 分別顯示「资料读取中…」與「查无资料」，不把失敗顯示成空清單 |
| 讀取失敗 | [LoadError](../src/shared/ui/LoadError.vue) 可重試。保留上次資料時提示未更新，切換站台後不得編輯舊站台內容 |
| 隱藏、唯讀 | 隱藏不載入該功能。唯讀可查閱但沒有可送出的寫入動作。查看群組與修改群組的操作名稱不同 |
| 收合側欄 | 桌機仍能使用圖示選單，內容區保持展開。手機收合不預留側欄空間，不讓隱藏項目取得焦點 |
| 窄螢幕與鍵盤 | 工具列換行，只有寬表格本身可橫向捲動，標題不擠成直排。檢查 Tab 焦點、Esc、送出、錯誤提示與日期面板 |

選單「登录日志」與頁標題「登入日志」在目前 [功能入口](../src/features/monitoring/index.ts) 分別指定。比對測試時區分選單名稱與頁標題，不因字面差異自行改版。

# 0004　跨頁狀態與頁面狀態分開管理

**狀態**　已採用。依 [session store](../../src/app/session.ts)、[共用 composables](../../src/shared/composables) 與 [權限編輯](../../src/features/permissions/composables/usePermissionEditor.ts) 回溯整理。

## 背景與決策

登入狀態和選單跨頁使用，搜尋、表單、草稿及背景任務各有不同生命週期。以 Pinia 保存工作階段所需的畫面狀態。當頁資料留在元件或功能 composable，共用的讀取、分頁和儲存流程使用獨立實例。

## 理由與取捨

所有資料都放全域 store 容易讓上個站台或群組的草稿殘留。全部放在元件則會重複導覽及登入處理。以資料生命週期分工，需要在切頁、切換目標和離開時明確處理取消、重讀與未儲存變更。

## 影響

新增 store 前先指明哪些頁面共享資料、何時失效、如何清理。跨分頁的權限草稿仍由同一編輯流程持有。讀取傳遞 AbortSignal，寫入結果未知時先核對，密碼、OTP、QR 圖片與密鑰不放全域狀態。工作階段依 [共用決策](../../../doc/decisions/0002-session-authentication.md) 管理。

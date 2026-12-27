# 0001　Vue 3、TypeScript 與 Vite

**狀態**　已採用。依 [套件設定](../../package.json)、[型別設定](../../tsconfig.json) 與 [PR #4](https://github.com/ponihuang/1118-pr6-next/pull/4) 回溯整理。

## 背景與決策

主系統有多個相似的管理頁面，又要保留個別流程。採用 Vue 3 單檔元件、Composition API 與 TypeScript 嚴格模式。Vite 負責開發及建置，`vue-tsc` 檢查型別。網路邊界使用 Zod 解析資料。

## 理由與取捨

只用 JavaScript 可減少型別宣告，但跨頁元件參數和 API 變動較難在編譯時發現。只用靜態型別也無法驗證實際回應。保留兩層檢查會增加 schema 維護成本，換得明確的錯誤定位與欄位限制。

## 影響

新元件沿用 `<script setup lang="ts">`。變更資料結構時同時檢視輸入、回應與純轉換測試。型別錯誤先追到資料來源，不以寬鬆轉型掩蓋。若需改框架或建置工具，再評估現有單檔離線版及瀏覽器測試。

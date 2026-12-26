import type { InjectionKey } from 'vue'
// 離線預覽以模擬服務遮蔽圖片。OTP 啟用狀態與是否已綁定是不同資訊。
export type BindingService = {
  isBound: (username: string) => boolean
  masked: boolean
}
export const bindingService: InjectionKey<BindingService> = Symbol('bindingService')

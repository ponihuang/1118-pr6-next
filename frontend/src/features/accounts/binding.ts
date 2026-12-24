import type { InjectionKey } from 'vue'
// 舊版只有 QR 圖片。綁定狀態需獨立服務，不能從 otp_disable 推斷。
export type BindingService = {
  isBound: (username: string) => boolean
  masked: boolean
}
export const bindingService: InjectionKey<BindingService> = Symbol('bindingService')

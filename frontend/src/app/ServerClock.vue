<script setup lang="ts">
import { onMounted, onScopeDispose, ref } from 'vue'
import { z } from 'zod'
import { decode, request } from '@/shared/api/client'

const label = ref('服务器时间 —')
const controller = new AbortController()
let timer: number | undefined
const pad = (v: number) => String(v).padStart(2, '0')
onMounted(async () => {
  try {
    const value = await request({ app: 'login', func: 'time' }, controller.signal)
    const { zone, unixtime } = decode(
      z.object({ zone: z.string(), unixtime: z.coerce.number().positive() }),
      value,
    )
    if (controller.signal.aborted) return
    const start = performance.now()
    const tick = () => {
      const now = new Date(unixtime * 1000 + performance.now() - start)
      label.value =
        zone +
        '时间 ' +
        pad(now.getMonth() + 1) +
        '-' +
        pad(now.getDate()) +
        ' ' +
        pad(now.getHours()) +
        ':' +
        pad(now.getMinutes())
    }
    tick()
    timer = window.setInterval(tick, 1000)
  } catch {
    label.value = '服务器时间暂不可用'
  }
})
onScopeDispose(() => {
  controller.abort()
  window.clearInterval(timer)
})
</script>
<template>
  <span>{{ label }}</span>
</template>

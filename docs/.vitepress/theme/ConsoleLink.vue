<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useData } from 'vitepress'

withDefaults(
  defineProps<{
    placement: 'desktop' | 'mobile'
  }>(),
  { placement: 'desktop' },
)

const { lang } = useData()
const label = computed(() => (lang.value.startsWith('en') ? 'Console' : '控制台'))
const href = ref('/dashboard')
const openConsole = (event: MouseEvent) => {
  event.stopPropagation()
  if (
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return
  }
  event.preventDefault()
  window.location.assign(href.value)
}

onMounted(() => {
  const { hostname, port } = window.location
  if ((hostname === 'localhost' || hostname === '127.0.0.1') && port !== '13002') {
    href.value = 'http://127.0.0.1:13002/dashboard'
  }
})
</script>

<template>
  <a
    class="docs-console-link"
    :class="{ 'docs-console-link--mobile': placement === 'mobile' }"
    :href="href"
    @click="openConsole"
  >
    {{ label }}
  </a>
</template>

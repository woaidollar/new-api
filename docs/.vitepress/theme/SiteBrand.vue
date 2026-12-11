<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useData } from 'vitepress'

const { lang } = useData()
const systemName = ref('New API')
const logo = ref('/docs/logo.png')
const documentLabel = computed(() => (lang.value.startsWith('en') ? 'Docs' : '文档'))

onMounted(async () => {
  try {
    const response = await fetch('/api/status')
    if (!response.ok) return

    const payload = await response.json()
    const data = payload?.data
    if (typeof data?.system_name === 'string' && data.system_name.trim()) {
      systemName.value = data.system_name.trim()
    }
    if (typeof data?.logo === 'string' && data.logo.trim()) {
      logo.value = data.logo.trim()
    }
  } catch {
    // The docs can also run without the main New API server.
  }
})
</script>

<template>
  <span class="docs-site-brand">
    <img class="docs-site-brand__logo" :src="logo" alt="" />
    <span class="docs-site-brand__name">{{ systemName }}</span>
    <span class="docs-site-brand__divider" aria-hidden="true" />
    <span class="docs-site-brand__label">{{ documentLabel }}</span>
  </span>
</template>

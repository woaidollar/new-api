<script setup lang="ts">
import { useData } from 'vitepress'
import { computed, onMounted, watchEffect } from 'vue'

import { loadSiteBrand, systemLogo, systemName } from './site-brand'

const { lang, title } = useData()
const documentLabel = computed(() =>
  lang.value.startsWith('en') ? 'Docs' : '文档'
)

watchEffect(() => {
  if (typeof document === 'undefined') return
  const icon = systemLogo.value
  document
    .querySelectorAll<HTMLLinkElement>('link[rel~="icon"]')
    .forEach((link) => {
      link.href = icon
    })

  const suffix = /\s*\|\s*New API(?: Docs| 文档)?$/
  const pageTitle = title.value
    .replace(suffix, '')
    .replace(/^New API(?: Docs| 文档)?$/, '')
  document.title = `${pageTitle ? `${pageTitle} | ` : ''}${systemName.value} ${documentLabel.value}`
})

onMounted(() => {
  void loadSiteBrand()
})
</script>

<template>
  <span class="docs-site-brand">
    <img class="docs-site-brand__logo" :src="systemLogo" alt="" />
    <span class="docs-site-brand__name">{{ systemName }}</span>
    <span class="docs-site-brand__divider" aria-hidden="true" />
    <span class="docs-site-brand__label">{{ documentLabel }}</span>
  </span>
</template>

<script setup lang="ts">
import { useData } from 'vitepress'
import { VPImage } from 'vitepress/theme'
import { computed } from 'vue'

import { systemLogo } from './site-brand'

const { lang } = useData()
const documentLabel = computed(() =>
  lang.value.startsWith('en') ? 'Docs' : '文档'
)
</script>

<template>
  <span class="docs-site-brand">
    <VPImage class="docs-site-brand__logo" :image="systemLogo" />
    <span class="docs-site-brand__divider" aria-hidden="true" />
    <span class="docs-site-brand__label">{{ documentLabel }}</span>
  </span>
</template>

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
const href = ref('/dashboard/overview')

onMounted(() => {
  const { hostname, port } = window.location
  if ((hostname === 'localhost' || hostname === '127.0.0.1') && port !== '13002') {
    href.value = 'http://127.0.0.1:13002/dashboard/overview'
  }
})
</script>

<template>
  <a
    class="docs-console-link"
    :class="{ 'docs-console-link--mobile': placement === 'mobile' }"
    :href="href"
  >
    {{ label }}
  </a>
</template>

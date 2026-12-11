<script setup lang="ts">
import { useData } from 'vitepress'
import { computed, onMounted } from 'vue'

import { loadSiteBrand, systemName } from './site-brand'

const { frontmatter } = useData()
const hero = computed(() => frontmatter.value.hero ?? {})

onMounted(() => {
  void loadSiteBrand()
})
</script>

<template>
  <h1 class="heading">
    <span class="name clip">{{ systemName }}</span>
    <span v-if="hero.text" class="text" v-html="hero.text"></span>
  </h1>
  <p v-if="hero.tagline" class="tagline" v-html="hero.tagline"></p>
</template>

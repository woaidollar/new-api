<script setup lang="ts">
import { useData } from 'vitepress'
import { computed } from 'vue'

const { frontmatter } = useData()
const hero = computed(() => frontmatter.value.hero ?? {})
</script>

<template>
  <h1 class="heading">
    <span v-if="hero.text" class="text" v-html="hero.text"></span>
  </h1>
  <p v-if="hero.tagline" class="tagline" v-html="hero.tagline"></p>
</template>

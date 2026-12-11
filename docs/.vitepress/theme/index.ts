import DefaultTheme from 'vitepress/theme'
import { h } from 'vue'

import ConsoleLink from './ConsoleLink.vue'
import HomeHeroInfo from './HomeHeroInfo.vue'
import SiteBrand from './SiteBrand.vue'

import './custom.css'

export default {
  ...DefaultTheme,
  Layout: () =>
    h(DefaultTheme.Layout, null, {
      'nav-bar-title-before': () => h(SiteBrand),
      'nav-bar-content-after': () => h(ConsoleLink, { placement: 'desktop' }),
      'nav-screen-content-after': () => h(ConsoleLink, { placement: 'mobile' }),
      'home-hero-info': () => h(HomeHeroInfo),
    }),
}

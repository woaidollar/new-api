import { defineConfig } from 'vitepress'

const chineseSidebar = [
  {
    text: '开始使用',
    items: [
      { text: '文档首页', link: '/' },
      { text: '5 分钟快速开始', link: '/guide/quick-start' },
      { text: '核心概念', link: '/guide/concepts' },
    ],
  },
  {
    text: '部署与运维',
    items: [
      { text: '宝塔 / Docker 部署', link: '/installation/BT' },
      { text: '配置、备份与更新', link: '/guide/operations' },
      { text: '用户鉴权与登录会话', link: '/authentication' },
    ],
  },
  {
    text: 'API 接入',
    items: [
      { text: '接口与请求示例', link: '/guide/api-reference' },
      { text: '渠道额外参数', link: '/channel/other_setting' },
    ],
  },
]

const englishSidebar = [
  {
    text: 'Getting Started',
    items: [
      { text: 'Docs Home', link: '/en/' },
      { text: '5-Minute Quick Start', link: '/en/guide/quick-start' },
      { text: 'Core Concepts', link: '/en/guide/concepts' },
    ],
  },
  {
    text: 'Deployment & Operations',
    items: [
      { text: 'BT Panel / Docker', link: '/en/installation/BT' },
      { text: 'Configuration, Backup & Updates', link: '/en/guide/operations' },
      { text: 'Authentication & Sessions', link: '/en/authentication' },
    ],
  },
  {
    text: 'API Integration',
    items: [{ text: 'Endpoints & Examples', link: '/en/guide/api-reference' }],
  },
]

export default defineConfig({
  base: '/docs/',
  vite: {
    server: {
      proxy: {
        '/api': 'http://127.0.0.1:13002',
      },
    },
    preview: {
      proxy: {
        '/api': 'http://127.0.0.1:13002',
      },
    },
  },
  cleanUrls: true,
  title: 'New API 文档',
  description: 'New API 使用、部署与开发文档',
  head: [
    ['link', { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/docs/paxapi-x-32.png' }],
    ['link', { rel: 'apple-touch-icon', sizes: '180x180', href: '/docs/paxapi-touch.png' }],
    ['link', { rel: 'mask-icon', color: '#3ea4ec', href: '/docs/paxapi-mask.svg' }],
  ],
  locales: {
    root: {
      label: '简体中文',
      lang: 'zh-CN',
      title: 'New API 文档',
      description: 'New API 使用、部署与开发文档',
      themeConfig: {
        nav: [
          { text: '快速开始', link: '/guide/quick-start' },
          { text: '部署指南', link: '/installation/BT' },
          { text: 'API 参考', link: '/guide/api-reference' },
        ],
        sidebar: chineseSidebar,
        outline: { label: '本页目录' },
        docFooter: { prev: '上一页', next: '下一页' },
      },
    },
    en: {
      label: 'English',
      lang: 'en-US',
      title: 'New API Docs',
      description: 'New API usage, deployment, and development documentation',
      themeConfig: {
        nav: [
          { text: 'Quick Start', link: '/en/guide/quick-start' },
          { text: 'Deployment', link: '/en/installation/BT' },
          { text: 'API Reference', link: '/en/guide/api-reference' },
        ],
        sidebar: englishSidebar,
        outline: { label: 'On this page' },
        docFooter: { prev: 'Previous', next: 'Next' },
      },
    },
  },
  themeConfig: {
    logo: undefined,
    siteTitle: false,
    i18nRouting: false,
    search: {
      provider: 'local',
      options: {
        locales: {
          root: {
            translations: {
              button: { buttonText: '搜索', buttonAriaLabel: '搜索文档' },
              modal: {
                displayDetails: '显示详细结果',
                resetButtonTitle: '清空搜索',
                backButtonTitle: '关闭搜索',
                noResultsText: '没有找到与以下内容相关的结果',
                footer: {
                  selectText: '选择',
                  selectKeyAriaLabel: '回车键',
                  navigateText: '切换结果',
                  navigateUpKeyAriaLabel: '上方向键',
                  navigateDownKeyAriaLabel: '下方向键',
                  closeText: '关闭',
                  closeKeyAriaLabel: 'ESC 键',
                },
              },
            },
          },
          en: {
            translations: {
              button: { buttonText: 'Search', buttonAriaLabel: 'Search docs' },
              modal: {
                displayDetails: 'Show detailed results',
                resetButtonTitle: 'Clear search',
                backButtonTitle: 'Close search',
                noResultsText: 'No results for',
                footer: {
                  selectText: 'to select',
                  selectKeyAriaLabel: 'enter',
                  navigateText: 'to navigate',
                  navigateUpKeyAriaLabel: 'up arrow',
                  navigateDownKeyAriaLabel: 'down arrow',
                  closeText: 'to close',
                  closeKeyAriaLabel: 'escape',
                },
              },
            },
          },
        },
      },
    },
  },
})

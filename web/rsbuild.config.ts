import { readFile, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { defineConfig, loadEnv, type ModifyHTMLContext } from '@rsbuild/core'
import { pluginReact } from '@rsbuild/plugin-react'
import { pluginTailwindcss } from '@rsbuild/plugin-tailwindcss'
import { tanstackRouter } from '@tanstack/router-plugin/rspack'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// Avoid downloading the whole English catalog alongside every other locale.
// Only inline missing entries for nearly complete translations. Incomplete or
// new locales can still use i18next's normal English fallback.
function localeFallbacks() {
  const read = (name: string): Record<string, string> =>
    JSON.parse(
      readFileSync(
        path.join(__dirname, 'src/i18n/locales', `${name}.json`),
        'utf8'
      )
    ).translation
  const english = Object.entries(read('en'))
  const result: Record<string, Record<string, string>> = {}
  for (const [code, name] of Object.entries({
    zhCN: 'zh',
    zhTW: 'zh-TW',
    fr: 'fr',
    ja: 'ja',
    ru: 'ru',
    vi: 'vi',
  })) {
    const catalog = read(name)
    const missing = english.filter(([key]) => !Object.hasOwn(catalog, key))
    if (missing.length <= 100) result[code] = Object.fromEntries(missing)
  }
  return result
}

export default defineConfig(({ envMode }) => {
  const env = loadEnv({ mode: envMode, prefixes: ['VITE_'] })
  const serverUrl =
    process.env.VITE_REACT_APP_SERVER_URL ||
    env.rawPublicVars.VITE_REACT_APP_SERVER_URL ||
    'http://localhost:3000'

  const isProd = envMode === 'production'
  const devProxy = Object.fromEntries(
    (['/api', '/v1', '/mj', '/pg'] as const).map((key) => [
      key,
      { target: serverUrl, changeOrigin: true },
    ])
  ) as Record<string, { target: string; changeOrigin: boolean }>
  devProxy['/docs'] = {
    target: env.rawPublicVars.VITE_DOCS_SERVER_URL || 'http://127.0.0.1:4174',
    changeOrigin: true,
  }

  return {
    plugins: [
      pluginReact(),
      pluginTailwindcss({ optimize: false }),
      {
        name: 'home-preload',
        setup(api) {
          // Resolve the route's real hashed files without preloading dashboard pages.
          api.modifyHTML((html: string, { compilation }: ModifyHTMLContext) => {
            const files =
              compilation.namedChunkGroups.get('homepage')?.getFiles() ?? []
            const assets = files.filter((file) => /\.(js|css)$/.test(file))
            const locales: Record<string, string> = {}
            for (const [name, group] of compilation.namedChunkGroups) {
              if (!name.startsWith('locale-')) continue
              const js = group.getFiles().find((file) => file.endsWith('.js'))
              if (js) locales[name.slice('locale-'.length)] = js
            }
            return html
              .replace(/\/\* home-assets \*\/\s*\[\]/, JSON.stringify(assets))
              .replace(/\/\* home-locales \*\/\s*\{\}/, JSON.stringify(locales))
          })
        },
      },
    ],
    // Rsbuild 2: replaces deprecated `performance.chunkSplit` (RSPack 2 aligned)
    splitChunks: {
      preset: 'default',
      // Keep route transitions from fanning out into dozens of tiny requests.
      // This leaves the homepage preload group unchanged while reducing the
      // number of files needed when opening workspace and public pages.
      minSize: 500_000,
      cacheGroups: {
        // Keep pricing logic out of shared UI chunks used by unrelated routes.
        'home-shared': {
          test: (module, { chunkGraph }) =>
            chunkGraph
              .getModuleChunks(module)
              .some((chunk) => chunk.name === 'homepage'),
          chunks: 'async',
          name(module) {
            const file = module.nameForCondition()?.replaceAll('\\', '/') ?? ''
            if (file.includes('/features/pricing/')) return 'home-pricing'
            if (
              file.includes('/node_modules/@lobehub/') ||
              file.includes('/lib/lobe-icon')
            ) {
              return 'model-icons'
            }
            if (file.includes('/node_modules/')) return 'home-vendors'
            return 'home-shared'
          },
          minChunks: 2,
          priority: 10,
          enforce: true,
        },
        'vendor-react': {
          test: /node_modules[\\/](react|react-dom)[\\/]/,
          name: 'vendor-react',
          chunks: 'all',
          priority: 0,
          enforce: true,
        },
        'vendor-ui-primitives': {
          test: /node_modules[\\/](@base-ui|@radix-ui)[\\/]/,
          name: 'vendor-ui-primitives',
          chunks: 'initial',
          priority: 0,
          enforce: true,
        },
        'vendor-tanstack': {
          test: /node_modules[\\/]@tanstack[\\/]/,
          name: 'vendor-tanstack',
          chunks: 'initial',
          priority: 0,
          enforce: true,
        },
      },
    },
    source: {
      define: {
        __LOCALE_FALLBACKS__: JSON.stringify(isProd ? localeFallbacks() : {}),
      },
      entry: {
        index: './src/main.tsx',
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    html: {
      template: './index.html',
      favicon: './public/paxapi-x-32.png',
    },
    server: {
      host: '0.0.0.0',
      strictPort: false,
      proxy: devProxy,
      setup({ server }) {
        server.middlewares.use((req, res, next) => {
          const pathname = (req.url ?? '').split('?')[0]
          if (
            !['GET', 'HEAD'].includes(req.method ?? '') ||
            !/^\/infinite-canvas(?:\/|$)/.test(pathname) ||
            path.posix.extname(pathname)
          ) {
            next()
            return
          }
          readFile(
            path.resolve(__dirname, 'public/infinite-canvas/index.html'),
            (error, html) => {
              if (error) {
                next(error)
                return
              }
              res.setHeader('Content-Type', 'text/html; charset=utf-8')
              res.setHeader('Cache-Control', 'no-cache')
              res.end(req.method === 'HEAD' ? undefined : html)
            }
          )
        })
      },
    },
    output: {
      // Production optimizations
      minify: isProd,
      target: 'web',
      distPath: {
        root: 'dist',
      },
      // Rely on Rsbuild default legalComments ("linked" → per-chunk *.LICENSE.txt) in all modes.
      // Do not set "none" in production: that strips minifier-preserved third-party notices and
      // extracted license files, which some distributions require for open-source compliance.
    },
    performance: {
      // Remove console in production
      removeConsole: isProd ? ['log'] : false,
      buildCache: false,
    },
    tools: {
      rspack: {
        plugins: [
          tanstackRouter({
            target: 'react',
            // Dev: avoid per-route async chunks (reduces white flash on navigation + faster HMR feedback).
            // Prod: keep route-based code splitting.
            autoCodeSplitting: isProd,
            codeSplittingOptions: {
              splitBehavior: ({ routeId }: { routeId: string }) =>
                routeId === '/' ? [] : undefined,
            },
          }),
        ],
      },
    },
  }
})

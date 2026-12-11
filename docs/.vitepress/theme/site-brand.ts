import { ref } from 'vue'

export const systemName = ref('New API')
export const systemLogo = ref('/docs/logo.png')

let siteBrandRequest: Promise<void> | undefined

export function loadSiteBrand() {
  if (siteBrandRequest) return siteBrandRequest

  siteBrandRequest = fetch('/api/status')
    .then(async (response) => {
      if (!response.ok) return
      const payload = await response.json()
      const data = payload?.data
      if (typeof data?.system_name === 'string' && data.system_name.trim()) {
        systemName.value = data.system_name.trim()
      }
      if (typeof data?.logo === 'string' && data.logo.trim()) {
        systemLogo.value = data.logo.trim()
      }
    })
    .catch(() => {
      // The docs can also run without the main New API server.
    })

  return siteBrandRequest
}

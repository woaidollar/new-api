import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

import { OfficialStatusPage } from '@/features/official-status'

export const Route = createFileRoute('/status/')({
  validateSearch: z.object({
    fullscreen: z.coerce.number().optional().catch(undefined),
  }),
  component: StatusRoute,
})
function StatusRoute() {
  return <OfficialStatusPage />
}

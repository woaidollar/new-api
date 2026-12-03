/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
import { act, render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'

import { SuspenseFadeIn } from '../page-transition'

let resolveChunk: (() => void) | undefined
const lazyContent = new Promise<void>((resolve) => {
  resolveChunk = resolve
})

function DelayedCard() {
  if (!resolved) throw lazyContent
  return <article>Loaded card</article>
}
let resolved = false

it('shows the suspense fallback while a card chunk loads', async () => {
  resolved = false
  const view = render(
    <SuspenseFadeIn fallback={<div>Loading card</div>}>
      <DelayedCard />
    </SuspenseFadeIn>
  )
  expect(screen.getByText('Loading card')).toBeVisible()
  resolved = true
  await act(async () => resolveChunk?.())
  expect(await screen.findByText('Loaded card')).toBeVisible()
  view.unmount()
})

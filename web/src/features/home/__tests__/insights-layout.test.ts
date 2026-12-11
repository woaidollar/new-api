import { readFileSync } from 'node:fs'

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
import { afterEach, expect, test } from 'vitest'

const homeStyles = readFileSync('src/features/home/gateway-home.css', 'utf8')
const statusStyles = readFileSync(
  'src/features/official-status/status.css',
  'utf8'
)

afterEach(() => {
  document.head.innerHTML = ''
  document.body.innerHTML = ''
})

test.each([false, true])(
  'homepage cards share columns and title sizes when status CSS loads last = %s',
  (statusLast) => {
    for (const css of statusLast
      ? [homeStyles, statusStyles]
      : [statusStyles, homeStyles]) {
      const style = document.createElement('style')
      style.textContent = css
      document.head.append(style)
    }
    document.body.innerHTML = `
    <div class="gateway-home"><div class="gateway-insight-grid">
      <article class="gateway-insight gateway-insight-live"><div class="gateway-insight-head"><h3>Model ranking</h3></div></article>
      <article class="gateway-insight gateway-insight-live gateway-official-insight"><div class="gateway-insight-head"><h3>Official status</h3></div>
        <div class="official-home-provider-heading"><span>OpenAI API</span></div>
      </article>
      <article class="gateway-insight gateway-insight-live"><div class="gateway-insight-head"><h3>Your usage</h3></div></article>
    </div></div>`
    const cards = [...document.querySelectorAll('article')]
    expect(getComputedStyle(cards[1]).gridColumn).not.toContain('-1')
    expect(getComputedStyle(cards[1]).padding).toBe(
      getComputedStyle(cards[0]).padding
    )
    for (const card of cards) {
      expect(getComputedStyle(card).backgroundColor).toBe('rgba(0, 0, 0, 0)')
    }
    const headings = [...document.querySelectorAll('h3')]
    expect(getComputedStyle(headings[1]).fontSize).toBe(
      getComputedStyle(headings[0]).fontSize
    )
    const providerHeading = document.querySelector(
      '.official-home-provider-heading'
    )
    if (!providerHeading) throw new Error('Missing provider heading')
    expect(getComputedStyle(providerHeading).fontSize).toBe('14px')
  }
)

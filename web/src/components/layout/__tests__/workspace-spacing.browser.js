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
// Run this read-only regression check in the browser console on a signed-in
// workspace page after layout transitions finish. Repeat with the sidebar
// expanded/collapsed and with the mobile drawer open, in light and dark themes.
;(() => {
  const failures = []
  const check = (condition, message) => {
    if (!condition) failures.push(message)
  }
  const near = (actual, expected) => Math.abs(actual - expected) < 1
  const pricing = document.querySelector('header nav a[href="/pricing"]')
  const home = document.querySelector('header nav a[href="/"]')
  if (pricing && home && pricing.getBoundingClientRect().width > 0) {
    const pricingStyle = getComputedStyle(pricing)
    const homeStyle = getComputedStyle(home)
    check(
      pricingStyle.color === homeStyle.color,
      'Marketplace uses the same text color as other top links'
    )
    check(
      pricingStyle.backgroundColor === homeStyle.backgroundColor,
      'Marketplace has no permanent special background'
    )
  }

  const sidebar = document.querySelector('.workspace-sidebar')
  check(Boolean(sidebar), 'Workspace sidebar is present')
  if (sidebar) {
    const collapsed = Boolean(sidebar.closest('[data-collapsible="icon"]'))
    const mobile = sidebar.getAttribute('data-mobile') === 'true'
    const buttons = [
      ...sidebar.querySelectorAll('[data-sidebar="menu-button"]'),
    ]
    check(buttons.length > 1, 'Navigation contains multiple menu items')
    for (const button of buttons) {
      const box = button.getBoundingClientRect()
      if (box.height === 0) continue
      check(
        near(box.height, collapsed ? 40 : 44),
        'Menu row height matches its responsive mode'
      )
      if (collapsed) {
        check(
          near(box.width, 46),
          'Collapsed selection background is 46px wide'
        )
        const icon = button.querySelector('svg')?.getBoundingClientRect()
        check(
          Boolean(icon && near(icon.x + icon.width / 2, box.x + box.width / 2)),
          'Collapsed icon is centered'
        )
      }
    }
    if (collapsed) {
      check(
        near(sidebar.getBoundingClientRect().width, 72),
        'Collapsed sidebar stays 72px wide'
      )
      for (const group of sidebar.querySelectorAll('.workspace-nav-group')) {
        const rows = [...group.querySelectorAll('[data-sidebar="menu-button"]')]
        for (let index = 1; index < rows.length; index++) {
          check(
            near(
              rows[index].getBoundingClientRect().y -
                rows[index - 1].getBoundingClientRect().y,
              42
            ),
            'Collapsed icons have a 42px vertical pitch'
          )
        }
      }
      const content = sidebar.querySelector('[data-sidebar="content"]')
      check(
        content &&
          ['auto', 'scroll'].includes(getComputedStyle(content).overflowY),
        'Long collapsed navigation remains scrollable'
      )
    }
    if (mobile) {
      check(
        near(sidebar.getBoundingClientRect().width, 256),
        'Mobile drawer retains its expanded width'
      )
    }
    const footer = sidebar
      .querySelector('[data-sidebar="footer"]')
      ?.getBoundingClientRect()
    check(
      Boolean(footer && footer.bottom <= innerHeight + 1 && footer.top >= 0),
      'Account footer stays inside the viewport'
    )
  }
  if (failures.length) throw new Error([...new Set(failures)].join('\n'))
  return 'Workspace navigation visual regression checks passed'
})()

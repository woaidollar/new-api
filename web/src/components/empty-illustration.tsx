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
import type { LucideIcon } from 'lucide-react'
import { useId } from 'react'

import '@/styles/dashboard-empty.css'

export function EmptyIllustration({ icon: Icon }: { icon?: LucideIcon }) {
  const id = useId()
  return (
    <div className='dashboard-empty-art' aria-hidden='true'>
      <svg viewBox='0 0 220 112' fill='none' className='relative w-36 sm:w-48'>
        <defs>
          <linearGradient id={id} x1='0' y1='0' x2='0' y2='1'>
            <stop stopColor='var(--empty-paper)' />
            <stop offset='1' stopColor='var(--empty-tint)' />
          </linearGradient>
          <linearGradient id={`${id}-bar`} x1='0' y1='0' x2='0' y2='1'>
            <stop stopColor='currentColor' />
            <stop offset='1' stopColor='currentColor' stopOpacity='.42' />
          </linearGradient>
        </defs>
        <g className='dashboard-empty-sheet'>
          <rect
            x='62'
            y='17'
            width='89'
            height='69'
            rx='12'
            transform='rotate(-11 106 51)'
            fill='var(--empty-tint)'
            stroke='var(--empty-rim)'
          />
          <rect
            x='74'
            y='23'
            width='89'
            height='69'
            rx='12'
            fill={`url(#${id})`}
            stroke='var(--empty-rim)'
          />
          {Icon ? (
            <Icon x={98} y={37} width={40} height={40} strokeWidth={1.8} />
          ) : (
            <g fill={`url(#${id}-bar)`}>
              <rect x='90' y='60' width='9' height='15' rx='3' />
              <rect x='106' y='47' width='9' height='28' rx='3' />
              <rect x='122' y='54' width='9' height='21' rx='3' />
              <rect x='138' y='38' width='9' height='37' rx='3' />
            </g>
          )}
        </g>
        <path
          d='M43 46Q44 57 54 58Q44 59 43 70Q42 59 32 58Q42 57 43 46'
          fill='currentColor'
          opacity='.49'
        />
        <path
          d='M172 9Q173 22 185 23Q173 24 172 37Q171 22 159 23Q171 22 172 9'
          fill='currentColor'
        />
        <circle cx='186' cy='68' r='3' fill='var(--empty-rim)' />
        <circle cx='54' cy='27' r='2.5' fill='currentColor' opacity='.4' />
      </svg>
    </div>
  )
}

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
import { DEFAULT_LOGO, DEFAULT_SYSTEM_NAME } from '@/lib/constants'

export function HeaderLogo({ compact = false }: { compact?: boolean }) {
  const className = 'h-[27px] w-auto max-w-full object-contain'
  if (compact) {
    return (
      <img
        src={DEFAULT_LOGO}
        alt={DEFAULT_SYSTEM_NAME}
        width={34}
        height={27}
        className={className}
      />
    )
  }

  // Let the surrounding surface set the lettering independently of the animated X.
  return (
    <svg
      role='img'
      aria-label={DEFAULT_SYSTEM_NAME}
      width={139}
      height={27}
      viewBox='0 0 504.5 98'
      className={className}
      fill='var(--brand-letter-color)'
      fillRule='evenodd'
    >
      <path d='M0 98V0H39C62 0 75 12 75 32S61 65 39 65H16V98ZM16 14V51H38C51 51 59 44 59 32S51 14 38 14Z' />
      <path
        transform='translate(69 0)'
        d='M0 98L39 0H56L95 98H78L69 74H26L17 98ZM31 60H64L47.5 16Z'
      />
      <image href={DEFAULT_LOGO} x='171' width='123' height='98' />
      <path
        transform='translate(301 0)'
        d='M0 98L40 0H52L92 98H80.5L70 71H22L11.5 98ZM25.5 61.5H66.5L46 9Z'
      />
      <path
        transform='translate(405 0)'
        d='M0 98V0H38C60 0 73 11.5 73 31.5S59 63 38 63H10.5V98ZM10.5 9.5V53.5H38C53.5 53.5 62.5 45 62.5 31.5S53.5 9.5 38 9.5Z'
      />
      <path transform='translate(494 0)' d='M0 0H10.5V98H0Z' />
    </svg>
  )
}

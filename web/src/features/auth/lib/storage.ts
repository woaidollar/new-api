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
/**
 * Utilities for managing authentication-related browser storage
 */

// ============================================================================
// LocalStorage Keys
// ============================================================================

const STORAGE_KEYS = {
  AFFILIATE: 'aff',
  INVITATION_LINK: 'invitation-link-code',
  STATUS: 'status',
} as const

// ============================================================================
// Affiliate Code Storage
// ============================================================================

/**
 * Get affiliate code from localStorage
 */
export function getAffiliateCode(): string {
  if (typeof window === 'undefined') return ''
  const linkCode = getInvitationLinkCode()
  if (linkCode) return linkCode
  try {
    return window.localStorage.getItem(STORAGE_KEYS.AFFILIATE) ?? ''
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Failed to get affiliate code:', error)
    return ''
  }
}

/**
 * Save affiliate code to localStorage
 */
export function saveAffiliateCode(code: string): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEYS.AFFILIATE, code)
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Failed to save affiliate code:', error)
  }
}

// Keep link attribution separate from manually entered codes for this tab.
export function getInvitationLinkCode(): string {
  if (typeof window === 'undefined') return ''
  const fromUrl = new URLSearchParams(window.location.search).get('aff')?.trim()
  if (fromUrl) return fromUrl
  try {
    return window.sessionStorage.getItem(STORAGE_KEYS.INVITATION_LINK) ?? ''
  } catch {
    return ''
  }
}

export function saveInvitationLinkCode(code: string): void {
  if (typeof window === 'undefined' || !code) return
  saveAffiliateCode(code)
  try {
    window.sessionStorage.setItem(STORAGE_KEYS.INVITATION_LINK, code)
  } catch {
    // The URL still supplies the code on the current page.
  }
}

export function clearInvitationLinkCode(): void {
  if (typeof window === 'undefined') return
  try {
    const code = window.sessionStorage.getItem(STORAGE_KEYS.INVITATION_LINK)
    window.sessionStorage.removeItem(STORAGE_KEYS.INVITATION_LINK)
    if (code && window.localStorage.getItem(STORAGE_KEYS.AFFILIATE) === code) {
      window.localStorage.removeItem(STORAGE_KEYS.AFFILIATE)
    }
  } catch {
    // Storage may be unavailable.
  }
}

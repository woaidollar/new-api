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
import { useTranslation } from 'react-i18next'
import {
  PiNotePencilLight as PromptIcon,
  PiFrameCornersLight as Frame,
  PiCubeLight as Box,
  PiClipboardTextLight as ClipboardList,
  PiCreditCardLight as CreditCard,
  PiFileTextLight as FileText,
  PiGiftLight as Gift,
  PiKeyLight as Key,
  PiSquaresFourLight as LayoutDashboard,
  PiLightbulbLight as Lightbulb,
  PiListChecksLight as ListTodo,
  PiPlugsLight as PlugZap,
  PiBroadcastLight as Radio,
  PiHardDrivesLight as ServerCog,
  PiGearSixLight as Settings,
  PiShieldCheckLight as ShieldCheck,
  PiTicketLight as Ticket,
  PiUserCircleLight as User,
  PiUsersLight as Users,
  PiWalletLight as Wallet,
  PiTreeStructureLight as Workflow,
} from 'react-icons/pi'

import type { SidebarBadges, SidebarData } from '@/components/layout/types'
import { ROLE } from '@/lib/roles'

/**
 * Root navigation groups for the application sidebar.
 *
 * These are shown when the URL does not match any nested sidebar view
 * registered in `layout/lib/sidebar-view-registry.ts`.
 */
export function useSidebarData(badges: SidebarBadges = {}): SidebarData {
  const { t } = useTranslation()

  return {
    navGroups: [
      {
        id: 'access',
        title: t('Access & API Calls'),
        items: [
          {
            title: t('API Keys'),
            url: '/keys',
            icon: Key,
          },
          {
            title: t('Usage Logs'),
            url: '/usage-logs/common',
            icon: FileText,
          },
        ],
      },
      {
        id: 'chat',
        title: t('Creative Workspace'),
        items: [
          {
            title: t('Creative Studio'),
            url: '/inspiration',
            icon: Lightbulb,
          },
          {
            title: t('Infinite Canvas'),
            url: '/canvas',
            icon: Frame,
          },
          {
            title: t('Prompt Library'),
            url: '/asset-center',
            icon: PromptIcon,
          },
        ],
      },
      {
        id: 'general',
        title: t('Status & Monitoring'),
        items: [
          {
            title: t('Dashboard'),
            url: '/dashboard/overview',
            activeUrls: [
              '/dashboard/models',
              '/dashboard/flow',
              '/dashboard/users',
            ],
            icon: LayoutDashboard,
          },
          {
            title: t('Audit Logs'),
            url: '/usage-logs/audit',
            icon: ClipboardList,
          },
          {
            title: t('Task Logs'),
            url: '/usage-logs/task',
            activeUrls: ['/usage-logs/drawing'],
            configUrls: ['/usage-logs/drawing', '/usage-logs/task'],
            icon: ListTodo,
          },
          {
            title: t('Security & Access'),
            url: '/security',
            icon: ShieldCheck,
          },
        ],
      },
      {
        id: 'personal',
        title: t('Account & Funds'),
        items: [
          {
            title: t('Wallet / Top Up'),
            url: '/wallet',
            icon: Wallet,
          },
          {
            title: t('Invite Rewards'),
            url: '/affiliate',
            icon: Gift,
          },
          {
            title: t('Profile'),
            url: '/profile',
            icon: User,
          },
        ],
      },
      {
        id: 'admin',
        title: t('Admin'),
        items: [
          {
            title: t('Channels'),
            url: '/channels',
            icon: Radio,
          },
          {
            title: t('Models'),
            url: '/models/metadata',
            icon: Box,
          },
          {
            title: t('Users'),
            url: '/users',
            icon: Users,
          },
          {
            title: t('Redemption Codes'),
            url: '/redemption-codes',
            icon: Ticket,
          },
          {
            title: t('Subscriptions'),
            url: '/subscriptions',
            icon: CreditCard,
          },
          {
            title: t('System Info'),
            url: '/system-info',
            icon: ServerCog,
            requiredRole: ROLE.SUPER_ADMIN,
          },
          {
            title: t('Plugins'),
            url: '/task-plugins',
            icon: PlugZap,
            requiredRole: ROLE.SUPER_ADMIN,
          },
          {
            title: t('Request processing'),
            url: '/request-processing',
            icon: Workflow,
            requiredRole: ROLE.SUPER_ADMIN,
          },
          {
            title: t('System Settings'),
            url: '/system-settings/site',
            activeUrls: ['/system-settings'],
            icon: Settings,
            requiredRole: ROLE.SUPER_ADMIN,
            // Model pricing lives in System Settings.
            badge: badges.modelPricing,
          },
        ],
      },
    ],
  }
}

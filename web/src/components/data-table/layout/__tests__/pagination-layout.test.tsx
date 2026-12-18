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
import {
  getCoreRowModel,
  getPaginationRowModel,
  useReactTable,
} from '@tanstack/react-table'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'

import { SectionPageLayout } from '@/components/layout/components/section-page-layout'

import { DataTablePage } from '../data-table-page'

const rows = [{ name: 'First record' }, { name: 'Second record' }]
const columns = [{ accessorKey: 'name', header: 'Name' }]

function Fixture(props: {
  empty?: boolean
  showPagination?: boolean
  fixedHeight?: boolean
  joinedPagination?: boolean
  showTableHeader?: boolean
}) {
  const table = useReactTable({
    data: props.empty ? [] : rows,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageIndex: 0, pageSize: 1 } },
  })
  return (
    <SectionPageLayout>
      <SectionPageLayout.Title>Records</SectionPageLayout.Title>
      <SectionPageLayout.Content>
        <DataTablePage
          table={table}
          columns={columns}
          compactPagination
          joinedPagination={props.joinedPagination}
          emptyTitle='No records'
          showPagination={props.showPagination}
          showTableHeader={props.showTableHeader}
          fixedHeight={props.fixedHeight}
        />
      </SectionPageLayout.Content>
    </SectionPageLayout>
  )
}

it('keeps pagination with the table in the page scroll area and changes the visible records', async () => {
  render(<Fixture />)
  const table = screen.getByRole('table')
  const next = screen.getByRole('button', { name: 'Go to next page' })
  const surface = table.closest('[data-slot="data-table-surface"]')
  expect(surface).toContainElement(next)
  expect(surface).toHaveClass('border', 'rounded-lg')
  expect(next.closest('[data-slot="section-page-scroll"]')).toContainElement(
    table
  )
  expect(next.closest('[data-slot="section-page-pagination"]')).toBeNull()
  await userEvent.click(next)
  expect(screen.getByText('Second record')).toBeVisible()
  expect(screen.queryByText('First record')).not.toBeInTheDocument()
})

it('keeps the empty table attached to disabled pagination', () => {
  render(<Fixture empty />)
  const next = screen.getByRole('button', { name: 'Go to next page' })
  expect(next).toBeDisabled()
  expect(next.closest('[data-slot="data-table-surface"]')).toContainElement(
    screen.getByText('No records')
  )
})

it('can hide column headings for an empty table while keeping the empty state', () => {
  render(<Fixture empty showTableHeader={false} />)
  expect(screen.queryByRole('columnheader')).not.toBeInTheDocument()
  expect(screen.getByText('No records')).toBeVisible()
})

it('omits the pagination bar when pagination is disabled', () => {
  render(<Fixture showPagination={false} />)
  expect(
    screen.queryByRole('button', { name: 'Go to next page' })
  ).not.toBeInTheDocument()
  expect(
    screen.getByRole('table').closest('[data-slot="data-table-surface"]')
  ).not.toHaveClass('border')
})

it('keeps mobile cards and pagination together in the page scroll area', () => {
  const matchMedia = window.matchMedia
  vi.stubGlobal('matchMedia', (query: string) => ({
    ...matchMedia(query),
    matches: query === '(max-width: 640px)',
  }))
  try {
    render(<Fixture />)
    const next = screen.getByRole('button', { name: 'Go to next page' })
    expect(next.closest('[data-slot="data-table-surface"]')).toContainElement(
      screen.getByText('First record')
    )
    expect(next.closest('[data-slot="section-page-scroll"]')).not.toBeNull()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  } finally {
    vi.unstubAllGlobals()
  }
})

it('uses one mobile outer frame and keeps the joined five-button pager', async () => {
  const matchMedia = window.matchMedia
  vi.stubGlobal('matchMedia', (query: string) => ({
    ...matchMedia(query),
    matches: query === '(max-width: 640px)',
  }))
  try {
    render(<Fixture joinedPagination />)
    const surface = screen
      .getByText('First record')
      .closest('[data-slot="data-table-surface"]')
    const mobileList = screen
      .getByText('First record')
      .closest('[data-slot="mobile-card-list"]')
    expect(surface).toHaveClass('border', 'rounded-lg')
    expect(mobileList).not.toHaveClass('border', 'rounded-lg')
    expect(
      screen.getByText('1', { selector: '[aria-current="page"]' })
    ).toBeVisible()
    for (const label of [
      'Go to first page',
      'Go to previous page',
      'Go to next page',
      'Go to last page',
    ]) {
      expect(screen.getByRole('button', { name: label })).toBeVisible()
    }
  } finally {
    vi.unstubAllGlobals()
  }
})

it('keeps the joined surface flexible when a consumer requests a fixed table height', () => {
  render(<Fixture fixedHeight />)
  expect(
    screen.getByRole('table').closest('[data-slot="data-table-surface"]')
  ).toHaveClass('flex', 'min-h-0', 'flex-1', 'flex-col')
  expect(
    screen
      .getByRole('button', { name: 'Go to next page' })
      .closest('[data-slot="data-table-pagination"]')
  ).toHaveClass('shrink-0')
})

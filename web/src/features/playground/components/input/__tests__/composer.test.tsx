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
import { render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'

import { DEFAULT_CONFIG, DEFAULT_PARAMETER_ENABLED } from '../../../constants'
import { PlaygroundInput } from '../playground-input'

it('keeps the composer opaque and editable when its empty send action is disabled', () => {
  render(
    <PlaygroundInput
      config={DEFAULT_CONFIG}
      parameterEnabled={DEFAULT_PARAMETER_ENABLED}
      models={[]}
      groups={[]}
      modelValue=''
      groupValue='default'
      onSubmit={vi.fn()}
      onModelChange={vi.fn()}
      onGroupChange={vi.fn()}
      onConfigChange={vi.fn()}
      onParameterEnabledChange={vi.fn()}
    />
  )
  const input = screen.getByPlaceholderText('Ask anything')
  expect(input).toBeEnabled()
  const composer = input.closest('[data-slot="input-group"]')
  expect(composer).toHaveClass(
    'bg-background',
    'has-disabled:opacity-100',
    'has-disabled:bg-background'
  )
  expect(composer?.querySelector('button:disabled')).not.toBeNull()
})

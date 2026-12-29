import { screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { ThemeToggle } from '~/components/theme/theme_toggle'
import { render } from '~/tests/test_utils'

const mocks = vi.hoisted(() => ({ setTheme: vi.fn() }))

vi.mock('next-themes', async (original) => ({
  ...(await original<typeof import('next-themes')>()),
  useTheme: () => ({ theme: 'light', setTheme: mocks.setTheme }),
}))

describe('ThemeToggle', () => {
  beforeEach(() => vi.clearAllMocks())

  it('offers the three themes and marks the current one', async () => {
    const { user } = render(<ThemeToggle />)

    await user.click(screen.getByRole('button', { name: 'Change theme' }))

    expect(screen.getAllByRole('menuitem')).toHaveLength(3)
    expect(screen.getByRole('menuitem', { name: /Light/ })).toContainElement(
      screen.getByLabelText('Current theme')
    )
  })

  it('applies the chosen theme', async () => {
    const { user } = render(<ThemeToggle />)

    await user.click(screen.getByRole('button', { name: 'Change theme' }))
    await user.click(screen.getByRole('menuitem', { name: 'Dark' }))

    expect(mocks.setTheme).toHaveBeenCalledWith('dark')
  })
})

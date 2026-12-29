import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * Keeps pages on the design tokens and the shared components. The component
 * library itself and the demo-only files are out of scope.
 */
const ROOT = join(__dirname, '..')
const SKIPPED = [
  'tests/',
  'components/ui/',
  'components/charts/',
  'components/theme_customizer.tsx',
  'components/theme/theme_status.tsx',
  'pages/ui_demo.tsx',
  'pages/data_grid_demo.tsx',
]

const sources = readdirSync(ROOT, { recursive: true, encoding: 'utf8' })
  .map((file) => file.replaceAll('\\', '/'))
  .filter((file) => file.endsWith('.tsx') && !SKIPPED.some((path) => file.startsWith(path)))
  .map((file) => ({ file: relative('.', file), code: readFileSync(join(ROOT, file), 'utf8') }))

const RULES: { rule: string; pattern: RegExp }[] = [
  {
    rule: 'uses color tokens, not the Tailwind palette',
    pattern:
      /\b(?:bg|text|border|ring|fill|stroke|from|to|via|divide)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|white|black)(?:-\d{2,3})?\b/,
  },
  { rule: 'uses Button instead of a bare <button>', pattern: /<button\b/ },
  { rule: 'uses ConfirmDialog, not browser dialogs', pattern: /\b(?:confirm|alert|prompt)\(/ },
  { rule: 'does not import the legacy ui/core components', pattern: /components\/ui\/core\// },
  { rule: 'formats dates with DateTime', pattern: /\.toLocale(?:Date|Time)?String\(/ },
]

describe('interface rules', () => {
  it('finds the pages to check', () => {
    expect(sources.length).toBeGreaterThan(20)
  })

  for (const { rule, pattern } of RULES) {
    it(rule, () => {
      expect(sources.filter(({ code }) => pattern.test(code)).map(({ file }) => file)).toEqual([])
    })
  }
})

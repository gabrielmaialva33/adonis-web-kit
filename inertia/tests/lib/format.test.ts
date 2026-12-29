import { describe, expect, it } from 'vitest'

import { formatDate, formatFileSize, initialsOf, pluralize } from '~/lib/format'

describe('display formatting', () => {
  it('picks the singular only for one', () => {
    expect(pluralize(0, 'file')).toBe('0 files')
    expect(pluralize(1, 'file')).toBe('1 file')
    expect(pluralize(1200, 'person', 'people')).toBe('1,200 people')
  })

  it('scales file sizes', () => {
    expect(formatFileSize(0)).toBe('0 B')
    expect(formatFileSize(512)).toBe('512 B')
    expect(formatFileSize(1536)).toBe('1.5 KB')
    expect(formatFileSize(10 * 1024 * 1024)).toBe('10.0 MB')
  })

  it('prints dates in the requested time zone', () => {
    const value = '2026-12-29T01:30:00.000Z'
    expect(formatDate(value, { timeZone: 'UTC' })).toBe('Dec 29, 2026')
    expect(formatDate(value, { timeZone: 'America/Sao_Paulo' })).toBe('Dec 28, 2026')
  })

  it('takes at most two initials', () => {
    expect(initialsOf('Marina')).toBe('M')
    expect(initialsOf('  Marina  de Souza ')).toBe('MD')
  })
})

import { describe, expect, it } from 'vitest'
import { parseCommand } from '../src/commands/parser'

describe('parseCommand', () => {
  it('parses /help', () => {
    expect(parseCommand('/help')).toEqual({ type: 'help' })
  })

  it('parses /list', () => {
    expect(parseCommand('/list')).toEqual({ type: 'list' })
  })

  it('parses /add mensal without amount', () => {
    const result = parseCommand('/add Netflix mensal 15')
    expect(result).toEqual({
      type: 'add',
      name: 'Netflix',
      cycle: 'mensal',
      dayOfMonth: 15,
      month: null,
      amount: null,
    })
  })

  it('parses /add mensal with amount (dot)', () => {
    const result = parseCommand('/add Netflix mensal 15 29.90')
    expect(result).toMatchObject({ type: 'add', amount: 29.9 })
  })

  it('parses /add mensal with amount (comma)', () => {
    const result = parseCommand('/add Spotify mensal 10 19,90')
    expect(result).toMatchObject({ type: 'add', amount: 19.9 })
  })

  it('parses /add anual with amount', () => {
    const result = parseCommand('/add Adobe anual 15/03 649.00')
    expect(result).toEqual({
      type: 'add',
      name: 'Adobe',
      cycle: 'anual',
      dayOfMonth: 15,
      month: 3,
      amount: 649.0,
    })
  })

  it('returns unknown for /add anual with bad date', () => {
    expect(parseCommand('/add Adobe anual 15')).toMatchObject({ type: 'unknown' })
  })

  it('returns unknown for day > 31', () => {
    expect(parseCommand('/add X mensal 32')).toMatchObject({ type: 'unknown' })
  })

  it('parses /del', () => {
    expect(parseCommand('/del Netflix')).toEqual({ type: 'del', name: 'Netflix' })
  })

  it('returns unknown for invalid command', () => {
    expect(parseCommand('/foo bar')).toMatchObject({ type: 'unknown' })
  })

  it('is case-insensitive for cycle', () => {
    const result = parseCommand('/add Netflix Mensal 15')
    expect(result).toMatchObject({ type: 'add', cycle: 'mensal' })
  })
})

import { z } from 'zod'

export type ParsedCommand =
  | { type: 'help' }
  | { type: 'list' }
  | { type: 'add'; name: string; cycle: 'mensal' | 'anual'; dayOfMonth: number; month: number | null; amount: number | null }
  | { type: 'del'; name: string }
  | { type: 'unknown'; raw: string }

const amountSchema = z
  .string()
  .regex(/^\d+([.,]\d{1,2})?$/)
  .transform((v) => parseFloat(v.replace(',', '.')))

/**
 * Parses a raw command string into a structured ParsedCommand.
 *
 * Supported formats:
 *   /help
 *   /list
 *   /add <nome> mensal <dia> [valor]
 *   /add <nome> anual <DD/MM> [valor]
 *   /del <nome>
 */
export function parseCommand(raw: string): ParsedCommand {
  const parts = raw.trim().split(/\s+/)
  const cmd = parts[0]?.toLowerCase()

  if (cmd === '/help') return { type: 'help' }
  if (cmd === '/list') return { type: 'list' }

  if (cmd === '/del') {
    const name = parts.slice(1).join(' ')
    if (!name) return { type: 'unknown', raw }
    return { type: 'del', name }
  }

  if (cmd === '/add') {
    // /add <nome> <mensal|anual> <dia|dd/mm> [valor]
    const cycle = parts[2]?.toLowerCase()
    if (cycle !== 'mensal' && cycle !== 'anual') return { type: 'unknown', raw }

    const dateArg = parts[3]
    if (!dateArg) return { type: 'unknown', raw }

    let dayOfMonth: number
    let month: number | null = null

    if (cycle === 'anual') {
      const match = dateArg.match(/^(\d{1,2})\/(\d{1,2})$/)
      if (!match) return { type: 'unknown', raw }
      dayOfMonth = parseInt(match[1], 10)
      month = parseInt(match[2], 10)
      if (dayOfMonth < 1 || dayOfMonth > 31) return { type: 'unknown', raw }
      if (month < 1 || month > 12) return { type: 'unknown', raw }
    } else {
      dayOfMonth = parseInt(dateArg, 10)
      if (isNaN(dayOfMonth) || dayOfMonth < 1 || dayOfMonth > 31) return { type: 'unknown', raw }
    }

    let amount: number | null = null
    if (parts[4]) {
      const parsed = amountSchema.safeParse(parts[4])
      if (!parsed.success) return { type: 'unknown', raw }
      amount = parsed.data
    }

    const name = parts[1]
    if (!name) return { type: 'unknown', raw }

    return { type: 'add', name, cycle, dayOfMonth, month, amount }
  }

  return { type: 'unknown', raw }
}

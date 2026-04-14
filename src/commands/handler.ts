import { parseCommand } from './parser'
import {
  addSubscription,
  listSubscriptions,
  deleteSubscription,
} from '../services/subscriptionService'

const MONTHS_PT = [
  '', 'jan', 'fev', 'mar', 'abr', 'mai', 'jun',
  'jul', 'ago', 'set', 'out', 'nov', 'dez',
]

const HELP_TEXT = `
📋 *Gerenciador de Assinaturas*

*Adicionar mensal:*
\`/add <nome> mensal <dia> [valor]\`
Ex: \`/add Netflix mensal 15 29.90\`

*Adicionar anual:*
\`/add <nome> anual <DD/MM> [valor]\`
Ex: \`/add Adobe anual 15/03 649.00\`

*Listar todas:*
\`/list\`

*Remover:*
\`/del <nome>\`
Ex: \`/del Netflix\`

*Ajuda:*
\`/help\`
`.trim()

export async function handleCommand(raw: string): Promise<string> {
  const cmd = parseCommand(raw)

  switch (cmd.type) {
    case 'help':
      return HELP_TEXT

    case 'list': {
      const subs = await listSubscriptions()
      if (subs.length === 0) return '📭 Nenhuma assinatura cadastrada ainda.\n\nUse /add para adicionar uma!'

      const lines = subs.map((s, i) => {
        const cycleLabel = s.cycle === 'anual' ? 'Anual' : 'Mensal'
        const dateLabel =
          s.cycle === 'anual' && s.month != null
            ? `${String(s.dayOfMonth).padStart(2, '0')}/${MONTHS_PT[s.month]}`
            : `dia ${s.dayOfMonth}`
        const amountLabel = s.amount != null ? ` • R$ ${s.amount.toFixed(2)}` : ''
        return `${i + 1}. *${s.name}* — ${cycleLabel}, ${dateLabel}${amountLabel}`
      })

      return `📋 *Suas assinaturas:*\n\n${lines.join('\n')}`
    }

    case 'add': {
      const existing = await listSubscriptions()
      const dup = existing.find((s) => s.name.toLowerCase() === cmd.name.toLowerCase())
      if (dup) return `⚠️ Já existe uma assinatura chamada *${cmd.name}*.\n\nUse /del ${cmd.name} para remover antes de re-adicionar.`

      await addSubscription({
        name: cmd.name,
        cycle: cmd.cycle,
        dayOfMonth: cmd.dayOfMonth,
        month: cmd.month,
        amount: cmd.amount,
      })

      const dateLabel =
        cmd.cycle === 'anual' && cmd.month != null
          ? `${String(cmd.dayOfMonth).padStart(2, '0')}/${MONTHS_PT[cmd.month]}`
          : `todo dia ${cmd.dayOfMonth}`
      const amountLabel = cmd.amount != null ? `\n💰 Valor: R$ ${cmd.amount.toFixed(2)}` : ''
      const cycleLabel = cmd.cycle === 'anual' ? 'Anual' : 'Mensal'

      return `✅ *${cmd.name}* adicionada!\n\n🔄 ${cycleLabel} — ${dateLabel}${amountLabel}`
    }

    case 'del': {
      const deleted = await deleteSubscription(cmd.name)
      if (!deleted) return `❌ Assinatura *${cmd.name}* não encontrada.\n\nUse /list para ver as disponíveis.`
      return `🗑️ *${cmd.name}* removida com sucesso!`
    }

    case 'unknown':
    default:
      return `❓ Comando não reconhecido: \`${raw}\`\n\nDigite /help para ver os comandos disponíveis.`
  }
}

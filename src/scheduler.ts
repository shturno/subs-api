import cron from 'node-cron'
import { getSubscriptionsDueTomorrow } from './services/subscriptionService'
import { sendMessage } from './services/whatsappService'

const MONTHS_PT = [
  '', 'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
]

function buildReminderMessage(name: string, cycle: string, dayOfMonth: number, month: number | null, amount: number | null): string {
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  const dd = String(tomorrow.getDate()).padStart(2, '0')
  const mm = String(tomorrow.getMonth() + 1).padStart(2, '0')
  const yyyy = tomorrow.getFullYear()

  const cycleLabel = cycle === 'anual' ? 'Anual' : 'Mensal'
  const billingDate =
    cycle === 'anual' && month != null
      ? `${String(dayOfMonth).padStart(2, '0')} de ${MONTHS_PT[month]}`
      : `dia ${dayOfMonth} de cada mês`

  const amountLine = amount != null ? `\n💰 Valor: *R$ ${amount.toFixed(2)}*` : ''

  return [
    `⚠️ *Lembrete de cobrança amanhã!*`,
    ``,
    `📦 *${name}*`,
    `🔄 ${cycleLabel} — ${billingDate}${amountLine}`,
    `📅 Data: ${dd}/${mm}/${yyyy}`,
  ].join('\n')
}

export function startScheduler(): void {
  const hour = parseInt(process.env.REMINDER_HOUR ?? '8', 10)
  const minute = parseInt(process.env.REMINDER_MINUTE ?? '0', 10)

  const cronExpression = `${minute} ${hour} * * *`
  console.log(`[scheduler] cron set to: ${cronExpression} (${hour}:${String(minute).padStart(2, '0')} daily)`)

  cron.schedule(cronExpression, async () => {
    console.log('[scheduler] checking for tomorrow billing...')

    try {
      const due = await getSubscriptionsDueTomorrow()

      if (due.length === 0) {
        console.log('[scheduler] no subscriptions due tomorrow')
        return
      }

      for (const sub of due) {
        const msg = buildReminderMessage(sub.name, sub.cycle, sub.dayOfMonth, sub.month, sub.amount)
        await sendMessage(msg)
        console.log(`[scheduler] reminder sent for: ${sub.name}`)
      }
    } catch (err) {
      console.error('[scheduler] error sending reminders:', err)
    }
  })
}

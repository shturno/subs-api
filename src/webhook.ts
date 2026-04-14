import { Router, Request, Response } from 'express'
import { handleCommand } from './commands/handler'
import { sendMessage } from './services/whatsappService'

export const webhookRouter = Router()

interface EvolutionWebhookBody {
  event?: string
  data?: {
    key?: {
      remoteJid?: string
      fromMe?: boolean
    }
    message?: {
      conversation?: string
      extendedTextMessage?: { text?: string }
    }
  }
}

const MY_NUMBER = process.env.MY_WHATSAPP_NUMBER ?? ''

webhookRouter.post('/', async (req: Request, res: Response) => {
  res.sendStatus(200)

  try {
    const body = req.body as EvolutionWebhookBody

    if (body.event !== 'messages.upsert') return

    const data = body.data
    if (!data?.key || !data?.message) return

    const { remoteJid, fromMe } = data.key

    const text =
      data.message.conversation?.trim() ??
      data.message.extendedTextMessage?.text?.trim() ??
      ''

    if (!text.startsWith('/')) return

    const senderNumber = remoteJid?.replace('@s.whatsapp.net', '') ?? ''
    const isSelf = fromMe === true || senderNumber === MY_NUMBER

    if (!isSelf) return

    console.log(`[webhook] command received: ${text}`)

    const reply = await handleCommand(text)
    await sendMessage(reply)
  } catch (err) {
    console.error('[webhook] error:', err)
  }
})

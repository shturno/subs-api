import express from 'express'
import { webhookRouter } from './webhook'
import { startScheduler } from './scheduler'
import { prisma } from './lib/prisma'

const app = express()
const PORT = process.env.PORT ?? '3000'

app.use(express.json())
app.use('/webhook', webhookRouter)

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

async function main() {
  try {
    await prisma.$connect()
    console.log('✅ Database connected')

    startScheduler()
    console.log('✅ Scheduler started')

    app.listen(PORT, () => {
      console.log(`✅ subs-api running on port ${PORT}`)
    })
  } catch (err) {
    console.error('❌ Failed to start:', err)
    process.exit(1)
  }
}

main()

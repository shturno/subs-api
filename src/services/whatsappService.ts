import axios from 'axios'

const BASE_URL = process.env.EVOLUTION_API_URL ?? 'http://localhost:8080'
const API_KEY = process.env.EVOLUTION_API_KEY ?? ''
const INSTANCE = process.env.EVOLUTION_INSTANCE ?? ''
const TO_NUMBER = process.env.MY_WHATSAPP_NUMBER ?? ''

export async function sendMessage(text: string): Promise<void> {
  const url = `${BASE_URL}/message/sendText/${INSTANCE}`

  await axios.post(
    url,
    {
      number: TO_NUMBER,
      text,
    },
    {
      headers: {
        apikey: API_KEY,
        'Content-Type': 'application/json',
      },
    }
  )
}

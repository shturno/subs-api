import { prisma } from '../lib/prisma'

export interface SubscriptionInput {
  name: string
  cycle: 'mensal' | 'anual'
  dayOfMonth: number
  month: number | null
  amount: number | null
}

export async function addSubscription(data: SubscriptionInput) {
  return prisma.subscription.create({
    data: {
      name: data.name,
      cycle: data.cycle,
      dayOfMonth: data.dayOfMonth,
      month: data.month ?? null,
      amount: data.amount ?? null,
    },
  })
}

export async function listSubscriptions() {
  return prisma.subscription.findMany({ orderBy: { createdAt: 'asc' } })
}

/** Deletes by name (case-insensitive). Returns true if something was deleted. */
export async function deleteSubscription(name: string): Promise<boolean> {
  const all = await listSubscriptions()
  const sub = all.find((s) => s.name.toLowerCase() === name.toLowerCase())
  if (!sub) return false
  await prisma.subscription.delete({ where: { id: sub.id } })
  return true
}

/** Returns subscriptions whose next charge is tomorrow. */
export async function getSubscriptionsDueTomorrow(): Promise<
  Awaited<ReturnType<typeof listSubscriptions>>
> {
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  const tomorrowDay = tomorrow.getDate()
  const tomorrowMonth = tomorrow.getMonth() + 1 // 1-indexed

  const all = await listSubscriptions()

  return all.filter((s) => {
    if (s.cycle === 'mensal') {
      return s.dayOfMonth === tomorrowDay
    }
    // anual: match both day and month
    return s.dayOfMonth === tomorrowDay && s.month === tomorrowMonth
  })
}

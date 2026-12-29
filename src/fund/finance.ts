import { activeGuests, hours, sponsorTotal, type Fund } from './model'
export function metrics(e: Fund, planned = false, count = e.planned) {
  const guests = activeGuests(e),
    n = planned ? count : guests.length
  const budget = planned ? e.plan : e.actual
  const sponsor = planned ? budget.sponsors : sponsorTotal(e)
  const rate = e.tickets.map((t) => guests.filter((g) => g.ticket === t.id).length)
  const potential = (size: number) => {
    // Preserve the current package mix, then fill spare capacity in ticket order.
    const weights = rate.some(Boolean) ? rate : e.tickets.map((t) => t.cap)
    const sum = weights.reduce((a, b) => a + b, 0) || 1
    const allocation = weights.map((w, i) => Math.min(Math.floor((size * w) / sum), e.tickets[i].cap))
    let left = size - allocation.reduce((a, b) => a + b, 0)
    const order = allocation
      .map((v, i) => ({ i, rem: (size * weights[i]) / sum - v }))
      .sort((a, b) => b.rem - a.rem)
    for (const { i } of order)
      if (left && allocation[i] < e.tickets[i].cap) {
        allocation[i]++
        left--
      }
    allocation.forEach((q, i) => {
      const extra = Math.min(left, e.tickets[i].cap - q)
      allocation[i] += extra
      left -= extra
    })
    return allocation.reduce((total, q, i) => total + q * e.tickets[i].price, 0)
  }
  const ticket = planned
    ? potential(n)
    : guests.filter((g) => g.paid === 'Paid').reduce((a, b) => a + b.amount, 0)
  const gross = ticket + sponsor + budget.sales + budget.donations
  const fixed = budget.fixed + budget.lodging + budget.transport
  const variable = (budget.food + budget.merch + budget.other) * (planned ? n : 1)
  const expense = Math.round((fixed + variable) * (1 + budget.contingency / 100)),
    net = gross - expense
  const paid = guests.filter((g) => g.paid === 'Paid').length
  const perHead = planned ? budget.food + budget.merch + budget.other : variable / (n || 1)
  const cap = capacity(e)
  let breakEven: number | null = null
  for (let i = 0; i <= cap; i++) {
    const receipts = planned ? potential(i) : i * (paid ? ticket / paid : e.tickets[0].price)
    if (
      receipts + gross - ticket >=
      Math.round((fixed + perHead * i) * (1 + budget.contingency / 100))
    ) {
      breakEven = i
      break
    }
  }
  return {
    gross,
    ticket,
    sponsor,
    fixed,
    variable,
    expense,
    net,
    n,
    paid,
    breakEven,
    perPerson: n ? net / n : 0,
    perHour: hours(e) ? gross / hours(e) : 0,
  }
}
export const capacity = (e: Fund) =>
  Math.min(
    e.capacity,
    e.tickets.reduce((a, b) => a + b.cap, 0),
  )

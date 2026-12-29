import { useState } from 'react'
import { Plus, ChevronRight, Building2 } from 'lucide-react'
import { useClub } from './club'
import {
  cash,
  dues,
  money,
  offset,
  owners,
  pct,
  sales,
  sponsorRevenue,
  uid,
  when,
  type Sponsor,
} from './data'
import {
  CheckList,
  Empty,
  Field,
  Filter,
  Finder,
  formValues,
  Heading,
  Modal,
  Panel,
  Person,
  Progress,
  Submit,
  Summary,
  Table,
  Tabs,
  Tag,
} from './ui'
import { categories, FinanceChart, ledger } from './dashboard'
import { months, Plot } from './charts'
const tiers = ['Platinum', 'Gold', 'Silver', 'Bronze'],
  dealStages = ['Enquiry', 'Proposal', 'Negotiation', 'Active', 'Closed']
function SponsorEditor() {
  const { s, patch, close, popup, today } = useClub()
  const sp = s.sponsors.find((x) => x.id === popup?.id)
  const [items, setItems] = useState(
    sp?.items ||
      ['Add website logo', 'Publish sponsor spotlight', 'Display match day signage'].map((name) => ({
        name,
        done: false,
      })),
  )
  const [item, setItem] = useState('')
  return (
    <Modal title={sp?.name || 'New sponsorship'}>
      <form
        className="form-grid"
        onSubmit={(e) => {
          e.preventDefault()
          const v = formValues(e.currentTarget)
          if (!v.name) return
          const sponsor: Sponsor = {
            id: sp?.id || uid(),
            enquiry: sp?.enquiry,
            name: v.name,
            owner: v.owner,
            stage: v.stage,
            tier: v.tier,
            renewal: v.renewal,
            value: +v.value,
            items: item.trim() ? [...items, { name: item.trim(), done: false }] : items,
          }
          patch(
            {
              sponsors: sp
                ? s.sponsors.map((x) => (x.id === sp.id ? sponsor : x))
                : [...s.sponsors, sponsor],
            },
            sponsor.name + (sp ? ' updated' : ' added'),
          )
          close()
        }}
      >
        {sp?.enquiry && (
          <div className="span-all sub-panel">
            <b>Website enquiry</b>
            <p>
              {sp.enquiry.name} · {sp.enquiry.email}
            </p>
            <p>{sp.enquiry.message}</p>
          </div>
        )}
        <Field full label="Business name" required name="name" defaultValue={sp?.name} />
        <Field label="Deal stage" name="stage" options={dealStages} defaultValue={sp?.stage} />
        <Field
          label="Relationship owner"
          name="owner"
          options={owners}
          defaultValue={sp?.owner || owners[6]}
        />
        <Field label="Tier" options={tiers} name="tier" defaultValue={sp?.tier} />
        <Field
          label="Contract value ($)"
          name="value"
          min={0}
          required
          type="number"
          defaultValue={sp?.value}
        />
        <Field
          label="Renewal date"
          type="date"
          required
          name="renewal"
          defaultValue={sp?.renewal || offset(today, 365)}
          full
        />
        <div className="span-all">
          <h3>Activation commitments</h3>
          <CheckList items={items} onChange={setItems} />
          <div className="flex gap-2">
            <label className="finder grow">
              <input
                aria-label="New deliverable"
                placeholder="New deliverable"
                value={item}
                onChange={(e) => setItem(e.target.value)}
              />
            </label>
            <button
              type="button"
              className="btn"
              disabled={!item.trim()}
              onClick={() => {
                setItems([...items, { name: item.trim(), done: false }])
                setItem('')
              }}
            >
              Add
            </button>
          </div>
        </div>
        <small className="span-all">
          Active agreements count toward collected sponsorship revenue in this demo.
        </small>
        <Submit label={sp ? 'Save changes' : 'Add sponsor'} />
      </form>
    </Modal>
  )
}
const businesses = [
  ['High Plains Coffee', 'Catering', 'Ava Davis', 'Member', 'Coffee carts and team breakfasts'],
  ['Alpine Wealth Group', 'Finance', 'Nick Kennedy', 'Alumni', 'Accounting and financial planning'],
  ['South Platte Studio', 'Design', 'Sophie Bennett', 'Member', 'Brand identity and event signage'],
  ['Red Rocks Electrical', 'Trades', 'Owen West', 'Alumni', 'Commercial electrical services'],
  ['Westside Tours', 'Travel', 'Mia Clarke', 'Member', 'Group travel and airport transfers'],
  ['Mile High Brewing', 'Hospitality', 'Jack Thompson', 'Member', 'Private functions and team dinners'],
]
function Sponsors() {
  const { s, show, patch } = useClub()
  const [tab, set] = useState(0),
    [q, search] = useState(''),
    [stage, filter] = useState('All stages')
  const live = s.sponsors.filter((x) => x.stage === 'Active'),
    deals = s.sponsors.filter((x) => !['Active', 'Closed'].includes(x.stage)),
    remaining = live.flatMap((x) => x.items).filter((i) => !i.done).length
  const list = (tab === 1 ? live : s.sponsors).filter(
    (x) =>
      (tab === 1 || stage === 'All stages' || x.stage === stage) &&
      x.name.toLowerCase().includes(q.toLowerCase()),
  )
  function jump(t: number) {
    set(t)
    filter('All stages')
    search('')
  }
  return (
    <div className="page">
      <Heading title="Sponsorship" description="Commercial relationships, agreements and activations.">
        <button className="btn primary" onClick={() => show('sponsor')}>
          <Plus />
          Add sponsor
        </button>
      </Heading>
      <Summary
        values={[
          [
            'Sponsorship revenue',
            money(sponsorRevenue(s)),
            pct(sponsorRevenue(s), 40000) + '% of $40,000 target',
            () => jump(1),
          ],
          [
            'Open pipeline',
            money(deals.reduce((v, x) => v + x.value, 0)),
            deals.length + ' deals',
            () => jump(0),
          ],
          ['Active partners', live.length, 'View agreements', () => jump(1)],
          ['Deliverables due', remaining, 'View commitments', () => jump(2)],
        ]}
      />
      <Tabs
        options={['Pipeline', 'Agreements', 'Activations', 'Business Network']}
        value={tab}
        set={jump}
      />
      {tab < 2 && (
        <>
          <div className="actions">
            <Finder placeholder="Search sponsors" value={q} set={search} />
            {tab === 0 && (
              <Filter label="Stage" options={['All stages', ...dealStages]} value={stage} set={filter} />
            )}
          </div>
          <Panel>
            <Table
              heads={['Business', 'Stage', 'Tier', 'Value', 'Owner', 'Renewal', '']}
              rows={list.map((sp) => [
                <button className="font-semibold" onClick={() => show('sponsor', sp.id)}>
                  {sp.name}
                </button>,
                <Tag tone={sp.stage === 'Active' ? 'green' : 'blue'}>{sp.stage}</Tag>,
                sp.tier,
                money(sp.value),
                <Person small name={sp.owner} />,
                when(sp.renewal, true),
                <button className="link" onClick={() => show('sponsor', sp.id)}>
                  Manage
                  <ChevronRight />
                </button>,
              ])}
            />
          </Panel>
        </>
      )}
      {tab === 2 && (
        <div className="two">
          {live.map((x) => (
            <Panel
              title={x.name}
              key={x.id}
              actions={
                <button className="link" onClick={() => show('sponsor', x.id)}>
                  Edit
                </button>
              }
            >
              <Progress value={pct(x.items.filter((i) => i.done).length, x.items.length)} />
              <CheckList
                items={x.items}
                onChange={(items) =>
                  patch(
                    { sponsors: s.sponsors.map((sp) => (sp.id === x.id ? { ...sp, items } : sp)) },
                    'Activation updated',
                  )
                }
              />
            </Panel>
          ))}
          {!live.length && <Empty>No active partnerships yet</Empty>}
        </div>
      )}
      {tab === 3 && (
        <>
          <div className="split">
            <h2>Bulldogs Business Network</h2>
            <Finder value={q} set={search} placeholder="Search businesses" />
          </div>
          <div className="two">
            {businesses
              .filter((b) => b.join(' ').toLowerCase().includes(q.toLowerCase()))
              .map(([name, category, owner, status, desc]) => (
                <Panel
                  title={
                    <>
                      <Building2 className="accent" />
                      {name}
                    </>
                  }
                  key={name}
                  actions={<Tag>{category}</Tag>}
                >
                  <p className="mb-4">{desc}</p>
                  <Person
                    name={owner}
                    info={status + ' · ' + owner.toLowerCase().replace(' ', '.') + '@example.com'}
                  />
                </Panel>
              ))}
          </div>
          {!businesses.some((b) => b.join(' ').toLowerCase().includes(q.toLowerCase())) && (
            <Empty>No matching businesses</Empty>
          )}
        </>
      )}
    </div>
  )
}
function InvoiceForm() {
  const { s, today, patch, close } = useClub()
  return (
    <Modal title="New invoice">
      <form
        className="form-grid"
        onSubmit={(e) => {
          e.preventDefault()
          const v = formValues(e.currentTarget)
          if (!v.name) return
          patch(
            {
              invoices: [
                ...s.invoices,
                { id: uid(), name: v.name, amount: +v.amount, date: v.date, paid: false },
              ],
            },
            'Invoice created',
          )
          close()
        }}
      >
        <Field label="Event or funding source" name="name" required full />
        <Field label="Amount ($)" name="amount" required type="number" min={1} />
        <Field type="date" label="Due date" name="date" required defaultValue={offset(today, 14)} />
        <Submit label="Create invoice" />
      </form>
    </Modal>
  )
}
function Finance() {
  const { s, today, sub, go, patch, show } = useClub()
  const [tab, set] = useState(sub === 'invoices' ? 2 : 0),
    [period, pick] = useState('Annual'),
    [category, filter] = useState('All categories')
  const month = months.indexOf(period)
  const data = ledger(s).filter((d) => category === 'All categories' || category === d.name)
  const total = (v: number[]) => (month === -1 ? v.reduce((a, b) => a + b, 0) : v[month])
  const income = data.reduce((v, d) => v + total(d.income), 0),
    expense = data.reduce((v, d) => v + total(d.spend), 0),
    budget = ledger(s).reduce((a, b) => a + b.budget, 0)
  const due = s.invoices.filter((x) => !x.paid)
  return (
    <div className="page">
      <Heading title="Finance" description={'Treasurer’s overview · As of ' + when(today, true)}>
        <button className="btn primary" onClick={() => show('invoice')}>
          <Plus />
          New invoice
        </button>
      </Heading>
      <Summary
        values={[
          ['Cash balance', money(cash(s)), '$28,000 opening balance', () => show('metric', 4)],
          ['Annual budget', money(budget), 'Expenditure limit', () => set(1)],
          ['Membership dues', money(dues(s)), 'View unpaid members', () => go(2, 'unpaid')],
          [
            'Outstanding',
            money(due.reduce((a, b) => a + b.amount, 0)),
            due.length + ' invoices',
            () => set(2),
          ],
        ]}
      />
      <Tabs
        options={['Overview', 'Budget vs actual', 'Invoices', 'Nationals forecast']}
        value={tab}
        set={set}
      />
      {tab < 2 && (
        <>
          <div className="actions">
            <Filter label="Period" options={['Annual', ...months]} value={period} set={pick} />
            <Filter
              label="Category"
              options={['All categories', ...categories]}
              value={category}
              set={filter}
            />
          </div>
          {tab === 0 && (
            <div className="dash-grid">
              <FinanceChart category={category} month={month} />
              <Panel title={period === 'Annual' ? 'Year to date' : period + ' ' + s.year}>
                <div className="rows">
                  {[
                    ['Revenue', income],
                    ['Expenditure', expense],
                    ['Net result', income - expense],
                  ].map(([n, v]) => (
                    <div className="row split" key={n}>
                      {n}
                      <b className={+v < 0 ? 'red' : ''}>{money(+v)}</b>
                    </div>
                  ))}
                </div>
                <div className="mt-6">
                  <b>Event profitability · Season</b>
                  <p className="mt-1">
                    {money(totalAnnual(ledger(s)[3].income) - 4450)} net after $4,450 in costs
                  </p>
                </div>
              </Panel>
            </div>
          )}
          <Panel title={tab === 1 ? 'Budget vs actual' : 'Category breakdown'}>
            <Table
              heads={[
                'Category',
                'Revenue',
                'Expenditure',
                tab === 1 ? 'Annual budget' : 'Net result',
                tab === 1 ? 'Budget used' : '',
              ]}
              rows={data.map((x) => [
                x.name,
                money(total(x.income)),
                money(total(x.spend)),
                money(tab === 1 ? x.budget : total(x.income) - total(x.spend)),
                tab === 1 && x.budget ? (
                  <div className="min-w-24">
                    <Progress value={pct(total(x.spend), x.budget)} />
                    <small>{pct(total(x.spend), x.budget)}%</small>
                  </div>
                ) : null,
              ])}
            />
          </Panel>
        </>
      )}
      {tab === 2 && (
        <Panel title="Invoice register">
          <Table
            heads={['Invoice', 'Amount', 'Due', 'Status', '']}
            rows={s.invoices.map((x) => [
              x.name,
              money(x.amount),
              when(x.date, true),
              <Tag tone={x.paid ? 'green' : x.date < today ? 'red' : 'amber'}>
                {x.paid ? 'Paid' : x.date < today ? 'Overdue' : 'Outstanding'}
              </Tag>,
              <button
                className="btn compact"
                onClick={() =>
                  patch(
                    { invoices: s.invoices.map((i) => (i.id === x.id ? { ...i, paid: !i.paid } : i)) },
                    x.paid ? 'Payment reversed' : 'Payment recorded',
                  )
                }
              >
                {x.paid ? 'Undo payment' : 'Record payment'}
              </button>,
            ])}
          />
        </Panel>
      )}
      {tab === 3 && (
        <Panel
          title="Nationals expenditure forecast"
          actions={<Tag tone="green">Within $18,000 budget</Tag>}
        >
          <Table
            heads={['Item', 'Paid', 'Forecast', 'Remaining']}
            rows={['Flights', 'Accommodation', 'Ground transport', 'Entry fees', 'Total'].map((n, i) => {
              const paid = [3000, 1800, 300, 1500, 6600][i],
                forecast = [8100, 5400, 2400, 1500, 17400][i]
              return [n, money(paid), money(forecast), money(forecast - paid)]
            })}
          />
        </Panel>
      )}
    </div>
  )
}
const totalAnnual = (values: number[]) => values.reduce((a, b) => a + b, 0)
function StockEditor() {
  const { s, popup, patch, close } = useClub()
  const sale = popup?.kind === 'order'
  const [index, set] = useState(Number(popup?.id || 0))
  const p = s.products[index]
  return (
    <Modal title={sale ? 'New merchandise order' : 'Update stock'}>
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault()
          const v = formValues(e.currentTarget),
            quantity = +v.qty
          if (sale && !v.name) return
          patch(
            {
              products: s.products.map((x, i) =>
                i === index
                  ? {
                      ...x,
                      stock: sale ? x.stock - quantity : quantity,
                      sold: x.sold + (sale ? quantity : 0),
                    }
                  : x,
              ),
              ...(sale
                ? {
                    orders: [
                      { id: uid(), index, name: v.name, quantity, fulfilled: false },
                      ...s.orders,
                    ],
                  }
                : {}),
            },
            sale ? 'Paid order recorded' : 'Inventory updated',
          )
          close()
        }}
      >
        <label className="field">
          Product
          <select value={index} onChange={(e) => set(+e.target.value)}>
            {s.products.map((x, i) => (
              <option key={i} value={i}>
                {x.name}
              </option>
            ))}
          </select>
        </label>
        {sale && <Field name="name" label="Customer name" required />}
        <Field
          key={index}
          type="number"
          label={sale ? 'Quantity · ' + p.stock + ' available' : 'Units in stock'}
          name="qty"
          min={sale ? 1 : 0}
          max={sale ? p.stock : undefined}
          defaultValue={sale ? 1 : p.stock}
          required
        />
        {sale && (
          <small>
            Each unit is {money(p.price)}. Recording a paid order updates sales, inventory and the club
            balance.
          </small>
        )}
        {sale && p.stock === 0 ? (
          <span className="red">Out of stock</span>
        ) : (
          <Submit label={sale ? 'Record paid order' : 'Save stock'} />
        )}
      </form>
    </Modal>
  )
}
function Store() {
  const { s, patch, show } = useClub()
  const [tab, set] = useState(0),
    [low, filter] = useState(false)
  const profit = s.products.reduce((v, x) => v + x.sold * (x.price - x.cost), 0)
  return (
    <div className="page">
      <Heading title="Merchandise" description="Club shop inventory, sales and fulfilment.">
        <button className="btn primary" onClick={() => show('order')}>
          <Plus />
          New order
        </button>
      </Heading>
      <Summary
        values={[
          [
            'Sales',
            money(sales(s)),
            s.products.reduce((v, x) => v + x.sold, 0) + ' units sold',
            () => set(2),
          ],
          ['Gross profit', money(profit), pct(profit, sales(s)) + '% margin', () => set(2)],
          [
            'Low stock',
            s.products.filter((p) => p.stock < 6).length,
            '5 or fewer units',
            () => {
              filter(true)
              set(0)
            },
          ],
          [
            'Outstanding orders',
            s.orders.filter((x) => !x.fulfilled).length,
            'Awaiting fulfilment',
            () => set(1),
          ],
        ]}
      />
      <Tabs
        options={['Inventory', 'Orders', 'Sales performance']}
        value={tab}
        set={(t) => {
          filter(false)
          set(t)
        }}
      />
      {tab === 0 && (
        <Panel
          title="Product inventory"
          actions={
            <label className="actions text-sm">
              <input type="checkbox" checked={low} onChange={() => filter(!low)} />
              Low stock only
            </label>
          }
        >
          <Table
            heads={['Product', 'Unit price', 'Stock', 'Status', 'Sold', 'Revenue', '']}
            rows={s.products.flatMap((x, i) =>
              low && x.stock > 5
                ? []
                : [
                    [
                      <b>{x.name}</b>,
                      money(x.price),
                      x.stock,
                      <Tag tone={x.stock < 6 ? 'amber' : 'green'}>
                        {x.stock < 6 ? 'Low stock' : 'In stock'}
                      </Tag>,
                      x.sold,
                      money(x.sold * x.price),
                      <button className="btn compact" onClick={() => show('stock', i)}>
                        Update stock
                      </button>,
                    ],
                  ],
            )}
          />
        </Panel>
      )}
      {tab === 1 && (
        <Panel title="Recent orders">
          <Table
            heads={['Customer', 'Item', 'Quantity', 'Total', 'Status', '']}
            rows={s.orders.map((o) => [
              <span>
                {o.name}
                {o.email && <small>{o.email}</small>}
              </span>,
              [s.products[o.index].name, o.size].filter(Boolean).join(' · '),
              o.quantity,
              money(s.products[o.index].price * o.quantity),
              <Tag tone={o.fulfilled ? 'green' : 'amber'}>
                {o.fulfilled ? 'Fulfilled' : 'Paid · pending'}
              </Tag>,
              <button
                className="btn compact"
                onClick={() =>
                  patch(
                    {
                      orders: s.orders.map((x) =>
                        o.id === x.id ? { ...o, fulfilled: !o.fulfilled } : x,
                      ),
                    },
                    o.fulfilled ? 'Order reopened' : 'Order fulfilled',
                  )
                }
              >
                {o.fulfilled ? 'Reopen' : 'Mark fulfilled'}
              </button>,
            ])}
          />
        </Panel>
      )}
      {tab === 2 && (
        <Panel title="Sales by product">
          <Plot
            bar
            dollars
            names={['Sales', 'Gross profit']}
            secondColor="#12aa80"
            data={s.products.map((x) => ({
              label: x.name,
              value: x.price * x.sold,
              prev: (x.price - x.cost) * x.sold,
            }))}
          />
        </Panel>
      )}
    </div>
  )
}
export default function Commercial({ modal }: { modal?: boolean }) {
  const { page, popup } = useClub()
  if (modal)
    return popup?.kind === 'sponsor' ? (
      <SponsorEditor />
    ) : popup?.kind === 'invoice' ? (
      <InvoiceForm />
    ) : (
      <StockEditor />
    )
  return page === 5 ? <Sponsors /> : page === 6 ? <Finance /> : <Store />
}

import { useEffect, useState, useRef } from 'react'
import { ArrowRight, CheckCircle2, Minus, Plus, ShoppingBag, X } from 'lucide-react'
import { useClub } from '../club'
import { money, uid } from '../data'
import { formValues } from '../formValues'
import { Banner } from './shared'

type Line = { index: number; size: string; quantity: number }
function Product({
  index,
  remaining,
  add,
}: {
  index: number
  remaining: number
  add: (line: Line) => void
}) {
  const { s } = useClub()
  const p = s.products[index]
  const [size, select] = useState(index < 3 ? 'M' : 'One size')
  return (
    <div className="db-product">
      <div className="db-merch" style={{ backgroundPosition: index * 25 + '% center' }} />
      <h3>
        {p.name}
        <strong>{money(p.price)}</strong>
      </h3>
      <div>
        {index < 3 ? (
          <select aria-label={p.name + ' size'} value={size} onChange={(e) => select(e.target.value)}>
            {['XS', 'S', 'M', 'L', 'XL', 'XXL'].map((opt) => (
              <option key={opt}>{opt}</option>
            ))}
          </select>
        ) : (
          <span>One size</span>
        )}
        <button
          className="db-button db-ghost"
          onClick={() => add({ index, quantity: 1, size })}
          disabled={!remaining}
        >
          {remaining ? 'Add to bag' : p.stock ? 'All in bag' : 'Sold out'}
          <Plus />
        </button>
      </div>
    </div>
  )
}
export function Shop() {
  const { s, patch } = useClub()
  const key = 'bulldogs:bag:' + s.year
  const [cart, set] = useState<Line[]>(() => {
    try {
      return JSON.parse(sessionStorage.getItem(key) || '[]')
    } catch {
      return []
    }
  })
  const bag = useRef<HTMLDivElement>(null)
  const [hidden, hide] = useState(false)
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => hide(!entries[0].isIntersecting))
    if (bag.current) observer.observe(bag.current)
    return () => observer.disconnect()
  }, [])
  const [placed, confirm] = useState(false)
  const [checkout, start] = useState(false)
  useEffect(() => {
    try {
      sessionStorage.setItem(key, JSON.stringify(cart))
    } catch {
      /* In-memory bag */
    }
  }, [cart, key])
  function amount(index: number) {
    return cart.reduce((sum, item) => sum + (item.index === index ? item.quantity : 0), 0)
  }
  function update(line: Line, delta: number) {
    const current = cart.find((x) => x.index === line.index && x.size === line.size)
    confirm(false)
    set(
      current
        ? cart
            .map((x) => (x === current ? { ...x, quantity: x.quantity + delta } : x))
            .filter((x) => x.quantity > 0)
        : [...cart, line],
    )
    if (current && cart.length === 1 && current.quantity + delta <= 0) start(false)
  }
  const total = cart.reduce((sum, item) => sum + item.quantity * s.products[item.index].price, 0)
  const valid = s.products.every((p, i) => amount(i) <= p.stock)
  return (
    <>
      <Banner title="Club shop" kicker="Bulldogs merchandise" art="game" />
      <div className="db-wrap db-section db-store">
        <div className="db-products">
          {s.products.map((p, i) => (
            <Product
              key={p.name}
              index={i}
              remaining={Math.max(0, p.stock - amount(i))}
              add={(line) => update(line, 1)}
            />
          ))}
        </div>
        {hidden && cart.length > 0 && (
          <button
            className="db-view-bag db-button"
            onClick={() => bag.current?.scrollIntoView({ block: 'center' })}
          >
            <ShoppingBag /> View bag · {money(total)}
          </button>
        )}
        <div className="db-panel db-bag" ref={bag}>
          <h2>
            <ShoppingBag />
            Your bag ({cart.reduce((n, x) => n + x.quantity, 0)})
          </h2>
          <div aria-live="polite">
            {placed ? (
              <>
                <CheckCircle2 />
                <h3>Demo order placed</h3>
                <p>Order recorded for club pickup. No payment was taken.</p>
              </>
            ) : !cart.length ? (
              <p>Your bag is empty.</p>
            ) : (
              cart.map((item) => {
                const p = s.products[item.index]
                return (
                  <div className="db-item" key={item.index + item.size}>
                    <div>
                      {p.name} · {item.size}
                      <button
                        aria-label={'Remove ' + p.name + ' ' + item.size}
                        onClick={() => update(item, -item.quantity)}
                      >
                        <X />
                      </button>
                    </div>
                    <div>
                      <div className="db-count">
                        <button
                          aria-label={'Decrease ' + p.name + ' ' + item.size}
                          onClick={() => update(item, -1)}
                        >
                          <Minus />
                        </button>
                        {item.quantity}
                        <button
                          aria-label={'Increase ' + p.name + ' ' + item.size}
                          disabled={p.stock <= amount(item.index)}
                          onClick={() => update(item, 1)}
                        >
                          <Plus />
                        </button>
                      </div>
                      {money(p.price * item.quantity)}
                    </div>
                  </div>
                )
              })
            )}
          </div>
          {cart.length > 0 && (
            <>
              <h3>Total {money(total)}</h3>
              <p>Pickup at club training · Demo orders only</p>
              {!valid && <p role="alert">Stock has changed. Reduce quantities to continue.</p>}
              {checkout ? (
                <form
                  className="db-form"
                  onSubmit={(e) => {
                    e.preventDefault()
                    if (!valid) return
                    const { name, email } = formValues(e.currentTarget)
                    if (!name || !email) return
                    patch(
                      {
                        orders: [
                          ...cart.map((x) => ({ ...x, name, email, fulfilled: false, id: uid() })),
                          ...s.orders,
                        ],
                        products: s.products.map((p, i) => ({
                          ...p,
                          stock: p.stock - amount(i),
                          sold: p.sold + amount(i),
                        })),
                      },
                      'Website order recorded for ' + name,
                    )
                    set([])
                    confirm(true)
                    start(false)
                    requestAnimationFrame(() => bag.current?.scrollIntoView({ block: 'center' }))
                  }}
                >
                  <label>
                    Full name
                    <input name="name" required pattern=".*\S.*" maxLength={80} />
                  </label>
                  <label>
                    Email address
                    <input name="email" type="email" required maxLength={160} />
                  </label>
                  <small>Use fictional details. Payment is simulated locally.</small>
                  <button className="db-button" disabled={!valid}>
                    Place demo order
                    <ArrowRight />
                  </button>
                </form>
              ) : (
                <button className="db-button" disabled={!valid} onClick={() => start(true)}>
                  Checkout <ArrowRight />
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </>
  )
}

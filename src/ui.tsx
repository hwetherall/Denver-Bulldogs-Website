import { type ReactNode, type ComponentProps } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import * as Dropdown from '@radix-ui/react-dropdown-menu'
import { ArrowRight, Check, ChevronDown, Search, X, Inbox, ArrowUpRight } from 'lucide-react'
import { owners, programs } from './data'
import { useClub } from './club'
type Child = { children: ReactNode }
export function Avatar({ name, program, size = 32 }: { name: string; program?: string; size?: number }) {
  const i = owners.indexOf(name),
    f = program ? program === programs[1] : i % 2 === 1
  const n = Array.from(name).reduce((v, k) => (v * 367 + k.charCodeAt(0)) >>> 0, 0)
  const photo =
    i >= 0
      ? [32, 47, 11, 65, 68, 12, 57, 23][i]
      : (f
          ? [32, 11, 68, 52, 36, 75, 55, 22, 45, 33, 20, 57]
          : [12, 47, 52, 23, 36, 75, 65, 55, 22, 45, 33, 20])[n % 12]
  return i >= 0 || program ? (
    <img
      className="avatar"
      alt=""
      width={size}
      height={size}
      src={'/images/' + (f ? 'women' : 'men') + photo + '.jpg'}
    />
  ) : (
    <span className="initials" style={{ width: size, height: size }}>
      {name
        .split(' ')
        .map((k) => k[0])
        .slice(0, 2)}
    </span>
  )
}
export function Person({
  name,
  program,
  small,
  info,
}: {
  name: string
  program?: string
  small?: boolean
  info?: ReactNode
}) {
  return (
    <span className="person">
      <Avatar name={name} program={program} size={small ? 24 : 34} />
      <span>
        {name}
        {info && <small>{info}</small>}
      </span>
    </span>
  )
}
export function Modal({ title, children, wide = false }: { title: ReactNode; wide?: boolean } & Child) {
  const { close } = useClub()
  return (
    <Dialog.Root
      open
      onOpenChange={(v) => {
        if (!v) close()
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="overlay" />
        <Dialog.Content aria-describedby={undefined} className={'modal ' + (wide ? 'wide' : '')}>
          <div className="modal-top">
            <Dialog.Title>{title}</Dialog.Title>
            <Dialog.Close aria-label="Close" className="icon-btn">
              <X />
            </Dialog.Close>
          </div>
          <div className="modal-body">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
export function Menu({ trigger, children, label }: { trigger: ReactNode; label: string } & Child) {
  return (
    <Dropdown.Root modal={false}>
      <Dropdown.Trigger asChild>
        <button aria-label={label} className="menu-trigger">
          {trigger}
        </button>
      </Dropdown.Trigger>
      <Dropdown.Portal>
        <Dropdown.Content align="end" sideOffset={8} className="menu">
          {children}
        </Dropdown.Content>
      </Dropdown.Portal>
    </Dropdown.Root>
  )
}
export function Item({ children, onClick, active }: { onClick: () => void; active?: boolean } & Child) {
  return (
    <Dropdown.Item onSelect={onClick}>
      {children}
      {active && <Check className="ml-auto text-blue-500" />}
    </Dropdown.Item>
  )
}
export function Heading({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children?: ReactNode
}) {
  return (
    <div className="heading split">
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {children && <div className="actions">{children}</div>}
    </div>
  )
}
export function Panel({
  title,
  actions,
  children,
  className = '',
}: { title?: ReactNode; actions?: ReactNode; className?: string } & Child) {
  return (
    <section className={'panel ' + className}>
      {title && (
        <div className="panel-head split">
          <h2>{title}</h2>
          {actions}
        </div>
      )}
      {children}
    </section>
  )
}
export function LinkButton({
  onClick,
  children,
  external = false,
}: { onClick: () => void; external?: boolean } & Child) {
  return (
    <button className="link" onClick={onClick}>
      {children}
      {external ? <ArrowUpRight /> : <ArrowRight />}
    </button>
  )
}
export function Tabs({
  options,
  value,
  set,
}: {
  options: string[]
  value: number
  set: (v: number) => void
}) {
  return (
    <div className="tabs" role="tablist">
      {options.map((label, i) => (
        <button role="tab" key={label} aria-selected={i === value} onClick={() => set(i)}>
          {label}
        </button>
      ))}
    </div>
  )
}
export function Filter({
  label,
  options,
  value,
  set,
  small = false,
}: {
  label: string
  options: string[]
  value: string
  set: (v: string) => void
  small?: boolean
}) {
  return (
    <span className={'filter ' + (small ? 'small' : '')}>
      <select aria-label={label} value={value} onChange={(e) => set(e.target.value)}>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
      <ChevronDown />
    </span>
  )
}
export function Finder({
  placeholder,
  value,
  set,
}: {
  placeholder: string
  value: string
  set: (v: string) => void
}) {
  return (
    <label className="finder">
      <Search />
      <input
        type="search"
        aria-label={placeholder}
        placeholder={placeholder}
        value={value}
        onChange={(e) => set(e.target.value)}
      />
    </label>
  )
}
export function Tag({ children, tone = 'gray' }: Child & { tone?: string }) {
  return <span className={'tag ' + tone}>{children}</span>
}
export function Progress({ value, color }: { value: number; color?: string }) {
  return (
    <div className="progress" role="progressbar" aria-label="Progress" aria-valuenow={value}>
      <span style={{ width: Math.max(0, Math.min(100, value)) + '%', background: color }} />
    </div>
  )
}
export function Empty({ children }: Child) {
  return (
    <div className="empty">
      <Inbox />
      {children}
    </div>
  )
}
export function Summary({ values }: { values: [string, ReactNode, ReactNode?, (() => void)?][] }) {
  return (
    <div className="summary">
      {values.map(([label, value, detail, fn]) => {
        const content = (
          <>
            <span>
              {label}
              {fn && <ArrowUpRight size={15} />}
            </span>
            <strong>{value}</strong>
            {detail && <small>{detail}</small>}
          </>
        )
        return fn ? (
          <button className="panel" key={label} onClick={fn}>
            {content}
          </button>
        ) : (
          <div className="panel" key={label}>
            {content}
          </div>
        )
      })}
    </div>
  )
}
export function Table({ heads, rows }: { heads: string[]; rows: ReactNode[][] }) {
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            {heads.map((k) => (
              <th key={k}>{k}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <Empty>No matching records</Empty>}
    </div>
  )
}
export function Field({
  label,
  options,
  full,
  ...props
}: { label: string; options?: string[]; full?: boolean } & ComponentProps<'input'>) {
  return (
    <label className={'field ' + (full ? 'span-all' : '')}>
      {label}
      {options ? (
        <select
          name={props.name}
          required={props.required}
          defaultValue={props.defaultValue}
          disabled={props.disabled}
        >
          {options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      ) : (
        <input {...props} />
      )}
    </label>
  )
}
export function Submit({ label = 'Save changes' }: { label?: string }) {
  const { close } = useClub()
  return (
    <div className="submit-row span-all actions justify-end">
      <button type="button" className="btn" onClick={close}>
        Cancel
      </button>
      <button className="btn primary" type="submit">
        {label}
      </button>
    </div>
  )
}
export function CheckList({
  items,
  onChange,
}: {
  items: { name: string; done: boolean }[]
  onChange: (items: { name: string; done: boolean }[]) => void
}) {
  return (
    <div className="checklist">
      {items.map((v, i) => (
        <label key={i} className={v.done ? 'done' : ''}>
          <input
            type="checkbox"
            checked={v.done}
            onChange={() => onChange(items.map((t, j) => (j === i ? { ...t, done: !v.done } : t)))}
          />
          {v.name}
        </label>
      ))}
    </div>
  )
}
export function Fields({ pairs }: { pairs: [string, ReactNode][] }) {
  return (
    <dl className="fields">
      {pairs.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  )
}
export { formValues } from './formValues'

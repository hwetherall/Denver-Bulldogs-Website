import { lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import './style.css'
import { ClubProvider, useClub } from './club'
import { FundProvider, useFunds, FUND } from './fund/store'

const Website = lazy(() => import('./site/Website'))
const Workspace = lazy(() => import('./Workspace'))
const Fundraising = lazy(() => import('./fund/Fundraising'))

function Routes() {
  const { website, sub, notice } = useClub()
  const { publicView } = useFunds()
  return (
    <Suspense
      fallback={
        <div role="status" className="empty">
          Loading…
        </div>
      }
    >
      {website ? <Website /> : publicView ? <Fundraising key={sub} /> : <Workspace />}
      {publicView && notice && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}
    </Suspense>
  )
}

function FundRoot() {
  const { s, page, sub } = useClub()
  const year = page === FUND && sub.startsWith('public/') ? sub.split('/')[1] : s.year
  return (
    <FundProvider key={year}>
      <Routes />
    </FundProvider>
  )
}

createRoot(document.getElementById('root')!).render(
  <ClubProvider>
    <FundRoot />
  </ClubProvider>,
)

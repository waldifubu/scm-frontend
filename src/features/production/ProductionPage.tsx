import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Navigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import type { UserDto } from '../../shared/api/types'
import { formatMoment } from '../../shared/lib/format'
import { LoadingBar, ReloadBar } from '../../shared/ui/LoadingBar'
import { Pager } from '../../shared/ui/Pager'
import { meQueryOptions } from '../auth/auth'
import { mayProduce } from '../stock/production'
import { ProduceButton } from '../stock/ProduceButton'
import {
  latestRunQueryOptions,
  productionRunsQueryOptions,
  storehouseLabel,
  type ProductionRunEntry,
} from './productionHistory'
import { lastSeenRun, markRunSeen } from './seen'

const PAGE_SIZE = 10

/** What was produced: every run that built something, newest first, with the units it built. */
export function ProductionPage() {
  const { data: user } = useQuery(meQueryOptions)
  if (!user) return null
  if (!mayProduce(user)) return <Navigate to="/" />
  return <Runs user={user} />
}

function Runs({ user }: { user: UserDto }) {
  const [page, setPage] = useState(0)
  // What had been looked at when the page was opened: runs after it stay marked as new while it is open.
  const [seenBefore] = useState(() => lastSeenRun(user.id))
  const runs = useQuery({
    ...productionRunsQueryOptions(page, PAGE_SIZE),
    placeholderData: keepPreviousData,
  })
  const latestId = useQuery(latestRunQueryOptions).data?.content[0]?.id

  useEffect(() => {
    if (latestId !== undefined) markRunSeen(user.id, latestId)
  }, [latestId, user.id])

  return (
    <section>
      <h1 className="h3 mb-3">Production</h1>
      <ProduceButton />
      <div className="mt-4">
        {runs.error && (
          <p className="text-danger" role="alert">
            {runs.error.message}
          </p>
        )}
        {runs.isPending && <LoadingBar label="Loading production runs…" />}
        {runs.data && (
          <>
            <ReloadBar active={runs.isFetching} />
            {runs.data.content.length === 0 ? (
              <p className="text-body-secondary">Nothing has been produced yet.</p>
            ) : (
              runs.data.content.map((run) => (
                <Run key={run.id} run={run} isNew={run.id > seenBefore} />
              ))
            )}
            <Pager page={page} size={PAGE_SIZE} total={runs.data.total} onPage={setPage} />
          </>
        )}
      </div>
    </section>
  )
}

function Run({ run, isNew }: { run: ProductionRunEntry; isNew: boolean }) {
  return (
    <article className="card mb-3">
      <div className="card-header d-flex flex-wrap align-items-center gap-2">
        <h2 className="h6 mb-0">{formatMoment(run.producedAt)}</h2>
        <span className="text-body-secondary">
          {run.items.length} unit{run.items.length === 1 ? '' : 's'} · by {run.producedByName}
        </span>
        {isNew && <span className="badge text-bg-success ms-auto">new</span>}
      </div>
      <div className="table-responsive">
        <table className="table table-striped table-sm mb-0">
          <thead>
            <tr>
              <th>product</th>
              <th>sku</th>
              <th>parts from</th>
              <th>booked into</th>
            </tr>
          </thead>
          <tbody>
            {run.items.map((item, index) => (
              <tr key={`${item.sku}-${index}`}>
                <td>{item.productName ?? ''}</td>
                <td>
                  <small className="font-monospace">{item.sku}</small>
                </td>
                <td>{storehouseLabel(item.componentStorehouseName, item.componentStorehouseId)}</td>
                <td>{storehouseLabel(item.storehouseName, item.storehouseId)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </article>
  )
}

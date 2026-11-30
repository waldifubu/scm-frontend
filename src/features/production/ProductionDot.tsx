import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { latestRunQueryOptions } from './productionHistory'
import { useLastSeenRun } from './seen'

/** A green blinking dot while there is a production run this user has not looked at; it leads to the list. */
export function ProductionDot({ userId }: { userId: number }) {
  const latest = useQuery(latestRunQueryOptions).data?.content[0]
  const seen = useLastSeenRun(userId)
  if (!latest || latest.id <= seen) return null
  return (
    <Link
      to="/production"
      className="production-dot-link"
      aria-label="New production results"
      title="New production results"
    >
      <span className="production-dot" aria-hidden="true" />
    </Link>
  )
}

import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { latestRunQueryOptions, productionKey } from './productionHistory'
import { connectProductionStream, PRODUCTION_EVENTS_URL, type EventStream } from './stream'

/**
 * Listens for production runs while `enabled` and the tab is visible, and has the pages that show their effects
 * read again. A hidden tab holds no connection: a browser allows only a few per server over HTTP/1.1, and a stream
 * in every tab would use them up. Coming back opens it again, which reads what was missed.
 */
export function useProductionStream(enabled: boolean) {
  const queryClient = useQueryClient()

  useEffect(() => {
    if (!enabled || typeof EventSource === 'undefined') return
    let disconnect: (() => void) | undefined

    const read = (...keys: (readonly string[])[]) =>
      keys.forEach((queryKey) => void queryClient.invalidateQueries({ queryKey }))

    const follow = () => {
      if (document.visibilityState === 'hidden') {
        disconnect?.()
        disconnect = undefined
        return
      }
      disconnect ??= connectProductionStream({
        open: () =>
          new EventSource(PRODUCTION_EVENTS_URL, { withCredentials: true }) as EventStream,
        onOpen: () => read(productionKey),
        onRun: () => read(productionKey, ['stock'], ['products']),
        // Through the query cache, so a session that is really over sends the user to the login.
        recover: () => queryClient.fetchQuery({ ...latestRunQueryOptions, staleTime: 0 }),
      })
    }

    follow()
    document.addEventListener('visibilitychange', follow)
    return () => {
      document.removeEventListener('visibilitychange', follow)
      disconnect?.()
    }
  }, [enabled, queryClient])
}

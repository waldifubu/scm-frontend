import { queryOptions } from '@tanstack/react-query'
import { api } from '../../shared/api/client'
import type { Schemas } from '../../shared/api/types'

/** The production history (`GET /production/runs`): every run that built something, newest first. */
export type ProductionRunItem = Schemas['ProductionRunItemDto']
export type ProductionRunEntry = Schemas['ProductionRunResponse']
export type ProductionRunPage = Schemas['PageResponseProductionRunResponse']

/** Everything cached about production hangs below this key, so one invalidation reaches all of it. */
export const productionKey = ['production'] as const

export const productionRunsQueryOptions = (page: number, size: number) =>
  queryOptions({
    queryKey: [...productionKey, 'runs', page, size],
    queryFn: () => api<ProductionRunPage>(`/production/runs?page=${page}&size=${size}`),
  })

/** The newest run alone: what the dot and the "seen" mark go by. */
export const latestRunQueryOptions = productionRunsQueryOptions(0, 1)

/** A storehouse as a person reads it: its name, or the id where the name is gone. */
export function storehouseLabel(name: string | null, id: number): string {
  return name ?? `#${id}`
}

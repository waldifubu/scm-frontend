import { queryOptions } from '@tanstack/react-query'
import { api } from '../../shared/api/client'

/**
 * An account the login page offers (`GET /auth/accounts`). A development aid the backend has switched off unless
 * configured, and kept out of its API description - hence the type is written here.
 */
export type LoginAccount = {
  username: string
  firstName: string
  lastName: string
  email: string
  primaryRole: string
  lastLogin: string | null
}

/** `VITE_SHOW_LOGIN_USERS=true` in `.env`; without it the list is not even asked for. */
export function showsLoginUsers(
  setting: string | undefined = import.meta.env.VITE_SHOW_LOGIN_USERS,
) {
  return setting?.trim().toLowerCase() === 'true'
}

export const loginAccountsQueryOptions = queryOptions({
  queryKey: ['login-accounts'],
  queryFn: () => api<LoginAccount[]>('/auth/accounts'),
  enabled: showsLoginUsers(),
  // A 404 is the normal answer where the list is switched off.
  retry: false,
  // Fresh every time the login page is opened: the last login has just changed.
  staleTime: 0,
})

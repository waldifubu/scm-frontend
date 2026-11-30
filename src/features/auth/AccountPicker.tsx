import { useQuery } from '@tanstack/react-query'
import { formatMoment } from '../../shared/lib/format'
import { loginAccountsQueryOptions } from './loginAccounts'

/** The button's icon: head and shoulders. */
function UserIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" />
    </svg>
  )
}

/**
 * The accounts to log in with, to pick one: a click puts its user name into the login form. Nothing at all is shown
 * where the backend does not offer the list.
 */
export function AccountPicker({ onPick }: { onPick: (username: string) => void }) {
  const { data } = useQuery(loginAccountsQueryOptions)
  if (!data || data.length === 0) return null

  return (
    // 20px from the top: the page's padding of 16px and these 4px.
    <div className="card shadow-sm w-100" style={{ maxWidth: '48rem', marginTop: '1px' }}>
      <div className="card-body p-0">
        <h2 className="h6 px-3 pt-3 mb-2">Choose an account</h2>
        <div className="table-responsive" style={{ maxHeight: '40vh' }}>
          <table className="table table-sm table-hover align-middle small mb-0">
            <thead className="table-light sticky-top">
              <tr>
                <th>Primary role</th>
                <th>Name</th>
                <th>Email</th>
                <th>Last login</th>
              </tr>
            </thead>
            <tbody>
              {data.map((account) => (
                // The whole row picks; the button in it is the way for a keyboard.
                <tr
                  key={account.username}
                  style={{ cursor: 'pointer' }}
                  onClick={() => onPick(account.username)}
                >
                  <td>
                    <span className="badge text-bg-secondary fw-normal text-uppercase">
                      {account.primaryRole}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-link btn-sm p-0 d-inline-flex align-items-center gap-1 text-decoration-none text-start"
                      title={`Log in as ${account.username}`}
                    >
                      <UserIcon />
                      {`${account.firstName} ${account.lastName}`}
                    </button>
                    <div className="text-body-secondary">{account.username}</div>
                  </td>
                  <td>{account.email}</td>
                  <td className="text-nowrap">
                    {account.lastLogin ? formatMoment(account.lastLogin) : 'never'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

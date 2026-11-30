/** The settings read from `.env`. Only `VITE_` variables reach the page, readable by anybody - never a secret. */
interface ImportMetaEnv {
  readonly VITE_SHOW_LOGIN_USERS?: string
}

import { createClient } from '@aws-amplifygen3/backend-client-js'

let client: ReturnType<typeof createClient<any>> | undefined

/** One client for sign-in and data. Call only from browser code. */
export function backend() {
  if (!client) {
    const url = import.meta.env.AMPLIFY_BACKEND_URL as string
    const key = import.meta.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY as string
    client = createClient(url, key)
  }
  return client
}

export const backendConfigured = Boolean(import.meta.env.AMPLIFY_BACKEND_URL)

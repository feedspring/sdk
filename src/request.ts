export const API_URL = 'https://api.feedspring.com/graphql'

export type ErrorCode =
  | 'feed_not_found'
  | 'feed_not_active'
  /** The feed has a list of domains and this page is not on it. */
  | 'origin_not_allowed'
  | 'views_limit_reached'
  | 'query_too_complex'
  | 'internal_error'
  /** The public key belongs to a feed of another source. */
  | 'feed_type_mismatch'
  // Any other code of the API, or `http_<status>`.
  | (string & {})

export interface FeedspringError {
  code: ErrorCode
  message: string
}

export type Result<T> =
  { data: T; error?: undefined } | { data?: undefined; error: FeedspringError }

export interface RequestOptions {
  /** Another API, for example a local one. */
  apiUrl?: string
}

const send = async <T>(
  url: string,
  query: string,
  variables: Record<string, unknown>
): Promise<Result<T>> => {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  })

  let body: {
    data?: T | null
    errors?: { message: string; extensions?: { code?: string } }[]
  }

  try {
    body = await response.json()
  } catch {
    throw new Error(
      `Feedspring API returned an invalid response (${response.status})`
    )
  }

  if (body.errors?.length) {
    const [first] = body.errors

    return {
      error: {
        code: first.extensions?.code ?? 'unknown_error',
        message: first.message,
      },
    }
  }

  if (!response.ok || !body.data) {
    return {
      error: {
        code: `http_${response.status}`,
        message: `Request failed (${response.status})`,
      },
    }
  }

  return { data: body.data }
}

const cache = new Map<string, Promise<Result<unknown>>>()

/**
 * Sends a query to the public GraphQL API.
 *
 * Every successful request of a feed is a view of your plan, so identical calls
 * share one request until the page is reloaded. Failed ones are not kept, and
 * nothing is retried on its own: a view may be counted although its response
 * got lost.
 *
 * Errors of the API resolve to `{ error }`. Network failures reject.
 */
export const request = <T = any>(
  query: string,
  variables: Record<string, unknown>,
  { apiUrl = API_URL }: RequestOptions = {}
): Promise<Result<T>> => {
  const key = JSON.stringify([apiUrl, query, variables])
  let pending = cache.get(key)

  if (!pending) {
    pending = send<T>(apiUrl, query, variables)
    cache.set(key, pending)

    const forget = () => cache.delete(key)
    pending.then((result) => result.error && forget(), forget)
  }

  return pending as Promise<Result<T>>
}

import { FeedspringError } from './error.js'

export const API_URL = 'https://api.feedspring.com/graphql'

export type Result<T> =
  { data: T; error?: undefined } | { data?: undefined; error: FeedspringError }

export interface RequestOptions {
  /** Another API, for example a local one. */
  apiUrl?: string
}

const fail = (...args: ConstructorParameters<typeof FeedspringError>) => ({
  error: new FeedspringError(...args),
})

// Never rejects: every failure is an `error` of the result.
const send = async <T>(
  url: string,
  query: string,
  variables: Record<string, unknown>
): Promise<Result<T>> => {
  let response: Response

  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, variables }),
    })
  } catch (cause) {
    return fail('network_error', 'Failed to reach the Feedspring API', {
      cause,
    })
  }

  const { status } = response
  let body: {
    data?: T | null
    errors?: { message: string; extensions?: { code?: string } }[]
  } | null

  try {
    body = await response.json()
  } catch (cause) {
    // Reading the body fails too when the connection breaks in the middle.
    return cause instanceof SyntaxError
      ? fail(
          'invalid_response',
          'Feedspring API returned an invalid response',
          {
            status,
            cause,
          }
        )
      : fail('network_error', 'Failed to read the response', { status, cause })
  }

  if (body?.errors?.length) {
    const [first] = body.errors

    return fail(first.extensions?.code ?? 'unknown_error', first.message, {
      status,
    })
  }

  if (!response.ok) {
    return fail(`http_${status}`, `Request failed (${status})`, { status })
  }

  if (!body?.data) {
    return fail(
      'invalid_response',
      'Feedspring API returned an invalid response',
      { status }
    )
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
 * Errors of the API and network failures resolve to `{ error }`.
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

    pending.then((result) => result.error && cache.delete(key))
  }

  return pending as Promise<Result<T>>
}

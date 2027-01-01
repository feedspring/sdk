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
  /** The API could not be reached, or the connection broke. */
  | 'network_error'
  /** The response is not what a GraphQL API sends. */
  | 'invalid_response'
  // Any other code of the API, or `http_<status>`.
  | (string & {})

export class FeedspringError extends Error {
  override name = 'FeedspringError'
  readonly code: ErrorCode
  /** HTTP status of the response, if one has arrived. */
  readonly status?: number

  constructor(
    code: ErrorCode,
    message: string,
    { status, cause }: { status?: number; cause?: unknown } = {}
  ) {
    super(message, cause === undefined ? undefined : { cause })

    this.code = code
    this.status = status
  }
}

import { FeedspringError } from './error.js'
import {
  dribbbleQuery,
  googleReviewsQuery,
  instagramQuery,
  tiktokQuery,
} from './queries.js'
import type {
  DribbbleFeedQuery,
  GoogleReviewsFeedQuery,
  InstagramFeedQuery,
  TikTokFeedQuery,
} from './queries.generated.js'
import { request, type RequestOptions, type Result } from './request.js'

type FeedOf<Query extends { feed: unknown }, Typename extends string> = Extract<
  NonNullable<Query['feed']>,
  { __typename: Typename }
>

export type InstagramFeed = FeedOf<InstagramFeedQuery, 'InstagramFeedData'>
export type TikTokFeed = FeedOf<TikTokFeedQuery, 'TikTokFeedData'>
export type DribbbleFeed = FeedOf<DribbbleFeedQuery, 'DribbbleFeedData'>
export type GoogleReviewsFeed = FeedOf<
  GoogleReviewsFeedQuery,
  'GoogleReviewsFeedData'
>

export interface ClientOptions extends RequestOptions {
  /** The public key of the feed. */
  publicKey: string
}

export interface ImageOptions {
  /** Width of the large images in pixels. Request about twice the shown one. */
  imageWidth?: number
}

export const createClient = ({ publicKey, ...options }: ClientOptions) => {
  /** Your own query, which gets `$publicKey` of the client. */
  const query = <T = any>(
    document: string,
    variables: Record<string, unknown> = {}
  ) => request<T>(document, { publicKey, ...variables }, options)

  const load = async <Feed extends { __typename: string }>(
    typename: Feed['__typename'],
    document: string,
    variables?: Record<string, unknown>
  ): Promise<Result<Feed>> => {
    const result = await query<{ feed: { __typename: string } | null }>(
      document,
      variables
    )

    if (result.error) return { error: result.error }

    const { feed } = result.data

    if (!feed) {
      return {
        error: new FeedspringError('feed_not_found', 'Feed not found'),
      }
    }

    if (feed.__typename !== typename) {
      return {
        error: new FeedspringError(
          'feed_type_mismatch',
          `The feed is ${feed.__typename}, not ${typename}`
        ),
      }
    }

    return { data: feed as Feed }
  }

  return {
    request: query,
    getInstagramFeed: ({ imageWidth = 1200 }: ImageOptions = {}) =>
      load<InstagramFeed>('InstagramFeedData', instagramQuery, { imageWidth }),
    getTikTokFeed: ({ imageWidth = 800 }: ImageOptions = {}) =>
      load<TikTokFeed>('TikTokFeedData', tiktokQuery, { imageWidth }),
    getDribbbleFeed: ({ imageWidth = 1200 }: ImageOptions = {}) =>
      load<DribbbleFeed>('DribbbleFeedData', dribbbleQuery, { imageWidth }),
    getGoogleReviewsFeed: () =>
      load<GoogleReviewsFeed>('GoogleReviewsFeedData', googleReviewsQuery),
  }
}

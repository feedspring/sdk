/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] }
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> =
  | T
  | {
      [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never
    }
export type InstagramMediaType = 'CAROUSEL' | 'IMAGE' | 'VIDEO'

export type InstagramFeedQueryVariables = Exact<{
  publicKey: string
  imageWidth: number
}>

export type InstagramFeedQuery = {
  feed:
    | { __typename: 'DribbbleFeedData' }
    | { __typename: 'GoogleReviewsFeedData' }
    | {
        __typename: 'InstagramFeedData'
        profile: {
          bio: string
          followerCount: number | string
          followingCount: number | string
          fullName: string
          username: string
          avatar: { url: string } | null
        } | null
        posts: {
          nodes: Array<{
            id: string
            mediaType: InstagramMediaType
            url: string
            likeCount: number | string
            commentCount: number | string
            publishedAt: string | null
            caption: string
            username: string | null
            fullName: string | null
            image: { url: string } | null
            avatar: { url: string } | null
            children: Array<{
              id: string
              mediaType: InstagramMediaType
              image: { url: string } | null
            }>
          }>
        }
      }
    | { __typename: 'TikTokFeedData' }
    | null
}

export type TikTokFeedQueryVariables = Exact<{
  publicKey: string
  imageWidth: number
}>

export type TikTokFeedQuery = {
  feed:
    | { __typename: 'DribbbleFeedData' }
    | { __typename: 'GoogleReviewsFeedData' }
    | { __typename: 'InstagramFeedData' }
    | {
        __typename: 'TikTokFeedData'
        profile: {
          id: string
          displayName: string
          bio: string
          url: string
          followingCount: number | string
          likeCount: number | string
          isVerified: boolean
          followerCount: number | string
          avatar: { url: string } | null
        }
        videos: {
          nodes: Array<{
            id: string
            url: string
            embedUrl: string
            embedHtml: string
            title: string
            description: string
            publishedAt: string | null
            viewCount: number | string
            likeCount: number | string
            shareCount: number | string
            commentCount: number | string
            durationSeconds: number
            cover: { url: string } | null
          }>
        }
      }
    | null
}

export type DribbbleFeedQueryVariables = Exact<{
  publicKey: string
  imageWidth: number
}>

export type DribbbleFeedQuery = {
  feed:
    | {
        __typename: 'DribbbleFeedData'
        profile: {
          id: string
          bio: string
          createdAt: string | null
          followerCount: number | string
          url: string
          websiteUrl: string | null
          location: string
          username: string
          name: string
          isPro: boolean
          avatar: { url: string } | null
        }
        shots: {
          nodes: Array<{
            id: string
            url: string
            title: string
            publishedAt: string
            updatedAt: string
            tags: Array<string>
            image: { url: string } | null
            team: {
              id: string
              bio: string
              createdAt: string | null
              followerCount: number | string
              url: string
              websiteUrl: string | null
              location: string
              username: string
              name: string
              isPro: boolean
              avatar: { url: string } | null
            } | null
          }>
        }
      }
    | { __typename: 'GoogleReviewsFeedData' }
    | { __typename: 'InstagramFeedData' }
    | { __typename: 'TikTokFeedData' }
    | null
}

export type GoogleReviewsFeedQueryVariables = Exact<{
  publicKey: string
}>

export type GoogleReviewsFeedQuery = {
  feed:
    | { __typename: 'DribbbleFeedData' }
    | {
        __typename: 'GoogleReviewsFeedData'
        reviewCount: number | string
        averageRating: number
        business: { name: string }
        location: {
          name: string
          address: string | null
          placeId: string | null
          mapId: string | null
        } | null
        reviews: {
          nodes: Array<{
            id: string
            comment: string
            createdAt: string
            updatedAt: string
            reply: { comment: string; updatedAt: string } | null
            author: {
              name: string
              isAnonymous: boolean
              photo: { url: string } | null
            }
            rating: { label: string; value: number }
            location: {
              name: string
              address: string | null
              placeId: string | null
              mapId: string | null
            } | null
          }>
        }
      }
    | { __typename: 'InstagramFeedData' }
    | { __typename: 'TikTokFeedData' }
    | null
}

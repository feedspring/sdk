// Image sizes are explicit: without `input`, `Image.url` returns the source size.

export const instagramQuery = /* GraphQL */ `
  query InstagramFeed($publicKey: String!, $imageWidth: Int!) {
    feed(publicKey: $publicKey) {
      __typename
      ... on InstagramFeedData {
        profile {
          bio
          followerCount
          followingCount
          fullName
          username
          avatar {
            url(input: { width: 160, height: 160 })
          }
        }
        posts {
          nodes {
            id
            mediaType
            image {
              url(input: { width: $imageWidth })
            }
            url
            likeCount
            commentCount
            publishedAt
            caption
            username
            fullName
            avatar {
              url(input: { width: 96, height: 96 })
            }
            children {
              id
              mediaType
              image {
                url(input: { width: $imageWidth })
              }
            }
          }
        }
      }
    }
  }
`

export const tiktokQuery = /* GraphQL */ `
  query TikTokFeed($publicKey: String!, $imageWidth: Int!) {
    feed(publicKey: $publicKey) {
      __typename
      ... on TikTokFeedData {
        profile {
          id
          avatar {
            url(input: { width: 160, height: 160 })
          }
          displayName
          bio
          url
          followingCount
          likeCount
          isVerified
          followerCount
        }
        videos {
          nodes {
            id
            url
            embedUrl
            embedHtml
            cover {
              url(input: { width: $imageWidth })
            }
            title
            description
            publishedAt
            viewCount
            likeCount
            shareCount
            commentCount
            durationSeconds
          }
        }
      }
    }
  }
`

export const dribbbleQuery = /* GraphQL */ `
  query DribbbleFeed($publicKey: String!, $imageWidth: Int!) {
    feed(publicKey: $publicKey) {
      __typename
      ... on DribbbleFeedData {
        profile {
          id
          avatar {
            url(input: { width: 160, height: 160 })
          }
          bio
          createdAt
          followerCount
          url
          websiteUrl
          location
          username
          name
          isPro
        }
        shots {
          nodes {
            id
            url
            title
            publishedAt
            updatedAt
            image {
              url(input: { width: $imageWidth })
            }
            tags
            team {
              id
              avatar {
                url(input: { width: 160, height: 160 })
              }
              bio
              createdAt
              followerCount
              url
              websiteUrl
              location
              username
              name
              isPro
            }
          }
        }
      }
    }
  }
`

export const googleReviewsQuery = /* GraphQL */ `
  query GoogleReviewsFeed($publicKey: String!) {
    feed(publicKey: $publicKey) {
      __typename
      ... on GoogleReviewsFeedData {
        business {
          name
        }
        location {
          name
          address
          placeId
          mapId
        }
        reviewCount
        averageRating
        reviews {
          nodes {
            id
            comment
            reply {
              comment
              updatedAt
            }
            author {
              name
              photo {
                url(input: { width: 128, height: 128 })
              }
              isAnonymous
            }
            rating {
              label
              value
            }
            location {
              name
              address
              placeId
              mapId
            }
            createdAt
            updatedAt
          }
        }
      }
    }
  }
`

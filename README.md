# @feedspring/sdk

Load your [Feedspring](https://www.feedspring.co/) feeds in the browser and render them however you like.

## Install

```bash
npm install @feedspring/sdk
```

```js
import { createClient } from '@feedspring/sdk'

const feedspring = createClient({ publicKey: 'YOUR_PUBLIC_KEY' })
const { data, error } = await feedspring.getInstagramFeed()

if (error) {
  console.error(error)
} else {
  for (const post of data.posts.nodes) console.log(post.url, post.caption)
}
```

Without a bundler:

```html
<script src="https://cdn.jsdelivr.net/npm/@feedspring/sdk@0"></script>
<script>
  Feedspring.createClient({ publicKey: 'YOUR_PUBLIC_KEY' })
    .getInstagramFeed()
    .then(({ data, error }) => console.log(error ?? data))
</script>
```

or as a module from `https://cdn.jsdelivr.net/npm/@feedspring/sdk@0/dist/index.js`.

## Feeds

| Method                   | Options      |
| ------------------------ | ------------ |
| `getInstagramFeed()`     | `imageWidth` |
| `getTikTokFeed()`        | `imageWidth` |
| `getDribbbleFeed()`      | `imageWidth` |
| `getGoogleReviewsFeed()` | none         |

## Your own query

Ask for the fields you show and nothing else. `$publicKey` is filled in.

```js
const { data, error } = await feedspring.request(`
  query ($publicKey: String!) {
    feed(publicKey: $publicKey) {
      ... on InstagramFeedData {
        posts { nodes { url image { url(input: { width: 600 }) } } }
      }
    }
  }
`)
```

A single request needs no client. `request` is the same, only you pass the public key yourself:

```js
import { request } from '@feedspring/sdk'

const query = `
  query ($publicKey: String!) {
    feed(publicKey: $publicKey) {
      ... on InstagramFeedData {
        posts { nodes { url } }
      }
    }
  }
`

const { data, error } = await request(query, { publicKey: 'YOUR_PUBLIC_KEY' })
```

## Errors

Nothing is thrown when the API or the network fails: the result has an `error` instead of `data`, so check it first.

```js
const { data, error } = await feedspring.getInstagramFeed()

if (error) {
  error.code // 'origin_not_allowed'
  error.message // what happened
  error.status // HTTP status, if a response has arrived
}
```

`error` is a `FeedspringError`, which extends `Error`. Throw it if you prefer exceptions.

| `code` | Meaning |
| --- | --- |
| `feed_not_found` | No feed has this public key |
| `feed_not_active` | The feed is not active |
| `origin_not_allowed` | The page is not on the domain list of the feed |
| `views_limit_reached` | The views of your plan are used up |
| `feed_type_mismatch` | The feed has another source than the method you called |
| `network_error` | The API could not be reached, or the connection broke |
| `invalid_response` | The response is not what a GraphQL API sends |

Other codes of the API are passed on as they are. A failed HTTP response without one is `http_<status>`.

## Views

Every successful request counts as a view of your plan. Identical calls share one request until the page is reloaded.

## Development

```bash
pnpm install
pnpm test
pnpm build
```

After a change of the API run `pnpm schema:update && pnpm codegen`.

A change that users should get needs a changeset: `pnpm changeset`.

## License

[MIT](./LICENSE)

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

if (data) {
  for (const post of data.posts.nodes) console.log(post.url, post.caption)
}
```

Without a bundler:

```html
<script src="https://cdn.jsdelivr.net/npm/@feedspring/sdk@0"></script>
<script>
  Feedspring.createClient({ publicKey: 'YOUR_PUBLIC_KEY' }).getInstagramFeed()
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

## Errors

An error of the API is returned as `{ error: { code, message } }`. A network failure rejects.

| `code` | Meaning |
| --- | --- |
| `feed_not_found` | No feed has this public key |
| `feed_not_active` | The feed is not active |
| `origin_not_allowed` | The page is not on the domain list of the feed |
| `views_limit_reached` | The views of your plan are used up |
| `feed_type_mismatch` | The feed has another source than the method you called |

## Views

Every successful request counts as a view of your plan. Identical calls share one request until the page is reloaded.

## Browser only

The SDK is made for browsers. A server does not send an `Origin`, so a feed with a domain list refuses it, and a page built once would count one view for all of its visitors.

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

import { beforeEach, expect, it, vi, type Mock } from 'vitest'

type Sdk = typeof import('../src/index.js')

const reply = (body: unknown, status = 200) =>
  Promise.resolve({
    ok: status < 400,
    status,
    json: async () => body,
  } as Response)

const instagram = {
  data: { feed: { __typename: 'InstagramFeedData', posts: { nodes: [] } } },
}

let sdk: Sdk
let fetchMock: Mock

const sent = (call = 0) => JSON.parse(fetchMock.mock.calls[call][1].body)

beforeEach(async () => {
  // The cache lives as long as the page does.
  vi.resetModules()
  fetchMock = vi.fn(() => reply(instagram))
  vi.stubGlobal('fetch', fetchMock)
  sdk = await import('../src/index.js')
})

it('loads a feed once for identical calls', async () => {
  const client = sdk.createClient({ publicKey: 'a' })

  const [first, second] = await Promise.all([
    client.getInstagramFeed(),
    client.getInstagramFeed(),
  ])
  await sdk.createClient({ publicKey: 'a' }).getInstagramFeed()

  expect(first.data).toEqual(instagram.data.feed)
  expect(second).toEqual(first)
  expect(fetchMock).toHaveBeenCalledTimes(1)
  expect(fetchMock.mock.calls[0][0]).toBe(sdk.API_URL)
  expect(sent().variables).toEqual({ publicKey: 'a', imageWidth: 1200 })
})

it('loads again for another feed, image size or API', async () => {
  await sdk.createClient({ publicKey: 'a' }).getInstagramFeed()
  await sdk.createClient({ publicKey: 'b' }).getInstagramFeed()
  await sdk.createClient({ publicKey: 'a' }).getInstagramFeed({
    imageWidth: 400,
  })
  await sdk
    .createClient({ publicKey: 'a', apiUrl: 'http://localhost/graphql' })
    .getInstagramFeed()

  expect(fetchMock).toHaveBeenCalledTimes(4)
  expect(sent(2).variables.imageWidth).toBe(400)
  expect(fetchMock.mock.calls[3][0]).toBe('http://localhost/graphql')
})

it('returns the errors of the API and does not keep them', async () => {
  fetchMock.mockImplementation(() =>
    reply({
      errors: [
        {
          message: 'Origin is not allowed',
          extensions: { code: 'origin_not_allowed' },
        },
      ],
    })
  )
  const client = sdk.createClient({ publicKey: 'a' })

  const result = await client.getInstagramFeed()
  await client.getInstagramFeed()

  expect(result.error).toBeInstanceOf(sdk.FeedspringError)
  expect(result.error).toMatchObject({
    name: 'FeedspringError',
    code: 'origin_not_allowed',
    message: 'Origin is not allowed',
    status: 200,
  })
  expect(fetchMock).toHaveBeenCalledTimes(2)
})

it('returns a network failure and tries again next time', async () => {
  const cause = new TypeError('Failed to fetch')
  fetchMock.mockRejectedValueOnce(cause)
  const client = sdk.createClient({ publicKey: 'a' })

  const { error } = await client.getInstagramFeed()

  expect(error).toMatchObject({ code: 'network_error', cause })
  expect(error?.status).toBeUndefined()
  expect((await client.getInstagramFeed()).data).toBeDefined()
})

it.each([
  ['not JSON', 200, new SyntaxError(), 'invalid_response'],
  ['a broken connection', 200, new TypeError(), 'network_error'],
])('tells %s apart', async (_, status, failure, code) => {
  fetchMock.mockResolvedValueOnce({
    ok: true,
    status,
    json: () => Promise.reject(failure),
  })

  const { error } = await sdk.request('query', {})

  expect(error).toMatchObject({ code, status, cause: failure })
})

it.each([
  [502, {}, 'http_502'],
  [200, null, 'invalid_response'],
  [200, {}, 'invalid_response'],
])('returns %i with the body %j as %s', async (status, body, code) => {
  fetchMock.mockImplementationOnce(() => reply(body, status))

  const { error } = await sdk.request('query', {})

  expect(error).toMatchObject({ code, status })
})

it('tells a feed of another source apart', async () => {
  const client = sdk.createClient({ publicKey: 'a' })

  const result = await client.getTikTokFeed()

  expect(result.error?.code).toBe('feed_type_mismatch')
})

it('sends your own query with the public key', async () => {
  const client = sdk.createClient({ publicKey: 'a' })

  const result = await client.request('query', { first: 1 })

  expect(result.data).toEqual(instagram.data)
  expect(sent()).toEqual({
    query: 'query',
    variables: { publicKey: 'a', first: 1 },
  })
})

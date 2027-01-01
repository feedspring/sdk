import type { CodegenConfig } from '@graphql-codegen/cli'

// Types of the queries in `src/queries.ts`. Run `pnpm schema:update` first when
// the API has changed.
const config: CodegenConfig = {
  schema: 'schema.graphql',
  documents: 'src/queries.ts',
  generates: {
    'src/queries.generated.ts': {
      plugins: ['typescript-operations'],
      config: {
        onlyOperationTypes: true,
        skipTypename: true,
        enumsAsTypes: true,
        avoidOptionals: true,
        maybeValue: 'T | null',
        scalars: {
          // `Int64` is serialised as a JSON number or a numeric string
          Int64: 'number | string',
          Time: 'string',
        },
      },
    },
  },
}

export default config

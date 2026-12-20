import { defaultPlugins, defineConfig } from '@hey-api/openapi-ts';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Use environment variables or local fallback
const input = process.env.OPENAPI_INPUT || './sdk/openapi-auth.json';
const outputPath = process.env.OPENAPI_OUTPUT || './sdk/auth';

export default defineConfig({
  input: input,

  output: {
    format: 'prettier',
    lint: 'eslint',
    clean: true,
    path: path.resolve(__dirname, outputPath),
  },

  plugins: [
    ...defaultPlugins,
    // Use axios as http client
    '@hey-api/client-axios',
    // Use zod for validation
    'zod',
    {
      asClass: false,
      name: '@hey-api/sdk',
    },

    // Transform dates and enable validators
    {
      name: '@hey-api/sdk',
      validator: true,
    },

    // Use typescript enums
    {
      enums: 'typescript',
      name: '@hey-api/typescript',
    },

    // Generate schema for validation
    {
      name: '@hey-api/schemas',
      type: 'json',
    },
  ],
});

import fs from 'node:fs/promises';
import path from 'node:path';

import dotenv from 'dotenv';

import { EnvironmentVariables } from './env/environment-variables.js';
import { formatEnvFile } from './env/format-env-file.js';
import { fileExists } from './file-exists.js';
import { useFileContents, useProcessedFile } from './file-mod.js';

// Puts `EXAMPLES_DATABASE_HOST` and `EXAMPLES_DATABASE_NAME`, when set, in place
// of the `localhost` and `io_manager` that every example uses for its database.
function applyDatabaseSettings(text) {
  const { EXAMPLES_DATABASE_HOST: host, EXAMPLES_DATABASE_NAME: name } =
    EnvironmentVariables;

  let result = text;

  if (host) {
    result = result
      .replace(/\blocalhost(?=:(27017|5432|1433)\b)/g, host)
      .replace(/(\bserver: ')localhost(?=')/g, `$1${host}`);
  }

  if (name) {
    result = result
      .replace(/(:27017\/)io_manager\b/g, `$1${name}`)
      .replace(/(\bdbName: ')io_manager(?=')/g, `$1${name}`);
  }

  return result;
}

// Injects the real license key, and the database settings above, into a server
// example, runs `fn`, then restores the example to its original state (even if
// `fn` throws or the process is signalled). There are two example shapes and
// they carry the license differently, so injection has two branches:
//
//   - Env-var-configured examples (have a `.env`, e.g.
//     `environment-variable-configuration`) read the license from
//     `API_LICENSE_KEY` at runtime. We inject by writing a temporary
//     `.env.local` that overrides it, and the database values that change.
//   - Hardcoded-config examples bake `<YOUR_LICENSE_KEY>` into `src/index.ts`,
//     which `tsc` copies into `dist/index.js`. We inject by replacing that
//     placeholder in the built `dist/index.js`.
//
// `packageDir` must be the absolute path to the server package so the temporary
// file lands in the right place regardless of the current working directory —
// this is what makes the helper safe to call for several examples in parallel.
export async function withInjectedLicense(packageDir, fn) {
  const licenseKey = EnvironmentVariables.API_LICENSE_KEY;

  const envPath = path.join(packageDir, '.env');

  if (await fileExists(envPath)) {
    const env = dotenv.parse(await fs.readFile(envPath));

    const databaseOverrides = Object.fromEntries(
      Object.entries(env)
        .map(([key, value]) => [key, applyDatabaseSettings(value)])
        .filter(([key, value]) => value !== env[key])
    );

    return useFileContents(
      path.join(packageDir, '.env.local'),
      formatEnvFile({ ...databaseOverrides, API_LICENSE_KEY: licenseKey }),
      fn
    );
  }

  return useProcessedFile(
    path.join(packageDir, 'dist', 'index.js'),
    (contents) =>
      applyDatabaseSettings(contents).replaceAll(
        '<YOUR_LICENSE_KEY>',
        licenseKey
      ),
    fn
  );
}

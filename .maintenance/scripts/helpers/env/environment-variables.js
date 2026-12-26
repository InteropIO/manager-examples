import { EnvParser } from './env-parser.js';

const parser = new EnvParser(process.env);

export const EnvironmentVariables = {
  get NPM_SCOPED_PACKAGES_REGISTRY_URL() {
    return parser.parseOptionalString('NPM_SCOPED_PACKAGES_REGISTRY_URL');
  },

  get NPM_SCOPED_PACKAGES_REGISTRY_TOKEN() {
    return parser.parseRequiredString(
      'NPM_SCOPED_PACKAGES_REGISTRY_TOKEN',
      'The "NPM_SCOPED_PACKAGES_REGISTRY_TOKEN" environment variable is required when "NPM_SCOPED_PACKAGES_REGISTRY_URL" is set.'
    );
  },

  get NPM_SCOPED_PACKAGES_FORCE_LATEST_VERSIONS() {
    return (
      parser.parseOptionalBoolean(
        'NPM_SCOPED_PACKAGES_FORCE_LATEST_VERSIONS'
      ) ?? false
    );
  },

  get CI_DEBUG() {
    return parser.parseOptionalString('CI_DEBUG');
  },

  get API_LICENSE_KEY() {
    return parser.parseRequiredString('API_LICENSE_KEY');
  },

  // The machine that runs the databases, when it is not this one. The example
  // sources name `localhost`; the scripts put this host into the built server.
  get EXAMPLES_DATABASE_HOST() {
    const host = parser.parseOptionalString('EXAMPLES_DATABASE_HOST');

    return /^(localhost|127\.0\.0\.1|\[?::1\]?)$/i.test(host ?? '')
      ? undefined
      : host;
  },

  // A database name to use instead of the examples' `io_manager`, so that
  // several people or sessions can share one database machine.
  get EXAMPLES_DATABASE_NAME() {
    return parser.parseOptionalString('EXAMPLES_DATABASE_NAME');
  },

  get IO_MANAGER_DIR() {
    return parser.parseRequiredString(
      'IO_MANAGER_DIR',
      'The "IO_MANAGER_DIR" environment variable is required to start the dev databases. Set it to the absolute path of your io.Manager monorepo checkout (the folder containing the "start:db-dev" npm script).'
    );
  },
};

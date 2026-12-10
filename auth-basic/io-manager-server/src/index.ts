import { start, type Config } from '@interopio/manager';

const config: Config = {
  name: 'example',
  port: 4356,
  base: 'api',
  // TODO: Contact us at sales@interop.io to acquire a license key.
  licenseKey: '<YOUR_LICENSE_KEY>',
  store: {
    type: 'mongo',
    // TODO: Replace this with your own MongoDB connection string.
    connection:
      'mongodb://db_user:Password123$@localhost:27017/io_manager?authSource=admin&directConnection=true',
  },
  token: {
    // TODO: Replace this with your secret.
    secret: '<YOUR_SECRET>',
  },
  auth_method: 'basic',
  auth_basic: {
    // Define a user by supplying username and a password separated by ':'
    // The user will have admin privileges and will be able to use the Admin UI
    predefinedUsers: ['admin:admin'],
  },
  // The Admin UI keeps its session in a cookie, so the browser sends credentials with every
  // request. That requires CORS to name the Admin UI origin instead of allowing any origin.
  cors: {
    credentials: true,
    origin: 'http://localhost:3000',
  },
};

start(config);

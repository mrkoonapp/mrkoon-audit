import { paths } from 'src/routes/paths';

import packageJson from '../package.json';

// ----------------------------------------------------------------------

export type ConfigValue = {
  appName: string;
  appVersion: string;
  serverUrl: string;
  assetsDir: string;
  auth: {
    method: 'jwt';
    skip: boolean;
    redirectPath: string;
  };
  kaizech: {
    brainUrl: string;
    apiKey: string;
    tenantSlug: string;
  };
};

// ----------------------------------------------------------------------

export const CONFIG: ConfigValue = {
  appName: 'MRKOON - Audit',
  appVersion: packageJson.version,
  serverUrl: import.meta.env.VITE_HOST_API ?? import.meta.env.VITE_SERVER_URL ?? '',
  assetsDir: import.meta.env.VITE_ASSETS_DIR ?? '',
  /**
   * Auth
   * @method jwt
   */
  auth: {
    method: 'jwt',
    skip: false,
    redirectPath: paths.dashboard.root,
  },
  kaizech: {
    brainUrl:
      import.meta.env.VITE_KAIZECH_BRAIN_URL ||
      'https://kaizech-brain-production.up.railway.app',
    apiKey:
      import.meta.env.VITE_KAIZECH_API_KEY ||
      'kb_admin_867c7c14eb3387613702678a33486b9946b91c761af296c207880c9601252ee1',
    tenantSlug: import.meta.env.VITE_KAIZECH_TENANT_SLUG || 'mrkoon',
  },
};

import { firebaseConfig } from '../app/firebaseConfig.dev';

import { Environment } from './environment-type';

export const environment: Environment = {
    production: true,
    test: false,
    root: '/',
    firebaseConfig: firebaseConfig,
    useEmulators: false,
    backendURL: 'https://server-dev.everyboard.org',
};

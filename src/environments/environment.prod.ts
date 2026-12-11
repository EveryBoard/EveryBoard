import { firebaseConfig } from '../app/firebaseConfig.prod';

import { Environment } from './environment-type';

export const environment: Environment = {
    production: true,
    test: false,
    root: '/',
    firebaseConfig: firebaseConfig,
    useEmulators: false,
    backendURL: 'https://server.everyboard.org',
};

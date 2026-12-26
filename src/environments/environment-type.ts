export type FirebaseConfig = {
    apiKey: string;
    authDomain: string;
    projectId: string;
    storageBucket: string;
    messagingSenderId: string;
    databaseURL?: string;
    appId?: string;
};

export type Environment = {
    production: boolean;
    test: boolean;
    root: string;
    firebaseConfig: FirebaseConfig;
    useEmulators: boolean;
    backendURL: string;
};

export const appConfig = {
  apiUrl: process.env.EXPO_PUBLIC_API_URL ?? 'http://10.21.85.159:8090/api',
  defaultEmulatorUrl: 'http://10.0.2.2:8090/api',
  defaultLocalhostUrl: 'http://localhost:8090/api',
  firebase: {
    apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY ?? '',
    authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN ?? '',
    databaseURL: process.env.EXPO_PUBLIC_FIREBASE_DATABASE_URL ?? '',
    projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID ?? '',
    storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET ?? '',
    messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? '',
    appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID ?? '',
  },
};

export const hasFirebaseConfig = Object.values(appConfig.firebase).every(Boolean);

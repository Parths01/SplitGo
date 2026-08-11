import { initializeApp, getApp, getApps, type FirebaseApp } from 'firebase/app';
import { getDatabase, type Database } from 'firebase/database';

import { appConfig, hasFirebaseConfig } from './config';

let firebaseApp: FirebaseApp | null = null;
let realtimeDatabase: Database | null = null;

export function getFirebaseApp(): FirebaseApp | null {
  if (!hasFirebaseConfig) {
    return null;
  }

  if (firebaseApp) {
    return firebaseApp;
  }

  firebaseApp = getApps().length
    ? getApp()
    : initializeApp({
        apiKey: appConfig.firebase.apiKey,
        authDomain: appConfig.firebase.authDomain,
        databaseURL: appConfig.firebase.databaseURL,
        projectId: appConfig.firebase.projectId,
        storageBucket: appConfig.firebase.storageBucket,
        messagingSenderId: appConfig.firebase.messagingSenderId,
        appId: appConfig.firebase.appId,
      });

  return firebaseApp;
}

export function getRealtimeDatabase(): Database | null {
  const app = getFirebaseApp();
  if (!app) {
    return null;
  }

  if (!realtimeDatabase) {
    realtimeDatabase = getDatabase(app);
  }

  return realtimeDatabase;
}

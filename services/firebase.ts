
// FIX: Update Firebase imports to use v8 compatibility API.
import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import 'firebase/compat/firestore';
import { firebaseConfig } from './firebaseConfig';

interface FirebaseServices {
    // FIX: Update Firebase type definitions to compat syntax.
    app: firebase.app.App | null;
    auth: firebase.auth.Auth | null;
    firestore: firebase.firestore.Firestore | null;
    isConfigured: boolean;
}

let firebaseServices: FirebaseServices;

// A simple check to see if the config has been updated from the placeholder.
if (firebaseConfig && firebaseConfig.apiKey && firebaseConfig.apiKey !== "AIzaSy...REPLACE_WITH_YOUR_KEY" && firebaseConfig.projectId !== "your-project-id") {
    // FIX: Use v8 compat initialization.
    const app = firebase.initializeApp(firebaseConfig);
    const auth = firebase.auth();
    const firestore = firebase.firestore();
    firebaseServices = { app, auth, firestore, isConfigured: true };
} else {
    // Nicely formatted console warning for the developer.
    console.warn(
        `%cFIREBASE NOT CONFIGURED`,
        'color: #ffb703; font-size: 1.2em; font-weight: bold; background-color: #0D1B2A; padding: 4px;',
        `
Firebase features are currently disabled because the configuration is missing or using placeholder values.
The app will run in a local-only guest mode until Firebase is configured.

To enable authentication and data persistence:
1. Open the file: services/firebaseConfig.ts
2. Follow the instructions to add your Firebase project's configuration details.
3. In your Firebase project's Authentication settings (Settings tab -> Authorized domains), add "aistudio.google.com".
`
    );
    firebaseServices = { app: null, auth: null, firestore: null, isConfigured: false };
}

export const { app, auth, firestore, isConfigured } = firebaseServices;

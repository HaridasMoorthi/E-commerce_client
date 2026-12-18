import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  type Auth,
  type UserCredential
} from 'firebase/auth';

export type { UserCredential, Auth };

/**
 * Checks whether user has provided real Firebase configuration in .env
 */
export const isFirebaseConfigured = (): boolean => {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;
  return Boolean(
    apiKey &&
    projectId &&
    apiKey !== 'YOUR_FIREBASE_API_KEY' &&
    apiKey.trim().length > 10
  );
};

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let googleProvider: GoogleAuthProvider | null = null;

/**
 * Lazy initialization of Firebase Auth
 */
export const getFirebaseAuth = (): Auth | null => {
  if (!isFirebaseConfigured()) {
    return null;
  }

  if (!app) {
    const config = {
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      appId: import.meta.env.VITE_FIREBASE_APP_ID
    };

    app = getApps().length > 0 ? getApp() : initializeApp(config);
    auth = getAuth(app);
  }

  return auth;
};

export interface AuthResult {
  success: boolean;
  needsAccountChooser?: boolean;
  user?: {
    name: string;
    email: string;
    photoURL?: string;
    uid?: string;
    idToken?: string;
  };
  error?: string;
  isLocalFallback?: boolean;
}

/**
 * Google OAuth via Firebase when configured, or signals LoginPage to open
 * the interactive Google Account Chooser (so every public visitor signs into their OWN Google email).
 */
export const signInWithGoogle = async (): Promise<AuthResult> => {
  if (!isFirebaseConfigured()) {
    return {
      success: false,
      needsAccountChooser: true,
      isLocalFallback: true
    };
  }

  try {
    const firebaseAuth = getFirebaseAuth();
    if (!firebaseAuth) {
      return { success: false, needsAccountChooser: true, isLocalFallback: true };
    }

    if (!googleProvider) {
      googleProvider = new GoogleAuthProvider();
      googleProvider.setCustomParameters({ prompt: 'select_account' });
    }

    const cred = await signInWithPopup(firebaseAuth, googleProvider);
    const email = cred.user.email;
    if (!email) {
      return { success: false, error: 'Google account did not return an email address.' };
    }

    const oauthCred = GoogleAuthProvider.credentialFromResult(cred);
    const idToken = oauthCred?.idToken || (await cred.user.getIdToken());

    return {
      success: true,
      user: {
        name: cred.user.displayName || email.split('@')[0],
        email,
        photoURL: cred.user.photoURL || undefined,
        uid: cred.user.uid,
        idToken
      },
      isLocalFallback: false
    };
  } catch (err: any) {
    if (err?.code === 'auth/popup-closed-by-user' || err?.code === 'auth/cancelled-popup-request') {
      return { success: false, error: 'Google sign-in popup was closed. Please try again.' };
    }
    return {
      success: false,
      error: err?.message || 'Google authentication failed. Please use Email Sign In below.'
    };
  }
};

/**
 * 100% FREE: Email & Password Sign In
 */
export const signInWithEmail = async (email: string, password: string): Promise<AuthResult> => {
  const cleanEmail = email.trim().toLowerCase();

  if (!isFirebaseConfigured()) {
    // Local demo fallback: allow any valid email
    const namePart = cleanEmail.split('@')[0].replace(/[._-]/g, ' ');
    const formattedName = namePart
      .split(' ')
      .map(w => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ') || 'Valued Client';

    return {
      success: true,
      user: {
        name: formattedName,
        email: cleanEmail,
        uid: 'demo-email-' + cleanEmail
      },
      isLocalFallback: true
    };
  }

  try {
    const firebaseAuth = getFirebaseAuth();
    if (!firebaseAuth) {
      throw new Error('Firebase Auth not initialized');
    }

    let cred: UserCredential;
    try {
      // Try to sign in first
      cred = await signInWithEmailAndPassword(firebaseAuth, cleanEmail, password);
    } catch (loginErr: any) {
      // If user doesn't exist, automatically register new customer account
      if (loginErr?.code === 'auth/user-not-found' || loginErr?.code === 'auth/invalid-credential') {
        cred = await createUserWithEmailAndPassword(firebaseAuth, cleanEmail, password);
      } else {
        throw loginErr;
      }
    }

    const namePart = cleanEmail.split('@')[0].replace(/[._-]/g, ' ');
    const fallbackName = namePart
      .split(' ')
      .map(w => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ') || 'Valued Client';

    return {
      success: true,
      user: {
        name: cred.user.displayName || fallbackName,
        email: cred.user.email || cleanEmail,
        uid: cred.user.uid
      },
      isLocalFallback: false
    };
  } catch (err: any) {
    console.error('Firebase Email Sign In error:', err);
    let friendly = err?.message || 'Email authentication failed.';
    if (err?.code === 'auth/wrong-password') {
      friendly = 'Incorrect password. Please verify and try again.';
    } else if (err?.code === 'auth/weak-password') {
      friendly = 'Password should be at least 6 characters.';
    } else if (err?.code === 'auth/invalid-email') {
      friendly = 'Please enter a valid email address.';
    }
    return {
      success: false,
      error: friendly
    };
  }
};

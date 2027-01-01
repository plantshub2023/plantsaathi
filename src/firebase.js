// Firebase initialization for PlantSaathi — auth (Google + email/password) and
// Firestore-backed garden sync. This replaces the old PHP /api/auth.php backend
// (which isn't reachable from the Vercel/Android build).
//
// Config comes from the Firebase console: Project settings → your Web app →
// "SDK setup and configuration". projectId / authDomain are already known from
// the created project (plantsaathi-8194a); apiKey / appId / messagingSenderId
// are filled once the Web app is registered.
import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey:            '__FILL_FROM_CONSOLE__',
  authDomain:        'plantsaathi-8194a.firebaseapp.com',
  projectId:         'plantsaathi-8194a',
  storageBucket:     'plantsaathi-8194a.firebasestorage.app',
  messagingSenderId: '__FILL_FROM_CONSOLE__',
  appId:             '__FILL_FROM_CONSOLE__',
}

export const app            = initializeApp(firebaseConfig)
export const auth           = getAuth(app)
export const db             = getFirestore(app)
export const googleProvider = new GoogleAuthProvider()

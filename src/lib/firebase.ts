import { initializeApp, getApps } from 'firebase/app';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import { getAuth, signInAnonymously } from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

const dbId = (firebaseConfig as any).firestoreDatabaseId;
export const db =
  dbId && dbId !== '(default)'
    ? getFirestore(app, dbId)
    : getFirestore(app);

export const auth = getAuth(app);

// Sign in anonymously to guarantee authenticated Firestore access
signInAnonymously(auth).catch((err) => {
  console.warn('Anonymous auth sign-in warning:', err);
});

// Connection check
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (_error) {
    // Ignore initial connection probe errors gracefully
  }
}
testConnection();


// Načítá se dynamicky jen tehdy, když je Firebase nakonfigurovaný.
import { initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import type { Preferences } from '../game/preferences';
import { firebaseConfig } from './config';

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export type { User };

export interface SavedGame {
  id: string;
  pgn: string;
  result: string;
  createdAt: Date | null;
}

export const watchUser = (callback: (user: User | null) => void) => onAuthStateChanged(auth, callback);
export const signInGoogle = () => signInWithPopup(auth, new GoogleAuthProvider());
export const signInEmail = (email: string, password: string) =>
  signInWithEmailAndPassword(auth, email, password);
export const registerEmail = (email: string, password: string) =>
  createUserWithEmailAndPassword(auth, email, password);
export const logOut = () => signOut(auth);

export async function loadPreferences(uid: string): Promise<Partial<Preferences> | undefined> {
  return (await getDoc(doc(db, 'users', uid))).data()?.preferences;
}

export async function savePreferences(uid: string, preferences: Preferences) {
  await setDoc(doc(db, 'users', uid), { preferences }, { merge: true });
}

export async function saveGame(uid: string, pgn: string, result: string) {
  await addDoc(collection(db, 'users', uid, 'games'), { pgn, result, createdAt: serverTimestamp() });
}

export async function listGames(uid: string): Promise<SavedGame[]> {
  const snapshot = await getDocs(
    query(collection(db, 'users', uid, 'games'), orderBy('createdAt', 'desc'), limit(20)),
  );
  return snapshot.docs.map((d) => ({
    id: d.id,
    pgn: d.data().pgn,
    result: d.data().result,
    createdAt: d.data().createdAt?.toDate() ?? null,
  }));
}

export async function deleteGame(uid: string, id: string) {
  await deleteDoc(doc(db, 'users', uid, 'games', id));
}

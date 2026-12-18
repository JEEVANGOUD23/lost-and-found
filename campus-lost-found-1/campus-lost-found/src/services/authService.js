// src/services/authService.js
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendEmailVerification,
  onAuthStateChanged,
} from "firebase/auth";
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../config/firebase";
import { getCollegeByEmail } from "../config/colleges";

// Sign up a new student. Rejects emails that don't match a known college domain.
export async function signUp({ name, email, password }) {
  const college = getCollegeByEmail(email);
  if (!college) {
    throw new Error(
      "Please sign up with your official college email address. Your college isn't recognized yet — contact support if it should be added."
    );
  }

  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await sendEmailVerification(cred.user);

  // Create the user's profile doc, scoped to their college
  await setDoc(doc(db, "users", cred.user.uid), {
    name,
    email,
    collegeId: college.id,
    createdAt: serverTimestamp(),
  });

  return cred.user;
}

export async function logIn({ email, password }) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

export async function logOut() {
  await signOut(auth);
}

export async function getUserProfile(uid) {
  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export function subscribeToAuthChanges(callback) {
  return onAuthStateChanged(auth, callback);
}

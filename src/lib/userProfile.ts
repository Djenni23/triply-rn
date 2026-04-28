import { User } from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "./firebase";

interface CreateUserProfileInput {
  firstName: string;
  lastName: string;
}

export async function createUserProfile(user: User, profile: CreateUserProfileInput) {
  if (!db) return;

  const firstName = profile.firstName.trim();
  const lastName = profile.lastName.trim();
  const fullName = `${firstName} ${lastName}`.trim();

  await setDoc(
    doc(db, "users", user.uid),
    {
      uid: user.uid,
      email: user.email,
      firstName,
      lastName,
      fullName,
      provider: "password",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function touchUserProfile(user: User) {
  if (!db) return;

  await setDoc(
    doc(db, "users", user.uid),
    {
      uid: user.uid,
      email: user.email,
      lastLoginAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

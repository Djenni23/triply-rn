export function getAuthErrorMessage(error: unknown) {
  const code = typeof error === "object" && error && "code" in error ? String(error.code) : "";
  const message = error instanceof Error ? error.message : "";

  if (message.includes("Firebase not configured")) {
    return "Firebase is not configured yet. Add the EXPO_PUBLIC_FIREBASE_* values, then reload the app.";
  }
  if (code.includes("invalid-email")) return "Enter a valid email address.";
  if (code.includes("missing-password")) return "Enter your password.";
  if (code.includes("weak-password")) return "Password must be at least 6 characters.";
  if (code.includes("email-already-in-use")) return "This email is already registered. Sign in instead.";
  if (code.includes("user-not-found") || code.includes("wrong-password") || code.includes("invalid-credential")) {
    return "Invalid email or password.";
  }
  if (code.includes("too-many-requests")) return "Too many attempts. Try again later.";
  if (code.includes("operation-not-allowed")) return "Email/password sign-in is not enabled in Firebase.";
  if (code.includes("network-request-failed")) return "Network error. Check your connection and try again.";

  return "Something went wrong. Please try again.";
}

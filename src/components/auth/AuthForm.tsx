import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import AuthModeTabs, { AuthTab } from "./AuthModeTabs";
import AuthTextField from "./AuthTextField";

interface AuthFormProps {
  tab: AuthTab;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  submitting: boolean;
  onTabChange: (tab: AuthTab) => void;
  onFirstNameChange: (value: string) => void;
  onLastNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmit: () => void;
}

export default function AuthForm({
  tab,
  firstName,
  lastName,
  email,
  password,
  submitting,
  onTabChange,
  onFirstNameChange,
  onLastNameChange,
  onEmailChange,
  onPasswordChange,
  onSubmit,
}: AuthFormProps) {
  const isSignup = tab === "signup";
  const title = isSignup ? "Create your travel account" : "Welcome back";
  const subtitle = isSignup
    ? "Start with email and password. Your trips stay attached to your account."
    : "Sign in and pick up your plans where you left them.";
  const actionLabel = submitting ? "Please wait..." : isSignup ? "Create account" : "Sign in";

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>

      <AuthModeTabs value={tab} onChange={onTabChange} />

      <View style={styles.form}>
        {isSignup && (
          <View style={styles.nameRow}>
            <AuthTextField
              label="First name"
              value={firstName}
              onChangeText={onFirstNameChange}
              placeholder="Aminata"
              autoCapitalize="words"
              autoComplete="given-name"
              textContentType="givenName"
              returnKeyType="next"
              containerStyle={styles.nameField}
            />

            <AuthTextField
              label="Last name"
              value={lastName}
              onChangeText={onLastNameChange}
              placeholder="Diallo"
              autoCapitalize="words"
              autoComplete="family-name"
              textContentType="familyName"
              returnKeyType="next"
              containerStyle={styles.nameField}
            />
          </View>
        )}

        <AuthTextField
          label="Email address"
          value={email}
          onChangeText={onEmailChange}
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="next"
        />

        <AuthTextField
          label="Password"
          value={password}
          onChangeText={onPasswordChange}
          placeholder={isSignup ? "Minimum 6 characters" : "Your password"}
          secureTextEntry
          autoComplete={isSignup ? "new-password" : "current-password"}
          textContentType={isSignup ? "newPassword" : "password"}
          returnKeyType="done"
          onSubmitEditing={onSubmit}
        />
      </View>

      <TouchableOpacity
        style={[styles.primaryButton, submitting && styles.primaryButtonDisabled]}
        onPress={onSubmit}
        disabled={submitting}
        activeOpacity={0.88}
      >
        <Text style={styles.primaryButtonText}>{actionLabel}</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.switchLink}
        onPress={() => onTabChange(isSignup ? "signin" : "signup")}
        activeOpacity={0.8}
      >
        <Text style={styles.switchText}>
          {isSignup ? "Already have an account? " : "New to Triply? "}
          <Text style={styles.switchTextStrong}>{isSignup ? "Sign in" : "Create account"}</Text>
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: -34,
    marginHorizontal: 18,
    borderRadius: 30,
    backgroundColor: "#ffffff",
    padding: 22,
    shadowColor: "#053f3c",
    shadowOpacity: 0.14,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 12 },
    elevation: 10,
  },
  cardHeader: { marginBottom: 18 },
  title: { color: "#10231f", fontSize: 28, lineHeight: 34, fontWeight: "900", letterSpacing: 0 },
  subtitle: { color: "#60706a", fontSize: 14, lineHeight: 21, marginTop: 8 },
  form: { gap: 15 },
  nameRow: { flexDirection: "row", gap: 12 },
  nameField: { flex: 1 },
  primaryButton: {
    minHeight: 60,
    borderRadius: 19,
    backgroundColor: "#148a84",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 22,
    shadowColor: "#053f3c",
    shadowOpacity: 0.16,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  primaryButtonDisabled: { opacity: 0.62 },
  primaryButtonText: { color: "#ffffff", fontSize: 17, fontWeight: "900" },
  switchLink: { alignItems: "center", paddingTop: 18, paddingBottom: 4 },
  switchText: { color: "#687873", fontSize: 14, fontWeight: "600" },
  switchTextStrong: { color: "#148a84", fontWeight: "900" },
});

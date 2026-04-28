import React, { useEffect, useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useLocalSearchParams, useRouter } from "expo-router";
import AuthForm from "../../src/components/auth/AuthForm";
import AuthHero from "../../src/components/auth/AuthHero";
import { AuthTab } from "../../src/components/auth/AuthModeTabs";
import { useAuth } from "../../src/contexts/AuthContext";
import { getAuthErrorMessage } from "../../src/lib/authErrors";

export default function LoginScreen() {
  const { signIn, signUp, user, loading } = useAuth();
  const router = useRouter();
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const [tab, setTab] = useState<AuthTab>("signin");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) router.replace("/(app)/trips");
  }, [user, loading, router]);

  useEffect(() => {
    if (mode === "signup" || mode === "signin") setTab(mode);
  }, [mode]);

  async function handleSubmit() {
    const trimmedFirstName = firstName.trim();
    const trimmedLastName = lastName.trim();
    const trimmedEmail = email.trim();

    if (tab === "signup" && (!trimmedFirstName || !trimmedLastName)) {
      Alert.alert("Missing name", "Enter your first name and last name.");
      return;
    }

    if (!trimmedEmail || !password.trim()) {
      Alert.alert("Missing details", "Enter your email and password.");
      return;
    }

    if (tab === "signup" && password.length < 6) {
      Alert.alert("Weak password", "Password must be at least 6 characters.");
      return;
    }

    setSubmitting(true);
    try {
      if (tab === "signup") {
        await signUp(trimmedEmail, password, trimmedFirstName, trimmedLastName);
      } else {
        await signIn(trimmedEmail, password);
      }
      router.replace("/(app)/trips");
    } catch (err) {
      Alert.alert("Authentication error", getAuthErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.keyboard}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <AuthHero onBack={() => router.back()} />
          <AuthForm
            tab={tab}
            firstName={firstName}
            lastName={lastName}
            email={email}
            password={password}
            submitting={submitting}
            onTabChange={setTab}
            onFirstNameChange={setFirstName}
            onLastNameChange={setLastName}
            onEmailChange={setEmail}
            onPasswordChange={setPassword}
            onSubmit={handleSubmit}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#e7fbf8" },
  keyboard: { flex: 1 },
  scrollContent: { flexGrow: 1, paddingBottom: 28 },
});

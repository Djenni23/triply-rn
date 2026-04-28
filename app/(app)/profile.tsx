import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useAuth } from "../../src/contexts/AuthContext";
import AppBottomNav from "../../src/components/AppBottomNav";
import { triplyColors } from "../../src/lib/triplyTheme";

export default function ProfileScreen() {
  const { user, signOut, isDemo } = useAuth();
  const router = useRouter();

  const initials = user?.displayName
    ?.split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("") || "T";

  function handleSignOut() {
    Alert.alert("Sign out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign out",
        style: "destructive",
        onPress: () => signOut().then(() => router.replace("/(auth)/login")),
      },
    ]);
  }

  function handleNav(key: string) {
    if (key === "home") router.replace("/(app)/trips");
    if (key === "trips") router.replace("/(app)/alltrips");
    if (key === "budget") router.replace("/(app)/budget");
    if (key === "add") router.push("/(app)/trips/new");
  }

  return (
    <View style={{ flex: 1, backgroundColor: triplyColors.sea }}>
      <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
        <View style={styles.header}>
          <Text style={styles.heading}>Profile</Text>
        </View>

        {/* Avatar + name */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={styles.displayName}>{user?.displayName || "Traveler"}</Text>
          {user?.email ? <Text style={styles.email}>{user.email}</Text> : null}
          {isDemo && (
            <View style={styles.demoBadge}>
              <Text style={styles.demoBadgeText}>Demo mode — no account linked</Text>
            </View>
          )}
        </View>

        {/* Actions */}
        <View style={styles.section}>
          <TouchableOpacity style={styles.row} onPress={() => router.replace("/(app)/trips")} activeOpacity={0.78}>
            <Text style={styles.rowIcon}>🧳</Text>
            <Text style={styles.rowLabel}>My Trips</Text>
            <Text style={styles.rowArrow}>›</Text>
          </TouchableOpacity>
          <View style={styles.divider} />
          <TouchableOpacity style={styles.row} onPress={() => router.replace("/(app)/budget")} activeOpacity={0.78}>
            <Text style={styles.rowIcon}>💰</Text>
            <Text style={styles.rowLabel}>Budget Overview</Text>
            <Text style={styles.rowArrow}>›</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.signOutBtn} onPress={handleSignOut} activeOpacity={0.82}>
          <Text style={styles.signOutText}>Sign out</Text>
        </TouchableOpacity>
      </SafeAreaView>

      <AppBottomNav
        active="profile"
        items={[
          { key: "home", label: "Home", onPress: () => handleNav("home") },
          { key: "trips", label: "Trips", onPress: () => handleNav("trips") },
          { key: "add", label: "Add", onPress: () => handleNav("add") },
          { key: "budget", label: "Budget", onPress: () => handleNav("budget") },
          { key: "profile", label: "Profile" },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, paddingVertical: 16, backgroundColor: triplyColors.white, borderBottomWidth: 1, borderColor: triplyColors.border },
  heading: { fontSize: 20, fontWeight: "900", color: triplyColors.ink },
  avatarSection: { alignItems: "center", paddingVertical: 32 },
  avatarCircle: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: triplyColors.teal,
    alignItems: "center", justifyContent: "center",
    marginBottom: 14,
    shadowColor: "#053f3c", shadowOpacity: 0.2, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 6,
  },
  avatarText: { color: "#fff", fontSize: 28, fontWeight: "900" },
  displayName: { fontSize: 22, fontWeight: "900", color: triplyColors.ink, marginBottom: 4 },
  email: { fontSize: 14, color: triplyColors.muted, fontWeight: "600" },
  demoBadge: { marginTop: 10, backgroundColor: "#fff3df", borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6 },
  demoBadgeText: { fontSize: 12, color: "#b85f1d", fontWeight: "700" },
  section: { marginHorizontal: 18, backgroundColor: triplyColors.white, borderRadius: 20, borderWidth: 1, borderColor: triplyColors.border, overflow: "hidden" },
  row: { flexDirection: "row", alignItems: "center", paddingHorizontal: 18, paddingVertical: 16, gap: 12 },
  rowIcon: { fontSize: 20 },
  rowLabel: { flex: 1, fontSize: 15, fontWeight: "700", color: triplyColors.ink },
  rowArrow: { fontSize: 20, color: triplyColors.muted },
  divider: { height: 1, backgroundColor: triplyColors.border, marginLeft: 52 },
  signOutBtn: { marginHorizontal: 18, marginTop: 20, backgroundColor: "#fff0ee", borderRadius: 16, paddingVertical: 16, alignItems: "center", borderWidth: 1, borderColor: "#f4c5bf" },
  signOutText: { color: "#e15b4f", fontSize: 15, fontWeight: "800" },
});

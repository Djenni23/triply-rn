import React from "react";
import { ImageBackground, View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import TripForm from "../../../src/components/TripForm";
import { saveTrip, setStorageUserId } from "../../../src/lib/storage";
import { useAuth } from "../../../src/contexts/AuthContext";
import { TRIPLY_HERO_IMAGE, triplyColors } from "../../../src/lib/triplyTheme";
import { Trip } from "../../../src/types";

export default function NewTripScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();

  async function handleSubmit(data: Omit<Trip, "id" | "createdAt">) {
    if (user) setStorageUserId(user.uid);
    const trip = await saveTrip(data);
    router.replace(`/(app)/trips/${trip.id}`);
  }

  const hero = (
    <ImageBackground source={{ uri: TRIPLY_HERO_IMAGE }} style={styles.hero} imageStyle={styles.heroImage}>
      <View style={styles.heroShade} />
      <View style={[styles.heroContent, { paddingTop: insets.top + 8 }]}>
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton} activeOpacity={0.82}>
            <Text style={styles.backText}>‹</Text>
          </TouchableOpacity>
          <Text style={styles.topTitle}>New trip</Text>
          <View style={styles.backSpacer} />
        </View>
        <View style={styles.heroCopy}>
          <Text style={styles.heroLabel}>Trip setup</Text>
          <Text style={styles.heroTitle}>Start with the essentials.</Text>
          <Text style={styles.heroText}>Destination, dates and budget first. Activities, expenses and checklist come next.</Text>
        </View>
      </View>
    </ImageBackground>
  );

  return (
    <View style={styles.screen}>
      <TripForm onSubmit={handleSubmit} submitLabel="Create trip" header={hero} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: triplyColors.sea },
  hero: { height: 290, backgroundColor: triplyColors.ink, marginBottom: -24 },
  heroImage: { borderBottomLeftRadius: 34, borderBottomRightRadius: 34 },
  heroShade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,38,34,0.36)",
    borderBottomLeftRadius: 34,
    borderBottomRightRadius: 34,
  },
  heroContent: { flex: 1, paddingHorizontal: 18, paddingBottom: 40 },
  topBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 0 },
  backButton: {
    width: 42, height: 42, borderRadius: 16,
    alignItems: "center", justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.22)",
    borderWidth: 1, borderColor: "rgba(255,255,255,0.34)",
  },
  backText: { color: triplyColors.white, fontSize: 32, lineHeight: 34, fontWeight: "700" },
  topTitle: { color: triplyColors.white, fontSize: 15, fontWeight: "900" },
  backSpacer: { width: 42 },
  heroCopy: { flex: 1, justifyContent: "flex-end" },
  heroLabel: { color: "#c8f5dd", fontSize: 11, fontWeight: "900", textTransform: "uppercase", marginBottom: 8 },
  heroTitle: { color: triplyColors.white, fontSize: 30, lineHeight: 36, fontWeight: "900" },
  heroText: { maxWidth: 300, color: "rgba(255,255,255,0.82)", fontSize: 13, lineHeight: 19, marginTop: 8 },
});

import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import TripForm from "../../../../src/components/TripForm";
import { getTripById, updateTrip, setStorageUserId } from "../../../../src/lib/storage";
import { useAuth } from "../../../../src/contexts/AuthContext";
import { Trip } from "../../../../src/types";
import { triplyColors } from "../../../../src/lib/triplyTheme";

export default function EditTripScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const router = useRouter();
  const [trip, setTrip] = useState<Trip | null>(null);

  useEffect(() => {
    async function load() {
      if (user) setStorageUserId(user.uid);
      const t = await getTripById(id);
      if (!t) { router.replace("/(app)/trips"); return; }
      setTrip(t);
    }
    load();
  }, [id, user]);

  async function handleSubmit(data: Omit<Trip, "id" | "createdAt">) {
    await updateTrip(id, data);
    router.replace(`/(app)/trips/${id}`);
  }

  if (!trip) return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
      <ActivityIndicator size="large" color={triplyColors.teal} />
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.back}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.heading}>Edit Trip</Text>
        <View style={{ width: 60 }} />
      </View>
      <View style={styles.body}>
        <TripForm initial={trip} onSubmit={handleSubmit} submitLabel="Save Changes" />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: triplyColors.sea },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderColor: triplyColors.border, backgroundColor: triplyColors.white },
  back: { padding: 4 },
  backText: { color: triplyColors.teal, fontSize: 15, fontWeight: "600" },
  heading: { fontSize: 17, fontWeight: "700", color: triplyColors.ink },
  body: { flex: 1, padding: 20 },
});

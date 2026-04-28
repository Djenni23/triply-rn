import React, { useCallback, useState } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Modal, ScrollView, Alert, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter, useFocusEffect } from "expo-router";
import { Picker } from "@react-native-picker/picker";
import { useAuth } from "../../../../src/contexts/AuthContext";
import { getTripById, getActivities, saveActivity, updateActivity, deleteActivity, setStorageUserId } from "../../../../src/lib/storage";
import { formatDate } from "../../../../src/lib/budget";
import EmptyState from "../../../../src/components/EmptyState";
import { Trip, Activity } from "../../../../src/types";
import { triplyColors } from "../../../../src/lib/triplyTheme";

const CAT_COLORS: Record<string, string> = { sightseeing: triplyColors.tab, food: "#fff3df", shopping: "#fdebf2", transport: triplyColors.field, entertainment: "#e5f8eb", other: triplyColors.field };
const CAT_TEXT: Record<string, string> = { sightseeing: triplyColors.teal, food: "#b85f1d", shopping: "#b34868", transport: triplyColors.teal, entertainment: "#168f5f", other: triplyColors.muted };
const STATUS_COLORS: Record<string, string> = { planned: triplyColors.tab, done: "#e5f8eb", cancelled: "#fef0ec" };
const STATUS_TEXT: Record<string, string> = { planned: triplyColors.teal, done: "#168f5f", cancelled: "#e15b4f" };

const EMPTY_FORM = { name: "", location: "", date: "", estimatedPrice: "", category: "sightseeing" as Activity["category"], notes: "" };

export default function ActivitiesScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const router = useRouter();
  const [trip, setTrip] = useState<Trip | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [filter, setFilter] = useState<"all" | Activity["status"]>("all");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  useFocusEffect(useCallback(() => {
    async function load() {
      if (user) setStorageUserId(user.uid);
      const t = await getTripById(id);
      if (!t) { router.replace("/(app)/trips"); return; }
      setTrip(t);
      setActivities(await getActivities(id));
    }
    load();
  }, [id, user]));

  function openAdd() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  }

  function openEdit(a: Activity) {
    setEditingId(a.id);
    setForm({
      name: a.name,
      location: a.location ?? "",
      date: a.date ?? "",
      estimatedPrice: a.estimatedPrice ? String(a.estimatedPrice) : "",
      category: a.category,
      notes: a.notes ?? "",
    });
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSave() {
    if (!form.name.trim()) { Alert.alert("Error", "Please enter an activity name."); return; }
    if (editingId) {
      await updateActivity(id, editingId, {
        name: form.name.trim(),
        location: form.location,
        date: form.date,
        estimatedPrice: parseFloat(form.estimatedPrice) || 0,
        category: form.category,
        notes: form.notes,
      });
    } else {
      await saveActivity({ tripId: id, name: form.name.trim(), location: form.location, date: form.date, estimatedPrice: parseFloat(form.estimatedPrice) || 0, category: form.category, status: "planned", notes: form.notes });
    }
    setActivities(await getActivities(id));
    closeForm();
  }

  async function handleStatus(actId: string, status: Activity["status"]) {
    await updateActivity(id, actId, { status });
    setActivities(await getActivities(id));
  }

  async function handleDelete(actId: string) {
    Alert.alert("Delete", "Remove this activity?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: async () => { await deleteActivity(id, actId); setActivities(await getActivities(id)); } },
    ]);
  }

  const filtered = filter === "all" ? activities : activities.filter((a) => a.status === filter);

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.back}><Text style={styles.backText}>←</Text></TouchableOpacity>
        <Text style={styles.heading}>Activities</Text>
        <TouchableOpacity style={styles.addBtn} onPress={openAdd}><Text style={styles.addBtnText}>+ Add</Text></TouchableOpacity>
      </View>

      {/* Filters */}
      <View style={styles.filters}>
        {(["all", "planned", "done", "cancelled"] as const).map((s) => (
          <TouchableOpacity key={s} style={[styles.filterBtn, filter === s && styles.filterActive]} onPress={() => setFilter(s)}>
            <Text style={[styles.filterText, filter === s && styles.filterActiveText]}>
              {s.charAt(0).toUpperCase() + s.slice(1)} ({s === "all" ? activities.length : activities.filter(a => a.status === s).length})
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(a) => a.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        ListEmptyComponent={<EmptyState icon="⚡" title="No activities" description="Add what you want to do during this trip." action={<TouchableOpacity style={styles.addBtn2} onPress={openAdd}><Text style={styles.addBtn2Text}>Add Activity</Text></TouchableOpacity>} />}
        renderItem={({ item: a }) => (
          <View style={styles.card}>
            <View style={styles.cardTop}>
              <Text style={styles.actName} numberOfLines={1}>{a.name}</Text>
              <View style={[styles.catBadge, { backgroundColor: CAT_COLORS[a.category] }]}>
                <Text style={[styles.catText, { color: CAT_TEXT[a.category] }]}>{a.category}</Text>
              </View>
            </View>
            <Text style={styles.actMeta}>📍 {a.location || "—"}  🗓 {formatDate(a.date) || "No date"}</Text>
            <View style={styles.cardBottom}>
              <Text style={styles.actPrice}>{trip?.currency ?? ""} {a.estimatedPrice.toFixed(2)}</Text>
              <View style={styles.statusRow}>
                {(["planned", "done", "cancelled"] as const).map((s) => (
                  <TouchableOpacity key={s} style={[styles.statusBtn, a.status === s && { backgroundColor: STATUS_COLORS[s] }]} onPress={() => handleStatus(a.id, s)}>
                    <Text style={[styles.statusText, a.status === s && { color: STATUS_TEXT[s] }]}>{s}</Text>
                  </TouchableOpacity>
                ))}
                <TouchableOpacity onPress={() => openEdit(a)} style={styles.iconBtn}><Text style={styles.iconText}>✏️</Text></TouchableOpacity>
                <TouchableOpacity onPress={() => handleDelete(a.id)} style={styles.iconBtn}><Text style={styles.iconText}>🗑</Text></TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      />

      {/* Add / Edit modal */}
      <Modal visible={showForm} animationType="slide" presentationStyle="pageSheet" onRequestClose={closeForm}>
        <SafeAreaView style={{ flex: 1, backgroundColor: triplyColors.white }} edges={["top"]}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={closeForm}><Text style={styles.modalCancel}>Cancel</Text></TouchableOpacity>
            <Text style={styles.modalTitle}>{editingId ? "Edit Activity" : "New Activity"}</Text>
            <TouchableOpacity onPress={handleSave}><Text style={styles.modalSave}>Save</Text></TouchableOpacity>
          </View>
          <ScrollView style={{ padding: 20 }} showsVerticalScrollIndicator={false}>
            {[["name","Activity name *","default"as const],["location","Location","default"as const],["date","Date (YYYY-MM-DD)","default"as const],["estimatedPrice","Estimated price","decimal-pad"as const]].map(([k,p,kb]) => (
              <View key={k as string} style={styles.field}>
                <Text style={styles.label}>{p as string}</Text>
                <TextInput style={styles.input} value={(form as any)[k as string]} onChangeText={(v) => setForm((f) => ({ ...f, [k as string]: v }))} placeholder={p as string} placeholderTextColor="#8ba09a" keyboardType={kb as any} />
              </View>
            ))}
            <View style={styles.field}>
              <Text style={styles.label}>Category</Text>
              <View style={styles.pickerWrap}>
                <Picker
                  selectedValue={form.category}
                  onValueChange={(v: Activity["category"]) => setForm((f) => ({ ...f, category: v }))}
                  style={styles.picker}
                  itemStyle={styles.pickerItem}
                  dropdownIconColor={triplyColors.teal}
                >
                  {["sightseeing","food","shopping","transport","entertainment","other"].map((c) => (
                    <Picker.Item key={c} label={c} value={c} color={triplyColors.ink} />
                  ))}
                </Picker>
              </View>
            </View>
            <View style={{ height: 40 }} />
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: triplyColors.sea },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 12, backgroundColor: triplyColors.white, borderBottomWidth: 1, borderColor: triplyColors.border },
  back: { padding: 4, marginRight: 8 },
  backText: { color: triplyColors.teal, fontSize: 20 },
  heading: { flex: 1, fontSize: 17, fontWeight: "700", color: triplyColors.ink },
  addBtn: { backgroundColor: triplyColors.teal, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 7 },
  addBtnText: { color: triplyColors.white, fontWeight: "700", fontSize: 13 },
  filters: { flexDirection: "row", paddingHorizontal: 16, paddingVertical: 12, gap: 8, backgroundColor: triplyColors.white, borderBottomWidth: 1, borderColor: triplyColors.border },
  filterBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, backgroundColor: triplyColors.field },
  filterActive: { backgroundColor: triplyColors.teal },
  filterText: { fontSize: 12, fontWeight: "600", color: triplyColors.muted },
  filterActiveText: { color: triplyColors.white },
  list: { padding: 16, paddingBottom: 40 },
  card: { backgroundColor: triplyColors.white, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: triplyColors.border },
  cardTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 6 },
  actName: { fontSize: 15, fontWeight: "700", color: triplyColors.ink, flex: 1, marginRight: 8 },
  catBadge: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3 },
  catText: { fontSize: 11, fontWeight: "600" },
  actMeta: { fontSize: 12, color: triplyColors.muted, marginBottom: 10 },
  cardBottom: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  actPrice: { fontSize: 15, fontWeight: "700", color: triplyColors.ink },
  statusRow: { flexDirection: "row", gap: 4, alignItems: "center" },
  statusBtn: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, backgroundColor: triplyColors.field },
  statusText: { fontSize: 11, fontWeight: "600", color: triplyColors.muted },
  iconBtn: { padding: 4 },
  iconText: { fontSize: 14 },
  addBtn2: { backgroundColor: triplyColors.teal, borderRadius: 14, paddingHorizontal: 24, paddingVertical: 12 },
  addBtn2Text: { color: triplyColors.white, fontWeight: "700", fontSize: 14 },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 16, borderBottomWidth: 1, borderColor: triplyColors.border },
  modalTitle: { fontSize: 17, fontWeight: "700", color: triplyColors.ink },
  modalCancel: { fontSize: 16, color: triplyColors.muted },
  modalSave: { fontSize: 16, color: triplyColors.teal, fontWeight: "700" },
  field: { marginBottom: 16 },
  label: { fontSize: 12, fontWeight: "600", color: triplyColors.muted, marginBottom: 6 },
  input: { backgroundColor: triplyColors.field, borderWidth: 1, borderColor: triplyColors.border, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: triplyColors.ink },
  pickerWrap: { backgroundColor: triplyColors.field, borderWidth: 1, borderColor: triplyColors.border, borderRadius: 12, overflow: "hidden" },
  picker: { color: triplyColors.ink, backgroundColor: triplyColors.field },
  pickerItem: { color: triplyColors.ink, fontSize: 16 },
});

import React, { useCallback, useState } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet, TextInput, Alert, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter, useFocusEffect } from "expo-router";
import { useAuth } from "../../../../src/contexts/AuthContext";
import { getTripById, getChecklist, saveChecklistItem, updateChecklistItem, deleteChecklistItem, setStorageUserId } from "../../../../src/lib/storage";
import { countCompletedChecklist } from "../../../../src/lib/budget";
import ProgressBar from "../../../../src/components/ProgressBar";
import EmptyState from "../../../../src/components/EmptyState";
import { Trip, ChecklistItem } from "../../../../src/types";
import { triplyColors } from "../../../../src/lib/triplyTheme";

const QUICK = ["Passport","Visa","Flight ticket","Hotel reservation","Travel insurance","Charger","Power bank","Medicine","Clothes","Student ID","Camera","Sunscreen"];

export default function ChecklistScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const router = useRouter();
  const [trip, setTrip] = useState<Trip | null>(null);
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [newItem, setNewItem] = useState("");

  useFocusEffect(useCallback(() => {
    async function load() {
      if (user) setStorageUserId(user.uid);
      const t = await getTripById(id);
      if (!t) { router.replace("/(app)/trips"); return; }
      setTrip(t);
      setItems(await getChecklist(id));
    }
    load();
  }, [id, user]));

  async function refresh() { setItems(await getChecklist(id)); }

  async function handleAdd(title?: string) {
    const t = (title ?? newItem).trim();
    if (!t) return;
    if (items.some((i) => i.title.toLowerCase() === t.toLowerCase())) { Alert.alert("Already added", `"${t}" is already in your checklist.`); return; }
    await saveChecklistItem({ tripId: id, title: t, completed: false });
    await refresh();
    if (!title) setNewItem("");
  }

  async function handleToggle(item: ChecklistItem) {
    await updateChecklistItem(id, item.id, { completed: !item.completed });
    await refresh();
  }

  async function handleDelete(itemId: string) {
    await deleteChecklistItem(id, itemId);
    await refresh();
  }

  const completed = countCompletedChecklist(items);
  const percent = items.length > 0 ? (completed / items.length) * 100 : 0;
  const existingTitles = items.map((i) => i.title.toLowerCase());
  const quickSuggestions = QUICK.filter((q) => !existingTitles.includes(q.toLowerCase()));
  const pending = items.filter((i) => !i.completed);
  const done = items.filter((i) => i.completed);

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.back}><Text style={styles.backText}>←</Text></TouchableOpacity>
        <Text style={styles.heading}>Checklist</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
        {/* Progress */}
        <View style={styles.progressCard}>
          <View style={styles.progressTop}>
            <View>
              <Text style={styles.progressTitle}>Trip Preparation</Text>
              <Text style={styles.progressSub}>{completed} of {items.length} items ready</Text>
            </View>
            <View style={[styles.percentCircle, percent === 100 && styles.percentCircleGreen]}>
              <Text style={[styles.percentText, percent === 100 && styles.percentTextGreen]}>{Math.round(percent)}%</Text>
            </View>
          </View>
          <ProgressBar percent={percent} />
          {percent === 100 && items.length > 0 && <Text style={styles.readyMsg}>🎉 All ready for your trip!</Text>}
        </View>

        {/* Input */}
        <View style={styles.inputRow}>
          <TextInput style={styles.input} value={newItem} onChangeText={setNewItem} placeholder="Add item, e.g. Passport…" placeholderTextColor="#8ba09a" onSubmitEditing={() => handleAdd()} returnKeyType="done" />
          <TouchableOpacity style={styles.addBtn} onPress={() => handleAdd()}><Text style={styles.addBtnText}>+</Text></TouchableOpacity>
        </View>

        {/* Quick add */}
        {quickSuggestions.length > 0 && (
          <View style={styles.quickSection}>
            <Text style={styles.quickLabel}>Quick add:</Text>
            <View style={styles.quickWrap}>
              {quickSuggestions.slice(0, 8).map((q) => (
                <TouchableOpacity key={q} style={styles.quickBtn} onPress={() => handleAdd(q)}>
                  <Text style={styles.quickText}>+ {q}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Pending items */}
        {pending.length > 0 && (
          <View style={styles.itemsSection}>
            {pending.map((item) => (
              <View key={item.id} style={styles.itemRow}>
                <TouchableOpacity style={styles.checkbox} onPress={() => handleToggle(item)}>
                  <View style={styles.checkboxInner} />
                </TouchableOpacity>
                <Text style={styles.itemText}>{item.title}</Text>
                <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.deleteBtn}><Text style={styles.deleteIcon}>🗑</Text></TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        {/* Done items */}
        {done.length > 0 && (
          <View style={styles.itemsSection}>
            <Text style={styles.doneLabel}>✓ Completed</Text>
            {done.map((item) => (
              <View key={item.id} style={[styles.itemRow, styles.itemDone]}>
                <TouchableOpacity style={[styles.checkbox, styles.checkboxDone]} onPress={() => handleToggle(item)}>
                  <Text style={styles.checkmark}>✓</Text>
                </TouchableOpacity>
                <Text style={[styles.itemText, styles.itemTextDone]}>{item.title}</Text>
                <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.deleteBtn}><Text style={styles.deleteIcon}>🗑</Text></TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        {items.length === 0 && <EmptyState icon="✅" title="Checklist is empty" description="Add items to prepare for your trip. Don't forget your passport!" />}
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: triplyColors.sea },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 12, backgroundColor: triplyColors.white, borderBottomWidth: 1, borderColor: triplyColors.border },
  back: { padding: 4, marginRight: 8 },
  backText: { color: triplyColors.teal, fontSize: 20 },
  heading: { flex: 1, fontSize: 17, fontWeight: "700", color: triplyColors.ink },
  body: { padding: 16, gap: 16 },
  progressCard: { backgroundColor: triplyColors.white, borderRadius: 18, padding: 18, borderWidth: 1, borderColor: triplyColors.border },
  progressTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
  progressTitle: { fontSize: 15, fontWeight: "700", color: triplyColors.ink },
  progressSub: { fontSize: 12, color: triplyColors.muted, marginTop: 2 },
  percentCircle: { width: 52, height: 52, borderRadius: 26, backgroundColor: triplyColors.tab, alignItems: "center", justifyContent: "center" },
  percentCircleGreen: { backgroundColor: "#e5f8eb" },
  percentText: { fontSize: 14, fontWeight: "800", color: triplyColors.teal },
  percentTextGreen: { color: "#168f5f" },
  readyMsg: { fontSize: 13, color: "#168f5f", fontWeight: "600", marginTop: 10 },
  inputRow: { flexDirection: "row", gap: 10 },
  input: { flex: 1, backgroundColor: triplyColors.white, borderWidth: 1, borderColor: triplyColors.border, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 13, fontSize: 14, color: triplyColors.ink },
  addBtn: { backgroundColor: triplyColors.teal, borderRadius: 14, width: 50, alignItems: "center", justifyContent: "center" },
  addBtnText: { color: triplyColors.white, fontSize: 24, fontWeight: "300", lineHeight: 28 },
  quickSection: {},
  quickLabel: { fontSize: 12, fontWeight: "600", color: triplyColors.muted, marginBottom: 8 },
  quickWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  quickBtn: { backgroundColor: triplyColors.white, borderWidth: 1, borderColor: triplyColors.border, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 },
  quickText: { fontSize: 12, color: triplyColors.ink, fontWeight: "500" },
  itemsSection: { gap: 8 },
  itemRow: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: triplyColors.white, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: triplyColors.border },
  itemDone: { backgroundColor: "#e5f8eb", borderColor: "#b9ead0" },
  checkbox: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: triplyColors.border, alignItems: "center", justifyContent: "center" },
  checkboxInner: {},
  checkboxDone: { backgroundColor: triplyColors.teal, borderColor: triplyColors.teal },
  checkmark: { color: triplyColors.white, fontSize: 14, fontWeight: "700" },
  itemText: { flex: 1, fontSize: 14, fontWeight: "500", color: triplyColors.ink },
  itemTextDone: { textDecorationLine: "line-through", color: triplyColors.muted },
  deleteBtn: { padding: 4 },
  deleteIcon: { fontSize: 14 },
  doneLabel: { fontSize: 12, fontWeight: "600", color: triplyColors.muted },
});

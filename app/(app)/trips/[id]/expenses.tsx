import React, { useCallback, useState } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Modal, ScrollView, Alert, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter, useFocusEffect } from "expo-router";
import { Picker } from "@react-native-picker/picker";
import { useAuth } from "../../../../src/contexts/AuthContext";
import { getTripById, getExpenses, saveExpense, deleteExpense, setStorageUserId } from "../../../../src/lib/storage";
import { formatDate } from "../../../../src/lib/budget";
import BudgetCard from "../../../../src/components/BudgetCard";
import EmptyState from "../../../../src/components/EmptyState";
import { Trip, Expense } from "../../../../src/types";
import { triplyColors } from "../../../../src/lib/triplyTheme";

const CAT_EMOJI: Record<string, string> = { food: "🍽️", transport: "🚗", hotel: "🏨", activity: "🎯", shopping: "🛍️", emergency: "🚨", other: "📌" };
const CAT_BG: Record<string, string> = { food: "#fff3df", transport: triplyColors.field, hotel: triplyColors.tab, activity: "#e5f8eb", shopping: "#fdebf2", emergency: "#fef0ec", other: triplyColors.field };

export default function ExpensesScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const router = useRouter();
  const [trip, setTrip] = useState<Trip | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [showForm, setShowForm] = useState(false);
  const today = new Date().toISOString().split("T")[0];
  const [form, setForm] = useState({ title: "", amount: "", category: "other" as Expense["category"], date: today, notes: "" });

  useFocusEffect(useCallback(() => {
    async function load() {
      if (user) setStorageUserId(user.uid);
      const t = await getTripById(id);
      if (!t) { router.replace("/(app)/trips"); return; }
      setTrip(t);
      setExpenses(await getExpenses(id));
    }
    load();
  }, [id, user]));

  async function handleAdd() {
    if (!form.title.trim() || !form.amount) { Alert.alert("Error", "Please fill in title and amount."); return; }
    await saveExpense({ tripId: id, title: form.title.trim(), amount: parseFloat(form.amount) || 0, category: form.category, date: form.date, notes: form.notes });
    setExpenses(await getExpenses(id));
    setShowForm(false);
    setForm({ title: "", amount: "", category: "other", date: today, notes: "" });
  }

  async function handleDelete(expId: string) {
    Alert.alert("Delete", "Remove this expense?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: async () => { await deleteExpense(id, expId); setExpenses(await getExpenses(id)); } },
    ]);
  }

  const sorted = [...expenses].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.back}><Text style={styles.backText}>←</Text></TouchableOpacity>
        <Text style={styles.heading}>Expenses</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => setShowForm(true)}><Text style={styles.addBtnText}>+ Add</Text></TouchableOpacity>
      </View>

      <FlatList
        data={sorted}
        keyExtractor={(e) => e.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={trip ? <View style={{ marginBottom: 16 }}><BudgetCard budget={trip.budget} currency={trip.currency} expenses={expenses} /></View> : null}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        ListEmptyComponent={<EmptyState icon="💳" title="No expenses" description="Start tracking your spending." action={<TouchableOpacity style={styles.addBtn2} onPress={() => setShowForm(true)}><Text style={styles.addBtnText}>Add Expense</Text></TouchableOpacity>} />}
        renderItem={({ item: e }) => (
          <View style={styles.card}>
            <View style={[styles.iconBox, { backgroundColor: CAT_BG[e.category] }]}>
              <Text style={styles.catEmoji}>{CAT_EMOJI[e.category]}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.expTitle} numberOfLines={1}>{e.title}</Text>
              <View style={styles.metaRow}>
                <View style={[styles.catPill, { backgroundColor: CAT_BG[e.category] }]}>
                  <Text style={styles.catPillText}>{e.category}</Text>
                </View>
                <Text style={styles.expDate}>{formatDate(e.date)}</Text>
              </View>
            </View>
            <Text style={styles.expAmount}>-{trip?.currency ?? ""} {e.amount.toFixed(2)}</Text>
            <TouchableOpacity onPress={() => handleDelete(e.id)} style={styles.delBtn}><Text>🗑</Text></TouchableOpacity>
          </View>
        )}
      />

      <Modal visible={showForm} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowForm(false)}>
        <SafeAreaView style={{ flex: 1, backgroundColor: triplyColors.white }} edges={["top"]}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowForm(false)}><Text style={styles.modalCancel}>Cancel</Text></TouchableOpacity>
            <Text style={styles.modalTitle}>New Expense</Text>
            <TouchableOpacity onPress={handleAdd}><Text style={styles.modalSave}>Save</Text></TouchableOpacity>
          </View>
          <ScrollView style={{ padding: 20 }} showsVerticalScrollIndicator={false}>
            {([["title","Title *","default"as const],["amount","Amount *","decimal-pad"as const],["date","Date (YYYY-MM-DD)","default"as const]] as [string,string,any][]).map(([k,p,kb]) => (
              <View key={k} style={styles.field}>
                <Text style={styles.label}>{p}</Text>
                <TextInput style={styles.input} value={(form as any)[k]} onChangeText={(v) => setForm((f) => ({ ...f, [k]: v }))} placeholder={p} placeholderTextColor="#8ba09a" keyboardType={kb} />
              </View>
            ))}
            <View style={styles.field}>
              <Text style={styles.label}>Category</Text>
              <View style={styles.pickerWrap}>
                <Picker
                  selectedValue={form.category}
                  onValueChange={(v: Expense["category"]) => setForm((f) => ({ ...f, category: v }))}
                  style={styles.picker}
                  itemStyle={styles.pickerItem}
                  dropdownIconColor={triplyColors.teal}
                >
                  {["food","transport","hotel","activity","shopping","emergency","other"].map((c) => (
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
  addBtn2: { backgroundColor: triplyColors.teal, borderRadius: 14, paddingHorizontal: 24, paddingVertical: 12 },
  list: { padding: 16, paddingBottom: 40 },
  card: { backgroundColor: triplyColors.white, borderRadius: 16, padding: 12, flexDirection: "row", alignItems: "center", gap: 12, borderWidth: 1, borderColor: triplyColors.border },
  iconBox: { width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  catEmoji: { fontSize: 22 },
  expTitle: { fontSize: 14, fontWeight: "600", color: triplyColors.ink, marginBottom: 4 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  catPill: { borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },
  catPillText: { fontSize: 11, fontWeight: "600", color: triplyColors.muted },
  expDate: { fontSize: 11, color: triplyColors.muted },
  expAmount: { fontSize: 14, fontWeight: "800", color: "#e15b4f" },
  delBtn: { padding: 4 },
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

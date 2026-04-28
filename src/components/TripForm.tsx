import React, { useState } from "react";
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Trip } from "../types";
import { triplyColors } from "../lib/triplyTheme";

const CURRENCIES = [
  "USD", "EUR", "GBP", "CAD", "AUD", "CHF", "JPY", "CNY", "INR", "KRW",
  "SGD", "AED", "SAR", "TRY", "EGP", "MAD", "ZAR", "NGN", "KES", "GHS",
  "XOF", "XAF", "GNF", "MXN", "BRL", "SEK", "NOK", "DKK", "PLN", "Other",
];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function dateToStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function strToDate(s: string): Date {
  if (!s) return new Date();
  return new Date(s + "T12:00:00");
}

function isValidDateString(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  return dateToStr(strToDate(s)) === s;
}

function getCurrencyLabel(code: string): string {
  if (code === "XOF") return "XOF - CFA BCEAO";
  if (code === "XAF") return "XAF - CFA CEMAC";
  if (code === "GNF") return "GNF - Franc guineen";
  return code;
}

function addMonths(date: Date, count: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + count, 1);
}

function getMonthCells(date: Date): Array<Date | null> {
  const year = date.getFullYear();
  const month = date.getMonth();
  const startOffset = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: Array<Date | null> = Array.from({ length: startOffset }, () => null);

  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(new Date(year, month, day, 12));
  }

  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

interface Props {
  initial?: Partial<Trip>;
  onSubmit: (data: Omit<Trip, "id" | "createdAt">) => Promise<void>;
  submitLabel?: string;
  header?: React.ReactNode;
}

export default function TripForm({ initial, onSubmit, submitLabel = "Save trip", header }: Props) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [destination, setDestination] = useState(initial?.destination ?? "");
  const [startDate, setStartDate] = useState(initial?.startDate ?? "");
  const [endDate, setEndDate] = useState(initial?.endDate ?? "");
  const [budget, setBudget] = useState(initial?.budget ? String(initial.budget) : "");
  const [currency, setCurrency] = useState(
    initial?.currency ? (CURRENCIES.includes(initial.currency) ? initial.currency : "Other") : "USD"
  );
  const [customCurrency, setCustomCurrency] = useState(
    initial?.currency && !CURRENCIES.includes(initial.currency) ? initial.currency : ""
  );
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [loading, setLoading] = useState(false);
  const [pickerTarget, setPickerTarget] = useState<"start" | "end" | null>(null);
  const [visibleMonth, setVisibleMonth] = useState(new Date());
  const [currencyModalOpen, setCurrencyModalOpen] = useState(false);

  function openPicker(target: "start" | "end") {
    const current = (target === "start" ? startDate : endDate).trim();
    setVisibleMonth(isValidDateString(current) ? strToDate(current) : new Date());
    setPickerTarget(target);
  }

  function selectPickerDate(selected: Date) {
    const str = dateToStr(selected);
    if (pickerTarget === "start") setStartDate(str);
    else if (pickerTarget === "end") setEndDate(str);
    setPickerTarget(null);
  }

  async function handleSubmit() {
    const cleanStartDate = startDate.trim();
    const cleanEndDate = endDate.trim();

    if (!title.trim()) { Alert.alert("Missing title", "Enter a name for this trip."); return; }
    if (!destination.trim()) { Alert.alert("Missing destination", "Enter where you are going."); return; }
    if (!cleanStartDate || !cleanEndDate) { Alert.alert("Missing dates", "Select or enter departure and return dates."); return; }
    if (!isValidDateString(cleanStartDate) || !isValidDateString(cleanEndDate)) {
      Alert.alert("Invalid date", "Use the format YYYY-MM-DD, for example 2026-05-28.");
      return;
    }
    if (cleanStartDate >= cleanEndDate) {
      Alert.alert("Invalid dates", "The return date must be after the departure date.");
      return;
    }
    if (currency === "Other" && !customCurrency.trim()) {
      Alert.alert("Missing currency", "Enter a currency code.");
      return;
    }

    setLoading(true);
    try {
      await onSubmit({
        title: title.trim(),
        destination: destination.trim(),
        startDate: cleanStartDate,
        endDate: cleanEndDate,
        budget: parseFloat(budget) || 0,
        currency: currency === "Other" ? customCurrency.trim().toUpperCase() : currency,
        notes: notes.trim(),
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {header}
      <View style={styles.card}>
        <Text style={styles.sectionLabel}>Trip details</Text>
        <TextField
          label="Trip name"
          value={title}
          onChangeText={setTitle}
          placeholder="Summer in Lisbon"
          autoCapitalize="words"
        />
        <TextField
          label="Destination"
          value={destination}
          onChangeText={setDestination}
          placeholder="Lisbon, Portugal"
          autoCapitalize="words"
        />

        <DateField
          label="Departure date"
          value={startDate}
          onChangeText={setStartDate}
          onPress={() => openPicker("start")}
        />
        <DateField
          label="Return date"
          value={endDate}
          onChangeText={setEndDate}
          onPress={() => openPicker("end")}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionLabel}>Budget</Text>
        <View style={styles.budgetRow}>
          <TextField
            label="Budget"
            value={budget}
            onChangeText={setBudget}
            placeholder="1200"
            keyboardType="decimal-pad"
            containerStyle={styles.budgetField}
          />
          <View style={styles.currencyField}>
            <Text style={styles.label}>Currency</Text>
            <TouchableOpacity style={styles.currencySelect} onPress={() => setCurrencyModalOpen(true)} activeOpacity={0.82}>
              <Text style={styles.currencySelectText} numberOfLines={1}>{getCurrencyLabel(currency)}</Text>
              <Text style={styles.currencySelectIcon}>v</Text>
            </TouchableOpacity>
          </View>
        </View>

        {currency === "Other" && (
          <TextField
            label="Currency code"
            value={customCurrency}
            onChangeText={(v) => setCustomCurrency(v.toUpperCase())}
            placeholder="XOF"
            maxLength={10}
            autoCapitalize="characters"
          />
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionLabel}>Notes</Text>
        <TextField
          label="Optional notes"
          value={notes}
          onChangeText={setNotes}
          placeholder="Flight ideas, hotel area, travel priorities..."
          multiline
          numberOfLines={4}
          textAlignVertical="top"
          inputStyle={styles.textarea}
        />
      </View>

      <TouchableOpacity
        style={[styles.submitButton, loading && styles.submitButtonDisabled]}
        onPress={handleSubmit}
        disabled={loading}
        activeOpacity={0.88}
      >
        <Text style={styles.submitText}>{loading ? "Saving..." : submitLabel}</Text>
      </TouchableOpacity>

      <View style={{ height: 36 }} />

      <DatePickerModal
        visible={!!pickerTarget}
        target={pickerTarget}
        visibleMonth={visibleMonth}
        selectedValue={pickerTarget === "start" ? startDate : endDate}
        minDate={pickerTarget === "end" && isValidDateString(startDate.trim()) ? startDate.trim() : undefined}
        maxDate={pickerTarget === "start" && isValidDateString(endDate.trim()) ? endDate.trim() : undefined}
        onChangeMonth={(date) => setVisibleMonth(date)}
        onSelect={selectPickerDate}
        onClose={() => setPickerTarget(null)}
      />

      <Modal transparent animationType="fade" visible={currencyModalOpen}>
        <View style={styles.currencyOverlay}>
          <View style={styles.currencyModal}>
            <View style={styles.currencyHeader}>
              <Text style={styles.currencyTitle}>Choose currency</Text>
              <TouchableOpacity onPress={() => setCurrencyModalOpen(false)}>
                <Text style={styles.currencyClose}>Done</Text>
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.currencyList}>
              {CURRENCIES.map((code) => {
                const active = currency === code;
                return (
                  <TouchableOpacity
                    key={code}
                    style={[styles.currencyOption, active && styles.currencyOptionActive]}
                    onPress={() => {
                      setCurrency(code);
                      setCurrencyModalOpen(false);
                    }}
                    activeOpacity={0.82}
                  >
                    <Text style={[styles.currencyCode, active && styles.currencyCodeActive]}>{code}</Text>
                    <Text style={[styles.currencyName, active && styles.currencyNameActive]}>{getCurrencyLabel(code)}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

function DatePickerModal({
  visible,
  target,
  visibleMonth,
  selectedValue,
  minDate,
  maxDate,
  onChangeMonth,
  onSelect,
  onClose,
}: {
  visible: boolean;
  target: "start" | "end" | null;
  visibleMonth: Date;
  selectedValue: string;
  minDate?: string;
  maxDate?: string;
  onChangeMonth: (date: Date) => void;
  onSelect: (date: Date) => void;
  onClose: () => void;
}) {
  const today = dateToStr(new Date());
  const title = target === "start" ? "Departure date" : "Return date";
  const cells = getMonthCells(visibleMonth);

  return (
    <Modal transparent animationType="slide" visible={visible}>
      <View style={styles.modalOverlay}>
        <View style={styles.pickerModal}>
          <View style={styles.pickerModalHeader}>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.pickerCancel}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.pickerModalTitle}>{title}</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.pickerDone}>Done</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.monthHeader}>
            <TouchableOpacity
              style={styles.monthButton}
              onPress={() => onChangeMonth(addMonths(visibleMonth, -1))}
              activeOpacity={0.82}
            >
              <Text style={styles.monthButtonText}>{"<"}</Text>
            </TouchableOpacity>
            <Text style={styles.monthTitle}>
              {MONTHS[visibleMonth.getMonth()]} {visibleMonth.getFullYear()}
            </Text>
            <TouchableOpacity
              style={styles.monthButton}
              onPress={() => onChangeMonth(addMonths(visibleMonth, 1))}
              activeOpacity={0.82}
            >
              <Text style={styles.monthButtonText}>{">"}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.weekRow}>
            {WEEKDAYS.map((day) => (
              <Text key={day} style={styles.weekday}>{day}</Text>
            ))}
          </View>

          <View style={styles.calendarGrid}>
            {cells.map((date, index) => {
              if (!date) return <View key={`empty-${index}`} style={styles.dayCell} />;

              const value = dateToStr(date);
              const active = value === selectedValue;
              const isToday = value === today;
              const disabled = (minDate ? value < minDate : false) || (maxDate ? value > maxDate : false);

              return (
                <TouchableOpacity
                  key={value}
                  style={[
                    styles.dayCell,
                    isToday && styles.dayCellToday,
                    active && styles.dayCellActive,
                    disabled && styles.dayCellDisabled,
                  ]}
                  onPress={() => !disabled && onSelect(date)}
                  disabled={disabled}
                  activeOpacity={0.82}
                >
                  <Text
                    style={[
                      styles.dayText,
                      isToday && styles.dayTextToday,
                      active && styles.dayTextActive,
                      disabled && styles.dayTextDisabled,
                    ]}
                  >
                    {date.getDate()}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>
    </Modal>
  );
}

function TextField({ label, containerStyle, inputStyle, ...props }: React.ComponentProps<typeof TextInput> & {
  label: string;
  containerStyle?: object;
  inputStyle?: object;
}) {
  return (
    <View style={[styles.field, containerStyle]}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, inputStyle]}
        placeholderTextColor="#9daaa6"
        selectionColor={triplyColors.teal}
        {...props}
      />
    </View>
  );
}

function DateField({
  label,
  value,
  onChangeText,
  onPress,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  onPress: () => void;
}) {
  return (
    <View style={styles.dateField}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.dateContent}>
        <View style={styles.dateMark} />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder="YYYY-MM-DD"
          placeholderTextColor="#8ba09a"
          keyboardType="numbers-and-punctuation"
          selectionColor={triplyColors.teal}
          style={styles.dateInput}
          maxLength={10}
        />
        <TouchableOpacity style={styles.pickButton} onPress={onPress} activeOpacity={0.82}>
          <Text style={styles.pickButtonText}>Pick</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingHorizontal: 18, paddingTop: 32, paddingBottom: 40 },
  card: {
    borderRadius: 28,
    backgroundColor: "rgba(255,255,255,0.92)",
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: triplyColors.border,
    shadowColor: "#053f3c",
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  sectionLabel: { color: triplyColors.teal, fontSize: 12, fontWeight: "900", textTransform: "uppercase", marginBottom: 14 },
  field: { marginBottom: 14 },
  label: { fontSize: 12, fontWeight: "900", color: "#42615a", marginBottom: 7 },
  input: {
    minHeight: 56,
    backgroundColor: triplyColors.field,
    borderWidth: 1,
    borderColor: triplyColors.border,
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 13,
    fontSize: 15,
    color: triplyColors.ink,
    fontWeight: "700",
  },
  textarea: { minHeight: 104, paddingTop: 14 },
  dateField: {
    minHeight: 82,
    backgroundColor: triplyColors.field,
    borderWidth: 1,
    borderColor: triplyColors.border,
    borderRadius: 18,
    padding: 13,
    justifyContent: "center",
    marginBottom: 14,
  },
  dateContent: { flexDirection: "row", alignItems: "center", gap: 8 },
  dateMark: { width: 9, height: 9, borderRadius: 5, backgroundColor: triplyColors.teal },
  dateInput: {
    flex: 1,
    minHeight: 36,
    color: triplyColors.ink,
    fontSize: 15,
    fontWeight: "800",
    paddingVertical: 0,
  },
  pickButton: {
    minHeight: 34,
    borderRadius: 13,
    paddingHorizontal: 13,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: triplyColors.teal,
  },
  pickButtonText: { color: triplyColors.white, fontSize: 12, fontWeight: "900" },
  budgetRow: { flexDirection: "row", gap: 12 },
  budgetField: { flex: 1 },
  currencyField: { flex: 1.35, marginBottom: 14 },
  currencySelect: {
    minHeight: 56,
    backgroundColor: triplyColors.field,
    borderWidth: 1,
    borderColor: triplyColors.border,
    borderRadius: 18,
    paddingHorizontal: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  currencySelectText: { flex: 1, color: triplyColors.ink, fontSize: 15, fontWeight: "800" },
  currencySelectIcon: { color: triplyColors.teal, fontSize: 13, fontWeight: "900" },
  submitButton: {
    minHeight: 60,
    borderRadius: 22,
    backgroundColor: triplyColors.teal,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#053f3c",
    shadowOpacity: 0.15,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  submitButtonDisabled: { opacity: 0.62 },
  submitText: { color: triplyColors.white, fontWeight: "900", fontSize: 16 },
  modalOverlay: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.36)" },
  pickerModal: { backgroundColor: triplyColors.white, borderTopLeftRadius: 26, borderTopRightRadius: 26, paddingBottom: 30 },
  pickerModalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderColor: "#edf3f1",
  },
  pickerModalTitle: { fontSize: 15, fontWeight: "900", color: triplyColors.ink },
  pickerCancel: { fontSize: 15, color: "#7b8f89", fontWeight: "800" },
  pickerDone: { fontSize: 15, fontWeight: "900", color: triplyColors.teal },
  monthHeader: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  monthButton: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: triplyColors.field,
    borderWidth: 1,
    borderColor: triplyColors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  monthButtonText: { color: triplyColors.teal, fontSize: 18, fontWeight: "900" },
  monthTitle: { flex: 1, textAlign: "center", color: triplyColors.ink, fontSize: 17, fontWeight: "900" },
  weekRow: { flexDirection: "row", paddingHorizontal: 16, paddingBottom: 8 },
  weekday: { flex: 1, textAlign: "center", color: triplyColors.muted, fontSize: 11, fontWeight: "900" },
  calendarGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 16,
    rowGap: 5,
  },
  dayCell: {
    flexBasis: "14.2857%",
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 15,
  },
  dayCellToday: { backgroundColor: "#eaf7f4" },
  dayCellActive: { backgroundColor: triplyColors.teal },
  dayCellDisabled: { opacity: 0.28 },
  dayText: { color: triplyColors.ink, fontSize: 14, fontWeight: "800" },
  dayTextToday: { color: triplyColors.teal },
  dayTextActive: { color: triplyColors.white },
  dayTextDisabled: { color: "#8ea09b" },
  currencyOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.34)",
  },
  currencyModal: {
    maxHeight: "72%",
    backgroundColor: triplyColors.white,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingBottom: 24,
  },
  currencyHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderColor: "#edf3f1",
  },
  currencyTitle: { color: triplyColors.ink, fontSize: 16, fontWeight: "900" },
  currencyClose: { color: triplyColors.teal, fontSize: 14, fontWeight: "900" },
  currencyList: { padding: 14, gap: 8 },
  currencyOption: {
    minHeight: 56,
    borderRadius: 17,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: triplyColors.field,
    borderWidth: 1,
    borderColor: triplyColors.border,
  },
  currencyOptionActive: { backgroundColor: triplyColors.teal, borderColor: triplyColors.teal },
  currencyCode: { width: 48, color: triplyColors.ink, fontSize: 14, fontWeight: "900" },
  currencyCodeActive: { color: triplyColors.white },
  currencyName: { flex: 1, color: triplyColors.muted, fontSize: 13, fontWeight: "700" },
  currencyNameActive: { color: "rgba(255,255,255,0.82)" },
});

import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  FlatList,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Car, formatMileage, formatPrice, getDealColor, getScoreColor, useCars } from "@/context/CarContext";
import { useColors } from "@/hooks/useColors";
import DealScoreBadge from "@/components/DealScoreBadge";

const ROWS = [
  { key: "price", label: "Price", get: (c: Car) => formatPrice(c.price), compareMin: true, numKey: "price" as keyof Car },
  { key: "score", label: "Deal Score", get: (c: Car) => `${c.dealScore}/100`, compareMin: false, numKey: "dealScore" as keyof Car },
  { key: "mileage", label: "Mileage", get: (c: Car) => formatMileage(c.mileage), compareMin: true, numKey: "mileage" as keyof Car },
  { key: "year", label: "Year", get: (c: Car) => `${c.year}`, compareMin: false, numKey: "year" as keyof Car },
  { key: "mpgCity", label: "MPG (City)", get: (c: Car) => `${c.mpgCity} mpg`, compareMin: false, numKey: "mpgCity" as keyof Car },
  { key: "mpgHwy", label: "MPG (Hwy)", get: (c: Car) => `${c.mpgHwy} mpg`, compareMin: false, numKey: "mpgHwy" as keyof Car },
  { key: "accidents", label: "Accidents", get: (c: Car) => c.accidents === 0 ? "None reported" : `${c.accidents} reported`, compareMin: true, numKey: "accidents" as keyof Car },
  { key: "daysListed", label: "Days Listed", get: (c: Car) => `${c.daysListed}d`, compareMin: true, numKey: "daysListed" as keyof Car },
  { key: "distance", label: "Distance", get: (c: Car) => c.distance === 0 ? "Nearby" : `${c.distance} mi`, compareMin: true, numKey: "distance" as keyof Car },
  { key: "dealer", label: "Dealer", get: (c: Car) => c.dealerName, compareMin: false, numKey: null },
  { key: "seller", label: "Seller Type", get: (c: Car) => c.sellerType, compareMin: false, numKey: null },
  { key: "title", label: "Title", get: (c: Car) => c.titleStatus, compareMin: false, numKey: null },
];

export default function CompareScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { compareList, getCarById, allCars, addToCompare, removeFromCompare, clearCompare } = useCars();
  const [showPicker, setShowPicker] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : 0;

  const compareCars = compareList.map((id) => getCarById(id)).filter(Boolean) as Car[];
  const slots = Math.max(4, compareCars.length + (compareCars.length < 4 ? 1 : 0));

  function getBest(numKey: keyof Car, compareMin: boolean): string {
    if (compareCars.length < 2) return "";
    const vals = compareCars.map((c) => Number(c[numKey]));
    const best = compareMin ? Math.min(...vals) : Math.max(...vals);
    const winnerIndex = vals.indexOf(best);
    return compareCars[winnerIndex]?.id ?? "";
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 12, borderBottomColor: colors.border }]}>
        <View style={styles.titleRow}>
          <Text style={[styles.title, { color: colors.foreground }]}>Compare</Text>
          {compareCars.length > 0 && (
            <TouchableOpacity onPress={clearCompare}>
              <Text style={[styles.clearText, { color: colors.destructive }]}>Clear All</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {compareCars.length === 0 ? (
        <View style={styles.emptyState}>
          <MaterialCommunityIcons name="compare-horizontal" size={52} color={colors.mutedForeground} />
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No cars to compare</Text>
          <Text style={[styles.emptyBody, { color: colors.mutedForeground }]}>
            Tap the compare icon on any car listing to add it here.
          </Text>
        </View>
      ) : (
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: botPad + 100 }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View>
              {/* Car headers */}
              <View style={styles.carHeaderRow}>
                <View style={[styles.labelCell, { borderRightColor: colors.border }]} />
                {compareCars.map((car) => (
                  <View key={car.id} style={[styles.carHeaderCell, { borderRightColor: colors.border, borderBottomColor: colors.border }]}>
                    <DealScoreBadge score={car.dealScore} size="sm" />
                    <Text style={[styles.carHeaderName, { color: colors.foreground }]} numberOfLines={2}>
                      {car.year} {car.make} {"\n"}{car.model} {car.trim}
                    </Text>
                    <View style={[styles.dealLabelBadge, { backgroundColor: getDealColor(car.dealLabel) + "22" }]}>
                      <Text style={[styles.dealLabelText, { color: getDealColor(car.dealLabel) }]}>
                        {car.dealLabel}
                      </Text>
                    </View>
                    <TouchableOpacity onPress={() => removeFromCompare(car.id)} style={styles.removeBtn}>
                      <Feather name="x" size={14} color={colors.mutedForeground} />
                    </TouchableOpacity>
                  </View>
                ))}
                {compareCars.length < 4 && (
                  <TouchableOpacity
                    onPress={() => setShowPicker(true)}
                    style={[styles.addSlot, { borderColor: colors.border, borderBottomColor: colors.border }]}
                  >
                    <Feather name="plus" size={24} color={colors.primary} />
                    <Text style={[styles.addText, { color: colors.primary }]}>Add Car</Text>
                  </TouchableOpacity>
                )}
              </View>

              {/* Comparison rows */}
              {ROWS.map((row, i) => {
                const bestId = row.numKey ? getBest(row.numKey, row.compareMin) : "";
                return (
                  <View key={row.key} style={[styles.compareRow, { borderBottomColor: colors.border, backgroundColor: i % 2 === 0 ? colors.background : colors.card }]}>
                    <View style={[styles.labelCell, { borderRightColor: colors.border }]}>
                      <Text style={[styles.rowLabel, { color: colors.mutedForeground }]}>{row.label}</Text>
                    </View>
                    {compareCars.map((car) => {
                      const isBest = bestId === car.id && compareCars.length > 1;
                      return (
                        <View key={car.id} style={[styles.valueCell, { borderRightColor: colors.border }]}>
                          <Text style={[
                            styles.valueText,
                            { color: isBest ? "#00E676" : colors.foreground },
                            isBest && styles.valueBest,
                          ]}>
                            {row.get(car)}
                          </Text>
                          {isBest && <Feather name="check-circle" size={12} color="#00E676" style={{ marginLeft: 4 }} />}
                        </View>
                      );
                    })}
                  </View>
                );
              })}
            </View>
          </ScrollView>
        </ScrollView>
      )}

      {/* Car picker modal */}
      <Modal visible={showPicker} transparent animationType="slide" onRequestClose={() => setShowPicker(false)}>
        <View style={styles.pickerBackdrop}>
          <View style={[styles.pickerSheet, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.pickerHeader}>
              <Text style={[styles.pickerTitle, { color: colors.foreground }]}>Select a Car</Text>
              <TouchableOpacity onPress={() => setShowPicker(false)}>
                <Feather name="x" size={20} color={colors.foreground} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={allCars.filter((c) => !compareList.includes(c.id))}
              keyExtractor={(c) => c.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => { addToCompare(item.id); setShowPicker(false); }}
                  style={[styles.pickerItem, { borderBottomColor: colors.border }]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.pickerItemName, { color: colors.foreground }]}>
                      {item.year} {item.make} {item.model} {item.trim}
                    </Text>
                    <Text style={[styles.pickerItemSub, { color: colors.mutedForeground }]}>
                      {formatPrice(item.price)} · {formatMileage(item.mileage)} · {item.city}
                    </Text>
                  </View>
                  <View style={[styles.scorePill, { backgroundColor: getScoreColor(item.dealScore) + "22" }]}>
                    <Text style={[styles.scorePillText, { color: getScoreColor(item.dealScore) }]}>
                      {item.dealScore}
                    </Text>
                  </View>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingBottom: 14, borderBottomWidth: 1 },
  titleRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  title: { fontSize: 24, fontFamily: "Inter_700Bold" },
  clearText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  emptyState: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12, padding: 32 },
  emptyTitle: { fontSize: 20, fontFamily: "Inter_700Bold" },
  emptyBody: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 22 },
  carHeaderRow: { flexDirection: "row", borderBottomWidth: 1 },
  labelCell: { width: 120, padding: 12, borderRightWidth: 1, justifyContent: "center" },
  carHeaderCell: {
    width: 140,
    padding: 12,
    alignItems: "center",
    gap: 6,
    borderRightWidth: 1,
    borderBottomWidth: 1,
  },
  carHeaderName: { fontSize: 12, fontFamily: "Inter_600SemiBold", textAlign: "center" },
  dealLabelBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 20 },
  dealLabelText: { fontSize: 10, fontFamily: "Inter_700Bold" },
  removeBtn: { padding: 4 },
  addSlot: {
    width: 120,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderStyle: "dashed",
    padding: 12,
  },
  addText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  compareRow: { flexDirection: "row", borderBottomWidth: 1 },
  rowLabel: { fontSize: 12, fontFamily: "Inter_500Medium" },
  valueCell: { width: 140, padding: 12, flexDirection: "row", alignItems: "center", borderRightWidth: 1 },
  valueText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  valueBest: { fontFamily: "Inter_700Bold" },
  pickerBackdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "flex-end" },
  pickerSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    maxHeight: "70%",
    padding: 20,
  },
  pickerHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  pickerTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  pickerItem: { flexDirection: "row", alignItems: "center", paddingVertical: 14, borderBottomWidth: 1 },
  pickerItemName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  pickerItemSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  scorePill: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20, marginLeft: 8 },
  scorePillText: { fontSize: 14, fontFamily: "Inter_700Bold" },
});

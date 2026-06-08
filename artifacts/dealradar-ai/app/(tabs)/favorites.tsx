import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import DealScoreBadge from "@/components/DealScoreBadge";
import { Car, formatMileage, formatPrice, getDealColor, useCars } from "@/context/CarContext";
import { useColors } from "@/hooks/useColors";

const PRICE_CHANGES: Record<string, number> = {
  "1": -300,
  "4": -500,
  "7": 200,
  "12": -800,
};

export default function FavoritesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { favorites, allCars, toggleFavorite } = useCars();

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : 0;

  const favCars = allCars.filter((c) => favorites.includes(c.id));

  function renderItem({ item }: { item: Car }) {
    const change = PRICE_CHANGES[item.id] ?? 0;
    const dealColor = getDealColor(item.dealLabel);

    return (
      <TouchableOpacity
        onPress={() => router.push(`/car/${item.id}`)}
        style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      >
        <View style={styles.cardLeft}>
          <View style={[styles.carIcon, { backgroundColor: colors.muted }]}>
            <MaterialCommunityIcons name="car-side" size={32} color={colors.mutedForeground + "80"} />
          </View>
        </View>

        <View style={styles.cardMiddle}>
          <Text style={[styles.carName, { color: colors.foreground }]}>
            {item.year} {item.make} {item.model}
          </Text>
          <Text style={[styles.trim, { color: colors.mutedForeground }]}>{item.trim}</Text>
          <Text style={[styles.location, { color: colors.mutedForeground }]}>
            {item.city}, {item.state} · {formatMileage(item.mileage)}
          </Text>
          <View style={[styles.labelBadge, { backgroundColor: dealColor + "22" }]}>
            <Text style={[styles.labelText, { color: dealColor }]}>{item.dealLabel}</Text>
          </View>
        </View>

        <View style={styles.cardRight}>
          <DealScoreBadge score={item.dealScore} size="sm" />
          <Text style={[styles.price, { color: colors.foreground }]}>{formatPrice(item.price)}</Text>
          {change !== 0 && (
            <View style={styles.changeRow}>
              <MaterialCommunityIcons
                name={change < 0 ? "trending-down" : "trending-up"}
                size={12}
                color={change < 0 ? "#00E676" : "#FF3B5C"}
              />
              <Text style={[styles.changeText, { color: change < 0 ? "#00E676" : "#FF3B5C" }]}>
                {" "}{change < 0 ? "-" : "+"}{formatPrice(Math.abs(change))}
              </Text>
            </View>
          )}
          <TouchableOpacity onPress={() => toggleFavorite(item.id)} style={styles.heartBtn}>
            <Ionicons name="heart" size={18} color="#FF3B5C" />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 12, borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>Saved Cars</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          {favCars.length} {favCars.length === 1 ? "vehicle" : "vehicles"} · tracking price changes
        </Text>
      </View>

      <FlatList
        data={favCars}
        keyExtractor={(c) => c.id}
        renderItem={renderItem}
        contentContainerStyle={[styles.list, { paddingBottom: botPad + 100 }]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="heart-outline" size={52} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No saved cars</Text>
            <Text style={[styles.emptyBody, { color: colors.mutedForeground }]}>
              Tap the heart icon on any listing to save it here
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingBottom: 14, borderBottomWidth: 1 },
  title: { fontSize: 24, fontFamily: "Inter_700Bold" },
  subtitle: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  list: { paddingHorizontal: 16, paddingTop: 12 },
  card: {
    flexDirection: "row",
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
    padding: 12,
    gap: 12,
  },
  cardLeft: { justifyContent: "center" },
  carIcon: { width: 60, height: 60, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  cardMiddle: { flex: 1, gap: 3 },
  carName: { fontSize: 14, fontFamily: "Inter_700Bold" },
  trim: { fontSize: 12, fontFamily: "Inter_400Regular" },
  location: { fontSize: 11, fontFamily: "Inter_400Regular" },
  labelBadge: { alignSelf: "flex-start", paddingHorizontal: 8, paddingVertical: 2, borderRadius: 20, marginTop: 2 },
  labelText: { fontSize: 10, fontFamily: "Inter_700Bold" },
  cardRight: { alignItems: "flex-end", gap: 4 },
  price: { fontSize: 15, fontFamily: "Inter_700Bold" },
  changeRow: { flexDirection: "row", alignItems: "center" },
  changeText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  heartBtn: { marginTop: 4 },
  emptyState: { flex: 1, alignItems: "center", paddingTop: 100, gap: 12, paddingHorizontal: 32 },
  emptyTitle: { fontSize: 20, fontFamily: "Inter_700Bold" },
  emptyBody: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 22 },
});

import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  FlatList,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import DealerCard from "@/components/DealerCard";
import { useColors } from "@/hooks/useColors";
import { ALL_DEALERS, DEALER_CATEGORIES, DealerType, getAllDealerCount } from "@/utils/dealers";

export default function DealersScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [selectedType, setSelectedType] = useState<DealerType | "All">("All");

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  const filtered = useMemo(() => {
    if (selectedType === "All") return ALL_DEALERS;
    return ALL_DEALERS.filter((d) => d.dealerType === selectedType);
  }, [selectedType]);

  const activeColor =
    selectedType === "All"
      ? colors.primary
      : (DEALER_CATEGORIES.find((c) => c.type === selectedType)?.color ?? colors.primary);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 12, borderBottomColor: colors.border }]}>
        <View style={styles.titleRow}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Feather name="arrow-left" size={20} color={colors.foreground} />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: colors.foreground }]}>
              Dealer <Text style={{ color: colors.primary }}>Directory</Text>
            </Text>
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
              {getAllDealerCount()} verified dealers · 8 networks
            </Text>
          </View>
          <View style={[styles.countBadge, { backgroundColor: colors.primary + "18" }]}>
            <Text style={[styles.countText, { color: colors.primary }]}>{filtered.length}</Text>
          </View>
        </View>

        {/* Category chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {/* All chip */}
          <TouchableOpacity
            onPress={() => setSelectedType("All")}
            style={[
              styles.chip,
              {
                backgroundColor: selectedType === "All" ? colors.primary + "22" : colors.muted,
                borderColor: selectedType === "All" ? colors.primary : colors.border,
              },
            ]}
          >
            <MaterialCommunityIcons
              name="store-outline"
              size={12}
              color={selectedType === "All" ? colors.primary : colors.mutedForeground}
            />
            <Text style={[styles.chipText, { color: selectedType === "All" ? colors.primary : colors.mutedForeground }]}>
              All Dealers
            </Text>
          </TouchableOpacity>

          {DEALER_CATEGORIES.map((cat) => {
            const isActive = selectedType === cat.type;
            return (
              <TouchableOpacity
                key={cat.type}
                onPress={() => setSelectedType(cat.type)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: isActive ? cat.color + "22" : colors.muted,
                    borderColor: isActive ? cat.color : colors.border,
                  },
                ]}
              >
                <View style={[styles.chipDot, { backgroundColor: cat.color }]} />
                <Text style={[styles.chipText, { color: isActive ? cat.color : colors.mutedForeground }]}>
                  {cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Dealer list */}
      <FlatList
        data={filtered}
        keyExtractor={(d) => d.id}
        renderItem={({ item }) => <DealerCard dealer={item} />}
        contentContainerStyle={[styles.list, { paddingBottom: botPad + 40 }]}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          selectedType !== "All" ? (
            <View style={[styles.sectionBanner, { backgroundColor: activeColor + "12", borderColor: activeColor + "30" }]}>
              <View style={[styles.sectionLogoBox, { backgroundColor: activeColor + "20", borderColor: activeColor + "30" }]}>
                <MaterialCommunityIcons name="car" size={18} color={activeColor} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                  {selectedType} Dealers
                </Text>
                <Text style={[styles.sectionSub, { color: colors.mutedForeground }]}>
                  {filtered.length} certified dealer{filtered.length !== 1 ? "s" : ""} in your area
                </Text>
              </View>
            </View>
          ) : (
            <View style={[styles.allBanner, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <MaterialCommunityIcons name="shield-check" size={18} color={colors.primary} />
              <Text style={[styles.allBannerText, { color: colors.mutedForeground }]}>
                All dealers are verified and licensed. Ratings based on customer reviews.
              </Text>
            </View>
          )
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <MaterialCommunityIcons name="store-off" size={48} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No dealers found</Text>
            <Text style={[styles.emptySub, { color: colors.mutedForeground }]}>Try a different category</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1, gap: 12 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  backBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 20, fontFamily: "Inter_700Bold" },
  subtitle: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 1 },
  countBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  countText: { fontSize: 14, fontFamily: "Inter_700Bold" },
  chipRow: { paddingHorizontal: 0, gap: 8, paddingBottom: 2 },
  chip: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1 },
  chipDot: { width: 6, height: 6, borderRadius: 3 },
  chipText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  list: { padding: 16, gap: 0 },
  sectionBanner: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderRadius: 14, borderWidth: 1, marginBottom: 16 },
  sectionLogoBox: { width: 40, height: 40, borderRadius: 10, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_700Bold" },
  sectionSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  allBanner: { flexDirection: "row", alignItems: "center", gap: 10, padding: 12, borderRadius: 12, borderWidth: 1, marginBottom: 16 },
  allBannerText: { flex: 1, fontSize: 11, fontFamily: "Inter_400Regular", lineHeight: 16 },
  empty: { alignItems: "center", paddingTop: 80, gap: 10 },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  emptySub: { fontSize: 13, fontFamily: "Inter_400Regular" },
});

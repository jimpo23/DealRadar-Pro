import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import CarCard from "@/components/CarCard";
import DealerCoverage from "@/components/DealerCoverage";
import FilterSheet from "@/components/FilterSheet";
import { Filters, VehicleCategory, formatPrice, getDealColor, useCars } from "@/context/CarContext";
import { useColors } from "@/hooks/useColors";

const CITIES = ["Fresno, CA", "San Diego, CA", "Los Angeles, CA", "Sacramento, CA", "Las Vegas, NV", "Nationwide"];

const SORT_LABELS: Record<Filters["sortBy"], string> = {
  price: "Cheapest First",
  dealScore: "Best Score",
  mileage: "Low Mileage",
  distance: "Nearest",
};

const CATEGORIES: { label: string; value: VehicleCategory | "All"; color: string }[] = [
  { label: "All", value: "All", color: "#00CFFF" },
  { label: "Economy", value: "Economy", color: "#00E676" },
  { label: "Sports", value: "Sports", color: "#F5C518" },
  { label: "Luxury", value: "Luxury", color: "#00CFFF" },
  { label: "Exotic", value: "Exotic", color: "#FF9500" },
];

export default function SearchScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { filteredCars, searchQuery, setSearchQuery, currentCity, setCurrentCity, filters, setFilters } = useCars();
  const [showFilters, setShowFilters] = useState(false);
  const [showCities, setShowCities] = useState(false);
  const [activeCategory, setActiveCategory] = useState<VehicleCategory | "All">("All");

  function handleCategoryPress(cat: VehicleCategory | "All") {
    setActiveCategory(cat);
    if (cat === "All") {
      setFilters({ ...filters, vehicleCategories: [] });
    } else {
      setFilters({ ...filters, vehicleCategories: [cat] });
    }
  }

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : 0;

  const crossCityAlerts = filteredCars.filter((c) => c.crossCityDeal);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 12, borderBottomColor: colors.border }]}>
        <View style={styles.logoRow}>
          <MaterialCommunityIcons name="radar" size={22} color={colors.primary} />
          <Text style={[styles.logo, { color: colors.foreground }]}>DealRadar <Text style={{ color: colors.primary }}>AI</Text></Text>
          <View style={{ flex: 1 }} />
          <TouchableOpacity
            onPress={() => setShowCities(!showCities)}
            style={[styles.cityPill, { backgroundColor: colors.secondary, borderColor: colors.border }]}
          >
            <Feather name="map-pin" size={11} color={colors.primary} />
            <Text style={[styles.cityText, { color: colors.foreground }]}>
              {" "}{currentCity.split(",")[0]}
            </Text>
            <Feather name="chevron-down" size={11} color={colors.mutedForeground} />
          </TouchableOpacity>
        </View>

        {/* City picker */}
        {showCities && (
          <View style={[styles.cityDropdown, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {CITIES.map((c) => (
              <TouchableOpacity
                key={c}
                onPress={() => { setCurrentCity(c); setShowCities(false); }}
                style={[styles.cityOption, { borderBottomColor: colors.border }]}
              >
                <Text style={[styles.cityOptionText, { color: c === currentCity ? colors.primary : colors.foreground }]}>
                  {c}
                </Text>
                {c === currentCity && <Feather name="check" size={14} color={colors.primary} />}
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Search bar */}
        <View style={[styles.searchRow]}>
          <View style={[styles.searchBar, { backgroundColor: colors.muted, borderColor: colors.border }]}>
            <Feather name="search" size={16} color={colors.mutedForeground} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="2016 Toyota Camry LE..."
              placeholderTextColor={colors.mutedForeground}
              style={[styles.searchInput, { color: colors.foreground }]}
              returnKeyType="search"
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery("")}>
                <Feather name="x" size={14} color={colors.mutedForeground} />
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity
            onPress={() => setShowFilters(true)}
            style={[styles.filterBtn, { backgroundColor: colors.primary }]}
          >
            <Feather name="sliders" size={16} color={colors.primaryForeground} />
          </TouchableOpacity>
        </View>

        {/* Category chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryRow}
          style={{ marginBottom: 8, marginHorizontal: -16 }}
        >
          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.value;
            return (
              <TouchableOpacity
                key={cat.value}
                onPress={() => handleCategoryPress(cat.value)}
                style={[
                  styles.categoryChip,
                  {
                    backgroundColor: isActive ? cat.color + "22" : colors.muted,
                    borderColor: isActive ? cat.color : colors.border,
                  },
                ]}
              >
                <Text style={[styles.categoryChipText, { color: isActive ? cat.color : colors.mutedForeground }]}>
                  {cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Sort indicator */}
        <View style={styles.sortRow}>
          <Text style={[styles.resultCount, { color: colors.mutedForeground }]}>
            {filteredCars.length} {activeCategory !== "All" ? activeCategory.toLowerCase() : ""} cars found
          </Text>
          <TouchableOpacity
            onPress={() => setShowFilters(true)}
            style={styles.sortBtn}
          >
            <Feather name="arrow-up" size={11} color={colors.primary} />
            <Text style={[styles.sortText, { color: colors.primary }]}>
              {" "}{SORT_LABELS[filters.sortBy]}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={filteredCars}
        keyExtractor={(c) => c.id}
        renderItem={({ item }) => <CarCard car={item} />}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: botPad + 100 },
        ]}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={{ gap: 0 }}>
            {crossCityAlerts.length > 0 && (
              <View style={[styles.alertBannerInline, { backgroundColor: colors.primary + "15", borderColor: colors.primary + "30" }]}>
                <MaterialCommunityIcons name="radar" size={14} color={colors.primary} />
                <Text style={[styles.alertText, { color: colors.primary }]} numberOfLines={1}>
                  {" "}{crossCityAlerts[0].year} {crossCityAlerts[0].model} is{" "}
                  {formatPrice(crossCityAlerts[0].crossCityDeal!.savings)} cheaper in{" "}
                  {crossCityAlerts[0].crossCityDeal!.city}
                </Text>
              </View>
            )}
            <DealerCoverage city={currentCity} />
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="car-off" size={48} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No cars found</Text>
            <Text style={[styles.emptyBody, { color: colors.mutedForeground }]}>
              Try adjusting your search or filters
            </Text>
          </View>
        }
        ListFooterComponent={
          filteredCars.length > 0 ? (
            <TouchableOpacity
              onPress={() => router.push("/dealer")}
              style={[styles.dealerBanner, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <View style={[styles.dealerBannerIcon, { backgroundColor: colors.primary + "18" }]}>
                <MaterialCommunityIcons name="store-outline" size={22} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.dealerBannerTitle, { color: colors.foreground }]}>Are you a dealership?</Text>
                <Text style={[styles.dealerBannerSub, { color: colors.mutedForeground }]}>
                  First month free · Pay-per-lead after trial
                </Text>
              </View>
              <View style={[styles.dealerBannerBadge, { backgroundColor: "#00E67618" }]}>
                <Text style={styles.dealerBannerBadgeText}>Free Trial</Text>
              </View>
              <Feather name="chevron-right" size={14} color={colors.mutedForeground} />
            </TouchableOpacity>
          ) : null
        }
      />

      <FilterSheet visible={showFilters} onClose={() => setShowFilters(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1 },
  logoRow: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
  logo: { fontSize: 20, fontFamily: "Inter_700Bold", marginLeft: 6 },
  cityPill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    gap: 4,
  },
  cityText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  cityDropdown: {
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 10,
    overflow: "hidden",
  },
  cityOption: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  cityOptionText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  categoryRow: { paddingHorizontal: 16, gap: 8 },
  categoryChip: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, borderWidth: 1 },
  categoryChipText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  searchRow: { flexDirection: "row", gap: 10, marginBottom: 10 },
  searchBar: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular" },
  filterBtn: { width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  sortRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  resultCount: { fontSize: 12, fontFamily: "Inter_400Regular" },
  sortBtn: { flexDirection: "row", alignItems: "center" },
  sortText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  alertBannerInline: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 8,
  },
  alertText: { fontSize: 12, fontFamily: "Inter_500Medium", flex: 1 },
  list: { paddingHorizontal: 16, paddingTop: 12 },
  emptyState: { alignItems: "center", paddingTop: 80, gap: 12 },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  emptyBody: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center" },
  dealerBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 4,
    marginBottom: 8,
  },
  dealerBannerIcon: { width: 42, height: 42, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  dealerBannerTitle: { fontSize: 13, fontFamily: "Inter_700Bold" },
  dealerBannerSub: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  dealerBannerBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  dealerBannerBadgeText: { fontSize: 10, fontFamily: "Inter_700Bold", color: "#00E676" },
});

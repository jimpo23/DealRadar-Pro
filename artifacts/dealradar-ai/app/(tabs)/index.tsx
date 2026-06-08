import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  FlatList,
  Platform,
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
import { Filters, formatPrice, useCars } from "@/context/CarContext";
import { useColors } from "@/hooks/useColors";

const CITIES = ["Fresno, CA", "San Diego, CA", "Los Angeles, CA", "Sacramento, CA", "Las Vegas, NV", "Nationwide"];

const SORT_LABELS: Record<Filters["sortBy"], string> = {
  price: "Cheapest First",
  dealScore: "Best Score",
  mileage: "Low Mileage",
  distance: "Nearest",
};

const BRAND_CHIPS: { label: string; value: string; color: string }[] = [
  { label: "All", value: "All", color: "#00CFFF" },
  { label: "Toyota", value: "Toyota", color: "#EB0A1E" },
  { label: "Honda", value: "Honda", color: "#CC0000" },
  { label: "Ford", value: "Ford", color: "#003099" },
  { label: "BMW", value: "BMW", color: "#0066CC" },
  { label: "Mercedes", value: "Mercedes-Benz", color: "#888888" },
  { label: "Porsche", value: "Porsche", color: "#C8A870" },
  { label: "Chevy", value: "Chevrolet", color: "#C8102E" },
  { label: "Tesla", value: "Tesla", color: "#E82127" },
  { label: "Lexus", value: "Lexus", color: "#5B4033" },
  { label: "Dodge", value: "Dodge", color: "#FF6B00" },
  { label: "Audi", value: "Audi", color: "#BB0A14" },
];

const MAKE_ALIASES: Record<string, string> = {
  toyota: "Toyota", honda: "Honda", nissan: "Nissan", ford: "Ford",
  chevy: "Chevrolet", chevrolet: "Chevrolet", bmw: "BMW",
  mercedes: "Mercedes-Benz", benz: "Mercedes-Benz", porsche: "Porsche",
  tesla: "Tesla", ferrari: "Ferrari", lamborghini: "Lamborghini",
  lambo: "Lamborghini", audi: "Audi", dodge: "Dodge", lexus: "Lexus",
  mazda: "Mazda", subaru: "Subaru", hyundai: "Hyundai",
};

function detectMakeInQuery(q: string): string | null {
  const lower = q.toLowerCase();
  for (const [alias, canon] of Object.entries(MAKE_ALIASES)) {
    if (lower.includes(alias)) return canon;
  }
  return null;
}

export default function SearchScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { allCars, filteredCars, searchQuery, setSearchQuery, currentCity, setCurrentCity, filters, setFilters } = useCars();
  const [showFilters, setShowFilters] = useState(false);
  const [showCities, setShowCities] = useState(false);
  const [activeBrand, setActiveBrand] = useState<string>("All");

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : 0;

  function handleBrandPress(brand: string) {
    setActiveBrand(brand);
    if (brand === "All") {
      setFilters({ ...filters, makeBrand: undefined, vehicleCategories: [] });
    } else {
      setFilters({ ...filters, makeBrand: brand, vehicleCategories: [] });
    }
  }

  // When a specific make is in the search query, split results into primary + similar
  const detectedMake = useMemo(
    () => (searchQuery.trim() ? detectMakeInQuery(searchQuery) : null),
    [searchQuery]
  );

  const primaryCars = useMemo(() => {
    if (!detectedMake || !searchQuery.trim()) return filteredCars;
    return filteredCars.filter((c) => c.make === detectedMake);
  }, [filteredCars, detectedMake, searchQuery]);

  const similarCars = useMemo(() => {
    if (!detectedMake || !searchQuery.trim() || primaryCars.length === 0) return [];
    const refCategory = primaryCars[0]?.vehicleCategory;
    return allCars
      .filter(
        (c) =>
          c.make !== detectedMake &&
          c.vehicleCategory === refCategory &&
          c.price >= filters.minPrice &&
          c.price <= filters.maxPrice &&
          c.mileage <= filters.maxMileage &&
          c.accidents === 0
      )
      .sort((a, b) => b.dealScore - a.dealScore)
      .slice(0, 4);
  }, [detectedMake, searchQuery, primaryCars, allCars, filters]);

  const crossCityAlerts = filteredCars.filter((c) => c.crossCityDeal);

  const displayCars = primaryCars;
  const resultLabel = activeBrand !== "All"
    ? `${filteredCars.length} ${activeBrand} vehicles`
    : detectedMake
    ? `${primaryCars.length} ${detectedMake} result${primaryCars.length !== 1 ? "s" : ""}`
    : `${filteredCars.length} cars found`;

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
        <View style={styles.searchRow}>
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

        {/* Brand chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
          style={{ marginBottom: 8, marginHorizontal: -16 }}
        >
          {BRAND_CHIPS.map((chip) => {
            const isActive = activeBrand === chip.value;
            return (
              <TouchableOpacity
                key={chip.value}
                onPress={() => handleBrandPress(chip.value)}
                style={[
                  styles.brandChip,
                  {
                    backgroundColor: isActive ? chip.color + "22" : colors.muted,
                    borderColor: isActive ? chip.color : colors.border,
                  },
                ]}
              >
                {chip.value !== "All" && (
                  <View style={[styles.brandDot, { backgroundColor: isActive ? chip.color : colors.mutedForeground + "60" }]} />
                )}
                <Text style={[styles.brandChipText, { color: isActive ? chip.color : colors.mutedForeground }]}>
                  {chip.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Sort row */}
        <View style={styles.sortRow}>
          <Text style={[styles.resultCount, { color: colors.mutedForeground }]}>
            {resultLabel}
          </Text>
          <TouchableOpacity onPress={() => setShowFilters(true)} style={styles.sortBtn}>
            <Feather name="arrow-up" size={11} color={colors.primary} />
            <Text style={[styles.sortText, { color: colors.primary }]}>
              {" "}{SORT_LABELS[filters.sortBy]}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={displayCars}
        keyExtractor={(c) => c.id}
        renderItem={({ item }) => <CarCard car={item} />}
        contentContainerStyle={[styles.list, { paddingBottom: botPad + 100 }]}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={{ gap: 0 }}>
            {crossCityAlerts.length > 0 && (
              <View style={[styles.alertBanner, { backgroundColor: colors.primary + "15", borderColor: colors.primary + "30" }]}>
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
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              {activeBrand !== "All" ? `No ${activeBrand} vehicles found` : "No cars found"}
            </Text>
            <Text style={[styles.emptyBody, { color: colors.mutedForeground }]}>
              {activeBrand !== "All"
                ? `We don't have any ${activeBrand} listings matching your filters right now`
                : "Try adjusting your search or filters"}
            </Text>
            {activeBrand !== "All" && (
              <TouchableOpacity
                onPress={() => handleBrandPress("All")}
                style={[styles.clearBrandBtn, { backgroundColor: colors.primary }]}
              >
                <Text style={[styles.clearBrandText, { color: colors.primaryForeground }]}>Show All Brands</Text>
              </TouchableOpacity>
            )}
          </View>
        }
        ListFooterComponent={
          displayCars.length > 0 ? (
            <View style={{ gap: 12 }}>
              {/* Similar Cars section */}
              {similarCars.length > 0 && (
                <View>
                  <View style={[styles.similarHeader, { borderColor: colors.border }]}>
                    <View style={[styles.similarDivider, { backgroundColor: colors.border }]} />
                    <View style={[styles.similarLabel, { backgroundColor: colors.muted, borderColor: colors.border }]}>
                      <Feather name="git-branch" size={11} color={colors.mutedForeground} />
                      <Text style={[styles.similarLabelText, { color: colors.mutedForeground }]}>
                        Similar Cars — Other Brands
                      </Text>
                    </View>
                    <View style={[styles.similarDivider, { backgroundColor: colors.border }]} />
                  </View>
                  <Text style={[styles.similarNote, { color: colors.mutedForeground }]}>
                    These are not {detectedMake} vehicles — different brands in the same class
                  </Text>
                  {similarCars.map((car) => (
                    <CarCard key={car.id} car={car} />
                  ))}
                </View>
              )}

              {/* Dealers banner */}
              <View style={[styles.dealersBannerRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={[styles.dealersBannerIcon, { backgroundColor: colors.primary + "18" }]}>
                  <MaterialCommunityIcons name="store-outline" size={22} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.dealersBannerTitle, { color: colors.foreground }]}>Browse Dealer Directory</Text>
                  <Text style={[styles.dealersBannerSub, { color: colors.mutedForeground }]}>
                    Toyota · Honda · BMW · Mercedes · Porsche + more
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => router.push("/dealers")}
                  style={[styles.dealersBannerBtn, { backgroundColor: colors.primary }]}
                >
                  <Text style={[styles.dealersBannerBtnText, { color: colors.primaryForeground }]}>View All</Text>
                </TouchableOpacity>
              </View>
            </View>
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
  cityPill: { flexDirection: "row", alignItems: "center", paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20, borderWidth: 1, gap: 4 },
  cityText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  cityDropdown: { borderRadius: 12, borderWidth: 1, marginBottom: 10, overflow: "hidden" },
  cityOption: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: 1 },
  cityOptionText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  searchRow: { flexDirection: "row", gap: 10, marginBottom: 10 },
  searchBar: { flex: 1, flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingVertical: 10, borderRadius: 12, borderWidth: 1, gap: 8 },
  searchInput: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular" },
  filterBtn: { width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  chipRow: { paddingHorizontal: 16, gap: 8 },
  brandChip: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 13, paddingVertical: 6, borderRadius: 20, borderWidth: 1 },
  brandDot: { width: 6, height: 6, borderRadius: 3 },
  brandChipText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  sortRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  resultCount: { fontSize: 12, fontFamily: "Inter_400Regular" },
  sortBtn: { flexDirection: "row", alignItems: "center" },
  sortText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  alertBanner: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, borderWidth: 1, marginBottom: 8 },
  alertText: { fontSize: 12, fontFamily: "Inter_500Medium", flex: 1 },
  list: { paddingHorizontal: 16, paddingTop: 12 },
  emptyState: { alignItems: "center", paddingTop: 80, gap: 12 },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_700Bold", textAlign: "center" },
  emptyBody: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", paddingHorizontal: 24 },
  clearBrandBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 12, marginTop: 4 },
  clearBrandText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  similarHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 8, marginBottom: 8 },
  similarDivider: { flex: 1, height: 1 },
  similarLabel: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, borderWidth: 1 },
  similarLabelText: { fontSize: 11, fontFamily: "Inter_500Medium" },
  similarNote: { fontSize: 11, fontFamily: "Inter_400Regular", marginBottom: 8, paddingHorizontal: 4 },
  dealersBannerRow: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderRadius: 16, borderWidth: 1, marginTop: 4, marginBottom: 8 },
  dealersBannerIcon: { width: 42, height: 42, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  dealersBannerTitle: { fontSize: 13, fontFamily: "Inter_700Bold" },
  dealersBannerSub: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  dealersBannerBtn: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10 },
  dealersBannerBtnText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
});

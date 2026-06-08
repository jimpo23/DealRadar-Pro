import { Feather, Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import {
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import DealScoreBadge from "@/components/DealScoreBadge";
import { formatMileage, formatPrice, getDealColor, getScoreColor, useCars } from "@/context/CarContext";
import { useColors } from "@/hooks/useColors";

function InfoRow({ label, value, accent, colors }: { label: string; value: string; accent?: boolean; colors: any }) {
  return (
    <View style={[styles.infoRow, { borderBottomColor: colors.border }]}>
      <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>{label}</Text>
      <Text style={[styles.infoValue, { color: accent ? "#00E676" : colors.foreground }]}>{value}</Text>
    </View>
  );
}

export default function CarDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getCarById, favorites, toggleFavorite, addToCompare } = useCars();

  const car = getCarById(id ?? "");
  const isFav = car ? favorites.includes(car.id) : false;

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  if (!car) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, paddingTop: topPad }]}>
        <Text style={[{ color: colors.foreground, padding: 16 }]}>Car not found</Text>
      </View>
    );
  }

  const dealColor = getDealColor(car.dealLabel);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 4, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={20} color={colors.foreground} />
        </TouchableOpacity>
        <View style={{ flex: 1 }} />
        <TouchableOpacity
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); addToCompare(car.id); }}
          style={[styles.headerAction, { backgroundColor: colors.secondary }]}
        >
          <MaterialCommunityIcons name="compare-horizontal" size={18} color={colors.primary} />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); toggleFavorite(car.id); }}
          style={[styles.headerAction, { backgroundColor: colors.secondary }]}
        >
          <Ionicons name={isFav ? "heart" : "heart-outline"} size={18} color={isFav ? "#FF3B5C" : colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: botPad + 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero image placeholder */}
        <View style={[styles.hero, { backgroundColor: colors.muted }]}>
          <MaterialCommunityIcons name="car-side" size={100} color={colors.mutedForeground + "50"} />
          <View style={[styles.dealLabelHero, { backgroundColor: dealColor + "22", borderColor: dealColor + "44" }]}>
            <Text style={[styles.dealLabelHeroText, { color: dealColor }]}>{car.dealLabel}</Text>
          </View>
        </View>

        <View style={{ padding: 16, gap: 16 }}>
          {/* Title + Score */}
          <View style={styles.titleRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.carTitle, { color: colors.foreground }]}>
                {car.year} {car.make} {car.model}
              </Text>
              <Text style={[styles.carTrim, { color: colors.mutedForeground }]}>{car.trim} · {car.color}</Text>
              <Text style={[styles.carPrice, { color: colors.foreground }]}>{formatPrice(car.price)}</Text>
              {car.marketValue !== car.price && (
                <Text style={[styles.marketComparison, { color: car.price > car.marketValue ? "#FF3B5C" : "#00E676" }]}>
                  {car.price > car.marketValue
                    ? `${formatPrice(car.price - car.marketValue)} above market`
                    : `${formatPrice(car.marketValue - car.price)} below market`}
                </Text>
              )}
            </View>
            <DealScoreBadge score={car.dealScore} size="lg" />
          </View>

          {/* Cross-city deal */}
          {car.crossCityDeal && (
            <View style={[styles.crossCityBanner, { backgroundColor: colors.primary + "14", borderColor: colors.primary + "30" }]}>
              <MaterialCommunityIcons name="radar" size={16} color={colors.primary} />
              <Text style={[styles.crossCityText, { color: colors.primary }]}>
                {" "}Same car is {formatPrice(car.crossCityDeal.savings)} cheaper in {car.crossCityDeal.city}, {car.crossCityDeal.state}
              </Text>
            </View>
          )}

          {/* Key stats */}
          <View style={[styles.statsGrid, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <StatBox icon="activity" label="Mileage" value={formatMileage(car.mileage)} colors={colors} />
            <StatBox icon="map-pin" label="Location" value={`${car.city}, ${car.state}`} colors={colors} />
            <StatBox icon="clock" label="Days Listed" value={`${car.daysListed} days`} colors={colors} />
            <StatBox icon="star" label="Dealer Rating" value={car.dealerRating > 0 ? `${car.dealerRating}/5` : "N/A"} colors={colors} />
            <StatBox icon="trending-up" label="MPG City" value={`${car.mpgCity} mpg`} colors={colors} />
            <StatBox icon="navigation" label="MPG Hwy" value={`${car.mpgHwy} mpg`} colors={colors} />
          </View>

          {/* Details */}
          <View style={[styles.detailsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>Vehicle Details</Text>
            <InfoRow label="Year" value={`${car.year}`} colors={colors} />
            <InfoRow label="Make" value={car.make} colors={colors} />
            <InfoRow label="Model" value={car.model} colors={colors} />
            <InfoRow label="Trim" value={car.trim} colors={colors} />
            <InfoRow label="Color" value={car.color} colors={colors} />
            <InfoRow label="Title Status" value={car.titleStatus} accent={car.titleStatus === "Clean"} colors={colors} />
            <InfoRow label="Accidents" value={car.accidents === 0 ? "None reported" : `${car.accidents} reported`} accent={car.accidents === 0} colors={colors} />
            <InfoRow label="Seller Type" value={car.sellerType} colors={colors} />
            <InfoRow label="Market Value" value={formatPrice(car.marketValue)} colors={colors} />
          </View>

          {/* Dealer info */}
          <View style={[styles.dealerCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>Dealer Info</Text>
            <View style={styles.dealerRow}>
              <View style={[styles.dealerIcon, { backgroundColor: colors.muted }]}>
                <MaterialCommunityIcons name="store-outline" size={20} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.dealerName, { color: colors.foreground }]}>{car.dealerName}</Text>
                <Text style={[styles.dealerCity, { color: colors.mutedForeground }]}>{car.city}, {car.state} · {car.distance === 0 ? "Nearby" : `${car.distance} mi away`}</Text>
                {car.dealerRating > 0 && (
                  <Text style={[{ color: "#F5C518", fontSize: 12, fontFamily: "Inter_500Medium" }]}>
                    {car.dealerRating.toFixed(1)} stars
                  </Text>
                )}
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Action bar */}
      <View style={[styles.actionBar, { backgroundColor: colors.card, borderTopColor: colors.border, paddingBottom: botPad + 12 }]}>
        <TouchableOpacity
          onPress={() => Linking.openURL(`tel:${car.dealerPhone}`)}
          style={[styles.callBtn, { backgroundColor: colors.secondary, borderColor: colors.border }]}
        >
          <Feather name="phone" size={18} color={colors.primary} />
          <Text style={[styles.callText, { color: colors.primary }]}>Call</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => Linking.openURL(car.listingUrl)}
          style={[styles.viewBtn, { backgroundColor: colors.primary }]}
        >
          <Feather name="external-link" size={18} color={colors.primaryForeground} />
          <Text style={[styles.viewText, { color: colors.primaryForeground }]}>View Listing</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function StatBox({ icon, label, value, colors }: { icon: string; label: string; value: string; colors: any }) {
  return (
    <View style={[styles.statBox, { borderColor: colors.border }]}>
      <Feather name={icon as never} size={14} color={colors.primary} />
      <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{label}</Text>
      <Text style={[styles.statValue, { color: colors.foreground }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    gap: 8,
  },
  backBtn: { padding: 4 },
  headerAction: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  hero: { height: 200, alignItems: "center", justifyContent: "center", position: "relative" },
  dealLabelHero: {
    position: "absolute",
    top: 16,
    left: 16,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  dealLabelHeroText: { fontSize: 13, fontFamily: "Inter_700Bold" },
  titleRow: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between" },
  carTitle: { fontSize: 22, fontFamily: "Inter_700Bold" },
  carTrim: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  carPrice: { fontSize: 28, fontFamily: "Inter_700Bold", marginTop: 8 },
  marketComparison: { fontSize: 13, fontFamily: "Inter_500Medium", marginTop: 2 },
  crossCityBanner: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  crossCityText: { fontSize: 13, fontFamily: "Inter_500Medium", flex: 1 },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
  },
  statBox: { width: "33.33%", padding: 14, alignItems: "flex-start", gap: 4, borderRightWidth: 1, borderBottomWidth: 1 },
  statLabel: { fontSize: 10, fontFamily: "Inter_400Regular" },
  statValue: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  detailsCard: { borderRadius: 14, borderWidth: 1, overflow: "hidden" },
  cardTitle: { fontSize: 15, fontFamily: "Inter_700Bold", padding: 14, paddingBottom: 10 },
  infoRow: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 14, paddingVertical: 10, borderBottomWidth: 1 },
  infoLabel: { fontSize: 13, fontFamily: "Inter_400Regular" },
  infoValue: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  dealerCard: { borderRadius: 14, borderWidth: 1, padding: 14, gap: 12 },
  dealerRow: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  dealerIcon: { width: 44, height: 44, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  dealerName: { fontSize: 14, fontFamily: "Inter_700Bold" },
  dealerCity: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  actionBar: { padding: 16, paddingTop: 12, borderTopWidth: 1, flexDirection: "row", gap: 10 },
  callBtn: { flex: 0.35, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 14, borderRadius: 14, borderWidth: 1 },
  callText: { fontSize: 15, fontFamily: "Inter_700Bold" },
  viewBtn: { flex: 0.65, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 14, borderRadius: 14 },
  viewText: { fontSize: 15, fontFamily: "Inter_700Bold" },
});

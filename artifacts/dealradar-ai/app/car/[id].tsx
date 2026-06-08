import { Feather, Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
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
import { AIPhotoCheck } from "@/components/PhotoGallery";
import PhotoGallery from "@/components/PhotoGallery";
import { formatMileage, formatPrice, getDealColor, getScoreColor, useCars } from "@/context/CarContext";
import { useColors } from "@/hooks/useColors";
import { getPhotosForCar } from "@/utils/carPhotos";
import { getSpecsForCar } from "@/utils/carSpecs";

function InfoRow({ label, value, accent, colors }: { label: string; value: string; accent?: boolean; colors: any }) {
  return (
    <View style={[styles.infoRow, { borderBottomColor: colors.border }]}>
      <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>{label}</Text>
      <Text style={[styles.infoValue, { color: accent ? "#00E676" : colors.foreground }]}>{value}</Text>
    </View>
  );
}

function StarRating({ rating, size = 12 }: { rating: number; size?: number }) {
  return (
    <View style={{ flexDirection: "row", gap: 2 }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Ionicons
          key={i}
          name={i <= Math.round(rating) ? "star" : "star-outline"}
          size={size}
          color="#F5C518"
        />
      ))}
    </View>
  );
}

export default function CarDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getCarById, favorites, toggleFavorite, addToCompare } = useCars();
  const [hoursExpanded, setHoursExpanded] = useState(false);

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
  const photos = getPhotosForCar(car.id);
  const specs = getSpecsForCar(car.id);

  function openPhone() {
    Linking.openURL(`tel:${car.dealerPhone}`);
  }

  function openWebsite() {
    if (car.dealerWebsite) Linking.openURL(car.dealerWebsite);
  }

  function openListing() {
    Linking.openURL(car.listingUrl);
  }

  function openDirections() {
    const addr = encodeURIComponent(car.dealerAddress);
    const url = Platform.OS === "ios"
      ? `maps://?q=${addr}`
      : `https://maps.google.com/?q=${addr}`;
    Linking.openURL(url);
  }

  const avgRating = car.dealerReviews.length > 0
    ? car.dealerReviews.reduce((s, r) => s + r.rating, 0) / car.dealerReviews.length
    : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* ── Floating header ── */}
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
        {/* ── Photo Gallery (replaces hero placeholder) ── */}
        <PhotoGallery
          carId={car.id}
          photos={photos}
          height={260}
          isVerified={car.verified}
          dealLabel={car.dealLabel}
          dealLabelColor={dealColor}
        />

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

          {/* Key stats grid */}
          <View style={[styles.statsGrid, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <StatBox icon="activity" label="Mileage" value={formatMileage(car.mileage)} colors={colors} />
            <StatBox icon="map-pin" label="Location" value={`${car.city}, ${car.state}`} colors={colors} />
            <StatBox icon="clock" label="Days Listed" value={`${car.daysListed} days`} colors={colors} />
            <StatBox icon="star" label="Dealer Rating" value={car.dealerRating > 0 ? `${car.dealerRating}/5` : "N/A"} colors={colors} />
            <StatBox icon="trending-up" label="MPG City" value={`${car.mpgCity} mpg`} colors={colors} />
            <StatBox icon="navigation" label="MPG Hwy" value={`${car.mpgHwy} mpg`} colors={colors} />
          </View>

          {/* ── AI Photo Check ── */}
          <AIPhotoCheck carId={car.id} photos={photos} />

          {/* ── Performance & Specs ── */}
          {specs && (
            <View style={[styles.detailsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.cardTitleRow}>
                <Feather name="zap" size={14} color={colors.primary} />
                <Text style={[styles.cardTitle, { color: colors.foreground }]}>Performance & Specs</Text>
              </View>

              {/* HP + Torque highlight */}
              <View style={[styles.perfHighlight, { backgroundColor: colors.muted, borderColor: colors.border }]}>
                <View style={styles.perfStat}>
                  <Text style={[styles.perfStatValue, { color: colors.primary }]}>{specs.horsepower}</Text>
                  <Text style={[styles.perfStatLabel, { color: colors.mutedForeground }]}>Horsepower</Text>
                </View>
                <View style={[styles.perfDivider, { backgroundColor: colors.border }]} />
                <View style={styles.perfStat}>
                  <Text style={[styles.perfStatValue, { color: colors.primary }]}>{specs.torque}</Text>
                  <Text style={[styles.perfStatLabel, { color: colors.mutedForeground }]}>lb-ft Torque</Text>
                </View>
                <View style={[styles.perfDivider, { backgroundColor: colors.border }]} />
                <View style={styles.perfStat}>
                  <Text style={[styles.perfStatValue, { color: colors.primary }]}>
                    {specs.cylinders === 0 ? "0" : specs.cylinders}
                  </Text>
                  <Text style={[styles.perfStatLabel, { color: colors.mutedForeground }]}>
                    {specs.fuelType === "Electric" ? "Motors" : "Cylinders"}
                  </Text>
                </View>
              </View>

              <InfoRow label="Engine" value={specs.engine} colors={colors} />
              <InfoRow label="Displacement" value={specs.displacement === "N/A" ? "Electric" : specs.displacement} colors={colors} />
              <InfoRow label="Transmission" value={specs.transmission} colors={colors} />
              <InfoRow label="Drivetrain" value={specs.drivetrain} colors={colors} />
              <InfoRow label="Fuel Type" value={specs.fuelType} colors={colors} />
              <InfoRow label="MPG City" value={`${car.mpgCity} mpg`} colors={colors} />
              <InfoRow label="MPG Highway" value={`${car.mpgHwy} mpg`} colors={colors} />
            </View>
          )}

          {/* Vehicle Details */}
          <View style={[styles.detailsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>Vehicle Details</Text>
            <InfoRow label="Year" value={`${car.year}`} colors={colors} />
            <InfoRow label="Make" value={car.make} colors={colors} />
            <InfoRow label="Model" value={car.model} colors={colors} />
            <InfoRow label="Trim" value={car.trim} colors={colors} />
            <InfoRow label="Exterior Color" value={car.color} colors={colors} />
            {specs && <InfoRow label="Interior Color" value={specs.interiorColor} colors={colors} />}
            <InfoRow label="Title Status" value={car.titleStatus} accent={car.titleStatus === "Clean"} colors={colors} />
            <InfoRow label="Accidents" value={car.accidents === 0 ? "None reported" : `${car.accidents} reported`} accent={car.accidents === 0} colors={colors} />
            <InfoRow label="Seller Type" value={car.sellerType} colors={colors} />
            <InfoRow label="Market Value" value={formatPrice(car.marketValue)} colors={colors} />
            {specs && <InfoRow label="Dealer Network" value={specs.dealerNetwork} colors={colors} />}
            {specs && (
              <View style={[styles.vinRow, { borderTopColor: colors.border }]}>
                <Text style={[styles.vinLabel, { color: colors.mutedForeground }]}>VIN</Text>
                <Text style={[styles.vinValue, { color: colors.foreground }]}>{specs.vin}</Text>
              </View>
            )}
          </View>

          {/* ── Features & Options ── */}
          {specs && specs.features.length > 0 && (
            <View style={[styles.detailsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.cardTitleRow}>
                <Feather name="list" size={14} color={colors.primary} />
                <Text style={[styles.cardTitle, { color: colors.foreground }]}>Features & Options</Text>
                <View style={[styles.featureCountBadge, { backgroundColor: colors.primary + "18" }]}>
                  <Text style={[styles.featureCountText, { color: colors.primary }]}>{specs.features.length}</Text>
                </View>
              </View>
              <View style={styles.featuresGrid}>
                {specs.features.map((f, i) => (
                  <View key={i} style={[styles.featureChip, { backgroundColor: colors.muted, borderColor: colors.border }]}>
                    <Feather name="check" size={10} color="#00E676" />
                    <Text style={[styles.featureChipText, { color: colors.foreground }]}>{f}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* ── Dealer Section ── */}
          <View style={[styles.dealerCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {/* Dealer header */}
            <View style={styles.dealerHeader}>
              <View style={[styles.dealerIconBox, { backgroundColor: colors.muted }]}>
                <MaterialCommunityIcons name="store-outline" size={22} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.dealerNameRow}>
                  <Text style={[styles.dealerName, { color: colors.foreground }]}>{car.dealerName}</Text>
                  {car.verified && (
                    <View style={[styles.verifiedInlineBadge, { backgroundColor: "#00CFFF18" }]}>
                      <MaterialCommunityIcons name="shield-check" size={11} color="#00CFFF" />
                      <Text style={styles.verifiedInlineText}>Verified</Text>
                    </View>
                  )}
                </View>
                <Text style={[styles.dealerAddr, { color: colors.mutedForeground }]}>{car.dealerAddress}</Text>
                {car.dealerRating > 0 && (
                  <View style={styles.ratingRow}>
                    <StarRating rating={car.dealerRating} size={11} />
                    <Text style={[styles.ratingText, { color: colors.mutedForeground }]}>
                      {car.dealerRating.toFixed(1)} · {car.dealerReviews.length} reviews
                    </Text>
                  </View>
                )}
              </View>
            </View>

            {/* Verified badges */}
            {car.verifiedBadges.length > 0 && (
              <View style={styles.badgesRow}>
                {car.verifiedBadges.map((badge) => (
                  <View key={badge} style={[styles.verifiedBadge, { backgroundColor: colors.muted, borderColor: colors.border }]}>
                    <MaterialCommunityIcons
                      name={
                        badge === "Licensed Dealer" ? "certificate-outline" :
                        badge === "Trusted Seller" ? "hand-heart-outline" :
                        "clipboard-check-outline"
                      }
                      size={12}
                      color={colors.primary}
                    />
                    <Text style={[styles.verifiedBadgeText, { color: colors.foreground }]}>{badge}</Text>
                  </View>
                ))}
              </View>
            )}

            <View style={[styles.divider, { backgroundColor: colors.border }]} />

            {/* One-click actions */}
            <View style={styles.actionGrid}>
              <ActionButton icon="phone" label="Call Dealer" onPress={openPhone} colors={colors} primary />
              {car.dealerWebsite ? (
                <ActionButton icon="globe" label="Visit Website" onPress={openWebsite} colors={colors} />
              ) : null}
              <ActionButton icon="navigation" label="Get Directions" onPress={openDirections} colors={colors} />
              <ActionButton icon="external-link" label="View Listing" onPress={openListing} colors={colors} />
            </View>

            <View style={[styles.divider, { backgroundColor: colors.border }]} />

            {/* Dealer hours */}
            {car.dealerHours.length > 0 && (
              <>
                <TouchableOpacity
                  onPress={() => setHoursExpanded((v) => !v)}
                  style={styles.hoursToggle}
                >
                  <Feather name="clock" size={14} color={colors.primary} />
                  <Text style={[styles.hoursToggleText, { color: colors.foreground }]}>Dealer Hours</Text>
                  <Feather
                    name={hoursExpanded ? "chevron-up" : "chevron-down"}
                    size={14}
                    color={colors.mutedForeground}
                    style={{ marginLeft: "auto" }}
                  />
                </TouchableOpacity>
                {hoursExpanded && (
                  <View style={styles.hoursGrid}>
                    {car.dealerHours.map((h) => (
                      <View key={h.day} style={styles.hoursRow}>
                        <Text style={[styles.hoursDay, { color: colors.mutedForeground }]}>{h.day}</Text>
                        <Text style={[styles.hoursTime, { color: h.hours === "Closed" ? "#FF3B5C" : colors.foreground }]}>{h.hours}</Text>
                      </View>
                    ))}
                  </View>
                )}
                <View style={[styles.divider, { backgroundColor: colors.border }]} />
              </>
            )}

            {/* Reviews */}
            {car.dealerReviews.length > 0 && (
              <>
                <View style={styles.reviewsHeader}>
                  <Text style={[styles.reviewsTitle, { color: colors.foreground }]}>Customer Reviews</Text>
                  {avgRating > 0 && (
                    <View style={styles.avgRatingBadge}>
                      <Text style={[styles.avgRatingText, { color: getScoreColor(avgRating * 20) }]}>
                        {avgRating.toFixed(1)}
                      </Text>
                      <Ionicons name="star" size={11} color="#F5C518" />
                    </View>
                  )}
                </View>
                {car.dealerReviews.map((review, i) => (
                  <View
                    key={i}
                    style={[
                      styles.reviewCard,
                      { backgroundColor: colors.muted, borderColor: colors.border },
                      i < car.dealerReviews.length - 1 && { marginBottom: 8 },
                    ]}
                  >
                    <View style={styles.reviewTop}>
                      <View style={[styles.reviewAvatar, { backgroundColor: colors.primary + "22" }]}>
                        <Text style={[styles.reviewAvatarText, { color: colors.primary }]}>
                          {review.author[0]}
                        </Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <View style={styles.reviewAuthorRow}>
                          <Text style={[styles.reviewAuthor, { color: colors.foreground }]}>{review.author}</Text>
                          <Text style={[styles.reviewDate, { color: colors.mutedForeground }]}>{review.date}</Text>
                        </View>
                        <StarRating rating={review.rating} size={10} />
                      </View>
                    </View>
                    <Text style={[styles.reviewText, { color: colors.mutedForeground }]}>{review.text}</Text>
                  </View>
                ))}
              </>
            )}

            {/* Private seller note */}
            {car.sellerType === "Private" && (
              <View style={[styles.privateBanner, { backgroundColor: colors.muted, borderColor: colors.border }]}>
                <Feather name="info" size={13} color={colors.mutedForeground} />
                <Text style={[styles.privateText, { color: colors.mutedForeground }]}>
                  Private seller — no dealer verification available. Always meet in a public place and get a pre-purchase inspection.
                </Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Sticky action bar */}
      <View style={[styles.actionBar, { backgroundColor: colors.card, borderTopColor: colors.border, paddingBottom: botPad + 12 }]}>
        <TouchableOpacity
          onPress={openPhone}
          style={[styles.callBtn, { backgroundColor: colors.secondary, borderColor: colors.border }]}
        >
          <Feather name="phone" size={18} color={colors.primary} />
          <Text style={[styles.callText, { color: colors.primary }]}>Call</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={openListing}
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

function ActionButton({
  icon, label, onPress, colors, primary,
}: {
  icon: string;
  label: string;
  onPress: () => void;
  colors: any;
  primary?: boolean;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.actionGridBtn,
        {
          backgroundColor: primary ? colors.primary + "18" : colors.muted,
          borderColor: primary ? colors.primary + "40" : colors.border,
        },
      ]}
    >
      <Feather name={icon as never} size={16} color={primary ? colors.primary : colors.foreground} />
      <Text style={[styles.actionGridLabel, { color: primary ? colors.primary : colors.foreground }]}>{label}</Text>
    </TouchableOpacity>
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
  cardTitleRow: { flexDirection: "row", alignItems: "center", gap: 6, padding: 14, paddingBottom: 10 },
  cardTitle: { fontSize: 15, fontFamily: "Inter_700Bold" },
  featureCountBadge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 10, marginLeft: 4 },
  featureCountText: { fontSize: 10, fontFamily: "Inter_700Bold" },
  perfHighlight: { flexDirection: "row", marginHorizontal: 14, marginBottom: 4, borderRadius: 10, borderWidth: 1, overflow: "hidden" },
  perfStat: { flex: 1, alignItems: "center", paddingVertical: 12 },
  perfStatValue: { fontSize: 22, fontFamily: "Inter_700Bold" },
  perfStatLabel: { fontSize: 9, fontFamily: "Inter_400Regular", marginTop: 2 },
  perfDivider: { width: 1 },
  vinRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", paddingHorizontal: 14, paddingVertical: 10, borderTopWidth: 1 },
  vinLabel: { fontSize: 13, fontFamily: "Inter_400Regular" },
  vinValue: { fontSize: 11, fontFamily: "Inter_600SemiBold", letterSpacing: 0.5, maxWidth: "65%", textAlign: "right" },
  featuresGrid: { flexDirection: "row", flexWrap: "wrap", gap: 6, padding: 14, paddingTop: 4 },
  featureChip: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 9, paddingVertical: 5, borderRadius: 20, borderWidth: 1 },
  featureChipText: { fontSize: 11, fontFamily: "Inter_400Regular" },
  infoRow: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 14, paddingVertical: 10, borderBottomWidth: 1 },
  infoLabel: { fontSize: 13, fontFamily: "Inter_400Regular" },
  infoValue: { fontSize: 13, fontFamily: "Inter_600SemiBold" },

  dealerCard: { borderRadius: 14, borderWidth: 1, padding: 14, gap: 12 },
  dealerHeader: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  dealerIconBox: { width: 46, height: 46, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  dealerNameRow: { flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap", marginBottom: 2 },
  dealerName: { fontSize: 15, fontFamily: "Inter_700Bold" },
  verifiedInlineBadge: { flexDirection: "row", alignItems: "center", gap: 3, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 20 },
  verifiedInlineText: { fontSize: 10, fontFamily: "Inter_700Bold", color: "#00CFFF" },
  dealerAddr: { fontSize: 12, fontFamily: "Inter_400Regular", marginBottom: 4 },
  ratingRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  ratingText: { fontSize: 11, fontFamily: "Inter_400Regular" },

  badgesRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
  },
  verifiedBadgeText: { fontSize: 11, fontFamily: "Inter_500Medium" },

  divider: { height: 1, marginHorizontal: -14 },

  actionGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  actionGridBtn: {
    flex: 1,
    minWidth: "44%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 11,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  actionGridLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold" },

  hoursToggle: { flexDirection: "row", alignItems: "center", gap: 8 },
  hoursToggleText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  hoursGrid: { gap: 6, marginTop: 4 },
  hoursRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  hoursDay: { fontSize: 12, fontFamily: "Inter_400Regular" },
  hoursTime: { fontSize: 12, fontFamily: "Inter_500Medium" },

  reviewsHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  reviewsTitle: { fontSize: 14, fontFamily: "Inter_700Bold" },
  avgRatingBadge: { flexDirection: "row", alignItems: "center", gap: 3 },
  avgRatingText: { fontSize: 14, fontFamily: "Inter_700Bold" },
  reviewCard: { borderRadius: 12, borderWidth: 1, padding: 12, gap: 8 },
  reviewTop: { flexDirection: "row", gap: 10, alignItems: "flex-start" },
  reviewAvatar: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  reviewAvatarText: { fontSize: 14, fontFamily: "Inter_700Bold" },
  reviewAuthorRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 3 },
  reviewAuthor: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  reviewDate: { fontSize: 10, fontFamily: "Inter_400Regular" },
  reviewText: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 18 },

  privateBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  privateText: { fontSize: 12, fontFamily: "Inter_400Regular", flex: 1, lineHeight: 18 },

  actionBar: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 14,
    borderTopWidth: 1,
  },
  callBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 14,
    paddingHorizontal: 22,
    borderRadius: 14,
    borderWidth: 1,
  },
  callText: { fontSize: 15, fontFamily: "Inter_700Bold" },
  viewBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 14,
    borderRadius: 14,
  },
  viewText: { fontSize: 15, fontFamily: "Inter_700Bold" },
});

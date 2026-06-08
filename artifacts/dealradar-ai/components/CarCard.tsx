import { Feather, Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import {
  Car,
  formatMileage,
  formatPrice,
  getDealColor,
  useCars,
} from "@/context/CarContext";
import { useColors } from "@/hooks/useColors";
import { getPhotosForCar, getThumbnailUrl } from "@/utils/carPhotos";
import DealScoreBadge from "./DealScoreBadge";

interface Props {
  car: Car;
  compact?: boolean;
}

export default function CarCard({ car, compact = false }: Props) {
  const colors = useColors();
  const router = useRouter();
  const { favorites, toggleFavorite, compareList, addToCompare } = useCars();
  const isFav = favorites.includes(car.id);
  const inCompare = compareList.includes(car.id);
  const dealColor = getDealColor(car.dealLabel);

  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const thumbnailUrl = getThumbnailUrl(car.id);
  const photoCount = getPhotosForCar(car.id).length;
  const [imgError, setImgError] = useState(false);

  function handlePress() {
    scale.value = withSpring(0.97, {}, () => {
      scale.value = withSpring(1);
    });
    router.push(`/car/${car.id}`);
  }

  function handleFav() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleFavorite(car.id);
  }

  function handleCompare() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    addToCompare(car.id);
  }

  const showPhoto = thumbnailUrl && !imgError;

  return (
    <Animated.View style={animStyle}>
      <Pressable
        onPress={handlePress}
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        {/* Header row */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={[styles.labelBadge, { backgroundColor: dealColor + "22" }]}>
              <Text style={[styles.labelText, { color: dealColor }]}>
                {car.dealLabel}
              </Text>
            </View>
            {car.crossCityDeal && (
              <View style={[styles.crossCityBadge, { backgroundColor: colors.primary + "22" }]}>
                <Feather name="trending-down" size={10} color={colors.primary} />
                <Text style={[styles.crossCityText, { color: colors.primary }]}>
                  {" "}Save ${car.crossCityDeal.savings.toLocaleString()} in {car.crossCityDeal.city}
                </Text>
              </View>
            )}
          </View>
          <DealScoreBadge score={car.dealScore} size="sm" />
        </View>

        {/* Car thumbnail — real photo or icon fallback */}
        <View
          style={[
            styles.imageContainer,
            {
              backgroundColor: showPhoto ? "#000" : colors.muted,
              height: compact ? 90 : 120,
            },
          ]}
        >
          {showPhoto ? (
            <>
              <Image
                source={{ uri: thumbnailUrl }}
                style={StyleSheet.absoluteFillObject}
                resizeMode="cover"
                onError={() => setImgError(true)}
              />
              {/* Dark gradient at bottom */}
              <View style={styles.imgGradient} />
              {/* Photo count badge */}
              <View style={[styles.photoCountBadge, { backgroundColor: "rgba(0,0,0,0.60)" }]}>
                <Feather name="camera" size={9} color="#fff" />
                <Text style={styles.photoCountText}> {photoCount}</Text>
              </View>
              {/* AI verified pill */}
              {car.verified && photoCount >= 8 && (
                <View style={[styles.aiVerifiedPill, { backgroundColor: "rgba(0,207,255,0.20)" }]}>
                  <MaterialCommunityIcons name="shield-check" size={9} color="#00CFFF" />
                  <Text style={styles.aiVerifiedText}> AI</Text>
                </View>
              )}
            </>
          ) : (
            <>
              <MaterialCommunityIcons
                name="camera-off"
                size={compact ? 36 : 48}
                color={colors.mutedForeground + "50"}
              />
              <Text style={[styles.noPhotoText, { color: colors.mutedForeground + "70" }]}>
                Photos Coming Soon
              </Text>
            </>
          )}

          {/* Distance pill always visible */}
          <View style={[styles.distancePill, { backgroundColor: showPhoto ? "rgba(0,0,0,0.55)" : colors.secondary }]}>
            <Text style={[styles.distanceText, { color: showPhoto ? "#fff" : colors.mutedForeground }]}>
              {car.distance === 0 ? "Nearby" : `${car.distance} mi`}
            </Text>
          </View>
        </View>

        {/* Car info */}
        <View style={styles.info}>
          <View style={styles.infoTop}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.carName, { color: colors.foreground }]} numberOfLines={1}>
                {car.year} {car.make} {car.model}
              </Text>
              <Text style={[styles.trim, { color: colors.mutedForeground }]}>
                {car.trim} · {car.color}
              </Text>
            </View>
            <Text style={[styles.price, { color: colors.foreground }]}>
              {formatPrice(car.price)}
            </Text>
          </View>

          {/* Stats row */}
          <View style={styles.statsRow}>
            <StatChip icon="activity" label={formatMileage(car.mileage)} colors={colors} />
            <StatChip icon="map-pin" label={`${car.city}, ${car.state}`} colors={colors} />
            <StatChip
              icon="shield"
              label={car.titleStatus}
              colors={colors}
              positive={car.titleStatus === "Clean"}
            />
          </View>

          {/* Demo badge */}
          <View style={[styles.demoBadge, { borderTopColor: colors.border }]}>
            <Feather name="info" size={9} color={colors.mutedForeground + "80"} />
            <Text style={[styles.demoText, { color: colors.mutedForeground + "70" }]}>Demo Listing · Sample Data</Text>
          </View>

          {/* Dealer row */}
          <View style={styles.dealerRow}>
            <View style={{ flex: 1 }}>
              <View style={styles.dealerNameRow}>
                <Text style={[styles.dealerName, { color: colors.mutedForeground }]} numberOfLines={1}>
                  {car.dealerName}
                </Text>
                {car.verified && (
                  <View style={[styles.verifiedChip, { backgroundColor: "#00CFFF18" }]}>
                    <MaterialCommunityIcons name="shield-check" size={9} color="#00CFFF" />
                    <Text style={styles.verifiedChipText}>Verified</Text>
                  </View>
                )}
              </View>
              <Text style={[styles.daysListed, { color: colors.mutedForeground }]}>
                {car.dealerRating > 0 ? `★ ${car.dealerRating.toFixed(1)} · ` : ""}Listed {car.daysListed}d ago · {car.sellerType}
              </Text>
            </View>

            <View style={styles.actions}>
              <TouchableOpacity onPress={handleCompare} style={styles.actionBtn}>
                <MaterialCommunityIcons
                  name={inCompare ? "compare" : "compare-horizontal"}
                  size={18}
                  color={inCompare ? colors.primary : colors.mutedForeground}
                />
              </TouchableOpacity>
              <TouchableOpacity onPress={handleFav} style={styles.actionBtn}>
                <Ionicons
                  name={isFav ? "heart" : "heart-outline"}
                  size={18}
                  color={isFav ? "#FF3B5C" : colors.mutedForeground}
                />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

function StatChip({ icon, label, colors, positive }: {
  icon: string;
  label: string;
  colors: ReturnType<typeof useColors>;
  positive?: boolean;
}) {
  return (
    <View style={[styles.statChip, { backgroundColor: colors.muted }]}>
      <Feather
        name={icon as never}
        size={10}
        color={positive === true ? "#00E676" : colors.mutedForeground}
      />
      <Text style={[styles.statLabel, { color: colors.mutedForeground }]} numberOfLines={1}>
        {" "}{label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 8,
  },
  headerLeft: { flex: 1, gap: 4, marginRight: 8 },
  labelBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
  },
  labelText: { fontSize: 11, fontFamily: "Inter_700Bold" },
  crossCityBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 20,
  },
  crossCityText: { fontSize: 10, fontFamily: "Inter_500Medium" },
  imageContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 14,
    borderRadius: 12,
    marginBottom: 12,
    overflow: "hidden",
    position: "relative",
  },
  imgGradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 40,
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  noPhotoText: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    marginTop: 6,
  },
  photoCountBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 10,
  },
  photoCountText: { fontSize: 10, fontFamily: "Inter_600SemiBold", color: "#fff" },
  aiVerifiedPill: {
    position: "absolute",
    top: 8,
    left: 8,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 10,
  },
  aiVerifiedText: { fontSize: 9, fontFamily: "Inter_700Bold", color: "#00CFFF" },
  distancePill: {
    position: "absolute",
    bottom: 8,
    right: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 20,
  },
  distanceText: { fontSize: 10, fontFamily: "Inter_500Medium" },
  info: { paddingHorizontal: 14, paddingBottom: 14 },
  infoTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 },
  carName: { fontSize: 16, fontFamily: "Inter_700Bold" },
  trim: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 1 },
  price: { fontSize: 20, fontFamily: "Inter_700Bold", marginLeft: 8 },
  statsRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 6 },
  demoBadge: { flexDirection: "row", alignItems: "center", gap: 4, borderTopWidth: 1, paddingTop: 6, marginBottom: 8 },
  demoText: { fontSize: 9, fontFamily: "Inter_400Regular" },
  statChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
  },
  statLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },
  dealerRow: { flexDirection: "row", alignItems: "center" },
  dealerNameRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  dealerName: { fontSize: 12, fontFamily: "Inter_500Medium" },
  verifiedChip: { flexDirection: "row", alignItems: "center", gap: 3, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 20 },
  verifiedChipText: { fontSize: 9, fontFamily: "Inter_700Bold", color: "#00CFFF" },
  daysListed: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 1 },
  actions: { flexDirection: "row", gap: 4 },
  actionBtn: { padding: 8 },
});

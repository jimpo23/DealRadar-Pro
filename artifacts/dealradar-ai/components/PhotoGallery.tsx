import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import React, { useRef, useState } from "react";
import {
  Dimensions,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { useColors } from "@/hooks/useColors";
import {
  ALL_PHOTO_TYPES,
  CarPhoto,
  PhotoType,
  getPhotoQuality,
} from "@/utils/carPhotos";

const { width: SCREEN_W } = Dimensions.get("window");

interface Props {
  carId: string;
  photos: CarPhoto[];
  height?: number;
  isVerified?: boolean;
  dealLabel?: string;
  dealLabelColor?: string;
}

export default function PhotoGallery({
  carId,
  photos,
  height = 240,
  isVerified,
  dealLabel,
  dealLabelColor,
}: Props) {
  const colors = useColors();
  const scrollRef = useRef<ScrollView>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedUrls, setFailedUrls] = useState<Set<string>>(new Set());
  const [showGrid, setShowGrid] = useState(false);

  const quality = getPhotoQuality(carId);
  const visiblePhotos = photos.filter((p) => !failedUrls.has(p.url));

  function onScroll(e: NativeSyntheticEvent<NativeScrollEvent>) {
    const x = e.nativeEvent.contentOffset.x;
    const idx = Math.round(x / SCREEN_W);
    if (idx !== activeIndex) setActiveIndex(idx);
  }

  function handleError(url: string) {
    setFailedUrls((prev) => new Set([...prev, url]));
  }

  function goTo(idx: number) {
    scrollRef.current?.scrollTo({ x: idx * SCREEN_W, animated: true });
    setActiveIndex(idx);
    setShowGrid(false);
  }

  if (photos.length === 0) {
    return (
      <NoPhotosView
        height={height}
        colors={colors}
        dealLabel={dealLabel}
        dealLabelColor={dealLabelColor}
        isVerified={isVerified}
        quality={quality}
      />
    );
  }

  const current = visiblePhotos[activeIndex] ?? visiblePhotos[0];
  const uploadedTypes = new Set(photos.map((p) => p.type));

  return (
    <View style={{ height }}>
      {/* ── Main swiping gallery ── */}
      {!showGrid && (
        <>
          <ScrollView
            ref={scrollRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={onScroll}
            scrollEventThrottle={16}
            style={{ height }}
          >
            {visiblePhotos.map((photo, idx) => (
              <View key={photo.url + idx} style={{ width: SCREEN_W, height }}>
                <Image
                  source={{ uri: photo.url }}
                  style={[StyleSheet.absoluteFillObject]}
                  resizeMode="cover"
                  onError={() => handleError(photo.url)}
                />
                {/* Gradient overlay for readability */}
                <View style={styles.gradientOverlay} />
              </View>
            ))}
          </ScrollView>

          {/* Photo type label */}
          {current && (
            <View style={[styles.typeLabel, { backgroundColor: "rgba(0,0,0,0.55)" }]}>
              <Text style={styles.typeLabelText}>{current.label}</Text>
            </View>
          )}

          {/* Counter + grid toggle */}
          <TouchableOpacity
            onPress={() => setShowGrid(true)}
            style={[styles.counter, { backgroundColor: "rgba(0,0,0,0.55)" }]}
          >
            <Feather name="grid" size={10} color="#fff" />
            <Text style={styles.counterText}>
              {" "}{activeIndex + 1} / {visiblePhotos.length}
            </Text>
          </TouchableOpacity>

          {/* Dot indicators */}
          {visiblePhotos.length > 1 && (
            <View style={styles.dots}>
              {visiblePhotos.slice(0, 10).map((_, i) => (
                <TouchableOpacity key={i} onPress={() => goTo(i)}>
                  <View
                    style={[
                      styles.dot,
                      { backgroundColor: i === activeIndex ? "#fff" : "rgba(255,255,255,0.4)" },
                      i === activeIndex && styles.dotActive,
                    ]}
                  />
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* AI badge */}
          {quality.aiVerified && (
            <View style={styles.aiVerifiedBadge}>
              <MaterialCommunityIcons name="shield-check" size={10} color="#00CFFF" />
              <Text style={styles.aiVerifiedText}>AI Verified Photos</Text>
            </View>
          )}

          {/* Deal label + verified overlay */}
          {dealLabel && (
            <View style={[styles.dealOverlay, { backgroundColor: (dealLabelColor ?? "#00E676") + "22", borderColor: (dealLabelColor ?? "#00E676") + "55" }]}>
              <Text style={[styles.dealOverlayText, { color: dealLabelColor ?? "#00E676" }]}>{dealLabel}</Text>
            </View>
          )}
          {isVerified && (
            <View style={[styles.verifiedOverlay, { backgroundColor: "#00CFFF22", borderColor: "#00CFFF55" }]}>
              <MaterialCommunityIcons name="shield-check" size={11} color="#00CFFF" />
              <Text style={styles.verifiedOverlayText}>Verified</Text>
            </View>
          )}
        </>
      )}

      {/* ── Grid view ── */}
      {showGrid && (
        <View style={[styles.gridView, { backgroundColor: colors.background }]}>
          <View style={[styles.gridHeader, { borderBottomColor: colors.border }]}>
            <TouchableOpacity onPress={() => setShowGrid(false)} style={styles.gridCloseBtn}>
              <Feather name="arrow-left" size={16} color={colors.foreground} />
            </TouchableOpacity>
            <Text style={[styles.gridTitle, { color: colors.foreground }]}>
              All Photos ({visiblePhotos.length} of {ALL_PHOTO_TYPES.length})
            </Text>
          </View>
          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Uploaded photos */}
            <View style={styles.gridContent}>
              {ALL_PHOTO_TYPES.map((slot) => {
                const photo = photos.find((p) => p.type === slot.type && !failedUrls.has(p.url));
                if (photo) {
                  return (
                    <TouchableOpacity
                      key={slot.type}
                      onPress={() => goTo(visiblePhotos.findIndex((p) => p.type === slot.type))}
                      style={styles.gridThumb}
                    >
                      <Image
                        source={{ uri: photo.url }}
                        style={styles.gridThumbImg}
                        resizeMode="cover"
                        onError={() => handleError(photo.url)}
                      />
                      <View style={[styles.gridThumbLabel, { backgroundColor: "rgba(0,0,0,0.6)" }]}>
                        <Text style={styles.gridThumbLabelText} numberOfLines={1}>{slot.label}</Text>
                      </View>
                    </TouchableOpacity>
                  );
                }
                // Missing slot
                return (
                  <View
                    key={slot.type}
                    style={[styles.gridThumb, styles.gridMissing, { backgroundColor: colors.muted, borderColor: colors.border }]}
                  >
                    <Feather name="camera" size={20} color={colors.mutedForeground + "60"} />
                    <Text style={[styles.gridMissingText, { color: colors.mutedForeground }]} numberOfLines={1}>
                      {slot.label}
                    </Text>
                    {slot.required && (
                      <Text style={styles.gridRequiredText}>Required</Text>
                    )}
                  </View>
                );
              })}
            </View>
          </ScrollView>
        </View>
      )}
    </View>
  );
}

// ─── AI Photo Check Panel (used on detail page) ──────────────────────────────

interface AIPhotoCheckProps {
  carId: string;
  photos: CarPhoto[];
}

export function AIPhotoCheck({ carId, photos }: AIPhotoCheckProps) {
  const colors = useColors();
  const quality = getPhotoQuality(carId);
  const [expanded, setExpanded] = useState(false);

  const scoreColor = quality.score >= 80 ? "#00E676" : quality.score >= 50 ? "#F5C518" : "#FF3B5C";
  const uploadedTypes = new Set(photos.map((p) => p.type));

  return (
    <View style={[aiStyles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      {/* Header */}
      <TouchableOpacity onPress={() => setExpanded((v) => !v)} style={aiStyles.header}>
        <View style={aiStyles.headerLeft}>
          <MaterialCommunityIcons name="robot-outline" size={16} color={colors.primary} />
          <Text style={[aiStyles.title, { color: colors.foreground }]}>AI Photo Check</Text>
          {quality.aiVerified && (
            <View style={[aiStyles.verifiedBadge, { backgroundColor: "#00CFFF18" }]}>
              <MaterialCommunityIcons name="shield-check" size={9} color="#00CFFF" />
              <Text style={aiStyles.verifiedText}>Verified</Text>
            </View>
          )}
        </View>
        <View style={aiStyles.headerRight}>
          <View style={[aiStyles.scorePill, { backgroundColor: scoreColor + "18" }]}>
            <Text style={[aiStyles.scoreText, { color: scoreColor }]}>
              {quality.uploaded}/{quality.required} photos
            </Text>
          </View>
          <Feather name={expanded ? "chevron-up" : "chevron-down"} size={14} color={colors.mutedForeground} />
        </View>
      </TouchableOpacity>

      {/* Progress bar */}
      <View style={[aiStyles.progressBg, { backgroundColor: colors.muted }]}>
        <View style={[aiStyles.progressFill, { width: `${quality.score}%` as any, backgroundColor: scoreColor }]} />
      </View>

      {expanded && (
        <>
          {/* Warnings */}
          {quality.warnings.length > 0 && (
            <View style={aiStyles.warningsBox}>
              {quality.warnings.map((w, i) => (
                <View key={i} style={aiStyles.warningRow}>
                  <Feather name="alert-circle" size={12} color="#FF9500" />
                  <Text style={[aiStyles.warningText, { color: colors.mutedForeground }]}>{w}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Photo type checklist */}
          <View style={aiStyles.checklist}>
            {ALL_PHOTO_TYPES.map((slot) => {
              const has = uploadedTypes.has(slot.type);
              return (
                <View key={slot.type} style={aiStyles.checkRow}>
                  <Feather
                    name={has ? "check-circle" : "circle"}
                    size={12}
                    color={has ? "#00E676" : colors.border}
                  />
                  <Text style={[aiStyles.checkLabel, { color: has ? colors.foreground : colors.mutedForeground }]}>
                    {slot.label}
                  </Text>
                  {slot.required && !has && (
                    <View style={aiStyles.requiredBadge}>
                      <Text style={aiStyles.requiredText}>Required</Text>
                    </View>
                  )}
                  {has && (
                    <View style={aiStyles.qualityBadge}>
                      <Text style={aiStyles.qualityText}>✓ Clear</Text>
                    </View>
                  )}
                </View>
              );
            })}
          </View>

          {/* Dealer notice if missing required photos */}
          {quality.missingTypes.some((t) =>
            ALL_PHOTO_TYPES.find((s) => s.type === t)?.required
          ) && (
            <View style={[aiStyles.dealerNotice, { backgroundColor: "#FF950014", borderColor: "#FF950044" }]}>
              <MaterialCommunityIcons name="store-alert-outline" size={14} color="#FF9500" />
              <Text style={[aiStyles.dealerNoticeText, { color: "#FF9500" }]}>
                Dealer has been notified to upload missing required photos. Listing visibility is reduced until complete.
              </Text>
            </View>
          )}
        </>
      )}
    </View>
  );
}

// ─── No-Photos state ──────────────────────────────────────────────────────────

function NoPhotosView({ height, colors, dealLabel, dealLabelColor, isVerified, quality }: any) {
  return (
    <View style={[styles.noPhotos, { height, backgroundColor: colors.muted }]}>
      <MaterialCommunityIcons name="camera-off" size={42} color={colors.mutedForeground + "60"} />
      <Text style={[styles.noPhotosTitle, { color: colors.mutedForeground }]}>Photos Coming Soon</Text>
      <Text style={[styles.noPhotosSub, { color: colors.mutedForeground + "80" }]}>
        Dealer has been notified to upload photos
      </Text>
      <View style={[styles.noPhotosAlert, { backgroundColor: "#FF950018", borderColor: "#FF950044" }]}>
        <Feather name="alert-triangle" size={11} color="#FF9500" />
        <Text style={[styles.noPhotosAlertText, { color: "#FF9500" }]}>
          Score reduced — listing not fully verified
        </Text>
      </View>
      {dealLabel && (
        <View style={[styles.dealOverlay, { backgroundColor: (dealLabelColor ?? "#00E676") + "22", borderColor: (dealLabelColor ?? "#00E676") + "55" }]}>
          <Text style={[styles.dealOverlayText, { color: dealLabelColor ?? "#00E676" }]}>{dealLabel}</Text>
        </View>
      )}
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  noPhotos: { alignItems: "center", justifyContent: "center", gap: 6 },
  noPhotosTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold", marginTop: 4 },
  noPhotosSub: { fontSize: 12, fontFamily: "Inter_400Regular" },
  noPhotosAlert: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20, borderWidth: 1, marginTop: 4 },
  noPhotosAlertText: { fontSize: 11, fontFamily: "Inter_500Medium" },

  gradientOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
    backgroundColor: "rgba(0,0,0,0.28)",
  },
  typeLabel: {
    position: "absolute",
    bottom: 36,
    left: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  typeLabelText: { fontSize: 10, fontFamily: "Inter_600SemiBold", color: "#fff" },
  counter: {
    position: "absolute",
    bottom: 36,
    right: 12,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  counterText: { fontSize: 10, fontFamily: "Inter_600SemiBold", color: "#fff" },
  dots: {
    position: "absolute",
    bottom: 12,
    alignSelf: "center",
    flexDirection: "row",
    gap: 4,
  },
  dot: { width: 5, height: 5, borderRadius: 3 },
  dotActive: { width: 14 },
  aiVerifiedBadge: {
    position: "absolute",
    top: 12,
    left: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(0,207,255,0.18)",
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  aiVerifiedText: { fontSize: 9, fontFamily: "Inter_700Bold", color: "#00CFFF" },
  dealOverlay: {
    position: "absolute",
    top: 12,
    left: 12,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
  },
  dealOverlayText: { fontSize: 12, fontFamily: "Inter_700Bold" },
  verifiedOverlay: {
    position: "absolute",
    top: 12,
    right: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
  },
  verifiedOverlayText: { fontSize: 10, fontFamily: "Inter_700Bold", color: "#00CFFF" },

  // Grid
  gridView: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, zIndex: 10 },
  gridHeader: { flexDirection: "row", alignItems: "center", gap: 10, padding: 12, borderBottomWidth: 1 },
  gridCloseBtn: { padding: 4 },
  gridTitle: { fontSize: 14, fontFamily: "Inter_700Bold" },
  gridContent: { flexDirection: "row", flexWrap: "wrap", padding: 8, gap: 6 },
  gridThumb: { width: "31.5%", aspectRatio: 1.2, borderRadius: 8, overflow: "hidden", position: "relative" },
  gridThumbImg: { width: "100%", height: "100%" },
  gridThumbLabel: { position: "absolute", bottom: 0, left: 0, right: 0, paddingHorizontal: 4, paddingVertical: 3 },
  gridThumbLabelText: { fontSize: 8, fontFamily: "Inter_500Medium", color: "#fff" },
  gridMissing: { alignItems: "center", justifyContent: "center", gap: 4, borderWidth: 1, borderStyle: "dashed" as any },
  gridMissingText: { fontSize: 8, fontFamily: "Inter_400Regular", textAlign: "center" },
  gridRequiredText: { fontSize: 7, fontFamily: "Inter_700Bold", color: "#FF9500" },
});

const aiStyles = StyleSheet.create({
  card: { borderRadius: 14, borderWidth: 1, overflow: "hidden" },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 14, paddingBottom: 10 },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 6 },
  headerRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  title: { fontSize: 14, fontFamily: "Inter_700Bold" },
  verifiedBadge: { flexDirection: "row", alignItems: "center", gap: 3, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 10 },
  verifiedText: { fontSize: 9, fontFamily: "Inter_700Bold", color: "#00CFFF" },
  scorePill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  scoreText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  progressBg: { height: 3, marginHorizontal: 14, marginBottom: 12, borderRadius: 2 },
  progressFill: { height: 3, borderRadius: 2 },
  warningsBox: { marginHorizontal: 14, marginBottom: 10, gap: 6 },
  warningRow: { flexDirection: "row", alignItems: "flex-start", gap: 6 },
  warningText: { fontSize: 11, fontFamily: "Inter_400Regular", flex: 1, lineHeight: 16 },
  checklist: { marginHorizontal: 14, marginBottom: 12, gap: 8 },
  checkRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  checkLabel: { fontSize: 12, fontFamily: "Inter_400Regular", flex: 1 },
  requiredBadge: { backgroundColor: "#FF950018", paddingHorizontal: 6, paddingVertical: 1, borderRadius: 10 },
  requiredText: { fontSize: 9, fontFamily: "Inter_700Bold", color: "#FF9500" },
  qualityBadge: { backgroundColor: "#00E67618", paddingHorizontal: 6, paddingVertical: 1, borderRadius: 10 },
  qualityText: { fontSize: 9, fontFamily: "Inter_600SemiBold", color: "#00E676" },
  dealerNotice: { flexDirection: "row", alignItems: "flex-start", gap: 8, margin: 14, marginTop: 0, padding: 10, borderRadius: 10, borderWidth: 1 },
  dealerNoticeText: { fontSize: 11, fontFamily: "Inter_400Regular", flex: 1, lineHeight: 17 },
});

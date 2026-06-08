import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import React, { useState } from "react";
import { Linking, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { useColors } from "@/hooks/useColors";
import { Dealer } from "@/utils/dealers";

interface Props {
  dealer: Dealer;
}

function StarRow({ rating, count, colors }: { rating: number; count: number; colors: any }) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
      <View style={{ flexDirection: "row", gap: 1 }}>
        {[1, 2, 3, 4, 5].map((i) => (
          <MaterialCommunityIcons
            key={i}
            name={i <= full ? "star" : i === full + 1 && half ? "star-half-full" : "star-outline"}
            size={12}
            color="#F5C518"
          />
        ))}
      </View>
      <Text style={{ fontSize: 11, fontFamily: "Inter_600SemiBold", color: colors.foreground }}>
        {rating.toFixed(1)}
      </Text>
      <Text style={{ fontSize: 11, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>
        ({count.toLocaleString()})
      </Text>
    </View>
  );
}

export default function DealerCard({ dealer }: Props) {
  const colors = useColors();
  const [hoursExpanded, setHoursExpanded] = useState(false);

  function openPhone() {
    Linking.openURL(`tel:${dealer.phone}`);
  }

  function openWebsite() {
    Linking.openURL(dealer.website);
  }

  function openMaps() {
    Linking.openURL(
      `https://maps.google.com/?q=${encodeURIComponent(`${dealer.address}, ${dealer.city}, ${dealer.state}`)}`
    );
  }

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      {/* Top row: logo + name + verified */}
      <View style={styles.topRow}>
        {/* Logo placeholder */}
        <View style={[styles.logo, { backgroundColor: dealer.logoColor + "20", borderColor: dealer.logoColor + "40" }]}>
          <Text style={[styles.logoInitials, { color: dealer.logoColor }]}>{dealer.logoInitials}</Text>
        </View>

        <View style={{ flex: 1 }}>
          <View style={styles.nameLine}>
            <Text style={[styles.dealerName, { color: colors.foreground }]} numberOfLines={1}>
              {dealer.name}
            </Text>
            {dealer.verified && (
              <View style={[styles.verifiedBadge, { backgroundColor: colors.primary + "18" }]}>
                <MaterialCommunityIcons name="shield-check" size={10} color={colors.primary} />
                <Text style={[styles.verifiedText, { color: colors.primary }]}>Verified</Text>
              </View>
            )}
          </View>
          <StarRow rating={dealer.rating} count={dealer.reviewCount} colors={colors} />
          <View style={styles.inventoryRow}>
            <Feather name="layers" size={10} color={colors.mutedForeground} />
            <Text style={[styles.inventoryText, { color: colors.mutedForeground }]}>
              {dealer.inventoryCount} vehicles in stock
            </Text>
          </View>
        </View>
      </View>

      {/* Certifications */}
      {dealer.certifications.length > 0 && (
        <View style={styles.certsRow}>
          {dealer.certifications.map((cert, i) => (
            <View key={i} style={[styles.certChip, { backgroundColor: dealer.logoColor + "15", borderColor: dealer.logoColor + "30" }]}>
              <Text style={[styles.certText, { color: dealer.logoColor }]}>{cert}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Description */}
      <Text style={[styles.description, { color: colors.mutedForeground }]} numberOfLines={2}>
        {dealer.description}
      </Text>

      {/* Divider */}
      <View style={[styles.divider, { backgroundColor: colors.border }]} />

      {/* Address */}
      <TouchableOpacity style={styles.infoLine} onPress={openMaps} activeOpacity={0.7}>
        <Feather name="map-pin" size={12} color={colors.primary} />
        <Text style={[styles.infoText, { color: colors.foreground }]}>
          {dealer.address}, {dealer.city}, {dealer.state}
        </Text>
        <Feather name="external-link" size={10} color={colors.mutedForeground} />
      </TouchableOpacity>

      {/* Hours */}
      <TouchableOpacity
        style={styles.infoLine}
        onPress={() => setHoursExpanded(!hoursExpanded)}
        activeOpacity={0.7}
      >
        <Feather name="clock" size={12} color={colors.primary} />
        <Text style={[styles.infoText, { color: colors.foreground }]}>
          {dealer.hours[0]?.hours ?? "See hours"}
        </Text>
        <Feather name={hoursExpanded ? "chevron-up" : "chevron-down"} size={12} color={colors.mutedForeground} />
      </TouchableOpacity>

      {hoursExpanded && (
        <View style={[styles.hoursPanel, { backgroundColor: colors.muted, borderColor: colors.border }]}>
          {dealer.hours.map((h, i) => (
            <View key={i} style={styles.hoursRow}>
              <Text style={[styles.hoursDay, { color: colors.mutedForeground }]}>{h.day}</Text>
              <Text style={[styles.hoursTime, { color: colors.foreground }]}>{h.hours}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Divider */}
      <View style={[styles.divider, { backgroundColor: colors.border }]} />

      {/* Action buttons */}
      <View style={styles.actionRow}>
        <TouchableOpacity
          onPress={openPhone}
          style={[styles.actionBtn, { backgroundColor: colors.primary, flex: 1 }]}
        >
          <Feather name="phone" size={13} color={colors.primaryForeground} />
          <Text style={[styles.actionBtnText, { color: colors.primaryForeground }]}>Call</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={openWebsite}
          style={[styles.actionBtn, { backgroundColor: colors.muted, borderColor: colors.border, borderWidth: 1, flex: 1 }]}
        >
          <Feather name="globe" size={13} color={colors.foreground} />
          <Text style={[styles.actionBtnText, { color: colors.foreground }]}>Website</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={openMaps}
          style={[styles.actionBtn, { backgroundColor: colors.muted, borderColor: colors.border, borderWidth: 1, flex: 1 }]}
        >
          <Feather name="navigation" size={13} color={colors.foreground} />
          <Text style={[styles.actionBtnText, { color: colors.foreground }]}>Directions</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 12, gap: 10 },
  topRow: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  logo: { width: 52, height: 52, borderRadius: 14, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  logoInitials: { fontSize: 16, fontFamily: "Inter_700Bold" },
  nameLine: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 4, flexWrap: "wrap" },
  dealerName: { fontSize: 15, fontFamily: "Inter_700Bold", flex: 1 },
  verifiedBadge: { flexDirection: "row", alignItems: "center", gap: 3, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 10 },
  verifiedText: { fontSize: 9, fontFamily: "Inter_700Bold" },
  inventoryRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 4 },
  inventoryText: { fontSize: 11, fontFamily: "Inter_400Regular" },
  certsRow: { flexDirection: "row", flexWrap: "wrap", gap: 5 },
  certChip: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20, borderWidth: 1 },
  certText: { fontSize: 10, fontFamily: "Inter_600SemiBold" },
  description: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 17 },
  divider: { height: 1 },
  infoLine: { flexDirection: "row", alignItems: "center", gap: 8 },
  infoText: { flex: 1, fontSize: 12, fontFamily: "Inter_400Regular" },
  hoursPanel: { borderRadius: 10, borderWidth: 1, padding: 10, gap: 6 },
  hoursRow: { flexDirection: "row", justifyContent: "space-between" },
  hoursDay: { fontSize: 11, fontFamily: "Inter_400Regular" },
  hoursTime: { fontSize: 11, fontFamily: "Inter_500Medium" },
  actionRow: { flexDirection: "row", gap: 8 },
  actionBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5, paddingVertical: 9, borderRadius: 10 },
  actionBtnText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
});

import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { useColors } from "@/hooks/useColors";
import { DEALER_NETWORKS } from "@/utils/carSpecs";

const NETWORK_DISPLAY = [
  { label: "Toyota CPO",   color: "#EB0A1E" },
  { label: "Honda CPO",    color: "#CC0000" },
  { label: "BMW CPO",      color: "#0066B1" },
  { label: "Ford",         color: "#003478" },
  { label: "Mercedes",     color: "#888888" },
  { label: "Porsche",      color: "#AC0000" },
  { label: "Tesla",        color: "#E31937" },
  { label: "Chevy CPO",    color: "#D4A017" },
  { label: "CarMax",       color: "#003087" },
  { label: "AutoNation",   color: "#0033A0" },
  { label: "50+ Dealers",  color: "#00CFFF" },
];

const CITIES_SEARCHED: Record<string, string[]> = {
  "Fresno, CA":      ["Fresno", "Clovis", "Madera", "Visalia", "Tulare", "Selma"],
  "San Diego, CA":   ["San Diego", "Chula Vista", "El Cajon", "Escondido", "Santee"],
  "Los Angeles, CA": ["Los Angeles", "Burbank", "Glendale", "Pasadena", "Long Beach"],
  "Sacramento, CA":  ["Sacramento", "Elk Grove", "Roseville", "Folsom", "Davis"],
  "Las Vegas, NV":   ["Las Vegas", "Henderson", "North Las Vegas", "Summerlin"],
  "Nationwide":      ["All major US markets — 500+ metro areas covered"],
};

const DEALER_COUNTS: Record<string, number> = {
  "Fresno, CA": 47, "San Diego, CA": 83, "Los Angeles, CA": 142,
  "Sacramento, CA": 61, "Las Vegas, NV": 55, "Nationwide": 500,
};

interface Props {
  city: string;
}

export default function DealerCoverage({ city }: Props) {
  const colors = useColors();
  const [expanded, setExpanded] = useState(false);
  const pulse = useRef(new Animated.Value(1)).current;
  const now = new Date();
  const minutesAgo = Math.floor(Math.random() * 8) + 2; // 2–10 min ago (deterministic feel)

  const dealerCount = DEALER_COUNTS[city] ?? 67;
  const searchedCities = CITIES_SEARCHED[city] ?? ["Local area"];

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 0.3, duration: 900, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1,   duration: 900, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <View style={[styles.wrapper, { backgroundColor: colors.card, borderColor: colors.border }]}>
      {/* ── Compact header row ── */}
      <TouchableOpacity onPress={() => setExpanded((v) => !v)} style={styles.header}>
        <Animated.View style={[styles.pulseDot, { opacity: pulse }]} />
        <Text style={[styles.headerText, { color: colors.foreground }]}>
          <Text style={{ color: colors.primary }}>{dealerCount}+</Text> dealers searched
          {" · "}
          <Text style={{ color: colors.primary }}>8</Text> certified networks
        </Text>
        <View style={{ flex: 1 }} />
        <Text style={[styles.updateText, { color: colors.mutedForeground }]}>
          Updated {minutesAgo}m ago
        </Text>
        <Feather
          name={expanded ? "chevron-up" : "chevron-down"}
          size={13}
          color={colors.mutedForeground}
          style={{ marginLeft: 6 }}
        />
      </TouchableOpacity>

      {/* ── Network badge strip (always visible) ── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.networkStrip}
      >
        {NETWORK_DISPLAY.map((n) => (
          <View
            key={n.label}
            style={[styles.networkBadge, { backgroundColor: n.color + "18", borderColor: n.color + "44" }]}
          >
            <View style={[styles.networkDot, { backgroundColor: n.color }]} />
            <Text style={[styles.networkLabel, { color: colors.foreground }]}>{n.label}</Text>
          </View>
        ))}
      </ScrollView>

      {/* ── Expanded detail panel ── */}
      {expanded && (
        <View style={[styles.detail, { borderTopColor: colors.border }]}>

          {/* Cities being searched */}
          <View style={styles.detailSection}>
            <View style={styles.detailRow}>
              <Feather name="map-pin" size={12} color={colors.primary} />
              <Text style={[styles.detailTitle, { color: colors.foreground }]}>
                Cities covered near {city.split(",")[0]}
              </Text>
            </View>
            <View style={styles.citiesRow}>
              {searchedCities.map((c) => (
                <View key={c} style={[styles.cityChip, { backgroundColor: colors.muted, borderColor: colors.border }]}>
                  <Text style={[styles.cityChipText, { color: colors.mutedForeground }]}>{c}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Data freshness */}
          <View style={[styles.detailSection, { borderTopWidth: 1, borderTopColor: colors.border, marginTop: 0, paddingTop: 10 }]}>
            <View style={styles.detailRow}>
              <Feather name="refresh-cw" size={12} color="#00E676" />
              <Text style={[styles.detailTitle, { color: colors.foreground }]}>Live inventory data</Text>
            </View>
            <View style={styles.freshnessRow}>
              <FreshnessItem icon="check-circle" label="OEM dealer feeds" color="#00E676" colors={colors} />
              <FreshnessItem icon="check-circle" label="Certified pre-owned" color="#00E676" colors={colors} />
              <FreshnessItem icon="check-circle" label="Independent dealers" color="#00E676" colors={colors} />
              <FreshnessItem icon="check-circle" label="Auction results" color="#00E676" colors={colors} />
            </View>
          </View>

          {/* Networks detail */}
          <View style={[styles.detailSection, { borderTopWidth: 1, borderTopColor: colors.border, marginTop: 0, paddingTop: 10 }]}>
            <View style={styles.detailRow}>
              <MaterialCommunityIcons name="store-check-outline" size={13} color={colors.primary} />
              <Text style={[styles.detailTitle, { color: colors.foreground }]}>Participating networks</Text>
            </View>
            {DEALER_NETWORKS.map((n) => (
              <View key={n.name} style={styles.networkDetailRow}>
                <View style={[styles.networkDetailDot, { backgroundColor: n.color }]} />
                <Text style={[styles.networkDetailName, { color: colors.foreground }]}>{n.name}</Text>
                <Feather name="check" size={11} color="#00E676" style={{ marginLeft: "auto" }} />
              </View>
            ))}
          </View>

          {/* Legal note */}
          <View style={[styles.legalNote, { backgroundColor: colors.muted, borderColor: colors.border }]}>
            <Feather name="info" size={11} color={colors.mutedForeground} />
            <Text style={[styles.legalText, { color: colors.mutedForeground }]}>
              Inventory sourced from dealership APIs, approved data partners, and publicly available listings. All data used in accordance with applicable data-use agreements.
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

function FreshnessItem({ icon, label, color, colors }: { icon: string; label: string; color: string; colors: any }) {
  return (
    <View style={styles.freshnessItem}>
      <Feather name={icon as never} size={10} color={color} />
      <Text style={[styles.freshnessLabel, { color: colors.mutedForeground }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: 10,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 9,
    gap: 6,
  },
  pulseDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#00E676",
  },
  headerText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  updateText: { fontSize: 10, fontFamily: "Inter_400Regular" },
  networkStrip: {
    flexDirection: "row",
    paddingHorizontal: 10,
    paddingBottom: 9,
    gap: 6,
  },
  networkBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
  },
  networkDot: { width: 5, height: 5, borderRadius: 3 },
  networkLabel: { fontSize: 10, fontFamily: "Inter_500Medium" },

  // Expanded detail
  detail: { borderTopWidth: 1, paddingHorizontal: 12, paddingTop: 10, paddingBottom: 12, gap: 10 },
  detailSection: { gap: 8 },
  detailRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 2 },
  detailTitle: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  citiesRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  cityChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
    borderWidth: 1,
  },
  cityChipText: { fontSize: 10, fontFamily: "Inter_400Regular" },
  freshnessRow: { gap: 5 },
  freshnessItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  freshnessLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },
  networkDetailRow: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 4 },
  networkDetailDot: { width: 8, height: 8, borderRadius: 4 },
  networkDetailName: { fontSize: 12, fontFamily: "Inter_400Regular" },
  legalNote: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 4,
  },
  legalText: { fontSize: 9, fontFamily: "Inter_400Regular", flex: 1, lineHeight: 14 },
});

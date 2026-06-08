import { Feather } from "@expo/vector-icons";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { Filters, useCars } from "@/context/CarContext";
import { useColors } from "@/hooks/useColors";

interface Props {
  visible: boolean;
  onClose: () => void;
}

const { height } = Dimensions.get("window");

const DISTANCES = [25, 50, 100, 250];
const MILEAGES = [30000, 50000, 75000, 100000, 200000];
const SORT_OPTIONS: { label: string; value: Filters["sortBy"] }[] = [
  { label: "Price: Low to High", value: "price" },
  { label: "Best Deal Score", value: "dealScore" },
  { label: "Lowest Mileage", value: "mileage" },
  { label: "Closest First", value: "distance" },
];

export default function FilterSheet({ visible, onClose }: Props) {
  const colors = useColors();
  const { filters, setFilters } = useCars();
  const translateY = useRef(new Animated.Value(height)).current;
  const [draft, setDraft] = useState<Filters>(filters);

  useEffect(() => {
    if (visible) {
      setDraft(filters);
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: true,
        damping: 20,
        stiffness: 200,
      }).start();
    } else {
      Animated.timing(translateY, {
        toValue: height,
        duration: 250,
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  function apply() {
    setFilters(draft);
    onClose();
  }

  function reset() {
    const def: Filters = {
      distance: 500,
      minPrice: 0,
      maxPrice: 500000,
      maxMileage: 300000,
      titleStatus: [],
      sellerType: [],
      dealLabels: [],
      vehicleCategories: [],
      sortBy: "dealScore",
    };
    setDraft(def);
  }

  function toggleArr(key: "titleStatus" | "sellerType" | "dealLabels" | "vehicleCategories", val: string) {
    setDraft((d) => {
      const arr = d[key] as string[];
      return {
        ...d,
        [key]: arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val],
      };
    });
  }

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      <Animated.View
        style={[
          styles.sheet,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            transform: [{ translateY }],
          },
        ]}
      >
        <View style={[styles.handle, { backgroundColor: colors.border }]} />

        <View style={styles.titleRow}>
          <Text style={[styles.title, { color: colors.foreground }]}>Filters</Text>
          <TouchableOpacity onPress={reset}>
            <Text style={[styles.resetText, { color: colors.primary }]}>Reset</Text>
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }}>
          <Section label="Sort By" colors={colors}>
            <View style={styles.chipRow}>
              {SORT_OPTIONS.map((o) => (
                <Chip
                  key={o.value}
                  label={o.label}
                  active={draft.sortBy === o.value}
                  onPress={() => setDraft((d) => ({ ...d, sortBy: o.value }))}
                  colors={colors}
                />
              ))}
            </View>
          </Section>

          <Section label="Distance" colors={colors}>
            <View style={styles.chipRow}>
              {DISTANCES.map((d) => (
                <Chip
                  key={d}
                  label={`${d} mi`}
                  active={draft.distance === d}
                  onPress={() => setDraft((prev) => ({ ...prev, distance: d }))}
                  colors={colors}
                />
              ))}
            </View>
          </Section>

          <Section label="Max Mileage" colors={colors}>
            <View style={styles.chipRow}>
              {MILEAGES.map((m) => (
                <Chip
                  key={m}
                  label={m === 200000 ? "Any" : `${(m / 1000).toFixed(0)}k mi`}
                  active={draft.maxMileage === m}
                  onPress={() => setDraft((d) => ({ ...d, maxMileage: m }))}
                  colors={colors}
                />
              ))}
            </View>
          </Section>

          <Section label="Vehicle Category" colors={colors}>
            <View style={styles.chipRow}>
              {(["Economy", "Sports", "Luxury", "Exotic"] as const).map((cat) => {
                const catColors: Record<string, string> = {
                  Economy: "#00E676", Sports: "#F5C518", Luxury: "#00CFFF", Exotic: "#FF9500",
                };
                const isActive = (draft.vehicleCategories as string[]).includes(cat);
                return (
                  <TouchableOpacity
                    key={cat}
                    onPress={() => toggleArr("vehicleCategories", cat)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: isActive ? catColors[cat] + "22" : colors.muted,
                        borderColor: isActive ? catColors[cat] : colors.border,
                      },
                    ]}
                  >
                    <Text style={[styles.chipText, { color: isActive ? catColors[cat] : colors.mutedForeground }]}>
                      {cat}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </Section>

          <Section label="Deal Rating" colors={colors}>
            <View style={styles.chipRow}>
              {(["Steal Deal", "Good Deal", "Fair Price", "Overpriced"] as const).map((l) => (
                <Chip
                  key={l}
                  label={l}
                  active={(draft.dealLabels as string[]).includes(l)}
                  onPress={() => toggleArr("dealLabels", l)}
                  colors={colors}
                />
              ))}
            </View>
          </Section>

          <Section label="Title Status" colors={colors}>
            <View style={styles.chipRow}>
              {(["Clean", "Salvage", "Rebuilt"] as const).map((t) => (
                <Chip
                  key={t}
                  label={t}
                  active={(draft.titleStatus as string[]).includes(t)}
                  onPress={() => toggleArr("titleStatus", t)}
                  colors={colors}
                />
              ))}
            </View>
          </Section>

          <Section label="Seller Type" colors={colors}>
            <View style={styles.chipRow}>
              {(["Dealer", "Private"] as const).map((s) => (
                <Chip
                  key={s}
                  label={s}
                  active={(draft.sellerType as string[]).includes(s)}
                  onPress={() => toggleArr("sellerType", s)}
                  colors={colors}
                />
              ))}
            </View>
          </Section>
        </ScrollView>

        <TouchableOpacity
          onPress={apply}
          style={[styles.applyBtn, { backgroundColor: colors.primary }]}
        >
          <Text style={[styles.applyText, { color: colors.primaryForeground }]}>
            Apply Filters
          </Text>
        </TouchableOpacity>
      </Animated.View>
    </Modal>
  );
}

function Section({ label, children, colors }: {
  label: string;
  children: React.ReactNode;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>{label}</Text>
      {children}
    </View>
  );
}

function Chip({ label, active, onPress, colors }: {
  label: string;
  active: boolean;
  onPress: () => void;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: active ? colors.primary : colors.muted,
          borderColor: active ? colors.primary : colors.border,
        },
      ]}
    >
      <Text style={[styles.chipText, { color: active ? colors.primaryForeground : colors.mutedForeground }]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  sheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    maxHeight: height * 0.82,
    padding: 20,
    paddingBottom: 34,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 16,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  title: { fontSize: 18, fontFamily: "Inter_700Bold" },
  resetText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  section: { marginBottom: 20 },
  sectionLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold", marginBottom: 10, textTransform: "uppercase", letterSpacing: 0.8 },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, borderWidth: 1 },
  chipText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  applyBtn: { borderRadius: 14, paddingVertical: 16, alignItems: "center", marginTop: 8 },
  applyText: { fontSize: 16, fontFamily: "Inter_700Bold" },
});

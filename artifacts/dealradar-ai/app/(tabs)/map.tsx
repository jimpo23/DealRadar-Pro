import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import DealScoreBadge from "@/components/DealScoreBadge";
import MapContainer from "@/components/MapContainer";
import { Car, formatMileage, formatPrice, getDealColor, useCars } from "@/context/CarContext";
import { useColors } from "@/hooks/useColors";

export default function MapScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { filteredCars } = useCars();
  const [selectedCarId, setSelectedCarId] = useState<string | undefined>();

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  const selectedCar = selectedCarId
    ? filteredCars.find((c) => c.id === selectedCarId)
    : null;

  const mapCars = filteredCars.map((c) => ({
    id: c.id,
    lat: c.lat,
    lng: c.lng,
    price: c.price,
    dealLabel: c.dealLabel,
  }));

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {Platform.OS !== "web" ? (
        <>
          <MapContainer
            cars={mapCars}
            onSelectCar={setSelectedCarId}
            selectedCarId={selectedCarId}
          />

          {/* Overlay header */}
          <View style={[styles.overlayHeader, { paddingTop: topPad + 8, backgroundColor: colors.card + "EE" }]}>
            <Text style={[styles.overlayTitle, { color: colors.foreground }]}>Deal Map</Text>
            <View style={styles.legendRow}>
              {(["Steal Deal", "Good Deal", "Fair Price", "Overpriced"] as const).map((l) => (
                <View key={l} style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: getDealColor(l) }]} />
                  <Text style={[styles.legendLabel, { color: colors.mutedForeground }]}>{l}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Selected car card */}
          {selectedCar && (
            <TouchableOpacity
              onPress={() => router.push(`/car/${selectedCar.id}`)}
              style={[
                styles.selectedCard,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  bottom: botPad + 96,
                },
              ]}
            >
              <View style={{ flex: 1 }}>
                <View style={[styles.selectedLabelBadge, { backgroundColor: getDealColor(selectedCar.dealLabel) + "22" }]}>
                  <Text style={[styles.selectedLabelText, { color: getDealColor(selectedCar.dealLabel) }]}>
                    {selectedCar.dealLabel}
                  </Text>
                </View>
                <Text style={[styles.selectedName, { color: colors.foreground }]}>
                  {selectedCar.year} {selectedCar.make} {selectedCar.model} {selectedCar.trim}
                </Text>
                <Text style={[styles.selectedSub, { color: colors.mutedForeground }]}>
                  {formatPrice(selectedCar.price)} · {formatMileage(selectedCar.mileage)} · {selectedCar.city}
                </Text>
              </View>
              <DealScoreBadge score={selectedCar.dealScore} size="md" />
              <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
            </TouchableOpacity>
          )}
        </>
      ) : (
        /* Web fallback — scrollable list */
        <View style={{ flex: 1 }}>
          <View style={[styles.header, { paddingTop: topPad + 12, borderBottomColor: colors.border }]}>
            <Text style={[styles.title, { color: colors.foreground }]}>Deal Map</Text>
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
              Interactive map available in Expo Go
            </Text>
            <View style={styles.legendRow}>
              {(["Steal Deal", "Good Deal", "Fair Price", "Overpriced"] as const).map((l) => (
                <View key={l} style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: getDealColor(l) }]} />
                  <Text style={[styles.legendLabel, { color: colors.mutedForeground }]}>{l}</Text>
                </View>
              ))}
            </View>
          </View>
          <ScrollView contentContainerStyle={[styles.listContainer, { paddingBottom: botPad + 80 }]}>
            {filteredCars.map((car) => (
              <TouchableOpacity
                key={car.id}
                onPress={() => router.push(`/car/${car.id}`)}
                style={[styles.listCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <View style={[styles.listDot, { backgroundColor: getDealColor(car.dealLabel) }]} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.listCarName, { color: colors.foreground }]}>
                    {car.year} {car.make} {car.model} {car.trim}
                  </Text>
                  <Text style={[styles.listCarSub, { color: colors.mutedForeground }]}>
                    {car.city}, {car.state} · {formatPrice(car.price)} · {formatMileage(car.mileage)}
                  </Text>
                </View>
                <DealScoreBadge score={car.dealScore} size="sm" />
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingBottom: 14, borderBottomWidth: 1 },
  title: { fontSize: 24, fontFamily: "Inter_700Bold" },
  subtitle: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2, marginBottom: 10 },
  overlayHeader: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  overlayTitle: { fontSize: 20, fontFamily: "Inter_700Bold", marginBottom: 8 },
  legendRow: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 6 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },
  selectedCard: {
    position: "absolute",
    left: 16,
    right: 16,
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  selectedLabelBadge: { alignSelf: "flex-start", paddingHorizontal: 8, paddingVertical: 2, borderRadius: 20, marginBottom: 4 },
  selectedLabelText: { fontSize: 10, fontFamily: "Inter_700Bold" },
  selectedName: { fontSize: 14, fontFamily: "Inter_700Bold" },
  selectedSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  listContainer: { padding: 16, gap: 8 },
  listCard: { flexDirection: "row", alignItems: "center", padding: 12, borderRadius: 12, borderWidth: 1, gap: 10 },
  listDot: { width: 10, height: 10, borderRadius: 5 },
  listCarName: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  listCarSub: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
});

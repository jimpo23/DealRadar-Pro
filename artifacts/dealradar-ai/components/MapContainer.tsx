import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";

export interface MapContainerProps {
  cars: Array<{ id: string; lat: number; lng: number; price: number; dealLabel: string }>;
  onSelectCar: (id: string) => void;
  selectedCarId?: string;
}

export default function MapContainer({ cars }: MapContainerProps) {
  const colors = useColors();
  return (
    <View style={[styles.container, { backgroundColor: colors.muted }]}>
      <MaterialCommunityIcons name="map-search-outline" size={48} color={colors.mutedForeground} />
      <Text style={[styles.text, { color: colors.mutedForeground }]}>
        Map available in Expo Go on mobile
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  text: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", paddingHorizontal: 32 },
});

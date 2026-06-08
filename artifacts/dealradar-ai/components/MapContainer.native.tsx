import React, { useState } from "react";
import { StyleSheet, View } from "react-native";
import MapView, { Marker } from "react-native-maps";

import { getDealColor } from "@/context/CarContext";

export interface MapContainerProps {
  cars: Array<{ id: string; lat: number; lng: number; price: number; dealLabel: string }>;
  onSelectCar: (id: string) => void;
  selectedCarId?: string;
}

const FRESNO = { latitude: 36.7378, longitude: -119.7871 };

export default function MapContainer({ cars, onSelectCar, selectedCarId }: MapContainerProps) {
  return (
    <MapView
      style={StyleSheet.absoluteFill}
      initialRegion={{
        ...FRESNO,
        latitudeDelta: 3.5,
        longitudeDelta: 3.5,
      }}
      userInterfaceStyle="dark"
    >
      {cars.map((car) => (
        <Marker
          key={car.id}
          coordinate={{ latitude: car.lat, longitude: car.lng }}
          onPress={() => onSelectCar(car.id)}
        >
          <View style={[
            styles.markerContainer,
            { borderColor: selectedCarId === car.id ? "#00CFFF" : "transparent" },
          ]}>
            <View style={[styles.markerDot, { backgroundColor: getDealColor(car.dealLabel as any) }]}>
            </View>
          </View>
        </Marker>
      ))}
    </MapView>
  );
}

const styles = StyleSheet.create({
  markerContainer: {
    borderRadius: 24,
    borderWidth: 2,
    padding: 2,
  },
  markerDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
});

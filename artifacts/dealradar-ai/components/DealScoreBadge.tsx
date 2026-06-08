import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";

import { getScoreColor } from "@/context/CarContext";

interface Props {
  score: number;
  size?: "sm" | "md" | "lg";
}

const CONFIGS = {
  sm: { dim: 44, radius: 18, stroke: 3, fontSize: 11 },
  md: { dim: 64, radius: 26, stroke: 4, fontSize: 14 },
  lg: { dim: 88, radius: 36, stroke: 5, fontSize: 20 },
};

export default function DealScoreBadge({ score, size = "md" }: Props) {
  const { dim, radius, stroke, fontSize } = CONFIGS[size];
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - score / 100);
  const color = getScoreColor(score);
  const center = dim / 2;

  return (
    <View style={{ width: dim, height: dim, alignItems: "center", justifyContent: "center" }}>
      <Svg width={dim} height={dim} style={StyleSheet.absoluteFill}>
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke="#1C2840"
          strokeWidth={stroke}
          fill="transparent"
        />
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke={color}
          strokeWidth={stroke}
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          rotation="-90"
          origin={`${center}, ${center}`}
        />
      </Svg>
      <Text
        style={{
          color,
          fontSize,
          fontFamily: "Inter_700Bold",
          lineHeight: fontSize * 1.2,
        }}
      >
        {score}
      </Text>
    </View>
  );
}

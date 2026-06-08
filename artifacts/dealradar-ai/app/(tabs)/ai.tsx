import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  FlatList,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import DealScoreBadge from "@/components/DealScoreBadge";
import { Car, formatMileage, formatPrice, getDealColor, getScoreColor, useCars } from "@/context/CarContext";
import { useColors } from "@/hooks/useColors";

function generateNegotiationPackage(car: Car) {
  let offerMultiplier = 0.97;
  if (car.dealScore < 50) offerMultiplier = 0.85;
  else if (car.dealScore < 65) offerMultiplier = 0.90;
  else if (car.dealScore < 80) offerMultiplier = 0.94;

  const suggestedOffer = Math.round(Math.min(car.price * offerMultiplier, car.marketValue * 0.95) / 100) * 100;
  const walkAway = Math.round(car.marketValue * 0.88 / 100) * 100;
  const savings = car.price - suggestedOffer;
  const marketDiff = car.price - car.marketValue;
  const overpriced = marketDiff > 0;

  const talkingPoints: string[] = [];
  if (overpriced) talkingPoints.push(`This vehicle is listed ${formatPrice(marketDiff)} above its current market value of ${formatPrice(car.marketValue)}.`);
  if (car.daysListed > 30) talkingPoints.push(`The listing has been active for ${car.daysListed} days, indicating room to negotiate.`);
  if (car.mileage > 60000) talkingPoints.push(`At ${formatMileage(car.mileage)}, higher mileage is a valid negotiating point.`);
  if (car.accidents > 0) talkingPoints.push(`The vehicle shows ${car.accidents} reported accident(s) per history report, which affects resale value.`);
  if (car.dealScore < 65) talkingPoints.push(`Market comparisons show similar vehicles priced lower in nearby cities.`);
  if (talkingPoints.length === 0) talkingPoints.push(`This is already a competitive price — a modest offer near asking is appropriate.`);

  const message = `Hi, I'm interested in the ${car.year} ${car.make} ${car.model} ${car.trim} you have listed for ${formatPrice(car.price)}.

I've reviewed the vehicle history and researched current market values for this make/model. Based on comparable listings in the area and the vehicle's current mileage of ${formatMileage(car.mileage)}, I'd like to offer ${formatPrice(suggestedOffer)}.

I'm serious about purchasing and can move quickly. Please let me know if this works for you. Thank you!`;

  return { suggestedOffer, walkAway, savings, talkingPoints, message, marketDiff, overpriced };
}

function ScoreRow({ label, score, colors }: { label: string; score: number; colors: any }) {
  const pct = score / 100;
  const color = getScoreColor(score);
  return (
    <View style={{ marginBottom: 10 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 4 }}>
        <Text style={{ color: colors.mutedForeground, fontSize: 12, fontFamily: "Inter_400Regular" }}>{label}</Text>
        <Text style={{ color, fontSize: 12, fontFamily: "Inter_700Bold" }}>{score}/100</Text>
      </View>
      <View style={[{ height: 4, borderRadius: 2, backgroundColor: colors.muted }]}>
        <View style={{ width: `${score}%`, height: 4, borderRadius: 2, backgroundColor: color }} />
      </View>
    </View>
  );
}

export default function AIScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { allCars } = useCars();
  const [selected, setSelected] = useState<Car | null>(null);
  const [copied, setCopied] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : 0;

  const pkg = selected ? generateNegotiationPackage(selected) : null;

  async function handleCopy() {
    if (!pkg) return;
    await Clipboard.setStringAsync(pkg.message);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 12, borderBottomColor: colors.border }]}>
        <View style={styles.titleRow}>
          <MaterialCommunityIcons name="robot-outline" size={22} color={colors.primary} />
          <Text style={[styles.title, { color: colors.foreground }]}>
            AI Negotiation <Text style={{ color: colors.primary }}>Assistant</Text>
          </Text>
        </View>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          Select a car to get your personalized deal strategy
        </Text>
      </View>

      {!selected ? (
        <FlatList
          data={allCars}
          keyExtractor={(c) => c.id}
          contentContainerStyle={[styles.carList, { paddingBottom: botPad + 100 }]}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => setSelected(item)}
              style={[styles.carPickerCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <View style={{ flex: 1 }}>
                <Text style={[styles.carPickerName, { color: colors.foreground }]}>
                  {item.year} {item.make} {item.model} {item.trim}
                </Text>
                <Text style={[styles.carPickerSub, { color: colors.mutedForeground }]}>
                  {formatPrice(item.price)} · {formatMileage(item.mileage)} · {item.city}, {item.state}
                </Text>
                <View style={[styles.dealLabelBadge, { backgroundColor: getDealColor(item.dealLabel) + "20" }]}>
                  <Text style={[styles.dealLabelText, { color: getDealColor(item.dealLabel) }]}>{item.dealLabel}</Text>
                </View>
              </View>
              <View style={styles.carPickerRight}>
                <DealScoreBadge score={item.dealScore} size="sm" />
                <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
              </View>
            </TouchableOpacity>
          )}
        />
      ) : (
        <ScrollView contentContainerStyle={[styles.analysisContent, { paddingBottom: botPad + 100 }]}>
          {/* Back + car name */}
          <TouchableOpacity onPress={() => setSelected(null)} style={styles.backBtn}>
            <Feather name="arrow-left" size={16} color={colors.primary} />
            <Text style={[styles.backText, { color: colors.primary }]}>Change car</Text>
          </TouchableOpacity>

          <Text style={[styles.analysisCarName, { color: colors.foreground }]}>
            {selected.year} {selected.make} {selected.model} {selected.trim}
          </Text>
          <Text style={[styles.analysisCity, { color: colors.mutedForeground }]}>
            {selected.dealerName} · {selected.city}, {selected.state}
          </Text>

          {/* Deal Score */}
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>AI Deal Score</Text>
              <DealScoreBadge score={selected.dealScore} size="md" />
            </View>
            <View style={[styles.labelRow, { backgroundColor: getDealColor(selected.dealLabel) + "18" }]}>
              <Text style={[styles.labelBig, { color: getDealColor(selected.dealLabel) }]}>{selected.dealLabel}</Text>
            </View>
            <ScoreRow label="Price vs Market" score={Math.max(0, 100 - Math.round(((selected.price - selected.marketValue) / selected.marketValue) * 100))} colors={colors} />
            <ScoreRow label="Mileage Score" score={Math.max(0, 100 - Math.round((selected.mileage / 2000)))} colors={colors} />
            <ScoreRow label="History Score" score={selected.accidents === 0 ? (selected.titleStatus === "Clean" ? 100 : 40) : Math.max(0, 70 - selected.accidents * 25)} colors={colors} />
            {selected.dealerRating > 0 && <ScoreRow label="Dealer Trust" score={Math.round(selected.dealerRating * 20)} colors={colors} />}
          </View>

          {/* Market Analysis */}
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Market Analysis</Text>
            <View style={styles.marketRow}>
              <View style={styles.marketItem}>
                <Text style={[styles.marketLabel, { color: colors.mutedForeground }]}>Listed Price</Text>
                <Text style={[styles.marketValue, { color: colors.foreground }]}>{formatPrice(selected.price)}</Text>
              </View>
              <Feather name="arrow-right" size={16} color={colors.mutedForeground} />
              <View style={styles.marketItem}>
                <Text style={[styles.marketLabel, { color: colors.mutedForeground }]}>Market Value</Text>
                <Text style={[styles.marketValue, { color: colors.foreground }]}>{formatPrice(selected.marketValue)}</Text>
              </View>
              <View style={styles.marketItem}>
                <Text style={[styles.marketLabel, { color: colors.mutedForeground }]}>Difference</Text>
                <Text style={[styles.marketValue, { color: pkg!.overpriced ? "#FF3B5C" : "#00E676" }]}>
                  {pkg!.overpriced ? "+" : "-"}{formatPrice(Math.abs(pkg!.marketDiff))}
                </Text>
              </View>
            </View>
            <View style={[styles.daysRow, { backgroundColor: colors.muted }]}>
              <MaterialCommunityIcons name="clock-outline" size={14} color={colors.mutedForeground} />
              <Text style={[styles.daysText, { color: colors.mutedForeground }]}>
                {" "}Listed for {selected.daysListed} days{selected.daysListed > 30 ? " — seller may be motivated to deal" : ""}
              </Text>
            </View>
          </View>

          {/* Negotiation Strategy */}
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Negotiation Strategy</Text>
            <View style={styles.offerRow}>
              <View style={[styles.offerBox, { backgroundColor: colors.primary + "18" }]}>
                <Text style={[styles.offerLabel, { color: colors.primary }]}>Suggested Offer</Text>
                <Text style={[styles.offerAmount, { color: colors.primary }]}>{formatPrice(pkg!.suggestedOffer)}</Text>
                <Text style={[styles.offerSavings, { color: colors.mutedForeground }]}>Save {formatPrice(pkg!.savings)}</Text>
              </View>
              <View style={[styles.offerBox, { backgroundColor: "#FF3B5C18" }]}>
                <Text style={[styles.offerLabel, { color: "#FF3B5C" }]}>Walk Away At</Text>
                <Text style={[styles.offerAmount, { color: "#FF3B5C" }]}>{formatPrice(pkg!.walkAway)}</Text>
                <Text style={[styles.offerSavings, { color: colors.mutedForeground }]}>Your floor</Text>
              </View>
            </View>

            <Text style={[styles.talkTitle, { color: colors.foreground }]}>Talking Points</Text>
            {pkg!.talkingPoints.map((point, i) => (
              <View key={i} style={styles.talkPoint}>
                <View style={[styles.talkDot, { backgroundColor: colors.primary }]} />
                <Text style={[styles.talkText, { color: colors.mutedForeground }]}>{point}</Text>
              </View>
            ))}
          </View>

          {/* Message template */}
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.msgHeader}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Message to Dealer</Text>
              <TouchableOpacity onPress={handleCopy} style={[styles.copyBtn, { backgroundColor: copied ? "#00E67622" : colors.primary + "22" }]}>
                <Feather name={copied ? "check" : "copy"} size={14} color={copied ? "#00E676" : colors.primary} />
                <Text style={[styles.copyText, { color: copied ? "#00E676" : colors.primary }]}>
                  {" "}{copied ? "Copied!" : "Copy"}
                </Text>
              </TouchableOpacity>
            </View>
            <View style={[styles.msgBox, { backgroundColor: colors.muted }]}>
              <Text style={[styles.msgText, { color: colors.foreground }]}>{pkg!.message}</Text>
            </View>
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingBottom: 14, borderBottomWidth: 1 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 4 },
  title: { fontSize: 20, fontFamily: "Inter_700Bold" },
  subtitle: { fontSize: 13, fontFamily: "Inter_400Regular" },
  carList: { padding: 16, gap: 10 },
  carPickerCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
  },
  carPickerName: { fontSize: 14, fontFamily: "Inter_700Bold" },
  carPickerSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  dealLabelBadge: { alignSelf: "flex-start", paddingHorizontal: 8, paddingVertical: 2, borderRadius: 20, marginTop: 6 },
  dealLabelText: { fontSize: 10, fontFamily: "Inter_700Bold" },
  carPickerRight: { alignItems: "center", gap: 8 },
  backBtn: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 12 },
  backText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  analysisContent: { padding: 16, gap: 12 },
  analysisCarName: { fontSize: 20, fontFamily: "Inter_700Bold" },
  analysisCity: { fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 4 },
  section: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 12 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  sectionTitle: { fontSize: 15, fontFamily: "Inter_700Bold" },
  labelRow: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  labelBig: { fontSize: 16, fontFamily: "Inter_700Bold", textAlign: "center" },
  marketRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  marketItem: { alignItems: "center", flex: 1 },
  marketLabel: { fontSize: 11, fontFamily: "Inter_400Regular", marginBottom: 4 },
  marketValue: { fontSize: 15, fontFamily: "Inter_700Bold" },
  daysRow: { flexDirection: "row", alignItems: "center", padding: 10, borderRadius: 10 },
  daysText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  offerRow: { flexDirection: "row", gap: 10 },
  offerBox: { flex: 1, padding: 14, borderRadius: 12, alignItems: "center", gap: 4 },
  offerLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5 },
  offerAmount: { fontSize: 22, fontFamily: "Inter_700Bold" },
  offerSavings: { fontSize: 11, fontFamily: "Inter_400Regular" },
  talkTitle: { fontSize: 13, fontFamily: "Inter_600SemiBold", marginBottom: 2 },
  talkPoint: { flexDirection: "row", gap: 10, alignItems: "flex-start" },
  talkDot: { width: 6, height: 6, borderRadius: 3, marginTop: 6 },
  talkText: { fontSize: 13, fontFamily: "Inter_400Regular", flex: 1, lineHeight: 20 },
  msgHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  copyBtn: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  copyText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  msgBox: { padding: 14, borderRadius: 12 },
  msgText: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 20 },
});

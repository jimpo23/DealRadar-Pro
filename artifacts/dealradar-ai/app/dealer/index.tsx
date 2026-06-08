import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";

const LEAD_TYPES = [
  { icon: "phone", label: "Phone Call", desc: "Customer calls your dealership directly from the app", price: "$10" },
  { icon: "message-square", label: "Direct Message", desc: "Customer sends a message about a vehicle", price: "$10" },
  { icon: "dollar-sign", label: "Financing Request", desc: "Customer requests financing options for a vehicle", price: "$10" },
  { icon: "calendar", label: "Test Drive Booking", desc: "Customer books a test drive at your dealership", price: "$10" },
  { icon: "external-link", label: "Website Click", desc: "Customer visits your dealership website from a listing", price: "$10" },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    icon: "upload-cloud",
    title: "Upload Your Inventory",
    body: "Connect your inventory feed or upload manually. Your listings go live immediately.",
  },
  {
    step: "02",
    icon: "users",
    title: "Buyers Find You",
    body: "DealRadar AI surfaces your cars to buyers searching by make, model, price, and location.",
  },
  {
    step: "03",
    icon: "trending-up",
    title: "Receive Qualified Leads",
    body: "Pay only when a real buyer takes action — call, message, financing inquiry, or test drive.",
  },
];

const CITIES = [
  "Fresno", "Clovis", "Sacramento", "San Diego", "Los Angeles",
  "Bakersfield", "Modesto", "Stockton", "Oakland", "San Jose",
];

const FUTURE_FEATURES = [
  { icon: "star", label: "Featured Listings", desc: "Premium placement at the top of search results" },
  { icon: "bar-chart-2", label: "Analytics Dashboard", desc: "Real-time insights on views, clicks, and lead conversion" },
  { icon: "cpu", label: "AI Pricing Insights", desc: "AI-powered suggestions to price your cars competitively" },
  { icon: "shield", label: "Financing Partners", desc: "Connect buyers directly to financing and insurance products" },
  { icon: "zap", label: "Sponsored Promotions", desc: "Amplify your dealership to buyers in nearby cities" },
];

export default function DealerLandingScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 4, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={20} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>For Dealerships</Text>
        <TouchableOpacity
          onPress={() => router.push("/dealer/dashboard")}
          style={[styles.dashBtn, { backgroundColor: colors.secondary, borderColor: colors.border }]}
        >
          <Text style={[styles.dashBtnText, { color: colors.primary }]}>Dashboard</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: botPad + 40 }}>

        {/* Hero */}
        <View style={[styles.hero, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
          <View style={[styles.heroBadge, { backgroundColor: "#00E676" + "18", borderColor: "#00E67640" }]}>
            <MaterialCommunityIcons name="gift-outline" size={14} color="#00E676" />
            <Text style={[styles.heroBadgeText, { color: "#00E676" }]}>First Month Completely Free</Text>
          </View>
          <Text style={[styles.heroTitle, { color: colors.foreground }]}>
            Grow Your Dealership with{" "}
            <Text style={{ color: colors.primary }}>Real Buyers</Text>
          </Text>
          <Text style={[styles.heroSub, { color: colors.mutedForeground }]}>
            DealRadar AI connects your inventory with motivated car buyers across California. Upload your cars for free — you only pay when a buyer takes action.
          </Text>

          {/* Key stats */}
          <View style={styles.statsRow}>
            {[
              { value: "Free", label: "First 30 days" },
              { value: "Pay-per", label: "Lead model" },
              { value: "0 risk", label: "No contracts" },
            ].map((s) => (
              <View key={s.label} style={[styles.statPill, { backgroundColor: colors.muted, borderColor: colors.border }]}>
                <Text style={[styles.statValue, { color: colors.primary }]}>{s.value}</Text>
                <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{s.label}</Text>
              </View>
            ))}
          </View>

          <TouchableOpacity
            onPress={() => router.push("/dealer/dashboard")}
            style={[styles.ctaBtn, { backgroundColor: colors.primary }]}
          >
            <MaterialCommunityIcons name="store-plus-outline" size={18} color={colors.primaryForeground} />
            <Text style={[styles.ctaBtnText, { color: colors.primaryForeground }]}>Start Free Trial — No Credit Card</Text>
          </TouchableOpacity>
        </View>

        <View style={{ padding: 16, gap: 20 }}>

          {/* How it works */}
          <View>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>How It Works</Text>
            {HOW_IT_WORKS.map((step, i) => (
              <View
                key={step.step}
                style={[
                  styles.stepCard,
                  { backgroundColor: colors.card, borderColor: colors.border },
                  i < HOW_IT_WORKS.length - 1 && { marginBottom: 8 },
                ]}
              >
                <View style={[styles.stepNumBox, { backgroundColor: colors.primary + "18" }]}>
                  <Text style={[styles.stepNum, { color: colors.primary }]}>{step.step}</Text>
                </View>
                <View style={[styles.stepIconBox, { backgroundColor: colors.muted }]}>
                  <Feather name={step.icon as never} size={18} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.stepTitle, { color: colors.foreground }]}>{step.title}</Text>
                  <Text style={[styles.stepBody, { color: colors.mutedForeground }]}>{step.body}</Text>
                </View>
              </View>
            ))}
          </View>

          {/* Pay-per-lead pricing */}
          <View>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Simple, Flat Pricing</Text>
            <Text style={[styles.sectionSub, { color: colors.mutedForeground }]}>
              One rate. No tiers. No contracts. You only pay when a real buyer takes action.
            </Text>

            {/* Big flat rate callout */}
            <View style={[styles.flatRateCallout, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.flatRateAmountBox, { backgroundColor: colors.primary + "15", borderColor: colors.primary + "30" }]}>
                <Text style={[styles.flatRateBig, { color: colors.primary }]}>$10</Text>
                <Text style={[styles.flatRatePerLead, { color: colors.primary }]}>per verified lead</Text>
              </View>
              <Text style={[styles.flatRateDesc, { color: colors.mutedForeground }]}>
                Every lead type costs the same flat rate — whether it's a call, message, financing request, test drive booking, or website click.
              </Text>
            </View>

            {/* What counts as a verified lead */}
            <View style={[styles.pricingCard, { backgroundColor: colors.card, borderColor: colors.border, marginTop: 10 }]}>
              <Text style={[styles.verifiedLeadTitle, { color: colors.foreground }]}>What counts as a verified lead?</Text>
              {LEAD_TYPES.map((lt, i) => (
                <View
                  key={lt.label}
                  style={[
                    styles.leadRow,
                    { borderBottomColor: colors.border },
                    i === LEAD_TYPES.length - 1 && { borderBottomWidth: 0 },
                  ]}
                >
                  <View style={[styles.leadIconBox, { backgroundColor: colors.muted }]}>
                    <Feather name={lt.icon as never} size={15} color={colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.leadLabel, { color: colors.foreground }]}>{lt.label}</Text>
                    <Text style={[styles.leadDesc, { color: colors.mutedForeground }]}>{lt.desc}</Text>
                  </View>
                  <View style={[styles.priceBadge, { backgroundColor: colors.primary + "15", borderColor: colors.primary + "30" }]}>
                    <Text style={[styles.priceText, { color: colors.primary }]}>$10</Text>
                  </View>
                </View>
              ))}
              <View style={[styles.freeTrialNote, { backgroundColor: "#00E67614", borderColor: "#00E67630" }]}>
                <Feather name="shield" size={13} color="#00E676" />
                <Text style={[styles.freeTrialNoteText, { color: "#00E676" }]}>
                  All lead charges are waived for the first 30 days. No credit card required to start.
                </Text>
              </View>
            </View>
          </View>

          {/* Cities we serve */}
          <View>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Currently Active In</Text>
            <Text style={[styles.sectionSub, { color: colors.mutedForeground }]}>
              Starting in California — expanding state by state as dealership partnerships grow.
            </Text>
            <View style={styles.citiesWrap}>
              {CITIES.map((city) => (
                <View key={city} style={[styles.cityChip, { backgroundColor: colors.muted, borderColor: colors.border }]}>
                  <Feather name="map-pin" size={10} color={colors.primary} />
                  <Text style={[styles.cityChipText, { color: colors.foreground }]}>{city}, CA</Text>
                </View>
              ))}
              <View style={[styles.cityChip, { backgroundColor: colors.primary + "15", borderColor: colors.primary + "30" }]}>
                <Feather name="plus" size={10} color={colors.primary} />
                <Text style={[styles.cityChipText, { color: colors.primary }]}>More coming</Text>
              </View>
            </View>
          </View>

          {/* Future features */}
          <View>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Coming Soon</Text>
            <Text style={[styles.sectionSub, { color: colors.mutedForeground }]}>
              Premium tools launching after the initial growth phase.
            </Text>
            <View style={[styles.futureCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {FUTURE_FEATURES.map((f, i) => (
                <View
                  key={f.label}
                  style={[
                    styles.futureRow,
                    { borderBottomColor: colors.border },
                    i === FUTURE_FEATURES.length - 1 && { borderBottomWidth: 0 },
                  ]}
                >
                  <View style={[styles.futureIconBox, { backgroundColor: colors.muted }]}>
                    <Feather name={f.icon as never} size={14} color={colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.futureLabel, { color: colors.foreground }]}>{f.label}</Text>
                    <Text style={[styles.futureDesc, { color: colors.mutedForeground }]}>{f.desc}</Text>
                  </View>
                  <View style={[styles.soonBadge, { backgroundColor: colors.muted }]}>
                    <Text style={[styles.soonText, { color: colors.mutedForeground }]}>Soon</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* Bottom CTA */}
          <View style={[styles.bottomCta, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <MaterialCommunityIcons name="handshake-outline" size={32} color={colors.primary} />
            <Text style={[styles.bottomCtaTitle, { color: colors.foreground }]}>
              Build Trust. Get Real Leads. Scale.
            </Text>
            <Text style={[styles.bottomCtaBody, { color: colors.mutedForeground }]}>
              We prove the app works before you pay a single cent. Join our first cohort of California dealerships.
            </Text>
            <TouchableOpacity
              onPress={() => router.push("/dealer/dashboard")}
              style={[styles.ctaBtn, { backgroundColor: colors.primary }]}
            >
              <Text style={[styles.ctaBtnText, { color: colors.primaryForeground }]}>See Your Dealer Dashboard</Text>
            </TouchableOpacity>
          </View>

        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    gap: 12,
  },
  backBtn: { padding: 4 },
  headerTitle: { flex: 1, fontSize: 17, fontFamily: "Inter_700Bold" },
  dashBtn: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, borderWidth: 1 },
  dashBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },

  hero: { padding: 20, gap: 14, borderBottomWidth: 1, alignItems: "flex-start" },
  heroBadge: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20, borderWidth: 1 },
  heroBadgeText: { fontSize: 12, fontFamily: "Inter_700Bold" },
  heroTitle: { fontSize: 26, fontFamily: "Inter_700Bold", lineHeight: 33 },
  heroSub: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 21 },
  statsRow: { flexDirection: "row", gap: 8, marginTop: 2 },
  statPill: { flex: 1, alignItems: "center", paddingVertical: 10, borderRadius: 12, borderWidth: 1, gap: 2 },
  statValue: { fontSize: 15, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 10, fontFamily: "Inter_400Regular" },
  ctaBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 14, paddingHorizontal: 20, borderRadius: 14, width: "100%" },
  ctaBtnText: { fontSize: 15, fontFamily: "Inter_700Bold" },

  sectionTitle: { fontSize: 16, fontFamily: "Inter_700Bold", marginBottom: 4 },
  sectionSub: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 19, marginBottom: 10 },

  stepCard: { flexDirection: "row", alignItems: "flex-start", gap: 12, padding: 14, borderRadius: 14, borderWidth: 1 },
  stepNumBox: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  stepNum: { fontSize: 11, fontFamily: "Inter_700Bold" },
  stepIconBox: { width: 40, height: 40, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  stepTitle: { fontSize: 14, fontFamily: "Inter_700Bold", marginBottom: 3 },
  stepBody: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 17 },

  pricingCard: { borderRadius: 14, borderWidth: 1, overflow: "hidden" },
  leadRow: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderBottomWidth: 1 },
  leadIconBox: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  leadLabel: { fontSize: 13, fontFamily: "Inter_600SemiBold", marginBottom: 2 },
  leadDesc: { fontSize: 11, fontFamily: "Inter_400Regular", lineHeight: 16 },
  priceBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, borderWidth: 1 },
  priceText: { fontSize: 14, fontFamily: "Inter_700Bold" },
  freeTrialNote: { flexDirection: "row", alignItems: "flex-start", gap: 8, margin: 12, padding: 10, borderRadius: 10, borderWidth: 1 },
  freeTrialNoteText: { fontSize: 12, fontFamily: "Inter_500Medium", flex: 1, lineHeight: 17 },

  citiesWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  cityChip: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20, borderWidth: 1 },
  cityChipText: { fontSize: 11, fontFamily: "Inter_500Medium" },

  futureCard: { borderRadius: 14, borderWidth: 1, overflow: "hidden" },
  futureRow: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderBottomWidth: 1 },
  futureIconBox: { width: 34, height: 34, borderRadius: 9, alignItems: "center", justifyContent: "center" },
  futureLabel: { fontSize: 13, fontFamily: "Inter_600SemiBold", marginBottom: 2 },
  futureDesc: { fontSize: 11, fontFamily: "Inter_400Regular", lineHeight: 16 },
  soonBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  soonText: { fontSize: 10, fontFamily: "Inter_500Medium" },

  bottomCta: { borderRadius: 16, borderWidth: 1, padding: 20, alignItems: "center", gap: 10 },
  bottomCtaTitle: { fontSize: 18, fontFamily: "Inter_700Bold", textAlign: "center" },
  bottomCtaBody: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 19 },

  flatRateCallout: { borderRadius: 14, borderWidth: 1, padding: 16, alignItems: "center", gap: 12, marginBottom: 0 },
  flatRateAmountBox: { paddingHorizontal: 28, paddingVertical: 12, borderRadius: 14, borderWidth: 1, alignItems: "center" },
  flatRateBig: { fontSize: 40, fontFamily: "Inter_700Bold" },
  flatRatePerLead: { fontSize: 13, fontFamily: "Inter_600SemiBold", marginTop: -4 },
  flatRateDesc: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 19, textAlign: "center" },
  verifiedLeadTitle: { fontSize: 13, fontFamily: "Inter_700Bold", padding: 14, paddingBottom: 0 },
});

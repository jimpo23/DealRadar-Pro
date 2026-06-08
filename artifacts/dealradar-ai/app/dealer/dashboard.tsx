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

import { useColors } from "@/hooks/useColors";

const TRIAL_DAYS_REMAINING = 22;
const TRIAL_TOTAL = 30;

const LEAD_STATS = [
  { icon: "phone", label: "Calls", value: 14, change: "+3 this week", color: "#00CFFF" },
  { icon: "message-square", label: "Messages", value: 31, change: "+8 this week", color: "#00E676" },
  { icon: "dollar-sign", label: "Financing", value: 6, change: "+1 this week", color: "#F5C518" },
  { icon: "calendar", label: "Test Drives", value: 9, change: "+2 this week", color: "#FF9500" },
  { icon: "external-link", label: "Web Clicks", value: 87, change: "+22 this week", color: "#A855F7" },
];

const RECENT_LEADS = [
  { type: "phone", label: "Phone Call", car: "2020 Toyota RAV4 XLE", time: "2h ago", value: "$12", status: "Free Trial" },
  { type: "dollar-sign", label: "Financing Request", car: "2016 Toyota Camry LE", time: "4h ago", value: "$18", status: "Free Trial" },
  { type: "calendar", label: "Test Drive", car: "2019 Honda Accord Sport", time: "Yesterday", value: "$15", status: "Free Trial" },
  { type: "message-square", label: "Inquiry", car: "2021 Hyundai Elantra SE", time: "Yesterday", value: "$8", status: "Free Trial" },
  { type: "external-link", label: "Website Click", car: "2018 Subaru Outback 2.5i", time: "2 days ago", value: "$4", status: "Free Trial" },
  { type: "phone", label: "Phone Call", car: "2019 Mazda CX-5 Sport", time: "2 days ago", value: "$12", status: "Free Trial" },
  { type: "message-square", label: "Inquiry", car: "2020 Honda CR-V EX", time: "3 days ago", value: "$8", status: "Free Trial" },
];

const INVENTORY = [
  { name: "2020 Toyota RAV4 XLE", price: "$26,500", views: 142, leads: 7 },
  { name: "2016 Toyota Camry LE", price: "$13,499", views: 213, leads: 12 },
  { name: "2019 Honda Accord Sport", price: "$21,900", views: 98, leads: 4 },
  { name: "2021 Hyundai Elantra SE", price: "$18,900", views: 77, leads: 3 },
  { name: "2018 Subaru Outback 2.5i", price: "$23,800", views: 34, leads: 1 },
];

const LEAD_COSTS = [
  { icon: "phone", label: "Phone Call", price: 12 },
  { icon: "message-square", label: "Message", price: 8 },
  { icon: "dollar-sign", label: "Financing", price: 18 },
  { icon: "calendar", label: "Test Drive", price: 15 },
  { icon: "external-link", label: "Web Click", price: 4 },
];

const TRIAL_VALUE =
  LEAD_COSTS[0].price * 14 +
  LEAD_COSTS[1].price * 31 +
  LEAD_COSTS[2].price * 6 +
  LEAD_COSTS[3].price * 9 +
  LEAD_COSTS[4].price * 87;

const LEAD_ICON_COLORS: Record<string, string> = {
  "phone": "#00CFFF",
  "message-square": "#00E676",
  "dollar-sign": "#F5C518",
  "calendar": "#FF9500",
  "external-link": "#A855F7",
};

export default function DealerDashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"leads" | "inventory" | "billing">("leads");

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;
  const trialPct = (TRIAL_DAYS_REMAINING / TRIAL_TOTAL) * 100;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 4, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={20} color={colors.foreground} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>Dealer Dashboard</Text>
          <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>Valley Auto Group · Fresno, CA</Text>
        </View>
        <View style={[styles.verifiedBadge, { backgroundColor: "#00CFFF18" }]}>
          <MaterialCommunityIcons name="shield-check" size={13} color="#00CFFF" />
          <Text style={styles.verifiedText}>Verified</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: botPad + 40 }}>

        {/* Trial status banner */}
        <View style={[styles.trialBanner, { backgroundColor: "#00E67612", borderColor: "#00E67630" }]}>
          <View style={{ flex: 1 }}>
            <View style={styles.trialTopRow}>
              <MaterialCommunityIcons name="gift-outline" size={16} color="#00E676" />
              <Text style={[styles.trialTitle, { color: "#00E676" }]}>Free Trial Active</Text>
              <Text style={[styles.trialDays, { color: colors.mutedForeground }]}>
                {TRIAL_DAYS_REMAINING} days remaining
              </Text>
            </View>
            <View style={[styles.trialBar, { backgroundColor: colors.muted }]}>
              <View style={[styles.trialBarFill, { width: `${trialPct}%` as any, backgroundColor: "#00E676" }]} />
            </View>
            <Text style={[styles.trialSub, { color: colors.mutedForeground }]}>
              You've saved <Text style={{ color: "#00E676", fontFamily: "Inter_700Bold" }}>${TRIAL_VALUE.toLocaleString()}</Text> in lead credits during your trial.
            </Text>
          </View>
        </View>

        <View style={{ padding: 16, gap: 20 }}>

          {/* Lead stats grid */}
          <View>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Lead Activity</Text>
            <Text style={[styles.sectionSub, { color: colors.mutedForeground }]}>Last 30 days · All leads free during trial</Text>
            <View style={styles.statsGrid}>
              {LEAD_STATS.map((s) => (
                <View key={s.label} style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <View style={[styles.statIconBox, { backgroundColor: s.color + "18" }]}>
                    <Feather name={s.icon as never} size={16} color={s.color} />
                  </View>
                  <Text style={[styles.statValue, { color: colors.foreground }]}>{s.value}</Text>
                  <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{s.label}</Text>
                  <Text style={[styles.statChange, { color: "#00E676" }]}>{s.change}</Text>
                </View>
              ))}
              <View style={[styles.statCard, { backgroundColor: colors.primary + "10", borderColor: colors.primary + "30" }]}>
                <View style={[styles.statIconBox, { backgroundColor: colors.primary + "18" }]}>
                  <Feather name="activity" size={16} color={colors.primary} />
                </View>
                <Text style={[styles.statValue, { color: colors.primary }]}>147</Text>
                <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Total Leads</Text>
                <Text style={[styles.statChange, { color: colors.primary }]}>+36 this week</Text>
              </View>
            </View>
          </View>

          {/* Tabs */}
          <View style={[styles.tabRow, { backgroundColor: colors.muted, borderColor: colors.border }]}>
            {(["leads", "inventory", "billing"] as const).map((tab) => (
              <TouchableOpacity
                key={tab}
                onPress={() => setActiveTab(tab)}
                style={[
                  styles.tab,
                  activeTab === tab && { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <Text style={[
                  styles.tabText,
                  { color: activeTab === tab ? colors.foreground : colors.mutedForeground },
                ]}>
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Leads tab */}
          {activeTab === "leads" && (
            <View style={[styles.tableCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.tableTitle, { color: colors.foreground }]}>Recent Leads</Text>
              {RECENT_LEADS.map((lead, i) => (
                <View
                  key={i}
                  style={[
                    styles.leadRow,
                    { borderBottomColor: colors.border },
                    i === RECENT_LEADS.length - 1 && { borderBottomWidth: 0 },
                  ]}
                >
                  <View style={[styles.leadIconBox, { backgroundColor: LEAD_ICON_COLORS[lead.type] + "18" }]}>
                    <Feather name={lead.type as never} size={14} color={LEAD_ICON_COLORS[lead.type]} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.leadType, { color: colors.foreground }]}>{lead.label}</Text>
                    <Text style={[styles.leadCar, { color: colors.mutedForeground }]} numberOfLines={1}>{lead.car}</Text>
                    <Text style={[styles.leadTime, { color: colors.mutedForeground }]}>{lead.time}</Text>
                  </View>
                  <View style={{ alignItems: "flex-end", gap: 4 }}>
                    <View style={[styles.freeBadge, { backgroundColor: "#00E67618" }]}>
                      <Text style={styles.freeBadgeText}>Free Trial</Text>
                    </View>
                    <Text style={[styles.leadValue, { color: colors.mutedForeground }]}>(was {lead.value})</Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* Inventory tab */}
          {activeTab === "inventory" && (
            <View style={[styles.tableCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.inventoryHeader}>
                <Text style={[styles.tableTitle, { color: colors.foreground }]}>Active Listings</Text>
                <TouchableOpacity style={[styles.uploadBtn, { backgroundColor: colors.primary + "15", borderColor: colors.primary + "30" }]}>
                  <Feather name="upload-cloud" size={13} color={colors.primary} />
                  <Text style={[styles.uploadBtnText, { color: colors.primary }]}>Upload</Text>
                </TouchableOpacity>
              </View>
              {INVENTORY.map((car, i) => (
                <View
                  key={i}
                  style={[
                    styles.inventoryRow,
                    { borderBottomColor: colors.border },
                    i === INVENTORY.length - 1 && { borderBottomWidth: 0 },
                  ]}
                >
                  <View style={[styles.carIconBox, { backgroundColor: colors.muted }]}>
                    <MaterialCommunityIcons name="car-outline" size={16} color={colors.mutedForeground} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.carName, { color: colors.foreground }]} numberOfLines={1}>{car.name}</Text>
                    <Text style={[styles.carPrice, { color: colors.primary }]}>{car.price}</Text>
                  </View>
                  <View style={{ alignItems: "flex-end", gap: 3 }}>
                    <View style={styles.metricRow}>
                      <Feather name="eye" size={10} color={colors.mutedForeground} />
                      <Text style={[styles.metricText, { color: colors.mutedForeground }]}>{car.views} views</Text>
                    </View>
                    <View style={styles.metricRow}>
                      <Feather name="zap" size={10} color="#00E676" />
                      <Text style={[styles.metricText, { color: "#00E676" }]}>{car.leads} leads</Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* Billing tab */}
          {activeTab === "billing" && (
            <View style={{ gap: 12 }}>
              <View style={[styles.tableCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.tableTitle, { color: colors.foreground }]}>After Trial: Pay-Per-Lead Rates</Text>
                {LEAD_COSTS.map((lc, i) => (
                  <View
                    key={lc.label}
                    style={[
                      styles.billingRow,
                      { borderBottomColor: colors.border },
                      i === LEAD_COSTS.length - 1 && { borderBottomWidth: 0 },
                    ]}
                  >
                    <View style={[styles.leadIconBox, { backgroundColor: LEAD_ICON_COLORS[lc.icon] + "18" }]}>
                      <Feather name={lc.icon as never} size={14} color={LEAD_ICON_COLORS[lc.icon]} />
                    </View>
                    <Text style={[styles.billingLabel, { color: colors.foreground, flex: 1 }]}>{lc.label}</Text>
                    <Text style={[styles.billingPrice, { color: colors.primary }]}>${lc.price} / lead</Text>
                  </View>
                ))}
              </View>

              <View style={[styles.billingNote, { backgroundColor: "#00CFFF12", borderColor: "#00CFFF30" }]}>
                <Feather name="info" size={14} color="#00CFFF" />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.billingNoteTitle, { color: "#00CFFF" }]}>No contracts or minimums</Text>
                  <Text style={[styles.billingNoteBody, { color: colors.mutedForeground }]}>
                    Add a payment method after your trial ends. Only pay for leads you receive — no monthly fees, no hidden charges.
                  </Text>
                </View>
              </View>

              <View style={[styles.trialValueCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.trialValueLabel, { color: colors.mutedForeground }]}>Total lead value saved this trial</Text>
                <Text style={[styles.trialValueAmount, { color: "#00E676" }]}>${TRIAL_VALUE.toLocaleString()}</Text>
                <Text style={[styles.trialValueSub, { color: colors.mutedForeground }]}>
                  {TRIAL_DAYS_REMAINING} days remaining · No payment due until trial ends
                </Text>
                <TouchableOpacity
                  style={[styles.addPaymentBtn, { borderColor: colors.border, backgroundColor: colors.muted }]}
                >
                  <Feather name="credit-card" size={14} color={colors.mutedForeground} />
                  <Text style={[styles.addPaymentText, { color: colors.mutedForeground }]}>Add Payment Method (Optional)</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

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
  headerTitle: { fontSize: 17, fontFamily: "Inter_700Bold" },
  headerSub: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 1 },
  verifiedBadge: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  verifiedText: { fontSize: 11, fontFamily: "Inter_700Bold", color: "#00CFFF" },

  trialBanner: { padding: 16, borderBottomWidth: 1 },
  trialTopRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8 },
  trialTitle: { fontSize: 14, fontFamily: "Inter_700Bold", flex: 1 },
  trialDays: { fontSize: 12, fontFamily: "Inter_500Medium" },
  trialBar: { height: 4, borderRadius: 2, marginBottom: 8 },
  trialBarFill: { height: 4, borderRadius: 2 },
  trialSub: { fontSize: 12, fontFamily: "Inter_400Regular" },

  sectionTitle: { fontSize: 16, fontFamily: "Inter_700Bold", marginBottom: 2 },
  sectionSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginBottom: 10 },

  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  statCard: {
    width: "47%",
    flex: undefined,
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    gap: 4,
  },
  statIconBox: { width: 34, height: 34, borderRadius: 9, alignItems: "center", justifyContent: "center", marginBottom: 4 },
  statValue: { fontSize: 26, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },
  statChange: { fontSize: 11, fontFamily: "Inter_500Medium" },

  tabRow: { flexDirection: "row", borderRadius: 12, padding: 3, gap: 2 },
  tab: { flex: 1, alignItems: "center", paddingVertical: 9, borderRadius: 10, borderWidth: 0 },
  tabText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },

  tableCard: { borderRadius: 14, borderWidth: 1, overflow: "hidden" },
  tableTitle: { fontSize: 14, fontFamily: "Inter_700Bold", padding: 14, paddingBottom: 10 },

  leadRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 14, paddingVertical: 11, borderBottomWidth: 1 },
  leadIconBox: { width: 34, height: 34, borderRadius: 9, alignItems: "center", justifyContent: "center" },
  leadType: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  leadCar: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 1 },
  leadTime: { fontSize: 10, fontFamily: "Inter_400Regular", marginTop: 1 },
  freeBadge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 20 },
  freeBadgeText: { fontSize: 9, fontFamily: "Inter_700Bold", color: "#00E676" },
  leadValue: { fontSize: 10, fontFamily: "Inter_400Regular" },

  inventoryHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 14, paddingBottom: 10 },
  uploadBtn: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, borderWidth: 1 },
  uploadBtnText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  inventoryRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 14, paddingVertical: 11, borderBottomWidth: 1 },
  carIconBox: { width: 34, height: 34, borderRadius: 9, alignItems: "center", justifyContent: "center" },
  carName: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  carPrice: { fontSize: 12, fontFamily: "Inter_700Bold", marginTop: 2 },
  metricRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  metricText: { fontSize: 10, fontFamily: "Inter_400Regular" },

  billingRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: 1 },
  billingLabel: { fontSize: 13, fontFamily: "Inter_400Regular" },
  billingPrice: { fontSize: 14, fontFamily: "Inter_700Bold" },

  billingNote: { flexDirection: "row", gap: 10, padding: 14, borderRadius: 14, borderWidth: 1, alignItems: "flex-start" },
  billingNoteTitle: { fontSize: 13, fontFamily: "Inter_700Bold", marginBottom: 3 },
  billingNoteBody: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 17 },

  trialValueCard: { borderRadius: 14, borderWidth: 1, padding: 16, alignItems: "center", gap: 6 },
  trialValueLabel: { fontSize: 12, fontFamily: "Inter_400Regular" },
  trialValueAmount: { fontSize: 36, fontFamily: "Inter_700Bold" },
  trialValueSub: { fontSize: 12, fontFamily: "Inter_400Regular", textAlign: "center" },
  addPaymentBtn: { flexDirection: "row", alignItems: "center", gap: 7, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, borderWidth: 1, marginTop: 6 },
  addPaymentText: { fontSize: 12, fontFamily: "Inter_500Medium" },
});

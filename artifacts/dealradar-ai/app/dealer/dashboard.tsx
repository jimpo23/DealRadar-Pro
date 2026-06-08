import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";

const LEAD_PRICE = 10;
const TRIAL_DAYS_REMAINING = 22;
const TRIAL_TOTAL = 30;
const TOTAL_LEADS = 147;
const TRIAL_VALUE = TOTAL_LEADS * LEAD_PRICE;

const LEAD_STATS = [
  { icon: "phone", label: "Calls", value: 14, change: "+3 this week", color: "#00CFFF" },
  { icon: "message-square", label: "Messages", value: 31, change: "+8 this week", color: "#00E676" },
  { icon: "dollar-sign", label: "Financing", value: 6, change: "+1 this week", color: "#F5C518" },
  { icon: "calendar", label: "Test Drives", value: 9, change: "+2 this week", color: "#FF9500" },
  { icon: "external-link", label: "Web Clicks", value: 87, change: "+22 this week", color: "#A855F7" },
];

const RECENT_LEADS = [
  { type: "phone", label: "Phone Call", car: "2020 Toyota RAV4 XLE", time: "2h ago" },
  { type: "dollar-sign", label: "Financing Request", car: "2016 Toyota Camry LE", time: "4h ago" },
  { type: "calendar", label: "Test Drive", car: "2019 Honda Accord Sport", time: "Yesterday" },
  { type: "message-square", label: "Direct Message", car: "2021 Hyundai Elantra SE", time: "Yesterday" },
  { type: "external-link", label: "Website Click", car: "2018 Subaru Outback 2.5i", time: "2 days ago" },
  { type: "phone", label: "Phone Call", car: "2019 Mazda CX-5 Sport", time: "2 days ago" },
  { type: "message-square", label: "Direct Message", car: "2020 Honda CR-V EX", time: "3 days ago" },
];

const INVENTORY = [
  { name: "2020 Toyota RAV4 XLE", price: "$26,500", views: 142, leads: 7 },
  { name: "2016 Toyota Camry LE", price: "$13,499", views: 213, leads: 12 },
  { name: "2019 Honda Accord Sport", price: "$21,900", views: 98, leads: 4 },
  { name: "2021 Hyundai Elantra SE", price: "$18,900", views: 77, leads: 3 },
  { name: "2018 Subaru Outback 2.5i", price: "$23,800", views: 34, leads: 1 },
];

const INVOICES = [
  { month: "May 2026", leads: 0, amount: "$0.00", status: "Free Trial", paid: true },
  { month: "Apr 2026", leads: 0, amount: "$0.00", status: "Free Trial", paid: true },
];

const FUTURE_INVOICE = { month: "Jun 2026", leads: TOTAL_LEADS, amount: `$${(TOTAL_LEADS * LEAD_PRICE).toLocaleString()}.00`, status: "Trial Ends Jun 22", paid: false };

const NOTIFICATIONS = [
  { icon: "phone", label: "New Phone Call", body: "Buyer called about 2020 Toyota RAV4 XLE", time: "2h ago", read: false, color: "#00CFFF" },
  { icon: "dollar-sign", label: "Financing Request", body: "Buyer requested financing for 2016 Camry LE", time: "4h ago", read: false, color: "#F5C518" },
  { icon: "calendar", label: "Test Drive Booked", body: "Test drive scheduled for 2019 Honda Accord", time: "Yesterday", read: true, color: "#FF9500" },
  { icon: "message-square", label: "Direct Message", body: "\"Is the Elantra still available?\"", time: "Yesterday", read: true, color: "#00E676" },
  { icon: "trending-up", label: "Weekly Summary", body: "36 new leads this week — your best week yet!", time: "3 days ago", read: true, color: "#A855F7" },
];

const LEAD_ICON_COLORS: Record<string, string> = {
  "phone": "#00CFFF",
  "message-square": "#00E676",
  "dollar-sign": "#F5C518",
  "calendar": "#FF9500",
  "external-link": "#A855F7",
};

const VERIFIED_LEAD_TYPES = [
  { icon: "phone", label: "Phone Call" },
  { icon: "message-square", label: "Direct Message" },
  { icon: "dollar-sign", label: "Financing Request" },
  { icon: "calendar", label: "Test Drive Booking" },
  { icon: "external-link", label: "Website Click" },
];

const ANALYTICS_WEEKLY = [
  { day: "Mon", leads: 18 },
  { day: "Tue", leads: 24 },
  { day: "Wed", leads: 31 },
  { day: "Thu", leads: 27 },
  { day: "Fri", leads: 36 },
  { day: "Sat", leads: 22 },
  { day: "Sun", leads: 14 },
];
const ANALYTICS_MAX = Math.max(...ANALYTICS_WEEKLY.map((d) => d.leads));

export default function DealerDashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"leads" | "analytics" | "inventory" | "billing">("leads");
  const [showNotifications, setShowNotifications] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;
  const trialPct = (TRIAL_DAYS_REMAINING / TRIAL_TOTAL) * 100;
  const unreadCount = NOTIFICATIONS.filter((n) => !n.read).length;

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
        <TouchableOpacity
          onPress={() => setShowNotifications(true)}
          style={[styles.bellBtn, { backgroundColor: colors.secondary }]}
        >
          <Feather name="bell" size={17} color={colors.foreground} />
          {unreadCount > 0 && (
            <View style={styles.bellBadge}>
              <Text style={styles.bellBadgeText}>{unreadCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: botPad + 40 }}>

        {/* Trial status banner */}
        <View style={[styles.trialBanner, { backgroundColor: "#00E67612", borderBottomColor: "#00E67630" }]}>
          <View style={styles.trialTopRow}>
            <MaterialCommunityIcons name="gift-outline" size={16} color="#00E676" />
            <Text style={[styles.trialTitle, { color: "#00E676" }]}>Free Trial Active</Text>
            <Text style={[styles.trialDays, { color: colors.mutedForeground }]}>
              {TRIAL_DAYS_REMAINING} of {TRIAL_TOTAL} days remaining
            </Text>
          </View>
          <View style={[styles.trialBar, { backgroundColor: colors.muted }]}>
            <View style={[styles.trialBarFill, { width: `${trialPct}%` as any, backgroundColor: "#00E676" }]} />
          </View>
          <Text style={[styles.trialSub, { color: colors.mutedForeground }]}>
            You've saved{" "}
            <Text style={{ color: "#00E676", fontFamily: "Inter_700Bold" }}>${TRIAL_VALUE.toLocaleString()}</Text>
            {" "}in lead credits · <Text style={{ color: colors.foreground, fontFamily: "Inter_500Medium" }}>{TOTAL_LEADS} verified leads</Text> × $10 each
          </Text>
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
                <Text style={[styles.statValue, { color: colors.primary }]}>{TOTAL_LEADS}</Text>
                <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Total Leads</Text>
                <Text style={[styles.statChange, { color: colors.primary }]}>+36 this week</Text>
              </View>
            </View>
          </View>

          {/* Tabs */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={[styles.tabRow, { backgroundColor: colors.muted }]}>
              {(["leads", "analytics", "inventory", "billing"] as const).map((tab) => (
                <TouchableOpacity
                  key={tab}
                  onPress={() => setActiveTab(tab)}
                  style={[
                    styles.tab,
                    activeTab === tab && { backgroundColor: colors.card },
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
          </ScrollView>

          {/* ── LEADS TAB ── */}
          {activeTab === "leads" && (
            <View style={[styles.tableCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.tableTitleRow}>
                <Text style={[styles.tableTitle, { color: colors.foreground }]}>Recent Leads</Text>
                <View style={[styles.pricePill, { backgroundColor: colors.primary + "15", borderColor: colors.primary + "30" }]}>
                  <Text style={[styles.pricePillText, { color: colors.primary }]}>$10 / verified lead</Text>
                </View>
              </View>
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
                    <Text style={[styles.leadValue, { color: colors.mutedForeground }]}>($10 after trial)</Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* ── ANALYTICS TAB ── */}
          {activeTab === "analytics" && (
            <View style={{ gap: 12 }}>
              {/* Weekly bar chart */}
              <View style={[styles.tableCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.tableTitle, { color: colors.foreground }]}>Lead Activity — This Week</Text>
                <View style={styles.chartArea}>
                  {ANALYTICS_WEEKLY.map((d) => {
                    const barH = Math.max(4, (d.leads / ANALYTICS_MAX) * 80);
                    return (
                      <View key={d.day} style={styles.chartCol}>
                        <Text style={[styles.chartNum, { color: colors.mutedForeground }]}>{d.leads}</Text>
                        <View style={[styles.chartBarBg, { backgroundColor: colors.muted }]}>
                          <View style={[styles.chartBar, { height: barH, backgroundColor: colors.primary }]} />
                        </View>
                        <Text style={[styles.chartDay, { color: colors.mutedForeground }]}>{d.day}</Text>
                      </View>
                    );
                  })}
                </View>
              </View>

              {/* Lead type breakdown */}
              <View style={[styles.tableCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.tableTitle, { color: colors.foreground }]}>Lead Type Breakdown</Text>
                {LEAD_STATS.map((s, i) => {
                  const pct = Math.round((s.value / TOTAL_LEADS) * 100);
                  return (
                    <View
                      key={s.label}
                      style={[styles.breakdownRow, { borderBottomColor: colors.border }, i === LEAD_STATS.length - 1 && { borderBottomWidth: 0 }]}
                    >
                      <View style={[styles.breakdownDot, { backgroundColor: s.color }]} />
                      <Text style={[styles.breakdownLabel, { color: colors.foreground, flex: 1 }]}>{s.label}</Text>
                      <View style={[styles.progressBg, { backgroundColor: colors.muted }]}>
                        <View style={[styles.progressFill, { width: `${pct}%` as any, backgroundColor: s.color }]} />
                      </View>
                      <Text style={[styles.breakdownPct, { color: colors.mutedForeground }]}>{pct}%</Text>
                    </View>
                  );
                })}
              </View>

              {/* Top performing listings */}
              <View style={[styles.tableCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.tableTitle, { color: colors.foreground }]}>Top Listings by Leads</Text>
                {INVENTORY.sort((a, b) => b.leads - a.leads).map((car, i) => (
                  <View
                    key={i}
                    style={[styles.topListingRow, { borderBottomColor: colors.border }, i === INVENTORY.length - 1 && { borderBottomWidth: 0 }]}
                  >
                    <Text style={[styles.rankNum, { color: colors.mutedForeground }]}>#{i + 1}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.carName, { color: colors.foreground }]} numberOfLines={1}>{car.name}</Text>
                      <Text style={[styles.carPrice, { color: colors.mutedForeground }]}>{car.views} views</Text>
                    </View>
                    <View style={[styles.leadCountBadge, { backgroundColor: colors.primary + "18" }]}>
                      <Feather name="zap" size={10} color={colors.primary} />
                      <Text style={[styles.leadCountText, { color: colors.primary }]}>{car.leads} leads</Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* ── INVENTORY TAB ── */}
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

          {/* ── BILLING TAB ── */}
          {activeTab === "billing" && (
            <View style={{ gap: 12 }}>

              {/* Flat pricing callout */}
              <View style={[styles.flatRateCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={[styles.flatRateIconBox, { backgroundColor: colors.primary + "18" }]}>
                  <Text style={[styles.flatRateAmount, { color: colors.primary }]}>$10</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.flatRateTitle, { color: colors.foreground }]}>Flat $10 per verified lead</Text>
                  <Text style={[styles.flatRateSub, { color: colors.mutedForeground }]}>
                    Same rate for every lead type — calls, messages, financing, test drives, and website clicks.
                  </Text>
                </View>
              </View>

              {/* What counts as a verified lead */}
              <View style={[styles.tableCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.tableTitle, { color: colors.foreground }]}>Verified Lead Types</Text>
                {VERIFIED_LEAD_TYPES.map((lt, i) => (
                  <View
                    key={lt.label}
                    style={[
                      styles.leadRow,
                      { borderBottomColor: colors.border },
                      i === VERIFIED_LEAD_TYPES.length - 1 && { borderBottomWidth: 0 },
                    ]}
                  >
                    <View style={[styles.leadIconBox, { backgroundColor: LEAD_ICON_COLORS[lt.icon] + "18" }]}>
                      <Feather name={lt.icon as never} size={14} color={LEAD_ICON_COLORS[lt.icon]} />
                    </View>
                    <Text style={[styles.billingLabel, { color: colors.foreground, flex: 1 }]}>{lt.label}</Text>
                    <Text style={[styles.billingPrice, { color: colors.primary }]}>$10</Text>
                  </View>
                ))}
              </View>

              {/* Monthly invoices */}
              <View style={[styles.tableCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.tableTitle, { color: colors.foreground }]}>Monthly Invoices</Text>

                {/* Projected invoice (current trial) */}
                <View style={[styles.invoiceRow, { borderBottomColor: colors.border }]}>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                      <Text style={[styles.invoiceMonth, { color: colors.foreground }]}>{FUTURE_INVOICE.month}</Text>
                      <View style={[styles.trialInvoiceBadge, { backgroundColor: "#00E67618" }]}>
                        <Text style={styles.trialInvoiceBadgeText}>Trial ends Jun 22</Text>
                      </View>
                    </View>
                    <Text style={[styles.invoiceLeads, { color: colors.mutedForeground }]}>
                      {FUTURE_INVOICE.leads} leads × $10 = {FUTURE_INVOICE.amount}
                    </Text>
                    <Text style={[styles.invoiceLeads, { color: "#00E676", marginTop: 2 }]}>
                      Waived during trial — $0.00 due
                    </Text>
                  </View>
                  <View style={[styles.invoiceStatusBadge, { backgroundColor: "#00E67618" }]}>
                    <Text style={[styles.invoiceStatusText, { color: "#00E676" }]}>Free Trial</Text>
                  </View>
                </View>

                {INVOICES.map((inv, i) => (
                  <View
                    key={inv.month}
                    style={[
                      styles.invoiceRow,
                      { borderBottomColor: colors.border },
                      i === INVOICES.length - 1 && { borderBottomWidth: 0 },
                    ]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.invoiceMonth, { color: colors.foreground }]}>{inv.month}</Text>
                      <Text style={[styles.invoiceLeads, { color: colors.mutedForeground }]}>{inv.amount} · {inv.status}</Text>
                    </View>
                    <View style={[styles.invoiceStatusBadge, { backgroundColor: "#00E67618" }]}>
                      <Feather name="check-circle" size={10} color="#00E676" />
                      <Text style={[styles.invoiceStatusText, { color: "#00E676" }]}>Paid</Text>
                    </View>
                  </View>
                ))}
              </View>

              {/* Info note */}
              <View style={[styles.billingNote, { backgroundColor: "#00CFFF12", borderColor: "#00CFFF30" }]}>
                <Feather name="info" size={14} color="#00CFFF" />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.billingNoteTitle, { color: "#00CFFF" }]}>No contracts or minimums</Text>
                  <Text style={[styles.billingNoteBody, { color: colors.mutedForeground }]}>
                    Invoices are generated monthly. You only pay for leads you receive. No monthly fees or hidden charges.
                  </Text>
                </View>
              </View>

              {/* Trial savings summary */}
              <View style={[styles.trialValueCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.trialValueLabel, { color: colors.mutedForeground }]}>Total lead credits saved this trial</Text>
                <Text style={[styles.trialValueAmount, { color: "#00E676" }]}>${TRIAL_VALUE.toLocaleString()}</Text>
                <Text style={[styles.trialValueSub, { color: colors.mutedForeground }]}>
                  {TOTAL_LEADS} leads × $10 flat rate · {TRIAL_DAYS_REMAINING} days remaining
                </Text>
                <TouchableOpacity
                  style={[styles.addPaymentBtn, { borderColor: colors.border, backgroundColor: colors.muted }]}
                >
                  <Feather name="credit-card" size={14} color={colors.mutedForeground} />
                  <Text style={[styles.addPaymentText, { color: colors.mutedForeground }]}>Add Payment Method (optional — needed after trial)</Text>
                </TouchableOpacity>
              </View>

            </View>
          )}

        </View>
      </ScrollView>

      {/* Notifications modal */}
      <Modal
        visible={showNotifications}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowNotifications(false)}
      >
        <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>Notifications</Text>
            <TouchableOpacity onPress={() => setShowNotifications(false)}>
              <Feather name="x" size={22} color={colors.foreground} />
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={{ padding: 16, gap: 8 }}>
            {NOTIFICATIONS.map((n, i) => (
              <View
                key={i}
                style={[
                  styles.notifCard,
                  {
                    backgroundColor: n.read ? colors.card : colors.primary + "0A",
                    borderColor: n.read ? colors.border : colors.primary + "30",
                  },
                ]}
              >
                <View style={[styles.notifIcon, { backgroundColor: n.color + "18" }]}>
                  <Feather name={n.icon as never} size={16} color={n.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.notifTopRow}>
                    <Text style={[styles.notifLabel, { color: colors.foreground }]}>{n.label}</Text>
                    {!n.read && <View style={[styles.unreadDot, { backgroundColor: colors.primary }]} />}
                  </View>
                  <Text style={[styles.notifBody, { color: colors.mutedForeground }]}>{n.body}</Text>
                  <Text style={[styles.notifTime, { color: colors.mutedForeground }]}>{n.time}</Text>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>
      </Modal>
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
    gap: 10,
  },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 17, fontFamily: "Inter_700Bold" },
  headerSub: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 1 },
  verifiedBadge: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  verifiedText: { fontSize: 11, fontFamily: "Inter_700Bold", color: "#00CFFF" },
  bellBtn: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  bellBadge: { position: "absolute", top: 4, right: 4, width: 14, height: 14, borderRadius: 7, backgroundColor: "#FF3B5C", alignItems: "center", justifyContent: "center" },
  bellBadgeText: { fontSize: 8, fontFamily: "Inter_700Bold", color: "#FFFFFF" },

  trialBanner: { padding: 16, borderBottomWidth: 1, gap: 8 },
  trialTopRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  trialTitle: { fontSize: 14, fontFamily: "Inter_700Bold", flex: 1 },
  trialDays: { fontSize: 12, fontFamily: "Inter_500Medium" },
  trialBar: { height: 4, borderRadius: 2 },
  trialBarFill: { height: 4, borderRadius: 2 },
  trialSub: { fontSize: 12, fontFamily: "Inter_400Regular" },

  sectionTitle: { fontSize: 16, fontFamily: "Inter_700Bold", marginBottom: 2 },
  sectionSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginBottom: 10 },

  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  statCard: { width: "47%", borderRadius: 14, borderWidth: 1, padding: 12, gap: 4 },
  statIconBox: { width: 34, height: 34, borderRadius: 9, alignItems: "center", justifyContent: "center", marginBottom: 4 },
  statValue: { fontSize: 26, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },
  statChange: { fontSize: 11, fontFamily: "Inter_500Medium" },

  tabRow: { flexDirection: "row", borderRadius: 12, padding: 3, gap: 2 },
  tab: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: 10 },
  tabText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },

  tableCard: { borderRadius: 14, borderWidth: 1, overflow: "hidden" },
  tableTitleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 14, paddingBottom: 10 },
  tableTitle: { fontSize: 14, fontFamily: "Inter_700Bold", padding: 14, paddingBottom: 10 },
  pricePill: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 20, borderWidth: 1 },
  pricePillText: { fontSize: 11, fontFamily: "Inter_700Bold" },

  leadRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 14, paddingVertical: 11, borderBottomWidth: 1 },
  leadIconBox: { width: 34, height: 34, borderRadius: 9, alignItems: "center", justifyContent: "center" },
  leadType: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  leadCar: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 1 },
  leadTime: { fontSize: 10, fontFamily: "Inter_400Regular", marginTop: 1 },
  freeBadge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 20 },
  freeBadgeText: { fontSize: 9, fontFamily: "Inter_700Bold", color: "#00E676" },
  leadValue: { fontSize: 9, fontFamily: "Inter_400Regular" },

  /* Analytics */
  chartArea: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", paddingHorizontal: 14, paddingBottom: 14, gap: 6 },
  chartCol: { flex: 1, alignItems: "center", gap: 4 },
  chartNum: { fontSize: 9, fontFamily: "Inter_500Medium" },
  chartBarBg: { width: "100%", height: 80, borderRadius: 4, justifyContent: "flex-end" },
  chartBar: { width: "100%", borderRadius: 4 },
  chartDay: { fontSize: 9, fontFamily: "Inter_400Regular" },
  breakdownRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 14, paddingVertical: 10, borderBottomWidth: 1 },
  breakdownDot: { width: 8, height: 8, borderRadius: 4 },
  breakdownLabel: { fontSize: 12, fontFamily: "Inter_400Regular" },
  progressBg: { width: 80, height: 6, borderRadius: 3, overflow: "hidden" },
  progressFill: { height: 6, borderRadius: 3 },
  breakdownPct: { fontSize: 11, fontFamily: "Inter_600SemiBold", width: 28, textAlign: "right" },
  topListingRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 14, paddingVertical: 10, borderBottomWidth: 1 },
  rankNum: { fontSize: 12, fontFamily: "Inter_700Bold", width: 20 },
  leadCountBadge: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 20 },
  leadCountText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },

  /* Inventory */
  inventoryHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 14, paddingBottom: 10 },
  uploadBtn: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, borderWidth: 1 },
  uploadBtnText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  inventoryRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 14, paddingVertical: 11, borderBottomWidth: 1 },
  carIconBox: { width: 34, height: 34, borderRadius: 9, alignItems: "center", justifyContent: "center" },
  carName: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  carPrice: { fontSize: 12, fontFamily: "Inter_700Bold", marginTop: 2 },
  metricRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  metricText: { fontSize: 10, fontFamily: "Inter_400Regular" },

  /* Billing */
  flatRateCard: { flexDirection: "row", alignItems: "center", gap: 14, padding: 16, borderRadius: 14, borderWidth: 1 },
  flatRateIconBox: { width: 56, height: 56, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  flatRateAmount: { fontSize: 22, fontFamily: "Inter_700Bold" },
  flatRateTitle: { fontSize: 14, fontFamily: "Inter_700Bold", marginBottom: 4 },
  flatRateSub: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 17 },
  billingLabel: { fontSize: 13, fontFamily: "Inter_400Regular" },
  billingPrice: { fontSize: 14, fontFamily: "Inter_700Bold" },

  invoiceRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: 1 },
  invoiceMonth: { fontSize: 13, fontFamily: "Inter_600SemiBold", marginBottom: 3 },
  invoiceLeads: { fontSize: 11, fontFamily: "Inter_400Regular" },
  trialInvoiceBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 10 },
  trialInvoiceBadgeText: { fontSize: 9, fontFamily: "Inter_600SemiBold", color: "#00E676" },
  invoiceStatusBadge: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 20 },
  invoiceStatusText: { fontSize: 10, fontFamily: "Inter_700Bold" },

  billingNote: { flexDirection: "row", gap: 10, padding: 14, borderRadius: 14, borderWidth: 1, alignItems: "flex-start" },
  billingNoteTitle: { fontSize: 13, fontFamily: "Inter_700Bold", marginBottom: 3 },
  billingNoteBody: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 17 },

  trialValueCard: { borderRadius: 14, borderWidth: 1, padding: 16, alignItems: "center", gap: 6 },
  trialValueLabel: { fontSize: 12, fontFamily: "Inter_400Regular" },
  trialValueAmount: { fontSize: 36, fontFamily: "Inter_700Bold" },
  trialValueSub: { fontSize: 12, fontFamily: "Inter_400Regular", textAlign: "center" },
  addPaymentBtn: { flexDirection: "row", alignItems: "center", gap: 7, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, borderWidth: 1, marginTop: 6 },
  addPaymentText: { fontSize: 11, fontFamily: "Inter_500Medium", textAlign: "center" },

  /* Notifications modal */
  modalContainer: { flex: 1 },
  modalHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 16, paddingTop: 20, borderBottomWidth: 1 },
  modalTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  notifCard: { flexDirection: "row", alignItems: "flex-start", gap: 12, padding: 14, borderRadius: 14, borderWidth: 1, marginBottom: 8 },
  notifIcon: { width: 38, height: 38, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  notifTopRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 3 },
  notifLabel: { fontSize: 13, fontFamily: "Inter_600SemiBold", flex: 1 },
  unreadDot: { width: 7, height: 7, borderRadius: 4 },
  notifBody: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 17, marginBottom: 4 },
  notifTime: { fontSize: 10, fontFamily: "Inter_400Regular" },
});

import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import DealScoreBadge from "@/components/DealScoreBadge";
import { Car, formatMileage, formatPrice, getDealColor, getScoreColor, useCars } from "@/context/CarContext";
import { useColors } from "@/hooks/useColors";
import {
  ChatMessage,
  QUICK_PROMPTS,
  THINKING_MESSAGES,
  generateResponse,
  parseQuery,
} from "@/utils/aiChat";

// ─── Negotiation Helpers ───────────────────────────────────────────────────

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
  const color = getScoreColor(score);
  return (
    <View style={{ marginBottom: 10 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 4 }}>
        <Text style={{ color: colors.mutedForeground, fontSize: 12, fontFamily: "Inter_400Regular" }}>{label}</Text>
        <Text style={{ color, fontSize: 12, fontFamily: "Inter_700Bold" }}>{score}/100</Text>
      </View>
      <View style={{ height: 4, borderRadius: 2, backgroundColor: colors.muted }}>
        <View style={{ width: `${score}%`, height: 4, borderRadius: 2, backgroundColor: color }} />
      </View>
    </View>
  );
}

// ─── Chat Car Card ──────────────────────────────────────────────────────────

function ChatCarCard({ car, colors }: { car: Car; colors: any }) {
  const savings = car.marketValue - car.price;
  const catColors: Record<string, string> = {
    Economy: "#00E676", Luxury: "#00CFFF", Sports: "#F5C518", Exotic: "#FF9500",
  };
  const catColor = catColors[car.vehicleCategory] ?? colors.primary;
  return (
    <View style={[chatCardStyles.card, { backgroundColor: colors.background, borderColor: colors.border }]}>
      <View style={chatCardStyles.topRow}>
        <View style={{ flex: 1 }}>
          <Text style={[chatCardStyles.name, { color: colors.foreground }]} numberOfLines={1}>
            {car.year} {car.make} {car.model} {car.trim}
          </Text>
          <View style={chatCardStyles.badges}>
            <View style={[chatCardStyles.catBadge, { backgroundColor: catColor + "20" }]}>
              <Text style={[chatCardStyles.catText, { color: catColor }]}>{car.vehicleCategory}</Text>
            </View>
            {car.verified && (
              <View style={[chatCardStyles.catBadge, { backgroundColor: "#00CFFF18" }]}>
                <MaterialCommunityIcons name="shield-check" size={9} color="#00CFFF" />
                <Text style={[chatCardStyles.catText, { color: "#00CFFF" }]}>Verified</Text>
              </View>
            )}
          </View>
        </View>
        <DealScoreBadge score={car.dealScore} size="sm" />
      </View>
      <View style={chatCardStyles.bottomRow}>
        <Text style={[chatCardStyles.price, { color: colors.primary }]}>{formatPrice(car.price)}</Text>
        {savings > 0 && (
          <Text style={[chatCardStyles.savings, { color: "#00E676" }]}>↓ {formatPrice(savings)} below market</Text>
        )}
        <Text style={[chatCardStyles.meta, { color: colors.mutedForeground }]}>
          {formatMileage(car.mileage)} · {car.city}, {car.state}
        </Text>
      </View>
    </View>
  );
}

const chatCardStyles = StyleSheet.create({
  card: { borderRadius: 12, borderWidth: 1, padding: 12, marginBottom: 6 },
  topRow: { flexDirection: "row", alignItems: "flex-start", gap: 8, marginBottom: 8 },
  name: { fontSize: 13, fontFamily: "Inter_700Bold", marginBottom: 4 },
  badges: { flexDirection: "row", gap: 4, flexWrap: "wrap" },
  catBadge: { flexDirection: "row", alignItems: "center", gap: 3, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 10 },
  catText: { fontSize: 9, fontFamily: "Inter_700Bold" },
  bottomRow: { gap: 2 },
  price: { fontSize: 15, fontFamily: "Inter_700Bold" },
  savings: { fontSize: 10, fontFamily: "Inter_600SemiBold" },
  meta: { fontSize: 10, fontFamily: "Inter_400Regular" },
});

// ─── Chat bubble ────────────────────────────────────────────────────────────

function MessageBubble({
  msg,
  colors,
  onSuggestion,
}: {
  msg: ChatMessage;
  colors: any;
  onSuggestion: (text: string) => void;
}) {
  const isUser = msg.role === "user";
  return (
    <View style={[bubbleStyles.row, isUser && bubbleStyles.rowUser]}>
      {!isUser && (
        <View style={[bubbleStyles.avatar, { backgroundColor: colors.primary + "20" }]}>
          <MaterialCommunityIcons name="robot-outline" size={16} color={colors.primary} />
        </View>
      )}
      <View style={[bubbleStyles.wrap, { maxWidth: isUser ? "78%" : "90%" }]}>
        <View
          style={[
            bubbleStyles.bubble,
            {
              backgroundColor: isUser ? colors.primary : colors.card,
              borderColor: isUser ? colors.primary : colors.border,
            },
          ]}
        >
          <Text style={[bubbleStyles.text, { color: isUser ? colors.primaryForeground : colors.foreground }]}>
            {msg.text}
          </Text>
        </View>
        {msg.cars && msg.cars.length > 0 && (
          <View style={bubbleStyles.carList}>
            {msg.cars.map((car) => (
              <ChatCarCard key={car.id} car={car} colors={colors} />
            ))}
          </View>
        )}
        {!isUser && msg.suggestions && msg.suggestions.length > 0 && (
          <View style={bubbleStyles.suggestions}>
            {msg.suggestions.map((s, i) => (
              <TouchableOpacity
                key={i}
                onPress={() => onSuggestion(s)}
                style={[bubbleStyles.suggestionChip, { backgroundColor: colors.muted, borderColor: colors.primary + "40" }]}
                activeOpacity={0.7}
              >
                <Feather name="zap" size={9} color={colors.primary} />
                <Text style={[bubbleStyles.suggestionText, { color: colors.foreground }]}>{s}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>
    </View>
  );
}

const bubbleStyles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "flex-start", gap: 8, marginBottom: 16 },
  rowUser: { flexDirection: "row-reverse" },
  avatar: { width: 30, height: 30, borderRadius: 10, alignItems: "center", justifyContent: "center", marginTop: 2 },
  wrap: { gap: 6 },
  bubble: { borderRadius: 16, borderWidth: 1, padding: 12 },
  text: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 20 },
  carList: { gap: 4 },
  suggestions: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  suggestionChip: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 16, borderWidth: 1 },
  suggestionText: { fontSize: 11, fontFamily: "Inter_400Regular" },
});

// ─── Main Screen ────────────────────────────────────────────────────────────

export default function AIScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { allCars } = useCars();
  const [mode, setMode] = useState<"chat" | "negotiate">("chat");

  // Chat state
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [thinkingMsg, setThinkingMsg] = useState(THINKING_MESSAGES[0]);
  const scrollRef = useRef<ScrollView>(null);

  // Negotiate state
  const [selected, setSelected] = useState<Car | null>(null);
  const [copied, setCopied] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  const pkg = selected ? generateNegotiationPackage(selected) : null;

  useEffect(() => {
    if (messages.length === 0) {
      const welcome: ChatMessage = {
        id: "welcome",
        role: "assistant",
        text: "Hi! I'm your AI car assistant. I can help you find any vehicle — Corvettes, Porsches, Teslas, exotic supercars, reliable daily drivers, or anything in between.\n\nAsk me anything: \"Find me a cheap Corvette\", \"Best car under $25k\", \"Lambo maintenance cost\", or \"Help me negotiate.\"",
        suggestions: QUICK_PROMPTS.slice(0, 3),
        timestamp: new Date(),
      };
      setMessages([welcome]);
    }
  }, []);

  function clearChat() {
    const welcome: ChatMessage = {
      id: "welcome-" + Date.now(),
      role: "assistant",
      text: "Chat cleared! Ask me anything — car recommendations, deal explanations, cost comparisons, or help negotiating.",
      suggestions: QUICK_PROMPTS.slice(0, 3),
      timestamp: new Date(),
    };
    setMessages([welcome]);
  }

  async function sendMessage(text: string) {
    if (!text.trim() || thinking) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      text: text.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setThinkingMsg(THINKING_MESSAGES[Math.floor(Math.random() * THINKING_MESSAGES.length)]);
    setThinking(true);

    setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 100);

    const delay = 700 + Math.random() * 800;
    await new Promise((r) => setTimeout(r, delay));

    setMessages((prev) => {
      const history = prev;
      const parsed = parseQuery(text, history);
      const result = generateResponse(parsed, allCars, history);

      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        text: result.text,
        cars: result.cars,
        suggestions: result.suggestions,
        timestamp: new Date(),
      };
      return [...prev, aiMsg];
    });

    setThinking(false);

    setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 200);
  }

  async function handleCopy() {
    if (!pkg) return;
    await Clipboard.setStringAsync(pkg.message);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 12, borderBottomColor: colors.border }]}>
        <View style={styles.titleRow}>
          <MaterialCommunityIcons name="robot-outline" size={22} color={colors.primary} />
          <Text style={[styles.title, { color: colors.foreground }]}>
            AI <Text style={{ color: colors.primary }}>Assistant</Text>
          </Text>
          {mode === "chat" && messages.length > 1 && (
            <TouchableOpacity
              onPress={clearChat}
              style={[styles.clearBtn, { backgroundColor: colors.muted, borderColor: colors.border }]}
            >
              <Feather name="rotate-ccw" size={12} color={colors.mutedForeground} />
              <Text style={[styles.clearBtnText, { color: colors.mutedForeground }]}>Clear</Text>
            </TouchableOpacity>
          )}
        </View>
        {/* Mode toggle */}
        <View style={[styles.modeRow, { backgroundColor: colors.muted }]}>
          <TouchableOpacity
            onPress={() => setMode("chat")}
            style={[styles.modeTab, mode === "chat" && { backgroundColor: colors.card }]}
          >
            <Feather name="message-circle" size={13} color={mode === "chat" ? colors.primary : colors.mutedForeground} />
            <Text style={[styles.modeText, { color: mode === "chat" ? colors.foreground : colors.mutedForeground }]}>
              AI Chat
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setMode("negotiate")}
            style={[styles.modeTab, mode === "negotiate" && { backgroundColor: colors.card }]}
          >
            <Feather name="trending-down" size={13} color={mode === "negotiate" ? colors.primary : colors.mutedForeground} />
            <Text style={[styles.modeText, { color: mode === "negotiate" ? colors.foreground : colors.mutedForeground }]}>
              Negotiate
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ─── CHAT MODE ───────────────────────────────────────────────────────── */}
      {mode === "chat" && (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          keyboardVerticalOffset={0}
        >
          <ScrollView
            ref={scrollRef}
            style={{ flex: 1 }}
            contentContainerStyle={[styles.chatContent, { paddingBottom: botPad + 20 }]}
            showsVerticalScrollIndicator={false}
          >
            {messages.map((msg) => (
              <MessageBubble
                key={msg.id}
                msg={msg}
                colors={colors}
                onSuggestion={(s) => sendMessage(s)}
              />
            ))}

            {thinking && (
              <View style={[bubbleStyles.row]}>
                <View style={[bubbleStyles.avatar, { backgroundColor: colors.primary + "20" }]}>
                  <MaterialCommunityIcons name="robot-outline" size={16} color={colors.primary} />
                </View>
                <View style={[styles.thinkingBubble, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <ActivityIndicator size="small" color={colors.primary} />
                  <Text style={[styles.thinkingText, { color: colors.mutedForeground }]}>{thinkingMsg}</Text>
                </View>
              </View>
            )}
          </ScrollView>

          {/* Quick prompts (shown when empty) */}
          {messages.length <= 1 && !thinking && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.quickPrompts}
            >
              {QUICK_PROMPTS.map((p, i) => (
                <TouchableOpacity
                  key={i}
                  onPress={() => sendMessage(p)}
                  style={[styles.quickPrompt, { backgroundColor: colors.muted, borderColor: colors.border }]}
                >
                  <Feather name="zap" size={10} color={colors.primary} />
                  <Text style={[styles.quickPromptText, { color: colors.foreground }]}>{p}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}

          {/* Input bar */}
          <View style={[styles.inputBar, { backgroundColor: colors.card, borderTopColor: colors.border, paddingBottom: botPad + 8 }]}>
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder="Ask about any car, brand, or budget..."
              placeholderTextColor={colors.mutedForeground}
              style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
              multiline
              returnKeyType="send"
              onSubmitEditing={() => sendMessage(input)}
            />
            <TouchableOpacity
              onPress={() => sendMessage(input)}
              disabled={!input.trim() || thinking}
              style={[
                styles.sendBtn,
                { backgroundColor: input.trim() && !thinking ? colors.primary : colors.muted },
              ]}
            >
              <Feather
                name="send"
                size={16}
                color={input.trim() && !thinking ? colors.primaryForeground : colors.mutedForeground}
              />
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      )}

      {/* ─── NEGOTIATE MODE ──────────────────────────────────────────────────── */}
      {mode === "negotiate" && (
        <>
          {!selected ? (
            <FlatList
              data={allCars}
              keyExtractor={(c) => c.id}
              contentContainerStyle={[styles.carList, { paddingBottom: botPad + 100 }]}
              ListHeaderComponent={
                <Text style={[styles.negSubtitle, { color: colors.mutedForeground }]}>
                  Select any vehicle to get your personalized deal strategy, suggested offer, and a ready-to-send message.
                </Text>
              }
              renderItem={({ item }) => {
                const catColors: Record<string, string> = {
                  Economy: "#00E676", Luxury: "#00CFFF", Sports: "#F5C518", Exotic: "#FF9500",
                };
                const catColor = catColors[item.vehicleCategory] ?? colors.primary;
                return (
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
                      <View style={{ flexDirection: "row", gap: 6, marginTop: 6 }}>
                        <View style={[styles.dealLabelBadge, { backgroundColor: getDealColor(item.dealLabel) + "20" }]}>
                          <Text style={[styles.dealLabelText, { color: getDealColor(item.dealLabel) }]}>{item.dealLabel}</Text>
                        </View>
                        <View style={[styles.dealLabelBadge, { backgroundColor: catColor + "20" }]}>
                          <Text style={[styles.dealLabelText, { color: catColor }]}>{item.vehicleCategory}</Text>
                        </View>
                      </View>
                    </View>
                    <View style={styles.carPickerRight}>
                      <DealScoreBadge score={item.dealScore} size="sm" />
                      <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
                    </View>
                  </TouchableOpacity>
                );
              }}
            />
          ) : (
            <ScrollView contentContainerStyle={[styles.analysisContent, { paddingBottom: botPad + 100 }]}>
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
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 10 },
  title: { fontSize: 20, fontFamily: "Inter_700Bold", flex: 1 },
  clearBtn: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, borderWidth: 1 },
  clearBtnText: { fontSize: 11, fontFamily: "Inter_500Medium" },
  modeRow: { flexDirection: "row", borderRadius: 12, padding: 3, gap: 2 },
  modeTab: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 8, borderRadius: 10 },
  modeText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },

  // Chat
  chatContent: { padding: 16, paddingBottom: 20 },
  thinkingBubble: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 16, borderWidth: 1 },
  thinkingText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  quickPrompts: { paddingHorizontal: 16, paddingVertical: 10, gap: 8 },
  quickPrompt: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  quickPromptText: { fontSize: 12, fontFamily: "Inter_400Regular", maxWidth: 200 },
  inputBar: { flexDirection: "row", gap: 8, paddingHorizontal: 16, paddingTop: 10, borderTopWidth: 1 },
  input: { flex: 1, borderRadius: 14, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, fontFamily: "Inter_400Regular", maxHeight: 100 },
  sendBtn: { width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center", alignSelf: "flex-end" },

  // Negotiate
  carList: { padding: 16, gap: 10 },
  negSubtitle: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 19, marginBottom: 12 },
  carPickerCard: { flexDirection: "row", alignItems: "center", padding: 14, borderRadius: 14, borderWidth: 1, gap: 12 },
  carPickerName: { fontSize: 14, fontFamily: "Inter_700Bold" },
  carPickerSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  dealLabelBadge: { alignSelf: "flex-start", paddingHorizontal: 8, paddingVertical: 2, borderRadius: 20 },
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

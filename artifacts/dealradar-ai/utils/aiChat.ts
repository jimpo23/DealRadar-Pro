import { Car, VehicleCategory } from "@/context/CarContext";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  cars?: Car[];
  suggestions?: string[];
  timestamp: Date;
}

export interface ParsedQuery {
  intent:
    | "search"
    | "maintenance"
    | "insurance"
    | "recommend"
    | "negotiate"
    | "alert"
    | "compare"
    | "explain"
    | "alternatives"
    | "general";
  make?: string;
  model?: string;
  maxPrice?: number;
  minPrice?: number;
  category?: VehicleCategory;
  isStudentQuery?: boolean;
  isFamilyQuery?: boolean;
  isSpeedQuery?: boolean;
  isReliabilityQuery?: boolean;
  isCheap?: boolean;
  isFollowUp?: boolean;
  rawText: string;
}

export interface ConversationContext {
  lastMentionedCars: Car[];
  lastMake?: string;
  lastModel?: string;
  lastCategory?: VehicleCategory;
  lastMaxPrice?: number;
}

const MAKE_ALIASES: Record<string, string> = {
  toyota: "Toyota",
  honda: "Honda",
  nissan: "Nissan",
  ford: "Ford",
  chevy: "Chevrolet",
  chevrolet: "Chevrolet",
  bmw: "BMW",
  mercedes: "Mercedes-Benz",
  benz: "Mercedes-Benz",
  porsche: "Porsche",
  tesla: "Tesla",
  ferrari: "Ferrari",
  lamborghini: "Lamborghini",
  lambo: "Lamborghini",
  audi: "Audi",
  dodge: "Dodge",
  lexus: "Lexus",
  mazda: "Mazda",
  subaru: "Subaru",
  hyundai: "Hyundai",
};

const MODEL_ALIASES: Record<string, string> = {
  corvette: "Corvette",
  "911": "911",
  cayenne: "Cayenne",
  "model 3": "Model 3",
  "model s": "Model S",
  "model x": "Model X",
  m3: "M3",
  m4: "M4",
  x5: "X5",
  c300: "C300",
  "is350": "IS 350",
  "is 350": "IS 350",
  hellcat: "Challenger",
  challenger: "Challenger",
  charger: "Charger",
  gt500: "Mustang",
  mustang: "Mustang",
  r8: "R8",
  huracan: "Huracán",
  "huracán": "Huracán",
  "488": "488 GTB",
  "458": "458 Italia",
  camry: "Camry",
  accord: "Accord",
  civic: "Civic",
  altima: "Altima",
  rav4: "RAV4",
  "cr-v": "CR-V",
  crv: "CR-V",
  outback: "Outback",
  equinox: "Equinox",
  elantra: "Elantra",
};

export function extractContext(history: ChatMessage[]): ConversationContext {
  const ctx: ConversationContext = { lastMentionedCars: [] };
  for (let i = history.length - 1; i >= 0; i--) {
    const msg = history[i];
    if (msg.role === "assistant" && msg.cars && msg.cars.length > 0 && ctx.lastMentionedCars.length === 0) {
      ctx.lastMentionedCars = msg.cars;
    }
    if (msg.role === "user" && !ctx.lastMake) {
      const q = msg.text.toLowerCase();
      for (const [alias, canon] of Object.entries(MAKE_ALIASES)) {
        if (q.includes(alias)) { ctx.lastMake = canon; break; }
      }
      for (const [alias, canon] of Object.entries(MODEL_ALIASES)) {
        if (q.includes(alias)) { ctx.lastModel = canon; break; }
      }
      const priceMatch = q.match(/under\s*\$?([\d,k]+)/);
      if (priceMatch) {
        const raw = priceMatch[1];
        ctx.lastMaxPrice = raw.endsWith("k") ? parseInt(raw) * 1000 : parseInt(raw.replace(/,/g, ""));
      }
    }
  }
  return ctx;
}

export function parseQuery(text: string, history: ChatMessage[] = []): ParsedQuery {
  const q = text.toLowerCase();
  const ctx = extractContext(history);

  const isFollowUp =
    /^(that one|the first|the second|the third|it|this one|the top|number \d|#\d|those|them|tell me more|what about|how about|and the|and that|which one|the cheapest one|the best one)/.test(q) ||
    (q.split(" ").length <= 4 && history.length > 2);

  let intent: ParsedQuery["intent"] = "search";

  if (/\bvs\b|versus|compare|difference between|better|which is better|side by side/.test(q)) intent = "compare";
  else if (/why.*deal|why.*good|why.*bad|explain.*score|is (it|this) (over|under)priced|worth it|good deal|bad deal|overpriced|underpriced/.test(q)) intent = "explain";
  else if (/cheaper|less expensive|alternative|other option|something else|similar but|budget option|what else/.test(q)) intent = "alternatives";
  else if (/mainten|repair|upkeep|ownership cost|running cost/.test(q)) intent = "maintenance";
  else if (/insur|insure|coverage|premium/.test(q)) intent = "insurance";
  else if (/first car|beginner|new driver|student|college|daily driver/.test(q)) intent = "recommend";
  else if (/negoti|offer|lowball|price match|counter/.test(q)) intent = "negotiate";
  else if (/alert|notify|watch|track price|price drop|rare/.test(q)) intent = "alert";

  let make: string | undefined;
  for (const [alias, canonical] of Object.entries(MAKE_ALIASES)) {
    if (q.includes(alias)) { make = canonical; break; }
  }

  let model: string | undefined;
  for (const [alias, canonical] of Object.entries(MODEL_ALIASES)) {
    if (q.includes(alias)) { model = canonical; break; }
  }

  if (model === "Corvette" && !make) make = "Chevrolet";
  if (model === "Mustang" && !make) make = "Ford";
  if (model === "Challenger" && !make) make = "Dodge";
  if (model === "911" && !make) make = "Porsche";
  if ((model === "Model 3" || model === "Model S") && !make) make = "Tesla";
  if (model === "M3" && !make) make = "BMW";
  if (model === "R8" && !make) make = "Audi";
  if ((model === "Huracán" || model === "488 GTB" || model === "458 Italia") && !make) {
    make = model === "Huracán" ? "Lamborghini" : "Ferrari";
  }

  if (isFollowUp && !make && ctx.lastMake) make = ctx.lastMake;
  if (isFollowUp && !model && ctx.lastModel) model = ctx.lastModel;

  let maxPrice: number | undefined;
  const underMatch = q.match(/under\s*\$?([\d,k]+)/);
  const belowMatch = q.match(/below\s*\$?([\d,k]+)/);
  const maxMatch = q.match(/(?:max|budget|up to)\s*\$?([\d,k]+)/);
  const ltMatch = q.match(/less than\s*\$?([\d,k]+)/);
  const raw = underMatch?.[1] ?? belowMatch?.[1] ?? maxMatch?.[1] ?? ltMatch?.[1];
  if (raw) {
    maxPrice = raw.endsWith("k")
      ? parseInt(raw) * 1000
      : parseInt(raw.replace(/,/g, ""));
  }
  if (!maxPrice && /\bcheap\b/.test(q)) maxPrice = 20000;
  if (!maxPrice && /\baffordable\b/.test(q)) maxPrice = 25000;
  if (!maxPrice && /\bbudget\b/.test(q) && !raw) maxPrice = 20000;

  let category: VehicleCategory | undefined;
  if (/exotic|supercar|hypercar|ferrari|lamborghini|mclaren/.test(q)) category = "Exotic";
  else if (/luxury|premium|high.end/.test(q)) category = "Luxury";
  else if (/sport|fast|performance|speed|track|racing/.test(q)) category = "Sports";
  else if (/economy|cheap|affordable|fuel.efficient|mpg/.test(q)) category = "Economy";

  return {
    intent,
    make,
    model,
    maxPrice,
    category,
    isStudentQuery: /student|college|first car|beginner|young driver/.test(q),
    isFamilyQuery: /family|kids|suv|safe|minivan/.test(q),
    isSpeedQuery: /fast|speed|0.60|quarter|track|performance/.test(q),
    isReliabilityQuery: /reliable|reliability|dependable|long.lasting|high mileage/.test(q),
    isCheap: /cheap|bargain|steal/.test(q),
    isFollowUp,
    rawText: text,
  };
}

function formatPrice(n: number): string {
  return `$${n.toLocaleString()}`;
}

const MAINTENANCE_COSTS: Record<string, string> = {
  Toyota: "$400–$550/yr",
  Honda: "$400–$550/yr",
  Mazda: "$430–$580/yr",
  Nissan: "$450–$600/yr",
  Hyundai: "$450–$600/yr",
  Subaru: "$500–$700/yr",
  Ford: "$550–$750/yr",
  Chevrolet: "$550–$750/yr",
  Dodge: "$600–$850/yr",
  Lexus: "$600–$800/yr",
  "Tesla": "$350–$500/yr (no oil changes)",
  BMW: "$1,100–$1,700/yr",
  "Mercedes-Benz": "$1,100–$1,700/yr",
  Audi: "$1,000–$1,500/yr",
  Porsche: "$1,400–$2,200/yr",
  Lamborghini: "$3,500–$7,000/yr",
  Ferrari: "$4,000–$8,000/yr",
};

const INSURANCE_COSTS: Record<VehicleCategory, string> = {
  Economy: "$95–$160/mo",
  Luxury: "$180–$320/mo",
  Sports: "$160–$280/mo",
  Exotic: "$400–$900/mo",
};

export function generateResponse(
  parsed: ParsedQuery,
  allCars: Car[],
  history: ChatMessage[] = []
): { text: string; cars: Car[]; suggestions: string[] } {
  const { intent, make, model, maxPrice, category, rawText } = parsed;
  const ctx = extractContext(history);

  // ─── Compare intent ───────────────────────────────────────────────────────
  if (intent === "compare") {
    return handleCompare(rawText, parsed, allCars, ctx);
  }

  // ─── Explain deal intent ──────────────────────────────────────────────────
  if (intent === "explain") {
    const car = ctx.lastMentionedCars[0] ?? filterCars(allCars, parsed)[0];
    if (car) return handleExplain(car, allCars);
    return {
      text: "Ask me about a specific car and I'll break down exactly why it's a good or bad deal — price vs market, mileage, history, and days on the lot.",
      cars: [],
      suggestions: ["Show me the best deals", "Find me a cheap Corvette", "Explain overpriced listings"],
    };
  }

  // ─── Cheaper alternatives intent ──────────────────────────────────────────
  if (intent === "alternatives") {
    const refCar = ctx.lastMentionedCars[0];
    if (refCar) return handleAlternatives(refCar, allCars);
    const cars = [...allCars].sort((a, b) => b.dealScore - a.dealScore).slice(0, 4);
    return {
      text: "Here are the best deals across all categories right now:",
      cars,
      suggestions: ["Show me economy cars", "Best under $25k", "Reliable first car"],
    };
  }

  // ─── Maintenance intent ───────────────────────────────────────────────────
  if (intent === "maintenance") {
    const targetMake = make;
    const costStr = targetMake
      ? (MAINTENANCE_COSTS[targetMake] ?? "$500–$900/yr")
      : "$400–$1,200/yr depending on brand";
    const cars = filterCars(allCars, parsed).slice(0, 3);
    const text = targetMake
      ? `${targetMake} vehicles typically cost ${costStr} to maintain. ${getMakeReliabilityNote(targetMake)} ${getMaintenanceTips(targetMake)}`
      : `Maintenance costs vary widely by brand:\n\n• Economy (Toyota, Honda): $400–$550/yr\n• American (Ford, Dodge): $550–$800/yr\n• Luxury (BMW, Mercedes): $1,100–$1,700/yr\n• Tesla: $350–$500/yr (no engine oil)\n• Exotic (Ferrari, Lamborghini): $4,000–$8,000+/yr\n\nToyota and Honda consistently rank lowest for 10-year ownership costs.`;
    return {
      text,
      cars,
      suggestions: [
        "Show me low-maintenance cars",
        `Estimate insurance for a ${targetMake ?? "sports car"}`,
        "Help me negotiate",
      ],
    };
  }

  // ─── Insurance intent ─────────────────────────────────────────────────────
  if (intent === "insurance") {
    const cat = category ?? (make ? getCategoryForMake(make) : undefined);
    const range = cat ? INSURANCE_COSTS[cat] : "$95–$900/mo depending on model";
    const cars = filterCars(allCars, parsed).slice(0, 3);
    const text = make
      ? `Insurance for a ${make} typically runs ${range}. ${getInsuranceTips(make, cat)}`
      : `Insurance estimates by vehicle type:\n\n• Economy cars: $95–$160/mo\n• Sports cars: $160–$280/mo\n• Luxury: $180–$320/mo\n• Exotic/supercar: $400–$900/mo\n\nYour age, driving record, and ZIP code heavily affect the final rate. Sports cars and exotics require specialty coverage.`;
    return {
      text,
      cars,
      suggestions: ["Show me cheapest to insure", "Estimate maintenance costs", "Find me a good deal"],
    };
  }

  // ─── Student / first car ──────────────────────────────────────────────────
  if (parsed.isStudentQuery || intent === "recommend") {
    const cars = allCars
      .filter((c) => c.vehicleCategory === "Economy" && c.accidents === 0 && c.titleStatus === "Clean")
      .sort((a, b) => b.dealScore - a.dealScore)
      .slice(0, 4);
    const top3 = cars.slice(0, 3);
    const text = `For a reliable first car, I focus on 3 things: clean accident history, proven reliability, and low ownership cost. Here are my top picks right now:\n\n${top3.map((c, i) => `${i + 1}. ${c.year} ${c.make} ${c.model} — ${formatPrice(c.price)} (Score ${c.dealScore}/100)`).join("\n")}\n\nToyota and Honda rank #1 for 10-year reliability. Budget $400–$550/yr for maintenance + $95–$160/mo for insurance. I'd start with the highest-score option.`;
    return {
      text,
      cars,
      suggestions: ["Why is #1 a good deal?", "Estimate insurance for a Honda", "Help me negotiate"],
    };
  }

  // ─── Speed / performance ──────────────────────────────────────────────────
  if (parsed.isSpeedQuery && !make) {
    const budgetCap = maxPrice ?? 100000;
    const cars = allCars
      .filter((c) => (c.vehicleCategory === "Sports" || c.vehicleCategory === "Exotic") && c.price <= budgetCap)
      .sort((a, b) => b.dealScore - a.dealScore)
      .slice(0, 4);
    const text = `For maximum performance${maxPrice ? ` under ${formatPrice(maxPrice)}` : ""}, here are the standouts:\n\nCorvette C7 — 460hp V8, 0–60 in 3.7 sec. The Mustang Shelby GT500 hits 760hp. Dodge Challenger SRT Hellcat: 707hp, 0–60 in 3.4 sec.\n\nFor under $25k the 2015 Mustang EcoBoost (310hp) is your best value. For $40k+, the C7 Corvette is unbeatable — supercar performance at half the European price.`;
    return {
      text,
      cars,
      suggestions: ["Find me a Corvette", "Compare Corvette vs Mustang", "Insurance on a sports car"],
    };
  }

  // ─── Reliability query ────────────────────────────────────────────────────
  if (parsed.isReliabilityQuery && !make) {
    const cars = allCars
      .filter((c) => ["Toyota", "Honda", "Mazda", "Lexus"].includes(c.make) && c.accidents === 0)
      .sort((a, b) => b.dealScore - a.dealScore)
      .slice(0, 4);
    const text = `Based on 10-year ownership data, here's the reliability ranking:\n\n🥇 Toyota — #1 consistently, lowest cost per mile\n🥈 Honda — legendary engines, 200k+ miles routine\n🥉 Mazda — underrated gem, Toyota-level reliability\n🏅 Lexus — Toyota mechanicals with luxury finish\n\nAll four brands average $400–$600/yr maintenance and rarely need unplanned repairs in the first 100k miles.`;
    return {
      text,
      cars,
      suggestions: ["Show me reliable cars under $20k", "Toyota vs Honda comparison", "Estimate ownership cost"],
    };
  }

  // ─── Negotiate intent ─────────────────────────────────────────────────────
  if (intent === "negotiate") {
    const cars = filterCars(allCars, parsed).slice(0, 3);
    const refCar = ctx.lastMentionedCars[0];
    const carContext = refCar ? `For the ${refCar.year} ${refCar.make} ${refCar.model}, I'd open at ${formatPrice(Math.round(refCar.price * 0.92 / 100) * 100)} — about 8% below asking. The market value is ${formatPrice(refCar.marketValue)}, ${refCar.price > refCar.marketValue ? `and it's listed ${formatPrice(refCar.price - refCar.marketValue)} above that, giving you strong leverage.` : "so it's already competitive."}\n\n` : "";
    const text = `${carContext}Key negotiation principles:\n\n• Listings over 30 days = 5–10% room to move\n• Reference the market value gap in your opening\n• Pre-approved financing gives you power — dealers profit on financing\n• Overpriced listings (red score) have the most room\n• Always walk away once — dealers often call back\n\nSwitch to the "Negotiate" tab for a personalized strategy + ready-to-send dealer message.`;
    return {
      text,
      cars,
      suggestions: ["Open Negotiation Tool", "Find overpriced cars", `What's fair for a ${make ?? "Corvette"}`],
    };
  }

  // ─── General follow-up with context ──────────────────────────────────────
  if (parsed.isFollowUp && ctx.lastMentionedCars.length > 0) {
    const car = ctx.lastMentionedCars[0];
    return handleExplain(car, allCars);
  }

  // ─── Search intent (default) ──────────────────────────────────────────────
  let matched = filterCars(allCars, parsed);

  if (matched.length === 0 && make) {
    matched = allCars.filter((c) => c.make === make).sort((a, b) => b.dealScore - a.dealScore);
  }

  matched = matched.slice(0, 5);

  const text = buildSearchResponse(parsed, matched, allCars);

  const suggestions: string[] = [];
  if (matched.length > 0) suggestions.push(`Why is the top pick a good deal?`);
  if (make) suggestions.push(`${make} maintenance cost`);
  if (matched.length > 0 && matched[0].price > 30000) suggestions.push(`Show me cheaper alternatives`);
  if (!suggestions.includes("Show me cheaper alternatives")) suggestions.push(`Best deal under $${maxPrice ? Math.round(maxPrice * 0.8 / 1000) * 1 + "0k" : "25k"}`);
  suggestions.push("Help me negotiate on this");

  return { text, cars: matched, suggestions: suggestions.slice(0, 3) };
}

function handleCompare(
  rawText: string,
  parsed: ParsedQuery,
  allCars: Car[],
  ctx: ConversationContext
): { text: string; cars: Car[]; suggestions: string[] } {
  const q = rawText.toLowerCase();

  const mentionedMakes: string[] = [];
  for (const [alias, canon] of Object.entries(MAKE_ALIASES)) {
    if (q.includes(alias) && !mentionedMakes.includes(canon)) mentionedMakes.push(canon);
  }
  const mentionedModels: string[] = [];
  for (const [alias, canon] of Object.entries(MODEL_ALIASES)) {
    if (q.includes(alias) && !mentionedModels.includes(canon)) mentionedModels.push(canon);
  }

  let carA: Car | undefined;
  let carB: Car | undefined;

  if (mentionedModels.length >= 2) {
    carA = allCars.find((c) => c.model.toLowerCase().includes(mentionedModels[0].toLowerCase()));
    carB = allCars.find((c) => c.model.toLowerCase().includes(mentionedModels[1].toLowerCase()));
  } else if (mentionedMakes.length >= 2) {
    carA = allCars.filter((c) => c.make === mentionedMakes[0]).sort((a, b) => b.dealScore - a.dealScore)[0];
    carB = allCars.filter((c) => c.make === mentionedMakes[1]).sort((a, b) => b.dealScore - a.dealScore)[0];
  } else if (ctx.lastMentionedCars.length >= 2) {
    [carA, carB] = ctx.lastMentionedCars;
  } else if (mentionedMakes.length === 1) {
    carA = allCars.filter((c) => c.make === mentionedMakes[0]).sort((a, b) => b.dealScore - a.dealScore)[0];
    carB = ctx.lastMentionedCars.find((c) => c.make !== mentionedMakes[0]);
  }

  if (!carA || !carB) {
    if (mentionedMakes.includes("Toyota") && mentionedMakes.includes("Honda")) {
      const text = `Toyota vs Honda — the classic debate:\n\n🔵 Toyota: Camry, RAV4, Corolla. Industry-leading reliability, lowest unplanned repair rate. Ideal for 150k+ mile ownership.\n\n🔴 Honda: Accord, Civic, CR-V. Slightly sportier feel, excellent fuel efficiency. Accord is one of the best-value sedans ever made.\n\nBoth average $400–$550/yr maintenance. Resale: Toyota edges Honda by ~3–5% on average. For pure reliability, Toyota wins. For driving dynamics, Honda.\n\nI'd pick Toyota if you keep cars 10+ years. Honda if you trade every 5–7.`;
      const cars = allCars.filter((c) => ["Toyota", "Honda"].includes(c.make)).sort((a, b) => b.dealScore - a.dealScore).slice(0, 4);
      return { text, cars, suggestions: ["Show me just Toyotas", "Show me just Hondas", "Best under $20k"] };
    }
    return {
      text: `Tell me which two cars you'd like to compare — for example "Corvette vs Mustang" or "BMW vs Mercedes" — and I'll break them down side by side.`,
      cars: ctx.lastMentionedCars.slice(0, 3),
      suggestions: ["Corvette vs Mustang", "BMW vs Lexus", "Toyota vs Honda reliability"],
    };
  }

  const priceDiff = Math.abs(carA.price - carB.price);
  const cheaper = carA.price < carB.price ? carA : carB;
  const pricier = carA.price < carB.price ? carB : carA;
  const betterScore = carA.dealScore > carB.dealScore ? carA : carB;
  const worseScore = carA.dealScore > carB.dealScore ? carB : carA;
  const savingsA = carA.marketValue - carA.price;
  const savingsB = carB.marketValue - carB.price;

  const text = `Head-to-head comparison:\n\n📊 Deal Score\n• ${carA.year} ${carA.make} ${carA.model}: ${carA.dealScore}/100 (${carA.dealLabel})\n• ${carB.year} ${carB.make} ${carB.model}: ${carB.dealScore}/100 (${carB.dealLabel})\n→ ${betterScore.make} ${betterScore.model} wins on deal score\n\n💰 Price\n• ${carA.make} ${carA.model}: ${formatPrice(carA.price)}${savingsA > 0 ? ` (${formatPrice(savingsA)} below market)` : ""}\n• ${carB.make} ${carB.model}: ${formatPrice(carB.price)}${savingsB > 0 ? ` (${formatPrice(savingsB)} below market)` : ""}\n→ ${cheaper.make} ${cheaper.model} is ${formatPrice(priceDiff)} cheaper\n\n📍 Details\n• ${carA.make} ${carA.model}: ${carA.mileage.toLocaleString()} mi · ${carA.accidents === 0 ? "Clean history" : `${carA.accidents} accident(s)`}\n• ${carB.make} ${carB.model}: ${carB.mileage.toLocaleString()} mi · ${carB.accidents === 0 ? "Clean history" : `${carB.accidents} accident(s)`}\n\n✅ My pick: ${betterScore.make} ${betterScore.model} — better deal score${betterScore.id === cheaper.id ? " and lower price" : `${betterScore.price <= pricier.price + 3000 ? ", comparable price" : ""}`}. ${getMakeNote(betterScore.make).split(".")[0]}.`;

  return {
    text,
    cars: [carA, carB],
    suggestions: [
      `Explain why ${betterScore.make} ${betterScore.model} scores ${betterScore.dealScore}`,
      `Show me cheaper alternatives to ${pricier.make}`,
      "Help me negotiate on the winner",
    ],
  };
}

function handleExplain(car: Car, allCars: Car[]): { text: string; cars: Car[]; suggestions: string[] } {
  const marketDiff = car.price - car.marketValue;
  const overpriced = marketDiff > 0;
  const savings = Math.abs(marketDiff);

  const scoreBreakdown: string[] = [];
  if (!overpriced) {
    scoreBreakdown.push(`✅ Price: Listed ${formatPrice(savings)} below market value — that's real money saved`);
  } else {
    scoreBreakdown.push(`⚠️ Price: Listed ${formatPrice(savings)} above market value — there's room to negotiate`);
  }
  if (car.mileage < 40000) scoreBreakdown.push(`✅ Mileage: Only ${car.mileage.toLocaleString()} miles — well below average`);
  else if (car.mileage < 80000) scoreBreakdown.push(`🟡 Mileage: ${car.mileage.toLocaleString()} miles — average range, still solid`);
  else scoreBreakdown.push(`⚠️ Mileage: ${car.mileage.toLocaleString()} miles — higher miles, factor into offer`);

  if (car.accidents === 0) scoreBreakdown.push(`✅ History: No accidents reported — clean Carfax`);
  else scoreBreakdown.push(`⚠️ History: ${car.accidents} accident(s) reported — impacts resale and potentially reliability`);

  if (car.titleStatus === "Clean") scoreBreakdown.push(`✅ Title: Clean — no salvage, flood, or lemon history`);
  else scoreBreakdown.push(`🔴 Title: ${car.titleStatus} — avoid or negotiate heavily`);

  if (car.daysListed > 30) scoreBreakdown.push(`🟡 Days listed: ${car.daysListed} days — seller likely motivated to deal`);
  else scoreBreakdown.push(`✅ Fresh listing: ${car.daysListed} days on market`);

  if (car.dealerRating > 0) {
    scoreBreakdown.push(car.dealerRating >= 4.5 ? `✅ Dealer: ${car.dealerRating}/5 — highly rated` : `🟡 Dealer: ${car.dealerRating}/5 — read reviews before visiting`);
  }

  const verdict = car.dealScore >= 80 ? `At ${car.dealScore}/100, this is a genuinely strong buy. ${!overpriced ? "The below-market price combined with clean history makes it one of the best listings in this category." : ""}` :
    car.dealScore >= 65 ? `A ${car.dealScore}/100 score means this is a solid, fair deal — not a steal, but no red flags either.` :
    car.dealScore >= 50 ? `The ${car.dealScore}/100 score reflects some concerns — negotiate hard before committing.` :
    `At ${car.dealScore}/100, this listing needs scrutiny. ${overpriced ? "It's overpriced vs market, " : ""}${car.accidents > 0 ? "has accident history, " : ""}${car.mileage > 100000 ? "and carries high mileage." : ""}`;

  const text = `Here's the full breakdown on the ${car.year} ${car.make} ${car.model}:\n\n${scoreBreakdown.join("\n")}\n\n${verdict}`;

  const alternatives = allCars
    .filter((c) => c.vehicleCategory === car.vehicleCategory && c.id !== car.id && c.price < car.price)
    .sort((a, b) => b.dealScore - a.dealScore)
    .slice(0, 2);

  return {
    text,
    cars: [car, ...alternatives],
    suggestions: [
      overpriced ? `How much should I offer for this?` : `Is there anything even better?`,
      `Show me similar cars under ${formatPrice(Math.round(car.price * 0.85 / 1000) * 1000)}`,
      "Help me negotiate on this",
    ],
  };
}

function handleAlternatives(refCar: Car, allCars: Car[]): { text: string; cars: Car[]; suggestions: string[] } {
  const targetPrice = refCar.price * 0.82;
  const alternatives = allCars
    .filter((c) => c.id !== refCar.id && c.price < refCar.price && c.dealScore >= 60)
    .sort((a, b) => {
      const sameCategory = (a.vehicleCategory === refCar.vehicleCategory ? 1 : 0) - (b.vehicleCategory === refCar.vehicleCategory ? 1 : 0);
      if (sameCategory !== 0) return -sameCategory;
      return b.dealScore - a.dealScore;
    })
    .slice(0, 4);

  if (alternatives.length === 0) {
    return {
      text: `The ${refCar.year} ${refCar.make} ${refCar.model} at ${formatPrice(refCar.price)} is already one of the more affordable options in its class. The listings below are the best nearby alternatives across all categories.`,
      cars: allCars.filter((c) => c.id !== refCar.id).sort((a, b) => b.dealScore - a.dealScore).slice(0, 4),
      suggestions: ["Show me economy cars", "Best deal under $20k", "Help me negotiate"],
    };
  }

  const savings = refCar.price - alternatives[0].price;
  const text = `Compared to the ${refCar.year} ${refCar.make} ${refCar.model} at ${formatPrice(refCar.price)}, here are better-value alternatives:\n\nThe top pick saves you ${formatPrice(savings)} — that's real money you keep. I've ranked them by deal score so the best value is first. ${alternatives[0].vehicleCategory === refCar.vehicleCategory ? `Same ${refCar.vehicleCategory} category` : `Different category but strong deals`} with deal scores of ${alternatives.map((c) => c.dealScore).join(", ")}.`;

  return {
    text,
    cars: alternatives,
    suggestions: [
      `Why is ${alternatives[0].make} ${alternatives[0].model} a good deal?`,
      `Compare ${alternatives[0].make} vs ${refCar.make}`,
      "Help me negotiate on the top pick",
    ],
  };
}

function filterCars(allCars: Car[], parsed: ParsedQuery): Car[] {
  let result = [...allCars];
  if (parsed.make) result = result.filter((c) => c.make === parsed.make);
  if (parsed.model) result = result.filter((c) => c.model.toLowerCase().includes(parsed.model!.toLowerCase()));
  if (parsed.maxPrice) result = result.filter((c) => c.price <= parsed.maxPrice!);
  if (parsed.minPrice) result = result.filter((c) => c.price >= parsed.minPrice!);
  if (parsed.category) result = result.filter((c) => c.vehicleCategory === parsed.category);
  return result.sort((a, b) => {
    if (parsed.isCheap) return a.price - b.price;
    return b.dealScore - a.dealScore;
  });
}

function buildSearchResponse(parsed: ParsedQuery, matched: Car[], allCars: Car[]): string {
  const { make, model, maxPrice, rawText } = parsed;

  if (matched.length === 0) {
    return make
      ? `No ${make}${model ? ` ${model}` : ""} listings found${maxPrice ? ` under ${formatPrice(maxPrice)}` : ""}. These are rare in this market right now — I'd set a price alert so DealRadar notifies you the moment one appears. Want me to show you the closest alternatives instead?`
      : `No exact matches for "${rawText}". Try something like "reliable cars under $20k" or "luxury sedan under $50k" and I'll find the best options.`;
  }

  const top = matched[0];
  const savings = top.marketValue - top.price;
  const isSavings = savings > 0;

  if (make && model) {
    return `Found ${matched.length} ${make} ${model}${matched.length > 1 ? "s" : ""}${maxPrice ? ` under ${formatPrice(maxPrice)}` : ""}. Best deal: ${top.year} ${top.trim} at ${formatPrice(top.price)}${isSavings ? ` — ${formatPrice(savings)} below market value` : ""}. Score: ${top.dealScore}/100 (${top.dealLabel}). ${getMakeNote(make)} ${getCarClassNote(top)}`;
  }

  if (make) {
    return `Found ${matched.length} ${make}${matched.length > 1 ? "s" : ""}${maxPrice ? ` under ${formatPrice(maxPrice)}` : ""}. Top pick: ${top.year} ${top.model} ${top.trim} at ${formatPrice(top.price)}${isSavings ? ` (${formatPrice(savings)} below market)` : ""}. ${getMakeNote(make)} ${getCarClassNote(top)}`;
  }

  if (maxPrice) {
    return `Found ${matched.length} car${matched.length > 1 ? "s" : ""} under ${formatPrice(maxPrice)}. Best deal: ${top.year} ${top.make} ${top.model} at ${formatPrice(top.price)} — Score ${top.dealScore}/100. ${isSavings ? `It's ${formatPrice(savings)} below market — a strong buy.` : "Priced at market with no major red flags."}`;
  }

  return `Here are my top picks right now. Leading: ${top.year} ${top.make} ${top.model} ${top.trim} at ${formatPrice(top.price)} — Score ${top.dealScore}/100. ${getCarClassNote(top)}`;
}

function getMakeNote(make: string): string {
  const notes: Record<string, string> = {
    Chevrolet: "The Corvette is America's best performance bargain — supercar speed at half the European price.",
    Porsche: "Porsches hold value exceptionally well. A maintained Porsche commands respect on the road and at resale.",
    Tesla: "Tesla ownership means no oil changes, minimal brake wear, and remote software updates. Factor in fuel savings.",
    BMW: "BMW maintenance is higher than average — budget $1,100–$1,700/yr. Consider an extended warranty on older models.",
    "Mercedes-Benz": "Mercedes pairs luxury with solid reliability on newer models. Factor in $1,100–$1,700/yr for maintenance.",
    Ferrari: "Ferrari ownership is a lifestyle — budget $4,000–$8,000/yr for maintenance and $400–$900/mo for specialty insurance.",
    Lamborghini: "Lambo running costs are serious — $3,500–$7,000/yr maintenance, specialty tires at $1,500–$2,500 per set.",
    Audi: "Audi delivers a refined driving experience. Maintenance runs $1,000–$1,500/yr — less than BMW but still notable.",
    Dodge: "The Hellcat is a street-legal muscle car. Insurance will be higher — expect $200–$280/mo.",
    Lexus: "Lexus pairs Toyota reliability with luxury — $600–$800/yr maintenance, far below European luxury brands.",
    Ford: "Mustangs have a massive enthusiast community — parts are affordable and mechanics familiar with the platform.",
    Toyota: "Toyota leads JD Power reliability surveys year after year. Lowest 10-year ownership cost of any mainstream brand.",
    Honda: "Honda's reliability is legendary. Accords and Civics regularly hit 200,000+ miles with routine maintenance.",
  };
  return notes[make] ?? "";
}

function getCarClassNote(car: Car): string {
  if (car.vehicleCategory === "Exotic") return "This is an exotic — plan for specialty insurance, track tires, and dedicated service.";
  if (car.vehicleCategory === "Sports") return "Great performance choice — balance the thrill with slightly higher insurance costs.";
  if (car.vehicleCategory === "Luxury") return "Luxury ownership means higher maintenance offset by a premium driving experience.";
  return "A practical, reliable choice for everyday use.";
}

function getMakeReliabilityNote(make: string): string {
  if (["Toyota", "Honda", "Mazda"].includes(make)) return `${make} consistently ranks in the top 3 for long-term reliability.`;
  if (["BMW", "Mercedes-Benz", "Audi"].includes(make)) return `${make} offers a premium experience but ranks below average for reliability in years 3–7.`;
  if (make === "Tesla") return "Tesla ranks high for drivetrain reliability, but some build quality issues are documented on older models.";
  if (make === "Ferrari" || make === "Lamborghini") return `${make} requires factory-trained technicians. Never skip a service interval.`;
  return `${make} has average to slightly above-average reliability ratings.`;
}

function getMaintenanceTips(make: string): string {
  if (["Ferrari", "Lamborghini"].includes(make)) return "Annual services alone cost $2,000–$4,000. Factor in cam belt replacement every 30k miles.";
  if (make === "BMW") return "Avoid deferred maintenance — BMW repairs compound quickly. An independent specialist cuts dealer labor rates by 30–40%.";
  if (make === "Porsche") return "Porsche engines are reliable if maintained. Biggest cost: annual service at ~$800–$1,200 per visit.";
  if (make === "Tesla") return "Tesla's biggest advantage: no oil changes, no transmission fluid, minimal brake wear from regenerative braking.";
  return "Stick to the manufacturer service schedule and you'll stay in the lower range of that estimate.";
}

function getInsuranceTips(make: string, category?: VehicleCategory): string {
  if (category === "Exotic") return `${make} requires agreed-value specialty insurance — standard policies won't fully cover exotics. Expect $400–$900+/mo.`;
  if (category === "Sports") return `Sports cars carry a 20–40% insurance surcharge vs. economy cars. Shop multiple carriers — Progressive and State Farm tend to be competitive.`;
  if (category === "Luxury") return `Luxury vehicles cost more to repair, so insurers charge more. Consider a higher deductible to offset the premium.`;
  return "Your driving record and ZIP code matter more than the car — a clean record saves 20–30%.";
}

function getCategoryForMake(make: string): VehicleCategory {
  if (["Ferrari", "Lamborghini"].includes(make)) return "Exotic";
  if (["BMW", "Mercedes-Benz", "Audi", "Lexus", "Tesla", "Porsche"].includes(make)) return "Luxury";
  if (["Chevrolet", "Ford", "Dodge"].includes(make)) return "Sports";
  return "Economy";
}

export const QUICK_PROMPTS = [
  "Find me a cheap Corvette",
  "Best Porsche under $80k",
  "Reliable first car for college",
  "Fastest car under $25k",
  "Compare Corvette vs Mustang",
  "Tesla vs BMW cost comparison",
  "Best luxury car under $40k",
  "Why is the top deal good?",
  "Cheaper alternatives to a Porsche",
  "Lamborghini maintenance cost",
];

export const THINKING_MESSAGES = [
  "Analyzing listings...",
  "Scanning market data...",
  "Comparing deals...",
  "Checking price history...",
  "Running deal score...",
  "Searching inventory...",
];

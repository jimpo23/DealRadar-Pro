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
  intent: "search" | "maintenance" | "insurance" | "recommend" | "negotiate" | "alert" | "general";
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
  rawText: string;
}

const MAKE_ALIASES: Record<string, string> = {
  toyota: "Toyota", honda: "Honda", nissan: "Nissan", ford: "Ford",
  chevy: "Chevrolet", chevrolet: "Chevrolet", bmw: "BMW",
  mercedes: "Mercedes-Benz", benz: "Mercedes-Benz", porsche: "Porsche",
  tesla: "Tesla", ferrari: "Ferrari", lamborghini: "Lamborghini",
  lambo: "Lamborghini", audi: "Audi", dodge: "Dodge", lexus: "Lexus",
  mazda: "Mazda", subaru: "Subaru", hyundai: "Hyundai",
};

const MODEL_ALIASES: Record<string, string> = {
  corvette: "Corvette", "911": "911", cayenne: "Cayenne",
  "model 3": "Model 3", "model s": "Model S", "model x": "Model X",
  m3: "M3", m4: "M4", x5: "X5", c300: "C300",
  "is350": "IS 350", "is 350": "IS 350", "is350": "IS 350",
  hellcat: "Challenger", challenger: "Challenger", charger: "Charger",
  gt500: "Mustang", mustang: "Mustang", r8: "R8",
  huracan: "Huracán", "huracán": "Huracán",
  "488": "488 GTB", "458": "458 Italia", camry: "Camry",
  accord: "Accord", civic: "Civic", altima: "Altima",
  rav4: "RAV4", "cr-v": "CR-V", crv: "CR-V",
  outback: "Outback", equinox: "Equinox", elantra: "Elantra",
};

export function parseQuery(text: string): ParsedQuery {
  const q = text.toLowerCase();

  let intent: ParsedQuery["intent"] = "search";
  if (/mainten|repair|upkeep|ownership cost|running cost/.test(q)) intent = "maintenance";
  else if (/insur|insure|coverage|premium/.test(q)) intent = "insurance";
  else if (/first car|beginner|new driver|student|college|daily driver/.test(q)) intent = "recommend";
  else if (/negoti|offer|lowball|deal|price match|counter/.test(q)) intent = "negotiate";
  else if (/alert|notify|watch|track price|price drop|rare/.test(q)) intent = "alert";
  else if (/compare|vs\b|versus|difference/.test(q)) intent = "search";

  let make: string | undefined;
  for (const [alias, canonical] of Object.entries(MAKE_ALIASES)) {
    if (q.includes(alias)) { make = canonical; break; }
  }

  let model: string | undefined;
  for (const [alias, canonical] of Object.entries(MODEL_ALIASES)) {
    if (q.includes(alias)) { model = canonical; break; }
  }

  // Special case: corvette implies Chevrolet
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

  // Price extraction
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

  // Category detection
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
    rawText: text,
  };
}

function formatPrice(n: number): string {
  return `$${n.toLocaleString()}`;
}

const MAINTENANCE_COSTS: Record<string, string> = {
  Toyota: "$400–$550/yr", Honda: "$400–$550/yr", Mazda: "$430–$580/yr",
  Nissan: "$450–$600/yr", Hyundai: "$450–$600/yr", Subaru: "$500–$700/yr",
  Ford: "$550–$750/yr", Chevrolet: "$550–$750/yr", Dodge: "$600–$850/yr",
  Lexus: "$600–$800/yr", Tesla: "$350–$500/yr (no oil changes)",
  BMW: "$1,100–$1,700/yr", "Mercedes-Benz": "$1,100–$1,700/yr",
  Audi: "$1,000–$1,500/yr", Porsche: "$1,400–$2,200/yr",
  Lamborghini: "$3,500–$7,000/yr", Ferrari: "$4,000–$8,000/yr",
};

const INSURANCE_COSTS: Record<VehicleCategory, string> = {
  Economy: "$95–$160/mo",
  Luxury: "$180–$320/mo",
  Sports: "$160–$280/mo",
  Exotic: "$400–$900/mo",
};

export function generateResponse(
  parsed: ParsedQuery,
  allCars: Car[]
): { text: string; cars: Car[]; suggestions: string[] } {
  const { intent, make, model, maxPrice, category, rawText } = parsed;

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
      suggestions: ["Show me low-maintenance cars", `Estimate insurance for ${targetMake ?? "my car"}`, "Help me negotiate"],
    };
  }

  // ─── Insurance intent ────────────────────────────────────────────────────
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

  // ─── Student / first car recommend ───────────────────────────────────────
  if (parsed.isStudentQuery || intent === "recommend") {
    const cars = allCars
      .filter((c) => c.vehicleCategory === "Economy" && c.accidents === 0 && c.titleStatus === "Clean")
      .sort((a, b) => b.dealScore - a.dealScore)
      .slice(0, 4);
    const text = `For a reliable first car, I look for 3 things: low accident history, proven reliability, and low ownership cost. Here are my top picks right now:\n\n${cars.slice(0, 3).map((c, i) => `${i + 1}. ${c.year} ${c.make} ${c.model} ${c.trim} — ${formatPrice(c.price)} (score ${c.dealScore}/100)`).join("\n")}\n\nToyota and Honda rank #1 for 10-year reliability. Estimated ownership cost: $400–$550/yr maintenance + $95–$160/mo insurance. I'd start with the highest deal score option.`;
    return {
      text,
      cars,
      suggestions: ["Estimate insurance for a Honda", "Compare Toyota vs Honda reliability", "Help me negotiate"],
    };
  }

  // ─── Speed / performance query ────────────────────────────────────────────
  if (parsed.isSpeedQuery && !make) {
    const budgetCap = maxPrice ?? 100000;
    const cars = allCars
      .filter((c) => (c.vehicleCategory === "Sports" || c.vehicleCategory === "Exotic") && c.price <= budgetCap)
      .sort((a, b) => b.dealScore - a.dealScore)
      .slice(0, 4);
    const text = `For maximum performance${maxPrice ? ` under ${formatPrice(maxPrice)}` : ""}, here are the fastest options in our listings:\n\nCorvette C7 does 0–60 in 3.7 sec (460hp V8). Mustang Hellcat and Shelby GT500 sit at 760hp. The Dodge Challenger SRT Hellcat hits 707hp and 0–60 in 3.4 sec.\n\nFor under $25k, the 2015 Mustang EcoBoost (310hp) is your best bet. For $40k+, the C7 Corvette is unbeatable value — supercar performance at half the price.`;
    return { text, cars, suggestions: ["Find me a Corvette", "Estimate insurance for sports cars", "Compare Corvette vs Mustang"] };
  }

  // ─── Negotiate intent ─────────────────────────────────────────────────────
  if (intent === "negotiate") {
    const cars = filterCars(allCars, parsed).slice(0, 3);
    const text = `I can build you a complete negotiation package for any listing — offer price, walk-away price, and a ready-to-send dealer message. Switch to the "Negotiate" tab to select a car and get your personalized strategy.\n\nKey tips:\n• Listings over 30 days are negotiable by 5–10%\n• Reference the market value gap in your opening offer\n• Always get pre-approved financing before you walk in — dealers make money on financing\n• Overpriced listings (red score) have the most room to move`;
    return { text, cars, suggestions: ["Open Negotiation Tool", "Find overpriced cars", "What's a fair offer on a Corvette"] };
  }

  // ─── Search intent (default) ─────────────────────────────────────────────
  let matched = filterCars(allCars, parsed);

  if (matched.length === 0 && make) {
    // Soften filter — remove price cap and try again
    matched = allCars.filter((c) => c.make === make).sort((a, b) => b.dealScore - a.dealScore);
  }

  matched = matched.slice(0, 5);

  const text = buildSearchResponse(parsed, matched, allCars);

  const suggestions: string[] = [];
  if (make) suggestions.push(`Estimate maintenance for a ${make}`);
  if (make) suggestions.push(`Estimate insurance for a ${make}`);
  if (!parsed.isSpeedQuery) suggestions.push("Show me the fastest cars");
  if (!parsed.isStudentQuery) suggestions.push("Best reliable first car");
  suggestions.push("Help me negotiate on a listing");

  return { text, cars: matched, suggestions: suggestions.slice(0, 3) };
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
    const nationwide = make
      ? `No ${make}${model ? ` ${model}` : ""} listings found${maxPrice ? ` under ${formatPrice(maxPrice)}` : ""}. These are rare in this market. I recommend saving a price alert — DealRadar will notify you the moment one hits. In the meantime, expanding to a nationwide search could surface listings in nearby states.`
      : `No exact matches found for "${rawText}". Try a broader search or ask me something like "reliable cars under $20k" or "luxury SUV under $60k."`;
    return nationwide;
  }

  const top = matched[0];
  const savings = top.marketValue - top.price;
  const isSavings = savings > 0;

  if (make && model) {
    return `Found ${matched.length} ${make} ${model} listing${matched.length > 1 ? "s" : ""}${maxPrice ? ` under ${formatPrice(maxPrice)}` : ""}. The best deal is the ${top.year} ${top.make} ${top.model} ${top.trim} at ${formatPrice(top.price)}${isSavings ? ` — that's ${formatPrice(savings)} below market value` : ""}. Deal Score: ${top.dealScore}/100 (${top.dealLabel}). ${getMakeNote(make)} ${getCarClassNote(top)}`;
  }

  if (make) {
    return `Found ${matched.length} ${make} listing${matched.length > 1 ? "s" : ""}${maxPrice ? ` under ${formatPrice(maxPrice)}` : ""}. Top pick: ${top.year} ${top.make} ${top.model} ${top.trim} at ${formatPrice(top.price)}${isSavings ? ` (${formatPrice(savings)} below market)` : ""}. ${getMakeNote(make)} ${getCarClassNote(top)}`;
  }

  if (maxPrice) {
    return `Found ${matched.length} car${matched.length > 1 ? "s" : ""} under ${formatPrice(maxPrice)}. Best deal: ${top.year} ${top.make} ${top.model} at ${formatPrice(top.price)} with a score of ${top.dealScore}/100. ${isSavings ? `It's ${formatPrice(savings)} below market value — a strong buy.` : "Priced at market, with no major red flags."}`;
  }

  return `Here are my top recommendations. Leading the list: ${top.year} ${top.make} ${top.model} ${top.trim} at ${formatPrice(top.price)} — Score ${top.dealScore}/100. ${getCarClassNote(top)}`;
}

function getMakeNote(make: string): string {
  const notes: Record<string, string> = {
    "Chevrolet": "The Corvette is one of America's best performance bargains — supercar capability at a fraction of European exotic prices.",
    "Porsche": "Porsches hold their value exceptionally well. Even with miles, a well-maintained Porsche commands respect on the road and in the resale market.",
    "Tesla": "Tesla ownership means no oil changes, minimal brake wear, and remote software updates. Factor in fuel savings vs. gas cars.",
    "BMW": "BMW maintenance is higher than average — budget $1,100–$1,700/yr. Consider an extended warranty for older models.",
    "Mercedes-Benz": "Mercedes pairs luxury with solid reliability on newer models. Factor in $1,100–$1,700/yr for maintenance.",
    "Ferrari": "Ferrari ownership is a lifestyle — budget $4,000–$8,000/yr for maintenance and $400–$900/mo for specialty insurance.",
    "Lamborghini": "Lamborghini running costs are serious — $3,500–$7,000/yr maintenance, specialty tires at $1,500–$2,500 per set.",
    "Audi": "Audi delivers a refined driving experience. Maintenance runs $1,000–$1,500/yr — less than BMW/Mercedes but notable.",
    "Dodge": "The Hellcat is a tire-shredding, street-legal muscle car. Insurance will be higher — expect $200–$280/mo.",
    "Lexus": "Lexus pairs Toyota reliability with luxury — maintenance is $600–$800/yr, far below European luxury brands.",
    "Ford": "Ford Mustangs have a massive enthusiast community, so parts are affordable and mechanics familiar with the platform.",
    "Toyota": "Toyota consistently leads JD Power reliability surveys. Lowest 10-year ownership cost of any mainstream brand.",
    "Honda": "Honda's reliability is legendary. Accords and Civics regularly hit 200,000+ miles with routine maintenance.",
  };
  return notes[make] ?? "";
}

function getCarClassNote(car: Car): string {
  if (car.vehicleCategory === "Exotic") return "This is an exotic — plan for specialty insurance, track-only tires, and dedicated service intervals.";
  if (car.vehicleCategory === "Sports") return "Great performance choice — balance the thrill with slightly higher insurance costs.";
  if (car.vehicleCategory === "Luxury") return "Luxury ownership means higher maintenance costs offset by a premium driving experience.";
  return "A practical, reliable choice for everyday use.";
}

function getMakeReliabilityNote(make: string): string {
  if (["Toyota", "Honda", "Mazda"].includes(make)) return `${make} consistently ranks in the top 3 for long-term reliability.`;
  if (["BMW", "Mercedes-Benz", "Audi"].includes(make)) return `${make} offers a premium experience but ranks below average for reliability in the 3–7 year range.`;
  if (make === "Tesla") return "Tesla ranks high for reliability on drivetrain, but some build quality issues are documented on older models.";
  if (make === "Ferrari" || make === "Lamborghini") return `${make} requires factory-trained technicians. Never skip a service interval.`;
  return `${make} has average to slightly above-average reliability ratings.`;
}

function getMaintenanceTips(make: string): string {
  if (["Ferrari", "Lamborghini"].includes(make)) return "Annual services alone cost $2,000–$4,000. Factor in cam belt replacement at every 30k miles.";
  if (make === "BMW") return "Avoid deferred maintenance — BMW repairs compound quickly. Find an independent specialist to reduce dealer labor rates by 30–40%.";
  if (make === "Porsche") return "Porsche engines are reliable if maintained. The biggest cost is annual service at the dealer (~$800–$1,200 per visit).";
  if (make === "Tesla") return "Tesla's biggest advantage: no oil changes, no transmission fluid, minimal brake wear from regenerative braking.";
  return "Stick to the manufacturer service schedule and you'll stay in the lower range of that estimate.";
}

function getInsuranceTips(make: string, category?: VehicleCategory): string {
  if (category === "Exotic") return `${make} requires agreed-value specialty insurance — standard policies won't fully cover exotics. Expect $400–$900+/mo.`;
  if (category === "Sports") return `Sports cars carry a 20–40% insurance surcharge vs. economy cars. Shop multiple carriers — State Farm and Progressive tend to be competitive.`;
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
  "Find me a cheap Corvette near Fresno",
  "Best Porsche under $80k in California",
  "Reliable first car for college student",
  "Fastest car under $25k",
  "Tesla Model 3 vs BMW 3 Series cost",
  "Lamborghini Huracán maintenance cost",
  "Best luxury car under $40k",
  "Most reliable cars under $20k",
];

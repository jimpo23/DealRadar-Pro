export type Drivetrain = "FWD" | "RWD" | "AWD" | "4WD";
export type FuelType = "Gasoline" | "Electric" | "Hybrid" | "Diesel" | "Plug-in Hybrid";

export interface CarSpec {
  vin: string;
  interiorColor: string;
  engine: string;
  displacement: string;
  horsepower: number;
  torque: number;
  cylinders: number;
  transmission: string;
  drivetrain: Drivetrain;
  fuelType: FuelType;
  features: string[];
  dealerNetwork: string;
}

// ─── Dealer networks ──────────────────────────────────────────────────────────

export const DEALER_NETWORKS = [
  { name: "Toyota Certified",        color: "#EB0A1E", icon: "car" },
  { name: "Honda Certified",         color: "#CC0000", icon: "car" },
  { name: "BMW Certified Pre-Owned", color: "#0066B1", icon: "car-sports" },
  { name: "Mercedes-Benz Certified", color: "#222222", icon: "car-convertible" },
  { name: "Ford Blue Advantage",     color: "#003478", icon: "car" },
  { name: "Porsche Approved",        color: "#AC0000", icon: "car-sports" },
  { name: "Tesla Certified",         color: "#CC0000", icon: "lightning-bolt" },
  { name: "Chevrolet Certified",     color: "#D4A017", icon: "car" },
  { name: "CarMax",                  color: "#003087", icon: "store" },
  { name: "AutoNation",              color: "#0033A0", icon: "store" },
  { name: "Independent",             color: "#666666", icon: "store-outline" },
];

// ─── Feature bundles ──────────────────────────────────────────────────────────

const ECO_BASE = [
  "Apple CarPlay", "Android Auto", "Backup Camera", "Bluetooth Audio",
  "USB-A Ports", "Keyless Entry", "Power Windows & Locks", "Cruise Control",
  "Automatic Emergency Braking", "Lane Departure Warning",
];
const ECO_MID = [
  ...ECO_BASE,
  "Adaptive Cruise Control", "Blind Spot Monitor", "Heated Front Seats",
  "Moonroof / Sunroof", "Dual-Zone Climate Control", "Wireless Charging",
  "Rear Cross Traffic Alert", "Power Driver Seat",
];
const SPORTS_FEATS = [
  "Apple CarPlay", "Android Auto", "Backup Camera",
  "Launch Control", "Selectable Drive Modes", "Sport Mode",
  "Performance Exhaust", "Sport-Tuned Suspension", "Brembo Brake System",
  "Limited-Slip Differential", "Sport Leather Seats", "Paddle Shifters",
  "Digital Gauge Cluster", "Track Mode", "Performance Data Recorder",
];
const LUX_FEATS = [
  "Apple CarPlay", "Android Auto", "Heated & Cooled Front Seats",
  "Panoramic Sunroof", "Premium Sound System", "360° Surround Camera",
  "Heads-Up Display", "Wireless Charging", "Ambient Interior Lighting",
  "Navigation System", "Massage Front Seats", "Ventilated Seats",
  "Blind Spot Monitor", "Lane Centering Assist", "Remote Start",
  "Digital Gauge Cluster", "Power Trunk / Liftgate", "4G LTE Wi-Fi Hotspot",
];
const EXO_FEATS = [
  "Carbon Ceramic Brake System", "Carbon Fiber Interior Trim",
  "Sport Chrono / Launch Control", "Torque Vectoring AWD",
  "Adaptive Magnetorheological Suspension", "Track / Race Mode",
  "Performance Data Recorder", "Active Aerodynamics",
  "Carbon Fiber Racing Seats", "Alcantara Headliner",
  "Titanium Sport Exhaust", "Digital Instrument Cluster",
  "Premium Leather & Alcantara Interior", "Roll Cage Compatible Chassis",
  "Telemetry System",
];

// ─── Full spec table (30 cars) ────────────────────────────────────────────────

const SPECS: Record<string, CarSpec> = {

  // ── Economy ──────────────────────────────────────────────────────────────

  "1": {
    vin: "4T1BF1FK5GU234567",
    interiorColor: "Ash Gray Fabric",
    engine: "2.5L 4-Cylinder DOHC (2AR-FE)",
    displacement: "2.5L",
    horsepower: 178, torque: 170, cylinders: 4,
    transmission: "6-Speed Automatic",
    drivetrain: "FWD", fuelType: "Gasoline",
    features: ECO_BASE,
    dealerNetwork: "Toyota Certified",
  },
  "2": {
    vin: "1HGCV1F39KA234567",
    interiorColor: "Black Cloth",
    engine: "1.5L Turbocharged 4-Cylinder DOHC",
    displacement: "1.5L",
    horsepower: 192, torque: 192, cylinders: 4,
    transmission: "CVT with Sport Mode",
    drivetrain: "FWD", fuelType: "Gasoline",
    features: ECO_MID,
    dealerNetwork: "Honda Certified",
  },
  "3": {
    vin: "1N4AL3AP1JC345678",
    interiorColor: "Charcoal Cloth",
    engine: "2.5L 4-Cylinder DOHC (QR25DE)",
    displacement: "2.5L",
    horsepower: 179, torque: 177, cylinders: 4,
    transmission: "Xtronic CVT",
    drivetrain: "FWD", fuelType: "Gasoline",
    features: ECO_BASE,
    dealerNetwork: "AutoNation",
  },
  "4": {
    vin: "JM1GL1V58H1345678",
    interiorColor: "Black Leather",
    engine: "2.5L SkyActiv-G 4-Cylinder",
    displacement: "2.5L",
    horsepower: 187, torque: 186, cylinders: 4,
    transmission: "6-Speed Automatic",
    drivetrain: "FWD", fuelType: "Gasoline",
    features: ECO_MID,
    dealerNetwork: "Independent",
  },
  "5": {
    vin: "5NPD84LF1LH345678",
    interiorColor: "Gray Cloth",
    engine: "2.0L 4-Cylinder DOHC GDI",
    displacement: "2.0L",
    horsepower: 147, torque: 132, cylinders: 4,
    transmission: "6-Speed Automatic",
    drivetrain: "FWD", fuelType: "Gasoline",
    features: ECO_BASE,
    dealerNetwork: "Independent",
  },
  "6": {
    vin: "2HGFC2F76MH345678",
    interiorColor: "Black Cloth",
    engine: "1.5L Turbocharged 4-Cylinder VTEC",
    displacement: "1.5L",
    horsepower: 158, torque: 138, cylinders: 4,
    transmission: "CVT",
    drivetrain: "FWD", fuelType: "Gasoline",
    features: ECO_MID,
    dealerNetwork: "Honda Certified",
  },
  "7": {
    vin: "2T1BURHE5KC345678",
    interiorColor: "Ash Gray Fabric",
    engine: "2.0L 4-Cylinder Dynamic Force (M20A-FKS)",
    displacement: "2.0L",
    horsepower: 169, torque: 151, cylinders: 4,
    transmission: "Direct-Shift CVT",
    drivetrain: "FWD", fuelType: "Gasoline",
    features: ECO_BASE,
    dealerNetwork: "Toyota Certified",
  },

  // ── Sports (ID 8) ─────────────────────────────────────────────────────────

  "8": {
    vin: "1FA6P8CF5K5345678",
    interiorColor: "Ebony Black Leather",
    engine: "5.0L Ti-VCT V8 Coyote",
    displacement: "5.0L",
    horsepower: 460, torque: 420, cylinders: 8,
    transmission: "6-Speed Manual",
    drivetrain: "RWD", fuelType: "Gasoline",
    features: [
      ...SPORTS_FEATS,
      "Shelby GT Premium Sound System", "Line Lock (Burnout Mode)",
      "SYNC 3 Infotainment", "Active Valve Exhaust",
    ],
    dealerNetwork: "Ford Blue Advantage",
  },

  // ── Economy (continued) ───────────────────────────────────────────────────

  "9": {
    vin: "1G1ZD5ST4JF345678",
    interiorColor: "Dark Atmosphere Fabric",
    engine: "1.5L Turbocharged 4-Cylinder EcoTec",
    displacement: "1.5L",
    horsepower: 160, torque: 184, cylinders: 4,
    transmission: "6-Speed Automatic",
    drivetrain: "FWD", fuelType: "Gasoline",
    features: [...ECO_BASE, "4G LTE Wi-Fi Hotspot", "Teen Driver Technology", "Lane Change Alert"],
    dealerNetwork: "CarMax",
  },
  "10": {
    vin: "4S4BSACC5L3345678",
    interiorColor: "Titanium Gray Cloth",
    engine: "2.5L 4-Cylinder DOHC Boxer (FB25B)",
    displacement: "2.5L",
    horsepower: 182, torque: 176, cylinders: 4,
    transmission: "Lineartronic CVT",
    drivetrain: "AWD", fuelType: "Gasoline",
    features: [...ECO_MID, "Subaru EyeSight Suite", "X-Mode Off-Road", "StarLink Safety", "All-Weather Package"],
    dealerNetwork: "Independent",
  },
  "11": {
    vin: "3FA6P0H79HR345678",
    interiorColor: "Charcoal Black Cloth",
    engine: "2.0L 4-Cylinder Ti-VCT GDI",
    displacement: "2.0L",
    horsepower: 160, torque: 146, cylinders: 4,
    transmission: "6-Speed PowerShift DCT",
    drivetrain: "FWD", fuelType: "Gasoline",
    features: ECO_BASE,
    dealerNetwork: "Ford Blue Advantage",
  },
  "12": {
    vin: "3VWFE21C16M345678",
    interiorColor: "Titan Black Leatherette",
    engine: "1.4L Turbocharged 4-Cylinder TSI",
    displacement: "1.4L",
    horsepower: 150, torque: 184, cylinders: 4,
    transmission: "6-Speed DSG Dual-Clutch",
    drivetrain: "FWD", fuelType: "Gasoline",
    features: [...ECO_BASE, "Heated Front Seats", "Power Sunroof", "VW Car-Net App Connect", "Push-Button Start"],
    dealerNetwork: "Independent",
  },
  "13": {
    vin: "5XXGT4L35KG345678",
    interiorColor: "Black Nappa Leather",
    engine: "2.4L 4-Cylinder GDI",
    displacement: "2.4L",
    horsepower: 185, torque: 178, cylinders: 4,
    transmission: "6-Speed Automatic",
    drivetrain: "FWD", fuelType: "Gasoline",
    features: [...ECO_MID, "Harman Kardon Sound System", "Ventilated Front Seats", "UVO eServices"],
    dealerNetwork: "Independent",
  },
  "14": {
    vin: "4T1B11HK4JU345678",
    interiorColor: "Cockpit Red Leather",
    engine: "2.5L 4-Cylinder Dynamic Force (A25A-FKS)",
    displacement: "2.5L",
    horsepower: 203, torque: 184, cylinders: 4,
    transmission: "8-Speed Automatic",
    drivetrain: "FWD", fuelType: "Gasoline",
    features: [...ECO_MID, "Toyota Safety Sense 2.5", "Sport Appearance Package", "Digital Rearview Mirror"],
    dealerNetwork: "Toyota Certified",
  },

  // ── Luxury ────────────────────────────────────────────────────────────────

  "15": {
    vin: "WBA5R7C50LFH34567",
    interiorColor: "Black Leather",
    engine: "2.0L TwinPower Turbo I4 (B48)",
    displacement: "2.0L",
    horsepower: 248, torque: 258, cylinders: 4,
    transmission: "8-Speed Steptronic Automatic",
    drivetrain: "AWD", fuelType: "Gasoline",
    features: [...LUX_FEATS, "BMW Live Cockpit Professional", "Parking Assistant Plus", "Adaptive LED Headlights"],
    dealerNetwork: "BMW Certified Pre-Owned",
  },

  // ── Sports (16–18) ────────────────────────────────────────────────────────

  "16": {
    vin: "1G1YB2D72J5234567",
    interiorColor: "Jet Black Suede Microfiber",
    engine: "6.2L V8 LT1 DI VVT",
    displacement: "6.2L",
    horsepower: 460, torque: 465, cylinders: 8,
    transmission: "8-Speed Paddle-Shift Automatic",
    drivetrain: "RWD", fuelType: "Gasoline",
    features: [
      ...SPORTS_FEATS,
      "Magnetic Selective Ride Control", "NPP Performance Exhaust",
      "Competition Sport Seats", "Z07 Performance Package", "Visible Engine Bay",
    ],
    dealerNetwork: "CarMax",
  },
  "17": {
    vin: "WP0AB2A99LS223456",
    interiorColor: "Black Leather",
    engine: "3.0L Twin-Turbo Flat-6 (9A2)",
    displacement: "3.0L",
    horsepower: 443, torque: 390, cylinders: 6,
    transmission: "8-Speed PDK Dual-Clutch",
    drivetrain: "RWD", fuelType: "Gasoline",
    features: [
      ...SPORTS_FEATS,
      "Sport Chrono Package", "PASM Adaptive Suspension",
      "Porsche Active Stability Management (PASM)", "BOSE Surround Sound",
      "PCM Navigation with Apple CarPlay", "Rear Axle Steering",
    ],
    dealerNetwork: "Porsche Approved",
  },
  "18": {
    vin: "2C3CDZL9XLH123456",
    interiorColor: "Black / Red Nappa Leather",
    engine: "6.2L Supercharged HEMI V8 (Hellcat)",
    displacement: "6.2L",
    horsepower: 717, torque: 656, cylinders: 8,
    transmission: "8-Speed TorqueFlite Automatic",
    drivetrain: "RWD", fuelType: "Gasoline",
    features: [
      ...SPORTS_FEATS,
      "Brembo 6-Piston Front Brakes", "SRT Performance Pages",
      "Line Lock Mode", "Nite Edition Package",
      "20-Inch Forged SRT Wheels", "Active SRT Exhaust",
    ],
    dealerNetwork: "AutoNation",
  },

  // ── Luxury (19–21) ────────────────────────────────────────────────────────

  "19": {
    vin: "WDD2J5JB5MA123456",
    interiorColor: "Black MB-Tex Leather",
    engine: "2.0L Turbocharged I4 (M264)",
    displacement: "2.0L",
    horsepower: 255, torque: 273, cylinders: 4,
    transmission: "9-Speed 9G-Tronic Automatic",
    drivetrain: "RWD", fuelType: "Gasoline",
    features: [
      ...LUX_FEATS,
      "MBUX Infotainment with Voice Control",
      "Burmester Surround Sound System",
      "64-Color Ambient Lighting", "Parking Pilot Assist",
    ],
    dealerNetwork: "Mercedes-Benz Certified",
  },
  "20": {
    vin: "JTHG81F21L5023456",
    interiorColor: "Black NuLuxe",
    engine: "3.5L V6 DOHC D-4S (2GR-FSE)",
    displacement: "3.5L",
    horsepower: 311, torque: 280, cylinders: 6,
    transmission: "6-Speed Automatic",
    drivetrain: "AWD", fuelType: "Gasoline",
    features: [
      ...LUX_FEATS,
      "Lexus Safety System+ 2.0", "Mark Levinson 12-Speaker Audio",
      "F Sport Suspension Tuning", "F Sport Performance Seats",
    ],
    dealerNetwork: "Independent",
  },
  "21": {
    vin: "5YJ3E1EA8MF023456",
    interiorColor: "Black Premium Textile",
    engine: "Dual Motor Electric (Front + Rear)",
    displacement: "N/A",
    horsepower: 358, torque: 394, cylinders: 0,
    transmission: "1-Speed Direct Drive",
    drivetrain: "AWD", fuelType: "Electric",
    features: [
      "Tesla Autopilot", "Navigate on Autopilot", "FSD Hardware 3.0",
      "15\" Touchscreen", "Over-the-Air Updates", "Heated Front & Rear Seats",
      "Heated Steering Wheel", "Premium Audio (14 Speakers)", "Glass Panoramic Roof",
      "Sentry Mode", "Dog Mode / Camp Mode", "358-Mile EPA Range", "Supercharger Access",
    ],
    dealerNetwork: "Tesla Certified",
  },

  // ── Sports (22) ───────────────────────────────────────────────────────────

  "22": {
    vin: "1FA6P8SJ0L5523456",
    interiorColor: "Recaro Miko Suede Black",
    engine: "5.2L Supercharged Flat-Plane V8 (Predator)",
    displacement: "5.2L",
    horsepower: 760, torque: 625, cylinders: 8,
    transmission: "7-Speed Tremec DCT",
    drivetrain: "RWD", fuelType: "Gasoline",
    features: [
      ...SPORTS_FEATS,
      "Brembo 16.5\" Carbon Ceramic Brakes", "MagneRide 3.0 Suspension",
      "Torsen Limited-Slip Differential", "Drag Strip Mode",
      "Recaro Sport Seats", "Active Exhaust", "Carbon Fiber Track Package",
    ],
    dealerNetwork: "Ford Blue Advantage",
  },

  // ── Luxury (23–24) ────────────────────────────────────────────────────────

  "23": {
    vin: "WP1AF2AY1LDA23456",
    interiorColor: "Black Leather",
    engine: "2.9L Twin-Turbo V6 (MA3.0)",
    displacement: "2.9L",
    horsepower: 434, torque: 405, cylinders: 6,
    transmission: "8-Speed Tiptronic S",
    drivetrain: "AWD", fuelType: "Gasoline",
    features: [
      ...LUX_FEATS,
      "PASM Air Suspension", "Bose Surround Sound System",
      "PCM with 12.3\" Touch Display", "Porsche InnoDrive",
      "4-Zone Climate Control", "Panoramic Roof System",
    ],
    dealerNetwork: "Porsche Approved",
  },
  "24": {
    vin: "5YJSA1E28MF023456",
    interiorColor: "Black Premium Vegan Leather",
    engine: "Tri-Motor Electric (Front + 2x Rear)",
    displacement: "N/A",
    horsepower: 670, torque: 1000, cylinders: 0,
    transmission: "1-Speed Direct Drive",
    drivetrain: "AWD", fuelType: "Electric",
    features: [
      "Tesla Autopilot", "Full Self-Driving (FSD) Capable",
      "17\" CCS Touchscreen", "Yoke Steering Wheel",
      "Gaming System (up to 10 TFLOPs)", "Netflix / Hulu / Streaming",
      "Premium Audio (22 Speakers)", "Air Suspension",
      "405-Mile EPA Range", "Dog Mode / Camp Mode / Sentry Mode",
      "Over-the-Air Updates", "Glass Panoramic Roof",
    ],
    dealerNetwork: "Tesla Certified",
  },

  // ── Sports (25–26) ────────────────────────────────────────────────────────

  "25": {
    vin: "WBS8M9C54MAF23456",
    interiorColor: "Kyalami Orange / Black Merino Leather",
    engine: "3.0L S58 Twin-Turbo Inline-6",
    displacement: "3.0L",
    horsepower: 503, torque: 479, cylinders: 6,
    transmission: "8-Speed M Steptronic DCT",
    drivetrain: "RWD", fuelType: "Gasoline",
    features: [
      ...SPORTS_FEATS,
      "M xDrive AWD Compatible", "Carbon Fiber Roof",
      "M Sport Exhaust", "Harness Bar Mounts",
      "M Driver Package (177 mph)", "Michelin Pilot Sport Cup 2 Tires",
      "BMW Live Cockpit Professional",
    ],
    dealerNetwork: "BMW Certified Pre-Owned",
  },
  "26": {
    vin: "1G1YB2D4XN5123456",
    interiorColor: "Jet Black with Sky Cool Gray Trim",
    engine: "6.2L Mid-Engine V8 LT2 DI",
    displacement: "6.2L",
    horsepower: 495, torque: 470, cylinders: 8,
    transmission: "8-Speed DCT",
    drivetrain: "RWD", fuelType: "Gasoline",
    features: [
      ...SPORTS_FEATS,
      "Mid-Engine Layout", "MagneRide 4.0 Suspension",
      "Performance Data Recorder", "Front Luggage Compartment",
      "NPP Sport Exhaust", "Front Lift System",
      "Visible Engine Through Rear Clamshell",
    ],
    dealerNetwork: "Chevrolet Certified",
  },

  // ── Luxury (27) ───────────────────────────────────────────────────────────

  "27": {
    vin: "WA1EVAF17KD023456",
    interiorColor: "Black Leather / Open-Pore Wood Trim",
    engine: "3.0L TFSI V6 MHEV (45 TFSI)",
    displacement: "3.0L",
    horsepower: 335, torque: 369, cylinders: 6,
    transmission: "8-Speed Tiptronic Automatic",
    drivetrain: "AWD", fuelType: "Hybrid",
    features: [
      ...LUX_FEATS,
      "Audi Virtual Cockpit Plus", "Bang & Olufsen 3D Sound (23 Speakers)",
      "Night Vision Assistant", "Matrix LED Headlights",
      "Mild Hybrid MHEV System", "Audi AI Active Suspension",
    ],
    dealerNetwork: "AutoNation",
  },

  // ── Exotic ────────────────────────────────────────────────────────────────

  "28": {
    vin: "WUAPF14968N001234",
    interiorColor: "Black Valcona Leather",
    engine: "5.2L Naturally Aspirated V10 FSI",
    displacement: "5.2L",
    horsepower: 610, torque: 413, cylinders: 10,
    transmission: "7-Speed S-Tronic Dual-Clutch",
    drivetrain: "AWD", fuelType: "Gasoline",
    features: EXO_FEATS,
    dealerNetwork: "AutoNation",
  },
  "29": {
    vin: "ZHWEC1ZF1LLA01234",
    interiorColor: "Black Sportivo Leather & Alcantara",
    engine: "5.2L Mid-Engine V10 LP 610-4 EVO",
    displacement: "5.2L",
    horsepower: 631, torque: 443, cylinders: 10,
    transmission: "7-Speed LDF Dual-Clutch",
    drivetrain: "AWD", fuelType: "Gasoline",
    features: [
      ...EXO_FEATS,
      "Lamborghini Dinamica Veicolo Integrata (LDVI)",
      "ALA 2.0 Active Aerodynamics", "Telemetry App",
    ],
    dealerNetwork: "Independent",
  },
  "30": {
    vin: "ZFF79ALA1J0234567",
    interiorColor: "Rosso / Nero Leather",
    engine: "3.9L Twin-Turbocharged V8 (F154)",
    displacement: "3.9L",
    horsepower: 661, torque: 561, cylinders: 8,
    transmission: "7-Speed F1 Dual-Clutch",
    drivetrain: "RWD", fuelType: "Gasoline",
    features: [
      ...EXO_FEATS,
      "Ferrari Manettino Drive Mode Dial", "Scuderia Ferrari Shields",
      "Bumpy Road Function", "E-Diff3 + F1-Trac",
    ],
    dealerNetwork: "Independent",
  },
};

export function getSpecsForCar(id: string): CarSpec | null {
  return SPECS[id] ?? null;
}

export function getAllDealerNetworks(): typeof DEALER_NETWORKS {
  return DEALER_NETWORKS;
}

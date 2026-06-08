export type PhotoType =
  | "exterior-front"
  | "exterior-side-left"
  | "exterior-side-right"
  | "exterior-rear"
  | "interior-front"
  | "interior-rear"
  | "dashboard"
  | "steering-wheel"
  | "center-screen"
  | "engine-bay"
  | "trunk"
  | "wheels"
  | "odometer"
  | "vin";

export interface CarPhoto {
  url: string;
  type: PhotoType;
  label: string;
}

export interface PhotoQualityResult {
  uploaded: number;
  required: number;
  score: number;
  missingTypes: PhotoType[];
  warnings: string[];
  aiVerified: boolean;
}

export const ALL_PHOTO_TYPES: { type: PhotoType; label: string; required: boolean }[] = [
  { type: "exterior-front",      label: "Exterior Front",    required: true },
  { type: "exterior-side-left",  label: "Left Side",         required: true },
  { type: "exterior-side-right", label: "Right Side",        required: true },
  { type: "exterior-rear",       label: "Exterior Rear",     required: true },
  { type: "interior-front",      label: "Front Seats",       required: true },
  { type: "interior-rear",       label: "Rear Seats",        required: true },
  { type: "dashboard",           label: "Dashboard",         required: true },
  { type: "steering-wheel",      label: "Steering Wheel",    required: false },
  { type: "center-screen",       label: "Center Screen",     required: false },
  { type: "engine-bay",          label: "Engine Bay",        required: false },
  { type: "trunk",               label: "Trunk / Cargo",     required: false },
  { type: "wheels",              label: "Wheels & Tires",    required: false },
  { type: "odometer",            label: "Odometer",          required: false },
  { type: "vin",                 label: "VIN Sticker",       required: false },
];

const B = "https://images.unsplash.com/photo-";
const Q = "?auto=format&fit=crop&w=1200&q=80";
const QT = "?auto=format&fit=crop&w=300&q=75"; // thumbnail quality

// ─── Photo pools by category ─────────────────────────────────────────────────

const ECONOMY_EXT = [
  `${B}1590362891991-f776e747a588${Q}`, // silver sedan front
  `${B}1549399542-7e3f8b79c341${Q}`,    // white sedan side
  `${B}1502877338535-766e1452684a${Q}`, // red car on road
  `${B}1568605117036-5fe5e7bab0b7${Q}`, // grey hatchback
  `${B}1553440569-bcc63803a83d${Q}`,    // blue sedan rear 3/4
  `${B}1547245902-8e31c3e3b44c${Q}`,    // silver sedan 3/4
];

const SPORTS_EXT = [
  `${B}1544636331-9a2a278b7f97${Q}`,    // red sports car road
  `${B}1494976388531-d1058494cdd8${Q}`, // blue sports car
  `${B}1503376780353-7e6692767b70${Q}`, // yellow GT/Porsche
  `${B}1619405399517-d7fce0f13302${Q}`, // orange sports front
  `${B}1616422561993-ad16ffe89b1d${Q}`, // white sports profile
  `${B}1583121274602-3e2820c69888${Q}`, // black sports exterior
];

const LUXURY_EXT = [
  `${B}1555215695-3004980ad54e${Q}`,    // dark BMW profile
  `${B}1617531038481-bf39b60ab3b4${Q}`, // white Tesla/modern
  `${B}1492144534655-ae79c964c9d7${Q}`, // silver luxury front
  `${B}1618843479313-40f8afb4b4d8${Q}`, // grey sedan front
  `${B}1606220945770-b5b6c2c55bf1${Q}`, // white luxury sedan
  `${B}1541899481282-d53bffe3c35d${Q}`, // dark luxury 3/4
];

const EXOTIC_EXT = [
  `${B}1606016159991-dfe4f2746ad5${Q}`, // red Ferrari/exotic front
  `${B}1525609004556-c46c7d6cf023${Q}`, // silver exotic side
  `${B}1542362567-b07e54358753${Q}`,    // yellow supercar
  `${B}1621135802920-133df287f89c${Q}`, // red exotic side
  `${B}1558618666-fcd25c85cd64${Q}`,    // black exotic rear
];

// Shared interior pool
const INT_FRONT   = `${B}1504222490345-c075b6008014${Q}`;  // front seats
const INT_REAR    = `${B}1580273916550-dc8c2a0e38da${Q}`;  // rear seats
const INT_DASH    = `${B}1603386329225-868f9b1ee6c9${Q}`;  // dashboard
const INT_WHEEL   = `${B}1546614042-7df3c24c9e5d${Q}`;     // steering wheel
const INT_SCREEN  = `${B}1461632830798-3adb3034e4d8${Q}`;  // center screen
const INT_ENGINE  = `${B}1507003211169-0a1dd7228f2d${Q}`;  // engine bay
const INT_TRUNK   = `${B}1565043334203-d6e0a48abb74${Q}`;  // trunk
const INT_WHEELS  = `${B}1558618666-fcd25c85cd64${Q}`;     // wheels
const INT_ODO     = `${B}1548247416-119722a87640${Q}`;     // odometer

// Luxury interior upgrades
const LUX_DASH    = `${B}1520340096640-7b0c85ca7628${Q}`;
const LUX_FRONT   = `${B}1558618047-3c8c76ca7d13${Q}`;
const EXO_DASH    = `${B}1619767886558-6168dc733e50${Q}`;
const EXO_WHEEL   = `${B}1617197825228-48ae5fca6dd3${Q}`;

// ─── Car photo assignments ────────────────────────────────────────────────────

function mkPhotos(
  ext: [string, string, string, string], // front, left, right, rear
  interior: { front: string; rear: string; dash: string; wheel: string; screen?: string; engine?: string; trunk?: string; wheels?: string; odo?: string },
): CarPhoto[] {
  const photos: CarPhoto[] = [
    { url: ext[0], type: "exterior-front",      label: "Exterior Front" },
    { url: ext[1], type: "exterior-side-left",  label: "Left Side" },
    { url: ext[2], type: "exterior-side-right", label: "Right Side" },
    { url: ext[3], type: "exterior-rear",       label: "Exterior Rear" },
    { url: interior.front, type: "interior-front", label: "Front Seats" },
    { url: interior.rear,  type: "interior-rear",  label: "Rear Seats" },
    { url: interior.dash,  type: "dashboard",       label: "Dashboard" },
    { url: interior.wheel, type: "steering-wheel",  label: "Steering Wheel" },
  ];
  if (interior.screen)  photos.push({ url: interior.screen,  type: "center-screen", label: "Center Screen" });
  if (interior.engine)  photos.push({ url: interior.engine,  type: "engine-bay",    label: "Engine Bay" });
  if (interior.trunk)   photos.push({ url: interior.trunk,   type: "trunk",         label: "Trunk / Cargo" });
  if (interior.wheels)  photos.push({ url: interior.wheels,  type: "wheels",        label: "Wheels & Tires" });
  if (interior.odo)     photos.push({ url: interior.odo,     type: "odometer",      label: "Odometer" });
  return photos;
}

const STD_INT  = { front: INT_FRONT, rear: INT_REAR, dash: INT_DASH, wheel: INT_WHEEL, screen: INT_SCREEN, engine: INT_ENGINE, trunk: INT_TRUNK, wheels: INT_WHEELS, odo: INT_ODO };
const LUX_INT  = { front: LUX_FRONT, rear: INT_REAR, dash: LUX_DASH, wheel: INT_WHEEL, screen: INT_SCREEN, engine: INT_ENGINE, trunk: INT_TRUNK, wheels: INT_WHEELS, odo: INT_ODO };
const EXO_INT  = { front: LUX_FRONT, rear: INT_REAR, dash: EXO_DASH, wheel: EXO_WHEEL, screen: INT_SCREEN, engine: INT_ENGINE, trunk: INT_TRUNK, wheels: INT_WHEELS, odo: INT_ODO };
const SPORTS_INT = { front: INT_FRONT, rear: INT_REAR, dash: LUX_DASH, wheel: INT_WHEEL, screen: INT_SCREEN, engine: INT_ENGINE, trunk: INT_TRUNK, wheels: INT_WHEELS, odo: INT_ODO };

export const CAR_PHOTOS: Record<string, CarPhoto[]> = {
  // Economy cars
  "1":  mkPhotos([ECONOMY_EXT[0], ECONOMY_EXT[1], ECONOMY_EXT[2], ECONOMY_EXT[3]], STD_INT),
  "2":  mkPhotos([ECONOMY_EXT[1], ECONOMY_EXT[2], ECONOMY_EXT[3], ECONOMY_EXT[4]], STD_INT),
  "3":  mkPhotos([ECONOMY_EXT[2], ECONOMY_EXT[3], ECONOMY_EXT[4], ECONOMY_EXT[5]], STD_INT),
  "4":  mkPhotos([ECONOMY_EXT[3], ECONOMY_EXT[0], ECONOMY_EXT[1], ECONOMY_EXT[2]], STD_INT),
  "5":  mkPhotos([ECONOMY_EXT[4], ECONOMY_EXT[5], ECONOMY_EXT[0], ECONOMY_EXT[1]], STD_INT),
  "6":  mkPhotos([ECONOMY_EXT[5], ECONOMY_EXT[0], ECONOMY_EXT[2], ECONOMY_EXT[4]], STD_INT),
  "7":  mkPhotos([ECONOMY_EXT[0], ECONOMY_EXT[4], ECONOMY_EXT[5], ECONOMY_EXT[3]], STD_INT),
  "8":  mkPhotos([SPORTS_EXT[0],  SPORTS_EXT[1],  SPORTS_EXT[2],  SPORTS_EXT[3]],  SPORTS_INT),
  "9":  mkPhotos([ECONOMY_EXT[2], ECONOMY_EXT[1], ECONOMY_EXT[0], ECONOMY_EXT[5]], STD_INT),
  "10": mkPhotos([ECONOMY_EXT[4], ECONOMY_EXT[3], ECONOMY_EXT[5], ECONOMY_EXT[0]], STD_INT),
  "11": mkPhotos([ECONOMY_EXT[5], ECONOMY_EXT[4], ECONOMY_EXT[3], ECONOMY_EXT[1]], STD_INT),
  "12": mkPhotos([ECONOMY_EXT[1], ECONOMY_EXT[0], ECONOMY_EXT[4], ECONOMY_EXT[2]], STD_INT),
  "13": mkPhotos([ECONOMY_EXT[3], ECONOMY_EXT[5], ECONOMY_EXT[1], ECONOMY_EXT[0]], STD_INT),
  "14": mkPhotos([ECONOMY_EXT[0], ECONOMY_EXT[2], ECONOMY_EXT[5], ECONOMY_EXT[4]], STD_INT),

  // BMW 3 Series (luxury)
  "15": mkPhotos([LUXURY_EXT[0],  LUXURY_EXT[1],  LUXURY_EXT[2],  LUXURY_EXT[3]], LUX_INT),

  // Sports cars
  "16": mkPhotos([SPORTS_EXT[0],  SPORTS_EXT[1],  SPORTS_EXT[2],  SPORTS_EXT[3]],  SPORTS_INT),
  "17": mkPhotos([SPORTS_EXT[1],  SPORTS_EXT[2],  SPORTS_EXT[3],  SPORTS_EXT[4]],  SPORTS_INT),
  "18": mkPhotos([SPORTS_EXT[2],  SPORTS_EXT[3],  SPORTS_EXT[4],  SPORTS_EXT[5]],  SPORTS_INT),
  "22": mkPhotos([SPORTS_EXT[3],  SPORTS_EXT[4],  SPORTS_EXT[5],  SPORTS_EXT[0]],  SPORTS_INT),
  "25": mkPhotos([SPORTS_EXT[4],  SPORTS_EXT[5],  SPORTS_EXT[0],  SPORTS_EXT[1]],  SPORTS_INT),
  "26": mkPhotos([SPORTS_EXT[5],  SPORTS_EXT[0],  SPORTS_EXT[1],  SPORTS_EXT[2]],  SPORTS_INT),

  // Luxury cars
  "19": mkPhotos([LUXURY_EXT[0],  LUXURY_EXT[1],  LUXURY_EXT[2],  LUXURY_EXT[3]],  LUX_INT),
  "20": mkPhotos([LUXURY_EXT[1],  LUXURY_EXT[2],  LUXURY_EXT[3],  LUXURY_EXT[4]],  LUX_INT),
  "21": mkPhotos([LUXURY_EXT[2],  LUXURY_EXT[3],  LUXURY_EXT[4],  LUXURY_EXT[5]],  LUX_INT),
  "23": mkPhotos([LUXURY_EXT[3],  LUXURY_EXT[4],  LUXURY_EXT[5],  LUXURY_EXT[0]],  LUX_INT),
  "24": mkPhotos([LUXURY_EXT[4],  LUXURY_EXT[5],  LUXURY_EXT[0],  LUXURY_EXT[1]],  LUX_INT),
  "27": mkPhotos([LUXURY_EXT[5],  LUXURY_EXT[0],  LUXURY_EXT[1],  LUXURY_EXT[2]],  LUX_INT),

  // Exotic cars
  "28": mkPhotos([EXOTIC_EXT[0],  EXOTIC_EXT[1],  EXOTIC_EXT[2],  EXOTIC_EXT[3]],  EXO_INT),
  "29": mkPhotos([EXOTIC_EXT[1],  EXOTIC_EXT[2],  EXOTIC_EXT[3],  EXOTIC_EXT[4]],  EXO_INT),
  "30": mkPhotos([EXOTIC_EXT[2],  EXOTIC_EXT[3],  EXOTIC_EXT[4],  EXOTIC_EXT[0]],  EXO_INT),
};

export function getPhotosForCar(id: string): CarPhoto[] {
  return CAR_PHOTOS[id] ?? [];
}

export function getThumbnailUrl(id: string): string | null {
  const photos = CAR_PHOTOS[id];
  if (!photos || photos.length === 0) return null;
  const front = photos.find((p) => p.type === "exterior-front") ?? photos[0];
  return front.url.replace(Q, QT);
}

export function getPhotoQuality(id: string): PhotoQualityResult {
  const photos = getPhotosForCar(id);
  const uploadedTypes = new Set(photos.map((p) => p.type));
  const required = ALL_PHOTO_TYPES.filter((t) => t.required);
  const missingTypes = ALL_PHOTO_TYPES.filter(
    (t) => !uploadedTypes.has(t.type)
  ).map((t) => t.type);
  const missingRequired = required.filter((t) => !uploadedTypes.has(t.type));
  const score = Math.round((photos.length / ALL_PHOTO_TYPES.length) * 100);

  const warnings: string[] = [];
  if (photos.length === 0) {
    warnings.push("No photos uploaded — listing visibility is limited.");
  } else {
    if (!uploadedTypes.has("interior-front"))
      warnings.push("Interior photos missing — buyers need to see the cabin.");
    if (!uploadedTypes.has("dashboard"))
      warnings.push("Dashboard photo missing — shows instrument cluster and wear.");
    if (!uploadedTypes.has("engine-bay"))
      warnings.push("Engine bay photo missing — important for buyer confidence.");
    if (!uploadedTypes.has("odometer"))
      warnings.push("Odometer photo missing — helps verify stated mileage.");
  }

  return {
    uploaded: photos.length,
    required: ALL_PHOTO_TYPES.length,
    score,
    missingTypes,
    warnings,
    aiVerified: photos.length >= 8 && missingRequired.length === 0,
  };
}

import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type DealLabel = "Steal Deal" | "Good Deal" | "Fair Price" | "Overpriced";
export type TitleStatus = "Clean" | "Salvage" | "Rebuilt";
export type SellerType = "Dealer" | "Private";

export interface DealerHours {
  day: string;
  hours: string;
}

export interface DealerReview {
  author: string;
  rating: number;
  text: string;
  date: string;
}

export interface Car {
  id: string;
  year: number;
  make: string;
  model: string;
  trim: string;
  price: number;
  mileage: number;
  city: string;
  state: string;
  distance: number;
  dealerName: string;
  dealerPhone: string;
  dealerRating: number;
  dealerWebsite: string;
  dealerAddress: string;
  dealerHours: DealerHours[];
  dealerReviews: DealerReview[];
  verified: boolean;
  verifiedBadges: string[];
  dealScore: number;
  dealLabel: DealLabel;
  titleStatus: TitleStatus;
  accidents: number;
  daysListed: number;
  listingUrl: string;
  marketValue: number;
  sellerType: SellerType;
  lat: number;
  lng: number;
  mpgCity: number;
  mpgHwy: number;
  color: string;
  crossCityDeal?: { city: string; state: string; savings: number };
}

export interface Filters {
  distance: number;
  minPrice: number;
  maxPrice: number;
  maxMileage: number;
  titleStatus: string[];
  sellerType: string[];
  dealLabels: string[];
  sortBy: "price" | "dealScore" | "mileage" | "distance";
}

const DEFAULT_FILTERS: Filters = {
  distance: 250,
  minPrice: 0,
  maxPrice: 100000,
  maxMileage: 200000,
  titleStatus: [],
  sellerType: [],
  dealLabels: [],
  sortBy: "price",
};

const STANDARD_HOURS: DealerHours[] = [
  { day: "Mon – Fri", hours: "9:00 AM – 7:00 PM" },
  { day: "Saturday", hours: "9:00 AM – 6:00 PM" },
  { day: "Sunday", hours: "11:00 AM – 4:00 PM" },
];

const ALL_CARS: Car[] = [
  {
    id: "1",
    year: 2016,
    make: "Toyota",
    model: "Camry",
    trim: "LE",
    price: 13499,
    mileage: 71200,
    city: "Fresno",
    state: "CA",
    distance: 0,
    dealerName: "Valley Auto Group",
    dealerPhone: "(559) 555-0191",
    dealerRating: 4.6,
    dealerWebsite: "https://valleyautogroup.com",
    dealerAddress: "3820 N Blackstone Ave, Fresno, CA 93726",
    dealerHours: STANDARD_HOURS,
    dealerReviews: [
      { author: "Marcus T.", rating: 5, text: "Bought my Camry here — no-pressure sales team and very transparent with CarFax. Walked out feeling great about the deal.", date: "Apr 2026" },
      { author: "Priya S.", rating: 4, text: "Good selection and honest pricing. Dealer was upfront about the minor ding on the rear bumper.", date: "Mar 2026" },
      { author: "James R.", rating: 5, text: "Best used car dealer in the valley. Fair prices, quick paperwork.", date: "Jan 2026" },
    ],
    verified: true,
    verifiedBadges: ["Licensed Dealer", "Trusted Seller", "Verified Inventory"],
    dealScore: 87,
    dealLabel: "Steal Deal",
    titleStatus: "Clean",
    accidents: 0,
    daysListed: 8,
    listingUrl: "https://example.com/listing/1",
    marketValue: 14800,
    sellerType: "Dealer",
    lat: 36.7378,
    lng: -119.7871,
    mpgCity: 25,
    mpgHwy: 35,
    color: "Midnight Black",
    crossCityDeal: { city: "San Diego", state: "CA", savings: 1799 },
  },
  {
    id: "2",
    year: 2019,
    make: "Honda",
    model: "Accord",
    trim: "Sport",
    price: 21900,
    mileage: 42500,
    city: "Fresno",
    state: "CA",
    distance: 3,
    dealerName: "Central Valley Honda",
    dealerPhone: "(559) 555-0234",
    dealerRating: 4.3,
    dealerWebsite: "https://centralvalleyhonda.com",
    dealerAddress: "4790 W Shaw Ave, Fresno, CA 93722",
    dealerHours: [
      { day: "Mon – Fri", hours: "8:30 AM – 8:00 PM" },
      { day: "Saturday", hours: "9:00 AM – 7:00 PM" },
      { day: "Sunday", hours: "10:00 AM – 5:00 PM" },
    ],
    dealerReviews: [
      { author: "Sandra L.", rating: 4, text: "Smooth buying experience. Finance team was thorough and found me a better rate than my bank.", date: "May 2026" },
      { author: "Kevin M.", rating: 5, text: "Certified pre-owned process was well explained. Very happy with my Accord.", date: "Feb 2026" },
    ],
    verified: true,
    verifiedBadges: ["Licensed Dealer", "Verified Inventory"],
    dealScore: 74,
    dealLabel: "Good Deal",
    titleStatus: "Clean",
    accidents: 0,
    daysListed: 14,
    listingUrl: "https://example.com/listing/2",
    marketValue: 23400,
    sellerType: "Dealer",
    lat: 36.7441,
    lng: -119.7916,
    mpgCity: 29,
    mpgHwy: 38,
    color: "Sonic Gray Pearl",
  },
  {
    id: "3",
    year: 2017,
    make: "Nissan",
    model: "Altima",
    trim: "S",
    price: 14200,
    mileage: 68400,
    city: "Clovis",
    state: "CA",
    distance: 8,
    dealerName: "Clovis Nissan",
    dealerPhone: "(559) 555-0378",
    dealerRating: 4.1,
    dealerWebsite: "https://clovisnissan.com",
    dealerAddress: "1565 Shaw Ave, Clovis, CA 93611",
    dealerHours: STANDARD_HOURS,
    dealerReviews: [
      { author: "Amy C.", rating: 4, text: "They disclosed the prior accident upfront, which I really appreciated. Price reflected the history fairly.", date: "Apr 2026" },
      { author: "Derek N.", rating: 3, text: "Decent experience but the wait time was long. Car was exactly as described.", date: "Mar 2026" },
    ],
    verified: true,
    verifiedBadges: ["Licensed Dealer", "Trusted Seller"],
    dealScore: 71,
    dealLabel: "Good Deal",
    titleStatus: "Clean",
    accidents: 1,
    daysListed: 22,
    listingUrl: "https://example.com/listing/3",
    marketValue: 14900,
    sellerType: "Dealer",
    lat: 36.8252,
    lng: -119.7029,
    mpgCity: 27,
    mpgHwy: 37,
    color: "Brilliant Silver",
  },
  {
    id: "4",
    year: 2020,
    make: "Toyota",
    model: "RAV4",
    trim: "XLE",
    price: 26500,
    mileage: 33100,
    city: "Fresno",
    state: "CA",
    distance: 5,
    dealerName: "Fresno Toyota",
    dealerPhone: "(559) 555-0412",
    dealerRating: 4.7,
    dealerWebsite: "https://fresnotoyota.com",
    dealerAddress: "5580 N Blackstone Ave, Fresno, CA 93710",
    dealerHours: [
      { day: "Mon – Fri", hours: "8:00 AM – 8:00 PM" },
      { day: "Saturday", hours: "8:00 AM – 7:00 PM" },
      { day: "Sunday", hours: "10:00 AM – 5:00 PM" },
    ],
    dealerReviews: [
      { author: "Tina W.", rating: 5, text: "Excellent Toyota certified buying experience. Car was spotless and they covered everything in detail.", date: "May 2026" },
      { author: "Raj P.", rating: 5, text: "No-haggle pricing, trade-in was fair. Will be back for my next vehicle.", date: "Apr 2026" },
      { author: "Lisa M.", rating: 4, text: "Great inventory. Staff was knowledgeable about all the RAV4 trim differences.", date: "Feb 2026" },
    ],
    verified: true,
    verifiedBadges: ["Licensed Dealer", "Trusted Seller", "Verified Inventory"],
    dealScore: 79,
    dealLabel: "Good Deal",
    titleStatus: "Clean",
    accidents: 0,
    daysListed: 6,
    listingUrl: "https://example.com/listing/4",
    marketValue: 28200,
    sellerType: "Dealer",
    lat: 36.7501,
    lng: -119.8021,
    mpgCity: 27,
    mpgHwy: 34,
    color: "Blueprint",
  },
  {
    id: "5",
    year: 2018,
    make: "Honda",
    model: "Civic",
    trim: "LX",
    price: 17800,
    mileage: 55000,
    city: "Madera",
    state: "CA",
    distance: 24,
    dealerName: "Madera Auto Sales",
    dealerPhone: "(559) 555-0567",
    dealerRating: 3.9,
    dealerWebsite: "https://maderaauto.com",
    dealerAddress: "216 N Gateway Dr, Madera, CA 93637",
    dealerHours: [
      { day: "Mon – Sat", hours: "9:00 AM – 6:00 PM" },
      { day: "Sunday", hours: "Closed" },
    ],
    dealerReviews: [
      { author: "Carlos G.", rating: 4, text: "Small but reputable lot. The Civic I bought was well-maintained and priced fairly for the area.", date: "Mar 2026" },
      { author: "Beth A.", rating: 3, text: "OK experience. Not much room for negotiation but staff was friendly.", date: "Jan 2026" },
    ],
    verified: true,
    verifiedBadges: ["Licensed Dealer"],
    dealScore: 65,
    dealLabel: "Fair Price",
    titleStatus: "Clean",
    accidents: 0,
    daysListed: 31,
    listingUrl: "https://example.com/listing/5",
    marketValue: 17500,
    sellerType: "Dealer",
    lat: 36.9613,
    lng: -120.0607,
    mpgCity: 31,
    mpgHwy: 40,
    color: "Lunar Silver",
  },
  {
    id: "6",
    year: 2016,
    make: "Toyota",
    model: "Camry",
    trim: "LE",
    price: 11700,
    mileage: 84300,
    city: "San Diego",
    state: "CA",
    distance: 278,
    dealerName: "SD Auto Warehouse",
    dealerPhone: "(619) 555-0188",
    dealerRating: 4.4,
    dealerWebsite: "https://sdautowarehouse.com",
    dealerAddress: "7430 Clairemont Mesa Blvd, San Diego, CA 92111",
    dealerHours: STANDARD_HOURS,
    dealerReviews: [
      { author: "Elena V.", rating: 5, text: "Drove down from Fresno for this deal and it was 100% worth it. Saved nearly $1,800 vs local prices.", date: "May 2026" },
      { author: "Tom H.", rating: 4, text: "Very smooth process, car looked exactly like the photos. Honest team.", date: "Apr 2026" },
    ],
    verified: true,
    verifiedBadges: ["Licensed Dealer", "Trusted Seller", "Verified Inventory"],
    dealScore: 92,
    dealLabel: "Steal Deal",
    titleStatus: "Clean",
    accidents: 0,
    daysListed: 3,
    listingUrl: "https://example.com/listing/6",
    marketValue: 14800,
    sellerType: "Dealer",
    lat: 32.7157,
    lng: -117.1611,
    mpgCity: 25,
    mpgHwy: 35,
    color: "Super White",
  },
  {
    id: "7",
    year: 2021,
    make: "Hyundai",
    model: "Elantra",
    trim: "SE",
    price: 18900,
    mileage: 28400,
    city: "Fresno",
    state: "CA",
    distance: 2,
    dealerName: "Fresno Hyundai",
    dealerPhone: "(559) 555-0623",
    dealerRating: 4.2,
    dealerWebsite: "https://fresnohyundai.com",
    dealerAddress: "5330 N Blackstone Ave, Fresno, CA 93710",
    dealerHours: STANDARD_HOURS,
    dealerReviews: [
      { author: "Natalie K.", rating: 4, text: "Good selection of Hyundais. Salesperson was patient and didn't rush us at all.", date: "Apr 2026" },
      { author: "Victor P.", rating: 4, text: "Solid dealer. Hyundai's warranty made this a no-brainer for our family.", date: "Feb 2026" },
    ],
    verified: true,
    verifiedBadges: ["Licensed Dealer", "Trusted Seller"],
    dealScore: 68,
    dealLabel: "Good Deal",
    titleStatus: "Clean",
    accidents: 0,
    daysListed: 18,
    listingUrl: "https://example.com/listing/7",
    marketValue: 20100,
    sellerType: "Dealer",
    lat: 36.7299,
    lng: -119.7741,
    mpgCity: 33,
    mpgHwy: 43,
    color: "Cyber Gray",
  },
  {
    id: "8",
    year: 2015,
    make: "Ford",
    model: "Mustang",
    trim: "EcoBoost",
    price: 19400,
    mileage: 63200,
    city: "Fresno",
    state: "CA",
    distance: 7,
    dealerName: "Fresno Ford",
    dealerPhone: "(559) 555-0741",
    dealerRating: 3.8,
    dealerWebsite: "https://fresnoford.com",
    dealerAddress: "3636 N Blackstone Ave, Fresno, CA 93726",
    dealerHours: [
      { day: "Mon – Fri", hours: "9:00 AM – 8:00 PM" },
      { day: "Saturday", hours: "9:00 AM – 6:00 PM" },
      { day: "Sunday", hours: "11:00 AM – 4:00 PM" },
    ],
    dealerReviews: [
      { author: "Ryan S.", rating: 3, text: "Car was priced a bit high but they did come down after some back-and-forth. Accident history disclosed.", date: "Mar 2026" },
      { author: "Jessica B.", rating: 4, text: "Fun buying experience for a fun car. Dealer was a Mustang enthusiast which helped.", date: "Jan 2026" },
    ],
    verified: true,
    verifiedBadges: ["Licensed Dealer"],
    dealScore: 58,
    dealLabel: "Fair Price",
    titleStatus: "Clean",
    accidents: 1,
    daysListed: 44,
    listingUrl: "https://example.com/listing/8",
    marketValue: 18900,
    sellerType: "Dealer",
    lat: 36.7612,
    lng: -119.7631,
    mpgCity: 22,
    mpgHwy: 31,
    color: "Race Red",
  },
  {
    id: "9",
    year: 2019,
    make: "Chevrolet",
    model: "Equinox",
    trim: "LS",
    price: 22100,
    mileage: 49800,
    city: "Visalia",
    state: "CA",
    distance: 45,
    dealerName: "Visalia Chevy",
    dealerPhone: "(559) 555-0889",
    dealerRating: 4.0,
    dealerWebsite: "https://visaliachevy.com",
    dealerAddress: "4024 W Mineral King Ave, Visalia, CA 93291",
    dealerHours: STANDARD_HOURS,
    dealerReviews: [
      { author: "Frank D.", rating: 4, text: "Good deal on this Equinox. They matched a competitor's price without any hassle.", date: "May 2026" },
      { author: "Maria C.", rating: 4, text: "Clean lot, polite staff. The car was freshly detailed when I picked it up.", date: "Mar 2026" },
    ],
    verified: true,
    verifiedBadges: ["Licensed Dealer", "Verified Inventory"],
    dealScore: 72,
    dealLabel: "Good Deal",
    titleStatus: "Clean",
    accidents: 0,
    daysListed: 12,
    listingUrl: "https://example.com/listing/9",
    marketValue: 23500,
    sellerType: "Dealer",
    lat: 36.3302,
    lng: -119.2921,
    mpgCity: 26,
    mpgHwy: 32,
    color: "Mosaic Black",
  },
  {
    id: "10",
    year: 2018,
    make: "Subaru",
    model: "Outback",
    trim: "2.5i",
    price: 23800,
    mileage: 58100,
    city: "Fresno",
    state: "CA",
    distance: 4,
    dealerName: "Valley Subaru",
    dealerPhone: "(559) 555-0912",
    dealerRating: 3.6,
    dealerWebsite: "https://valleysubaru.com",
    dealerAddress: "6070 N Blackstone Ave, Fresno, CA 93710",
    dealerHours: [
      { day: "Mon – Fri", hours: "9:00 AM – 7:00 PM" },
      { day: "Saturday", hours: "9:00 AM – 5:00 PM" },
      { day: "Sunday", hours: "Closed" },
    ],
    dealerReviews: [
      { author: "Greg O.", rating: 2, text: "Priced this Outback well above market. Wouldn't budge. Would look elsewhere first.", date: "Feb 2026" },
      { author: "Hannah J.", rating: 4, text: "Staff was helpful, but this particular Outback is overpriced compared to similar listings.", date: "Jan 2026" },
    ],
    verified: true,
    verifiedBadges: ["Licensed Dealer"],
    dealScore: 44,
    dealLabel: "Overpriced",
    titleStatus: "Clean",
    accidents: 0,
    daysListed: 67,
    listingUrl: "https://example.com/listing/10",
    marketValue: 20100,
    sellerType: "Dealer",
    lat: 36.7544,
    lng: -119.8134,
    mpgCity: 25,
    mpgHwy: 32,
    color: "Ice Silver",
  },
  {
    id: "11",
    year: 2017,
    make: "Toyota",
    model: "Corolla",
    trim: "LE",
    price: 15900,
    mileage: 62400,
    city: "Hanford",
    state: "CA",
    distance: 37,
    dealerName: "Kings County Toyota",
    dealerPhone: "(559) 555-1034",
    dealerRating: 4.5,
    dealerWebsite: "https://kingscountytoyota.com",
    dealerAddress: "500 N 11th Ave, Hanford, CA 93230",
    dealerHours: STANDARD_HOURS,
    dealerReviews: [
      { author: "Patricia H.", rating: 5, text: "Outstanding service! They gave me a fair trade and matched my financing. Very trustworthy dealer.", date: "Apr 2026" },
      { author: "Andrew L.", rating: 4, text: "Drove from Fresno — totally worth it. The Corolla was in better shape than the listing photos.", date: "Mar 2026" },
    ],
    verified: true,
    verifiedBadges: ["Licensed Dealer", "Trusted Seller", "Verified Inventory"],
    dealScore: 76,
    dealLabel: "Good Deal",
    titleStatus: "Clean",
    accidents: 0,
    daysListed: 9,
    listingUrl: "https://example.com/listing/11",
    marketValue: 16800,
    sellerType: "Dealer",
    lat: 36.3274,
    lng: -119.6457,
    mpgCity: 28,
    mpgHwy: 36,
    color: "Classic Silver",
  },
  {
    id: "12",
    year: 2020,
    make: "Honda",
    model: "CR-V",
    trim: "EX",
    price: 28400,
    mileage: 29200,
    city: "Fresno",
    state: "CA",
    distance: 6,
    dealerName: "Central Valley Honda",
    dealerPhone: "(559) 555-0234",
    dealerRating: 4.3,
    dealerWebsite: "https://centralvalleyhonda.com",
    dealerAddress: "4790 W Shaw Ave, Fresno, CA 93722",
    dealerHours: [
      { day: "Mon – Fri", hours: "8:30 AM – 8:00 PM" },
      { day: "Saturday", hours: "9:00 AM – 7:00 PM" },
      { day: "Sunday", hours: "10:00 AM – 5:00 PM" },
    ],
    dealerReviews: [
      { author: "Sandra L.", rating: 4, text: "Great Honda dealer. The CR-V EX is loaded — easy to see the value here.", date: "May 2026" },
      { author: "Mike T.", rating: 5, text: "Paperwork was smooth, car was detailed perfectly. Would recommend.", date: "Apr 2026" },
    ],
    verified: true,
    verifiedBadges: ["Licensed Dealer", "Trusted Seller", "Verified Inventory"],
    dealScore: 77,
    dealLabel: "Good Deal",
    titleStatus: "Clean",
    accidents: 0,
    daysListed: 11,
    listingUrl: "https://example.com/listing/12",
    marketValue: 30100,
    sellerType: "Dealer",
    lat: 36.7382,
    lng: -119.8088,
    mpgCity: 28,
    mpgHwy: 34,
    color: "Sonic Gray Pearl",
  },
  {
    id: "13",
    year: 2022,
    make: "Toyota",
    model: "Camry",
    trim: "SE",
    price: 27900,
    mileage: 18400,
    city: "Los Angeles",
    state: "CA",
    distance: 220,
    dealerName: "LA Auto Center",
    dealerPhone: "(213) 555-1156",
    dealerRating: 4.2,
    dealerWebsite: "https://laautocenter.com",
    dealerAddress: "8401 S Vermont Ave, Los Angeles, CA 90044",
    dealerHours: [
      { day: "Mon – Fri", hours: "9:00 AM – 8:00 PM" },
      { day: "Saturday", hours: "9:00 AM – 7:00 PM" },
      { day: "Sunday", hours: "10:00 AM – 5:00 PM" },
    ],
    dealerReviews: [
      { author: "Olivia R.", rating: 5, text: "Low mileage, like-new Camry at a great price. Dealer had all service records and a fresh detail.", date: "May 2026" },
      { author: "David K.", rating: 4, text: "Worth the drive from Fresno. Saved over $2k vs anything local.", date: "Apr 2026" },
    ],
    verified: true,
    verifiedBadges: ["Licensed Dealer", "Trusted Seller", "Verified Inventory"],
    dealScore: 83,
    dealLabel: "Steal Deal",
    titleStatus: "Clean",
    accidents: 0,
    daysListed: 5,
    listingUrl: "https://example.com/listing/13",
    marketValue: 30500,
    sellerType: "Dealer",
    lat: 34.0522,
    lng: -118.2437,
    mpgCity: 28,
    mpgHwy: 39,
    color: "Midnight Black",
  },
  {
    id: "14",
    year: 2019,
    make: "Mazda",
    model: "CX-5",
    trim: "Sport",
    price: 22600,
    mileage: 41300,
    city: "Sacramento",
    state: "CA",
    distance: 185,
    dealerName: "Capital City Mazda",
    dealerPhone: "(916) 555-1278",
    dealerRating: 4.8,
    dealerWebsite: "https://capitalcitymazda.com",
    dealerAddress: "2500 Auburn Blvd, Sacramento, CA 95821",
    dealerHours: [
      { day: "Mon – Fri", hours: "8:00 AM – 8:00 PM" },
      { day: "Saturday", hours: "9:00 AM – 6:00 PM" },
      { day: "Sunday", hours: "11:00 AM – 5:00 PM" },
    ],
    dealerReviews: [
      { author: "Sophie N.", rating: 5, text: "Highest rated for a reason. Immaculate car, honest staff, fair financing. Couldn't be happier.", date: "May 2026" },
      { author: "Bryan F.", rating: 5, text: "Drove up from Fresno — no regrets. They even had cold water and snacks in the waiting area.", date: "Mar 2026" },
      { author: "Aisha T.", rating: 5, text: "Transparent process start to finish. The CX-5 was priced well below similar listings in Sacramento.", date: "Feb 2026" },
    ],
    verified: true,
    verifiedBadges: ["Licensed Dealer", "Trusted Seller", "Verified Inventory"],
    dealScore: 81,
    dealLabel: "Steal Deal",
    titleStatus: "Clean",
    accidents: 0,
    daysListed: 7,
    listingUrl: "https://example.com/listing/14",
    marketValue: 24400,
    sellerType: "Dealer",
    lat: 38.5816,
    lng: -121.4944,
    mpgCity: 26,
    mpgHwy: 31,
    color: "Soul Red Crystal",
  },
  {
    id: "15",
    year: 2016,
    make: "BMW",
    model: "3 Series",
    trim: "328i",
    price: 22900,
    mileage: 72800,
    city: "Fresno",
    state: "CA",
    distance: 9,
    dealerName: "Private Seller",
    dealerPhone: "(559) 555-1399",
    dealerRating: 0,
    dealerWebsite: "",
    dealerAddress: "Fresno, CA 93720",
    dealerHours: [],
    dealerReviews: [],
    verified: false,
    verifiedBadges: [],
    dealScore: 35,
    dealLabel: "Overpriced",
    titleStatus: "Clean",
    accidents: 2,
    daysListed: 89,
    listingUrl: "https://example.com/listing/15",
    marketValue: 18500,
    sellerType: "Private",
    lat: 36.7195,
    lng: -119.7655,
    mpgCity: 20,
    mpgHwy: 30,
    color: "Alpine White",
  },
];

interface CarContextType {
  allCars: Car[];
  filteredCars: Car[];
  favorites: string[];
  compareList: string[];
  filters: Filters;
  searchQuery: string;
  currentCity: string;
  setSearchQuery: (q: string) => void;
  setCurrentCity: (city: string) => void;
  setFilters: (f: Filters) => void;
  toggleFavorite: (id: string) => void;
  addToCompare: (id: string) => void;
  removeFromCompare: (id: string) => void;
  clearCompare: () => void;
  getCarById: (id: string) => Car | undefined;
}

const CarContext = createContext<CarContextType | null>(null);

export function CarProvider({ children }: { children: React.ReactNode }) {
  const [favorites, setFavorites] = useState<string[]>([]);
  const [compareList, setCompareList] = useState<string[]>([]);
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentCity, setCurrentCity] = useState("Fresno, CA");

  useEffect(() => {
    AsyncStorage.getItem("favorites").then((v) => {
      if (v) setFavorites(JSON.parse(v));
    });
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((prev) => {
      const next = prev.includes(id)
        ? prev.filter((f) => f !== id)
        : [...prev, id];
      AsyncStorage.setItem("favorites", JSON.stringify(next));
      return next;
    });
  }, []);

  const addToCompare = useCallback((id: string) => {
    setCompareList((prev) => {
      if (prev.includes(id) || prev.length >= 4) return prev;
      return [...prev, id];
    });
  }, []);

  const removeFromCompare = useCallback((id: string) => {
    setCompareList((prev) => prev.filter((c) => c !== id));
  }, []);

  const clearCompare = useCallback(() => setCompareList([]), []);

  const getCarById = useCallback(
    (id: string) => ALL_CARS.find((c) => c.id === id),
    []
  );

  const filteredCars = React.useMemo(() => {
    let result = [...ALL_CARS];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (c) =>
          `${c.year} ${c.make} ${c.model} ${c.trim}`.toLowerCase().includes(q)
      );
    }

    result = result.filter(
      (c) =>
        c.distance <= filters.distance &&
        c.price >= filters.minPrice &&
        c.price <= filters.maxPrice &&
        c.mileage <= filters.maxMileage
    );

    if (filters.titleStatus.length > 0) {
      result = result.filter((c) => filters.titleStatus.includes(c.titleStatus));
    }
    if (filters.sellerType.length > 0) {
      result = result.filter((c) => filters.sellerType.includes(c.sellerType));
    }
    if (filters.dealLabels.length > 0) {
      result = result.filter((c) => filters.dealLabels.includes(c.dealLabel));
    }

    result.sort((a, b) => {
      if (filters.sortBy === "price") return a.price - b.price;
      if (filters.sortBy === "dealScore") return b.dealScore - a.dealScore;
      if (filters.sortBy === "mileage") return a.mileage - b.mileage;
      return a.distance - b.distance;
    });

    return result;
  }, [searchQuery, filters]);

  return (
    <CarContext.Provider
      value={{
        allCars: ALL_CARS,
        filteredCars,
        favorites,
        compareList,
        filters,
        searchQuery,
        currentCity,
        setSearchQuery,
        setCurrentCity,
        setFilters,
        toggleFavorite,
        addToCompare,
        removeFromCompare,
        clearCompare,
        getCarById,
      }}
    >
      {children}
    </CarContext.Provider>
  );
}

export function useCars() {
  const ctx = useContext(CarContext);
  if (!ctx) throw new Error("useCars must be used within CarProvider");
  return ctx;
}

export function getDealColor(label: DealLabel): string {
  switch (label) {
    case "Steal Deal":
      return "#00E676";
    case "Good Deal":
      return "#F5C518";
    case "Fair Price":
      return "#FF9500";
    case "Overpriced":
      return "#FF3B5C";
  }
}

export function getScoreColor(score: number): string {
  if (score >= 80) return "#00E676";
  if (score >= 65) return "#F5C518";
  if (score >= 50) return "#FF9500";
  return "#FF3B5C";
}

export function formatPrice(price: number): string {
  return `$${price.toLocaleString()}`;
}

export function formatMileage(miles: number): string {
  return `${miles.toLocaleString()} mi`;
}

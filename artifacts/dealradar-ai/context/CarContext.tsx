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
export type VehicleCategory = "Economy" | "Luxury" | "Sports" | "Exotic";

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
  vehicleCategory: VehicleCategory;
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
  vehicleCategories: string[];
  makeBrand?: string;
  sortBy: "price" | "dealScore" | "mileage" | "distance";
}

const DEFAULT_FILTERS: Filters = {
  distance: 500,
  minPrice: 0,
  maxPrice: 500000,
  maxMileage: 300000,
  titleStatus: [],
  sellerType: [],
  dealLabels: [],
  vehicleCategories: [],
  makeBrand: undefined,
  sortBy: "dealScore",
};

const STANDARD_HOURS: DealerHours[] = [
  { day: "Mon – Fri", hours: "9:00 AM – 7:00 PM" },
  { day: "Saturday", hours: "9:00 AM – 6:00 PM" },
  { day: "Sunday", hours: "11:00 AM – 4:00 PM" },
];

const ALL_CARS: Car[] = [
  // ─── Economy ──────────────────────────────────────────────────────────────
  {
    id: "1",
    year: 2016, make: "Toyota", model: "Camry", trim: "LE",
    price: 13499, mileage: 71200, city: "Fresno", state: "CA", distance: 0,
    vehicleCategory: "Economy",
    dealerName: "Valley Auto Group", dealerPhone: "(559) 555-0191",
    dealerRating: 4.6, dealerWebsite: "https://valleyautogroup.com",
    dealerAddress: "3820 N Blackstone Ave, Fresno, CA 93726",
    dealerHours: STANDARD_HOURS,
    dealerReviews: [
      { author: "Marcus T.", rating: 5, text: "Bought my Camry here — no-pressure sales team and very transparent with CarFax. Walked out feeling great about the deal.", date: "Apr 2026" },
      { author: "Priya S.", rating: 4, text: "Good selection and honest pricing. Dealer was upfront about the minor ding on the rear bumper.", date: "Mar 2026" },
      { author: "James R.", rating: 5, text: "Best used car dealer in the valley. Fair prices, quick paperwork.", date: "Jan 2026" },
    ],
    verified: true, verifiedBadges: ["Licensed Dealer", "Trusted Seller", "Verified Inventory"],
    dealScore: 87, dealLabel: "Steal Deal", titleStatus: "Clean", accidents: 0, daysListed: 8,
    listingUrl: "https://example.com/listing/1", marketValue: 14800, sellerType: "Dealer",
    lat: 36.7378, lng: -119.7871, mpgCity: 25, mpgHwy: 35, color: "Midnight Black",
    crossCityDeal: { city: "San Diego", state: "CA", savings: 1799 },
  },
  {
    id: "2",
    year: 2019, make: "Honda", model: "Accord", trim: "Sport",
    price: 21900, mileage: 42500, city: "Fresno", state: "CA", distance: 3,
    vehicleCategory: "Economy",
    dealerName: "Central Valley Honda", dealerPhone: "(559) 555-0234",
    dealerRating: 4.3, dealerWebsite: "https://centralvalleyhonda.com",
    dealerAddress: "4790 W Shaw Ave, Fresno, CA 93722",
    dealerHours: [
      { day: "Mon – Fri", hours: "8:30 AM – 8:00 PM" },
      { day: "Saturday", hours: "9:00 AM – 7:00 PM" },
      { day: "Sunday", hours: "10:00 AM – 5:00 PM" },
    ],
    dealerReviews: [
      { author: "Sandra L.", rating: 4, text: "Smooth buying experience. Finance team found me a better rate than my bank.", date: "May 2026" },
      { author: "Kevin M.", rating: 5, text: "Certified pre-owned process was well explained. Very happy with my Accord.", date: "Feb 2026" },
    ],
    verified: true, verifiedBadges: ["Licensed Dealer", "Verified Inventory"],
    dealScore: 74, dealLabel: "Good Deal", titleStatus: "Clean", accidents: 0, daysListed: 14,
    listingUrl: "https://example.com/listing/2", marketValue: 23400, sellerType: "Dealer",
    lat: 36.7441, lng: -119.7916, mpgCity: 29, mpgHwy: 38, color: "Sonic Gray Pearl",
  },
  {
    id: "3",
    year: 2017, make: "Nissan", model: "Altima", trim: "S",
    price: 14200, mileage: 68400, city: "Clovis", state: "CA", distance: 8,
    vehicleCategory: "Economy",
    dealerName: "Clovis Nissan", dealerPhone: "(559) 555-0378",
    dealerRating: 4.1, dealerWebsite: "https://clovisnissan.com",
    dealerAddress: "1565 Shaw Ave, Clovis, CA 93611",
    dealerHours: STANDARD_HOURS,
    dealerReviews: [
      { author: "Amy C.", rating: 4, text: "They disclosed the prior accident upfront. Price reflected the history fairly.", date: "Apr 2026" },
      { author: "Derek N.", rating: 3, text: "Decent experience but the wait time was long. Car was exactly as described.", date: "Mar 2026" },
    ],
    verified: true, verifiedBadges: ["Licensed Dealer", "Trusted Seller"],
    dealScore: 71, dealLabel: "Good Deal", titleStatus: "Clean", accidents: 1, daysListed: 22,
    listingUrl: "https://example.com/listing/3", marketValue: 14900, sellerType: "Dealer",
    lat: 36.8252, lng: -119.7029, mpgCity: 27, mpgHwy: 37, color: "Brilliant Silver",
  },
  {
    id: "4",
    year: 2020, make: "Toyota", model: "RAV4", trim: "XLE",
    price: 26500, mileage: 33100, city: "Fresno", state: "CA", distance: 5,
    vehicleCategory: "Economy",
    dealerName: "Fresno Toyota", dealerPhone: "(559) 555-0412",
    dealerRating: 4.7, dealerWebsite: "https://fresnotoyota.com",
    dealerAddress: "5580 N Blackstone Ave, Fresno, CA 93710",
    dealerHours: [
      { day: "Mon – Fri", hours: "8:00 AM – 8:00 PM" },
      { day: "Saturday", hours: "8:00 AM – 7:00 PM" },
      { day: "Sunday", hours: "10:00 AM – 5:00 PM" },
    ],
    dealerReviews: [
      { author: "Tina W.", rating: 5, text: "Excellent Toyota certified buying experience. Car was spotless.", date: "May 2026" },
      { author: "Raj P.", rating: 5, text: "No-haggle pricing, trade-in was fair. Will be back for my next vehicle.", date: "Apr 2026" },
      { author: "Lisa M.", rating: 4, text: "Great inventory. Staff was knowledgeable about all RAV4 trim differences.", date: "Feb 2026" },
    ],
    verified: true, verifiedBadges: ["Licensed Dealer", "Trusted Seller", "Verified Inventory"],
    dealScore: 79, dealLabel: "Good Deal", titleStatus: "Clean", accidents: 0, daysListed: 6,
    listingUrl: "https://example.com/listing/4", marketValue: 28200, sellerType: "Dealer",
    lat: 36.7501, lng: -119.8021, mpgCity: 27, mpgHwy: 34, color: "Blueprint",
  },
  {
    id: "5",
    year: 2018, make: "Honda", model: "Civic", trim: "LX",
    price: 17800, mileage: 55000, city: "Madera", state: "CA", distance: 24,
    vehicleCategory: "Economy",
    dealerName: "Madera Auto Sales", dealerPhone: "(559) 555-0567",
    dealerRating: 3.9, dealerWebsite: "https://maderaauto.com",
    dealerAddress: "216 N Gateway Dr, Madera, CA 93637",
    dealerHours: [
      { day: "Mon – Sat", hours: "9:00 AM – 6:00 PM" },
      { day: "Sunday", hours: "Closed" },
    ],
    dealerReviews: [
      { author: "Carlos G.", rating: 4, text: "Small but reputable lot. The Civic was well-maintained and priced fairly.", date: "Mar 2026" },
      { author: "Beth A.", rating: 3, text: "OK experience. Not much room for negotiation but staff was friendly.", date: "Jan 2026" },
    ],
    verified: true, verifiedBadges: ["Licensed Dealer"],
    dealScore: 65, dealLabel: "Fair Price", titleStatus: "Clean", accidents: 0, daysListed: 31,
    listingUrl: "https://example.com/listing/5", marketValue: 17500, sellerType: "Dealer",
    lat: 36.9613, lng: -120.0607, mpgCity: 31, mpgHwy: 40, color: "Lunar Silver",
  },
  {
    id: "6",
    year: 2016, make: "Toyota", model: "Camry", trim: "LE",
    price: 11700, mileage: 84300, city: "San Diego", state: "CA", distance: 278,
    vehicleCategory: "Economy",
    dealerName: "SD Auto Warehouse", dealerPhone: "(619) 555-0188",
    dealerRating: 4.4, dealerWebsite: "https://sdautowarehouse.com",
    dealerAddress: "7430 Clairemont Mesa Blvd, San Diego, CA 92111",
    dealerHours: STANDARD_HOURS,
    dealerReviews: [
      { author: "Elena V.", rating: 5, text: "Drove down from Fresno for this deal and it was 100% worth it. Saved nearly $1,800.", date: "May 2026" },
      { author: "Tom H.", rating: 4, text: "Very smooth process, car looked exactly like the photos.", date: "Apr 2026" },
    ],
    verified: true, verifiedBadges: ["Licensed Dealer", "Trusted Seller", "Verified Inventory"],
    dealScore: 92, dealLabel: "Steal Deal", titleStatus: "Clean", accidents: 0, daysListed: 3,
    listingUrl: "https://example.com/listing/6", marketValue: 14800, sellerType: "Dealer",
    lat: 32.7157, lng: -117.1611, mpgCity: 25, mpgHwy: 35, color: "Super White",
  },
  {
    id: "7",
    year: 2021, make: "Hyundai", model: "Elantra", trim: "SE",
    price: 18900, mileage: 28400, city: "Fresno", state: "CA", distance: 2,
    vehicleCategory: "Economy",
    dealerName: "Fresno Hyundai", dealerPhone: "(559) 555-0623",
    dealerRating: 4.2, dealerWebsite: "https://fresnohyundai.com",
    dealerAddress: "5330 N Blackstone Ave, Fresno, CA 93710",
    dealerHours: STANDARD_HOURS,
    dealerReviews: [
      { author: "Natalie K.", rating: 4, text: "Good selection of Hyundais. Salesperson was patient and didn't rush us at all.", date: "Apr 2026" },
      { author: "Victor P.", rating: 4, text: "Solid dealer. Hyundai's warranty made this a no-brainer for our family.", date: "Feb 2026" },
    ],
    verified: true, verifiedBadges: ["Licensed Dealer", "Trusted Seller"],
    dealScore: 68, dealLabel: "Good Deal", titleStatus: "Clean", accidents: 0, daysListed: 18,
    listingUrl: "https://example.com/listing/7", marketValue: 20100, sellerType: "Dealer",
    lat: 36.7299, lng: -119.7741, mpgCity: 33, mpgHwy: 43, color: "Cyber Gray",
  },
  {
    id: "9",
    year: 2019, make: "Chevrolet", model: "Equinox", trim: "LS",
    price: 22100, mileage: 49800, city: "Visalia", state: "CA", distance: 45,
    vehicleCategory: "Economy",
    dealerName: "Visalia Chevy", dealerPhone: "(559) 555-0889",
    dealerRating: 4.0, dealerWebsite: "https://visaliachevy.com",
    dealerAddress: "4024 W Mineral King Ave, Visalia, CA 93291",
    dealerHours: STANDARD_HOURS,
    dealerReviews: [
      { author: "Frank D.", rating: 4, text: "Good deal on this Equinox. They matched a competitor's price without any hassle.", date: "May 2026" },
      { author: "Maria C.", rating: 4, text: "Clean lot, polite staff. The car was freshly detailed when I picked it up.", date: "Mar 2026" },
    ],
    verified: true, verifiedBadges: ["Licensed Dealer", "Verified Inventory"],
    dealScore: 72, dealLabel: "Good Deal", titleStatus: "Clean", accidents: 0, daysListed: 12,
    listingUrl: "https://example.com/listing/9", marketValue: 23500, sellerType: "Dealer",
    lat: 36.3302, lng: -119.2921, mpgCity: 26, mpgHwy: 32, color: "Mosaic Black",
  },
  {
    id: "11",
    year: 2017, make: "Toyota", model: "Corolla", trim: "LE",
    price: 15900, mileage: 62400, city: "Hanford", state: "CA", distance: 37,
    vehicleCategory: "Economy",
    dealerName: "Kings County Toyota", dealerPhone: "(559) 555-1034",
    dealerRating: 4.5, dealerWebsite: "https://kingscountytoyota.com",
    dealerAddress: "500 N 11th Ave, Hanford, CA 93230",
    dealerHours: STANDARD_HOURS,
    dealerReviews: [
      { author: "Patricia H.", rating: 5, text: "Outstanding service! Fair trade and matched my financing. Very trustworthy dealer.", date: "Apr 2026" },
      { author: "Andrew L.", rating: 4, text: "Drove from Fresno — totally worth it. Car was in better shape than the listing photos.", date: "Mar 2026" },
    ],
    verified: true, verifiedBadges: ["Licensed Dealer", "Trusted Seller", "Verified Inventory"],
    dealScore: 76, dealLabel: "Good Deal", titleStatus: "Clean", accidents: 0, daysListed: 9,
    listingUrl: "https://example.com/listing/11", marketValue: 16800, sellerType: "Dealer",
    lat: 36.3274, lng: -119.6457, mpgCity: 28, mpgHwy: 36, color: "Classic Silver",
  },
  {
    id: "12",
    year: 2020, make: "Honda", model: "CR-V", trim: "EX",
    price: 28400, mileage: 29200, city: "Fresno", state: "CA", distance: 6,
    vehicleCategory: "Economy",
    dealerName: "Central Valley Honda", dealerPhone: "(559) 555-0234",
    dealerRating: 4.3, dealerWebsite: "https://centralvalleyhonda.com",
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
    verified: true, verifiedBadges: ["Licensed Dealer", "Trusted Seller", "Verified Inventory"],
    dealScore: 77, dealLabel: "Good Deal", titleStatus: "Clean", accidents: 0, daysListed: 11,
    listingUrl: "https://example.com/listing/12", marketValue: 30100, sellerType: "Dealer",
    lat: 36.7382, lng: -119.8088, mpgCity: 28, mpgHwy: 34, color: "Sonic Gray Pearl",
  },
  {
    id: "13",
    year: 2022, make: "Toyota", model: "Camry", trim: "SE",
    price: 27900, mileage: 18400, city: "Los Angeles", state: "CA", distance: 220,
    vehicleCategory: "Economy",
    dealerName: "LA Auto Center", dealerPhone: "(213) 555-1156",
    dealerRating: 4.2, dealerWebsite: "https://laautocenter.com",
    dealerAddress: "8401 S Vermont Ave, Los Angeles, CA 90044",
    dealerHours: [
      { day: "Mon – Fri", hours: "9:00 AM – 8:00 PM" },
      { day: "Saturday", hours: "9:00 AM – 7:00 PM" },
      { day: "Sunday", hours: "10:00 AM – 5:00 PM" },
    ],
    dealerReviews: [
      { author: "Olivia R.", rating: 5, text: "Low mileage, like-new Camry at a great price. Dealer had all service records.", date: "May 2026" },
      { author: "David K.", rating: 4, text: "Worth the drive from Fresno. Saved over $2k vs anything local.", date: "Apr 2026" },
    ],
    verified: true, verifiedBadges: ["Licensed Dealer", "Trusted Seller", "Verified Inventory"],
    dealScore: 83, dealLabel: "Steal Deal", titleStatus: "Clean", accidents: 0, daysListed: 5,
    listingUrl: "https://example.com/listing/13", marketValue: 30500, sellerType: "Dealer",
    lat: 34.0522, lng: -118.2437, mpgCity: 28, mpgHwy: 39, color: "Midnight Black",
  },
  {
    id: "14",
    year: 2019, make: "Mazda", model: "CX-5", trim: "Sport",
    price: 22600, mileage: 41300, city: "Sacramento", state: "CA", distance: 185,
    vehicleCategory: "Economy",
    dealerName: "Capital City Mazda", dealerPhone: "(916) 555-1278",
    dealerRating: 4.8, dealerWebsite: "https://capitalcitymazda.com",
    dealerAddress: "2500 Auburn Blvd, Sacramento, CA 95821",
    dealerHours: [
      { day: "Mon – Fri", hours: "8:00 AM – 8:00 PM" },
      { day: "Saturday", hours: "9:00 AM – 6:00 PM" },
      { day: "Sunday", hours: "11:00 AM – 5:00 PM" },
    ],
    dealerReviews: [
      { author: "Sophie N.", rating: 5, text: "Highest rated for a reason. Immaculate car, honest staff, fair financing.", date: "May 2026" },
      { author: "Bryan F.", rating: 5, text: "Drove up from Fresno — no regrets. Priced well below similar listings in Sacramento.", date: "Mar 2026" },
    ],
    verified: true, verifiedBadges: ["Licensed Dealer", "Trusted Seller", "Verified Inventory"],
    dealScore: 81, dealLabel: "Steal Deal", titleStatus: "Clean", accidents: 0, daysListed: 7,
    listingUrl: "https://example.com/listing/14", marketValue: 24400, sellerType: "Dealer",
    lat: 38.5816, lng: -121.4944, mpgCity: 26, mpgHwy: 31, color: "Soul Red Crystal",
  },

  // ─── Sports ───────────────────────────────────────────────────────────────
  {
    id: "8",
    year: 2015, make: "Ford", model: "Mustang", trim: "EcoBoost",
    price: 19400, mileage: 63200, city: "Fresno", state: "CA", distance: 7,
    vehicleCategory: "Sports",
    dealerName: "Fresno Ford", dealerPhone: "(559) 555-0741",
    dealerRating: 3.8, dealerWebsite: "https://fresnoford.com",
    dealerAddress: "3636 N Blackstone Ave, Fresno, CA 93726",
    dealerHours: [
      { day: "Mon – Fri", hours: "9:00 AM – 8:00 PM" },
      { day: "Saturday", hours: "9:00 AM – 6:00 PM" },
      { day: "Sunday", hours: "11:00 AM – 4:00 PM" },
    ],
    dealerReviews: [
      { author: "Ryan S.", rating: 3, text: "Car was priced a bit high but they did come down after some back-and-forth.", date: "Mar 2026" },
      { author: "Jessica B.", rating: 4, text: "Fun buying experience for a fun car. Dealer was a Mustang enthusiast which helped.", date: "Jan 2026" },
    ],
    verified: true, verifiedBadges: ["Licensed Dealer"],
    dealScore: 58, dealLabel: "Fair Price", titleStatus: "Clean", accidents: 1, daysListed: 44,
    listingUrl: "https://example.com/listing/8", marketValue: 18900, sellerType: "Dealer",
    lat: 36.7612, lng: -119.7631, mpgCity: 22, mpgHwy: 31, color: "Race Red",
  },
  {
    id: "16",
    year: 2019, make: "Chevrolet", model: "Corvette", trim: "Grand Sport",
    price: 38500, mileage: 24100, city: "Los Angeles", state: "CA", distance: 220,
    vehicleCategory: "Sports",
    dealerName: "LA Sports Cars", dealerPhone: "(213) 555-2201",
    dealerRating: 4.7, dealerWebsite: "https://lasportscars.com",
    dealerAddress: "1200 S Figueroa St, Los Angeles, CA 90015",
    dealerHours: [
      { day: "Mon – Fri", hours: "9:00 AM – 7:00 PM" },
      { day: "Saturday", hours: "10:00 AM – 6:00 PM" },
      { day: "Sunday", hours: "11:00 AM – 4:00 PM" },
    ],
    dealerReviews: [
      { author: "Derek T.", rating: 5, text: "The C7 Grand Sport is an absolute steal at this price. No-pressure dealership, all CarFax history provided.", date: "May 2026" },
      { author: "Michelle R.", rating: 5, text: "Flew in from Sacramento to buy this Corvette. Worth every penny.", date: "Apr 2026" },
    ],
    verified: true, verifiedBadges: ["Licensed Dealer", "Trusted Seller", "Verified Inventory"],
    dealScore: 84, dealLabel: "Steal Deal", titleStatus: "Clean", accidents: 0, daysListed: 9,
    listingUrl: "https://example.com/listing/16", marketValue: 43500, sellerType: "Dealer",
    lat: 34.0400, lng: -118.2620, mpgCity: 16, mpgHwy: 25, color: "Torch Red",
    crossCityDeal: { city: "Los Angeles", state: "CA", savings: 5000 },
  },
  {
    id: "17",
    year: 2021, make: "Chevrolet", model: "Corvette", trim: "Stingray 3LT",
    price: 61900, mileage: 8200, city: "Fresno", state: "CA", distance: 12,
    vehicleCategory: "Sports",
    dealerName: "Fresno Motor Sports", dealerPhone: "(559) 555-2380",
    dealerRating: 4.5, dealerWebsite: "https://fresnomotorsports.com",
    dealerAddress: "6200 N Blackstone Ave, Fresno, CA 93710",
    dealerHours: STANDARD_HOURS,
    dealerReviews: [
      { author: "James K.", rating: 5, text: "The C8 mid-engine layout is a game changer. This dealership had the best price in California.", date: "May 2026" },
      { author: "Amber S.", rating: 5, text: "Incredible car, incredible deal. Team was knowledgeable about every C8 spec.", date: "Mar 2026" },
    ],
    verified: true, verifiedBadges: ["Licensed Dealer", "Trusted Seller", "Verified Inventory"],
    dealScore: 78, dealLabel: "Good Deal", titleStatus: "Clean", accidents: 0, daysListed: 14,
    listingUrl: "https://example.com/listing/17", marketValue: 68500, sellerType: "Dealer",
    lat: 36.7560, lng: -119.8100, mpgCity: 15, mpgHwy: 27, color: "Arctic White",
  },
  {
    id: "18",
    year: 2018, make: "Porsche", model: "911", trim: "Carrera",
    price: 74900, mileage: 31400, city: "San Diego", state: "CA", distance: 278,
    vehicleCategory: "Sports",
    dealerName: "Porsche San Diego", dealerPhone: "(619) 555-3101",
    dealerRating: 4.9, dealerWebsite: "https://porschesandiego.com",
    dealerAddress: "4090 Calle Fortunada, San Diego, CA 92123",
    dealerHours: [
      { day: "Mon – Fri", hours: "8:30 AM – 6:00 PM" },
      { day: "Saturday", hours: "9:00 AM – 5:00 PM" },
      { day: "Sunday", hours: "Closed" },
    ],
    dealerReviews: [
      { author: "Alex P.", rating: 5, text: "Certified Porsche Pre-Owned with full inspection records. Exactly as described. Worth the drive.", date: "May 2026" },
      { author: "Cynthia W.", rating: 5, text: "The CPO process gave us confidence. Porsche SD is the gold standard for used 911s.", date: "Apr 2026" },
    ],
    verified: true, verifiedBadges: ["Licensed Dealer", "Trusted Seller", "Verified Inventory"],
    dealScore: 76, dealLabel: "Good Deal", titleStatus: "Clean", accidents: 0, daysListed: 11,
    listingUrl: "https://example.com/listing/18", marketValue: 81000, sellerType: "Dealer",
    lat: 32.8328, lng: -117.1553, mpgCity: 18, mpgHwy: 25, color: "Guards Red",
  },
  {
    id: "22",
    year: 2020, make: "BMW", model: "M3", trim: "Competition",
    price: 58900, mileage: 21800, city: "Los Angeles", state: "CA", distance: 220,
    vehicleCategory: "Sports",
    dealerName: "LA Luxury Motors", dealerPhone: "(213) 555-4401",
    dealerRating: 4.4, dealerWebsite: "https://laluxurymotors.com",
    dealerAddress: "5801 Wilshire Blvd, Los Angeles, CA 90036",
    dealerHours: [
      { day: "Mon – Fri", hours: "9:00 AM – 7:00 PM" },
      { day: "Saturday", hours: "10:00 AM – 6:00 PM" },
      { day: "Sunday", hours: "11:00 AM – 4:00 PM" },
    ],
    dealerReviews: [
      { author: "Kevin L.", rating: 4, text: "The F80 M3 Competition is a benchmark sports sedan. Deal was fair and the team was straightforward.", date: "Apr 2026" },
      { author: "Stephanie G.", rating: 4, text: "Good experience. Car has all the features listed and runs perfectly.", date: "Feb 2026" },
    ],
    verified: true, verifiedBadges: ["Licensed Dealer", "Verified Inventory"],
    dealScore: 69, dealLabel: "Good Deal", titleStatus: "Clean", accidents: 0, daysListed: 19,
    listingUrl: "https://example.com/listing/22", marketValue: 64000, sellerType: "Dealer",
    lat: 34.0611, lng: -118.3581, mpgCity: 17, mpgHwy: 23, color: "San Marino Blue",
  },
  {
    id: "25",
    year: 2018, make: "Dodge", model: "Challenger", trim: "SRT Hellcat",
    price: 43500, mileage: 31200, city: "Fresno", state: "CA", distance: 8,
    vehicleCategory: "Sports",
    dealerName: "Fresno Dodge", dealerPhone: "(559) 555-5001",
    dealerRating: 4.1, dealerWebsite: "https://fresnododge.com",
    dealerAddress: "4550 N Blackstone Ave, Fresno, CA 93710",
    dealerHours: STANDARD_HOURS,
    dealerReviews: [
      { author: "Tom R.", rating: 5, text: "707 horsepower for under $45k is insane value. Dealer was upfront about everything.", date: "May 2026" },
      { author: "Jessica F.", rating: 4, text: "Hellcat is exactly what you'd expect — loud, fast, and fun. Good buying experience.", date: "Mar 2026" },
    ],
    verified: true, verifiedBadges: ["Licensed Dealer", "Trusted Seller"],
    dealScore: 73, dealLabel: "Good Deal", titleStatus: "Clean", accidents: 0, daysListed: 16,
    listingUrl: "https://example.com/listing/25", marketValue: 47500, sellerType: "Dealer",
    lat: 36.7432, lng: -119.7980, mpgCity: 13, mpgHwy: 21, color: "Pitch Black",
  },
  {
    id: "26",
    year: 2021, make: "Ford", model: "Mustang", trim: "Shelby GT500",
    price: 74500, mileage: 6800, city: "Los Angeles", state: "CA", distance: 220,
    vehicleCategory: "Sports",
    dealerName: "LA Performance Auto", dealerPhone: "(213) 555-5202",
    dealerRating: 4.6, dealerWebsite: "https://laperformanceauto.com",
    dealerAddress: "3200 Santa Monica Blvd, Los Angeles, CA 90404",
    dealerHours: [
      { day: "Mon – Fri", hours: "9:00 AM – 7:00 PM" },
      { day: "Saturday", hours: "10:00 AM – 6:00 PM" },
      { day: "Sunday", hours: "Closed" },
    ],
    dealerReviews: [
      { author: "Brian H.", rating: 5, text: "The GT500 is Ford's masterpiece — 760hp with under 7k miles. A rare find at this price.", date: "May 2026" },
      { author: "Nancy D.", rating: 5, text: "Superb condition, fully optioned. Best GT500 price I found after 3 months of searching.", date: "Apr 2026" },
    ],
    verified: true, verifiedBadges: ["Licensed Dealer", "Trusted Seller", "Verified Inventory"],
    dealScore: 71, dealLabel: "Good Deal", titleStatus: "Clean", accidents: 0, daysListed: 22,
    listingUrl: "https://example.com/listing/26", marketValue: 80000, sellerType: "Dealer",
    lat: 34.0220, lng: -118.4915, mpgCity: 12, mpgHwy: 18, color: "Twister Orange",
  },

  // ─── Luxury ───────────────────────────────────────────────────────────────
  {
    id: "10",
    year: 2018, make: "Subaru", model: "Outback", trim: "2.5i",
    price: 23800, mileage: 58100, city: "Fresno", state: "CA", distance: 4,
    vehicleCategory: "Economy",
    dealerName: "Valley Subaru", dealerPhone: "(559) 555-0912",
    dealerRating: 3.6, dealerWebsite: "https://valleysubaru.com",
    dealerAddress: "6070 N Blackstone Ave, Fresno, CA 93710",
    dealerHours: [
      { day: "Mon – Fri", hours: "9:00 AM – 7:00 PM" },
      { day: "Saturday", hours: "9:00 AM – 5:00 PM" },
      { day: "Sunday", hours: "Closed" },
    ],
    dealerReviews: [
      { author: "Greg O.", rating: 2, text: "Priced this Outback well above market. Wouldn't budge. Would look elsewhere first.", date: "Feb 2026" },
      { author: "Hannah J.", rating: 4, text: "Staff was helpful, but this particular Outback is overpriced.", date: "Jan 2026" },
    ],
    verified: true, verifiedBadges: ["Licensed Dealer"],
    dealScore: 44, dealLabel: "Overpriced", titleStatus: "Clean", accidents: 0, daysListed: 67,
    listingUrl: "https://example.com/listing/10", marketValue: 20100, sellerType: "Dealer",
    lat: 36.7544, lng: -119.8134, mpgCity: 25, mpgHwy: 32, color: "Ice Silver",
  },
  {
    id: "15",
    year: 2016, make: "BMW", model: "3 Series", trim: "328i",
    price: 22900, mileage: 72800, city: "Fresno", state: "CA", distance: 9,
    vehicleCategory: "Luxury",
    dealerName: "Private Seller", dealerPhone: "(559) 555-1399",
    dealerRating: 0, dealerWebsite: "",
    dealerAddress: "Fresno, CA 93720", dealerHours: [], dealerReviews: [],
    verified: false, verifiedBadges: [],
    dealScore: 35, dealLabel: "Overpriced", titleStatus: "Clean", accidents: 2, daysListed: 89,
    listingUrl: "https://example.com/listing/15", marketValue: 18500, sellerType: "Private",
    lat: 36.7195, lng: -119.7655, mpgCity: 20, mpgHwy: 30, color: "Alpine White",
  },
  {
    id: "19",
    year: 2021, make: "Porsche", model: "Cayenne", trim: "S",
    price: 59900, mileage: 18700, city: "Sacramento", state: "CA", distance: 185,
    vehicleCategory: "Luxury",
    dealerName: "Capital Porsche", dealerPhone: "(916) 555-3300",
    dealerRating: 4.8, dealerWebsite: "https://capitalporsche.com",
    dealerAddress: "2790 Bradshaw Rd, Sacramento, CA 95827",
    dealerHours: [
      { day: "Mon – Fri", hours: "8:00 AM – 6:00 PM" },
      { day: "Saturday", hours: "9:00 AM – 5:00 PM" },
      { day: "Sunday", hours: "Closed" },
    ],
    dealerReviews: [
      { author: "Sarah M.", rating: 5, text: "The Cayenne S is an incredible luxury SUV. Capital Porsche had impeccable service.", date: "May 2026" },
      { author: "Robert J.", rating: 5, text: "CPO Porsche with full records. Fair pricing, no games.", date: "Apr 2026" },
    ],
    verified: true, verifiedBadges: ["Licensed Dealer", "Trusted Seller", "Verified Inventory"],
    dealScore: 73, dealLabel: "Good Deal", titleStatus: "Clean", accidents: 0, daysListed: 13,
    listingUrl: "https://example.com/listing/19", marketValue: 65000, sellerType: "Dealer",
    lat: 38.5500, lng: -121.4100, mpgCity: 18, mpgHwy: 23, color: "Jet Black Metallic",
  },
  {
    id: "20",
    year: 2021, make: "Tesla", model: "Model 3", trim: "Performance",
    price: 41500, mileage: 22100, city: "Sacramento", state: "CA", distance: 185,
    vehicleCategory: "Luxury",
    dealerName: "Tesla Certified Pre-Owned", dealerPhone: "(916) 555-3540",
    dealerRating: 4.6, dealerWebsite: "https://tesla.com/used",
    dealerAddress: "1601 Response Rd, Sacramento, CA 95815",
    dealerHours: [
      { day: "Mon – Fri", hours: "9:00 AM – 6:00 PM" },
      { day: "Saturday", hours: "10:00 AM – 5:00 PM" },
      { day: "Sunday", hours: "11:00 AM – 4:00 PM" },
    ],
    dealerReviews: [
      { author: "Kai M.", rating: 5, text: "Tesla CPO process was seamless. Model 3 Performance does 0–60 in 3.1 seconds — unreal for this price.", date: "May 2026" },
      { author: "Laura P.", rating: 4, text: "Saved $1,200/yr vs gas since switching. Tesla's app and Autopilot are worth every penny.", date: "Mar 2026" },
    ],
    verified: true, verifiedBadges: ["Licensed Dealer", "Trusted Seller", "Verified Inventory"],
    dealScore: 80, dealLabel: "Steal Deal", titleStatus: "Clean", accidents: 0, daysListed: 8,
    listingUrl: "https://example.com/listing/20", marketValue: 46500, sellerType: "Dealer",
    lat: 38.5900, lng: -121.4800, mpgCity: 0, mpgHwy: 0, color: "Pearl White Multi-Coat",
  },
  {
    id: "21",
    year: 2022, make: "Tesla", model: "Model S", trim: "Long Range",
    price: 84900, mileage: 14300, city: "Los Angeles", state: "CA", distance: 220,
    vehicleCategory: "Luxury",
    dealerName: "SoCal Tesla", dealerPhone: "(310) 555-3780",
    dealerRating: 4.5, dealerWebsite: "https://tesla.com/used",
    dealerAddress: "10850 Wilshire Blvd, Los Angeles, CA 90024",
    dealerHours: [
      { day: "Mon – Fri", hours: "9:00 AM – 7:00 PM" },
      { day: "Saturday", hours: "10:00 AM – 6:00 PM" },
      { day: "Sunday", hours: "11:00 AM – 5:00 PM" },
    ],
    dealerReviews: [
      { author: "Marcus B.", rating: 5, text: "Model S with 405-mile range. No gas, no oil changes, ridiculous performance. Great price vs new.", date: "May 2026" },
      { author: "Tiffany W.", rating: 4, text: "The interior feels like a spaceship. CPO process was smooth — no dealership games.", date: "Apr 2026" },
    ],
    verified: true, verifiedBadges: ["Licensed Dealer", "Trusted Seller", "Verified Inventory"],
    dealScore: 76, dealLabel: "Good Deal", titleStatus: "Clean", accidents: 0, daysListed: 11,
    listingUrl: "https://example.com/listing/21", marketValue: 92000, sellerType: "Dealer",
    lat: 34.0590, lng: -118.4480, mpgCity: 0, mpgHwy: 0, color: "Midnight Silver Metallic",
  },
  {
    id: "23",
    year: 2021, make: "Mercedes-Benz", model: "C300", trim: "4MATIC",
    price: 34800, mileage: 28400, city: "Fresno", state: "CA", distance: 5,
    vehicleCategory: "Luxury",
    dealerName: "Central Valley Mercedes", dealerPhone: "(559) 555-4600",
    dealerRating: 4.5, dealerWebsite: "https://centralvalleymbusa.com",
    dealerAddress: "5490 N Blackstone Ave, Fresno, CA 93710",
    dealerHours: [
      { day: "Mon – Fri", hours: "8:30 AM – 6:30 PM" },
      { day: "Saturday", hours: "9:00 AM – 5:00 PM" },
      { day: "Sunday", hours: "Closed" },
    ],
    dealerReviews: [
      { author: "Diana K.", rating: 5, text: "The C300 4MATIC is perfectly suited for the Central Valley. Fresno MB is top tier.", date: "May 2026" },
      { author: "Antonio V.", rating: 4, text: "Fair deal on a beautiful car. Certified Pre-Owned with MB warranty remaining.", date: "Apr 2026" },
    ],
    verified: true, verifiedBadges: ["Licensed Dealer", "Trusted Seller", "Verified Inventory"],
    dealScore: 72, dealLabel: "Good Deal", titleStatus: "Clean", accidents: 0, daysListed: 16,
    listingUrl: "https://example.com/listing/23", marketValue: 38500, sellerType: "Dealer",
    lat: 36.7480, lng: -119.8030, mpgCity: 22, mpgHwy: 30, color: "Selenite Grey",
  },
  {
    id: "24",
    year: 2019, make: "Lexus", model: "IS 350", trim: "F Sport",
    price: 33900, mileage: 38100, city: "Clovis", state: "CA", distance: 8,
    vehicleCategory: "Luxury",
    dealerName: "Fresno Lexus", dealerPhone: "(559) 555-4810",
    dealerRating: 4.7, dealerWebsite: "https://fresnolexus.com",
    dealerAddress: "6870 N Blackstone Ave, Fresno, CA 93710",
    dealerHours: [
      { day: "Mon – Fri", hours: "8:00 AM – 7:00 PM" },
      { day: "Saturday", hours: "9:00 AM – 6:00 PM" },
      { day: "Sunday", hours: "11:00 AM – 5:00 PM" },
    ],
    dealerReviews: [
      { author: "Christine N.", rating: 5, text: "IS 350 F Sport is the best kept secret in used luxury. Lexus reliability with BMW-level driving.", date: "Apr 2026" },
      { author: "Michael T.", rating: 5, text: "Exceptional service and a genuinely great car. Highly recommend.", date: "Mar 2026" },
    ],
    verified: true, verifiedBadges: ["Licensed Dealer", "Trusted Seller", "Verified Inventory"],
    dealScore: 75, dealLabel: "Good Deal", titleStatus: "Clean", accidents: 0, daysListed: 14,
    listingUrl: "https://example.com/listing/24", marketValue: 37200, sellerType: "Dealer",
    lat: 36.8200, lng: -119.7050, mpgCity: 19, mpgHwy: 26, color: "Obsidian Black",
  },
  {
    id: "27",
    year: 2022, make: "Audi", model: "Q8", trim: "S Line Premium",
    price: 64900, mileage: 19200, city: "San Diego", state: "CA", distance: 278,
    vehicleCategory: "Luxury",
    dealerName: "Audi San Diego", dealerPhone: "(619) 555-5500",
    dealerRating: 4.6, dealerWebsite: "https://audisandiego.com",
    dealerAddress: "4455 Mission Bay Dr, San Diego, CA 92109",
    dealerHours: [
      { day: "Mon – Fri", hours: "8:00 AM – 6:00 PM" },
      { day: "Saturday", hours: "9:00 AM – 5:00 PM" },
      { day: "Sunday", hours: "Closed" },
    ],
    dealerReviews: [
      { author: "Nicholas P.", rating: 5, text: "The Q8 S Line is stunning in every way. Audi SD has the best CPO process I've experienced.", date: "Apr 2026" },
      { author: "Samantha R.", rating: 4, text: "Gorgeous car at a fair price. The virtual cockpit alone is worth the upgrade.", date: "Mar 2026" },
    ],
    verified: true, verifiedBadges: ["Licensed Dealer", "Trusted Seller", "Verified Inventory"],
    dealScore: 70, dealLabel: "Good Deal", titleStatus: "Clean", accidents: 0, daysListed: 18,
    listingUrl: "https://example.com/listing/27", marketValue: 71000, sellerType: "Dealer",
    lat: 32.7900, lng: -117.2200, mpgCity: 17, mpgHwy: 22, color: "Glacier White",
  },

  // ─── Exotic ───────────────────────────────────────────────────────────────
  {
    id: "28",
    year: 2020, make: "Audi", model: "R8", trim: "V10 Quattro",
    price: 148900, mileage: 9100, city: "Los Angeles", state: "CA", distance: 220,
    vehicleCategory: "Exotic",
    dealerName: "Beverly Hills Exotics", dealerPhone: "(310) 555-7200",
    dealerRating: 4.9, dealerWebsite: "https://beverlyhillsexotics.com",
    dealerAddress: "9601 Wilshire Blvd, Beverly Hills, CA 90210",
    dealerHours: [
      { day: "Mon – Fri", hours: "9:00 AM – 6:00 PM" },
      { day: "Saturday", hours: "10:00 AM – 5:00 PM" },
      { day: "Sunday", hours: "By appointment" },
    ],
    dealerReviews: [
      { author: "Richard A.", rating: 5, text: "The R8 V10 is a naturally aspirated masterpiece. BH Exotics is the best exotic dealer in California.", date: "May 2026" },
      { author: "Elena M.", rating: 5, text: "Every detail about this car is perfect. Dealer was meticulous and professional.", date: "Apr 2026" },
    ],
    verified: true, verifiedBadges: ["Licensed Dealer", "Trusted Seller", "Verified Inventory"],
    dealScore: 72, dealLabel: "Good Deal", titleStatus: "Clean", accidents: 0, daysListed: 21,
    listingUrl: "https://example.com/listing/28", marketValue: 162000, sellerType: "Dealer",
    lat: 34.0736, lng: -118.3990, mpgCity: 13, mpgHwy: 20, color: "Daytona Gray",
  },
  {
    id: "29",
    year: 2019, make: "Lamborghini", model: "Huracán", trim: "EVO",
    price: 218000, mileage: 7400, city: "San Diego", state: "CA", distance: 278,
    vehicleCategory: "Exotic",
    dealerName: "Lamborghini San Diego", dealerPhone: "(619) 555-8100",
    dealerRating: 4.9, dealerWebsite: "https://lamborghinisandiego.com",
    dealerAddress: "8910 Clairemont Mesa Blvd, San Diego, CA 92123",
    dealerHours: [
      { day: "Mon – Fri", hours: "9:00 AM – 5:00 PM" },
      { day: "Saturday", hours: "10:00 AM – 4:00 PM" },
      { day: "Sunday", hours: "By appointment" },
    ],
    dealerReviews: [
      { author: "Christopher V.", rating: 5, text: "Buying a Lamborghini is an experience in itself. The Huracán EVO is absolutely extraordinary.", date: "Apr 2026" },
      { author: "Isabella T.", rating: 5, text: "World-class dealer experience. Every aspect of the purchase was handled perfectly.", date: "Mar 2026" },
    ],
    verified: true, verifiedBadges: ["Licensed Dealer", "Trusted Seller", "Verified Inventory"],
    dealScore: 71, dealLabel: "Good Deal", titleStatus: "Clean", accidents: 0, daysListed: 19,
    listingUrl: "https://example.com/listing/29", marketValue: 235000, sellerType: "Dealer",
    lat: 32.8350, lng: -117.1450, mpgCity: 11, mpgHwy: 16, color: "Arancio Borealis",
  },
  {
    id: "30",
    year: 2017, make: "Ferrari", model: "488", trim: "GTB",
    price: 229900, mileage: 11200, city: "Los Angeles", state: "CA", distance: 220,
    vehicleCategory: "Exotic",
    dealerName: "Ferrari of Beverly Hills", dealerPhone: "(310) 555-9000",
    dealerRating: 5.0, dealerWebsite: "https://ferraribeverlyhills.com",
    dealerAddress: "9765 Wilshire Blvd, Beverly Hills, CA 90212",
    dealerHours: [
      { day: "Mon – Fri", hours: "9:00 AM – 5:00 PM" },
      { day: "Saturday", hours: "10:00 AM – 4:00 PM" },
      { day: "Sunday", hours: "By appointment only" },
    ],
    dealerReviews: [
      { author: "David F.", rating: 5, text: "Ferrari of BH is the pinnacle of automotive retail. The 488 GTB is a mechanical work of art.", date: "May 2026" },
      { author: "Natasha K.", rating: 5, text: "Flawless in every way. Priced $15k below market comps for a Rosso Corsa 488 GTB.", date: "Apr 2026" },
    ],
    verified: true, verifiedBadges: ["Licensed Dealer", "Trusted Seller", "Verified Inventory"],
    dealScore: 70, dealLabel: "Good Deal", titleStatus: "Clean", accidents: 0, daysListed: 28,
    listingUrl: "https://example.com/listing/30", marketValue: 245000, sellerType: "Dealer",
    lat: 34.0680, lng: -118.4040, mpgCity: 10, mpgHwy: 16, color: "Rosso Corsa",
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

    const q = searchQuery.trim().toLowerCase();

    if (q) {
      result = result.filter((c) =>
        `${c.year} ${c.make} ${c.model} ${c.trim} ${c.color}`.toLowerCase().includes(q)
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
    if ((filters.vehicleCategories ?? []).length > 0) {
      result = result.filter((c) => (filters.vehicleCategories ?? []).includes(c.vehicleCategory));
    }
    if (filters.makeBrand) {
      result = result.filter((c) => c.make === filters.makeBrand);
    }

    result.sort((a, b) => {
      // When there's a search query, sort exact make+model matches first
      if (q) {
        const aFull = `${a.year} ${a.make} ${a.model} ${a.trim}`.toLowerCase();
        const bFull = `${b.year} ${b.make} ${b.model} ${b.trim}`.toLowerCase();
        const aScore = aFull === q ? 4 : aFull.startsWith(q) ? 3 : q.split(" ").every((w) => aFull.includes(w)) ? 2 : 1;
        const bScore = bFull === q ? 4 : bFull.startsWith(q) ? 3 : q.split(" ").every((w) => bFull.includes(w)) ? 2 : 1;
        if (aScore !== bScore) return bScore - aScore;
      }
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
    case "Steal Deal": return "#00E676";
    case "Good Deal": return "#F5C518";
    case "Fair Price": return "#FF9500";
    case "Overpriced": return "#FF3B5C";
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

export const DEFAULT_FILTERS_EXPORT = DEFAULT_FILTERS;

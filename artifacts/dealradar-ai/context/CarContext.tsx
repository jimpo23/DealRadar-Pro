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

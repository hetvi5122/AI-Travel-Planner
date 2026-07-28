export type TravelerType = 'Solo' | 'Couple' | 'Family' | 'Friends' | 'Seniors' | 'Backpacker';
export type BudgetType = 'Low' | 'Mid' | 'Luxury' | 'Custom';
export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP' | 'AED' | 'AUD' | 'JPY' | 'CAD';
export type TransportationMode = 'Flight' | 'Train' | 'Car/Cab' | 'Bus' | 'Ferry' | 'Multi-modal';
export type AccommodationType = 'Hotel' | 'Hostel' | 'Resort' | 'Airbnb' | 'Heritage Haveli' | 'Houseboat' | 'Glamping';

export interface TripPreferences {
  fullName: string;
  startingLocation: string;
  destination: string;
  startDate: string;
  endDate: string;
  durationDays: number;
  travelersCount: number;
  travelerType: TravelerType;
  budgetType: BudgetType;
  customBudget?: number;
  currency: CurrencyCode;
  transportation: TransportationMode;
  accommodation: AccommodationType;
  interests: string[];
  dietary: string[];
  specialRequirements: string[];
}

export interface RouteValidation {
  isValid: boolean;
  isOptimal: boolean;
  distanceKm: number;
  estimatedTravelTime: string;
  warning: string | null;
  suggestion: string | null;
  recommendedTransport: TransportationMode[];
}

export interface ActivityItem {
  timeSlot: string;
  title: string;
  description: string;
  location: string;
  duration: string;
  cost: number;
  category: string;
  insiderTip: string;
  imageUrl?: string;
  coordinates?: { lat: number; lng: number };
}

export interface DayItinerary {
  day: number;
  dateStr?: string;
  title: string;
  theme: string;
  morning: ActivityItem;
  afternoon: ActivityItem;
  evening: ActivityItem;
  night: ActivityItem;
  meals: {
    breakfast: string;
    lunch: string;
    dinner: string;
    famousDishes: string[];
  };
  estimatedDayCost: number;
}

export interface HotelRecommendation {
  id: string;
  name: string;
  type: string;
  rating: number;
  pricePerNight: number;
  currency: string;
  location: string;
  description: string;
  amenities: string[];
  imageUrl: string;
  bookingSearchUrl: string;
}

export interface RestaurantRecommendation {
  id: string;
  name: string;
  cuisine: string;
  rating: number;
  avgCostForTwo: number;
  specialtyDishes: string[];
  dietaryFriendly: string[];
  location: string;
  imageUrl: string;
}

export interface ExpenseBreakdown {
  stayTotal: number;
  foodTotal: number;
  activitiesTotal: number;
  transportTotal: number;
  miscellaneous: number;
  grandTotal: number;
  currency: string;
  dailyAverage: number;
}

export interface PackingItem {
  id: string;
  name: string;
  checked: boolean;
  isEssential: boolean;
}

export interface PackingCategory {
  category: string;
  items: PackingItem[];
}

export interface DestinationSummary {
  name: string;
  stateOrCountry: string;
  tagline: string;
  heroImage: string;
  description: string;
  bestTimeToVisit: {
    period: string;
    isSuitableForSelectedDates: boolean;
    reason: string;
  };
  weather: {
    tempRange: string;
    condition: string;
    clothingRecommendation: string;
  };
}

export interface TripItinerary {
  id: string;
  createdAt: string;
  updatedAt?: string;
  isFavorite?: boolean;
  preferences: TripPreferences;
  destinationSummary: DestinationSummary;
  routeValidation: RouteValidation;
  days: DayItinerary[];
  attractions: {
    mustVisit: {
      name: string;
      description: string;
      category: string;
      imageUrl: string;
      estTime: string;
      entryFee: number;
    }[];
    hiddenGems: {
      name: string;
      description: string;
      whySpecial: string;
      imageUrl: string;
    }[];
    nearbyDayTrips: {
      name: string;
      distance: string;
      description: string;
    }[];
  };
  hotels: HotelRecommendation[];
  restaurants: RestaurantRecommendation[];
  transportation: {
    intercityOption: string;
    localTransport: string;
    estimatedFares: string;
    proTips: string[];
  };
  expenseBreakdown: ExpenseBreakdown;
  packingChecklist: PackingCategory[];
  shopping: {
    marketName: string;
    famousFor: string;
    bargainingTip: string;
  }[];
  nightlifeAndActivities: {
    name: string;
    type: string;
    description: string;
  }[];
  cultureAndLanguage: {
    culturalEtiquette: string[];
    localLanguage: string;
    usefulPhrases: {
      phrase: string;
      translation: string;
      pronunciation: string;
    }[];
  };
  emergencyContacts: {
    police: string;
    medical: string;
    touristHelpline: string;
    nearestHospital: string;
  };
  instagramSpots: {
    name: string;
    location: string;
    bestTimeForPhoto: string;
    tip: string;
  }[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  appliedChanges?: string[];
}

export interface UserProfile {
  fullName: string;
  email: string;
  homeLocation: string;
  defaultCurrency: CurrencyCode;
  favoriteDestinations: string[];
  avatarUrl: string;
}

export interface DestinationCard {
  id: string;
  name: string;
  stateOrCountry: string;
  country: 'India' | 'International';
  tagline: string;
  imageUrl: string;
  rating: number;
  reviewsCount: number;
  bestMonths: string;
  avgBudgetPerDay: number;
  vibe: ('Romantic' | 'Adventure' | 'Family' | 'Heritage' | 'Beach' | 'Spiritual' | 'Nature' | 'Nightlife' | 'Friends')[];
  popularFor: string[];
}

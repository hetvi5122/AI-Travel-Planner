import { TripPreferences, TripItinerary, RouteValidation } from '../types';
import { getDestinationImage, getAccurateBestTimeToVisit, getAccurateWeatherForDates } from '../utils/destinationInfo';

// City coordinates map (lat, lng) for popular Indian and global cities
const CITY_COORDINATES: Record<string, [number, number]> = {
  // Indian Metro & Popular Cities
  'delhi': [28.6139, 77.2090],
  'new delhi': [28.6139, 77.2090],
  'mumbai': [19.0760, 72.8777],
  'bombay': [19.0760, 72.8777],
  'jaipur': [26.9124, 75.7873],
  'udaipur': [24.5854, 73.7125],
  'jodhpur': [26.2389, 73.0243],
  'jaisalmer': [26.9157, 70.9083],
  'agra': [27.1767, 78.0081],
  'goa': [15.2993, 74.1240],
  'panaji': [15.4989, 73.8278],
  'bangalore': [12.9716, 77.5946],
  'bengaluru': [12.9716, 77.5946],
  'chennai': [13.0827, 80.2707],
  'madras': [13.0827, 80.2707],
  'kolkata': [22.5726, 88.3639],
  'calcutta': [22.5726, 88.3639],
  'hyderabad': [17.3850, 78.4867],
  'pune': [18.5204, 73.8567],
  'ahmedabad': [23.0225, 72.5714],
  'surat': [21.1702, 72.8311],
  'srinagar': [34.0837, 74.7973],
  'leh': [34.1526, 77.5771],
  'ladakh': [34.1526, 77.5771],
  'shimla': [31.1048, 77.1734],
  'manali': [32.2432, 77.1892],
  'dharamshala': [32.2190, 76.3234],
  'mcleodganj': [32.2426, 76.3213],
  'rishikesh': [30.0869, 78.2676],
  'haridwar': [29.9457, 78.1642],
  'dehradun': [30.3165, 78.0322],
  'mussoorie': [30.4598, 78.0644],
  'nainital': [29.3919, 79.4542],
  'varanasi': [25.3176, 82.9739],
  'lucknow': [26.8467, 80.9462],
  'amritsar': [31.6340, 74.8723],
  'chandigarh': [30.7333, 76.7794],
  'kochi': [9.9312, 76.2673],
  'cochin': [9.9312, 76.2673],
  'munnar': [10.0889, 77.0595],
  'alleppey': [9.4981, 76.3388],
  'alappuzha': [9.4981, 76.3388],
  'kerala': [10.8505, 76.2711],
  'ooty': [11.4102, 76.6950],
  'kodaikanal': [10.2381, 77.4892],
  'coorg': [12.3375, 75.8069],
  'madikeri': [12.4244, 75.7382],
  'gangtok': [27.3389, 88.6065],
  'sikkim': [27.5330, 88.5122],
  'darjeeling': [27.0410, 88.2663],
  'shillong': [25.5788, 91.8933],
  'meghalaya': [25.4670, 91.3662],
  'port blair': [11.6234, 92.7265],
  'andaman': [11.7401, 92.6586],

  // International Destinations
  'dubai': [25.2048, 55.2708],
  'abu dhabi': [24.4539, 54.3773],
  'paris': [48.8566, 2.3522],
  'london': [51.5074, -0.1278],
  'tokyo': [35.6762, 139.6503],
  'singapore': [1.3521, 103.8198],
  'bangkok': [13.7563, 100.5018],
  'phuket': [7.8804, 98.3923],
  'thailand': [13.7563, 100.5018],
  'bali': [-8.4095, 115.1889],
  'denpasar': [-8.6705, 115.2126],
  'rome': [41.9028, 12.4964],
  'venice': [45.4408, 12.3155],
  'zurich': [47.3769, 8.5417],
  'switzerland': [46.8182, 8.2275],
  'amsterdam': [52.3676, 4.9041],
  'new york': [40.7128, -74.0060],
  'san francisco': [37.7749, -122.4194],
  'los angeles': [34.0522, -118.2437],
  'sydney': [-33.8688, 151.2093],
  'maldives': [3.2028, 73.2207],
  'male': [4.1755, 73.5093]
};

// Calculate Haversine distance in km
function calculateHaversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const directKm = R * c;
  return Math.round(directKm * 1.25);
}

// Find coordinates or estimate
function getCoords(placeName: string): [number, number] | null {
  if (!placeName) return null;
  const clean = placeName.trim().toLowerCase();
  for (const [key, coords] of Object.entries(CITY_COORDINATES)) {
    if (clean.includes(key) || key.includes(clean)) {
      return coords;
    }
  }
  return null;
}

// Estimate accurate distance in km between starting location and destination
export function calculateAccurateDistanceKm(starting: string, destination: string): number {
  const coordsStart = getCoords(starting);
  const coordsDest = getCoords(destination);

  if (coordsStart && coordsDest) {
    const dist = calculateHaversineDistance(coordsStart[0], coordsStart[1], coordsDest[0], coordsDest[1]);
    return Math.max(25, dist);
  }

  // Fallback hash-based distance calculation if custom unknown place
  let hash = 0;
  const str = (starting + destination).toLowerCase();
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  const positiveHash = Math.abs(hash);
  return 220 + (positiveHash % 880);
}

// Format travel duration into accurate hours and minutes
export function calculateAccurateTravelTime(distanceKm: number, transport: string): string {
  const mode = (transport || 'Flight').toLowerCase();
  let totalHours = 0;
  let modeLabel = '';

  if (mode.includes('flight') || mode.includes('plane') || mode.includes('air')) {
    totalHours = (distanceKm / 750) + 1.75;
    modeLabel = 'Flight';
  } else if (mode.includes('train') || mode.includes('rail')) {
    totalHours = (distanceKm / 70) + 0.5;
    modeLabel = 'Train';
  } else if (mode.includes('bus')) {
    totalHours = (distanceKm / 50) + 0.5;
    modeLabel = 'Bus';
  } else {
    totalHours = (distanceKm / 65);
    modeLabel = 'Car Drive';
  }

  const hours = Math.floor(totalHours);
  const minutes = Math.round((totalHours - hours) * 60);

  if (hours === 0) {
    return `${minutes} mins (${modeLabel})`;
  } else if (minutes === 0) {
    return `${hours} hrs (${modeLabel})`;
  } else {
    return `${hours} hrs ${minutes} mins (${modeLabel})`;
  }
}

export function validateRoute(starting: string, destination: string, transport: string): RouteValidation {
  const startClean = starting ? starting.trim() : 'Origin';
  const destClean = destination ? destination.trim() : 'Destination';
  const transportClean = transport || 'Flight';

  const destLower = destClean.toLowerCase();
  const transportLower = transportClean.toLowerCase();

  const distanceKm = calculateAccurateDistanceKm(startClean, destClean);
  const estimatedTravelTime = calculateAccurateTravelTime(distanceKm, transportClean);

  const isIsland = destLower.includes('andaman') || destLower.includes('nicobar') || destLower.includes('lakshadweep') || destLower.includes('maldives') || destLower.includes('bali');
  const isInternational = destLower.includes('paris') || destLower.includes('tokyo') || destLower.includes('dubai') || destLower.includes('rome') || destLower.includes('switzerland') || destLower.includes('london') || destLower.includes('bali') || destLower.includes('thailand') || destLower.includes('singapore');
  const isFarHimalayan = destLower.includes('ladakh') || destLower.includes('leh') || destLower.includes('spiti') || destLower.includes('meghalaya') || destLower.includes('sikkim');

  if (isIsland && (transportLower.includes('train') || transportLower.includes('car') || transportLower.includes('bus'))) {
    return {
      isValid: false,
      isOptimal: false,
      distanceKm,
      estimatedTravelTime: 'Requires Flight / Ferry',
      warning: `Overland transport (${transportClean}) is impossible to ${destClean} because it is across maritime waters. You must choose Flight or Ferry.`,
      suggestion: `We strongly recommend flying to the destination airport and taking local speedboats or ferries.`,
      recommendedTransport: ['Flight', 'Ferry']
    };
  }

  if (isInternational && (transportLower.includes('train') || transportLower.includes('car') || transportLower.includes('bus'))) {
    return {
      isValid: false,
      isOptimal: false,
      distanceKm,
      estimatedTravelTime: 'Requires Flight',
      warning: `Road or train transit (${transportClean}) from ${startClean} to ${destClean} involves major international border crossings and oceans. Flight is required.`,
      suggestion: `Book a direct or single-layover flight from your nearest international airport.`,
      recommendedTransport: ['Flight']
    };
  }

  if (isFarHimalayan && transportLower.includes('train')) {
    return {
      isValid: true,
      isOptimal: false,
      distanceKm,
      estimatedTravelTime: `${estimatedTravelTime} + Mountain Drive`,
      warning: `There is no direct railway station in high-altitude ${destClean}. You can take a train to the foothills followed by a scenic mountain drive or flight.`,
      suggestion: `Consider a direct flight or a private 4x4 cab for the mountain passes.`,
      recommendedTransport: ['Flight', 'Car/Cab']
    };
  }

  return {
    isValid: true,
    isOptimal: true,
    distanceKm,
    estimatedTravelTime,
    warning: null,
    suggestion: `Direct route available via ${transportClean}. Distance is approx ${distanceKm.toLocaleString()} km with smooth transit connections.`,
    recommendedTransport: [transportClean as any, 'Flight', 'Car/Cab']
  };
}

export function generateMockItinerary(prefs: TripPreferences): TripItinerary {
  const currencySymbol = prefs.currency === 'INR' ? '₹' : prefs.currency === 'USD' ? '$' : prefs.currency === 'EUR' ? '€' : '£';
  const multiplier = prefs.currency === 'INR' ? 1 : prefs.currency === 'USD' ? 0.012 : 0.011;
  const daysCount = prefs.durationDays || 3;
  const destination = prefs.destination || 'Jaipur, Rajasthan';

  const routeVal = validateRoute(prefs.startingLocation || 'New Delhi', destination, prefs.transportation || 'Flight');

  const formattedDays = [];
  for (let i = 1; i <= daysCount; i++) {
    formattedDays.push({
      day: i,
      title: `Day ${i}: Exploring ${destination} Highlights & Cultural Vibes`,
      theme: i === 1 ? 'Arrival, Orientation & Heritage Walk' : i === daysCount ? 'Souvenir Hunt, Culinary Delights & Departure' : 'Deep Cultural Exploration & Scenic Vista',
      morning: {
        timeSlot: '08:30 AM - 11:30 AM',
        title: `Morning Heritage Tour of ${destination} Landmark`,
        description: `Kickstart your day exploring famous historic architecture and local vibrant morning atmosphere in ${destination}. Perfect for quiet photography.`,
        location: `${destination} Central Heritage Zone`,
        duration: '3 hours',
        cost: Math.round(500 * multiplier),
        category: 'Sightseeing',
        insiderTip: 'Arrive early at opening time to skip long queue lines and catch the soft morning sunlight.',
        imageUrl: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=800&q=80'
      },
      afternoon: {
        timeSlot: '12:30 PM - 03:30 PM',
        title: 'Authentic Regional Lunch & Artisan Quarter Walk',
        description: 'Savor authentic regional dishes cooked with traditional spices, followed by a guided walk through local handicraft markets.',
        location: 'Old Bazaar District',
        duration: '3 hours',
        cost: Math.round(800 * multiplier),
        category: 'Food & Shopping',
        insiderTip: 'Ask the artisans directly for custom handmade souvenirs at fair non-tourist prices.',
        imageUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80'
      },
      evening: {
        timeSlot: '04:30 PM - 07:30 PM',
        title: 'Sunset Viewpoint & Cultural Performance',
        description: 'Head to the highest panoramic elevation to witness a golden hour sunset, accompanied by traditional folk music and tea.',
        location: 'Panorama Sunset Ridge',
        duration: '3 hours',
        cost: Math.round(400 * multiplier),
        category: 'Relaxation & Culture',
        insiderTip: 'Reserve a front-row balcony seat 30 minutes before sunset for uninterrupted views.',
        imageUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80'
      },
      night: {
        timeSlot: '08:00 PM - 10:30 PM',
        title: 'Atmospheric Dinner at Rooftop Heritage Restaurant',
        description: 'Dine under star-lit skies with live acoustic music and chef-special tasting menu tailored to your dietary preferences.',
        location: 'Skyline Terrace Dining',
        duration: '2.5 hours',
        cost: Math.round(1200 * multiplier),
        category: 'Dining',
        insiderTip: 'Try the signature spiced dessert and house-special mocktail/beverage.',
        imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80'
      },
      meals: {
        breakfast: 'Fresh artisanal breakfast, tropical fruit platters & freshly brewed cardamom chai/coffee',
        lunch: 'Traditional local thali or multi-course regional platter with authentic bread & curries',
        dinner: 'Rooftop chef-curated dining with candle-lit ambiance and local desserts',
        famousDishes: ['Local Specialty Curry', 'Signature Woodfired Flatbread', 'Artisanal Kulfi/Dessert']
      },
      estimatedDayCost: Math.round((2900 + (prefs.budgetType === 'Luxury' ? 3000 : 0)) * multiplier)
    });
  }

  const baseStayPerNight = prefs.budgetType === 'Low' ? 1800 : prefs.budgetType === 'Mid' ? 4500 : 12000;
  const baseFoodPerDay = prefs.budgetType === 'Low' ? 1000 : prefs.budgetType === 'Mid' ? 2200 : 5000;
  const stayTotal = Math.round(baseStayPerNight * daysCount * multiplier);
  const foodTotal = Math.round(baseFoodPerDay * daysCount * multiplier);
  const activitiesTotal = Math.round(1500 * daysCount * multiplier);
  const transportTotal = Math.round(1800 * daysCount * multiplier);
  const misc = Math.round(1000 * multiplier);
  const grandTotal = stayTotal + foodTotal + activitiesTotal + transportTotal + misc;

  const bestTime = getAccurateBestTimeToVisit(destination, prefs.startDate, prefs.endDate);
  const weatherInfo = getAccurateWeatherForDates(destination, prefs.startDate, prefs.endDate);
  const heroImg = getDestinationImage(destination);

  return {
    id: `trip-${Date.now()}`,
    createdAt: new Date().toISOString(),
    preferences: prefs,
    destinationSummary: {
      name: destination,
      stateOrCountry: destination.includes('Darjeeling') ? 'West Bengal, India' : destination.includes('Goa') ? 'Goa, India' : destination.includes('Jaipur') ? 'Rajasthan, India' : 'Premier Destination',
      tagline: `Unforgettable ${daysCount}-day journey through ${destination} created for ${prefs.fullName || 'Traveler'}`,
      heroImage: heroImg,
      description: `${destination} offers a magnificent blend of scenic vistas, vibrant cultural heritage, world-class hospitality, and memorable local culinary traditions.`,
      bestTimeToVisit: bestTime,
      weather: weatherInfo
    },
    routeValidation: routeVal,
    days: formattedDays,
    attractions: {
      mustVisit: [
        {
          name: `${destination} Grand Fort & Palace Complex`,
          description: 'A magnificent architectural marvel featuring intricate carvings, panoramic hilltop viewpoints, and rich historical exhibits.',
          category: 'Heritage & History',
          imageUrl: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=800&q=80',
          estTime: '3 Hours',
          entryFee: Math.round(500 * multiplier)
        },
        {
          name: 'Old Town Artisan Market',
          description: 'A bustling maze of cobblestone alleys selling handmade textiles, jewelry, spices, and authentic local crafts.',
          category: 'Culture & Shopping',
          imageUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80',
          estTime: '2.5 Hours',
          entryFee: 0
        },
        {
          name: 'Scenic Lake Promenade',
          description: 'Tranquil waterfront promenade ideal for peaceful morning strolls, boat cruises, and picturesque sunset photos.',
          category: 'Nature & Relaxing',
          imageUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80',
          estTime: '2 Hours',
          entryFee: Math.round(300 * multiplier)
        }
      ],
      hiddenGems: [
        {
          name: 'Secret Stepwell & Courtyard Garden',
          description: 'An ancient, quiet 16th-century stepwell hidden behind old city walls away from crowds.',
          whySpecial: 'Zero tourist crowds, serene acoustics, and incredible geometric photo perspectives.',
          imageUrl: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=800&q=80'
        },
        {
          name: 'Hilltop Monastery & Tea Garden Point',
          description: 'A secluded elevated viewpoint offering 360-degree views of the surrounding valleys and mountain peaks.',
          whySpecial: 'Unbeatable golden-hour lighting and hot herbal tea served by local monks.',
          imageUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80'
        }
      ],
      nearbyDayTrips: [
        {
          name: 'Historic Sanctuary & Wildlife Valley',
          distance: '42 km (1 hour drive)',
          description: 'Scenic countryside excursion featuring wildlife spotting, organic farm visits, and ancient stone ruins.'
        }
      ]
    },
    hotels: [
      {
        id: 'h-1',
        name: `${destination} Heritage Palace Hotel`,
        type: prefs.accommodation || 'Hotel',
        rating: 4.8,
        pricePerNight: Math.round(baseStayPerNight * multiplier),
        currency: currencySymbol,
        location: 'City Center / Lake View Area',
        description: 'Exquisite stay featuring traditional architecture, lush courtyard swimming pool, spa, and rooftop dining.',
        amenities: ['Free High-speed Wi-Fi', 'Swimming Pool', 'Complementary Breakfast', 'Airport Shuttle', 'Spa & Wellness'],
        imageUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80',
        bookingSearchUrl: `https://www.google.com/travel/hotels?q=${encodeURIComponent(destination + ' hotels')}`
      },
      {
        id: 'h-2',
        name: 'The Grand Vista Boutique Resort',
        type: 'Resort',
        rating: 4.7,
        pricePerNight: Math.round(baseStayPerNight * 1.2 * multiplier),
        currency: currencySymbol,
        location: 'Hillside View Road',
        description: 'Peaceful boutique resort surrounded by nature with private balconies, infinity pool, and organic dining.',
        amenities: ['Infinity Pool', 'Mountain View Balcony', 'Yoga Deck', 'Fine Dining Restaurant', 'Parking'],
        imageUrl: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=800&q=80',
        bookingSearchUrl: `https://www.google.com/travel/hotels?q=${encodeURIComponent(destination + ' boutique resort')}`
      }
    ],
    restaurants: [
      {
        id: 'r-1',
        name: 'The Royal Courtyard Fine Dining',
        cuisine: 'Authentic Regional & North Indian Specialty',
        rating: 4.9,
        avgCostForTwo: Math.round(1800 * multiplier),
        specialtyDishes: ['Signature Spiced Curry', 'Garlic Butter Naan', 'Royal Dessert Platter'],
        dietaryFriendly: prefs.dietary.length ? prefs.dietary : ['Pure Vegetarian Options', 'Jain Available', 'Gluten Free'],
        location: 'Near Palace Main Gate',
        imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80'
      },
      {
        id: 'r-2',
        name: 'Spice Route Artisanal Cafe & Bistro',
        cuisine: 'Fusion, Organic Salads, Woodfired Pizza & Fresh Coffee',
        rating: 4.8,
        avgCostForTwo: Math.round(1200 * multiplier),
        specialtyDishes: ['Cold Brew Coffee', 'Fresh Avocado Toast', 'Woodfired Truffle Pizza'],
        dietaryFriendly: ['Vegan', 'Pure Veg', 'Keto Options'],
        location: 'Art District Promenade',
        imageUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80'
      }
    ],
    transportation: {
      intercityOption: `Recommended transit from ${prefs.startingLocation || 'Origin'} via ${prefs.transportation || 'Flight'}`,
      localTransport: 'Pre-paid AC taxis, auto-rickshaws for short distances, and app-based cabs (Uber/Ola/InDrive)',
      estimatedFares: `Local daily transit roughly ${currencySymbol}${Math.round(800 * multiplier)} - ${currencySymbol}${Math.round(1500 * multiplier)} per day`,
      proTips: [
        'Pre-book official prepaid taxi counters at airport or railway station to avoid overcharging.',
        'Use local auto-rickshaws for narrow old-city lanes where big cars cannot enter easily.',
        'Download offline maps for smooth navigation in hilly or remote areas.'
      ]
    },
    expenseBreakdown: {
      stayTotal,
      foodTotal,
      activitiesTotal,
      transportTotal,
      miscellaneous: misc,
      grandTotal,
      currency: currencySymbol,
      dailyAverage: Math.round(grandTotal / daysCount)
    },
    packingChecklist: [
      {
        category: 'Personal Packing Checklist',
        items: [
          { id: 'p1', name: 'Light cotton clothing & comfortable trousers', checked: true, isEssential: true },
          { id: 'p2', name: 'Comfortable walking sneakers / hiking sandals', checked: true, isEssential: true },
          { id: 'p3', name: 'Toiletries & Skincare (Toothbrush, sunscreen SPF50+, moisturizer)', checked: true, isEssential: true },
          { id: 'p4', name: 'Personal medication, Band-aids & hydration sachets', checked: true, isEssential: true },
          { id: 'p5', name: 'Power bank (10000mAh+) & multi-device charging cables', checked: true, isEssential: true },
          { id: 'p6', name: 'Sunglasses, cap/hat & lightweight jacket', checked: false, isEssential: false },
          { id: 'p7', name: 'Reusable water bottle & travel umbrella', checked: false, isEssential: false }
        ]
      },
      {
        category: 'Trip Document Checklist',
        items: [
          { id: 'd1', name: 'Government Photo ID / Passport (Originals + Digital Copy)', checked: true, isEssential: true },
          { id: 'd2', name: 'Flight / Train Boarding Passes & E-Tickets', checked: true, isEssential: true },
          { id: 'd3', name: 'Hotel & Stay Reservation Vouchers', checked: true, isEssential: true },
          { id: 'd4', name: 'Credit/Debit Cards & Local Currency Cash', checked: true, isEssential: true },
          { id: 'd5', name: 'Travel Insurance Policy Card & Emergency Contacts', checked: false, isEssential: false },
          { id: 'd6', name: 'Driver License / Car Rental Voucher (If applicable)', checked: false, isEssential: false }
        ]
      }
    ],
    shopping: [
      {
        marketName: 'Bapu & Johari Market Zone',
        famousFor: 'Handmade textiles, leather footwear, gemstone jewelry, bandhani sarees & wooden artifacts',
        bargainingTip: 'Politely offer 20-30% below the initial quoted price in non-fixed price stalls.'
      }
    ],
    nightlifeAndActivities: [
      {
        name: 'Skyline Terrace Sunset Lounge',
        type: 'Rooftop Bar & Live Acoustic Music',
        description: 'Vibrant outdoor cocktail lounge with craft drinks and panoramic illuminated night views.'
      }
    ],
    cultureAndLanguage: {
      culturalEtiquette: [
        'Remove footwear before entering sacred temples and traditional homes.',
        'Dress modestly when visiting religious sites (shoulders and knees covered).',
        'Always ask politely before taking close-up portraits of local artisans.'
      ],
      localLanguage: 'Hindi & English (Widely spoken)',
      usefulPhrases: [
        { phrase: 'Namaste', translation: 'Hello / Respectful Greeting', pronunciation: 'Nah-mas-tay' },
        { phrase: 'Dhanyawad / Shukriya', translation: 'Thank You', pronunciation: 'Dhan-ya-vaad' },
        { phrase: 'Yeh kitne ka hai?', translation: 'How much does this cost?', pronunciation: 'Yeh kit-nay ka hai' }
      ]
    },
    emergencyContacts: {
      police: '112 (National Emergency Helpline)',
      medical: '108 (Ambulance Service)',
      touristHelpline: '1800-11-1363 (24x7 Toll-Free Tourist Support)',
      nearestHospital: `${destination} Civil & Multispecialty Hospital`
    },
    instagramSpots: [
      {
        name: 'The Golden Arch Courtyard',
        location: `${destination} Main Palace Entrance`,
        bestTimeForPhoto: '07:30 AM (Soft morning glow & zero crowd)',
        tip: 'Stand near the symmetrical doorway arches with a low-angle camera shot.'
      },
      {
        name: 'Rooftop Sunset Cafe Balcony',
        location: 'Old City Ridge Viewpoint',
        bestTimeForPhoto: '05:45 PM (Golden hour & blue hour city lights)',
        tip: 'Capture the warm lanterns against the twilight sky backdrop.'
      }
    ]
  };
}

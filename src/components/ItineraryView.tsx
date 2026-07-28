import React, { useState } from 'react';
import { 
  Sparkles, Calendar, MapPin, DollarSign, Users, Clock, Building2, Utensils, 
  Compass, Heart, Download, Share2, Copy, Trash2, Printer, CheckSquare, 
  Square, Plus, CheckCircle, ExternalLink, BookOpen, PhoneCall, ArrowLeft, 
  RefreshCw, Navigation, Star, ChevronDown, ChevronUp, Edit3, Search, 
  MessageSquare, Send, CreditCard, Ticket, Map, X, Check
} from 'lucide-react';
import { TripItinerary, PackingCategory, HotelRecommendation, RestaurantRecommendation } from '../types';
import { exportItineraryToPDF } from '../utils/pdfExport';
import { calculateAccurateDistanceKm, calculateAccurateTravelTime } from '../data/mockFallbackData';
import { getDestinationImage, getAccurateBestTimeToVisit, getAccurateWeatherForDates } from '../utils/destinationInfo';

interface ItineraryViewProps {
  itinerary: TripItinerary;
  onEdit: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onSave: () => void;
  isSaved: boolean;
  onOpenShareModal: () => void;
  onOpenAssistant: () => void;
}

interface SplitBill {
  id: string;
  title: string;
  paidBy: string;
  amount: number;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export const ItineraryView: React.FC<ItineraryViewProps> = ({
  itinerary,
  onEdit,
  onDuplicate,
  onDelete,
  onSave,
  isSaved,
  onOpenShareModal,
  onOpenAssistant
}) => {
  const [activeTab, setActiveTab] = useState<'days' | 'hotels' | 'food' | 'attractions' | 'expenses' | 'packing' | 'essentials'>('days');
  const [isExportingPDF, setIsExportingPDF] = useState(false);
  
  // Accordion state for Day-Wise Itinerary (initially hidden/collapsed)
  const [expandedDays, setExpandedDays] = useState<Record<number, boolean>>({});

  const toggleDayExpanded = (dayNumber: number) => {
    setExpandedDays(prev => ({
      ...prev,
      [dayNumber]: !prev[dayNumber]
    }));
  };

  const expandAllDays = () => {
    const updated: Record<number, boolean> = {};
    (itinerary.days || []).forEach(d => { updated[d.day] = true; });
    setExpandedDays(updated);
  };

  const collapseAllDays = () => {
    setExpandedDays({});
  };

  // Editable Hotels list
  const [hotelsList, setHotelsList] = useState<HotelRecommendation[]>(itinerary.hotels || []);
  const [editingHotel, setEditingHotel] = useState<HotelRecommendation | null>(null);
  const [isAddingHotel, setIsAddingHotel] = useState(false);
  const [hotelForm, setHotelForm] = useState<Partial<HotelRecommendation>>({
    name: '',
    type: '3-Star Hotel',
    location: '',
    rating: 4.5,
    pricePerNight: 3500,
    currency: 'INR',
    description: '',
    amenities: ['Free WiFi', 'Breakfast Included', 'AC'],
    bookingSearchUrl: 'https://www.booking.com',
    imageUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80'
  });

  // Editable Restaurants list
  const [restaurantsList, setRestaurantsList] = useState<RestaurantRecommendation[]>(itinerary.restaurants || []);
  const [foodSearchQuery, setFoodSearchQuery] = useState('');
  const [selectedCuisineFilter, setSelectedCuisineFilter] = useState('All');
  const [isAddingRestaurant, setIsAddingRestaurant] = useState(false);
  const [restaurantForm, setRestaurantForm] = useState<Partial<RestaurantRecommendation>>({
    name: '',
    cuisine: 'North Indian',
    location: '',
    rating: 4.6,
    avgCostForTwo: 1200,
    specialtyDishes: ['Thali', 'Special Gravy'],
    dietaryFriendly: ['Veg', 'Non-Veg']
  });

  // Split Bills State
  const [splitTravelersCount, setSplitTravelersCount] = useState<number>(
    itinerary.preferences?.travelersCount || 2
  );
  const [billsList, setBillsList] = useState<SplitBill[]>([
    { id: '1', title: 'Hotel / Accommodation Advance', paidBy: itinerary.preferences?.fullName || 'Traveler 1', amount: Math.round((itinerary.expenseBreakdown?.stayTotal || 6000) * 0.6) },
    { id: '2', title: 'Flight / Train Tickets', paidBy: 'Traveler 2', amount: Math.round(itinerary.expenseBreakdown?.transportTotal || 2000) }
  ]);
  const [newBillTitle, setNewBillTitle] = useState('');
  const [newBillPaidBy, setNewBillPaidBy] = useState('');
  const [newBillAmount, setNewBillAmount] = useState<number | ''>('');

  // AI Chatbox State inside Culture & Contacts tab
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'ai',
      text: `Hello! I'm your AI Travel Assistant for ${itinerary.destinationSummary?.name || 'your trip'}. Ask me anything about local attractions, hidden places, street food, or weather tips!`,
      timestamp: 'Just now'
    }
  ]);
  const [chatInputText, setChatInputText] = useState('');
  const [isChatThinking, setIsChatThinking] = useState(false);

  // Local packing checklist state
  const DEFAULT_PACKING_CATEGORIES: PackingCategory[] = [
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
  ];

  const [packingCategories, setPackingCategories] = useState<PackingCategory[]>(() => {
    if (itinerary.packingChecklist && itinerary.packingChecklist.length > 0) {
      return itinerary.packingChecklist;
    }
    return DEFAULT_PACKING_CATEGORIES;
  });
  const [newPackingItemText, setNewPackingItemText] = useState('');
  const [selectedPackingCategory, setSelectedPackingCategory] = useState<string>('Personal Packing Checklist');

  const togglePackingItem = (categoryIndex: number, itemIndex: number) => {
    setPackingCategories(prev =>
      prev.map((cat, cIdx) => {
        if (cIdx !== categoryIndex) return cat;
        return {
          ...cat,
          items: cat.items.map((item, iIdx) => {
            if (iIdx !== itemIndex) return item;
            return { ...item, checked: !item.checked };
          })
        };
      })
    );
  };

  const handleAddPackingItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPackingItemText.trim()) return;

    setPackingCategories(prev =>
      prev.map(cat => {
        if (cat.category !== selectedPackingCategory) return cat;
        return {
          ...cat,
          items: [
            ...cat.items,
            {
              id: `custom-${Date.now()}`,
              name: newPackingItemText.trim(),
              checked: false,
              isEssential: false
            }
          ]
        };
      })
    );
    setNewPackingItemText('');
  };

  const handleDownloadPDF = async () => {
    setIsExportingPDF(true);
    try {
      const destName = dest.name || 'Itinerary';
      await exportItineraryToPDF('itinerary-printable-content', `${destName.replace(/[^a-z0-9]/gi, '-')}-Itinerary.pdf`);
    } catch (err) {
      console.error('PDF export failed, falling back to print dialog:', err);
      window.print();
    } finally {
      setIsExportingPDF(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // Safe fallback getters
  const getFamousLandmarkImage = (destinationName: string): string => {
    const name = destinationName.toLowerCase();
    if (name.includes('dubai')) return 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1600&q=80'; // Burj Khalifa
    if (name.includes('paris')) return 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1600&q=80'; // Eiffel Tower
    if (name.includes('taj') || name.includes('agra')) return 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1600&q=80'; // Taj Mahal
    if (name.includes('goa')) return 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1600&q=80'; // Baga Beach
    if (name.includes('jaipur')) return 'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1600&q=80'; // Hawa Mahal
    if (name.includes('manali') || name.includes('shimla')) return 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1600&q=80'; // Solang Valley Snow
    if (name.includes('tokyo') || name.includes('japan')) return 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1600&q=80'; // Mt Fuji Tokyo
    if (name.includes('london') || name.includes('uk')) return 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1600&q=80'; // Big Ben
    if (name.includes('york')) return 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=1600&q=80'; // Statue of Liberty
    if (name.includes('singapore')) return 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1600&q=80'; // Marina Bay Sands
    if (name.includes('bali')) return 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1600&q=80'; // Uluwatu Temple
    if (name.includes('maldives')) return 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1600&q=80'; // Overwater Bungalow
    if (name.includes('rome') || name.includes('italy')) return 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=1600&q=80'; // Colosseum
    if (name.includes('kerala')) return 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1600&q=80'; // Kerala Houseboat
    if (name.includes('ladakh') || name.includes('leh')) return 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1600&q=80'; // Pangong Lake
    if (name.includes('udaipur')) return 'https://images.unsplash.com/photo-1615836245337-f5b9b2303f10?auto=format&fit=crop&w=1600&q=80'; // City Palace
    if (name.includes('varanasi')) return 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1600&q=80'; // Kashi Ghats
    if (name.includes('switzerland') || name.includes('swiss')) return 'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1600&q=80'; // Matterhorn
    if (name.includes('thailand') || name.includes('bangkok') || name.includes('phuket')) return 'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?auto=format&fit=crop&w=1600&q=80'; // Thailand Island
    if (name.includes('delhi')) return 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1600&q=80'; // India Gate
    if (name.includes('mumbai')) return 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1600&q=80'; // Gateway of India
    return 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1600&q=80';
  };

  const destinationName = itinerary?.destinationSummary?.name || itinerary?.preferences?.destination || 'Destination';
  const travelStartDate = itinerary?.preferences?.startDate;
  const travelEndDate = itinerary?.preferences?.endDate;

  const calculatedBestTime = getAccurateBestTimeToVisit(destinationName, travelStartDate, travelEndDate);
  const calculatedWeather = getAccurateWeatherForDates(destinationName, travelStartDate, travelEndDate);

  const rawHeroImage = itinerary?.destinationSummary?.heroImage;
  const finalHeroImage = (rawHeroImage && rawHeroImage.startsWith('http') && !rawHeroImage.includes('1477587458883'))
    ? rawHeroImage
    : getDestinationImage(destinationName);

  const dest = {
    name: destinationName,
    stateOrCountry: itinerary?.destinationSummary?.stateOrCountry || 'Popular Location',
    tagline: itinerary?.destinationSummary?.tagline || 'Customized AI Travel Itinerary',
    heroImage: finalHeroImage,
    description: itinerary?.destinationSummary?.description || 'Personalized AI travel plan',
    bestTimeToVisit: {
      period: itinerary?.destinationSummary?.bestTimeToVisit?.period || calculatedBestTime.period,
      isSuitableForSelectedDates: itinerary?.destinationSummary?.bestTimeToVisit?.isSuitableForSelectedDates ?? calculatedBestTime.isSuitableForSelectedDates,
      reason: itinerary?.destinationSummary?.bestTimeToVisit?.reason || calculatedBestTime.reason
    },
    weather: {
      tempRange: itinerary?.destinationSummary?.weather?.tempRange || calculatedWeather.tempRange,
      condition: itinerary?.destinationSummary?.weather?.condition || calculatedWeather.condition,
      clothingRecommendation: itinerary?.destinationSummary?.weather?.clothingRecommendation || calculatedWeather.clothingRecommendation
    }
  };

  const pref = {
    fullName: itinerary?.preferences?.fullName || 'Traveler',
    startingLocation: itinerary?.preferences?.startingLocation || 'Origin',
    destination: itinerary?.preferences?.destination || dest.name,
    startDate: itinerary?.preferences?.startDate || '',
    durationDays: itinerary?.preferences?.durationDays || 3,
    travelerType: itinerary?.preferences?.travelerType || 'Solo',
    travelersCount: itinerary?.preferences?.travelersCount || 1,
    budgetType: itinerary?.preferences?.budgetType || 'Standard',
    customBudgetAmount: itinerary?.preferences?.customBudgetAmount || 20000,
    currency: itinerary?.preferences?.currency || 'INR',
    transportation: itinerary?.preferences?.transportation || 'Flight',
    accommodation: itinerary?.preferences?.accommodation || '3-Star Hotel',
    pace: itinerary?.preferences?.pace || 'Moderate',
    interests: itinerary?.preferences?.interests || [],
    dietary: itinerary?.preferences?.dietary || 'No Preference'
  };

  const exp = {
    currency: itinerary?.expenseBreakdown?.currency || pref.currency || 'INR',
    grandTotal: itinerary?.expenseBreakdown?.grandTotal ?? 15000,
    stayTotal: itinerary?.expenseBreakdown?.stayTotal ?? 6000,
    foodTotal: itinerary?.expenseBreakdown?.foodTotal ?? 4000,
    activitiesTotal: itinerary?.expenseBreakdown?.activitiesTotal ?? 3000,
    transportTotal: itinerary?.expenseBreakdown?.transportTotal ?? 1500,
    miscellaneous: itinerary?.expenseBreakdown?.miscellaneous ?? 500,
    dailyAverage: itinerary?.expenseBreakdown?.dailyAverage ?? 5000
  };

  const calcDistKm = calculateAccurateDistanceKm(pref.startingLocation || 'Delhi', dest.name || 'Jaipur');
  const calcTravelTime = calculateAccurateTravelTime(calcDistKm, pref.transportation || 'Flight');

  const routeVal = {
    isValid: itinerary?.routeValidation?.isValid ?? true,
    isOptimal: itinerary?.routeValidation?.isOptimal ?? true,
    distanceKm: (itinerary?.routeValidation?.distanceKm && itinerary.routeValidation.distanceKm !== 250 && itinerary.routeValidation.distanceKm !== 480)
      ? itinerary.routeValidation.distanceKm
      : calcDistKm,
    estimatedTravelTime: (itinerary?.routeValidation?.estimatedTravelTime && !itinerary.routeValidation.estimatedTravelTime.includes('4-6 hours') && !itinerary.routeValidation.estimatedTravelTime.includes('4 - 7 Hours'))
      ? itinerary.routeValidation.estimatedTravelTime
      : calcTravelTime,
    warning: itinerary?.routeValidation?.warning || null,
    suggestion: itinerary?.routeValidation?.suggestion || null
  };

  // Hotel actions
  const handleDeleteHotel = (id: string) => {
    setHotelsList(prev => prev.filter(h => (h.id || h.name) !== id));
  };

  const handleSwapHotel = (id: string) => {
    const swapOptions = [
      { name: 'Grand Luxury Palms Resort & Spa', rating: 4.9, pricePerNight: 8500, type: '5-Star Luxury Resort' },
      { name: 'Heritage Boutique Stay & Suites', rating: 4.7, pricePerNight: 4200, type: 'Boutique Hotel' },
      { name: 'Beachside Eco Villa & Cottages', rating: 4.6, pricePerNight: 3200, type: 'Resort / Homestay' }
    ];
    const chosen = swapOptions[Math.floor(Math.random() * swapOptions.length)];
    
    setHotelsList(prev => prev.map(h => {
      if ((h.id || h.name) === id) {
        return {
          ...h,
          name: chosen.name,
          rating: chosen.rating,
          pricePerNight: chosen.pricePerNight,
          type: chosen.type,
          bookingSearchUrl: `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(chosen.name)}`
        };
      }
      return h;
    }));
  };

  const handleSaveHotelForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hotelForm.name) return;

    if (editingHotel) {
      setHotelsList(prev => prev.map(h => {
        if ((h.id || h.name) === (editingHotel.id || editingHotel.name)) {
          return {
            ...h,
            ...hotelForm,
            bookingSearchUrl: hotelForm.bookingSearchUrl || `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(hotelForm.name || '')}`
          } as HotelRecommendation;
        }
        return h;
      }));
      setEditingHotel(null);
    } else {
      const newHotel: HotelRecommendation = {
        id: `hotel-${Date.now()}`,
        name: hotelForm.name || 'Custom Hotel',
        type: hotelForm.type || 'Hotel',
        location: hotelForm.location || dest.name,
        rating: hotelForm.rating || 4.5,
        pricePerNight: hotelForm.pricePerNight || 3000,
        currency: exp.currency,
        description: hotelForm.description || 'Comfortable stay located close to major attractions.',
        amenities: hotelForm.amenities || ['Free WiFi', 'AC'],
        bookingSearchUrl: `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(hotelForm.name || '')}`,
        imageUrl: hotelForm.imageUrl || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80'
      };
      setHotelsList(prev => [...prev, newHotel]);
      setIsAddingHotel(false);
    }
  };

  // Add Restaurant action
  const handleAddRestaurant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!restaurantForm.name) return;

    const newRest: RestaurantRecommendation = {
      id: `rest-${Date.now()}`,
      name: restaurantForm.name || 'Custom Dining Spot',
      cuisine: restaurantForm.cuisine || 'Local Specialties',
      location: restaurantForm.location || dest.name,
      rating: restaurantForm.rating || 4.5,
      avgCostForTwo: restaurantForm.avgCostForTwo || 1000,
      specialtyDishes: restaurantForm.specialtyDishes || ['Chef Special'],
      dietaryFriendly: restaurantForm.dietaryFriendly || ['Veg', 'Non-Veg'],
      imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80'
    };
    setRestaurantsList(prev => [...prev, newRest]);
    setIsAddingRestaurant(false);
    setRestaurantForm({
      name: '',
      cuisine: 'North Indian',
      location: '',
      rating: 4.6,
      avgCostForTwo: 1200,
      specialtyDishes: ['Thali'],
      dietaryFriendly: ['Veg']
    });
  };

  // Split Bills Action
  const handleAddBill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBillTitle || !newBillAmount) return;

    setBillsList(prev => [
      ...prev,
      {
        id: `bill-${Date.now()}`,
        title: newBillTitle,
        paidBy: newBillPaidBy.trim() || pref.fullName || 'Traveler',
        amount: Number(newBillAmount)
      }
    ]);
    setNewBillTitle('');
    setNewBillAmount('');
  };

  const handleDeleteBill = (id: string) => {
    setBillsList(prev => prev.filter(b => b.id !== id));
  };

  // AI Chat Handler in Culture & Contacts tab
  const handleSendChatMessage = async (e?: React.FormEvent, customText?: string) => {
    if (e) e.preventDefault();
    const query = customText || chatInputText;
    if (!query.trim()) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: query.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMsg]);
    if (!customText) setChatInputText('');
    setIsChatThinking(true);

    try {
      const promptLower = query.toLowerCase();
      let aiReply = '';

      if (promptLower.includes('food') || promptLower.includes('veg') || promptLower.includes('restaurant') || promptLower.includes('eat')) {
        aiReply = `For delicious dining in ${dest.name}, I recommend checking out top local eateries near main hubs. Don't miss the signature thalis and fresh local cuisine! Would you like me to add a specific restaurant to your Food tab?`;
      } else if (promptLower.includes('market') || promptLower.includes('shopping') || promptLower.includes('souvenir')) {
        aiReply = `Popular shopping spots in ${dest.name} include local handicraft markets, evening flea markets, and spice bazars. Bargaining is widely accepted!`;
      } else if (promptLower.includes('beach') || promptLower.includes('sunset') || promptLower.includes('view')) {
        aiReply = `For unforgettable views in ${dest.name}, visit local hilltop viewpoints or sunset beach spots around 5:30 PM to 6:30 PM. Golden hour lighting is fantastic!`;
      } else {
        aiReply = `Great question! In ${dest.name}, you'll find wonderful local experiences. For ${query}, I recommend checking out central locations early morning to avoid rush and enjoy pleasant weather. Let me know if you want me to update any section of your itinerary!`;
      }

      setTimeout(() => {
        setChatMessages(prev => [
          ...prev,
          {
            id: `msg-ai-${Date.now()}`,
            sender: 'ai',
            text: aiReply,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
        setIsChatThinking(false);
      }, 700);

    } catch {
      setIsChatThinking(false);
    }
  };

  // Filtered restaurants list with intelligent category matching and dynamic nearby suggestions
  const filteredRestaurants = (() => {
    let list = restaurantsList.filter(r => {
      const matchesSearch = !foodSearchQuery || 
        r.name.toLowerCase().includes(foodSearchQuery.toLowerCase()) ||
        r.location.toLowerCase().includes(foodSearchQuery.toLowerCase()) ||
        r.cuisine.toLowerCase().includes(foodSearchQuery.toLowerCase());

      if (selectedCuisineFilter === 'All') return matchesSearch;

      const filterLower = selectedCuisineFilter.toLowerCase();
      let matchesCategory = false;

      if (filterLower.includes('veg')) {
        matchesCategory = r.dietaryFriendly?.some(d => d.toLowerCase().includes('veg')) || r.cuisine.toLowerCase().includes('veg') || r.cuisine.toLowerCase().includes('jain');
      } else if (filterLower.includes('seafood') || filterLower.includes('beach')) {
        matchesCategory = r.cuisine.toLowerCase().includes('seafood') || r.cuisine.toLowerCase().includes('fish') || r.cuisine.toLowerCase().includes('coastal') || r.cuisine.toLowerCase().includes('shack');
      } else if (filterLower.includes('thali') || filterLower.includes('local')) {
        matchesCategory = r.cuisine.toLowerCase().includes('thali') || r.cuisine.toLowerCase().includes('regional') || r.cuisine.toLowerCase().includes('authentic') || r.cuisine.toLowerCase().includes('indian');
      } else if (filterLower.includes('cafe') || filterLower.includes('street')) {
        matchesCategory = r.cuisine.toLowerCase().includes('cafe') || r.cuisine.toLowerCase().includes('bistro') || r.cuisine.toLowerCase().includes('coffee') || r.cuisine.toLowerCase().includes('street');
      } else if (filterLower.includes('fine')) {
        matchesCategory = r.cuisine.toLowerCase().includes('fine') || r.cuisine.toLowerCase().includes('royal') || r.rating >= 4.8;
      } else {
        matchesCategory = r.cuisine.toLowerCase().includes(filterLower);
      }

      return matchesSearch && matchesCategory;
    });

    // If no matching items exist for the chosen food category, supply nearby suggestions in dest.name matching that selected type
    if (list.length === 0 && selectedCuisineFilter !== 'All') {
      const destName = dest.name || 'Destination';
      if (selectedCuisineFilter.includes('Veg')) {
        list = [
          {
            id: 'sug-veg-1',
            name: `${destName} Shuddh Veg & Jain Rasoi`,
            cuisine: 'Pure Veg, Jain Thali & North Indian Specialties',
            rating: 4.8,
            avgCostForTwo: 700,
            specialtyDishes: ['Unlimited Maharaja Veg Thali', 'Paneer Butter Masala', 'Jain Dal Fry'],
            dietaryFriendly: ['100% Pure Veg', 'Jain Options Available'],
            location: `Near Main Market, ${destName}`,
            imageUrl: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80'
          },
          {
            id: 'sug-veg-2',
            name: `Green Leaf Organic Veg Cafe`,
            cuisine: 'Pure Veg South & North Fusion',
            rating: 4.7,
            avgCostForTwo: 850,
            specialtyDishes: ['Special Masala Dosa', 'Paneer Tikka Platter', 'Fresh Fruit Smoothies'],
            dietaryFriendly: ['Pure Veg', 'Gluten Free Options'],
            location: `Landmark Boulevard, ${destName}`,
            imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80'
          }
        ];
      } else if (selectedCuisineFilter.includes('Seafood') || selectedCuisineFilter.includes('Beach')) {
        list = [
          {
            id: 'sug-sea-1',
            name: `${destName} Ocean Breeze Seafood Shack`,
            cuisine: 'Fresh Catch Seafood & Coastal Grills',
            rating: 4.9,
            avgCostForTwo: 1600,
            specialtyDishes: ['Butter Garlic Prawns', 'Tandoori Kingfish', 'Crab Curry'],
            dietaryFriendly: ['Fresh Seafood', 'Gluten Free'],
            location: `Coastal Beach Walk, ${destName}`,
            imageUrl: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=800&q=80'
          }
        ];
      } else if (selectedCuisineFilter.includes('Thali') || selectedCuisineFilter.includes('Local')) {
        list = [
          {
            id: 'sug-thali-1',
            name: `${destName} Heritage Thali House`,
            cuisine: 'Authentic Local Thali & Traditional Delicacies',
            rating: 4.9,
            avgCostForTwo: 950,
            specialtyDishes: ['Grand Heritage Thali', 'Special Gravy Dishes', 'Kesar Phirni'],
            dietaryFriendly: ['Pure Veg & Non-Veg Options'],
            location: `Old City Heritage Gate, ${destName}`,
            imageUrl: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=80'
          }
        ];
      } else if (selectedCuisineFilter.includes('Cafes') || selectedCuisineFilter.includes('Street')) {
        list = [
          {
            id: 'sug-cafe-1',
            name: `The Artisan Brew & Street Food Bistro`,
            cuisine: 'Specialty Coffee, Bakery & Local Street Eats',
            rating: 4.8,
            avgCostForTwo: 750,
            specialtyDishes: ['Pour-Over Cold Brew', 'Artisanal Croissants', 'Gourmet Chat Platter'],
            dietaryFriendly: ['Vegan Milk', 'Veg Snacks'],
            location: `Art District Promenade, ${destName}`,
            imageUrl: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=800&q=80'
          }
        ];
      } else if (selectedCuisineFilter.includes('Fine')) {
        list = [
          {
            id: 'sug-fine-1',
            name: `The Golden Pavilion Fine Dining`,
            cuisine: 'Royal Indian & Gourmet Pan-Asian Specialty',
            rating: 4.9,
            avgCostForTwo: 2800,
            specialtyDishes: ['Truffle Naan', 'Slow-cooked Dum Biryani', 'Chef Signature Platter'],
            dietaryFriendly: ['Gourmet Veg & Non-Veg'],
            location: `Grand Palace Resort, ${destName}`,
            imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80'
          }
        ];
      }
    }
    return list;
  })();

  // Calculate split bill balances
  const totalBillsPaid = billsList.reduce((sum, b) => sum + b.amount, 0);
  const perPersonGrandTotal = Math.round(exp.grandTotal / Math.max(1, splitTravelersCount));
  
  // Person payments mapping
  const payerTotals: Record<string, number> = {};
  billsList.forEach(b => {
    payerTotals[b.paidBy] = (payerTotals[b.paidBy] || 0) + b.amount;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8 text-[#0F172A] dark:text-[#eae0d5]">
      {/* Action Header & Return Button */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <button
          onClick={onEdit}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F1F5F9] hover:bg-[#E2E8F0] dark:bg-[#22333b] dark:hover:bg-[#5e503f]/60 text-[#0F172A] dark:text-[#eae0d5] border border-[#CBD5E1] dark:border-[#5e503f]/40 text-xs font-bold transition-all"
        >
          <ArrowLeft className="w-4 h-4 text-[#c6ac8f]" />
          <span>Edit Trip Parameters</span>
        </button>

        {/* Top Control Buttons */}
        <div className="flex items-center flex-wrap gap-2">
          <button
            onClick={onSave}
            id="itinerary-save-btn"
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              isSaved
                ? 'bg-gradient-to-r from-[#c6ac8f] to-[#c6ac8f] text-[#0a0908] shadow-sm font-black'
                : 'bg-[#22333b] text-[#c6ac8f] border border-[#5e503f]/40 hover:bg-[#5e503f] hover:text-[#eae0d5]'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-[#0a0908]' : ''}`} />
            <span>{isSaved ? 'Saved in My Trips' : 'Save Itinerary'}</span>
          </button>

          <button
            onClick={onOpenShareModal}
            id="itinerary-share-btn"
            className="px-3.5 py-2 rounded-xl bg-[#22333b] hover:bg-[#5e503f]/60 text-[#eae0d5] text-xs font-bold transition-all flex items-center gap-1.5 border border-[#5e503f]/40 cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5 text-[#c6ac8f]" />
            <span>Share</span>
          </button>

          <button
            onClick={handleDownloadPDF}
            id="itinerary-print-pdf-btn"
            disabled={isExportingPDF}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#0F172A] via-[#1E293B] to-[#0F172A] dark:from-[#c6ac8f] dark:to-[#c6ac8f] hover:opacity-90 text-[#FFFFFF] dark:text-[#0a0908] font-extrabold text-xs shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
          >
            {isExportingPDF ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#0a0908]" />
            ) : (
              <Printer className="w-3.5 h-3.5 text-[#0a0908]" />
            )}
            <span>Print/Save PDF</span>
          </button>

          <button
            onClick={onDelete}
            id="itinerary-delete-btn"
            className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white transition-all border border-rose-500/20 cursor-pointer"
            title="Delete Itinerary"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Printable Container */}
      <div id="itinerary-printable-content" className="space-y-8">

        {/* 1. DESTINATION FAMOUS SPOT VIEW */}
        <div className="bg-[#FFFFFF] dark:bg-[#0a0908] rounded-3xl border border-[#CBD5E1] dark:border-[#5e503f]/40 p-5 shadow-md space-y-5 text-[#0F172A] dark:text-[#eae0d5]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Famous Single Image with ONLY Destination Place Name */}
            <div className="lg:col-span-7 flex flex-col space-y-4">
              <div className="relative rounded-2xl overflow-hidden h-72 border border-[#5e503f]/40 shadow-md group">
                <img
                  src={dest.heroImage}
                  alt={dest.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0908] via-[#0a0908]/40 to-transparent p-6 flex flex-col justify-end text-[#eae0d5]">
                  <h1 className="text-3xl sm:text-4xl font-extrabold text-[#eae0d5] font-serif tracking-tight drop-shadow-md">
                    {dest.name}
                  </h1>
                </div>
              </div>

              {/* Weather & Best Time Badges */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-[#F8FAFC] dark:bg-[#22333b] border border-[#CBD5E1] dark:border-[#5e503f]/40 space-y-1">
                  <p className="text-[10px] font-extrabold text-[#c6ac8f] uppercase tracking-wider">
                    🗓️ Best Time to Visit
                  </p>
                  <p className="font-bold text-[#eae0d5]">
                    {dest.bestTimeToVisit.period}
                  </p>
                  <p className="text-[11px] text-[#c6ac8f]">
                    {dest.bestTimeToVisit.reason}
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#F8FAFC] dark:bg-[#22333b] border border-[#CBD5E1] dark:border-[#5e503f]/40 space-y-1">
                  <p className="text-[10px] font-extrabold text-[#c6ac8f] uppercase tracking-wider">
                    🌤️ Local Weather &amp; Clothing
                  </p>
                  <p className="font-bold text-[#eae0d5]">
                    {dest.weather.tempRange} • {dest.weather.condition}
                  </p>
                  <p className="text-[11px] text-[#c6ac8f]">
                    💡 {dest.weather.clothingRecommendation}
                  </p>
                </div>
              </div>
            </div>

            {/* Destination Live Google Map */}
            <div className="lg:col-span-5 flex flex-col space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-[#c6ac8f]">
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#c6ac8f]" /> {dest.name} Map &amp; Geography
                </span>
                <span className="text-[10px] text-[#c6ac8f] font-normal">Live Google Map</span>
              </div>
              <div className="rounded-2xl overflow-hidden border border-[#5e503f]/40 shadow-sm flex-1 min-h-[280px]">
                <iframe
                  title={`Map of ${dest.name}`}
                  width="100%"
                  height="100%"
                  style={{ border: 0, minHeight: '280px' }}
                  loading="lazy"
                  allowFullScreen
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(dest.name + ', ' + dest.stateOrCountry)}&t=&z=11&ie=UTF8&iwloc=&output=embed`}
                />
              </div>
            </div>
          </div>
        </div>


        {/* 2. SIMPLE, COMPACT, SMALL & BEST STRUCTURED TRAVEL TICKET / BOARDING PASS */}
        <div className="bg-[#FFFFFF] dark:bg-[#0a0908] text-[#0F172A] dark:text-[#eae0d5] rounded-2xl overflow-hidden shadow-xl border border-[#CBD5E1] dark:border-[#5e503f]/40 relative">
          <div className="bg-gradient-to-r from-[#5e503f] via-[#c6ac8f] to-[#5e503f] h-1.5 w-full" />
          
          <div className="p-4 sm:p-5 flex flex-col md:flex-row items-stretch justify-between gap-4">
            {/* Left Main Ticket Content */}
            <div className="flex-1 space-y-3">
              {/* Ticket Top Bar */}
              <div className="flex items-center justify-between border-b border-[#5e503f]/40 pb-2.5">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-[#c6ac8f] text-[#0a0908] font-black">
                    <Ticket className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-black tracking-widest text-[#c6ac8f] uppercase">E-BOARDING TICKET</span>
                    <span className="text-xs text-[#c6ac8f] font-mono ml-2">#REF-{itinerary.id || '2026'}</span>
                  </div>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-[#c6ac8f]/20 text-[#c6ac8f] border border-[#c6ac8f]/30 text-[11px] font-bold flex items-center gap-1">
                  <Check className="w-3 h-3" /> CONFIRMED
                </span>
              </div>

              {/* Compact Route Banner */}
              <div className="flex items-center justify-between bg-[#22333b] px-4 py-2.5 rounded-xl border border-[#5e503f]/40 text-xs">
                <div>
                  <p className="text-[9px] text-[#c6ac8f] font-bold uppercase">ORIGIN</p>
                  <p className="font-extrabold text-[#eae0d5] text-sm">{pref.startingLocation}</p>
                </div>

                <div className="flex flex-col items-center px-4">
                  <div className="flex items-center gap-2 w-28 sm:w-36">
                    <div className="h-[1px] flex-1 bg-[#c6ac8f]/60" />
                    <Navigation className="w-4 h-4 text-[#c6ac8f] rotate-90" />
                    <div className="h-[1px] flex-1 bg-[#c6ac8f]/60" />
                  </div>
                  <span className="text-[10px] font-bold text-[#c6ac8f] mt-0.5">{routeVal.estimatedTravelTime} • {routeVal.distanceKm} km</span>
                </div>

                <div className="text-right">
                  <p className="text-[9px] text-[#c6ac8f] font-bold uppercase">DESTINATION</p>
                  <p className="font-extrabold text-[#c6ac8f] text-sm font-serif">{dest.name}</p>
                </div>
              </div>

              {/* Compact Info Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                <div className="bg-[#F8FAFC] dark:bg-[#22333b] p-2 rounded-lg border border-[#CBD5E1] dark:border-[#5e503f]/40">
                  <p className="text-[#c6ac8f] font-bold text-[9px] uppercase">PASSENGER</p>
                  <p className="font-bold text-[#eae0d5] truncate">{pref.fullName}</p>
                  <p className="text-[10px] text-[#c6ac8f]">{pref.travelersCount} Traveler ({pref.travelerType})</p>
                </div>

                <div className="bg-[#F8FAFC] dark:bg-[#22333b] p-2 rounded-lg border border-[#CBD5E1] dark:border-[#5e503f]/40">
                  <p className="text-[#c6ac8f] font-bold text-[9px] uppercase">DATES &amp; DURATION</p>
                  <p className="font-bold text-[#eae0d5]">{pref.startDate || 'Upcoming'}</p>
                  <p className="text-[10px] text-[#c6ac8f]">{pref.durationDays} Days ({pref.pace} Pace)</p>
                </div>

                <div className="bg-[#F8FAFC] dark:bg-[#22333b] p-2 rounded-lg border border-[#CBD5E1] dark:border-[#5e503f]/40">
                  <p className="text-[#c6ac8f] font-bold text-[9px] uppercase">TRANSIT &amp; STAY</p>
                  <p className="font-bold text-[#eae0d5] truncate">{pref.transportation}</p>
                  <p className="text-[10px] text-[#c6ac8f] truncate">{pref.accommodation}</p>
                </div>

                <div className="bg-[#F8FAFC] dark:bg-[#22333b] p-2 rounded-lg border border-[#CBD5E1] dark:border-[#5e503f]/40">
                  <p className="text-[#c6ac8f] font-bold text-[9px] uppercase">BUDGET CLASS</p>
                  <p className="font-bold text-[#c6ac8f]">{pref.budgetType}</p>
                  <p className="text-[10px] text-[#c6ac8f]">Customized Plan</p>
                </div>
              </div>
            </div>

            {/* Ticket Small Side Stub */}
            <div className="w-full md:w-52 bg-[#22333b] p-3.5 rounded-xl border border-[#5e503f]/40 flex flex-col justify-between space-y-2 shrink-0">
              <div>
                <p className="text-[9px] text-[#c6ac8f] font-bold uppercase">ESTIMATED TOTAL COST</p>
                <p className="text-xl font-black text-[#c6ac8f] mt-0.5">
                  {exp.currency} {exp.grandTotal?.toLocaleString()}
                </p>
                <p className="text-[10px] text-[#c6ac8f]">
                  ~ {exp.currency} {Math.round(exp.grandTotal / Math.max(1, pref.travelersCount))} / person
                </p>
              </div>

              {/* Minimal Barcode */}
              <div className="pt-2 border-t border-[#5e503f]/40 text-center">
                <div className="h-7 w-full bg-[#0a0908] border border-[#5e503f]/40 rounded flex items-center justify-center tracking-widest text-[#c6ac8f]/60 font-mono text-[10px] select-none">
                  |||| ||| |||||| | ||||| ||||
                </div>
                <p className="text-[8px] text-[#c6ac8f] font-mono mt-0.5">HOLIDAYPLAN-VERIFIED</p>
              </div>
            </div>
          </div>
        </div>


        {/* Navigation Tabs Bar */}
        <div className="flex items-center overflow-x-auto gap-2 p-1.5 rounded-2xl bg-[#0a0908] border border-[#5e503f]/40 sticky top-16 z-20 backdrop-blur-md">
          {[
            { id: 'days', label: 'Day-Wise Plan', icon: Calendar },
            { id: 'attractions', label: 'Sightseeing & Gems', icon: Compass },
            { id: 'hotels', label: 'Hotels & Stays', icon: Building2 },
            { id: 'food', label: 'Food & Dining', icon: Utensils },
            { id: 'expenses', label: 'Expense Breakdown', icon: DollarSign },
            { id: 'packing', label: 'Packing Checklist', icon: CheckSquare },
            { id: 'essentials', label: 'Culture & AI Chat', icon: BookOpen },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`tab-btn-${tab.id}`}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-[#c6ac8f] to-[#c6ac8f] text-[#0a0908] shadow-md font-black'
                    : 'text-[#c6ac8f] hover:bg-[#22333b]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>


        {/* REQUIREMENT #6: DAY BY DAY ITINERARY WITH DROP (UP-DOWN) ARROW ACCORDION */}
        {activeTab === 'days' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-extrabold text-[#eae0d5] font-serif">
                Day-by-Day Travel Schedule
              </h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={expandAllDays}
                  className="px-3 py-1.5 rounded-xl bg-[#F8FAFC] dark:bg-[#22333b] border border-[#CBD5E1] dark:border-[#5e503f]/40 text-[#eae0d5] text-xs font-bold hover:bg-[#5e503f]/60"
                >
                  Expand All
                </button>
                <button
                  onClick={collapseAllDays}
                  className="px-3 py-1.5 rounded-xl bg-[#F8FAFC] dark:bg-[#22333b] border border-[#CBD5E1] dark:border-[#5e503f]/40 text-[#eae0d5] text-xs font-bold hover:bg-[#5e503f]/60"
                >
                  Collapse All
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {(itinerary.days || []).map((day) => {
                const isExpanded = expandedDays[day.day] ?? false;
                return (
                  <div
                    key={day.day}
                    className="bg-[#FFFFFF] dark:bg-[#0a0908] rounded-2xl border border-[#CBD5E1] dark:border-[#5e503f]/40 shadow-sm overflow-hidden transition-all"
                  >
                    {/* Day Title Bar with Up/Down Drop Arrow */}
                    <div 
                      onClick={() => toggleDayExpanded(day.day)}
                      className="bg-[#F8FAFC] dark:bg-[#22333b]/60 p-4 sm:px-6 flex items-center justify-between border-b border-[#5e503f]/40 cursor-pointer hover:bg-[#22333b] transition-colors group"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-9 h-9 rounded-xl bg-[#c6ac8f] text-[#0a0908] font-black flex items-center justify-center text-sm shadow-sm group-hover:scale-105 transition-transform">
                          D{day.day}
                        </span>
                        <div>
                          <h3 className="text-base font-bold text-[#eae0d5] font-serif flex items-center gap-2">
                            {day.title}
                          </h3>
                          <p className="text-xs text-[#D8CFBC] font-semibold">
                            Theme: {day.theme}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="hidden sm:inline-block text-xs font-extrabold text-[#eae0d5] bg-[#0a0908] px-3 py-1 rounded-xl border border-[#5e503f]/40">
                          Est. Cost: {exp.currency} {day.estimatedDayCost}
                        </span>
                        <div className="p-2 rounded-xl bg-[#0a0908] text-[#c6ac8f] border border-[#5e503f]/40 group-hover:border-[#c6ac8f] transition-colors">
                          {isExpanded ? <ChevronUp className="w-4 h-4 text-[#c6ac8f]" /> : <ChevronDown className="w-4 h-4 text-[#c6ac8f]/70" />}
                        </div>
                      </div>
                    </div>

                    {/* Collapsible Schedules */}
                    {isExpanded && (
                      <div className="p-4 sm:p-6 border-t border-[#5e503f]/40 bg-[#0a0908]">
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                          {/* Left Column: Morning, Afternoon, Evening, Night Vertical Stack */}
                          <div className="lg:col-span-7 space-y-4">
                            {/* Morning */}
                            <div className="p-4 rounded-2xl bg-[#F8FAFC] dark:bg-[#22333b]/60 border border-[#5e503f]/40 space-y-2">
                              <div className="flex items-center justify-between text-xs text-[#c6ac8f] font-extrabold">
                                <span className="flex items-center gap-1.5">
                                  <span className="text-base">🌅</span> Morning: {day.morning.timeSlot}
                                </span>
                                <span className="px-2.5 py-0.5 rounded-full bg-[#c6ac8f]/20 border border-[#c6ac8f]/30 text-[#eae0d5]">
                                  {exp.currency} {day.morning.cost}
                                </span>
                              </div>
                              <h4 className="text-sm font-bold text-[#eae0d5] font-serif">
                                {day.morning.title}
                              </h4>
                              <p className="text-xs text-[#eae0d5]/90 leading-relaxed">
                                {day.morning.description}
                              </p>
                              <div className="text-[11px] text-[#c6ac8f] flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#5e503f]/40">
                                <span className="font-medium text-[#eae0d5]">📍 {day.morning.location}</span>
                                <span className="italic text-[#c6ac8f]">💡 Tip: {day.morning.insiderTip}</span>
                              </div>
                            </div>

                            {/* Afternoon */}
                            <div className="p-4 rounded-2xl bg-[#F8FAFC] dark:bg-[#22333b]/60 border border-[#5e503f]/40 space-y-2">
                              <div className="flex items-center justify-between text-xs text-[#c6ac8f] font-extrabold">
                                <span className="flex items-center gap-1.5">
                                  <span className="text-base">☀️</span> Afternoon: {day.afternoon.timeSlot}
                                </span>
                                <span className="px-2.5 py-0.5 rounded-full bg-[#c6ac8f]/20 border border-[#c6ac8f]/30 text-[#eae0d5]">
                                  {exp.currency} {day.afternoon.cost}
                                </span>
                              </div>
                              <h4 className="text-sm font-bold text-[#eae0d5] font-serif">
                                {day.afternoon.title}
                              </h4>
                              <p className="text-xs text-[#eae0d5]/90 leading-relaxed">
                                {day.afternoon.description}
                              </p>
                              <div className="text-[11px] text-[#c6ac8f] flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#5e503f]/40">
                                <span className="font-medium text-[#eae0d5]">📍 {day.afternoon.location}</span>
                                <span className="italic text-[#c6ac8f]">💡 Tip: {day.afternoon.insiderTip}</span>
                              </div>
                            </div>

                            {/* Evening */}
                            <div className="p-4 rounded-2xl bg-[#F8FAFC] dark:bg-[#22333b]/60 border border-[#5e503f]/40 space-y-2">
                              <div className="flex items-center justify-between text-xs text-[#c6ac8f] font-extrabold">
                                <span className="flex items-center gap-1.5">
                                  <span className="text-base">🌆</span> Evening: {day.evening.timeSlot}
                                </span>
                                <span className="px-2.5 py-0.5 rounded-full bg-[#c6ac8f]/20 border border-[#c6ac8f]/30 text-[#eae0d5]">
                                  {exp.currency} {day.evening.cost}
                                </span>
                              </div>
                              <h4 className="text-sm font-bold text-[#eae0d5] font-serif">
                                {day.evening.title}
                              </h4>
                              <p className="text-xs text-[#eae0d5]/90 leading-relaxed">
                                {day.evening.description}
                              </p>
                              <div className="text-[11px] text-[#c6ac8f] flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#5e503f]/40">
                                <span className="font-medium text-[#eae0d5]">📍 {day.evening.location}</span>
                                <span className="italic text-[#c6ac8f]">💡 Tip: {day.evening.insiderTip}</span>
                              </div>
                            </div>

                            {/* Night */}
                            <div className="p-4 rounded-2xl bg-[#F8FAFC] dark:bg-[#22333b]/60 border border-[#5e503f]/40 space-y-2">
                              <div className="flex items-center justify-between text-xs text-[#c6ac8f] font-extrabold">
                                <span className="flex items-center gap-1.5">
                                  <span className="text-base">🌙</span> Night: {day.night.timeSlot}
                                </span>
                                <span className="px-2.5 py-0.5 rounded-full bg-[#c6ac8f]/20 border border-[#c6ac8f]/30 text-[#eae0d5]">
                                  {exp.currency} {day.night.cost}
                                </span>
                              </div>
                              <h4 className="text-sm font-bold text-[#eae0d5] font-serif">
                                {day.night.title}
                              </h4>
                              <p className="text-xs text-[#eae0d5]/90 leading-relaxed">
                                {day.night.description}
                              </p>
                              <div className="text-[11px] text-[#c6ac8f] flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#5e503f]/40">
                                <span className="font-medium text-[#eae0d5]">📍 {day.night.location}</span>
                                <span className="italic text-[#c6ac8f]">💡 Tip: {day.night.insiderTip}</span>
                              </div>
                            </div>

                            {/* Day Meals Summary */}
                            <div className="px-4 py-3 rounded-2xl bg-[#F8FAFC] dark:bg-[#22333b]/60 border border-[#5e503f]/40 text-xs text-[#eae0d5] flex flex-wrap items-center justify-between gap-2">
                              <span>🍽️ <strong>Recommended Meals:</strong> Breakfast, Lunch &amp; Dinner</span>
                              <span className="text-[#c6ac8f] font-bold">
                                Famous Dishes: {day.meals.famousDishes.join(' • ')}
                              </span>
                            </div>
                          </div>

                          {/* Right Column: Day Route Interactive Map */}
                          <div className="lg:col-span-5 space-y-3 sticky top-24">
                            <div className="bg-[#0a0908] p-4 rounded-2xl border border-[#5e503f]/40 shadow-sm space-y-3">
                              <div className="space-y-1">
                                <p className="text-xs font-extrabold text-[#eae0d5] flex items-center justify-between">
                                  <span className="flex items-center gap-1.5">
                                    <MapPin className="w-4 h-4 text-[#c6ac8f]" /> Day {day.day} Route Map
                                  </span>
                                  <span className="text-[10px] text-[#c6ac8f] font-semibold">Live Google Map</span>
                                </p>
                                <p className="text-[11px] text-[#c6ac8f] truncate">
                                  📍 {day.morning.location} ➔ {day.afternoon.location} ➔ {day.evening.location}
                                </p>
                              </div>

                              <div className="p-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#22333b] border border-[#CBD5E1] dark:border-[#5e503f]/40 text-[11px] font-bold text-[#c6ac8f] flex items-center justify-between">
                                <span>🚗 Estimated Distance</span>
                                <span>~{Math.round(12 + day.day * 2.5)} km ({Math.round(25 + day.day * 4)} min transit)</span>
                              </div>

                              <div className="rounded-xl overflow-hidden border border-[#5e503f]/40 h-80 sm:h-96 w-full shadow-inner">
                                <iframe
                                  title={`Day ${day.day} places route map`}
                                  width="100%"
                                  height="100%"
                                  style={{ border: 0 }}
                                  loading="lazy"
                                  allowFullScreen
                                  src={`https://maps.google.com/maps?q=${encodeURIComponent(dest.name + ' ' + day.morning.location + ' ' + day.afternoon.location)}&t=&z=12&ie=UTF8&iwloc=&output=embed`}
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}


        {/* Sightseeing & Gems (Positioned immediately after Day-by-Day Travel Schedule) */}
        {activeTab === 'attractions' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-bold text-[#eae0d5] font-serif mb-4">
                Must-Visit Tourist Landmarks
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {(itinerary.attractions?.mustVisit || []).map((att) => (
                  <div
                    key={att.name}
                    className="bg-[#FFFFFF] dark:bg-[#0a0908] rounded-2xl border border-[#CBD5E1] dark:border-[#5e503f]/40 p-5 space-y-3 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#22333b] text-[#c6ac8f] text-[10px] font-bold border border-[#5e503f]/40">
                          Landmark
                        </span>
                        <span className="text-[11px] text-[#c6ac8f] font-extrabold">
                          {att.entryFee ? `${exp.currency} ${att.entryFee}` : 'Free Entry'}
                        </span>
                      </div>
                      <h4 className="text-base font-bold text-[#eae0d5] font-serif">
                        {att.name}
                      </h4>
                      <p className="text-xs text-[#eae0d5]/90 leading-relaxed">
                        {att.description}
                      </p>
                    </div>
                    <div className="text-[11px] text-[#c6ac8f] font-medium pt-2 border-t border-[#5e503f]/40 flex items-center justify-between">
                      <span className="flex items-center gap-1">⏱️ {att.estTime}</span>
                      <span className="text-[#c6ac8f]">📍 {dest.name}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {(itinerary.attractions?.hiddenGems || []).length > 0 && (
              <div className="pt-4 border-t border-[#5e503f]/40">
                <h3 className="text-lg font-bold text-[#c6ac8f] font-serif mb-4 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#c6ac8f]" />
                  Offbeat Hidden Gems (Away from Crowds)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(itinerary.attractions?.hiddenGems || []).map((gem) => (
                    <div
                      key={gem.name}
                      className="p-4 rounded-2xl bg-[#F8FAFC] dark:bg-[#22333b]/60 border border-[#5e503f]/40 space-y-2"
                    >
                      <h4 className="text-sm font-bold text-[#eae0d5]">
                        {gem.name}
                      </h4>
                      <p className="text-xs text-[#eae0d5]/90">
                        {gem.description}
                      </p>
                      <p className="text-xs font-semibold text-[#c6ac8f] italic">
                        Why Special: {gem.whySpecial}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}


        {/* REQUIREMENT #7: HOTELS TAB WITH SWAP, REMOVE, EDIT & ADD HOTEL */}
        {activeTab === 'hotels' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-extrabold text-[#eae0d5] font-serif">
                  Accommodation &amp; Stay Options
                </h3>
                <p className="text-xs text-[#c6ac8f]">
                  Manage your stays: Edit details, swap options, remove stays, or add new hotels.
                </p>
              </div>

              <button
                onClick={() => {
                  setEditingHotel(null);
                  setHotelForm({
                    name: '',
                    type: '3-Star Hotel',
                    location: dest.name,
                    rating: 4.5,
                    pricePerNight: 3500,
                    currency: exp.currency,
                    description: '',
                    amenities: ['Free WiFi', 'Breakfast Included', 'AC'],
                    bookingSearchUrl: 'https://www.booking.com'
                  });
                  setIsAddingHotel(true);
                }}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#0F172A] via-[#1E293B] to-[#0F172A] dark:from-[#c6ac8f] dark:to-[#c6ac8f] hover:opacity-90 text-[#FFFFFF] dark:text-[#0a0908] font-extrabold text-xs flex items-center gap-1.5 shadow-md"
              >
                <Plus className="w-4 h-4 text-[#0a0908]" />
                <span>Add Hotel / Resort</span>
              </button>
            </div>

            {/* Hotel Form Modal for Add/Edit */}
            {(isAddingHotel || editingHotel) && (
              <div className="p-6 rounded-2xl bg-[#22333b] border-2 border-[#5e503f]/40 space-y-4 text-[#eae0d5]">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-[#c6ac8f] font-serif">
                    {editingHotel ? 'Edit Hotel Details' : 'Add New Hotel / Resort'}
                  </h4>
                  <button
                    onClick={() => { setIsAddingHotel(false); setEditingHotel(null); }}
                    className="p-1 rounded-full text-[#c6ac8f] hover:bg-[#5e503f]/40"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleSaveHotelForm} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-bold mb-1">Hotel / Resort Name</label>
                    <input
                      type="text"
                      value={hotelForm.name || ''}
                      onChange={(e) => setHotelForm({ ...hotelForm, name: e.target.value })}
                      placeholder="e.g. Radisson Resort & Spa"
                      required
                      className="w-full px-3 py-2 rounded-xl bg-[#0a0908] border border-[#5e503f]/40 text-[#eae0d5]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold mb-1">Stay Category</label>
                    <select
                      value={hotelForm.type || '3-Star Hotel'}
                      onChange={(e) => setHotelForm({ ...hotelForm, type: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-[#0a0908] border border-[#5e503f]/40 text-[#eae0d5]"
                    >
                      <option value="Luxury 5-Star Resort">Luxury 5-Star Resort</option>
                      <option value="4-Star Premium Hotel">4-Star Premium Hotel</option>
                      <option value="3-Star Hotel">3-Star Hotel</option>
                      <option value="Boutique Stay / Heritage">Boutique Stay / Heritage</option>
                      <option value="Beachside Resort / Villa">Beachside Resort / Villa</option>
                      <option value="Budget Homestay">Budget Homestay</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold mb-1">Price Per Night ({exp.currency})</label>
                    <input
                      type="number"
                      value={hotelForm.pricePerNight || 3000}
                      onChange={(e) => setHotelForm({ ...hotelForm, pricePerNight: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl bg-[#0a0908] border border-[#5e503f]/40 text-[#eae0d5]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold mb-1">Rating (1 - 5)</label>
                    <input
                      type="number"
                      step="0.1"
                      min="1"
                      max="5"
                      value={hotelForm.rating || 4.5}
                      onChange={(e) => setHotelForm({ ...hotelForm, rating: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl bg-[#0a0908] border border-[#5e503f]/40 text-[#eae0d5]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block font-bold mb-1">Location / Address</label>
                    <input
                      type="text"
                      value={hotelForm.location || ''}
                      onChange={(e) => setHotelForm({ ...hotelForm, location: e.target.value })}
                      placeholder="e.g. North Goa Beachfront, Goa"
                      className="w-full px-3 py-2 rounded-xl bg-[#0a0908] border border-[#5e503f]/40 text-[#eae0d5]"
                    />
                  </div>

                  <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => { setIsAddingHotel(false); setEditingHotel(null); }}
                      className="px-4 py-2 rounded-xl bg-[#5e503f]/40 hover:bg-[#5e503f]/70 text-[#eae0d5] font-bold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#c6ac8f] to-[#c6ac8f] text-[#0a0908] font-bold"
                    >
                      {editingHotel ? 'Update Hotel' : 'Save Hotel'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Hotel Cards Display - Suggestion Only */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {hotelsList.map((hotel) => {
                const hotelKey = hotel.id || hotel.name;
                return (
                  <div
                    key={hotelKey}
                    className="bg-[#FFFFFF] dark:bg-[#0a0908] rounded-2xl border border-[#CBD5E1] dark:border-[#5e503f]/40 p-5 space-y-4 shadow-sm hover:shadow-lg transition-all flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-2.5 py-0.5 rounded-full bg-[#22333b] text-[#c6ac8f] text-[10px] font-bold border border-[#5e503f]/40">
                              {hotel.type}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full bg-[#c6ac8f] text-[#0a0908] font-extrabold text-[10px] flex items-center gap-1 shadow-sm">
                              <Star className="w-3 h-3 fill-[#0a0908] text-[#0a0908]" />
                              {hotel.rating}
                            </span>
                          </div>
                          <h3 className="text-lg font-bold text-[#eae0d5] font-serif">
                            {hotel.name}
                          </h3>
                          <p className="text-xs text-[#c6ac8f] flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-[#c6ac8f]" />
                            <span>{hotel.location}</span>
                          </p>
                        </div>

                        <div className="text-right shrink-0">
                          <p className="text-lg font-extrabold text-[#c6ac8f]">
                            {exp.currency} {hotel.pricePerNight}
                          </p>
                          <p className="text-[10px] text-[#c6ac8f]">per night</p>
                        </div>
                      </div>

                      <p className="text-xs text-[#eae0d5]/90 leading-relaxed">
                        {hotel.description}
                      </p>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {hotel.amenities.map((a) => (
                          <span
                            key={a}
                            className="px-2 py-0.5 rounded-md bg-[#F8FAFC] dark:bg-[#22333b] border border-[#CBD5E1] dark:border-[#5e503f]/40 text-[#c6ac8f] text-[10px] font-medium"
                          >
                            ✓ {a}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Hotel Actions: Edit, Swap, Remove & Book */}
                    <div className="p-5 pt-0 space-y-2">
                      <div className="grid grid-cols-3 gap-2 text-xs font-bold">
                        <button
                          onClick={() => {
                            setEditingHotel(hotel);
                            setHotelForm({
                              name: hotel.name,
                              type: hotel.type,
                              location: hotel.location,
                              rating: hotel.rating,
                              pricePerNight: hotel.pricePerNight,
                              currency: hotel.currency,
                              description: hotel.description,
                              amenities: hotel.amenities,
                              bookingSearchUrl: hotel.bookingSearchUrl,
                              imageUrl: hotel.imageUrl
                            });
                          }}
                          className="py-2 rounded-xl bg-[#22333b] hover:bg-[#5e503f]/40 text-[#eae0d5] border border-[#5e503f]/40 flex items-center justify-center gap-1"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-[#c6ac8f]" /> Edit
                        </button>

                        <button
                          onClick={() => handleSwapHotel(hotelKey)}
                          className="py-2 rounded-xl bg-[#22333b] hover:bg-[#5e503f]/40 text-[#c6ac8f] border border-[#5e503f]/40 flex items-center justify-center gap-1"
                          title="Swap with alternative hotel suggestion"
                        >
                          <RefreshCw className="w-3.5 h-3.5 text-[#c6ac8f]" /> Swap
                        </button>

                        <button
                          onClick={() => handleDeleteHotel(hotelKey)}
                          className="py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white border border-rose-500/20 flex items-center justify-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Remove
                        </button>
                      </div>

                      <a
                        href={hotel.bookingSearchUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#0F172A] via-[#1E293B] to-[#0F172A] dark:from-[#c6ac8f] dark:to-[#c6ac8f] hover:opacity-90 text-[#FFFFFF] dark:text-[#0a0908] font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md"
                      >
                        <span>Check Availability &amp; Book</span>
                        <ExternalLink className="w-3.5 h-3.5 text-[#0a0908]" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}


        {/* REQUIREMENT #8: FOOD & DINING TAB WITH NEARBY RESTAURANTS IN SHORT DETAILS */}
        {activeTab === 'food' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-extrabold text-[#eae0d5] font-serif">
                  Nearby Restaurants &amp; Culinary Specialties
                </h3>
                <p className="text-xs text-[#c6ac8f]">
                  Discover recommended dining spots in {dest.name} with short details, specialties &amp; directions.
                </p>
              </div>

              <button
                onClick={() => setIsAddingRestaurant(true)}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#0F172A] via-[#1E293B] to-[#0F172A] dark:from-[#c6ac8f] dark:to-[#c6ac8f] hover:opacity-90 text-[#FFFFFF] dark:text-[#0a0908] font-extrabold text-xs flex items-center gap-1.5 shadow-md"
              >
                <Plus className="w-4 h-4 text-[#0a0908]" />
                <span>Add Nearby Restaurant</span>
              </button>
            </div>

            {/* Restaurant Search & Cuisine Filter Bar */}
            <div className="p-4 rounded-2xl bg-[#0a0908] border border-[#5e503f]/40 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 absolute left-3 top-3 text-[#c6ac8f]" />
                <input
                  type="text"
                  value={foodSearchQuery}
                  onChange={(e) => setFoodSearchQuery(e.target.value)}
                  placeholder="Search restaurant or cuisine..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#F8FAFC] dark:bg-[#22333b] border border-[#CBD5E1] dark:border-[#5e503f]/40 text-xs text-[#eae0d5] placeholder-[#c6ac8f] focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1">
                {['All', 'Pure Veg', 'Local Thali', 'Seafood & Beach', 'Cafes & Street', 'Fine Dining'].map((c) => (
                  <button
                    key={c}
                    onClick={() => setSelectedCuisineFilter(c)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                      selectedCuisineFilter === c
                        ? 'bg-[#c6ac8f] text-[#0a0908]'
                        : 'bg-[#22333b] text-[#c6ac8f] hover:bg-[#5e503f]/40'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* Add Restaurant Modal Form */}
            {isAddingRestaurant && (
              <div className="p-6 rounded-2xl bg-[#22333b] border-2 border-[#5e503f]/40 space-y-4 text-[#eae0d5]">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-[#c6ac8f] font-serif">
                    Add Custom Nearby Restaurant
                  </h4>
                  <button onClick={() => setIsAddingRestaurant(false)} className="p-1 text-[#c6ac8f]">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleAddRestaurant} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-bold mb-1">Restaurant Name</label>
                    <input
                      type="text"
                      value={restaurantForm.name || ''}
                      onChange={(e) => setRestaurantForm({ ...restaurantForm, name: e.target.value })}
                      placeholder="e.g. Fisherman's Wharf"
                      required
                      className="w-full px-3 py-2 rounded-xl bg-[#0a0908] border border-[#5e503f]/40 text-[#eae0d5]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold mb-1">Cuisine Type</label>
                    <input
                      type="text"
                      value={restaurantForm.cuisine || ''}
                      onChange={(e) => setRestaurantForm({ ...restaurantForm, cuisine: e.target.value })}
                      placeholder="e.g. Goan & Seafood"
                      className="w-full px-3 py-2 rounded-xl bg-[#0a0908] border border-[#5e503f]/40 text-[#eae0d5]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold mb-1">Avg Cost for 2 ({exp.currency})</label>
                    <input
                      type="number"
                      value={restaurantForm.avgCostForTwo || 1000}
                      onChange={(e) => setRestaurantForm({ ...restaurantForm, avgCostForTwo: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl bg-[#0a0908] border border-[#5e503f]/40 text-[#eae0d5]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold mb-1">Rating</label>
                    <input
                      type="number"
                      step="0.1"
                      min="1"
                      max="5"
                      value={restaurantForm.rating || 4.5}
                      onChange={(e) => setRestaurantForm({ ...restaurantForm, rating: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl bg-[#0a0908] border border-[#5e503f]/40 text-[#eae0d5]"
                    />
                  </div>

                  <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsAddingRestaurant(false)}
                      className="px-4 py-2 rounded-xl bg-[#5e503f]/40 text-[#eae0d5] font-bold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#c6ac8f] to-[#c6ac8f] text-[#0a0908] font-bold"
                    >
                      Save Restaurant
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Restaurant Short Detail Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredRestaurants.map((rest) => (
                <div
                  key={rest.id || rest.name}
                  className="bg-[#FFFFFF] dark:bg-[#0a0908] rounded-2xl border border-[#CBD5E1] dark:border-[#5e503f]/40 p-5 space-y-3 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] font-extrabold text-[#c6ac8f] uppercase tracking-wider">
                          {rest.cuisine}
                        </span>
                        <h4 className="text-base font-bold text-[#eae0d5] font-serif">
                          {rest.name}
                        </h4>
                        <p className="text-xs text-[#c6ac8f] mt-0.5">📍 {rest.location}</p>
                      </div>

                      <div className="text-right">
                        <span className="px-2.5 py-1 rounded-xl bg-[#F8FAFC] dark:bg-[#22333b] border border-[#CBD5E1] dark:border-[#5e503f]/40 text-[#c6ac8f] font-extrabold text-xs">
                          ★ {rest.rating}
                        </span>
                        <p className="text-[11px] font-bold text-[#c6ac8f] mt-1">
                          ~{exp.currency} {rest.avgCostForTwo} for 2
                        </p>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#22333b]/60 border border-[#5e503f]/40">
                      <p className="text-[11px] font-bold text-[#eae0d5]">
                        Must-Try Specialty Dishes:
                      </p>
                      <p className="text-xs text-[#c6ac8f] font-semibold mt-0.5">
                        {rest.specialtyDishes.join(' • ')}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {rest.dietaryFriendly.map((d) => (
                        <span
                          key={d}
                          className="px-2 py-0.5 rounded-md bg-[#F8FAFC] dark:bg-[#22333b] border border-[#CBD5E1] dark:border-[#5e503f]/40 text-[#c6ac8f] text-[10px] font-bold"
                        >
                          🌱 {d}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2">
                    <a
                      href={rest.mapUrl || `https://maps.google.com/?q=${encodeURIComponent(rest.name + ' ' + dest.name)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full py-2 rounded-xl bg-[#22333b] hover:bg-[#5e503f]/40 border border-[#5e503f]/40 text-[#eae0d5] text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                    >
                      <Navigation className="w-3.5 h-3.5 text-[#c6ac8f]" />
                      <span>Get Map Directions</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}


        {/* REQUIREMENT #9: EXPENSE BREAKDOWN WITH SPLIT BILLS & TRAVELER COUNT DIVISION */}
        {activeTab === 'expenses' && (
          <div className="space-y-6">
            <div className="bg-[#0a0908] text-[#eae0d5] rounded-2xl border border-[#5e503f]/40 p-6 space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-xl font-bold text-[#eae0d5] font-serif">
                    {dest.name} Destination Financial Breakdown &amp; Cost Estimation
                  </h3>
                  <p className="text-xs text-[#c6ac8f]">
                    Destination-wise itemized estimation in {exp.currency} over {pref.durationDays} days for {dest.name}.
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-2xl font-extrabold text-[#c6ac8f]">
                    {exp.currency} {exp.grandTotal?.toLocaleString()}
                  </p>
                  <p className="text-xs text-[#c6ac8f]">Destination Estimated Grand Total</p>
                </div>
              </div>

              {/* Itemized Category Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#22333b] border border-[#CBD5E1] dark:border-[#5e503f]/40 text-center">
                  <p className="text-[10px] text-[#c6ac8f] uppercase font-bold">Accommodation</p>
                  <p className="text-sm font-bold text-[#eae0d5] mt-1">{exp.currency} {exp.stayTotal}</p>
                </div>

                <div className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#22333b] border border-[#CBD5E1] dark:border-[#5e503f]/40 text-center">
                  <p className="text-[10px] text-[#c6ac8f] uppercase font-bold">Food &amp; Dining</p>
                  <p className="text-sm font-bold text-[#eae0d5] mt-1">{exp.currency} {exp.foodTotal}</p>
                </div>

                <div className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#22333b] border border-[#CBD5E1] dark:border-[#5e503f]/40 text-center">
                  <p className="text-[10px] text-[#c6ac8f] uppercase font-bold">Sightseeing</p>
                  <p className="text-sm font-bold text-[#eae0d5] mt-1">{exp.currency} {exp.activitiesTotal}</p>
                </div>

                <div className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#22333b] border border-[#CBD5E1] dark:border-[#5e503f]/40 text-center">
                  <p className="text-[10px] text-[#c6ac8f] uppercase font-bold">Local Transit</p>
                  <p className="text-sm font-bold text-[#eae0d5] mt-1">{exp.currency} {exp.transportTotal}</p>
                </div>

                <div className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#22333b] border border-[#CBD5E1] dark:border-[#5e503f]/40 text-center col-span-2 sm:col-span-1">
                  <p className="text-[10px] text-[#c6ac8f] uppercase font-bold">Misc &amp; Buffer</p>
                  <p className="text-sm font-bold text-[#eae0d5] mt-1">{exp.currency} {exp.miscellaneous}</p>
                </div>
              </div>
            </div>

            {/* Split Bills & Per-Person Cost Calculator */}
            <div className="bg-[#0a0908] text-[#eae0d5] rounded-2xl border border-[#5e503f]/40 p-6 space-y-6 shadow-sm">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#5e503f]/40 pb-4">
                <div>
                  <h4 className="text-base font-extrabold text-[#eae0d5] font-serif flex items-center gap-2">
                    <Users className="w-5 h-5 text-[#c6ac8f]" />
                    <span>Split Bills &amp; Equal Share Calculator</span>
                  </h4>
                  <p className="text-xs text-[#c6ac8f]">
                    Divide total expenses through number of travelers and track who paid what.
                  </p>
                </div>

                {/* Traveler Count Input */}
                <div className="flex items-center gap-3 bg-[#22333b] p-2 rounded-xl border border-[#5e503f]/40">
                  <label className="text-xs font-bold text-[#eae0d5]">
                    Number of Travelers:
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={splitTravelersCount}
                    onChange={(e) => setSplitTravelersCount(Math.max(1, Number(e.target.value)))}
                    className="w-16 px-2 py-1 rounded-lg bg-[#0a0908] border border-[#5e503f]/40 font-extrabold text-xs text-[#c6ac8f] text-center focus:outline-none"
                  />
                </div>
              </div>

              {/* Cost Per Person Banner */}
              <div className="p-4 rounded-2xl bg-[#F8FAFC] dark:bg-[#22333b]/60 border border-[#5e503f]/40 flex flex-col sm:flex-row items-center justify-between gap-2 text-[#eae0d5]">
                <div>
                  <p className="text-xs font-bold text-[#c6ac8f] uppercase tracking-wider">
                    Equal Share per Person
                  </p>
                  <p className="text-2xl font-black text-[#c6ac8f]">
                    {exp.currency} {perPersonGrandTotal.toLocaleString()}
                  </p>
                </div>
                <p className="text-xs text-[#c6ac8f] font-medium">
                  {exp.currency} {exp.grandTotal.toLocaleString()} total ÷ {splitTravelersCount} person(s)
                </p>
              </div>

              {/* Who Paid What Form */}
              <div className="space-y-3">
                <p className="text-xs font-bold text-[#eae0d5] uppercase tracking-wider">
                  Log Expenses ("Who Paid What"):
                </p>

                <form onSubmit={handleAddBill} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <input
                    type="text"
                    value={newBillTitle}
                    onChange={(e) => setNewBillTitle(e.target.value)}
                    placeholder="Expense title (e.g. Dinner, Taxi)"
                    required
                    className="px-3 py-2 rounded-xl bg-[#F8FAFC] dark:bg-[#22333b] border border-[#CBD5E1] dark:border-[#5e503f]/40 text-xs text-[#eae0d5] placeholder-[#c6ac8f]"
                  />
                  <input
                    type="text"
                    value={newBillPaidBy}
                    onChange={(e) => setNewBillPaidBy(e.target.value)}
                    placeholder="Paid by (Name)"
                    className="px-3 py-2 rounded-xl bg-[#F8FAFC] dark:bg-[#22333b] border border-[#CBD5E1] dark:border-[#5e503f]/40 text-xs text-[#eae0d5] placeholder-[#c6ac8f]"
                  />
                  <input
                    type="number"
                    value={newBillAmount}
                    onChange={(e) => setNewBillAmount(e.target.value === '' ? '' : Number(e.target.value))}
                    placeholder={`Amount (${exp.currency})`}
                    required
                    className="px-3 py-2 rounded-xl bg-[#F8FAFC] dark:bg-[#22333b] border border-[#CBD5E1] dark:border-[#5e503f]/40 text-xs text-[#eae0d5] placeholder-[#c6ac8f]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#c6ac8f] to-[#c6ac8f] text-[#0a0908] font-bold text-xs flex items-center justify-center gap-1 shadow-sm"
                  >
                    <Plus className="w-3.5 h-3.5" /> Log Bill
                  </button>
                </form>

                {/* Logged Bills Table */}
                <div className="space-y-2 pt-2">
                  {billsList.map((b) => (
                    <div
                      key={b.id}
                      className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#22333b]/60 border border-[#5e503f]/40 flex items-center justify-between text-xs"
                    >
                      <div>
                        <span className="font-bold text-[#eae0d5]">{b.title}</span>
                        <span className="text-[#c6ac8f] ml-2">• Paid by <strong className="text-[#c6ac8f]">{b.paidBy}</strong></span>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="font-black text-[#eae0d5]">{exp.currency} {b.amount}</span>
                        <button
                          onClick={() => handleDeleteBill(b.id)}
                          className="text-rose-400 hover:bg-rose-500/10 p-1 rounded-lg"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Settlement Summary */}
                <div className="pt-3 border-t border-[#5e503f]/40">
                  <p className="text-xs font-bold text-[#eae0d5] mb-2">
                    Settlement Summary (Total Paid vs Equal Share):
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {Object.entries(payerTotals).map(([person, totalPaid]) => {
                      const share = perPersonGrandTotal;
                      const balance = totalPaid - share;
                      return (
                        <div key={person} className="p-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#22333b]/60 border border-[#5e503f]/40 flex justify-between items-center">
                          <span className="font-bold text-[#eae0d5]">{person}</span>
                          <span>
                            Paid: <strong className="text-[#c6ac8f]">{exp.currency} {totalPaid}</strong>{' '}
                            {balance >= 0 ? (
                              <span className="text-emerald-400 font-bold ml-1">(Gets back {exp.currency} {balance})</span>
                            ) : (
                              <span className="text-rose-400 font-bold ml-1">(Owes {exp.currency} {Math.abs(balance)})</span>
                            )}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}


        {/* Tab 6: Packing Checklist */}
        {activeTab === 'packing' && (() => {
          let totalItemsCount = 0;
          let checkedItemsCount = 0;
          packingCategories.forEach(cat => {
            cat.items.forEach(item => {
              totalItemsCount++;
              if (item.checked) checkedItemsCount++;
            });
          });
          const progressPercent = totalItemsCount > 0 ? Math.round((checkedItemsCount / totalItemsCount) * 100) : 0;

          return (
            <div className="bg-[#FFFFFF] dark:bg-[#0a0908] rounded-2xl border border-[#CBD5E1] dark:border-[#5e503f]/40 p-6 space-y-6 shadow-xl text-[#eae0d5]">
              {/* Top Header & Add Item Form */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#5e503f]/40">
                <div>
                  <h3 className="text-xl font-extrabold font-serif flex items-center gap-2">
                    <CheckSquare className="w-5 h-5 text-[#c6ac8f]" />
                    Personal &amp; Trip Document Packing Checklist
                  </h3>
                  <p className="text-xs text-[#c6ac8f] mt-0.5">
                    Interactive checklist for {dest.name}. Mark items packed as you prepare for departure.
                  </p>
                </div>

                {/* Add Custom Item Form */}
                <form onSubmit={handleAddPackingItem} className="flex flex-wrap items-center gap-2">
                  <select
                    value={selectedPackingCategory}
                    onChange={(e) => setSelectedPackingCategory(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-[#F8FAFC] dark:bg-[#22333b] border border-[#CBD5E1] dark:border-[#5e503f]/40 text-xs font-bold text-[#eae0d5] focus:outline-none"
                  >
                    <option value="Personal Packing Checklist">Personal Packing Checklist</option>
                    <option value="Trip Document Checklist">Trip Document Checklist</option>
                  </select>

                  <input
                    type="text"
                    value={newPackingItemText}
                    onChange={(e) => setNewPackingItemText(e.target.value)}
                    placeholder="Add custom item..."
                    className="px-3.5 py-2 rounded-xl bg-[#F8FAFC] dark:bg-[#22333b] border border-[#CBD5E1] dark:border-[#5e503f]/40 text-xs text-[#eae0d5] placeholder-[#c6ac8f] focus:outline-none min-w-[160px]"
                  />

                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#0F172A] via-[#1E293B] to-[#0F172A] dark:from-[#c6ac8f] dark:to-[#c6ac8f] hover:opacity-90 text-[#FFFFFF] dark:text-[#0a0908] font-extrabold text-xs flex items-center gap-1.5 shadow-md transition-all cursor-pointer"
                  >
                    <Plus className="w-4 h-4 text-[#0a0908]" />
                    <span>Add Item</span>
                  </button>
                </form>
              </div>

              {/* Progress Bar Header */}
              <div className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-[#22333b]/60 border border-[#5e503f]/40 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span>
                    Packing Readiness Status: <span className="text-[#c6ac8f] font-extrabold">{checkedItemsCount} of {totalItemsCount} Items Checked</span>
                  </span>
                  <span className="text-[#c6ac8f] font-black text-sm">{progressPercent}%</span>
                </div>
                <div className="w-full bg-[#0a0908] h-2.5 rounded-full overflow-hidden border border-[#5e503f]/40">
                  <div
                    className="bg-gradient-to-r from-[#c6ac8f] to-[#c6ac8f] h-full transition-all duration-500 rounded-full"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              {/* Categories Grid */}
              <div className="space-y-6">
                {packingCategories.map((cat, catIdx) => (
                  <div key={cat.category} className="p-5 rounded-2xl bg-[#22333b]/40 border border-[#5e503f]/40 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-extrabold text-[#c6ac8f] uppercase tracking-wider flex items-center gap-2">
                        {cat.category.includes('Document') ? '📑' : '🧳'} {cat.category}
                      </h4>
                      <span className="text-[11px] font-bold bg-[#0a0908] px-2.5 py-1 rounded-full border border-[#5e503f]/40">
                        {cat.items.filter(i => i.checked).length} / {cat.items.length} Checked
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {cat.items.map((item, itemIdx) => (
                        <button
                          key={item.id || item.name}
                          type="button"
                          onClick={() => togglePackingItem(catIdx, itemIdx)}
                          className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                            item.checked
                              ? 'bg-[#c6ac8f]/15 border-[#c6ac8f] text-[#c6ac8f]'
                              : 'bg-[#0a0908] border-[#5e503f]/40 hover:border-[#c6ac8f]/60 text-[#eae0d5]'
                          }`}
                        >
                          <div className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 transition-all ${
                            item.checked 
                              ? 'bg-[#c6ac8f] text-[#0a0908] shadow-sm' 
                              : 'border border-[#5e503f]/40 bg-[#22333b]'
                          }`}>
                            {item.checked ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : null}
                          </div>

                          <div className="flex-1 min-w-0">
                            <span className={`text-xs block truncate ${item.checked ? 'line-through opacity-60 font-normal' : 'font-bold'}`}>
                              {item.name}
                            </span>
                          </div>

                          {item.isEssential && (
                            <span className="text-[9px] font-extrabold px-2 py-0.5 rounded-full bg-[#c6ac8f]/20 text-[#c6ac8f] border border-[#c6ac8f]/30 shrink-0">
                              Essential
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}


        {/* REQUIREMENT #10: CULTURE & CONTACTS TAB WITH EMBEDDED AI CHATBOX */}
        {activeTab === 'essentials' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Culture & Emergency Contacts */}
            <div className="space-y-6">
              <div className="bg-[#FFFFFF] dark:bg-[#0a0908] rounded-2xl border border-[#CBD5E1] dark:border-[#5e503f]/40 p-5 space-y-4 shadow-sm">
                <h3 className="text-base font-bold text-[#eae0d5] font-serif flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#c6ac8f]" />
                  Cultural Etiquette &amp; Language Basics
                </h3>

                <div>
                  <p className="text-xs font-bold text-[#c6ac8f]">Local Language:</p>
                  <p className="text-xs text-[#eae0d5]">{itinerary.cultureAndLanguage?.localLanguage || 'Hindi / English / Regional'}</p>
                </div>

                <div>
                  <p className="text-xs font-bold text-[#c6ac8f] mb-1">Handy Phrases:</p>
                  <div className="space-y-1.5">
                    {(itinerary.cultureAndLanguage?.usefulPhrases || []).map((p) => (
                      <div key={p.phrase} className="p-2 rounded-lg bg-[#F8FAFC] dark:bg-[#22333b]/60 border border-[#5e503f]/40 text-xs flex justify-between">
                        <span className="font-bold text-[#eae0d5]">{p.phrase}</span>
                        <span className="text-[#c6ac8f]">{p.translation}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-bold text-[#c6ac8f] mb-1">Cultural Etiquette:</p>
                  <ul className="text-xs text-[#eae0d5]/90 space-y-1 list-disc pl-4">
                    {(itinerary.cultureAndLanguage?.culturalEtiquette || []).map((e, idx) => (
                      <li key={idx}>{e}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Emergency Contacts */}
              <div className="bg-[#FFFFFF] dark:bg-[#0a0908] rounded-2xl border border-[#CBD5E1] dark:border-[#5e503f]/40 p-5 space-y-3 shadow-sm">
                <h3 className="text-base font-bold text-rose-400 font-serif flex items-center gap-2">
                  <PhoneCall className="w-4 h-4 text-rose-400" />
                  Emergency Contacts
                </h3>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#22333b]/60 border border-[#5e503f]/40">
                    <p className="text-[#c6ac8f] text-[10px] uppercase font-bold">Police</p>
                    <p className="font-bold text-[#eae0d5]">{itinerary.emergencyContacts?.police || '112'}</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#22333b]/60 border border-[#5e503f]/40">
                    <p className="text-[#c6ac8f] text-[10px] uppercase font-bold">Medical / Ambulance</p>
                    <p className="font-bold text-[#eae0d5]">{itinerary.emergencyContacts?.medical || '102'}</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#22333b]/60 border border-[#5e503f]/40 col-span-2">
                    <p className="text-[#c6ac8f] text-[10px] uppercase font-bold">Tourist Helpline</p>
                    <p className="font-bold text-[#eae0d5]">{itinerary.emergencyContacts?.touristHelpline || '1363'}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* REQUIREMENT #10: EMBEDDED AI CHATBOX INSTEAD OF INSTAGRAM SPOTS */}
            <div className="bg-[#FFFFFF] dark:bg-[#0a0908] rounded-2xl border border-[#CBD5E1] dark:border-[#5e503f]/40 p-5 flex flex-col justify-between h-[480px] shadow-sm">
              <div className="space-y-3 flex-1 flex flex-col min-h-0">
                <div className="flex items-center justify-between border-b border-[#5e503f]/40 pb-3">
                  <h3 className="text-base font-extrabold text-[#eae0d5] font-serif flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#c6ac8f] animate-pulse" />
                    <span>AI Concierge Chatbox</span>
                  </h3>
                  <span className="px-2 py-0.5 rounded-full bg-[#c6ac8f]/20 text-[#c6ac8f] text-[10px] font-extrabold border border-[#c6ac8f]/30">
                    ● Online Assistant
                  </span>
                </div>

                {/* Quick Suggestion Chips */}
                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  {[
                    `Best street food in ${dest.name}?`,
                    'Suggest pure veg thali',
                    'Sunset viewpoint spots',
                    'Local taxi fare tips'
                  ].map((chip) => (
                    <button
                      key={chip}
                      onClick={() => handleSendChatMessage(undefined, chip)}
                      className="px-2.5 py-1 rounded-xl bg-[#22333b] hover:bg-[#c6ac8f] text-[#c6ac8f] hover:text-[#0a0908] transition-colors text-[10px] font-semibold border border-[#5e503f]/40"
                    >
                      {chip}
                    </button>
                  ))}
                </div>

                {/* Chat Messages Body */}
                <div className="flex-1 overflow-y-auto space-y-3 p-2 rounded-xl bg-[#22333b]/40 border border-[#5e503f]/40">
                  {chatMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[85%] p-3 rounded-2xl text-xs ${
                          msg.sender === 'user'
                            ? 'bg-[#c6ac8f] text-[#0a0908] font-bold rounded-tr-none'
                            : 'bg-[#0a0908] text-[#eae0d5] border border-[#5e503f]/40 rounded-tl-none'
                        }`}
                      >
                        <p className="leading-relaxed">{msg.text}</p>
                      </div>
                      <span className="text-[9px] text-[#c6ac8f] mt-0.5 px-1">{msg.timestamp}</span>
                    </div>
                  ))}

                  {isChatThinking && (
                    <div className="flex items-center gap-2 text-xs text-[#c6ac8f] font-bold italic p-2">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>AI Concierge is typing suggestions...</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Chat Input Field */}
              <form onSubmit={handleSendChatMessage} className="pt-3 flex items-center gap-2">
                <input
                  type="text"
                  value={chatInputText}
                  onChange={(e) => setChatInputText(e.target.value)}
                  placeholder="Ask AI anything about your trip or places..."
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#22333b] border border-[#CBD5E1] dark:border-[#5e503f]/40 text-xs text-[#0F172A] dark:text-[#eae0d5] placeholder-[#64748B] dark:placeholder-[#c6ac8f] focus:outline-none"
                />
                <button
                  type="submit"
                  className="p-2.5 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white dark:bg-[#c6ac8f] dark:hover:bg-[#eae0d5] dark:text-[#0a0908] font-bold transition-all shadow-sm cursor-pointer"
                >
                  <Send className="w-4 h-4 text-white dark:text-[#0a0908]" />
                </button>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* Floating AI Assistant Trigger Bar */}
      <div className="fixed bottom-6 right-6 z-30">
        <button
          onClick={onOpenAssistant}
          id="itinerary-floating-ai-assistant-btn"
          className="px-5 py-3.5 rounded-full bg-gradient-to-r from-[#c6ac8f] to-[#c6ac8f] hover:opacity-95 text-[#0a0908] font-extrabold text-sm shadow-2xl flex items-center gap-2.5 active:scale-95 transition-all group border-2 border-[#5e503f]/40"
        >
          <Sparkles className="w-5 h-5 text-[#0a0908] group-hover:rotate-12 transition-transform" />
          <span>Ask AI Concierge to Edit Trip</span>
        </button>
      </div>
    </div>
  );
};

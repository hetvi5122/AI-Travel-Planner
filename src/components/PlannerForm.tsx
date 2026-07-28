import React, { useState, useEffect } from 'react';
import { 
  Sparkles, MapPin, Calendar, Users, Wallet, Plane, Building2, Heart, 
  UtensilsCrossed, ShieldAlert, ArrowRight, ArrowLeft, Check, Compass, AlertTriangle, RefreshCw, CheckCircle2
} from 'lucide-react';
import { 
  TripPreferences, TravelerType, BudgetType, CurrencyCode, TransportationMode, 
  AccommodationType, RouteValidation 
} from '../types';

interface PlannerFormProps {
  initialDestination?: string;
  defaultCurrency: CurrencyCode;
  onSubmit: (prefs: TripPreferences) => void;
  isLoading: boolean;
}

const INTERESTS_LIST = [
  'Heritage & Palaces', 'Beach & Watersports', 'Food & Culinary', 'Adventure & Trekking',
  'Nature & Wildlife', 'Spiritual & Temples', 'Shopping & Bazaars', 'Nightlife & Bars',
  'Photography & Views', 'Wellness & Ayurveda'
];

const DIETARY_LIST = [
  'Pure Vegetarian', 'Jain Vegetarian', 'Vegan', 'Non-Vegetarian', 'Halal', 'Gluten-Free'
];

const SPECIAL_REQUIREMENTS_LIST = [
  'Child / Kid-Friendly', 'Wheelchair Accessible', 'Senior Friendly', 'Pet Friendly', 'Eco-Friendly'
];

export const PlannerForm: React.FC<PlannerFormProps> = ({
  initialDestination = '',
  defaultCurrency,
  onSubmit,
  isLoading
}) => {
  const today = new Date().toISOString().split('T')[0];
  const nextWeek = new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0];

  // Wizard Step State (1, 2, 3, or 4 - Step 4 is Trip Summary)
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1);

  // Parameter State - Initialized without static prefilled details
  const [fullName, setFullName] = useState('');
  const [startingLocation, setStartingLocation] = useState('');
  const [destination, setDestination] = useState(initialDestination || '');
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(nextWeek);
  const [durationDays, setDurationDays] = useState(4);

  const [travelersCount, setTravelersCount] = useState(2);
  const [travelerType, setTravelerType] = useState<TravelerType>('Couple');
  const [budgetType, setBudgetType] = useState<BudgetType>('Mid');
  const [customBudget, setCustomBudget] = useState<number | undefined>(undefined);
  const [currency, setCurrency] = useState<CurrencyCode>(defaultCurrency || 'INR');

  const [transportation, setTransportation] = useState<TransportationMode>('Flight');
  const [accommodation, setAccommodation] = useState<AccommodationType>('Hotel');
  const [interests, setInterests] = useState<string[]>([]);
  const [dietary, setDietary] = useState<string[]>([]);
  const [specialRequirements, setSpecialRequirements] = useState<string[]>([]);

  // Route validation state
  const [routeValidation, setRouteValidation] = useState<RouteValidation | null>(null);
  const [isValidatingRoute, setIsValidatingRoute] = useState(false);

  // Suggestions state
  const [aiSuggestions, setAiSuggestions] = useState<{ name: string; country: string; highlight: string }[]>([]);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);

  useEffect(() => {
    if (initialDestination) {
      setDestination(initialDestination);
    }
  }, [initialDestination]);

  // Recalculate duration whenever start or end date changes
  useEffect(() => {
    if (startDate && endDate) {
      const s = new Date(startDate);
      const e = new Date(endDate);
      const diffTime = e.getTime() - s.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      if (diffDays > 0) {
        setDurationDays(diffDays);
      }
    }
  }, [startDate, endDate]);

  // Live route validation check
  useEffect(() => {
    if (!startingLocation || !destination || !transportation) return;

    const timer = setTimeout(async () => {
      setIsValidatingRoute(true);
      try {
        const res = await fetch('/api/validate-route', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ startingLocation, destination, transportation })
        });
        const data = await res.json();
        setRouteValidation(data);
      } catch (err) {
        console.error('Route validation failed:', err);
      } finally {
        setIsValidatingRoute(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [startingLocation, destination, transportation]);

  // Handle AI Destination suggestions fetch
  const handleFetchAiSuggestions = async () => {
    setIsLoadingSuggestions(true);
    try {
      const res = await fetch('/api/destination-suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          startingLocation,
          budgetType,
          interests,
          travelerType
        })
      });
      const data = await res.json();
      if (data.suggestions && data.suggestions.length) {
        setAiSuggestions(data.suggestions);
      }
    } catch (err) {
      console.error('Failed to get AI destination suggestions:', err);
    } finally {
      setIsLoadingSuggestions(false);
    }
  };

  const toggleInterest = (item: string) => {
    setInterests(prev => prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]);
  };

  const toggleDietary = (item: string) => {
    setDietary(prev => prev.includes(item) ? prev.filter(d => d !== item) : [...prev, item]);
  };

  const toggleSpecialReq = (item: string) => {
    setSpecialRequirements(prev => prev.includes(item) ? prev.filter(s => s !== item) : [...prev, item]);
  };

  const handleNextStep = () => {
    if (currentStep === 1) {
      if (!startingLocation.trim()) {
        alert('Please enter your starting location (Origin City).');
        return;
      }
      if (!destination.trim()) {
        alert('Please enter your target destination.');
        return;
      }
      setCurrentStep(2);
    } else if (currentStep === 2) {
      setCurrentStep(3);
    } else if (currentStep === 3) {
      setCurrentStep(4); // Advance to Trip Summary
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => (prev - 1) as 1 | 2 | 3 | 4);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!startingLocation.trim() || !destination.trim()) {
      alert('Please fill in Starting Location and Destination.');
      setCurrentStep(1);
      return;
    }
    const prefs: TripPreferences = {
      fullName: fullName.trim() || 'Traveler',
      startingLocation,
      destination,
      startDate,
      endDate,
      durationDays,
      travelersCount,
      travelerType,
      budgetType,
      customBudget,
      currency,
      transportation,
      accommodation,
      interests,
      dietary,
      specialRequirements
    };
    onSubmit(prefs);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Container with Slate & Warm Copper Palette */}
      <div className="bg-[#FFFFFF] dark:bg-[#0a0908] rounded-3xl border border-[#CBD5E1] dark:border-[#22333b] shadow-2xl overflow-hidden backdrop-blur-xl text-[#0F172A] dark:text-[#FFFFFF]">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-[#F1F5F9] via-white to-[#F1F5F9] dark:from-[#0a0908] dark:via-[#22333b]/80 dark:to-[#0a0908] p-6 sm:p-8 relative border-b border-[#CBD5E1] dark:border-[#22333b]">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider bg-[#F1F5F9] dark:bg-[#22333b] px-3.5 py-1 rounded-full w-fit mb-3 border border-[#CBD5E1] dark:border-[#5e503f] text-[#0F172A] dark:text-[#c6ac8f]">
            <Sparkles className="w-3.5 h-3.5 text-[#C07D38] dark:text-[#c6ac8f]" />
            <span>AI Itinerary Builder</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold font-serif text-[#0F172A] dark:text-[#FFFFFF]">
            Design Your Custom AI Journey
          </h2>
          <p className="text-sm text-[#475569] dark:text-[#c6ac8f] mt-1">
            Fill in your preferences across 3 steps, review your trip summary, and generate your custom itinerary.
          </p>
        </div>

        {/* Wizard Progress Indicator */}
        <div className="bg-[#F8FAFC] dark:bg-[#0a0908] p-4 border-b border-[#CBD5E1] dark:border-[#22333b]">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs font-extrabold">
            {/* Step 1 Indicator */}
            <button
              type="button"
              onClick={() => setCurrentStep(1)}
              className={`p-2.5 rounded-2xl transition-all border flex flex-col items-center justify-center gap-1 cursor-pointer ${
                currentStep === 1
                  ? 'bg-[#0F172A] dark:bg-[#c6ac8f] text-[#FFFFFF] dark:text-[#0F172A] border-[#0F172A] dark:border-[#c6ac8f] shadow-md font-black'
                  : currentStep > 1
                  ? 'bg-[#F1F5F9] dark:bg-[#22333b] text-[#0F172A] dark:text-[#c6ac8f] border-[#CBD5E1] dark:border-[#5e503f]'
                  : 'bg-white dark:bg-[#0a0908] text-[#94A3B8] dark:text-[#c6ac8f]/50 border-[#CBD5E1] dark:border-[#22333b]'
              }`}
            >
              <span className={`w-5 h-5 rounded-full text-[11px] flex items-center justify-center font-bold ${
                currentStep === 1 ? 'bg-[#FFFFFF] dark:bg-[#0a0908] text-[#0F172A] dark:text-[#c6ac8f]' : 'bg-[#E2E8F0] dark:bg-[#5e503f] text-[#0F172A] dark:text-[#FFFFFF]'
              }`}>1</span>
              <span className="truncate w-full">Origin &amp; Dates</span>
            </button>

            {/* Step 2 Indicator */}
            <button
              type="button"
              onClick={() => startingLocation && destination && setCurrentStep(2)}
              className={`p-2.5 rounded-2xl transition-all border flex flex-col items-center justify-center gap-1 cursor-pointer ${
                currentStep === 2
                  ? 'bg-[#0F172A] dark:bg-[#c6ac8f] text-[#FFFFFF] dark:text-[#0F172A] border-[#0F172A] dark:border-[#c6ac8f] shadow-md font-black'
                  : currentStep > 2
                  ? 'bg-[#F1F5F9] dark:bg-[#22333b] text-[#0F172A] dark:text-[#c6ac8f] border-[#CBD5E1] dark:border-[#5e503f]'
                  : 'bg-white dark:bg-[#0a0908] text-[#94A3B8] dark:text-[#c6ac8f]/50 border-[#CBD5E1] dark:border-[#22333b]'
              }`}
            >
              <span className={`w-5 h-5 rounded-full text-[11px] flex items-center justify-center font-bold ${
                currentStep === 2 ? 'bg-[#FFFFFF] dark:bg-[#0a0908] text-[#0F172A] dark:text-[#c6ac8f]' : 'bg-[#E2E8F0] dark:bg-[#5e503f] text-[#0F172A] dark:text-[#FFFFFF]'
              }`}>2</span>
              <span className="truncate w-full">Travelers &amp; Budget</span>
            </button>

            {/* Step 3 Indicator */}
            <button
              type="button"
              onClick={() => startingLocation && destination && setCurrentStep(3)}
              className={`p-2.5 rounded-2xl transition-all border flex flex-col items-center justify-center gap-1 cursor-pointer ${
                currentStep === 3
                  ? 'bg-[#0F172A] dark:bg-[#c6ac8f] text-[#FFFFFF] dark:text-[#0F172A] border-[#0F172A] dark:border-[#c6ac8f] shadow-md font-black'
                  : currentStep > 3
                  ? 'bg-[#F1F5F9] dark:bg-[#22333b] text-[#0F172A] dark:text-[#c6ac8f] border-[#CBD5E1] dark:border-[#5e503f]'
                  : 'bg-white dark:bg-[#0a0908] text-[#94A3B8] dark:text-[#c6ac8f]/50 border-[#CBD5E1] dark:border-[#22333b]'
              }`}
            >
              <span className={`w-5 h-5 rounded-full text-[11px] flex items-center justify-center font-bold ${
                currentStep === 3 ? 'bg-[#FFFFFF] dark:bg-[#0a0908] text-[#0F172A] dark:text-[#c6ac8f]' : 'bg-[#E2E8F0] dark:bg-[#5e503f] text-[#0F172A] dark:text-[#FFFFFF]'
              }`}>3</span>
              <span className="truncate w-full">Style &amp; Food</span>
            </button>

            {/* Step 4 Indicator: Trip Summary */}
            <button
              type="button"
              onClick={() => startingLocation && destination && setCurrentStep(4)}
              className={`p-2.5 rounded-2xl transition-all border flex flex-col items-center justify-center gap-1 cursor-pointer ${
                currentStep === 4
                  ? 'bg-gradient-to-r from-[#0F172A] via-[#1E293B] to-[#0F172A] dark:from-[#c6ac8f] dark:via-[#c6ac8f] dark:to-[#c6ac8f] text-[#FFFFFF] dark:text-[#0F172A] border-[#0F172A] dark:border-[#c6ac8f] shadow-md font-black'
                  : 'bg-white dark:bg-[#0a0908] text-[#94A3B8] dark:text-[#c6ac8f]/50 border-[#CBD5E1] dark:border-[#22333b]'
              }`}
            >
              <span className={`w-5 h-5 rounded-full text-[11px] flex items-center justify-center font-bold ${
                currentStep === 4 ? 'bg-[#FFFFFF] dark:bg-[#0a0908] text-[#0F172A] dark:text-[#c6ac8f]' : 'bg-[#E2E8F0] dark:bg-[#5e503f] text-[#0F172A] dark:text-[#FFFFFF]'
              }`}>4</span>
              <span className="truncate w-full">Trip Summary</span>
            </button>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8">

          {/* ================= STEP 1: ORIGIN, DESTINATION & DATES ================= */}
          {currentStep === 1 && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex items-center justify-between pb-3 border-b border-[#CBD5E1] dark:border-[#22333b]">
                <h3 className="text-base font-extrabold text-[#0F172A] dark:text-[#FFFFFF] flex items-center gap-2 font-serif">
                  <MapPin className="w-5 h-5 text-[#c6ac8f]" />
                  Step 1: Origin, Target Destination &amp; Travel Dates
                </h3>
              </div>

              {/* Parameter 1: Starting Location */}
              <div>
                <label className="block text-xs font-bold text-[#0F172A] dark:text-[#c6ac8f] mb-1.5">
                  Starting Location (Origin City) <span className="text-[#c6ac8f]">*</span>
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#c6ac8f] absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    required
                    value={startingLocation}
                    onChange={(e) => setStartingLocation(e.target.value)}
                    placeholder="e.g. New Delhi, Mumbai, London, New York"
                    className="w-full pl-10 pr-3.5 py-3 rounded-xl bg-[#F8FAFC] dark:bg-[#22333b] border border-[#CBD5E1] dark:border-[#5e503f] text-sm text-[#0F172A] dark:text-[#FFFFFF] placeholder-[#5e503f]/50 focus:ring-2 focus:ring-[#c6ac8f] focus:border-[#c6ac8f] focus:outline-none"
                  />
                </div>
              </div>

              {/* Parameter 2: Target Destination */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-[#0F172A] dark:text-[#c6ac8f]">
                    Target Destination (India or International) <span className="text-[#c6ac8f]">*</span>
                  </label>
                  
                  <button
                    type="button"
                    id="form-ai-dest-suggestion-btn"
                    onClick={handleFetchAiSuggestions}
                    disabled={isLoadingSuggestions}
                    className="text-xs font-bold text-[#c6ac8f] hover:underline flex items-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#c6ac8f]" />
                    {isLoadingSuggestions ? 'Analyzing...' : 'Suggest Destinations via AI'}
                  </button>
                </div>
                <input
                  type="text"
                  required
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="e.g. Jaipur, Goa, Bali, Paris, Tokyo, Maldives"
                  className="w-full px-3.5 py-3 rounded-xl bg-[#F8FAFC] dark:bg-[#22333b] border border-[#CBD5E1] dark:border-[#5e503f] text-sm font-semibold text-[#0F172A] dark:text-[#FFFFFF] placeholder-[#5e503f]/50 focus:ring-2 focus:ring-[#c6ac8f] focus:border-[#c6ac8f] focus:outline-none"
                />

                {/* AI Destination Suggestions */}
                {aiSuggestions.length > 0 && (
                  <div className="mt-3 p-3.5 rounded-2xl bg-[#F1F5F9] dark:bg-[#22333b]/60 border border-[#CBD5E1] dark:border-[#5e503f] space-y-2">
                    <p className="text-xs font-bold text-[#0F172A] dark:text-[#c6ac8f] flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-[#c6ac8f]" />
                      AI Recommended Destinations for You:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {aiSuggestions.map((sug) => (
                        <button
                          key={sug.name}
                          type="button"
                          onClick={() => setDestination(sug.name)}
                          className="p-2.5 rounded-xl bg-[#FFFFFF] dark:bg-[#22333b] hover:border-[#c6ac8f] border border-[#CBD5E1] dark:border-[#5e503f] text-left transition-all group cursor-pointer"
                        >
                          <p className="text-xs font-bold text-[#0F172A] dark:text-[#FFFFFF] group-hover:text-[#c6ac8f]">
                            {sug.name} <span className="text-[10px] font-normal text-[#475569] dark:text-[#c6ac8f]">({sug.country})</span>
                          </p>
                          <p className="text-[10px] text-[#475569] dark:text-[#c6ac8f] line-clamp-1">{sug.highlight}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Parameter 3: Travel Dates & Duration */}
              <div className="p-4 rounded-2xl bg-[#F8FAFC] dark:bg-[#22333b]/40 border border-[#CBD5E1] dark:border-[#5e503f] space-y-3">
                <label className="block text-xs font-bold text-[#0F172A] dark:text-[#c6ac8f] flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#c6ac8f]" />
                  Travel Dates &amp; Duration
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#475569] dark:text-[#c6ac8f] mb-1">
                      Start Date
                    </label>
                    <input
                      type="date"
                      required
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#FFFFFF] dark:bg-[#22333b] border border-[#CBD5E1] dark:border-[#5e503f] text-xs font-bold text-[#0F172A] dark:text-[#FFFFFF] focus:ring-2 focus:ring-[#c6ac8f] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#475569] dark:text-[#c6ac8f] mb-1">
                      End Date
                    </label>
                    <input
                      type="date"
                      required
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#FFFFFF] dark:bg-[#22333b] border border-[#CBD5E1] dark:border-[#5e503f] text-xs font-bold text-[#0F172A] dark:text-[#FFFFFF] focus:ring-2 focus:ring-[#c6ac8f] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#475569] dark:text-[#c6ac8f] mb-1">
                      Calculated Duration
                    </label>
                    <div className="w-full px-3 py-2 rounded-xl bg-[#FFFFFF] dark:bg-[#22333b] border border-[#CBD5E1] dark:border-[#5e503f] text-xs font-extrabold text-[#0F172A] dark:text-[#c6ac8f] flex items-center justify-between">
                      <span>{durationDays} Days / {Math.max(1, durationDays - 1)} Nights</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Step 1 Next Button */}
              <div className="pt-4 flex justify-end">
                <button
                  type="button"
                  id="form-step1-next-btn"
                  onClick={handleNextStep}
                  className="px-6 py-3 rounded-2xl font-extrabold text-sm text-[#FFFFFF] dark:text-[#0F172A] bg-gradient-to-r from-[#0a0908] via-[#22333b] to-[#0a0908] dark:from-[#c6ac8f] dark:via-[#c6ac8f] dark:to-[#c6ac8f] hover:opacity-90 shadow-lg transition-all flex items-center gap-2 cursor-pointer"
                >
                  <span>Continue to Step 2</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}


          {/* ================= STEP 2: TRAVELERS & BUDGET ================= */}
          {currentStep === 2 && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex items-center justify-between pb-3 border-b border-[#CBD5E1] dark:border-[#22333b]">
                <h3 className="text-base font-extrabold text-[#0F172A] dark:text-[#FFFFFF] flex items-center gap-2 font-serif">
                  <Users className="w-5 h-5 text-[#c6ac8f]" />
                  Step 2: Travelers, Group Type &amp; Budget Level
                </h3>
              </div>

              {/* Parameter 4: Travelers & Group Type */}
              <div className="p-4 rounded-2xl bg-[#F8FAFC] dark:bg-[#22333b]/40 border border-[#CBD5E1] dark:border-[#5e503f] space-y-4">
                <label className="block text-xs font-bold text-[#0F172A] dark:text-[#c6ac8f] flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-[#c6ac8f]" />
                  Travelers &amp; Group Dynamics
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#475569] dark:text-[#c6ac8f] mb-1.5">
                      Number of Travelers
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="number"
                        min={1}
                        max={30}
                        value={travelersCount}
                        onChange={(e) => setTravelersCount(parseInt(e.target.value) || 1)}
                        className="w-24 px-3 py-2.5 rounded-xl bg-[#FFFFFF] dark:bg-[#22333b] border border-[#CBD5E1] dark:border-[#5e503f] text-sm font-bold text-[#0F172A] dark:text-[#FFFFFF] text-center focus:ring-2 focus:ring-[#c6ac8f] focus:outline-none"
                      />
                      <span className="text-xs text-[#475569] dark:text-[#c6ac8f] font-medium">Person(s)</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#475569] dark:text-[#c6ac8f] mb-1.5">
                      Traveler Category
                    </label>
                    <select
                      value={travelerType}
                      onChange={(e) => setTravelerType(e.target.value as TravelerType)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFFFF] dark:bg-[#22333b] border border-[#CBD5E1] dark:border-[#5e503f] text-xs font-bold text-[#0F172A] dark:text-[#FFFFFF] focus:ring-2 focus:ring-[#c6ac8f] focus:outline-none cursor-pointer"
                    >
                      <option value="Solo">Solo Explorer</option>
                      <option value="Couple">Couple / Romantic Getaway</option>
                      <option value="Family">Family with Kids</option>
                      <option value="Friends">Friends Group / Reunion</option>
                      <option value="Seniors">Senior Travelers / Leisure</option>
                      <option value="Backpacker">Backpacker / Budget Traveler</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Parameter 5: Budget & Preferred Currency */}
              <div className="p-4 rounded-2xl bg-[#F8FAFC] dark:bg-[#22333b]/40 border border-[#CBD5E1] dark:border-[#5e503f] space-y-4">
                <label className="block text-xs font-bold text-[#0F172A] dark:text-[#c6ac8f] flex items-center gap-1.5">
                  <Wallet className="w-4 h-4 text-[#c6ac8f]" />
                  Budget Level &amp; Currency
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#475569] dark:text-[#c6ac8f] mb-1.5">
                      Preferred Currency
                    </label>
                    <select
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFFFF] dark:bg-[#22333b] border border-[#CBD5E1] dark:border-[#5e503f] text-xs font-bold text-[#0F172A] dark:text-[#FFFFFF] focus:ring-2 focus:ring-[#c6ac8f] focus:outline-none cursor-pointer"
                    >
                      <option value="INR">INR (₹ Indian Rupee)</option>
                      <option value="USD">USD ($ US Dollar)</option>
                      <option value="EUR">EUR (€ Euro)</option>
                      <option value="GBP">GBP (£ British Pound)</option>
                      <option value="AED">AED (Emirati Dirham)</option>
                      <option value="AUD">AUD ($ Australian Dollar)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#475569] dark:text-[#c6ac8f] mb-1.5">
                      Budget Class
                    </label>
                    <div className="grid grid-cols-4 gap-1.5">
                      {(['Low', 'Mid', 'Luxury', 'Custom'] as BudgetType[]).map((b) => (
                        <button
                          key={b}
                          type="button"
                          onClick={() => setBudgetType(b)}
                          className={`py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                            budgetType === b
                              ? 'bg-[#0a0908] dark:bg-[#c6ac8f] text-[#FFFFFF] dark:text-[#0F172A] shadow-md font-black'
                              : 'bg-[#FFFFFF] dark:bg-[#22333b] text-[#0F172A] dark:text-[#FFFFFF] hover:bg-[#F1F5F9] border border-[#CBD5E1] dark:border-[#5e503f]'
                          }`}
                        >
                          {b}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {budgetType === 'Custom' && (
                  <div className="pt-2">
                    <label className="block text-xs font-semibold text-[#475569] dark:text-[#c6ac8f] mb-1">
                      Specify Custom Budget ({currency})
                    </label>
                    <input
                      type="number"
                      value={customBudget || ''}
                      onChange={(e) => setCustomBudget(parseFloat(e.target.value) || undefined)}
                      placeholder={`e.g. 50000 ${currency}`}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFFFF] dark:bg-[#22333b] border border-[#CBD5E1] dark:border-[#5e503f] text-sm text-[#0F172A] dark:text-[#FFFFFF] font-bold placeholder-[#5e503f]/50 focus:ring-2 focus:ring-[#c6ac8f] focus:outline-none"
                    />
                  </div>
                )}
              </div>

              {/* Step 2 Buttons */}
              <div className="pt-4 flex items-center justify-between">
                <button
                  type="button"
                  onClick={handlePrevStep}
                  className="px-5 py-2.5 rounded-2xl text-xs font-bold text-[#0F172A] dark:text-[#FFFFFF] bg-[#F1F5F9] dark:bg-[#22333b] hover:bg-[#c6ac8f]/20 border border-[#CBD5E1] dark:border-[#5e503f] transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back to Step 1</span>
                </button>

                <button
                  type="button"
                  id="form-step2-next-btn"
                  onClick={handleNextStep}
                  className="px-6 py-3 rounded-2xl font-extrabold text-sm text-[#FFFFFF] dark:text-[#0F172A] bg-gradient-to-r from-[#0a0908] via-[#22333b] to-[#0a0908] dark:from-[#c6ac8f] dark:via-[#c6ac8f] dark:to-[#c6ac8f] hover:opacity-90 shadow-lg transition-all flex items-center gap-2 cursor-pointer"
                >
                  <span>Continue to Step 3</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}


          {/* ================= STEP 3: STYLE, TRANSIT & PREFERENCES ================= */}
          {currentStep === 3 && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex items-center justify-between pb-3 border-b border-[#CBD5E1] dark:border-[#22333b]">
                <h3 className="text-base font-extrabold text-[#0F172A] dark:text-[#FFFFFF] flex items-center gap-2 font-serif">
                  <Compass className="w-5 h-5 text-[#c6ac8f]" />
                  Step 3: Travel Style, Transit, Accommodation &amp; Food Needs
                </h3>
              </div>

              {/* Parameter 6: Travel Style, Transit & Accommodation */}
              <div className="p-4 rounded-2xl bg-[#F8FAFC] dark:bg-[#22333b]/40 border border-[#CBD5E1] dark:border-[#5e503f] space-y-4">
                <label className="block text-xs font-bold text-[#0F172A] dark:text-[#c6ac8f] flex items-center gap-1.5">
                  <Plane className="w-4 h-4 text-[#c6ac8f]" />
                  Mode of Transit &amp; Accommodation Preference
                </label>

                <div>
                  <label className="block text-xs font-semibold text-[#475569] dark:text-[#c6ac8f] mb-2">
                    Preferred Transit Mode
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {(['Flight', 'Train', 'Car/Cab', 'Bus', 'Ferry'] as TransportationMode[]).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setTransportation(mode)}
                        className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                          transportation === mode
                            ? 'bg-[#0a0908] dark:bg-[#c6ac8f] border-[#22333b] text-[#FFFFFF] dark:text-[#0F172A] font-extrabold shadow-sm'
                            : 'bg-[#FFFFFF] dark:bg-[#22333b] border-[#CBD5E1] dark:border-[#5e503f] text-[#0F172A] dark:text-[#FFFFFF] hover:bg-[#F1F5F9]'
                        }`}
                      >
                        <p className="text-xs font-bold">{mode}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Route Validation Alert */}
                {startingLocation && destination && (
                  <div className="p-3 rounded-xl bg-[#FFFFFF] dark:bg-[#22333b] border border-[#CBD5E1] dark:border-[#5e503f] text-xs space-y-1">
                    <div className="flex items-center justify-between text-[#0F172A] dark:text-[#c6ac8f] font-semibold">
                      <span>Route Check: {startingLocation} ➔ {destination} ({transportation})</span>
                      {isValidatingRoute && <RefreshCw className="w-3.5 h-3.5 text-[#c6ac8f] animate-spin" />}
                    </div>
                    {routeValidation && routeValidation.warning && (
                      <p className="text-[#0F172A] dark:text-[#FFFFFF] text-[11px]">{routeValidation.warning}</p>
                    )}
                  </div>
                )}

                <div className="pt-2">
                  <label className="block text-xs font-semibold text-[#475569] dark:text-[#c6ac8f] mb-2">
                    Preferred Stay Accommodation
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {(['Hotel', 'Hostel', 'Resort', 'Airbnb', 'Heritage Haveli', 'Houseboat', 'Glamping'] as AccommodationType[]).map((acc) => (
                      <button
                        key={acc}
                        type="button"
                        onClick={() => setAccommodation(acc)}
                        className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                          accommodation === acc
                            ? 'bg-[#0a0908] dark:bg-[#c6ac8f] border-[#22333b] text-[#FFFFFF] dark:text-[#0F172A] font-extrabold shadow-sm'
                            : 'bg-[#FFFFFF] dark:bg-[#22333b] border-[#CBD5E1] dark:border-[#5e503f] text-[#0F172A] dark:text-[#FFFFFF] hover:bg-[#F1F5F9]'
                        }`}
                      >
                        <p className="text-xs font-bold">{acc}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Parameter 7: Interests & Dietary Preferences */}
              <div className="p-4 rounded-2xl bg-[#F8FAFC] dark:bg-[#22333b]/40 border border-[#CBD5E1] dark:border-[#5e503f] space-y-4">
                <label className="block text-xs font-bold text-[#0F172A] dark:text-[#c6ac8f] flex items-center gap-1.5">
                  <Heart className="w-4 h-4 text-[#c6ac8f]" />
                  Interests, Food &amp; Special Needs
                </label>

                <div>
                  <label className="block text-xs font-semibold text-[#475569] dark:text-[#c6ac8f] mb-2">
                    Experience Themes &amp; Activities
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {INTERESTS_LIST.map((item) => {
                      const active = interests.includes(item);
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => toggleInterest(item)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                            active
                              ? 'bg-[#0a0908] dark:bg-[#c6ac8f] text-[#FFFFFF] dark:text-[#0F172A] font-black shadow-sm'
                              : 'bg-[#FFFFFF] dark:bg-[#22333b] text-[#0F172A] dark:text-[#FFFFFF] hover:bg-[#F1F5F9] border border-[#CBD5E1] dark:border-[#5e503f]'
                          }`}
                        >
                          {active ? '✓ ' : '+ '}{item}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#475569] dark:text-[#c6ac8f] mb-2 flex items-center gap-1.5">
                      <UtensilsCrossed className="w-3.5 h-3.5 text-[#c6ac8f]" />
                      Dietary Preferences
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {DIETARY_LIST.map((item) => {
                        const active = dietary.includes(item);
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => toggleDietary(item)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                              active
                                ? 'bg-[#0a0908] dark:bg-[#c6ac8f] text-[#FFFFFF] dark:text-[#0F172A] font-extrabold'
                                : 'bg-[#FFFFFF] dark:bg-[#22333b] text-[#0F172A] dark:text-[#FFFFFF] border border-[#CBD5E1] dark:border-[#5e503f]'
                            }`}
                          >
                            {item}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#475569] dark:text-[#c6ac8f] mb-2 flex items-center gap-1.5">
                      <ShieldAlert className="w-3.5 h-3.5 text-[#c6ac8f]" />
                      Special Accessibility / Needs
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {SPECIAL_REQUIREMENTS_LIST.map((item) => {
                        const active = specialRequirements.includes(item);
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => toggleSpecialReq(item)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                              active
                                ? 'bg-[#0a0908] dark:bg-[#c6ac8f] text-[#FFFFFF] dark:text-[#0F172A] font-extrabold'
                                : 'bg-[#FFFFFF] dark:bg-[#22333b] text-[#0F172A] dark:text-[#FFFFFF] border border-[#CBD5E1] dark:border-[#5e503f]'
                            }`}
                          >
                            {item}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Step 3 Action Buttons */}
              <div className="pt-4 flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={handlePrevStep}
                  className="px-5 py-3 rounded-2xl text-xs font-bold text-[#0F172A] dark:text-[#FFFFFF] bg-[#F1F5F9] dark:bg-[#22333b] hover:bg-[#c6ac8f]/20 border border-[#CBD5E1] dark:border-[#5e503f] transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back to Step 2</span>
                </button>

                <button
                  type="button"
                  id="form-step3-next-btn"
                  onClick={handleNextStep}
                  className="px-6 py-3 rounded-2xl font-extrabold text-sm text-[#FFFFFF] dark:text-[#0F172A] bg-gradient-to-r from-[#0a0908] via-[#22333b] to-[#0a0908] dark:from-[#c6ac8f] dark:via-[#c6ac8f] dark:to-[#c6ac8f] hover:opacity-90 shadow-lg transition-all flex items-center gap-2 cursor-pointer"
                >
                  <span>Review Trip Summary</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}


          {/* ================= STEP 4: TRIP SUMMARY & GENERATE TRIP ================= */}
          {currentStep === 4 && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex items-center justify-between pb-3 border-b border-[#CBD5E1] dark:border-[#22333b]">
                <h3 className="text-base font-extrabold text-[#0F172A] dark:text-[#FFFFFF] flex items-center gap-2 font-serif">
                  <CheckCircle2 className="w-5 h-5 text-[#c6ac8f]" />
                  Step 4: Final Trip Summary &amp; AI Generation
                </h3>
                <span className="text-xs font-bold text-[#0F172A] bg-[#c6ac8f] px-3 py-1 rounded-full border border-[#c6ac8f]">
                  Ready to Generate
                </span>
              </div>

              {/* Trip Summary Overview Box */}
              <div className="p-5 rounded-2xl bg-[#F8FAFC] dark:bg-[#22333b]/40 border border-[#CBD5E1] dark:border-[#5e503f] space-y-5 text-xs text-[#0F172A] dark:text-[#FFFFFF]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#CBD5E1] dark:border-[#22333b]">
                  <div>
                    <p className="text-[10px] text-[#0F172A] dark:text-[#c6ac8f] font-extrabold uppercase tracking-wider">YOUR SELECTED ROUTE</p>
                    <h4 className="text-lg font-black text-[#0F172A] dark:text-[#FFFFFF] font-serif mt-0.5">
                      {startingLocation} <span className="text-[#c6ac8f]">➔</span> {destination}
                    </h4>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-[10px] text-[#475569] dark:text-[#c6ac8f] font-semibold uppercase">DURATION</p>
                    <p className="text-sm font-bold text-[#0F172A] dark:text-[#c6ac8f]">{startDate} to {endDate} ({durationDays} Days)</p>
                  </div>
                </div>

                {/* Summary Details Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  <div className="p-3 rounded-xl bg-[#FFFFFF] dark:bg-[#22333b] border border-[#CBD5E1] dark:border-[#5e503f] space-y-1">
                    <p className="text-[10px] text-[#475569] dark:text-[#c6ac8f] font-extrabold uppercase">TRAVELERS &amp; GROUP</p>
                    <p className="font-bold text-[#0F172A] dark:text-[#FFFFFF] text-xs">{travelersCount} Traveler(s) ({travelerType})</p>
                  </div>

                  <div className="p-3 rounded-xl bg-[#FFFFFF] dark:bg-[#22333b] border border-[#CBD5E1] dark:border-[#5e503f] space-y-1">
                    <p className="text-[10px] text-[#475569] dark:text-[#c6ac8f] font-extrabold uppercase">BUDGET &amp; CURRENCY</p>
                    <p className="font-bold text-[#0F172A] dark:text-[#c6ac8f] text-xs">
                      {budgetType} Class ({currency})
                      {customBudget ? ` • ${customBudget} ${currency}` : ''}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-[#FFFFFF] dark:bg-[#22333b] border border-[#CBD5E1] dark:border-[#5e503f] space-y-1">
                    <p className="text-[10px] text-[#475569] dark:text-[#c6ac8f] font-extrabold uppercase">TRANSIT &amp; ACCOMMODATION</p>
                    <p className="font-bold text-[#0F172A] dark:text-[#FFFFFF] text-xs">{transportation} • {accommodation}</p>
                  </div>

                  <div className="p-3 rounded-xl bg-[#FFFFFF] dark:bg-[#22333b] border border-[#CBD5E1] dark:border-[#5e503f] space-y-1 col-span-1 sm:col-span-2">
                    <p className="text-[10px] text-[#475569] dark:text-[#c6ac8f] font-extrabold uppercase">INTERESTS &amp; EXPERIENCES</p>
                    <p className="font-bold text-[#0F172A] dark:text-[#FFFFFF] text-xs">
                      {interests.length ? interests.join(', ') : 'Custom Balanced Exploration'}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-[#FFFFFF] dark:bg-[#22333b] border border-[#CBD5E1] dark:border-[#5e503f] space-y-1">
                    <p className="text-[10px] text-[#475569] dark:text-[#c6ac8f] font-extrabold uppercase">FOOD &amp; SPECIAL NEEDS</p>
                    <p className="font-bold text-[#0F172A] dark:text-[#c6ac8f] text-xs">
                      {[...dietary, ...specialRequirements].length ? [...dietary, ...specialRequirements].join(', ') : 'Standard Options'}
                    </p>
                  </div>
                </div>

                {/* Optional Full Name Input */}
                <div className="pt-2">
                  <label className="block text-xs font-semibold text-[#475569] dark:text-[#c6ac8f] mb-1">
                    Lead Traveler Name (Optional for Ticket Branding)
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your name e.g. Alex Smith"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFFFF] dark:bg-[#22333b] border border-[#CBD5E1] dark:border-[#5e503f] text-xs font-bold text-[#0F172A] dark:text-[#FFFFFF] placeholder-[#5e503f]/50 focus:ring-2 focus:ring-[#c6ac8f] focus:outline-none"
                  />
                </div>
              </div>

              {/* Step 4 Final Submit Buttons */}
              <div className="pt-4 flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={handlePrevStep}
                  className="px-5 py-3 rounded-2xl text-xs font-bold text-[#0F172A] dark:text-[#FFFFFF] bg-[#F1F5F9] dark:bg-[#22333b] hover:bg-[#c6ac8f]/20 border border-[#CBD5E1] dark:border-[#5e503f] transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Edit Preferences</span>
                </button>

                <button
                  type="submit"
                  id="form-generate-itinerary-submit"
                  disabled={isLoading}
                  className="px-8 py-3.5 rounded-2xl font-black text-sm text-[#FFFFFF] dark:text-[#0F172A] bg-gradient-to-r from-[#0a0908] via-[#22333b] to-[#0a0908] dark:from-[#c6ac8f] dark:via-[#c6ac8f] dark:to-[#c6ac8f] hover:opacity-90 shadow-xl transition-all flex items-center justify-center gap-2.5 disabled:opacity-50 cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 text-[#FFFFFF] dark:text-[#0F172A] animate-spin" />
                      <span>Curating AI Itinerary...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-[#FFFFFF] dark:text-[#0F172A]" />
                      <span>Generate Full Trip Itinerary</span>
                      <ArrowRight className="w-4 h-4 text-[#FFFFFF] dark:text-[#0F172A]" />
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

        </form>
      </div>
    </div>
  );
};

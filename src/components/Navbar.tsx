import React from 'react';
import { Compass, Bookmark, PlusCircle } from 'lucide-react';
import { CurrencyCode, UserProfile } from '../types';

interface NavbarProps {
  currency: CurrencyCode;
  setCurrency: (curr: CurrencyCode) => void;
  onOpenNewPlanner: () => void;
  onOpenMyTrips: () => void;
  onOpenProfile: () => void;
  savedTripsCount: number;
  userProfile: UserProfile;
  currentView: 'home' | 'planner' | 'itinerary';
  setCurrentView: (view: 'home' | 'planner' | 'itinerary') => void;
}

const CURRENCIES: CurrencyCode[] = ['INR', 'USD', 'EUR', 'GBP', 'AED', 'AUD', 'JPY', 'CAD'];

export const Navbar: React.FC<NavbarProps> = ({
  currency,
  setCurrency,
  onOpenNewPlanner,
  onOpenMyTrips,
  onOpenProfile,
  savedTripsCount,
  userProfile,
  currentView,
  setCurrentView,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md border-b bg-[#0a0908]/95 border-[#22333b] text-[#eae0d5] transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <div 
          onClick={() => setCurrentView('home')} 
          className="flex items-center gap-3 cursor-pointer group"
          id="navbar-brand-logo"
        >
          <div className="w-10 h-10 rounded-xl p-0.5 shadow-md transition-all duration-300 bg-gradient-to-tr from-[#22333b] via-[#22333b] to-[#c6ac8f] group-hover:shadow-[#c6ac8f]/20">
            <div className="w-full h-full rounded-[10px] flex items-center justify-center bg-[#0a0908]">
              <Compass className="w-5 h-5 group-hover:rotate-45 transition-transform duration-500 text-[#c6ac8f]" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-black text-xl tracking-tight font-serif text-[#eae0d5]">
                Holidays <span className="text-[#c6ac8f]">Plan</span>
              </span>
            </div>
            <p className="text-[10px] font-medium text-[#c6ac8f]">
              AI Travel Planner
            </p>
          </div>
        </div>

        {/* Navigation Links - Desktop */}
        <nav className="hidden md:flex items-center gap-1">
          <button
            onClick={() => setCurrentView('home')}
            id="nav-btn-home"
            className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
              currentView === 'home'
                ? 'bg-[#22333b] text-[#c6ac8f] font-bold border border-[#5e503f]'
                : 'text-[#c6ac8f] hover:bg-[#22333b]/60 hover:text-[#eae0d5]'
            }`}
          >
            Explore
          </button>

          <button
            onClick={onOpenMyTrips}
            id="nav-btn-my-trips"
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-all relative text-[#c6ac8f] hover:bg-[#22333b]/60 hover:text-[#eae0d5]"
          >
            <Bookmark className="w-4 h-4 text-[#c6ac8f]" />
            My Trips
            {savedTripsCount > 0 && (
              <span className="ml-1 px-1.5 py-0.2 text-[11px] font-extrabold rounded-full bg-[#c6ac8f] text-[#0a0908]">
                {savedTripsCount}
              </span>
            )}
          </button>
        </nav>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {/* Currency Switcher */}
          <div className="relative">
            <select
              id="navbar-currency-select"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="text-xs font-semibold rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 cursor-pointer border bg-[#22333b] border-[#5e503f] text-[#c6ac8f] focus:ring-[#c6ac8f]"
            >
              {CURRENCIES.map((curr) => (
                <option key={curr} value={curr}>
                  {curr} ({curr === 'INR' ? '₹' : curr === 'USD' ? '$' : curr === 'EUR' ? '€' : curr === 'GBP' ? '£' : curr})
                </option>
              ))}
            </select>
          </div>

          {/* User Name Badge Button */}
          <button
            id="navbar-user-profile-btn"
            onClick={onOpenProfile}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl border transition-all cursor-pointer bg-[#22333b] hover:bg-[#22333b]/80 border-[#5e503f] text-[#eae0d5]"
          >
            <div className="w-6 h-6 rounded-lg font-extrabold text-xs flex items-center justify-center bg-[#c6ac8f] text-[#0a0908]">
              {userProfile.fullName ? userProfile.fullName.charAt(0).toUpperCase() : 'U'}
            </div>
            <span className="hidden sm:inline-block text-xs font-semibold max-w-[120px] truncate">
              {userProfile.fullName || 'User'}
            </span>
          </button>

          {/* Primary Action Button - Single Plan Trip button in header */}
          <button
            id="navbar-start-planning-btn"
            onClick={onOpenNewPlanner}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl shadow-md active:scale-95 transition-all cursor-pointer bg-gradient-to-r from-[#c6ac8f] via-[#c6ac8f] to-[#c6ac8f] text-[#0a0908] hover:opacity-90"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Plan Trip</span>
          </button>
        </div>
      </div>
    </header>
  );
};

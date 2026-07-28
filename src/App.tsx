/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { DestinationShowcase } from './components/DestinationShowcase';
import { PlannerForm } from './components/PlannerForm';
import { ItineraryView } from './components/ItineraryView';
import { AiAssistantDrawer } from './components/AiAssistantDrawer';
import { MyTripsModal } from './components/MyTripsModal';
import { UserProfileModal } from './components/UserProfileModal';
import { ShareModal } from './components/ShareModal';
import { TripPreferences, TripItinerary, CurrencyCode, UserProfile } from './types';
import { generateMockItinerary } from './data/mockFallbackData';

export default function App() {
  // Enforce dark theme strictly
  const darkMode = true;

  // Currency state
  const [currency, setCurrency] = useState<CurrencyCode>(() => {
    return (localStorage.getItem('holidays_plan_currency') as CurrencyCode) || 'INR';
  });

  // Saved trips in LocalStorage
  const [savedTrips, setSavedTrips] = useState<TripItinerary[]>(() => {
    try {
      const stored = localStorage.getItem('holidays_plan_saved_trips');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // User profile
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    try {
      const stored = localStorage.getItem('holidays_plan_profile');
      return stored ? JSON.parse(stored) : {
        fullName: 'Ananya Sharma',
        email: 'hkp5122@gmail.com',
        homeLocation: 'New Delhi',
        defaultCurrency: 'INR',
        favoriteDestinations: ['Jaipur', 'Goa', 'Bali'],
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
      };
    } catch {
      return {
        fullName: 'Ananya Sharma',
        email: 'hkp5122@gmail.com',
        homeLocation: 'New Delhi',
        defaultCurrency: 'INR',
        favoriteDestinations: ['Jaipur', 'Goa', 'Bali'],
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
      };
    }
  });

  // Navigation View & Active Trip
  const [currentView, setCurrentView] = useState<'home' | 'planner' | 'itinerary'>('home');
  const [activeItinerary, setActiveItinerary] = useState<TripItinerary | null>(null);
  const [initialPlannerDestination, setInitialPlannerDestination] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  // Modals state
  const [isMyTripsOpen, setIsMyTripsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);

  // Always apply dark class
  useEffect(() => {
    document.documentElement.classList.add('dark');
    localStorage.setItem('holidays_plan_theme', 'dark');
  }, []);

  // Sync saved trips to localStorage
  useEffect(() => {
    localStorage.setItem('holidays_plan_saved_trips', JSON.stringify(savedTrips));
  }, [savedTrips]);

  // Sync currency to localStorage
  useEffect(() => {
    localStorage.setItem('holidays_plan_currency', currency);
  }, [currency]);

  // Sync profile
  useEffect(() => {
    localStorage.setItem('holidays_plan_profile', JSON.stringify(userProfile));
  }, [userProfile]);

  // Handle trip plan generation
  const handleGenerateItinerary = async (prefs: TripPreferences) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/generate-itinerary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(prefs)
      });
      const data = await res.json();
      setActiveItinerary(data);
      setCurrentView('itinerary');
    } catch (err) {
      console.error('Itinerary generation error, using client fallback:', err);
      const fallback = generateMockItinerary(prefs);
      setActiveItinerary(fallback);
      setCurrentView('itinerary');
    } finally {
      setIsLoading(false);
    }
  };

  // Save / Toggle Save active trip
  const handleToggleSaveTrip = () => {
    if (!activeItinerary) return;

    const exists = savedTrips.some(t => t.id === activeItinerary.id);
    if (exists) {
      setSavedTrips(prev => prev.filter(t => t.id !== activeItinerary.id));
    } else {
      setSavedTrips(prev => [...prev, activeItinerary]);
    }
  };

  // Duplicate active trip
  const handleDuplicateTrip = (tripToDuplicate?: TripItinerary) => {
    const target = tripToDuplicate || activeItinerary;
    if (!target) return;

    const dup: TripItinerary = {
      ...target,
      id: `trip-${Date.now()}`,
      createdAt: new Date().toISOString(),
      destinationSummary: {
        ...target.destinationSummary,
        name: `${target.destinationSummary.name} (Copy)`
      }
    };

    setSavedTrips(prev => [...prev, dup]);
    setActiveItinerary(dup);
    setCurrentView('itinerary');
  };

  // Delete active trip
  const handleDeleteTrip = (idToDelete?: string) => {
    const targetId = idToDelete || activeItinerary?.id;
    if (!targetId) return;

    setSavedTrips(prev => prev.filter(t => t.id !== targetId));
    if (activeItinerary?.id === targetId) {
      setActiveItinerary(null);
      setCurrentView('home');
    }
  };

  // Quick launch planner for a destination
  const handleStartPlannerForDest = (destName?: string) => {
    if (destName) {
      setInitialPlannerDestination(destName);
    }
    setCurrentView('planner');
  };

  const isCurrentTripSaved = activeItinerary
    ? savedTrips.some(t => t.id === activeItinerary.id)
    : false;

  return (
    <div className="min-h-screen font-sans bg-[#0a0908] text-[#eae0d5] transition-colors duration-200 flex flex-col">
      {/* Navigation Bar */}
      <Navbar
        currency={currency}
        setCurrency={setCurrency}
        onOpenNewPlanner={() => handleStartPlannerForDest()}
        onOpenMyTrips={() => setIsMyTripsOpen(true)}
        onOpenProfile={() => setIsProfileOpen(true)}
        savedTripsCount={savedTrips.length}
        userProfile={userProfile}
        currentView={currentView}
        setCurrentView={setCurrentView}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        {currentView === 'home' && (
          <>
            <Hero onStartPlanner={handleStartPlannerForDest} />
            <DestinationShowcase onSelectDestination={handleStartPlannerForDest} />
          </>
        )}

        {currentView === 'planner' && (
          <PlannerForm
            initialDestination={initialPlannerDestination}
            defaultCurrency={currency}
            onSubmit={handleGenerateItinerary}
            isLoading={isLoading}
          />
        )}

        {currentView === 'itinerary' && activeItinerary && (
          <ItineraryView
            itinerary={activeItinerary}
            onEdit={() => setCurrentView('planner')}
            onDuplicate={() => handleDuplicateTrip()}
            onDelete={() => handleDeleteTrip()}
            onSave={handleToggleSaveTrip}
            isSaved={isCurrentTripSaved}
            onOpenShareModal={() => setIsShareOpen(true)}
            onOpenAssistant={() => setIsAssistantOpen(true)}
          />
        )}
      </main>

      {/* AI Travel Concierge Assistant Drawer */}
      {activeItinerary && (
        <AiAssistantDrawer
          isOpen={isAssistantOpen}
          onClose={() => setIsAssistantOpen(false)}
          currentItinerary={activeItinerary}
          onItineraryUpdated={(updated) => setActiveItinerary(updated)}
        />
      )}

      {/* Saved Trips Drawer / Modal */}
      <MyTripsModal
        isOpen={isMyTripsOpen}
        onClose={() => setIsMyTripsOpen(false)}
        savedTrips={savedTrips}
        onSelectTrip={(trip) => {
          setActiveItinerary(trip);
          setCurrentView('itinerary');
        }}
        onDeleteTrip={(id) => handleDeleteTrip(id)}
        onDuplicateTrip={(trip) => handleDuplicateTrip(trip)}
      />

      {/* User Profile Modal */}
      <UserProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        userProfile={userProfile}
        onUpdateProfile={(updated) => setUserProfile(updated)}
        savedTripsCount={savedTrips.length}
      />

      {/* Share Modal */}
      {activeItinerary && (
        <ShareModal
          isOpen={isShareOpen}
          onClose={() => setIsShareOpen(false)}
          destinationName={activeItinerary.destinationSummary?.name || 'Destination'}
        />
      )}
    </div>
  );
}

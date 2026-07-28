import React, { useState } from 'react';
import { X, Bookmark, Calendar, MapPin, Trash2, ArrowRight, Copy, Search, Heart } from 'lucide-react';
import { TripItinerary } from '../types';

interface MyTripsModalProps {
  isOpen: boolean;
  onClose: () => void;
  savedTrips: TripItinerary[];
  onSelectTrip: (trip: TripItinerary) => void;
  onDeleteTrip: (id: string) => void;
  onDuplicateTrip: (trip: TripItinerary) => void;
}

export const MyTripsModal: React.FC<MyTripsModalProps> = ({
  isOpen,
  onClose,
  savedTrips,
  onSelectTrip,
  onDeleteTrip,
  onDuplicateTrip,
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  if (!isOpen) return null;

  const filtered = savedTrips.filter((t) =>
    t.destinationSummary?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.preferences?.fullName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-[#0a0908] text-[#eae0d5] rounded-3xl max-w-3xl w-full border border-[#CBD5E1]/40 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-6 bg-[#22333b] text-[#eae0d5] flex items-center justify-between border-b border-[#CBD5E1]/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#5e503f] via-[#c6ac8f] to-[#c6ac8f] text-[#0F172A] flex items-center justify-center font-black shadow-md">
              <Bookmark className="w-5 h-5 text-[#0F172A]" />
            </div>
            <div>
              <h3 className="text-xl font-bold font-serif text-[#eae0d5]">My Saved Trip Itineraries</h3>
              <p className="text-xs text-[#c6ac8f]">
                {savedTrips.length} saved travel plan(s)
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-[#5e503f]/60 transition-colors text-[#c6ac8f] hover:text-[#eae0d5] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Input */}
        <div className="p-4 border-b border-[#CBD5E1]/40 bg-[#0a0908]">
          <div className="relative">
            <Search className="w-4 h-4 text-[#c6ac8f] absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search saved trips by destination or name..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#22333b] border border-[#CBD5E1]/40 text-xs text-[#eae0d5] placeholder-[#c6ac8f] focus:outline-none focus:ring-2 focus:ring-[#c6ac8f]"
            />
          </div>
        </div>

        {/* Trip List */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1 bg-[#0a0908]">
          {filtered.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <Bookmark className="w-12 h-12 text-[#475569] mx-auto" />
              <p className="text-sm font-bold text-[#c6ac8f]">
                No saved itineraries found.
              </p>
              <p className="text-xs text-[#c6ac8f]">
                Create a new travel plan and click "Save Itinerary" to store it here.
              </p>
            </div>
          ) : (
            filtered.map((trip) => {
              const destName = trip.destinationSummary?.name || trip.preferences?.destination || 'Destination';
              const totalAmount = trip.expenseBreakdown?.grandTotal || 15000;
              const currency = trip.expenseBreakdown?.currency || trip.preferences?.currency || 'INR';

              return (
                <div
                  key={trip.id}
                  className="bg-[#22333b] rounded-2xl p-4 border border-[#CBD5E1]/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:border-[#c6ac8f]/80 transition-all shadow-md"
                >
                  <div className="space-y-1">
                    <h4 className="text-base font-extrabold text-[#eae0d5] font-serif flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-[#c6ac8f]" />
                      {destName}
                    </h4>
                    <p className="text-xs text-[#c6ac8f]">
                      {trip.preferences?.durationDays} Days • {trip.preferences?.travelerType}
                    </p>
                    
                    {/* Highlighted Whole Trip Price in INR */}
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0a0908] border border-[#CBD5E1]/40 text-[#c6ac8f] font-mono text-xs font-black mt-1">
                      <span>Whole Trip Total:</span>
                      <span className="text-[#eae0d5]">
                        {currency === 'INR' ? 'INR ₹' : `${currency} `}
                        {totalAmount.toLocaleString()}
                      </span>
                    </div>

                    <p className="text-[10px] text-[#c6ac8f]">
                      Saved: {new Date(trip.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <button
                      onClick={() => {
                        onSelectTrip(trip);
                        onClose();
                      }}
                      className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#c6ac8f] to-[#c6ac8f] hover:opacity-90 text-[#0F172A] font-extrabold text-xs flex items-center gap-1 transition-all shadow-md cursor-pointer"
                    >
                      <span>View Plan</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => onDuplicateTrip(trip)}
                      className="p-2 rounded-xl bg-[#0a0908] hover:bg-[#5e503f]/40 text-[#eae0d5] transition-all border border-[#CBD5E1]/40 cursor-pointer"
                      title="Duplicate Trip"
                    >
                      <Copy className="w-4 h-4 text-[#c6ac8f]" />
                    </button>

                    <button
                      onClick={() => onDeleteTrip(trip.id)}
                      className="p-2 rounded-xl bg-rose-950/40 hover:bg-rose-900 text-rose-300 hover:text-white transition-all border border-rose-800/50 cursor-pointer"
                      title="Delete Trip"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

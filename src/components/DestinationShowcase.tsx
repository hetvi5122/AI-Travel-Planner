import React, { useState } from 'react';
import { MapPin, Star, Calendar, Sparkles, ArrowUpRight, Compass, ChevronDown, ChevronUp } from 'lucide-react';
import { FEATURED_DESTINATIONS } from '../data/featuredDestinations';

interface DestinationShowcaseProps {
  onSelectDestination: (destName: string) => void;
}

export const DestinationShowcase: React.FC<DestinationShowcaseProps> = ({ onSelectDestination }) => {
  const [filter, setFilter] = useState<'All' | 'India' | 'International' | 'Heritage' | 'Beach' | 'Romantic' | 'Adventure'>('All');
  const [showMoreCount, setShowMoreCount] = useState<number>(3); // Initial 3 places when filter active

  const handleFilterChange = (tag: 'All' | 'India' | 'International' | 'Heritage' | 'Beach' | 'Romantic' | 'Adventure') => {
    setFilter(tag);
    setShowMoreCount(3); // Reset to showing 3 initial places for the chosen category
  };

  const allFiltered = FEATURED_DESTINATIONS.filter((item) => {
    if (filter === 'India') return item.country === 'India';
    if (filter === 'International') return item.country === 'International';
    if (filter === 'Heritage') return item.vibe.includes('Heritage');
    if (filter === 'Beach') return item.vibe.includes('Beach');
    if (filter === 'Romantic') return item.vibe.includes('Romantic');
    if (filter === 'Adventure') return item.vibe.includes('Adventure');
    return true;
  });

  // Limit items shown based on category filter selection
  const displayedItems = filter === 'All' ? allFiltered : allFiltered.slice(0, showMoreCount);
  const hasMoreToLoad = filter !== 'All' && allFiltered.length > showMoreCount;

  return (
    <section className="py-8 border-t border-[#22333b] backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#22333b] text-[#c6ac8f] text-xs font-extrabold mb-1.5 border border-[#5e503f]">
              <Compass className="w-3.5 h-3.5 text-[#c6ac8f]" />
              <span>Explore Top Destinations</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black font-serif tracking-wide text-[#eae0d5]">
              Discover Incredible Places
            </h2>
            <p className="text-xs text-[#c6ac8f]">
              Select any destination to build your AI day-wise itinerary with destination-wise estimated costs.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center flex-wrap gap-1.5">
            {(['All', 'India', 'International', 'Heritage', 'Beach', 'Romantic', 'Adventure'] as const).map((tag) => (
              <button
                key={tag}
                id={`filter-btn-${tag.toLowerCase()}`}
                onClick={() => handleFilterChange(tag)}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  filter === tag
                    ? 'bg-gradient-to-r from-[#c6ac8f] via-[#c6ac8f] to-[#c6ac8f] text-[#0a0908] shadow-md scale-105 font-black'
                    : 'bg-[#22333b] text-[#eae0d5] hover:bg-[#22333b]/80 border border-[#5e503f]'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* Small Compact Destination Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
          {displayedItems.map((dest) => (
            <div
              key={dest.id}
              className="group bg-[#22333b] hover:border-[#c6ac8f] rounded-xl overflow-hidden border border-[#5e503f] shadow-sm hover:shadow-lg transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                {/* Small Image & Badges */}
                <div className="relative h-28 overflow-hidden">
                  <img
                    src={dest.imageUrl}
                    alt={dest.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                  
                  {/* Tag */}
                  <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-[#0a0908]/80 backdrop-blur-md border border-[#5e503f] text-[10px] font-bold text-[#c6ac8f] flex items-center gap-1">
                    <MapPin className="w-2.5 h-2.5 text-[#c6ac8f]" />
                    <span>{dest.country}</span>
                  </div>

                  {/* Rating Tag */}
                  <div className="absolute top-2 right-2 px-1.5 py-0.5 rounded-md bg-[#c6ac8f] text-[#0a0908] text-[10px] font-extrabold flex items-center gap-0.5 shadow-sm">
                    <Star className="w-2.5 h-2.5 fill-current text-current" />
                    <span>{dest.rating}</span>
                  </div>

                  {/* Title Overlay */}
                  <div className="absolute bottom-1.5 left-2 right-2 text-[#eae0d5]">
                    <h3 className="text-sm font-bold font-serif leading-tight truncate">{dest.name}</h3>
                  </div>
                </div>

                {/* Compact Content */}
                <div className="p-2.5 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="flex items-center gap-1 text-[10px] text-[#c6ac8f]">
                      <Calendar className="w-3 h-3 text-[#c6ac8f]" /> {dest.bestMonths}
                    </span>
                    <span className="font-extrabold text-[#c6ac8f] bg-[#22333b] px-1.5 py-0.5 rounded border border-[#5e503f]">
                      Est. ₹{dest.avgBudgetPerDay.toLocaleString()}/day
                    </span>
                  </div>

                  <p className="text-[10px] text-[#c6ac8f] line-clamp-1 italic">
                    {dest.tagline}
                  </p>
                </div>
              </div>

              {/* Action Button */}
              <div className="p-2 pt-0">
                <button
                  id={`card-plan-btn-${dest.id}`}
                  onClick={() => onSelectDestination(dest.name)}
                  className="w-full py-1.5 rounded-lg bg-[#22333b] hover:bg-[#c6ac8f] text-[#eae0d5] hover:text-[#0a0908] font-bold text-[11px] flex items-center justify-center gap-1 transition-all border border-[#5e503f] cursor-pointer"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Plan Trip</span>
                  <ArrowUpRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Category Load More / Show Extra Options Button */}
        {hasMoreToLoad && (
          <div className="mt-5 text-center">
            <button
              id={`show-more-places-${filter.toLowerCase()}`}
              onClick={() => setShowMoreCount((prev) => prev + 3)}
              className="px-5 py-2 rounded-xl bg-[#22333b] hover:bg-[#22333b]/80 text-[#c6ac8f] font-extrabold text-xs border border-[#5e503f] shadow-md flex items-center gap-2 mx-auto hover:scale-105 transition-all cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#c6ac8f]" />
              <span>Show 3 More {filter} Places Options ({allFiltered.length - showMoreCount} remaining)</span>
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>
        )}

        {filter !== 'All' && !hasMoreToLoad && allFiltered.length > 3 && (
          <div className="mt-4 text-center">
            <button
              onClick={() => setShowMoreCount(3)}
              className="text-xs text-[#5e503f] opacity-80 hover:opacity-100 flex items-center gap-1 mx-auto underline cursor-pointer"
            >
              <span>Show less {filter} places</span>
              <ChevronUp className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

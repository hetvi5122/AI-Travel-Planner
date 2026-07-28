import React from 'react';
import { Sparkles, Compass, Zap, Download, ArrowRight, Route, Globe } from 'lucide-react';

interface HeroProps {
  onStartPlanner: (initialDestination?: string) => void;
}

const QUICK_INDIAN_DESTINATIONS = [
  { name: 'Jaipur, Rajasthan', tag: 'Royal Palaces', image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=400&q=80' },
  { name: 'Goa', tag: 'Beaches & Nightlife', image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=400&q=80' },
  { name: 'Munnar & Alleppey', tag: 'Tea & Houseboats', image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=400&q=80' },
  { name: 'Leh-Ladakh', tag: 'High Mountain Passes', image: 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=400&q=80' },
  { name: 'Udaipur', tag: 'Romantic Lakes', image: 'https://images.unsplash.com/photo-1615836245337-f5b9b2303f10?auto=format&fit=crop&w=400&q=80' },
];

export const Hero: React.FC<HeroProps> = ({ onStartPlanner }) => {
  return (
    <section className="relative overflow-hidden py-12 lg:py-20 border-b border-[#22333b] transition-colors duration-200">
      {/* Background Glow Elements */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-[#22333b]/40 via-[#22333b]/30 to-[#c6ac8f]/20 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[400px] h-[300px] bg-[#c6ac8f]/10 blur-[100px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto">
          {/* Top Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#22333b] border border-[#5e503f] text-[#c6ac8f] text-xs font-bold shadow-inner mb-6">
            <Sparkles className="w-3.5 h-3.5 text-[#c6ac8f] animate-spin" />
            <span>Next-Gen AI Travel Engine for India &amp; Global Destinations</span>
          </div>

          {/* Main Title */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight font-serif leading-tight text-[#eae0d5]">
            Design Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#c6ac8f] via-[#c6ac8f] to-[#c6ac8f]">Next Journey</span>
          </h1>

          {/* Subtitle */}
          <p className="mt-5 text-base sm:text-lg font-medium leading-relaxed text-[#c6ac8f]">
            From the royal palaces of Jaipur &amp; serene backwaters of Kerala to the beaches of Bali &amp; streets of Paris. Generate day-wise itineraries with smart route validation, local food guides, hotel picks, and PDF export in seconds.
          </p>

          {/* Main CTA */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              id="hero-generate-plan-btn"
              onClick={() => onStartPlanner()}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl font-black text-base text-[#0a0908] bg-gradient-to-r from-[#c6ac8f] via-[#c6ac8f] to-[#c6ac8f] hover:opacity-95 shadow-xl shadow-[#c6ac8f]/20 active:scale-95 transition-all flex items-center justify-center gap-3 group cursor-pointer"
            >
              <Compass className="w-5 h-5 group-hover:rotate-45 transition-transform" />
              <span>Create My AI Travel Plan</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          {/* Quick Feature Badges */}
          <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
            <div className="p-3 rounded-xl bg-[#22333b] border border-[#5e503f] backdrop-blur-sm flex items-center gap-2.5 shadow-sm">
              <Route className="w-5 h-5 text-[#c6ac8f] shrink-0" />
              <div>
                <p className="text-xs font-bold text-[#eae0d5]">Route Validator</p>
                <p className="text-[10px] text-[#c6ac8f]">Smart route checks</p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#22333b] border border-[#5e503f] backdrop-blur-sm flex items-center gap-2.5 shadow-sm">
              <Zap className="w-5 h-5 text-[#c6ac8f] shrink-0" />
              <div>
                <p className="text-xs font-bold text-[#eae0d5]">AI Travel Concierge</p>
                <p className="text-[10px] text-[#c6ac8f]">Conversational updates</p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#22333b] border border-[#5e503f] backdrop-blur-sm flex items-center gap-2.5 shadow-sm">
              <Globe className="w-5 h-5 text-[#c6ac8f] shrink-0" />
              <div>
                <p className="text-xs font-bold text-[#eae0d5]">India &amp; Global</p>
                <p className="text-[10px] text-[#c6ac8f]">Cultural &amp; local insights</p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#22333b] border border-[#5e503f] backdrop-blur-sm flex items-center gap-2.5 shadow-sm">
              <Download className="w-5 h-5 text-[#c6ac8f] shrink-0" />
              <div>
                <p className="text-xs font-bold text-[#eae0d5]">Print / Save PDF</p>
                <p className="text-[10px] text-[#c6ac8f]">Offline ready export</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Start Destination Pill Bar */}
        <div className="mt-12">
          <p className="text-xs font-extrabold uppercase tracking-wider text-center mb-4 text-[#c6ac8f]">
            Popular Quick Starts
          </p>
          <div className="flex items-center justify-center flex-wrap gap-3">
            {QUICK_INDIAN_DESTINATIONS.map((dest) => (
              <button
                key={dest.name}
                id={`hero-quick-dest-${dest.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                onClick={() => onStartPlanner(dest.name)}
                className="group flex items-center gap-2 px-3.5 py-1.5 rounded-2xl bg-[#22333b] hover:bg-[#22333b]/80 border border-[#5e503f] hover:border-[#c6ac8f] text-xs font-bold text-[#eae0d5] transition-all shadow-sm cursor-pointer"
              >
                <img
                  src={dest.image}
                  alt={dest.name}
                  className="w-6 h-6 rounded-full object-cover group-hover:scale-110 transition-transform"
                />
                <span>{dest.name}</span>
                <span className="text-[10px] font-extrabold text-[#0a0908] bg-[#c6ac8f] px-2 py-0.5 rounded-full">
                  {dest.tag}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

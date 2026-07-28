import React, { useState } from 'react';
import { X, User, Heart, Settings, Award, Compass, MapPin } from 'lucide-react';
import { UserProfile, CurrencyCode } from '../types';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  onUpdateProfile: (updated: UserProfile) => void;
  savedTripsCount: number;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  userProfile,
  onUpdateProfile,
  savedTripsCount,
}) => {
  const [fullName, setFullName] = useState(userProfile.fullName);
  const [email, setEmail] = useState(userProfile.email);
  const [homeLocation, setHomeLocation] = useState(userProfile.homeLocation);
  const [defaultCurrency, setDefaultCurrency] = useState<CurrencyCode>(userProfile.defaultCurrency);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...userProfile,
      fullName,
      email,
      homeLocation,
      defaultCurrency
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-[#0a0908] text-[#eae0d5] rounded-3xl max-w-lg w-full border border-[#CBD5E1]/40 shadow-2xl overflow-hidden">
        {/* Header Banner */}
        <div className="p-6 bg-[#22333b] text-[#eae0d5] relative border-b border-[#CBD5E1]/40">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full bg-[#5e503f]/60 hover:bg-[#5e503f] text-[#c6ac8f]"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#5e503f] via-[#c6ac8f] to-[#c6ac8f] text-[#0F172A] font-black text-2xl flex items-center justify-center shadow-lg">
              {fullName ? fullName.charAt(0).toUpperCase() : 'U'}
            </div>
            <div>
              <h3 className="text-xl font-extrabold font-serif text-[#eae0d5]">{fullName || 'Travel Explorer'}</h3>
              <p className="text-xs text-[#c6ac8f] font-semibold">User Account Settings</p>
            </div>
          </div>
        </div>

        {/* Settings Form - Only User Name */}
        <form onSubmit={handleSave} className="p-6 space-y-4 bg-[#0a0908]">
          <div>
            <label className="block text-xs font-bold text-[#c6ac8f] mb-1">
              Your Name
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Enter your name"
              required
              className="w-full px-4 py-3 rounded-xl bg-[#22333b] border border-[#CBD5E1]/40 text-sm text-[#eae0d5] focus:outline-none focus:ring-2 focus:ring-[#c6ac8f] font-bold"
            />
            <p className="text-[11px] text-[#c6ac8f] mt-1">
              This name will be displayed in your travel ticket and generated itineraries.
            </p>
          </div>

          <div className="pt-4 border-t border-[#CBD5E1]/40 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-[#5e503f]/40 text-[#eae0d5] font-bold text-xs hover:bg-[#5e503f] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#c6ac8f] to-[#c6ac8f] text-[#0F172A] font-extrabold text-xs shadow-md hover:opacity-90 cursor-pointer"
            >
              Save Name
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

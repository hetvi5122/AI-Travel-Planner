import React, { useState } from 'react';
import { X, Share2, Copy, Check, MessageSquare, Mail, Globe } from 'lucide-react';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  destinationName: string;
}

export const ShareModal: React.FC<ShareModalProps> = ({ isOpen, onClose, destinationName }) => {
  const [copied, setCopied] = useState(false);
  if (!isOpen) return null;

  const shareUrl = window.location.href;

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-[#0a0908] text-[#eae0d5] rounded-3xl max-w-md w-full border border-[#CBD5E1]/40 shadow-2xl overflow-hidden p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Share2 className="w-5 h-5 text-[#c6ac8f]" />
            <h3 className="text-lg font-bold text-[#eae0d5] font-serif">
              Share Itinerary
            </h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-[#5e503f]/60 cursor-pointer">
            <X className="w-5 h-5 text-[#c6ac8f]" />
          </button>
        </div>

        <p className="text-xs text-[#c6ac8f]">
          Share your AI travel itinerary for <strong className="text-[#eae0d5]">{destinationName}</strong> with friends or family:
        </p>

        <div className="flex items-center gap-2 p-2 rounded-xl bg-[#22333b] border border-[#CBD5E1]/40">
          <input
            type="text"
            readOnly
            value={shareUrl}
            className="flex-1 bg-transparent text-xs text-[#eae0d5] focus:outline-none truncate px-1"
          />
          <button
            onClick={handleCopy}
            className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#c6ac8f] to-[#c6ac8f] text-[#0F172A] font-extrabold text-xs flex items-center gap-1 shrink-0 shadow-sm cursor-pointer hover:opacity-90 transition-all"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#0F172A]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Link'}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-2">
          <a
            href={`https://api.whatsapp.com/send?text=${encodeURIComponent('Check out my AI Travel Itinerary on Holidays Plan: ' + shareUrl)}`}
            target="_blank"
            rel="noreferrer"
            className="p-3 rounded-xl bg-[#22333b] hover:bg-[#5e503f]/40 border border-[#CBD5E1]/40 text-[#eae0d5] font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <MessageSquare className="w-4 h-4 text-[#c6ac8f]" />
            <span>WhatsApp</span>
          </a>

          <a
            href={`mailto:?subject=${encodeURIComponent('AI Travel Itinerary for ' + destinationName)}&body=${encodeURIComponent('Hey! Check out this travel itinerary: ' + shareUrl)}`}
            className="p-3 rounded-xl bg-[#22333b] hover:bg-[#5e503f]/40 border border-[#CBD5E1]/40 text-[#eae0d5] font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Mail className="w-4 h-4 text-[#c6ac8f]" />
            <span>Email</span>
          </a>
        </div>
      </div>
    </div>
  );
};

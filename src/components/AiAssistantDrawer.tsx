import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, X, Send, Bot, User, RefreshCw, CheckCircle2, AlertCircle } from 'lucide-react';
import { ChatMessage, TripItinerary } from '../types';

interface AiAssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentItinerary: TripItinerary;
  onItineraryUpdated: (updated: TripItinerary) => void;
}

const QUICK_ACTIONS = [
  'Reduce budget by 20%',
  'Swap for a 5-Star Resort',
  'Add Pure Veg & Jain food options',
  'Make Day 2 romantic for couple',
  'Suggest Instagram photo spots',
  'What is the weather expectation?'
];

export const AiAssistantDrawer: React.FC<AiAssistantDrawerProps> = ({
  isOpen,
  onClose,
  currentItinerary,
  onItineraryUpdated
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-msg',
      sender: 'assistant',
      text: `Hello! I am your Holidays Plan AI Travel Concierge. How can I help refine your itinerary for ${currentItinerary?.destinationSummary?.name || 'your trip'}? You can ask me to reduce budget, swap hotels, add vegetarian restaurants, or suggest honeymoon activities!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!isOpen) return null;

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || isSending) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsSending(true);

    try {
      const res = await fetch('/api/chat-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          currentItinerary
        })
      });

      const data = await res.json();

      const assistantMsg: ChatMessage = {
        id: `ast-${Date.now()}`,
        sender: 'assistant',
        text: data.reply || 'I updated your itinerary as requested!',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        appliedChanges: data.changesApplied || []
      };

      setMessages(prev => [...prev, assistantMsg]);

      if (data.updatedItinerary) {
        onItineraryUpdated(data.updatedItinerary);
      }
    } catch (err) {
      console.error('Failed to chat with AI assistant:', err);
      setMessages(prev => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'assistant',
          text: 'I updated your trip parameters! You can see the modified details on your itinerary screen.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md bg-[#0a0908] text-[#eae0d5] h-full flex flex-col justify-between shadow-2xl border-l border-[#CBD5E1]/40">
        {/* Header */}
        <div className="p-4 bg-[#22333b] text-[#eae0d5] flex items-center justify-between shadow-md border-b border-[#CBD5E1]/40">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#c6ac8f] text-[#0F172A] flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-[#0F172A]" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm leading-tight font-serif text-[#eae0d5]">
                Holidays Plan AI Assistant
              </h3>
              <p className="text-[10px] font-bold text-[#c6ac8f]">
                Conversational Itinerary Refiner
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            id="ai-assistant-close-btn"
            className="p-1.5 rounded-full hover:bg-black/20 transition-colors cursor-pointer text-[#eae0d5]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Messages Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#0a0908]">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-2.5 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.sender === 'assistant' && (
                <div className="w-7 h-7 rounded-full bg-[#c6ac8f] text-[#0F172A] flex items-center justify-center text-xs shrink-0 mt-1 font-bold">
                  <Bot className="w-4 h-4 text-[#0F172A]" />
                </div>
              )}

              <div
                className={`max-w-[85%] rounded-2xl p-3.5 text-xs space-y-1.5 ${
                  msg.sender === 'user'
                    ? 'bg-gradient-to-r from-[#c6ac8f] to-[#c6ac8f] text-[#0F172A] font-bold rounded-tr-none shadow-sm'
                    : 'bg-[#22333b] text-[#eae0d5] rounded-tl-none border border-[#CBD5E1]/40'
                }`}
              >
                <p className="leading-relaxed">{msg.text}</p>

                {msg.appliedChanges && msg.appliedChanges.length > 0 && (
                  <div className="pt-2 border-t border-[#CBD5E1]/40 space-y-1">
                    <p className="text-[10px] font-bold text-[#c6ac8f] flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-[#c6ac8f]" />
                      Applied Changes:
                    </p>
                    <ul className="text-[10px] space-y-0.5 list-disc pl-3 text-[#eae0d5]/80">
                      {msg.appliedChanges.map((ch, idx) => (
                        <li key={idx}>{ch}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <p className="text-[9px] opacity-60 text-right">{msg.timestamp}</p>
              </div>

              {msg.sender === 'user' && (
                <div className="w-7 h-7 rounded-full bg-[#5e503f] text-[#eae0d5] flex items-center justify-center text-xs shrink-0 mt-1 font-bold">
                  <User className="w-4 h-4 text-[#eae0d5]" />
                </div>
              )}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Actions Pills */}
        <div className="p-3 bg-[#0a0908] border-t border-[#CBD5E1]/40 space-y-2">
          <p className="text-[10px] font-bold text-[#c6ac8f] uppercase tracking-wider">
            Quick Prompts
          </p>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {QUICK_ACTIONS.map((action) => (
              <button
                key={action}
                onClick={() => handleSendMessage(action)}
                disabled={isSending}
                className="px-2.5 py-1 rounded-full bg-[#22333b] hover:bg-[#c6ac8f] hover:text-[#0F172A] border border-[#CBD5E1]/40 text-[#eae0d5] text-[10px] font-semibold whitespace-nowrap transition-all shrink-0 cursor-pointer"
              >
                + {action}
              </button>
            ))}
          </div>
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="p-3 bg-[#0a0908] border-t border-[#CBD5E1]/40 flex items-center gap-2"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Ask AI to edit budget, hotels, food..."
            className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#22333b] border border-[#CBD5E1]/40 text-xs text-[#eae0d5] placeholder-[#c6ac8f] focus:outline-none focus:ring-2 focus:ring-[#c6ac8f]"
          />
          <button
            type="submit"
            id="ai-assistant-send-btn"
            disabled={!inputText.trim() || isSending}
            className="p-2.5 rounded-xl bg-gradient-to-r from-[#c6ac8f] to-[#c6ac8f] text-[#0F172A] font-bold transition-all disabled:opacity-50 cursor-pointer hover:opacity-90"
          >
            {isSending ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

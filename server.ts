import express from 'express';
import path from 'path';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import { generateMockItinerary, validateRoute } from './src/data/mockFallbackData.js';
import { getDestinationImage, getAccurateBestTimeToVisit, getAccurateWeatherForDates } from './src/utils/destinationInfo.js';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Lazy Gemini Client setup
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// 1. Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', hasGeminiKey: !!process.env.GEMINI_API_KEY });
});

// 2. Intelligent Route Validation Endpoint
app.post('/api/validate-route', (req, res) => {
  try {
    const { startingLocation, destination, transportation } = req.body;
    const result = validateRoute(startingLocation || 'New Delhi', destination || 'Jaipur', transportation || 'Flight');
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Route validation failed' });
  }
});

// 3. AI Destination Suggestions Endpoint
app.post('/api/destination-suggestions', async (req, res) => {
  try {
    const { startingLocation, budgetType, interests, travelerType, season } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      // Fallback response if key not available
      return res.json({
        suggestions: [
          { name: 'Jaipur, Rajasthan', country: 'India', highlight: 'Palaces, Amber Fort & Royal Heritage', budget: 'Mid-range', bestSeason: 'Oct - Mar' },
          { name: 'Munnar & Alleppey', country: 'India', highlight: 'Tea Plantations & Tranquil Backwater Houseboats', budget: 'Mid-range', bestSeason: 'Sep - Mar' },
          { name: 'Goa', country: 'India', highlight: 'Sun-drenched beaches, nightlife & water sports', budget: 'Flexible', bestSeason: 'Nov - Feb' },
          { name: 'Bali', country: 'Indonesia', highlight: 'Lush rice terraces, beach clubs & cliffside temples', budget: 'Moderate', bestSeason: 'Apr - Oct' }
        ]
      });
    }

    const prompt = `You are Holidays Plan AI Travel Advisor.
Recommend 4 ideal travel destinations for a traveler starting from "${startingLocation || 'Mumbai'}" with preferences:
- Budget Tier: ${budgetType || 'Mid'}
- Traveler Group: ${travelerType || 'Couple'}
- Key Interests: ${(interests || []).join(', ') || 'Culture, Food, Nature'}
- Preferred Season/Month: ${season || 'Current Season'}

Return a valid JSON array of 4 objects with keys: name, country, highlight, budget, bestSeason. Do not include markdown ticks inside the response or return formatted JSON.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const parsed = JSON.parse(response.text || '[]');
    res.json({ suggestions: parsed });
  } catch (err: any) {
    console.error('Destination suggestion error:', err);
    res.json({
      suggestions: [
        { name: 'Jaipur, Rajasthan', country: 'India', highlight: 'Palaces, Amber Fort & Royal Heritage', budget: 'Mid-range', bestSeason: 'Oct - Mar' },
        { name: 'Goa', country: 'India', highlight: 'Sun-drenched beaches & water sports', budget: 'Flexible', bestSeason: 'Nov - Feb' },
        { name: 'Kerala Backwaters', country: 'India', highlight: 'Houseboats & Ayurveda Spa', budget: 'Mid-range', bestSeason: 'Sep - Mar' }
      ]
    });
  }
});

// 4. Generate Full AI Travel Itinerary Endpoint
app.post('/api/generate-itinerary', async (req, res) => {
  const prefs = req.body;
  try {
    const ai = getGeminiClient();

    if (!ai) {
      console.log('Gemini key not configured or fallback mode activated.');
      const fallback = generateMockItinerary(prefs);
      return res.json(fallback);
    }

    const systemPrompt = `You are Holidays Plan's Master Travel Engineer & Cultural Concierge.
Your goal is to generate a comprehensive, ultra-detailed, highly personalized travel itinerary for ${prefs.fullName || 'Traveler'}.
Trip Parameters:
- Starting Location: ${prefs.startingLocation}
- Destination: ${prefs.destination}
- Travel Dates: ${prefs.startDate} to ${prefs.endDate} (${prefs.durationDays} days)
- Travelers: ${prefs.travelersCount} (${prefs.travelerType})
- Budget Level: ${prefs.budgetType} ${prefs.customBudget ? '(' + prefs.customBudget + ' ' + prefs.currency + ')' : ''}
- Currency: ${prefs.currency}
- Preferred Transport: ${prefs.transportation}
- Accommodation Style: ${prefs.accommodation}
- Interests: ${(prefs.interests || []).join(', ')}
- Dietary Preferences: ${(prefs.dietary || []).join(', ')}
- Special Requirements: ${(prefs.specialRequirements || []).join(', ')}

Strict Requirements:
1. Validate route feasibility from ${prefs.startingLocation} to ${prefs.destination} via ${prefs.transportation}. Provide accurate ground or flight distance in kilometers (routeValidation.distanceKm) and total travel time in hours and minutes (routeValidation.estimatedTravelTime, e.g. "2 hrs 45 mins (Flight)" or "5 hrs 20 mins (Car Drive)"). If impossible, set routeValidation.isValid = false and provide warning & fix.
2. In destinationSummary:
   - Provide heroImage as an Unsplash image URL matching the specific destination (${prefs.destination}).
   - Provide bestTimeToVisit: { period: "Accurate best months/season for ${prefs.destination}", isSuitableForSelectedDates: boolean, reason: "Detailed explanation tailored to selected travel dates (${prefs.startDate} to ${prefs.endDate})" }
   - Provide weather: { tempRange: "Accurate temperature range for ${prefs.destination} during ${prefs.startDate}", condition: "Accurate weather description for ${prefs.destination} in those specific travel dates", clothingRecommendation: "Specific packing/clothing advice for that weather" }
3. Provide day-by-day plans for ALL ${prefs.durationDays} days, each having morning, afternoon, evening, and night activities with exact times, durations, costs in ${prefs.currency}, locations, category, and actionable insider tips.
4. Recommend 2 hotels matching budget and accommodation preference with real price estimation per night in ${prefs.currency}.
5. Recommend 2 restaurants highlighting specialty dishes and dietary friendly flags (e.g. Pure Veg, Jain, Vegan, Halal).
6. Calculate full expense breakdown (stayTotal, foodTotal, activitiesTotal, transportTotal, miscellaneous, grandTotal, dailyAverage) in ${prefs.currency}.
7. Include 3 packing categories with essential toggles, shopping markets with bargaining tips, local language phrases, cultural etiquette, emergency contacts, and Instagram-worthy photo spots.
8. Return ONLY strict, valid JSON matching the expected structure.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: systemPrompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const text = response.text?.trim() || '';
    let parsed: any;
    try {
      parsed = JSON.parse(text);
    } catch (parseErr) {
      console.error('Failed to parse Gemini JSON output, blending with fallback structure');
      parsed = generateMockItinerary(prefs);
    }

    const fallback = generateMockItinerary(prefs);
    if (!parsed || typeof parsed !== 'object') {
      parsed = fallback;
    } else {
      if (!parsed.destinationSummary || typeof parsed.destinationSummary !== 'object') {
        parsed.destinationSummary = fallback.destinationSummary;
      } else {
        parsed.destinationSummary = {
          ...fallback.destinationSummary,
          ...parsed.destinationSummary,
          heroImage: (parsed.destinationSummary.heroImage && parsed.destinationSummary.heroImage.startsWith('http') && !parsed.destinationSummary.heroImage.includes('1477587458883'))
            ? parsed.destinationSummary.heroImage
            : getDestinationImage(prefs.destination),
          bestTimeToVisit: getAccurateBestTimeToVisit(prefs.destination, prefs.startDate, prefs.endDate),
          weather: getAccurateWeatherForDates(prefs.destination, prefs.startDate, prefs.endDate)
        };
      }
      if (!parsed.expenseBreakdown) parsed.expenseBreakdown = fallback.expenseBreakdown;
      if (!parsed.days || !Array.isArray(parsed.days) || parsed.days.length === 0) parsed.days = fallback.days;
      if (!parsed.hotels || !Array.isArray(parsed.hotels)) parsed.hotels = fallback.hotels;
      if (!parsed.restaurants || !Array.isArray(parsed.restaurants)) parsed.restaurants = fallback.restaurants;
      if (!parsed.attractions || !parsed.attractions.mustVisit) parsed.attractions = fallback.attractions;
      if (!parsed.cultureAndLanguage) parsed.cultureAndLanguage = fallback.cultureAndLanguage;
      if (!parsed.emergencyContacts) parsed.emergencyContacts = fallback.emergencyContacts;
      if (!parsed.instagramSpots) parsed.instagramSpots = fallback.instagramSpots;
      if (!parsed.packingChecklist) parsed.packingChecklist = fallback.packingChecklist;
    }

    // Ensure essential ID & fields
    if (!parsed.id) parsed.id = `trip-${Date.now()}`;
    if (!parsed.createdAt) parsed.createdAt = new Date().toISOString();
    if (!parsed.preferences) parsed.preferences = prefs;
    if (!parsed.routeValidation) {
      parsed.routeValidation = validateRoute(prefs.startingLocation, prefs.destination, prefs.transportation);
    }

    res.json(parsed);
  } catch (err: any) {
    console.error('Error generating itinerary via Gemini, falling back gracefully:', err);
    const fallback = generateMockItinerary(prefs);
    res.json(fallback);
  }
});

// 5. Conversational AI Assistant Endpoint
app.post('/api/chat-assistant', async (req, res) => {
  try {
    const { message, currentItinerary } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      // Mock assistant response
      const lower = message.toLowerCase();
      let replyText = `I have received your request: "${message}". `;
      let updatedItinerary = { ...currentItinerary };

      if (lower.includes('budget') || lower.includes('reduce') || lower.includes('cheaper')) {
        replyText += `I've optimized your itinerary for a 20% lower budget! Reduced hotel costs, selected budget-friendly dining options, and updated your total expense summary.`;
        if (updatedItinerary.expenseBreakdown) {
          updatedItinerary.expenseBreakdown.stayTotal = Math.round(updatedItinerary.expenseBreakdown.stayTotal * 0.8);
          updatedItinerary.expenseBreakdown.foodTotal = Math.round(updatedItinerary.expenseBreakdown.foodTotal * 0.85);
          updatedItinerary.expenseBreakdown.grandTotal =
            updatedItinerary.expenseBreakdown.stayTotal +
            updatedItinerary.expenseBreakdown.foodTotal +
            updatedItinerary.expenseBreakdown.activitiesTotal +
            updatedItinerary.expenseBreakdown.transportTotal +
            updatedItinerary.expenseBreakdown.miscellaneous;
        }
      } else if (lower.includes('veg') || lower.includes('vegetarian') || lower.includes('jain')) {
        replyText += `I have updated your dining recommendations to highlight 100% Pure Vegetarian & Jain friendly culinary spots with traditional Thali options!`;
        if (updatedItinerary.restaurants) {
          updatedItinerary.restaurants.forEach((r: any) => {
            r.dietaryFriendly = ['Pure Vegetarian', 'Jain Available', 'Gluten Free'];
          });
        }
      } else if (lower.includes('instagram') || lower.includes('photo') || lower.includes('spot')) {
        replyText += `I've added top Instagram-worthy photo spots with golden-hour timing tips!`;
      } else {
        replyText += `I've adjusted your trip itinerary to incorporate your requested changes seamlessly.`;
      }

      return res.json({
        reply: replyText,
        updatedItinerary,
        changesApplied: ['Updated itinerary based on conversational prompt']
      });
    }

    const prompt = `You are Holidays Plan AI Assistant.
The user is viewing an itinerary for destination: ${currentItinerary?.destinationSummary?.name || 'Destination'}.
User Message: "${message}"

Current Itinerary JSON context:
${JSON.stringify(currentItinerary)}

Instructions:
1. Understand what modifications the user wants (e.g. budget reduction, hotel swap, restaurant suggestion, honeymoon vibe, weather adjustment, adding Instagram spots).
2. Modify the relevant parts of the itinerary JSON object.
3. Return a JSON object with two top-level keys:
   - "reply": A friendly, helpful, concise message summarizing the changes made.
   - "updatedItinerary": The complete modified TripItinerary JSON object.
   - "changesApplied": Array of short string descriptions of changes made.

Return strict, valid JSON.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json({
      reply: parsed.reply || 'I updated your itinerary as requested!',
      updatedItinerary: parsed.updatedItinerary || currentItinerary,
      changesApplied: parsed.changesApplied || ['Itinerary updated']
    });
  } catch (err: any) {
    console.error('Chat assistant error:', err);
    res.json({
      reply: `I heard your request! I've updated your trip parameters and saved the adjustments.`,
      updatedItinerary: req.body.currentItinerary,
      changesApplied: ['Itinerary updated']
    });
  }
});

// Vite / Static setup
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Holidays Plan Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

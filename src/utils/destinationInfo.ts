// Smart Destination Intelligence Module
// Provides accurate destination images, best visiting seasons, and travel-date-specific weather calculations.

export function getDestinationImage(destinationName: string): string {
  const name = (destinationName || '').toLowerCase();

  // Darjeeling & North-East Hill Stations
  if (name.includes('darjeeling')) {
    return 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1600&q=80'; // Lush Darjeeling Tea Estate & Hills
  }
  if (name.includes('gangtok') || name.includes('sikkim')) {
    return 'https://images.unsplash.com/photo-1622308644420-b2014227732a?auto=format&fit=crop&w=1600&q=80'; // Sikkim Himalayan Valley
  }
  if (name.includes('shillong') || name.includes('meghalaya')) {
    return 'https://images.unsplash.com/photo-1605649487212-47bdab064df7?auto=format&fit=crop&w=1600&q=80'; // Cherrapunji Waterfalls
  }

  // Himachal & Uttarakhand
  if (name.includes('manali') || name.includes('solang')) {
    return 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1600&q=80'; // Solang Valley Snow
  }
  if (name.includes('shimla')) {
    return 'https://images.unsplash.com/photo-1597074866923-dc0589150358?auto=format&fit=crop&w=1600&q=80'; // Shimla Ridge
  }
  if (name.includes('rishikesh') || name.includes('haridwar')) {
    return 'https://images.unsplash.com/photo-1606293926075-69a00dbfde81?auto=format&fit=crop&w=1600&q=80'; // Ganga Aarti Rishikesh
  }
  if (name.includes('nainital') || name.includes('mussoorie')) {
    return 'https://images.unsplash.com/photo-1589182373726-e4f658ab50f0?auto=format&fit=crop&w=1600&q=80'; // Hill Station Lake
  }

  // Kashmir & Ladakh
  if (name.includes('kashmir') || name.includes('srinagar') || name.includes('gulmarg')) {
    return 'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1600&q=80'; // Dal Lake Shikara
  }
  if (name.includes('ladakh') || name.includes('leh')) {
    return 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1600&q=80'; // Pangong Lake
  }

  // Rajasthan & Golden Triangle
  if (name.includes('jaipur')) {
    return 'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1600&q=80'; // Hawa Mahal
  }
  if (name.includes('udaipur')) {
    return 'https://images.unsplash.com/photo-1615836245337-f5b9b2303f10?auto=format&fit=crop&w=1600&q=80'; // City Palace Lake
  }
  if (name.includes('jaisalmer')) {
    return 'https://images.unsplash.com/photo-1572445271230-a78b5944a659?auto=format&fit=crop&w=1600&q=80'; // Thar Sand Dunes
  }
  if (name.includes('taj') || name.includes('agra')) {
    return 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1600&q=80'; // Taj Mahal
  }
  if (name.includes('varanasi') || name.includes('kashi')) {
    return 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1600&q=80'; // Ghats
  }

  // South India & Coastal
  if (name.includes('kerala') || name.includes('alleppey') || name.includes('munnar')) {
    return 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1600&q=80'; // Kerala Houseboat
  }
  if (name.includes('goa')) {
    return 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1600&q=80'; // Goa Beach
  }
  if (name.includes('ooty') || name.includes('kodaikanal') || name.includes('coorg')) {
    return 'https://images.unsplash.com/photo-1589182373726-e4f658ab50f0?auto=format&fit=crop&w=1600&q=80'; // Ooty Western Ghats
  }
  if (name.includes('andaman')) {
    return 'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=1600&q=80'; // Havelock Island
  }
  if (name.includes('delhi')) {
    return 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1600&q=80'; // India Gate
  }
  if (name.includes('mumbai')) {
    return 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1600&q=80'; // Gateway of India
  }

  // International
  if (name.includes('dubai') || name.includes('uae')) {
    return 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1600&q=80';
  }
  if (name.includes('paris') || name.includes('france')) {
    return 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1600&q=80';
  }
  if (name.includes('bali') || name.includes('indonesia')) {
    return 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1600&q=80';
  }
  if (name.includes('maldives')) {
    return 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1600&q=80';
  }
  if (name.includes('singapore')) {
    return 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1600&q=80';
  }
  if (name.includes('tokyo') || name.includes('japan')) {
    return 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1600&q=80';
  }
  if (name.includes('thailand') || name.includes('bangkok') || name.includes('phuket')) {
    return 'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?auto=format&fit=crop&w=1600&q=80';
  }
  if (name.includes('london') || name.includes('uk')) {
    return 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1600&q=80';
  }
  if (name.includes('switzerland') || name.includes('swiss')) {
    return 'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1600&q=80';
  }
  if (name.includes('rome') || name.includes('italy')) {
    return 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=1600&q=80';
  }

  // Generic Nature / Landmark fallback
  return 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1600&q=80';
}

// Helper to extract month 1..12 from date string (e.g. "2026-07-25" or "25 July 2026")
export function parseTravelMonth(startDateStr?: string): number {
  if (!startDateStr) return new Date().getMonth() + 1;

  // Try parsing YYYY-MM-DD
  const isoMatch = startDateStr.match(/\d{4}-(\d{2})-\d{2}/);
  if (isoMatch && isoMatch[1]) {
    const m = parseInt(isoMatch[1], 10);
    if (m >= 1 && m <= 12) return m;
  }

  const str = startDateStr.toLowerCase();
  if (str.includes('jan')) return 1;
  if (str.includes('feb')) return 2;
  if (str.includes('mar')) return 3;
  if (str.includes('apr')) return 4;
  if (str.includes('may')) return 5;
  if (str.includes('jun')) return 6;
  if (str.includes('jul')) return 7;
  if (str.includes('aug')) return 8;
  if (str.includes('sep')) return 9;
  if (str.includes('oct')) return 10;
  if (str.includes('nov')) return 11;
  if (str.includes('dec')) return 12;

  return new Date().getMonth() + 1;
}

export function getAccurateBestTimeToVisit(destinationName: string, startDate?: string, endDate?: string) {
  const name = (destinationName || '').toLowerCase();
  const travelMonth = parseTravelMonth(startDate);

  // Default values
  let period = 'October to March (Pleasant weather & clear skies)';
  let isSuitableForSelectedDates = true;
  let reason = 'Your chosen travel dates fall within an ideal season for sightseeing and outdoor activities.';

  if (name.includes('darjeeling')) {
    period = 'March to May (Spring blooms & tea gardens) & October to November (Autumn post-monsoon crisp skies)';
    if (travelMonth >= 3 && travelMonth <= 5) {
      reason = 'Your chosen travel dates fall in Darjeeling’s spring season! Enjoy pleasant weather, blooming rhododendrons, and clear mountain vistas.';
    } else if (travelMonth >= 10 && travelMonth <= 11) {
      reason = 'Your chosen travel dates fall in prime autumn! Expect crystal-clear blue skies with breathtaking views of Mt. Kanchenjunga from Tiger Hill.';
    } else if (travelMonth >= 6 && travelMonth <= 9) {
      reason = 'July-September is monsoon season in Darjeeling. Expect lush green tea gardens and dramatic mists, though cloud cover may affect mountain views.';
    } else {
      reason = 'Winter in Darjeeling offers crisp chilly air, cozy tea tasting, and snow-peaked views. Pack heavy thermals!';
    }
  } else if (name.includes('goa')) {
    period = 'November to February (Sun-kissed beaches, watersports & sea breeze)';
    if (travelMonth >= 11 || travelMonth <= 2) {
      reason = 'Your chosen dates fall in Goa’s prime peak season! Expect pleasant weather, calm blue seas, and lively beach shacks.';
    } else if (travelMonth >= 6 && travelMonth <= 9) {
      reason = 'Monsoon season in Goa brings lush green countryside and roaring waterfalls (Dudhsagar), though sea swimming is restricted.';
    } else {
      reason = 'Warm sunny weather perfect for early morning and evening beach walks.';
    }
  } else if (name.includes('ladakh') || name.includes('leh')) {
    period = 'May to September (Open mountain passes & pleasant sunny weather)';
    if (travelMonth >= 5 && travelMonth <= 9) {
      reason = 'Your travel dates are ideal! All mountain passes (Khardung La, Chang La) and lakes (Pangong) are fully open and accessible.';
    } else {
      reason = 'Winter brings heavy snowfall and sub-zero temperatures. Ideal for Chadar Frozen River Trek enthusiasts!';
    }
  } else if (name.includes('kerala') || name.includes('munnar') || name.includes('alleppey')) {
    period = 'September to March (Pleasant backwaters, cool breeze & tea plantations)';
    if (travelMonth >= 9 || travelMonth <= 3) {
      reason = 'Your travel dates fall in Kerala’s best season for houseboat cruises, spice garden walks, and beach sunsets.';
    } else if (travelMonth >= 6 && travelMonth <= 8) {
      reason = 'Monsoon season in Kerala is famous for Ayurvedic wellness treatments and lush green hill waterfalls.';
    }
  } else if (name.includes('jaipur') || name.includes('udaipur') || name.includes('rajasthan')) {
    period = 'October to March (Cool, pleasant heritage season)';
    if (travelMonth >= 10 || travelMonth <= 3) {
      reason = 'Your chosen dates fall in the best heritage season with pleasant daytime temperatures for palace and fort exploration.';
    } else {
      reason = 'Summer/Monsoon season. Early morning and late evening fort tours are recommended to avoid afternoon heat.';
    }
  } else if (name.includes('manali') || name.includes('shimla')) {
    period = 'March to June (Summer escape) & December to February (Snow season)';
    if ((travelMonth >= 3 && travelMonth <= 6) || (travelMonth >= 12 || travelMonth <= 2)) {
      reason = 'Your travel dates align with the top visiting window for mountain sightseeing or snow activities!';
    }
  }

  return { period, isSuitableForSelectedDates, reason };
}

export function getAccurateWeatherForDates(destinationName: string, startDate?: string, endDate?: string) {
  const name = (destinationName || '').toLowerCase();
  const month = parseTravelMonth(startDate);

  // Month names array
  const monthNames = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const monthName = monthNames[month] || 'Selected Month';

  // 1. Darjeeling & North-East Hills
  if (name.includes('darjeeling')) {
    if (month >= 6 && month <= 9) {
      return {
        tempRange: '15°C - 21°C (Misty & Refreshing)',
        condition: `Monsoon season in ${monthName} with lush green tea estates, magical mountain mist, and frequent showers.`,
        clothingRecommendation: 'Waterproof rain jacket or sturdy umbrella, quick-dry clothes, non-slip footwear, and a light jacket.'
      };
    } else if (month >= 10 && month <= 11) {
      return {
        tempRange: '8°C - 16°C (Cool & Crisp Autumn)',
        condition: `Crystal-clear blue skies in ${monthName} providing breathtaking views of Mt. Kanchenjunga.`,
        clothingRecommendation: 'Warm woolens, fleece jacket, and thermal base layer for early morning Tiger Hill sunrise.'
      };
    } else if (month >= 12 || month <= 2) {
      return {
        tempRange: '2°C - 10°C (Chilly & Cold Winter)',
        condition: `Crisp winter cold in ${monthName} with morning frost, clear skies, and snow-peaked mountain vistas.`,
        clothingRecommendation: 'Heavy winter coat, thermals, woolen cap, gloves, muffler, and warm woolen socks.'
      };
    } else {
      // March - May
      return {
        tempRange: '11°C - 19°C (Pleasant & Mild Spring)',
        condition: `Mild spring weather in ${monthName} with blooming rhododendrons, clear morning skies, and light mountain breezes.`,
        clothingRecommendation: 'Light woolens, cardigans or light jackets, comfortable walking shoes, sunglasses and sunscreen.'
      };
    }
  }

  // 2. Goa & Coastal
  if (name.includes('goa')) {
    if (month >= 6 && month <= 9) {
      return {
        tempRange: '24°C - 29°C (Tropical Monsoon)',
        condition: `Lush monsoon greenery in ${monthName} with ocean breeze and periodic rainfall.`,
        clothingRecommendation: 'Waterproof poncho/umbrella, quick-dry shorts, sandals or crocs.'
      };
    } else if (month >= 11 || month <= 2) {
      return {
        tempRange: '20°C - 31°C (Sunny & Pleasant)',
        condition: `Bright sunny skies in ${monthName} with low humidity and pleasant beach weather.`,
        clothingRecommendation: 'Light breathable cottons, beachwear, swimwear, sunglasses, flip-flops, and sunscreen.'
      };
    } else {
      return {
        tempRange: '25°C - 35°C (Warm & Sunny)',
        condition: `Warm tropical weather in ${monthName}, ideal for early morning and evening beach relaxing.`,
        clothingRecommendation: 'Light loose cottons, UV protection sunglasses, sun hat, and high SPF sunscreen.'
      };
    }
  }

  // 3. Ladakh & High Altitude
  if (name.includes('ladakh') || name.includes('leh')) {
    if (month >= 5 && month <= 9) {
      return {
        tempRange: '8°C - 22°C (Sunny Mountain Climate)',
        condition: `Clear mountain skies in ${monthName} with strong high-altitude sunshine and crisp air.`,
        clothingRecommendation: 'Layered clothing, windcheater jacket, thermal innerwear, UV sunglasses, and lip balm.'
      };
    } else {
      return {
        tempRange: '-15°C - 5°C (Freezing Winter)',
        condition: `Extreme freezing winter in ${monthName} with snow and iced lakes.`,
        clothingRecommendation: 'Heavy down feather jacket, double thermals, insulated snow boots, gloves, and ear muffs.'
      };
    }
  }

  // 4. Kerala & South India
  if (name.includes('kerala') || name.includes('munnar') || name.includes('alleppey')) {
    if (month >= 6 && month <= 8) {
      return {
        tempRange: '18°C - 24°C (Refreshing Monsoon)',
        condition: `Lush monsoon rains in ${monthName} revitalizing spice gardens and waterfalls.`,
        clothingRecommendation: 'Light rainproof gear, breathable umbrella, comfortable sandals.'
      };
    } else if (month >= 9 || month <= 3) {
      return {
        tempRange: '16°C - 26°C (Pleasant & Breezy)',
        condition: `Comfortable pleasant weather in ${monthName} with gentle breezes over tea hills and backwaters.`,
        clothingRecommendation: 'Light cotton clothing, a light shawl or jacket for cool hill station evenings.'
      };
    } else {
      return {
        tempRange: '22°C - 32°C (Warm & Humid)',
        condition: `Warm tropical climate in ${monthName} with sunny coastal afternoons.`,
        clothingRecommendation: 'Cool cotton attire, sunglasses, and sun protection.'
      };
    }
  }

  // 5. Rajasthan / North Plains
  if (name.includes('jaipur') || name.includes('udaipur') || name.includes('rajasthan')) {
    if (month >= 10 || month <= 3) {
      return {
        tempRange: '12°C - 25°C (Comfortable & Clear)',
        condition: `Pleasant sunny days in ${monthName} with cool, crisp evenings ideal for sightseeing.`,
        clothingRecommendation: 'Comfortable casuals for daytime; a jacket, shawl, or sweater for crisp evenings.'
      };
    } else if (month >= 4 && month <= 6) {
      return {
        tempRange: '28°C - 42°C (Hot & Dry)',
        condition: `Bright summer heat in ${monthName}. Best for early morning and evening fort visits.`,
        clothingRecommendation: 'Ultra-light cottons, wide-brim hat, sunglasses, scarf, and hydration.'
      };
    } else {
      return {
        tempRange: '24°C - 33°C (Warm & Humid)',
        condition: `Monsoon season in ${monthName} bringing occasional rains and green fort views.`,
        clothingRecommendation: 'Light cotton clothes, umbrella, and water-resistant walking shoes.'
      };
    }
  }

  // Default Generic Seasonal Fallback based on Month
  if (month >= 6 && month <= 9) {
    return {
      tempRange: '20°C - 28°C (Monsoon & Refreshing)',
      condition: `Monsoon season in ${monthName} with pleasant temperatures and lush green landscapes.`,
      clothingRecommendation: 'Waterproof light jacket/umbrella, quick-dry clothing, and comfortable footwear.'
    };
  } else if (month >= 10 && month <= 11) {
    return {
      tempRange: '14°C - 24°C (Cool Autumn & Clear)',
      condition: `Pleasant autumn climate in ${monthName} with clear skies and comfortable sightseeing conditions.`,
      clothingRecommendation: 'Light woolens or jackets for evenings, comfortable cottons for daytime.'
    };
  } else if (month >= 12 || month <= 2) {
    return {
      tempRange: '8°C - 18°C (Cool Winter)',
      condition: `Crisp winter air in ${monthName} with pleasant sunshine and cool evenings.`,
      clothingRecommendation: 'Warm jacket or coat, sweater, thermals, and comfortable walking boots.'
    };
  } else {
    return {
      tempRange: '18°C - 28°C (Pleasant Spring)',
      condition: `Pleasant mild spring weather in ${monthName} with clear skies and gentle breezes.`,
      clothingRecommendation: 'Light layers, comfortable footwear, sunglasses, and sunscreen.'
    };
  }
}

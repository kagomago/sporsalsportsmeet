// Sports utility functions to handle emoji migration

export const SPORT_CATEGORIES_WITH_EMOJIS = [
  '🏀 Basketball',
  '🏈 Rugby', 
  '⚽ Soccer',
  '🏃 Running',
  '🚶 Walking',
  '🥋 Martial Arts',
  '🎾 Tennis',
  '🏓 Ping Pong',
  '🎱 Billiards',
  '🎉 Party',
  '🧘 Yoga',
  '🤸 Pilates',
  '💪 Gym',
];

export const SPORT_CATEGORIES_WITHOUT_EMOJIS = [
  'Basketball',
  'Rugby', 
  'Soccer',
  'Running',
  'Walking',
  'Martial Arts',
  'Tennis',
  'Ping Pong',
  'Billiards',
  'Party',
  'Yoga',
  'Pilates',
  'Gym',
];

// Create mapping between old and new formats
export const SPORT_EMOJI_MAP: Record<string, string> = {
  'Basketball': '🏀 Basketball',
  'Rugby': '🏈 Rugby',
  'Soccer': '⚽ Soccer',
  'Running': '🏃 Running',
  'Walking': '🚶 Walking',
  'Martial Arts': '🥋 Martial Arts',
  'Tennis': '🎾 Tennis',
  'Ping Pong': '🏓 Ping Pong',
  'Billiards': '🎱 Billiards',
  'Party': '🎉 Party',
  'Yoga': '🧘 Yoga',
  'Pilates': '🤸 Pilates',
  'Gym': '💪 Gym',
};

// Reverse mapping for compatibility
export const SPORT_NO_EMOJI_MAP: Record<string, string> = {
  '🏀 Basketball': 'Basketball',
  '🏈 Rugby': 'Rugby',
  '⚽ Soccer': 'Soccer',
  '🏃 Running': 'Running',
  '🚶 Walking': 'Walking',
  '🥋 Martial Arts': 'Martial Arts',
  '🎾 Tennis': 'Tennis',
  '🏓 Ping Pong': 'Ping Pong',
  '🎱 Billiards': 'Billiards',
  '🎉 Party': 'Party',
  '🧘 Yoga': 'Yoga',
  '🤸 Pilates': 'Pilates',
  '💪 Gym': 'Gym',
};

// Migrate old sports to new format
export function migrateSportsToEmoji(sports: string[]): string[] {
  return sports.map(sport => {
    // If already has emoji, return as is
    if (sport.includes('🏀') || sport.includes('🏈') || sport.includes('⚽') || 
        sport.includes('🏃') || sport.includes('🚶') || sport.includes('🥋') || 
        sport.includes('🎾') || sport.includes('🏓') || sport.includes('🎱') || 
        sport.includes('🎉') || sport.includes('🧘') || sport.includes('🤸') || 
        sport.includes('💪')) {
      return sport;
    }
    // Otherwise, migrate to emoji version
    return SPORT_EMOJI_MAP[sport] || sport;
  });
}

// Get sport name without emoji for comparison
export function getSportNameWithoutEmoji(sport: string): string {
  return SPORT_NO_EMOJI_MAP[sport] || sport;
}

// Check if two sports are the same (with or without emojis)
export function isSameSport(sport1: string, sport2: string): boolean {
  const name1 = getSportNameWithoutEmoji(sport1);
  const name2 = getSportNameWithoutEmoji(sport2);
  return name1 === name2;
}

// Filter sports array to match a query (handles both formats)
export function filterSportsByQuery(sports: string[], query: string): boolean {
  return sports.some(sport => {
    const sportWithoutEmoji = getSportNameWithoutEmoji(sport);
    const queryWithoutEmoji = getSportNameWithoutEmoji(query);
    return sportWithoutEmoji.toLowerCase().includes(queryWithoutEmoji.toLowerCase()) ||
           sport.toLowerCase().includes(query.toLowerCase());
  });
}
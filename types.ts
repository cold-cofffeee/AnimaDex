

export type AnimalType = 'Land' | 'Air' | 'Water' | 'Amphibious';

export interface AnimalInfo {
  isAnimalFound: boolean;
  animalName?: string;
  scientificName?: string;
  description?: string;
  habitat?: string;
  diet?: string;
  lifespan?: string;
  behavior?: string;
  conservationStatus?: string;
  funFacts?: string[];
  conservationTips?: string[];
  rarity?: 'Common' | 'Uncommon' | 'Rare' | 'Legendary';
  points?: number;
  imageDataUrl?: string;
  animalType?: AnimalType;
  averageWeight?: string;
  averageHeight?: string;
  extinctionDetails?: string;
  identificationSource?: 'camera' | 'upload';
  socialStructure?: string;
  matingHabits?: string;
  predators?: string;
}

export interface UserProfile {
  uid: string;
  isAnonymous: boolean;
  username: string;
  displayName: string;
  points: number;
  bag: AnimalInfo[];
  equippedAnimals: AnimalInfo[];
  profileAnimalScientificName?: string | null;
  questProgress: UserQuestProgress[];
  achievementProgress: UserAchievementProgress[];
}

export interface InboxMessage {
    id: string;
    title: string;
    body: string;
    timestamp: string;
    isRead: boolean;
    type: 'news' | 'reward' | 'challenge' | 'system';
    rewardPoints?: number;
}

export interface DailyQuest {
    id: string;
    title: string;
    description: string;
    metric: 'totalScans' | 'rarity' | 'type';
    target?: AnimalInfo['rarity'] | AnimalInfo['animalType'];
    goal: number;
    reward: number;
}

export interface UserQuestProgress {
    questId: string;
    progress: number;
    isCompleted: boolean;
    isClaimed: boolean;
}

export interface Achievement {
    id: string;
    title: string;
    description: string;
    metric: 'totalCollected' | 'rarity' | 'type';
    target?: AnimalInfo['rarity'] | AnimalInfo['animalType'];
    goal: number;
    reward: number;
    Icon: React.FC<any>;
}

export interface UserAchievementProgress {
    achievementId: string;
    progress: number;
    unlockedAt?: string; // ISO date string
}

export interface LeaderboardEntry {
  uid: string;
  rank: number | 'N/A';
  username: string;
  points: number;
}
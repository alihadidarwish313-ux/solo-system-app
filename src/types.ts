export type Language = 'ar' | 'en';
export type HunterRank = 'E' | 'D' | 'C' | 'B' | 'A' | 'S';

export interface PlayerProfile {
  name: string;
  title: string;
  level: number;
  xp: number;
  maxXp: number;
  rank: HunterRank;
  streak: number;
  lastActiveDate: string; // YYYY-MM-DD
  createdDate: string;
}

export type QuestCategory = 'fitness' | 'study' | 'productivity' | 'habit' | 'custom';

export interface Quest {
  id: string;
  title: string;
  category: QuestCategory;
  xpReward: number;
  completed: boolean;
  reminderTime?: string; // HH:mm
  linkedToAiWorkout: boolean; // if true, completing AI pushup counter completes this quest
  aiTargetCount?: number; // e.g. 20 pushups
  createdAt: string;
}

export interface DailyHistoryRecord {
  date: string; // YYYY-MM-DD
  completedCount: number;
  totalCount: number;
  xpEarned: number;
}

export interface AppSettings {
  language: Language;
  dailyResetHour: number; // 0 - 23
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  cameraFacing: 'user' | 'environment';
  mirrorCamera: boolean;
}

export interface AppData {
  version: number;
  profile: PlayerProfile;
  quests: Quest[];
  history: DailyHistoryRecord[];
  settings: AppSettings;
  onboarded: boolean;
}

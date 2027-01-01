import { AppData, Quest, HunterRank } from '../types';

const STORAGE_KEY = 'SHADOW_MONOLITH_DATA_V1';

export function calculateRank(level: number): HunterRank {
  if (level >= 51) return 'S';
  if (level >= 36) return 'A';
  if (level >= 21) return 'B';
  if (level >= 11) return 'C';
  if (level >= 6) return 'D';
  return 'E';
}

export const TEMPLATES: Record<string, Quest[]> = {
  empty: [],
  student: [
    { id: 's1', title: 'مراجعة المواد الدراسية لمدة ساعة', category: 'study', xpReward: 50, completed: false, linkedToAiWorkout: false, createdAt: new Date().toISOString() },
    { id: 's2', title: 'حل 10 مسائل برمجية أو رياضية', category: 'study', xpReward: 40, completed: false, linkedToAiWorkout: false, createdAt: new Date().toISOString() },
    { id: 's3', title: 'قراءة 15 صفحة من كتاب مفيد', category: 'study', xpReward: 30, completed: false, linkedToAiWorkout: false, createdAt: new Date().toISOString() }
  ],
  fitness: [
    { id: 'f1', title: 'تمرين الضغط 20 عدة (AI)', category: 'fitness', xpReward: 60, completed: false, linkedToAiWorkout: true, aiTargetCount: 20, createdAt: new Date().toISOString() },
    { id: 'f2', title: 'جري خفيف أو إطالة لمدة 15 دقيقة', category: 'fitness', xpReward: 40, completed: false, linkedToAiWorkout: false, createdAt: new Date().toISOString() },
    { id: 'f3', title: 'شرب 2 لتر من الماء', category: 'habit', xpReward: 20, completed: false, linkedToAiWorkout: false, createdAt: new Date().toISOString() }
  ],
  productivity: [
    { id: 'p1', title: 'تحديد أهم 3 مهام لهذا اليوم', category: 'productivity', xpReward: 30, completed: false, linkedToAiWorkout: false, createdAt: new Date().toISOString() },
    { id: 'p2', title: 'العمل العميق بدون تشتت لمدة ساعتين', category: 'productivity', xpReward: 70, completed: false, linkedToAiWorkout: false, createdAt: new Date().toISOString() },
    { id: 'p3', title: 'ترتيب مكتب العمل وإنهاء المهام المعلقة', category: 'productivity', xpReward: 30, completed: false, linkedToAiWorkout: false, createdAt: new Date().toISOString() }
  ]
};

export function getInitialAppData(): AppData {
  return {
    version: 1,
    profile: {
      name: 'الصياد',
      title: 'بطل الظلال',
      level: 1,
      xp: 0,
      maxXp: 100,
      rank: 'E',
      streak: 1,
      lastActiveDate: new Date().toISOString().split('T')[0],
      createdDate: new Date().toISOString()
    },
    quests: TEMPLATES.fitness,
    history: [],
    settings: {
      language: 'ar',
      dailyResetHour: 4, // 4 AM reset
      soundEnabled: true,
      vibrationEnabled: true,
      cameraFacing: 'user',
      mirrorCamera: true
    },
    onboarded: false
  };
}

export function loadAppData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getInitialAppData();
    const parsed = JSON.parse(raw) as AppData;
    // Basic validation & migration check
    if (!parsed.profile || !parsed.quests) {
      return getInitialAppData();
    }
    return parsed;
  } catch (err) {
    console.error('Failed to load app data:', err);
    return getInitialAppData();
  }
}

export function saveAppData(data: AppData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.error('Failed to save app data:', err);
  }
}

export function addXpToProfile(profile: AppData['profile'], xpGain: number) {
  let newXp = profile.xp + xpGain;
  let newLevel = profile.level;
  let newMaxXp = profile.maxXp;

  while (newXp >= newMaxXp) {
    newXp -= newMaxXp;
    newLevel += 1;
    newMaxXp = Math.floor(newMaxXp * 1.3); // scaling XP requirement
  }

  const newRank = calculateRank(newLevel);
  return {
    ...profile,
    xp: newXp,
    level: newLevel,
    maxXp: newMaxXp,
    rank: newRank
  };
}

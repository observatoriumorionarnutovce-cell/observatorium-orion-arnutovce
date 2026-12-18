export interface UserProfile {
  id: string;
  username: string;
  displayName: string;
  role: string;
  bio: string;
  equipment?: string;
  location?: string;
  preferredUnits?: 'metric' | 'imperial';
  isPublic: boolean;
  createdAt: string;
  avatarUrl?: string;
  astronomyInterests?: string[];
  favoritePlanets?: string[];
  stats?: {
    observedCount?: number;
    streakDays?: number;
    journalCount?: number;
  };
}

export interface Generator {
  id: string;
  name: string;
  jpName: string;
  description: string;
  baseCost: number;
  costMultiplier: number;
  baseOutput: number; // EPS generated per unit
  count: number;
  iconName: string;
  unlockedAt: number; // Lifetime energy required to reveal
}

export interface Upgrade {
  id: string;
  name: string;
  jpName: string;
  description: string;
  cost: number;
  type: 'click' | 'generator' | 'crit' | 'fever' | 'global';
  targetId?: string; // If targeting a specific generator
  multiplier: number; // e.g., 2 for 2x
  bought: boolean;
  unlockedAt: number;
  iconName: string;
}

export interface Skill {
  id: string;
  name: string;
  jpName: string;
  description: string;
  cooldownSeconds: number;
  durationSeconds: number;
  lastUsedTimestamp: number;
  iconName: string;
  unlockCost: number;
  unlocked: boolean;
  color: string;
}

export interface Relic {
  id: string;
  name: string;
  jpName: string;
  description: string;
  cost: number; // Paid with Dark Matter
  level: number;
  maxLevel: number;
  effectPerLevel: number; // e.g. 0.1 for +10%
  type: 'eps' | 'click' | 'crit_chance' | 'crit_damage' | 'fever_duration' | 'dark_matter_bonus';
  iconName: string;
}

export interface Achievement {
  id: string;
  name: string;
  jpName: string;
  description: string;
  iconName: string;
  category: 'clicks' | 'energy' | 'eps' | 'generators' | 'prestige' | 'fever' | 'anomalies';
  targetValue: number;
  rewardType: 'click_bonus' | 'eps_bonus' | 'crit_bonus';
  rewardValue: number; // e.g. 0.05 for +5%
  unlocked: boolean;
  unlockedAtTimestamp?: number;
}

export interface FloatingText {
  id: string;
  x: number;
  y: number;
  text: string;
  isCrit?: boolean;
  isFever?: boolean;
  color?: string;
}

export interface Anomaly {
  id: string;
  x: number; // Percentage 10..90
  y: number; // Percentage 10..90
  createdAt: number;
  durationMs: number;
  type: 'energy_burst' | 'fever_boost' | 'cps_surge';
  valueMultiplier: number;
}

export interface GameStats {
  totalClicks: number;
  totalEnergyEarned: number;
  lifetimeDarkMatter: number;
  highestCombo: number;
  feverCount: number;
  anomaliesTapped: number;
  totalAscensions: number;
  gameStartTime: number;
  historyEPS: { timestamp: number; eps: number }[];
}

export interface ActiveSkillState {
  skillId: string;
  expiresAt: number;
}

export interface GameState {
  energy: number;
  darkMatter: number; // Prestige currency
  generators: Record<string, number>; // id -> count
  upgrades: string[]; // purchased upgrade ids
  skills: Record<string, { unlocked: boolean; lastUsed: number }>;
  relics: Record<string, number>; // relic id -> level
  achievements: string[]; // unlocked achievement ids
  stats: GameStats;
  buyQuantityMode: 1 | 10 | 100 | 'max';
  settings: {
    soundEnabled: boolean;
    soundVolume: number;
    particlesDensity: 'low' | 'medium' | 'high';
    screenShake: boolean;
    numberFormat: 'short' | 'scientific' | 'full';
  };
}

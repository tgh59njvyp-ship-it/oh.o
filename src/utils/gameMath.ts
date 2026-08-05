import { GameState } from '../types';
import { INITIAL_GENERATORS, INITIAL_UPGRADES, INITIAL_RELICS, INITIAL_ACHIEVEMENTS } from '../data/gameData';

export interface CalculatedStats {
  baseClickPower: number;
  clickPower: number;
  eps: number;
  critChance: number; // 0..1
  critMultiplier: number;
  feverMultiplier: number;
  feverDuration: number;
  darkMatterOnAscension: number;
}

export function calculateGameStats(
  state: GameState,
  isFeverActive: boolean,
  activeSkills: string[]
): CalculatedStats {
  // 1. Calculate Base EPS from Generators
  let baseEPS = 0;
  INITIAL_GENERATORS.forEach(gen => {
    const count = state.generators[gen.id] || 0;
    if (count > 0) {
      let genOutput = gen.baseOutput;

      // Check generator specific upgrades
      state.upgrades.forEach(upgId => {
        const upg = INITIAL_UPGRADES.find(u => u.id === upgId);
        if (upg && upg.type === 'generator' && upg.targetId === gen.id) {
          genOutput *= upg.multiplier;
        }
      });

      // Milestone boosts: Every 25 levels gives a 2x boost, 100 levels gives a 4x boost
      const milestone25s = Math.floor(count / 25);
      const milestoneBoost = Math.pow(1.5, milestone25s);

      baseEPS += genOutput * count * milestoneBoost;
    }
  });

  // Global Upgrades
  let globalMultiplier = 1.0;
  state.upgrades.forEach(upgId => {
    const upg = INITIAL_UPGRADES.find(u => u.id === upgId);
    if (upg && upg.type === 'global') {
      globalMultiplier *= upg.multiplier;
    }
  });

  // Relic Boosts
  const darkCoreLevel = state.relics['relic_dark_core'] || 0;
  const darkCoreBonus = 1.0 + darkCoreLevel * (INITIAL_RELICS.find(r => r.id === 'relic_dark_core')?.effectPerLevel || 0.25);

  // Achievement EPS Bonus
  let achievementEPSBonus = 0;
  state.achievements.forEach(achId => {
    const ach = INITIAL_ACHIEVEMENTS.find(a => a.id === achId);
    if (ach && ach.rewardType === 'eps_bonus') {
      achievementEPSBonus += ach.rewardValue;
    }
  });

  // Active Skills multiplier
  let skillEPSMultiplier = 1.0;
  if (activeSkills.includes('skill_synergy')) {
    skillEPSMultiplier *= 4.0; // Chronos Accelerator
  }

  const finalEPS = baseEPS * globalMultiplier * darkCoreBonus * (1 + achievementEPSBonus) * skillEPSMultiplier;

  // 2. Click Power
  let baseClick = 1.0;
  state.upgrades.forEach(upgId => {
    const upg = INITIAL_UPGRADES.find(u => u.id === upgId);
    if (upg && upg.type === 'click') {
      baseClick *= upg.multiplier;
    }
  });

  // Sub-Atomic Tap check: Adds 5% of EPS to click power
  if (state.upgrades.includes('upg_click_3')) {
    baseClick += finalEPS * 0.05;
  }

  // Relics
  const starlightLevel = state.relics['relic_cosmic_finger'] || 0;
  const starlightBonus = 1.0 + starlightLevel * (INITIAL_RELICS.find(r => r.id === 'relic_cosmic_finger')?.effectPerLevel || 0.3);

  // Skill Hyperdrive
  let skillClickMultiplier = 1.0;
  if (activeSkills.includes('skill_hyperdrive')) {
    skillClickMultiplier *= 10.0;
  }

  // Fever Multiplier
  let feverMult = 5.0;
  if (state.upgrades.includes('upg_fever_1')) {
    feverMult += 2.0; // 7x
  }

  const currentFeverMult = isFeverActive ? feverMult : 1.0;

  // Achievement Click Bonus
  let achievementClickBonus = 0;
  state.achievements.forEach(achId => {
    const ach = INITIAL_ACHIEVEMENTS.find(a => a.id === achId);
    if (ach && ach.rewardType === 'click_bonus') {
      achievementClickBonus += ach.rewardValue;
    }
  });

  const finalClickPower = baseClick * starlightBonus * skillClickMultiplier * currentFeverMult * (1 + achievementClickBonus);

  // 3. Crit Chance & Multiplier
  let critChance = 0.05; // 5% default
  let critMultiplier = 3.0; // 3x default

  if (state.upgrades.includes('upg_crit_1')) critChance += 0.05;
  if (state.upgrades.includes('upg_crit_2')) critMultiplier = 5.0;

  const voidResonanceLevel = state.relics['relic_crit_lens'] || 0;
  critChance += voidResonanceLevel * 0.02;
  critMultiplier += voidResonanceLevel * 0.5;

  // Auto-Pulse Skill gives 100% crit
  if (activeSkills.includes('skill_autopulse')) {
    critChance = 1.0;
  }

  critChance = Math.min(1.0, critChance);

  // 4. Fever Duration
  const eternalFlameLevel = state.relics['relic_fever_master'] || 0;
  const feverDuration = 10 + eternalFlameLevel * 2;

  // 5. Ascension Dark Matter Reward
  // Formula based on total lifetime energy produced
  const totalEarned = state.stats.totalEnergyEarned;
  let darkMatterGain = 0;
  if (totalEarned >= 1000000) {
    darkMatterGain = Math.floor(Math.pow(totalEarned / 1000000, 0.4));
  }

  return {
    baseClickPower: baseClick,
    clickPower: finalClickPower,
    eps: finalEPS,
    critChance,
    critMultiplier,
    feverMultiplier: feverMult,
    feverDuration,
    darkMatterOnAscension: darkMatterGain,
  };
}

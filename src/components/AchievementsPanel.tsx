import React, { useState } from 'react';
import * as Icons from 'lucide-react';
import { Achievement, GameStats } from '../types';

interface AchievementsPanelProps {
  achievements: Achievement[];
  unlockedAchievementIds: string[];
  stats: GameStats;
}

export const AchievementsPanel: React.FC<AchievementsPanelProps> = ({
  achievements,
  unlockedAchievementIds,
  stats,
}) => {
  const [filter, setFilter] = useState<'all' | 'unlocked' | 'locked'>('all');

  const totalUnlocked = unlockedAchievementIds.length;
  const totalCount = achievements.length;
  const unlockedPercent = Math.round((totalUnlocked / totalCount) * 100);

  const filteredAchievements = achievements.filter(ach => {
    const isUnlocked = unlockedAchievementIds.includes(ach.id);
    if (filter === 'unlocked') return isUnlocked;
    if (filter === 'locked') return !isUnlocked;
    return true;
  });

  const getProgress = (ach: Achievement): number => {
    let current = 0;
    switch (ach.category) {
      case 'clicks':
        current = stats.totalClicks;
        break;
      case 'energy':
        current = stats.totalEnergyEarned;
        break;
      case 'fever':
        current = stats.feverCount;
        break;
      case 'anomalies':
        current = stats.anomaliesTapped;
        break;
      case 'prestige':
        current = stats.totalAscensions;
        break;
      default:
        current = 0;
    }
    return Math.min(100, Math.floor((current / ach.targetValue) * 100));
  };

  return (
    <div className="space-y-4">
      {/* Top Header & Summary Progress Bar */}
      <div className="p-4 bg-black/40 rounded-xl border border-white/5 backdrop-blur-md flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="font-serif italic text-white text-base flex items-center gap-2">
            <Icons.Trophy className="w-5 h-5 text-[#d4af37]" />
            <span>Achievements Archive ({totalUnlocked} / {totalCount})</span>
          </h3>
          <p className="text-[10px] uppercase tracking-wider text-white/40 mt-0.5">
            Milestone completions bestow permanent production enhancements.
          </p>
        </div>

        <div className="w-full md:w-48 space-y-1">
          <div className="flex justify-between text-[10px] font-mono text-white/40 uppercase">
            <span>COMPLETION</span>
            <span className="text-[#d4af37] font-bold">{unlockedPercent}%</span>
          </div>
          <div className="h-1.5 w-full bg-black rounded-full overflow-hidden border border-white/10">
            <div
              className="h-full bg-[#d4af37] rounded-full transition-all duration-500"
              style={{ width: `${unlockedPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Filter Buttons */}
      <div className="flex items-center gap-2">
        {[
          { id: 'all', label: 'すべて' },
          { id: 'unlocked', label: '解除済み' },
          { id: 'locked', label: '未解除' },
        ].map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id as typeof filter)}
            className={`px-3 py-1.5 rounded text-xs font-medium transition-all ${
              filter === tab.id
                ? 'bg-[#d4af37] text-black font-semibold shadow-md'
                : 'bg-black/40 text-white/50 hover:text-white border border-white/5'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filteredAchievements.map(ach => {
          const isUnlocked = unlockedAchievementIds.includes(ach.id);
          const progress = getProgress(ach);

          const IconComponent = (Icons as unknown as Record<string, React.ElementType>)[ach.iconName] || Icons.Award;

          return (
            <div
              key={ach.id}
              className={`relative overflow-hidden rounded-xl p-4 border transition-all backdrop-blur-md flex items-start gap-3.5 ${
                isUnlocked
                  ? 'border-[#d4af37]/40 bg-[#d4af37]/5 shadow-md'
                  : 'bg-white/5 border-white/5 opacity-60'
              }`}
            >
              <div
                className={`p-2.5 rounded-lg border flex items-center justify-center shrink-0 ${
                  isUnlocked
                    ? 'bg-[#d4af37] text-black border-[#d4af37]'
                    : 'bg-black text-white/30 border-white/10'
                }`}
              >
                <IconComponent className="w-5 h-5" />
              </div>

              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-serif italic text-white/90 text-sm truncate">{ach.jpName}</h4>
                  <span
                    className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold ${
                      isUnlocked
                        ? 'bg-black text-[#d4af37] border border-[#d4af37]/30'
                        : 'bg-black/60 text-white/40 border border-white/10'
                    }`}
                  >
                    {isUnlocked ? 'UNLOCKED' : `${progress}%`}
                  </span>
                </div>

                <p className="text-[11px] text-white/60 leading-snug">{ach.description}</p>

                <div className="pt-1 text-[9px] font-mono uppercase tracking-wider text-[#d4af37]">
                  REWARD: {ach.rewardType === 'click_bonus' ? 'TAP YIELD' : 'AUTOMATION'} +
                  {ach.rewardValue * 100}%
                </div>

                {/* Progress bar for locked */}
                {!isUnlocked && (
                  <div className="h-1 w-full bg-black rounded-full overflow-hidden mt-2">
                    <div
                      className="h-full bg-[#d4af37]/50 rounded-full"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

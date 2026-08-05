import React, { useState } from 'react';
import { motion } from 'motion/react';
import * as Icons from 'lucide-react';
import { Upgrade } from '../types';
import { formatNumber } from '../utils/formatters';

interface UpgradesPanelProps {
  upgrades: Upgrade[];
  boughtUpgradeIds: string[];
  currentEnergy: number;
  onBuyUpgrade: (upgrade: Upgrade) => void;
}

export const UpgradesPanel: React.FC<UpgradesPanelProps> = ({
  upgrades,
  boughtUpgradeIds,
  currentEnergy,
  onBuyUpgrade,
}) => {
  const [filter, setFilter] = useState<'all' | 'click' | 'generator' | 'crit' | 'global'>('all');

  const filteredUpgrades = upgrades.filter(upg => {
    if (filter === 'all') return true;
    if (filter === 'crit') return upg.type === 'crit' || upg.type === 'fever';
    return upg.type === filter;
  });

  return (
    <div className="space-y-4">
      {/* Category Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {[
          { id: 'all', label: 'すべて' },
          { id: 'click', label: 'タップ強化' },
          { id: 'generator', label: '施設特化' },
          { id: 'crit', label: 'クリティカル/オーバーチャージ' },
          { id: 'global', label: '全体倍率' },
        ].map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id as typeof filter)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
              filter === tab.id
                ? 'bg-[#d4af37] text-black font-semibold shadow-md'
                : 'bg-black/40 text-white/50 hover:text-white border border-white/5'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Upgrades List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filteredUpgrades.map(upg => {
          const isBought = boughtUpgradeIds.includes(upg.id);
          const canAfford = currentEnergy >= upg.cost && !isBought;

          const IconComponent = (Icons as unknown as Record<string, React.ElementType>)[upg.iconName] || Icons.Zap;

          return (
            <motion.div
              key={upg.id}
              whileHover={!isBought ? { scale: 1.01 } : undefined}
              className={`relative overflow-hidden rounded-xl p-4 border transition-all backdrop-blur-md ${
                isBought
                  ? 'bg-black/30 border-white/5 opacity-40'
                  : canAfford
                  ? 'border-[#d4af37]/40 bg-[#d4af37]/5 hover:bg-[#d4af37]/10'
                  : 'bg-white/5 border-white/5 opacity-70'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2.5 rounded-lg border flex items-center justify-center ${
                      isBought
                        ? 'bg-black border-white/10 text-white/30'
                        : 'bg-black border-[#d4af37]/30 text-[#d4af37]'
                    }`}
                  >
                    <IconComponent className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-serif italic text-white/90 text-sm">{upg.jpName}</h4>
                    <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-[#d4af37]">
                      {upg.type === 'click'
                        ? 'タップパワー'
                        : upg.type === 'generator'
                        ? '施設強化'
                        : upg.type === 'crit'
                        ? 'クリティカル'
                        : upg.type === 'fever'
                        ? 'オーバーチャージ'
                        : '全体生産'}
                    </span>
                  </div>
                </div>

                {isBought && (
                  <span className="px-2 py-0.5 rounded text-[9px] font-mono uppercase tracking-wider bg-white/10 text-white/50 border border-white/10">
                    ACQUIRED
                  </span>
                )}
              </div>

              <p className="text-[11px] text-white/60 mt-2.5 leading-relaxed">{upg.description}</p>

              {/* Purchase Button */}
              {!isBought && (
                <div className="mt-4 flex items-center justify-between pt-3 border-t border-white/5">
                  <span className="font-mono font-bold text-xs text-[#d4af37]">
                    {formatNumber(upg.cost)} AE
                  </span>

                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => onBuyUpgrade(upg)}
                    className={`px-3 py-1.5 rounded text-[9px] font-bold uppercase tracking-wider transition-all ${
                      canAfford
                        ? 'bg-[#d4af37] text-black hover:bg-[#e0be4d] cursor-pointer active:scale-95'
                        : 'bg-black/50 text-white/30 border border-white/5 cursor-not-allowed'
                    }`}
                  >
                    RESEARCH
                  </button>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

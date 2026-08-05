import React from 'react';
import { motion } from 'motion/react';
import * as Icons from 'lucide-react';
import { Generator } from '../types';
import { formatNumber, calculateCostForQuantity } from '../utils/formatters';

interface GeneratorsPanelProps {
  generators: Generator[];
  userCounts: Record<string, number>;
  currentEnergy: number;
  totalEPS: number;
  buyQuantityMode: 1 | 10 | 100 | 'max';
  onChangeQuantityMode: (mode: 1 | 10 | 100 | 'max') => void;
  onBuyGenerator: (generatorId: string, countToBuy: number, totalCost: number) => void;
}

export const GeneratorsPanel: React.FC<GeneratorsPanelProps> = ({
  generators,
  userCounts,
  currentEnergy,
  totalEPS,
  buyQuantityMode,
  onChangeQuantityMode,
  onBuyGenerator,
}) => {
  return (
    <div className="space-y-4">
      {/* Top Controls: Buy Quantity Toggle */}
      <div className="flex items-center justify-between bg-black/40 p-3 rounded-xl border border-white/5 backdrop-blur-md">
        <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-white/50">
          購入数量 (BUY QUANTITY)
        </span>
        <div className="flex gap-1 bg-black/80 p-1 rounded-lg border border-white/10">
          {([1, 10, 100, 'max'] as const).map(mode => (
            <button
              key={mode}
              type="button"
              onClick={() => onChangeQuantityMode(mode)}
              className={`px-3 py-1 rounded text-[10px] font-mono font-bold transition-all ${
                buyQuantityMode === mode
                  ? 'bg-[#d4af37] text-black shadow-md'
                  : 'text-white/40 hover:text-white'
              }`}
            >
              {mode === 'max' ? 'MAX' : `x${mode}`}
            </button>
          ))}
        </div>
      </div>

      {/* Generator Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {generators.map(gen => {
          const count = userCounts[gen.id] || 0;
          const { totalCost, countToBuy } = calculateCostForQuantity(
            gen.baseCost,
            gen.costMultiplier,
            count,
            buyQuantityMode,
            currentEnergy
          );

          const canAfford = currentEnergy >= totalCost && countToBuy > 0;

          // Dynamically resolve Icon component
          const IconComponent = (Icons as unknown as Record<string, React.ElementType>)[gen.iconName] || Icons.Zap;

          // Calculate current total EPS for this generator
          const milestone25s = Math.floor(count / 25);
          const milestoneBoost = Math.pow(1.5, milestone25s);
          const currentGenTotalEPS = gen.baseOutput * count * milestoneBoost;
          const percentContribution = totalEPS > 0 ? ((currentGenTotalEPS / totalEPS) * 100).toFixed(1) : '0.0';

          const nextMilestone = (Math.floor(count / 25) + 1) * 25;
          const milestoneProgress = ((count % 25) / 25) * 100;

          return (
            <motion.div
              key={gen.id}
              whileHover={{ scale: 1.01 }}
              className={`relative overflow-hidden rounded-xl p-4 border transition-all backdrop-blur-md ${
                canAfford
                  ? 'border-[#d4af37]/40 bg-[#d4af37]/5 hover:bg-[#d4af37]/10'
                  : 'border-white/5 bg-white/5 hover:bg-white/10 opacity-70'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                {/* Icon & Name */}
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2.5 rounded-lg border flex items-center justify-center ${
                      count > 0
                        ? 'bg-black border-[#d4af37]/40 text-[#d4af37]'
                        : 'bg-black/60 border-white/10 text-white/30'
                    }`}
                  >
                    <IconComponent className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-serif italic text-white/90 text-sm">{gen.jpName}</h4>
                      {count > 0 && (
                        <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-black text-[#d4af37] border border-[#d4af37]/30">
                          LVL {count}
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-white/40 mt-0.5 line-clamp-1">{gen.description}</p>
                  </div>
                </div>
              </div>

              {/* Output Stats */}
              <div className="mt-3 grid grid-cols-2 gap-2 text-[10px] bg-black/40 p-2.5 rounded-lg border border-white/5">
                <div>
                  <span className="text-white/40">1個あたり:</span>
                  <p className="font-mono font-bold text-white/80">+{formatNumber(gen.baseOutput * milestoneBoost)} /s</p>
                </div>
                <div>
                  <span className="text-white/40">全体シェア:</span>
                  <p className="font-mono font-bold text-[#d4af37]">{percentContribution}%</p>
                </div>
              </div>

              {/* Milestone Progress bar */}
              <div className="mt-2.5 space-y-1">
                <div className="flex justify-between text-[9px] text-white/30 font-mono">
                  <span>BOOST (1.5x)</span>
                  <span>{count}/{nextMilestone}</span>
                </div>
                <div className="h-1 w-full bg-black rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#d4af37] rounded-full"
                    style={{ width: `${milestoneProgress}%` }}
                  />
                </div>
              </div>

              {/* Buy Button */}
              <div className="mt-4 flex items-center justify-between">
                <div className="font-mono">
                  <span className="text-[9px] text-white/40 uppercase tracking-wider block">COST</span>
                  <span
                    className={`font-bold text-xs ${
                      canAfford ? 'text-[#d4af37]' : 'text-white/30'
                    }`}
                  >
                    {formatNumber(totalCost)} AE
                  </span>
                </div>

                <button
                  type="button"
                  disabled={!canAfford}
                  onClick={() => onBuyGenerator(gen.id, countToBuy, totalCost)}
                  className={`px-3 py-1.5 rounded text-[9px] font-bold uppercase tracking-wider transition-all flex items-center gap-1 ${
                    canAfford
                      ? 'bg-[#d4af37] text-black hover:bg-[#e0be4d] cursor-pointer active:scale-95'
                      : 'bg-black/50 text-white/30 border border-white/5 cursor-not-allowed'
                  }`}
                >
                  <span>BUY</span>
                  <span className="font-mono text-[9px] opacity-80">
                    ({buyQuantityMode === 'max' ? `+${countToBuy}` : `+${countToBuy}`})
                  </span>
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

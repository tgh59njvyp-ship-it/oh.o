import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import * as Icons from 'lucide-react';
import { Relic } from '../types';
import { formatNumber } from '../utils/formatters';

interface AscensionPanelProps {
  darkMatter: number;
  potentialDarkMatter: number;
  relics: Relic[];
  relicLevels: Record<string, number>;
  totalEnergyEarned: number;
  onAscend: () => void;
  onBuyRelic: (relic: Relic) => void;
}

export const AscensionPanel: React.FC<AscensionPanelProps> = ({
  darkMatter,
  potentialDarkMatter,
  relics,
  relicLevels,
  totalEnergyEarned,
  onAscend,
  onBuyRelic,
}) => {
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const canAscend = potentialDarkMatter > 0;

  return (
    <div className="space-y-6">
      {/* Ascension Hero Box */}
      <div className="relative overflow-hidden rounded-xl p-6 border border-[#d4af37]/40 bg-black/60 backdrop-blur-md shadow-2xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#d4af37]/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-black border border-[#d4af37]/40 text-[#d4af37] text-[9px] font-mono font-semibold uppercase tracking-[0.3em]">
              <Icons.Atom className="w-3.5 h-3.5 text-[#d4af37] animate-spin" />
              <span>ASCENSION PROTOCOL</span>
            </div>
            <h3 className="text-xl md:text-2xl font-serif italic text-white">
              Reset realm to extract Dark Matter artifacts
            </h3>
            <p className="text-[11px] text-white/50 max-w-lg leading-relaxed">
              Reset raw energy reserves and local condensers to synthesize Dark Matter. Unlocks permanent relic passive bonuses across timelines.
            </p>
          </div>

          <div className="flex flex-col items-center p-4 bg-black/80 rounded-lg border border-white/10 min-w-[200px]">
            <span className="text-[9px] text-[#d4af37] font-mono font-bold uppercase tracking-widest">
              EXTRACTABLE DM
            </span>
            <div className="flex items-center gap-1.5 mt-1">
              <Icons.Sparkles className="w-5 h-5 text-[#d4af37]" />
              <span className="text-2xl font-light font-mono text-white">
                +{potentialDarkMatter}
              </span>
            </div>
            <span className="text-[9px] text-white/30 mt-1 font-mono">
              (TOTAL YIELD: {formatNumber(totalEnergyEarned)} AE)
            </span>

            <button
              type="button"
              disabled={!canAscend}
              onClick={() => setShowConfirmModal(true)}
              className={`mt-3 w-full py-2 rounded text-[9px] font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
                canAscend
                  ? 'bg-[#d4af37] text-black hover:bg-[#e0be4d] cursor-pointer active:scale-95'
                  : 'bg-black/50 text-white/30 border border-white/5 cursor-not-allowed'
              }`}
            >
              <Icons.RotateCcw className="w-3.5 h-3.5" />
              <span>ASCEND REALM</span>
            </button>
          </div>
        </div>
      </div>

      {/* Relics Shop Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-serif italic text-white/80 flex items-center gap-2">
            <Icons.ShieldAlert className="w-4 h-4 text-[#d4af37]" />
            <span>Dark Matter Relic Sanctuary (Reserve: {darkMatter} DM)</span>
          </h4>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {relics.map(relic => {
            const currentLevel = relicLevels[relic.id] || 0;
            const isMax = currentLevel >= relic.maxLevel;
            const canAfford = darkMatter >= relic.cost && !isMax;

            const IconComponent = (Icons as unknown as Record<string, React.ElementType>)[relic.iconName] || Icons.Atom;

            return (
              <div
                key={relic.id}
                className="relative overflow-hidden rounded-xl p-4 border border-white/5 bg-white/5 backdrop-blur-md flex flex-col justify-between"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-lg bg-black border border-[#d4af37]/30 text-[#d4af37]">
                      <IconComponent className="w-5 h-5" />
                    </div>
                    <div>
                      <h5 className="font-serif italic text-white/90 text-sm">{relic.jpName}</h5>
                      <span className="text-[9px] text-[#d4af37] font-mono font-bold">
                        LVL {currentLevel} / {relic.maxLevel}
                      </span>
                    </div>
                  </div>
                </div>

                <p className="text-[11px] text-white/60 mt-2.5">{relic.description}</p>

                <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold text-[#d4af37]">
                    {isMax ? 'MAX TIER' : `COST: ${relic.cost} DM`}
                  </span>

                  <button
                    type="button"
                    disabled={!canAfford || isMax}
                    onClick={() => onBuyRelic(relic)}
                    className={`px-3 py-1.5 rounded text-[9px] font-bold uppercase tracking-wider transition-all ${
                      isMax
                        ? 'bg-black/40 text-white/30 border border-white/5 cursor-default'
                        : canAfford
                        ? 'bg-[#d4af37] text-black hover:bg-[#e0be4d] cursor-pointer active:scale-95'
                        : 'bg-black/50 text-white/30 border border-white/5 cursor-not-allowed'
                    }`}
                  >
                    {isMax ? 'MAXED' : 'UPGRADE'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Ascension Confirmation Modal */}
      <AnimatePresence>
        {showConfirmModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="w-full max-w-md bg-[#0a0a0c] border border-[#d4af37]/40 rounded-xl p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center gap-3 text-[#d4af37]">
                <Icons.AlertTriangle className="w-6 h-6" />
                <h3 className="text-lg font-serif italic text-white">Execute Ascension Protocol?</h3>
              </div>

              <div className="text-[11px] text-white/70 space-y-2 bg-black/60 p-4 rounded-lg border border-white/5 font-sans">
                <p className="text-amber-400 font-bold uppercase tracking-wider text-[10px]">Will be Reset:</p>
                <ul className="list-disc list-inside text-white/50 pl-2 space-y-0.5">
                  <li>Current AE Energy Reserve</li>
                  <li>All Extraction Generators</li>
                  <li>Current Normal Research Upgrades</li>
                </ul>

                <p className="text-[#d4af37] font-bold uppercase tracking-wider text-[10px] pt-2">Will be Retained:</p>
                <ul className="list-disc list-inside text-white/80 pl-2 space-y-0.5">
                  <li>Dark Matter & Relic Tiers</li>
                  <li>Unlocked Achievements</li>
                  <li>Historical Lifetime Statistics</li>
                </ul>
              </div>

              <div className="p-3 bg-[#d4af37]/10 rounded border border-[#d4af37]/30 text-center text-xs font-mono font-bold text-[#d4af37]">
                SYNTHESIZING: +{potentialDarkMatter} DARK MATTER
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowConfirmModal(false)}
                  className="flex-1 py-2 rounded border border-white/10 bg-black text-white/60 font-bold text-[10px] uppercase tracking-wider hover:text-white transition-all cursor-pointer"
                >
                  CANCEL
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowConfirmModal(false);
                    onAscend();
                  }}
                  className="flex-1 py-2 rounded bg-[#d4af37] text-black font-bold text-[10px] uppercase tracking-wider hover:bg-[#e0be4d] cursor-pointer"
                >
                  CONFIRM ASCENSION
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

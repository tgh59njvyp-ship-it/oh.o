import React from 'react';
import { motion } from 'motion/react';
import { Flame, Zap } from 'lucide-react';

interface FeverBarProps {
  progress: number; // 0..100
  isFever: boolean;
  feverTimeLeft: number; // seconds
  feverMultiplier: number;
}

export const FeverBar: React.FC<FeverBarProps> = ({
  progress,
  isFever,
  feverTimeLeft,
  feverMultiplier,
}) => {
  return (
    <div className="w-full max-w-md mx-auto px-2 my-2">
      <div className="relative flex flex-col gap-1.5">
        {/* Label & Status */}
        <div className="flex items-center justify-between text-[10px] font-bold tracking-[0.2em]">
          <div className="flex items-center gap-1.5">
            <Flame
              className={`w-3.5 h-3.5 ${
                isFever ? 'text-[#d4af37] animate-bounce' : 'text-white/30'
              }`}
            />
            <span
              className={
                isFever
                  ? 'text-[#d4af37] font-serif italic tracking-widest uppercase'
                  : 'text-white/40 uppercase'
              }
            >
              {isFever ? `OVERCHARGE ACTIVE (${feverMultiplier}x)` : 'VOID OVERCHARGE'}
            </span>
          </div>

          <span className="text-white/50 font-mono text-[10px]">
            {isFever ? `${feverTimeLeft.toFixed(1)}s` : `${Math.floor(progress)}%`}
          </span>
        </div>

        {/* Progress Bar Container */}
        <div className="relative h-2 w-full overflow-hidden rounded-full bg-black/60 p-0.5 border border-white/10 shadow-inner">
          <motion.div
            className={`h-full rounded-full transition-all duration-150 ${
              isFever
                ? 'bg-gradient-to-r from-[#d4af37]/60 via-[#d4af37] to-amber-200 shadow-[0_0_12px_rgba(212,175,55,0.8)]'
                : 'bg-gradient-to-r from-white/20 via-[#d4af37]/40 to-[#d4af37]'
            }`}
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />

          {/* Shimmer Effect in Fever */}
          {isFever && (
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-[shimmer_1.5s_infinite]" />
          )}
        </div>
      </div>
    </div>
  );
};

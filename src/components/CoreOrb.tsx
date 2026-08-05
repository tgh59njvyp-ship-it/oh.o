import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Zap, Sparkles, Flame } from 'lucide-react';
import { formatNumber } from '../utils/formatters';

interface CoreOrbProps {
  energy: number;
  clickPower: number;
  eps: number;
  isFever: boolean;
  isHyperdrive: boolean;
  onClickCore: (e: React.MouseEvent<HTMLButtonElement>) => void;
  comboCount: number;
}

export const CoreOrb: React.FC<CoreOrbProps> = ({
  energy,
  clickPower,
  eps,
  isFever,
  isHyperdrive,
  onClickCore,
  comboCount,
}) => {
  const [isPressed, setIsPressed] = useState(false);

  return (
    <div className="relative flex flex-col items-center justify-center py-6 md:py-10 select-none">
      {/* Background Radial Ambient Glow */}
      <div
        className={`absolute h-72 w-72 md:h-96 md:w-96 rounded-full blur-3xl transition-all duration-500 pointer-events-none opacity-20 ${
          isFever
            ? 'bg-[#d4af37] scale-125 opacity-30'
            : isHyperdrive
            ? 'bg-[#d4af37] scale-110 opacity-25'
            : 'bg-[radial-gradient(circle_at_50%_50%,rgba(212,175,55,0.15),transparent_70%)]'
        }`}
      />

      {/* Main Core Button Container */}
      <div className="relative z-10 flex flex-col items-center">
        {/* Combo Badge */}
        {comboCount > 2 && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={`mb-3 px-3 py-1 rounded-full text-[10px] font-bold tracking-[0.2em] uppercase border flex items-center gap-1.5 shadow-lg backdrop-blur-md ${
              isFever
                ? 'bg-[#d4af37]/20 text-[#d4af37] border-[#d4af37]/60 shadow-[0_0_15px_rgba(212,175,55,0.3)]'
                : 'bg-black/80 text-white/80 border-white/20 shadow-md'
            }`}
          >
            {isFever ? <Flame className="w-3.5 h-3.5 text-[#d4af37] animate-bounce" /> : <Zap className="w-3.5 h-3.5 text-[#d4af37]" />}
            <span>COMBO x{comboCount}</span>
          </motion.div>
        )}

        {/* Central Clickable Reactor */}
        <motion.button
          id="btn-quantum-core"
          type="button"
          onMouseDown={() => setIsPressed(true)}
          onMouseUp={() => setIsPressed(false)}
          onMouseLeave={() => setIsPressed(false)}
          onTouchStart={() => setIsPressed(true)}
          onTouchEnd={() => setIsPressed(false)}
          onClick={onClickCore}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.92 }}
          className="group relative flex h-48 w-48 md:h-64 md:w-64 cursor-pointer items-center justify-center rounded-full outline-none focus:outline-none"
        >
          {/* Outer Rotating Ring 1 */}
          <div
            className={`absolute inset-0 rounded-full border border-dashed transition-all duration-700 animate-[spin_20s_linear_infinite] ${
              isFever
                ? 'border-[#d4af37] shadow-[0_0_30px_rgba(212,175,55,0.4)]'
                : 'border-white/20 group-hover:border-[#d4af37]/50'
            }`}
          />

          {/* Outer Counter-Rotating Ring 2 */}
          <div
            className={`absolute inset-2 md:inset-3 rounded-full border transition-all duration-500 animate-[spin_12s_linear_infinite_reverse] ${
              isFever
                ? 'border-[#d4af37]/80'
                : 'border-[#d4af37]/20'
            }`}
          />

          {/* Core Sphere Shell */}
          <div
            className={`relative flex h-36 w-36 md:h-48 md:w-48 items-center justify-center rounded-full transition-all duration-300 shadow-2xl backdrop-blur-xl border ${
              isFever
                ? 'bg-gradient-to-tr from-[#1a1a1a] via-[#2a2a2a] to-[#d4af37]/30 border-[#d4af37] shadow-[0_0_50px_rgba(212,175,55,0.4)]'
                : isHyperdrive
                ? 'bg-gradient-to-tr from-[#1a1a1a] via-[#333333] to-[#d4af37]/20 border-[#d4af37]/60 shadow-[0_0_35px_rgba(212,175,55,0.3)]'
                : 'bg-black/60 border-white/10 group-hover:border-[#d4af37]/50 shadow-[0_0_30px_rgba(0,0,0,0.8)]'
            } ${isPressed ? 'brightness-125 scale-95' : 'group-hover:brightness-110'}`}
          >
            {/* Inner Radial Glow Layer */}
            <div
              className={`absolute inset-4 rounded-full opacity-60 transition-transform duration-100 ${
                isPressed ? 'scale-110 opacity-90' : 'animate-pulse'
              } ${
                isFever
                  ? 'bg-[radial-gradient(circle_at_30%_30%,rgba(212,175,55,0.4),transparent)]'
                  : 'bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.1),transparent)]'
              }`}
            />

            {/* Core Icon / Text */}
            <div className="relative z-20 flex flex-col items-center justify-center text-white pointer-events-none drop-shadow-md">
              {isFever ? (
                <Flame className="w-12 h-12 md:w-16 md:h-16 text-[#d4af37] animate-pulse drop-shadow-[0_0_12px_rgba(212,175,55,0.8)]" />
              ) : isHyperdrive ? (
                <Sparkles className="w-12 h-12 md:w-16 md:h-16 text-[#d4af37] animate-bounce drop-shadow-[0_0_12px_rgba(212,175,55,0.8)]" />
              ) : (
                <Zap className="w-12 h-12 md:w-16 md:h-16 text-[#d4af37] drop-shadow-[0_0_12px_rgba(212,175,55,0.5)] transition-transform duration-200 group-hover:scale-110" />
              )}
              <span className="mt-1 text-[10px] md:text-xs font-serif italic tracking-[0.3em] uppercase text-white/90">
                {isFever ? 'FEVER' : 'EXTRACT'}
              </span>
            </div>
          </div>
        </motion.button>

        {/* Current Energy Display Below Orb */}
        <div className="mt-6 flex flex-col items-center text-center">
          <span className="text-[10px] font-semibold tracking-[0.3em] text-white/40 uppercase">
            Current Reserve
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl md:text-5xl font-light tracking-tighter text-white font-mono">
              {formatNumber(energy, 'full')}
            </span>
            <span className="text-xs md:text-sm font-medium text-[#d4af37] uppercase tracking-wider">
              AE
            </span>
          </div>

          {/* Sub Rate Info */}
          <div className="mt-3 flex items-center gap-4 text-xs font-medium text-white/60">
            <div className="flex items-center gap-1.5 bg-black/40 px-3.5 py-1.5 rounded-lg border border-white/10">
              <span className="text-white/40 text-[10px] uppercase tracking-wider">Tap:</span>
              <span className="text-[#d4af37] font-bold font-mono">+{formatNumber(clickPower)}</span>
            </div>
            <div className="flex items-center gap-1.5 bg-black/40 px-3.5 py-1.5 rounded-lg border border-white/10">
              <span className="text-white/40 text-[10px] uppercase tracking-wider">Auto:</span>
              <span className="text-white/90 font-bold font-mono">+{formatNumber(eps)} /s</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

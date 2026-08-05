import React from 'react';
import { Volume2, VolumeX, Settings, Sparkles, Zap, Flame, Atom } from 'lucide-react';
import { formatNumber } from '../utils/formatters';

interface HeaderNavbarProps {
  energy: number;
  eps: number;
  darkMatter: number;
  isFever: boolean;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenSettings: () => void;
}

export const HeaderNavbar: React.FC<HeaderNavbarProps> = ({
  energy,
  eps,
  darkMatter,
  isFever,
  soundEnabled,
  onToggleSound,
  onOpenSettings,
}) => {
  return (
    <header className="sticky top-0 z-30 w-full bg-black/80 backdrop-blur-md border-b border-white/10 px-6 py-3">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
        {/* Logo Title */}
        <div className="flex items-center gap-3">
          <div
            className={`p-2 rounded-lg border shadow-lg transition-all ${
              isFever
                ? 'bg-[#d4af37] text-black border-[#d4af37] shadow-[0_0_20px_rgba(212,175,55,0.4)]'
                : 'bg-black/60 text-[#d4af37] border-[#d4af37]/30 shadow-md'
            }`}
          >
            {isFever ? <Flame className="w-5 h-5 animate-bounce" /> : <Zap className="w-5 h-5" />}
          </div>
          <div>
            <span className="text-[9px] uppercase tracking-[0.3em] text-[#d4af37] font-semibold block">
              DOMINION
            </span>
            <h1 className="text-lg md:text-xl font-serif italic tracking-tight text-white flex items-center gap-2">
              <span>Aetherium Quantum</span>
            </h1>
          </div>
        </div>

        {/* Center Live Stats Badge */}
        <div className="hidden md:flex items-center gap-5 bg-black/50 px-5 py-2 rounded-full border border-white/10 text-xs">
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-[#d4af37]" />
            <span className="text-white/40 text-[10px] uppercase tracking-wider font-medium">エネルギー:</span>
            <span className="font-light text-white tracking-tight text-sm font-mono">{formatNumber(energy)}</span>
          </div>

          <div className="h-3 w-px bg-white/10" />

          <div className="flex items-center gap-2">
            <span className="text-white/40 text-[10px] uppercase tracking-wider font-medium">EPS:</span>
            <span className="font-medium text-[#d4af37] font-mono">+{formatNumber(eps)}/s</span>
          </div>

          {darkMatter > 0 && (
            <>
              <div className="h-3 w-px bg-white/10" />
              <div className="flex items-center gap-2">
                <Atom className="w-3.5 h-3.5 text-amber-200" />
                <span className="font-semibold text-amber-200 font-mono">{darkMatter} DM</span>
              </div>
            </>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleSound}
            className="p-2.5 rounded-lg bg-black/60 border border-white/10 hover:border-[#d4af37]/40 text-white/60 hover:text-[#d4af37] transition-all cursor-pointer"
            title="効果音 ON/OFF"
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-[#d4af37]" />
            ) : (
              <VolumeX className="w-4 h-4 text-white/30" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="p-2.5 rounded-lg bg-black/60 border border-white/10 hover:border-[#d4af37]/40 text-white/60 hover:text-[#d4af37] transition-all cursor-pointer"
            title="システム設定"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};

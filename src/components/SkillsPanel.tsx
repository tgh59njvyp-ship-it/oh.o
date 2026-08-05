import React from 'react';
import { motion } from 'motion/react';
import * as Icons from 'lucide-react';
import { Skill } from '../types';
import { formatNumber } from '../utils/formatters';

interface SkillsPanelProps {
  skills: Skill[];
  skillStates: Record<string, { unlocked: boolean; lastUsed: number }>;
  activeSkillExpires: Record<string, number>; // skillId -> expiry timestamp
  currentEnergy: number;
  onUnlockSkill: (skill: Skill) => void;
  onActivateSkill: (skill: Skill) => void;
}

export const SkillsPanel: React.FC<SkillsPanelProps> = ({
  skills,
  skillStates,
  activeSkillExpires,
  currentEnergy,
  onUnlockSkill,
  onActivateSkill,
}) => {
  const now = Date.now();

  return (
    <div className="space-y-3">
      <div className="p-3 bg-black/40 rounded-xl border border-white/5 backdrop-blur-md flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-white/40">
        <span>Active Skills (Keybinds [1..4])</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {skills.map((skill, index) => {
          const state = skillStates[skill.id] || { unlocked: false, lastUsed: 0 };
          const expiry = activeSkillExpires[skill.id] || 0;
          const isActive = expiry > now;
          const activeTimeLeft = isActive ? Math.ceil((expiry - now) / 1000) : 0;

          const cdEnd = state.lastUsed + skill.cooldownSeconds * 1000;
          const isOnCooldown = cdEnd > now && !isActive;
          const cdTimeLeft = isOnCooldown ? Math.ceil((cdEnd - now) / 1000) : 0;

          const canUnlock = !state.unlocked && currentEnergy >= skill.unlockCost;
          const canActivate = state.unlocked && !isActive && !isOnCooldown;

          const IconComponent = (Icons as unknown as Record<string, React.ElementType>)[skill.iconName] || Icons.Zap;

          const cdProgress = isOnCooldown
            ? ((skill.cooldownSeconds * 1000 - (cdEnd - now)) / (skill.cooldownSeconds * 1000)) * 100
            : 100;

          return (
            <motion.div
              key={skill.id}
              whileHover={canActivate ? { scale: 1.01 } : undefined}
              className={`relative overflow-hidden rounded-xl p-4 border transition-all backdrop-blur-md ${
                isActive
                  ? 'bg-[#d4af37]/20 border-[#d4af37] shadow-[0_0_20px_rgba(212,175,55,0.3)]'
                  : state.unlocked
                  ? canActivate
                    ? 'border-[#d4af37]/40 bg-[#d4af37]/5 hover:bg-[#d4af37]/10'
                    : 'bg-black/30 border-white/5'
                  : 'bg-white/5 border-white/5 opacity-70'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2.5 rounded-lg border flex items-center justify-center relative ${
                      isActive
                        ? 'bg-[#d4af37] text-black border-[#d4af37] animate-pulse'
                        : state.unlocked
                        ? 'bg-black text-[#d4af37] border-[#d4af37]/30'
                        : 'bg-black/60 text-white/30 border-white/10'
                    }`}
                  >
                    <IconComponent className="w-5 h-5" />
                    <span className="absolute -top-1.5 -left-1.5 bg-black border border-white/20 px-1 py-0.1 text-[8px] font-mono rounded text-white/70">
                      [{index + 1}]
                    </span>
                  </div>
                  <div>
                    <h4 className="font-serif italic text-white/90 text-sm">{skill.jpName}</h4>
                    <span className="text-[9px] text-[#d4af37] font-mono uppercase tracking-wider">
                      CD: {skill.cooldownSeconds}s {skill.durationSeconds > 0 && `| DURATION: ${skill.durationSeconds}s`}
                    </span>
                  </div>
                </div>

                {/* Status Badge */}
                {isActive ? (
                  <span className="px-2 py-0.5 rounded text-[9px] font-mono uppercase tracking-wider bg-[#d4af37] text-black font-bold animate-bounce">
                    ACTIVE ({activeTimeLeft}s)
                  </span>
                ) : isOnCooldown ? (
                  <span className="px-2 py-0.5 rounded text-[9px] font-mono uppercase tracking-wider bg-black/60 text-white/40 border border-white/10">
                    RECHARGE ({cdTimeLeft}s)
                  </span>
                ) : null}
              </div>

              <p className="text-[11px] text-white/60 mt-2.5 leading-relaxed">{skill.description}</p>

              {/* Unlock / Activate Button */}
              <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between">
                {!state.unlocked ? (
                  <>
                    <span className="font-mono font-bold text-xs text-[#d4af37]">
                      COST: {formatNumber(skill.unlockCost)} AE
                    </span>
                    <button
                      type="button"
                      disabled={!canUnlock}
                      onClick={() => onUnlockSkill(skill)}
                      className={`px-3 py-1.5 rounded text-[9px] font-bold uppercase tracking-wider transition-all ${
                        canUnlock
                          ? 'bg-[#d4af37] text-black hover:bg-[#e0be4d] cursor-pointer active:scale-95'
                          : 'bg-black/50 text-white/30 border border-white/5 cursor-not-allowed'
                      }`}
                    >
                      UNLOCK
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    disabled={!canActivate}
                    onClick={() => onActivateSkill(skill)}
                    className={`w-full py-1.5 rounded text-[9px] font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 ${
                      canActivate
                        ? 'bg-[#d4af37] text-black hover:bg-[#e0be4d] cursor-pointer active:scale-95'
                        : 'bg-black/40 text-white/30 border border-white/5 cursor-not-allowed'
                    }`}
                  >
                    <span>{isActive ? 'ACTIVE' : isOnCooldown ? 'RECHARGING' : 'TRIGGER SKILL'}</span>
                  </button>
                )}
              </div>

              {/* Cooldown Progress Bar */}
              {isOnCooldown && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-black">
                  <div
                    className="h-full bg-[#d4af37] transition-all duration-300"
                    style={{ width: `${cdProgress}%` }}
                  />
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

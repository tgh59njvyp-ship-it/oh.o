import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import * as Icons from 'lucide-react';

import {
  GameState,
  FloatingText,
  Anomaly,
  Upgrade,
  Skill,
  Relic,
  Achievement,
} from './types';
import {
  INITIAL_GENERATORS,
  INITIAL_UPGRADES,
  INITIAL_SKILLS,
  INITIAL_RELICS,
  INITIAL_ACHIEVEMENTS,
  getInitialGameState,
} from './data/gameData';
import { calculateGameStats } from './utils/gameMath';
import { soundEngine } from './utils/audio';
import { formatNumber } from './utils/formatters';

import { HeaderNavbar } from './components/HeaderNavbar';
import { ParticleCanvas } from './components/ParticleCanvas';
import { CoreOrb } from './components/CoreOrb';
import { FloatingTextLayer } from './components/FloatingTextLayer';
import { FeverBar } from './components/FeverBar';
import { GeneratorsPanel } from './components/GeneratorsPanel';
import { UpgradesPanel } from './components/UpgradesPanel';
import { SkillsPanel } from './components/SkillsPanel';
import { AscensionPanel } from './components/AscensionPanel';
import { AchievementsPanel } from './components/AchievementsPanel';
import { StatsPanel } from './components/StatsPanel';
import { AnomalyEvent } from './components/AnomalyEvent';
import { AchievementToast } from './components/AchievementToast';
import { SettingsModal } from './components/SettingsModal';

const SAVE_KEY = 'lumina_quantum_clicker_save_v1';

export default function App() {
  // Main Game State
  const [gameState, setGameState] = useState<GameState>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(SAVE_KEY);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          return { ...getInitialGameState(), ...parsed };
        } catch {
          // ignore error
        }
      }
    }
    return getInitialGameState();
  });

  // Offline Earnings Popup
  const [offlineEarned, setOfflineEarned] = useState<number | null>(null);

  // Active Tab: 'generators' | 'upgrades' | 'skills' | 'ascension' | 'achievements' | 'stats'
  const [activeTab, setActiveTab] = useState<'generators' | 'upgrades' | 'skills' | 'ascension' | 'achievements' | 'stats'>('generators');

  // Interactive Effects States
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const [clickTrigger, setClickTrigger] = useState<{ x: number; y: number; isCrit: boolean; count: number } | null>(null);

  // Fever States
  const [comboCount, setComboCount] = useState(0);
  const [feverProgress, setFeverProgress] = useState(0); // 0..100
  const [isFever, setIsFever] = useState(false);
  const [feverTimeLeft, setFeverTimeLeft] = useState(0);

  // Active Skills Expiry Timestamps
  const [activeSkillExpires, setActiveSkillExpires] = useState<Record<string, number>>({});

  // Anomaly Event
  const [anomaly, setAnomaly] = useState<Anomaly | null>(null);

  // Unlocked Achievement Toast
  const [toastAchievement, setToastAchievement] = useState<Achievement | null>(null);

  // Settings Modal Open
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Last Combo Tap Ref
  const lastTapTimeRef = useRef<number>(Date.now());

  // Apply sound settings
  useEffect(() => {
    soundEngine.setEnabled(gameState.settings.soundEnabled);
    soundEngine.setVolume(gameState.settings.soundVolume);
  }, [gameState.settings.soundEnabled, gameState.settings.soundVolume]);

  // Offline Production Calculation on initial mount
  useEffect(() => {
    const lastTime = gameState.stats.gameStartTime;
    const now = Date.now();
    const elapsedSecs = Math.floor((now - lastTime) / 1000);

    if (elapsedSecs > 10) {
      const activeSkillIds = Object.keys(activeSkillExpires).filter(
        id => (activeSkillExpires[id] || 0) > now
      );
      const calculated = calculateGameStats(gameState, false, activeSkillIds);
      const earned = calculated.eps * elapsedSecs * 0.8; // 80% offline efficiency

      if (earned > 5) {
        setGameState(prev => ({
          ...prev,
          energy: prev.energy + earned,
          stats: {
            ...prev.stats,
            totalEnergyEarned: prev.stats.totalEnergyEarned + earned,
          },
        }));
        setOfflineEarned(earned);
      }
    }
  }, []);

  // Compute Active Skill IDs
  const now = Date.now();
  const activeSkillIds = Object.keys(activeSkillExpires).filter(
    id => (activeSkillExpires[id] || 0) > now
  );

  // Calculated Stats
  const calculatedStats = calculateGameStats(gameState, isFever, activeSkillIds);

  // Core Click Handler
  const handleCoreClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      const nowTime = Date.now();
      const rect = e.currentTarget.getBoundingClientRect();
      const clickX = e.clientX || rect.left + rect.width / 2;
      const clickY = e.clientY || rect.top + rect.height / 2;

      // Roll Critical Hit
      const isCrit = Math.random() < calculatedStats.critChance;
      const gain = isCrit
        ? calculatedStats.clickPower * calculatedStats.critMultiplier
        : calculatedStats.clickPower;

      // Play Audio
      const pitch = Math.min(2.0, 1.0 + comboCount * 0.02);
      soundEngine.playClick(pitch, isCrit);

      // Trigger Burst Particles
      setClickTrigger({ x: clickX, y: clickY, isCrit, count: Date.now() });

      // Spawn Floating Text
      const newFloatingText: FloatingText = {
        id: Math.random().toString(),
        x: clickX,
        y: clickY,
        text: isCrit ? `CRIT! +${formatNumber(gain)}` : `+${formatNumber(gain)}`,
        isCrit,
        isFever,
      };

      setFloatingTexts(prev => [...prev.slice(-15), newFloatingText]);

      // Combo & Fever Progress update
      lastTapTimeRef.current = nowTime;
      setComboCount(prev => prev + 1);

      if (!isFever) {
        setFeverProgress(prev => {
          const next = prev + 5;
          if (next >= 100) {
            setIsFever(true);
            setFeverTimeLeft(calculatedStats.feverDuration);
            soundEngine.playFeverStart();
            return 100;
          }
          return next;
        });
      }

      // Update State Energy & Clicks
      setGameState(prev => ({
        ...prev,
        energy: prev.energy + gain,
        stats: {
          ...prev.stats,
          totalClicks: prev.stats.totalClicks + 1,
          totalEnergyEarned: prev.stats.totalEnergyEarned + gain,
          highestCombo: Math.max(prev.stats.highestCombo, comboCount + 1),
        },
      }));
    },
    [calculatedStats, comboCount, isFever]
  );

  // Keyboard Hotkey Listener (Keys 1..4 for skills, Space for click)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (e.key >= '1' && e.key <= '4') {
        const index = parseInt(e.key) - 1;
        const skill = INITIAL_SKILLS[index];
        if (skill) {
          const state = gameState.skills[skill.id] || { unlocked: false, lastUsed: 0 };
          const nowTs = Date.now();
          const expiry = activeSkillExpires[skill.id] || 0;
          const isActive = expiry > nowTs;
          const cdEnd = state.lastUsed + skill.cooldownSeconds * 1000;
          const isOnCooldown = cdEnd > nowTs && !isActive;

          if (state.unlocked && !isActive && !isOnCooldown) {
            handleActivateSkill(skill);
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState.skills, activeSkillExpires]);

  // Main High-Precision Game Loop Tick (Every 100ms)
  useEffect(() => {
    const interval = setInterval(() => {
      const nowTs = Date.now();

      // 1. Accumulate Passive Energy
      const energyGained = calculatedStats.eps / 10;
      if (energyGained > 0) {
        setGameState(prev => ({
          ...prev,
          energy: prev.energy + energyGained,
          stats: {
            ...prev.stats,
            totalEnergyEarned: prev.stats.totalEnergyEarned + energyGained,
          },
        }));
      }

      // 2. Combo decay if inactive for > 1.8 seconds
      if (nowTs - lastTapTimeRef.current > 1800) {
        setComboCount(0);
        if (!isFever) {
          setFeverProgress(prev => Math.max(0, prev - 2));
        }
      }

      // 3. Fever Timer tick
      if (isFever) {
        setFeverTimeLeft(prev => {
          if (prev <= 0.1) {
            setIsFever(false);
            setFeverProgress(0);
            return 0;
          }
          return prev - 0.1;
        });
      }

      // 4. Auto-Pulse Skill Tick (20 clicks / sec = 2 clicks per 100ms)
      if (activeSkillIds.includes('skill_autopulse')) {
        const autoGain = calculatedStats.clickPower * calculatedStats.critMultiplier * 2;
        setGameState(prev => ({
          ...prev,
          energy: prev.energy + autoGain,
          stats: {
            ...prev.stats,
            totalClicks: prev.stats.totalClicks + 2,
            totalEnergyEarned: prev.stats.totalEnergyEarned + autoGain,
          },
        }));
      }
    }, 100);

    return () => clearInterval(interval);
  }, [calculatedStats, isFever, activeSkillIds]);

  // Record EPS History & Auto-Save every 3 seconds
  useEffect(() => {
    const saveInterval = setInterval(() => {
      setGameState(prev => {
        const updatedHistory = [
          ...prev.stats.historyEPS.slice(-20),
          { timestamp: Date.now(), eps: calculatedStats.eps },
        ];
        const nextState = {
          ...prev,
          stats: {
            ...prev.stats,
            historyEPS: updatedHistory,
          },
        };

        if (typeof window !== 'undefined') {
          localStorage.setItem(SAVE_KEY, JSON.stringify(nextState));
        }
        return nextState;
      });
    }, 3000);

    return () => clearInterval(saveInterval);
  }, [calculatedStats.eps]);

  // Anomaly Random Spawner (Every 35..70 seconds)
  useEffect(() => {
    const spawnTimer = setInterval(() => {
      if (!anomaly && Math.random() < 0.7) {
        const newAnomaly: Anomaly = {
          id: Math.random().toString(),
          x: Math.floor(Math.random() * 70) + 15,
          y: Math.floor(Math.random() * 60) + 20,
          createdAt: Date.now(),
          durationMs: 8000,
          type: 'energy_burst',
          valueMultiplier: 50,
        };
        setAnomaly(newAnomaly);

        // Auto remove anomaly after 8s
        setTimeout(() => {
          setAnomaly(null);
        }, 8000);
      }
    }, 40000);

    return () => clearInterval(spawnTimer);
  }, [anomaly]);

  // Handle Anomaly Click
  const handleTapAnomaly = (clickedAnomaly: Anomaly, e: React.MouseEvent) => {
    soundEngine.playAnomalyTap();

    const bonus = Math.max(
      100,
      calculatedStats.eps * 30 + calculatedStats.clickPower * 50
    );

    const clickX = e.clientX;
    const clickY = e.clientY;

    setFloatingTexts(prev => [
      ...prev,
      {
        id: Math.random().toString(),
        x: clickX,
        y: clickY,
        text: `ANOMALY! +${formatNumber(bonus)}`,
        isCrit: true,
        color: '#fbbf24',
      },
    ]);

    setGameState(prev => ({
      ...prev,
      energy: prev.energy + bonus,
      stats: {
        ...prev.stats,
        anomaliesTapped: prev.stats.anomaliesTapped + 1,
        totalEnergyEarned: prev.stats.totalEnergyEarned + bonus,
      },
    }));

    setAnomaly(null);
  };

  // Achievement Unlock Checker
  useEffect(() => {
    INITIAL_ACHIEVEMENTS.forEach(ach => {
      if (gameState.achievements.includes(ach.id)) return;

      let isConditionMet = false;
      switch (ach.category) {
        case 'clicks':
          isConditionMet = gameState.stats.totalClicks >= ach.targetValue;
          break;
        case 'energy':
          isConditionMet = gameState.stats.totalEnergyEarned >= ach.targetValue;
          break;
        case 'fever':
          isConditionMet = gameState.stats.feverCount >= ach.targetValue;
          break;
        case 'anomalies':
          isConditionMet = gameState.stats.anomaliesTapped >= ach.targetValue;
          break;
        case 'prestige':
          isConditionMet = gameState.stats.totalAscensions >= ach.targetValue;
          break;
        default:
          isConditionMet = false;
      }

      if (isConditionMet) {
        soundEngine.playAchievement();
        setToastAchievement(ach);
        setGameState(prev => ({
          ...prev,
          achievements: [...prev.achievements, ach.id],
        }));

        setTimeout(() => setToastAchievement(null), 4500);
      }
    });
  }, [gameState.stats, gameState.achievements]);

  // Actions: Generators
  const handleBuyGenerator = (genId: string, countToBuy: number, totalCost: number) => {
    if (gameState.energy < totalCost || countToBuy <= 0) return;
    soundEngine.playUpgrade();

    setGameState(prev => ({
      ...prev,
      energy: prev.energy - totalCost,
      generators: {
        ...prev.generators,
        [genId]: (prev.generators[genId] || 0) + countToBuy,
      },
    }));
  };

  // Actions: Upgrades
  const handleBuyUpgrade = (upgrade: Upgrade) => {
    if (gameState.energy < upgrade.cost || gameState.upgrades.includes(upgrade.id)) return;
    soundEngine.playUpgrade();

    setGameState(prev => ({
      ...prev,
      energy: prev.energy - upgrade.cost,
      upgrades: [...prev.upgrades, upgrade.id],
    }));
  };

  // Actions: Skills Unlock & Activate
  const handleUnlockSkill = (skill: Skill) => {
    if (gameState.energy < skill.unlockCost) return;
    soundEngine.playUpgrade();

    setGameState(prev => ({
      ...prev,
      energy: prev.energy - skill.unlockCost,
      skills: {
        ...prev.skills,
        [skill.id]: { unlocked: true, lastUsed: 0 },
      },
    }));
  };

  const handleActivateSkill = (skill: Skill) => {
    const nowTs = Date.now();
    soundEngine.playSkillActivate();

    if (skill.id === 'skill_overclock') {
      // Instant energy burst (3 mins of EPS)
      const burstEnergy = calculatedStats.eps * 180;
      setGameState(prev => ({
        ...prev,
        energy: prev.energy + burstEnergy,
        skills: {
          ...prev.skills,
          [skill.id]: { ...prev.skills[skill.id], lastUsed: nowTs },
        },
        stats: {
          ...prev.stats,
          totalEnergyEarned: prev.stats.totalEnergyEarned + burstEnergy,
        },
      }));
    } else {
      // Set expiry for duration skills
      setActiveSkillExpires(prev => ({
        ...prev,
        [skill.id]: nowTs + skill.durationSeconds * 1000,
      }));

      setGameState(prev => ({
        ...prev,
        skills: {
          ...prev.skills,
          [skill.id]: { ...prev.skills[skill.id], lastUsed: nowTs },
        },
      }));
    }
  };

  // Actions: Ascension Prestige
  const handleAscend = () => {
    if (calculatedStats.darkMatterOnAscension <= 0) return;
    soundEngine.playAscension();

    const gainedDM = calculatedStats.darkMatterOnAscension;

    setGameState(prev => {
      const resetState = getInitialGameState();
      return {
        ...resetState,
        darkMatter: prev.darkMatter + gainedDM,
        relics: prev.relics,
        achievements: prev.achievements,
        settings: prev.settings,
        stats: {
          ...prev.stats,
          totalAscensions: prev.stats.totalAscensions + 1,
          lifetimeDarkMatter: prev.stats.lifetimeDarkMatter + gainedDM,
        },
      };
    });
  };

  // Actions: Buy Relic
  const handleBuyRelic = (relic: Relic) => {
    const currentLevel = gameState.relics[relic.id] || 0;
    if (gameState.darkMatter < relic.cost || currentLevel >= relic.maxLevel) return;
    soundEngine.playUpgrade();

    setGameState(prev => ({
      ...prev,
      darkMatter: prev.darkMatter - relic.cost,
      relics: {
        ...prev.relics,
        [relic.id]: currentLevel + 1,
      },
    }));
  };

  // Save/Load Exports
  const handleExportSave = () => {
    return btoa(JSON.stringify(gameState));
  };

  const handleImportSave = (saveStr: string) => {
    try {
      const json = atob(saveStr);
      const parsed = JSON.parse(json);
      setGameState(parsed);
      return true;
    } catch {
      return false;
    }
  };

  const handleHardReset = () => {
    localStorage.removeItem(SAVE_KEY);
    setGameState(getInitialGameState());
  };

  const isHyperdriveActive = activeSkillIds.includes('skill_hyperdrive');

  return (
    <div className="relative min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-cyan-500 selection:text-slate-950 overflow-x-hidden pb-12">
      {/* Background Particle Canvas */}
      <ParticleCanvas
        isFever={isFever}
        density={gameState.settings.particlesDensity}
        clickTrigger={clickTrigger}
      />

      {/* Floating Text Numbers Layer */}
      <FloatingTextLayer items={floatingTexts} />

      {/* Floating Anomaly Item */}
      <AnomalyEvent anomaly={anomaly} onTapAnomaly={handleTapAnomaly} />

      {/* Achievement Unlocked Toast Notification */}
      <AchievementToast
        achievement={toastAchievement}
        onClose={() => setToastAchievement(null)}
      />

      {/* Top Navbar */}
      <HeaderNavbar
        energy={gameState.energy}
        eps={calculatedStats.eps}
        darkMatter={gameState.darkMatter}
        isFever={isFever}
        soundEnabled={gameState.settings.soundEnabled}
        onToggleSound={() =>
          setGameState(prev => ({
            ...prev,
            settings: { ...prev.settings, soundEnabled: !prev.settings.soundEnabled },
          }))
        }
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      {/* Offline Earnings Modal Banner */}
      <AnimatePresence>
        {offlineEarned && (
          <div className="max-w-xl mx-auto px-4 mt-4">
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="p-4 rounded-2xl bg-gradient-to-r from-cyan-950 via-slate-900 to-indigo-950 border border-cyan-500/50 shadow-xl flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-cyan-500 text-slate-950 font-bold">
                  <Icons.Clock className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm">おかえりなさい！</h4>
                  <p className="text-xs text-cyan-300">
                    不在中の自動生成: <span className="font-bold font-mono">+{formatNumber(offlineEarned)} Qe</span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOfflineEarned(null)}
                className="px-3 py-1.5 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs hover:bg-cyan-400 transition-all cursor-pointer"
              >
                受け取る
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main App Layout Grid */}
      <main className="relative z-10 max-w-6xl mx-auto px-4 pt-4 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Core Orb Reactor (5 cols) */}
        <section className="lg:col-span-5 flex flex-col items-center justify-start bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 backdrop-blur-xl shadow-2xl">
          <FeverBar
            progress={feverProgress}
            isFever={isFever}
            feverTimeLeft={feverTimeLeft}
            feverMultiplier={calculatedStats.feverMultiplier}
          />

          <CoreOrb
            energy={gameState.energy}
            clickPower={calculatedStats.clickPower}
            eps={calculatedStats.eps}
            isFever={isFever}
            isHyperdrive={isHyperdriveActive}
            onClickCore={handleCoreClick}
            comboCount={comboCount}
          />

          {/* Quick Stats Summary Footer in Core Column */}
          <div className="mt-4 w-full grid grid-cols-2 gap-2 text-center text-xs">
            <div className="p-2.5 bg-slate-950/60 rounded-2xl border border-slate-800/80">
              <span className="text-slate-500 block text-[10px] uppercase font-bold">クリティカル率</span>
              <span className="font-extrabold text-amber-300 font-mono">
                {Math.round(calculatedStats.critChance * 100)}% ({calculatedStats.critMultiplier}x)
              </span>
            </div>
            <div className="p-2.5 bg-slate-950/60 rounded-2xl border border-slate-800/80">
              <span className="text-slate-500 block text-[10px] uppercase font-bold">通算生産量</span>
              <span className="font-extrabold text-cyan-300 font-mono">
                {formatNumber(gameState.stats.totalEnergyEarned)}
              </span>
            </div>
          </div>
        </section>

        {/* Right Column: Tabbed Control Panel (7 cols) */}
        <section className="lg:col-span-7 space-y-4">
          {/* Navigation Tabs Header */}
          <nav className="flex items-center gap-1 overflow-x-auto p-1.5 bg-slate-900/80 rounded-2xl border border-slate-800 backdrop-blur-md scrollbar-none">
            {[
              { id: 'generators', label: '自動生産', icon: Icons.Zap },
              { id: 'upgrades', label: '研究強化', icon: Icons.Cpu },
              { id: 'skills', label: 'スキル', icon: Icons.Flame },
              { id: 'ascension', label: '次元超越', icon: Icons.Atom },
              { id: 'achievements', label: '実績', icon: Icons.Trophy },
              { id: 'stats', label: '統計', icon: Icons.BarChart3 },
            ].map(tab => {
              const IconComp = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-md shadow-cyan-900/30'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  <IconComp className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Active Tab Content Area */}
          <div className="min-h-[420px]">
            {activeTab === 'generators' && (
              <GeneratorsPanel
                generators={INITIAL_GENERATORS}
                userCounts={gameState.generators}
                currentEnergy={gameState.energy}
                totalEPS={calculatedStats.eps}
                buyQuantityMode={gameState.buyQuantityMode}
                onChangeQuantityMode={mode =>
                  setGameState(prev => ({ ...prev, buyQuantityMode: mode }))
                }
                onBuyGenerator={handleBuyGenerator}
              />
            )}

            {activeTab === 'upgrades' && (
              <UpgradesPanel
                upgrades={INITIAL_UPGRADES}
                boughtUpgradeIds={gameState.upgrades}
                currentEnergy={gameState.energy}
                onBuyUpgrade={handleBuyUpgrade}
              />
            )}

            {activeTab === 'skills' && (
              <SkillsPanel
                skills={INITIAL_SKILLS}
                skillStates={gameState.skills}
                activeSkillExpires={activeSkillExpires}
                currentEnergy={gameState.energy}
                onUnlockSkill={handleUnlockSkill}
                onActivateSkill={handleActivateSkill}
              />
            )}

            {activeTab === 'ascension' && (
              <AscensionPanel
                darkMatter={gameState.darkMatter}
                potentialDarkMatter={calculatedStats.darkMatterOnAscension}
                relics={INITIAL_RELICS}
                relicLevels={gameState.relics}
                totalEnergyEarned={gameState.stats.totalEnergyEarned}
                onAscend={handleAscend}
                onBuyRelic={handleBuyRelic}
              />
            )}

            {activeTab === 'achievements' && (
              <AchievementsPanel
                achievements={INITIAL_ACHIEVEMENTS}
                unlockedAchievementIds={gameState.achievements}
                stats={gameState.stats}
              />
            )}

            {activeTab === 'stats' && (
              <StatsPanel
                stats={gameState.stats}
                currentEPS={calculatedStats.eps}
                currentEnergy={gameState.energy}
              />
            )}
          </div>
        </section>
      </main>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        settings={gameState.settings}
        onClose={() => setIsSettingsOpen(false)}
        onUpdateSettings={newSettings =>
          setGameState(prev => ({
            ...prev,
            settings: { ...prev.settings, ...newSettings },
          }))
        }
        onExportSave={handleExportSave}
        onImportSave={handleImportSave}
        onHardReset={handleHardReset}
      />
    </div>
  );
}

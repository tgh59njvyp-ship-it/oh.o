import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2, VolumeX, Sparkles, RefreshCw, Download, Upload, Trash2, X, Check } from 'lucide-react';
import { GameState } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  settings: GameState['settings'];
  onClose: () => void;
  onUpdateSettings: (newSettings: Partial<GameState['settings']>) => void;
  onExportSave: () => string;
  onImportSave: (saveStr: string) => boolean;
  onHardReset: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  settings,
  onClose,
  onUpdateSettings,
  onExportSave,
  onImportSave,
  onHardReset,
}) => {
  const [importText, setImportText] = useState('');
  const [copied, setCopied] = useState(false);
  const [importSuccess, setImportSuccess] = useState<boolean | null>(null);
  const [showConfirmReset, setShowConfirmReset] = useState(false);

  if (!isOpen) return null;

  const handleCopySave = () => {
    const saveStr = onExportSave();
    navigator.clipboard.writeText(saveStr);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleApplyImport = () => {
    if (!importText.trim()) return;
    const ok = onImportSave(importText.trim());
    setImportSuccess(ok);
    if (ok) {
      setTimeout(() => {
        setImportSuccess(null);
        setImportText('');
        onClose();
      }, 1200);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="w-full max-w-lg bg-[#0a0a0c] border border-[#d4af37]/40 rounded-xl p-6 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-white/5">
            <h3 className="text-lg font-serif italic text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#d4af37]" />
              <span>System Control Panel</span>
            </h3>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded bg-black/60 border border-white/10 hover:border-white/30 text-white/50 hover:text-white transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Sound Settings */}
          <div className="space-y-3">
            <h4 className="text-[10px] font-mono font-bold text-[#d4af37] uppercase tracking-[0.2em]">
              AUDIO & TELEMETRY SOUNDS
            </h4>

            <div className="flex items-center justify-between bg-black/50 p-3.5 rounded-lg border border-white/5">
              <div className="flex items-center gap-3">
                {settings.soundEnabled ? (
                  <Volume2 className="w-5 h-5 text-[#d4af37]" />
                ) : (
                  <VolumeX className="w-5 h-5 text-white/30" />
                )}
                <div>
                  <p className="text-xs font-serif italic text-white/90">Synthesizer Sound Effects</p>
                  <p className="text-[10px] text-white/40">Tactile tap & activation feedback</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
                className={`px-3 py-1 rounded text-[9px] font-mono font-bold transition-all ${
                  settings.soundEnabled
                    ? 'bg-[#d4af37] text-black'
                    : 'bg-black text-white/40 border border-white/10'
                }`}
              >
                {settings.soundEnabled ? 'ENABLED' : 'DISABLED'}
              </button>
            </div>

            {settings.soundEnabled && (
              <div className="bg-black/50 p-3.5 rounded-lg border border-white/5 space-y-1.5">
                <div className="flex justify-between text-[10px] font-mono text-white/50">
                  <span>VOLUME</span>
                  <span>{Math.round(settings.soundVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={settings.soundVolume}
                  onChange={e => onUpdateSettings({ soundVolume: parseFloat(e.target.value) })}
                  className="w-full accent-[#d4af37] cursor-pointer"
                />
              </div>
            )}
          </div>

          {/* Graphics Settings */}
          <div className="space-y-3">
            <h4 className="text-[10px] font-mono font-bold text-[#d4af37] uppercase tracking-[0.2em]">
              VISUAL ENGINE & PARTICLES
            </h4>

            <div className="bg-black/50 p-3.5 rounded-lg border border-white/5 flex items-center justify-between">
              <div>
                <p className="text-xs font-serif italic text-white/90">Particle Field Density</p>
                <p className="text-[10px] text-white/40">Ambient dark-matter floaters</p>
              </div>

              <div className="flex gap-1 bg-black p-1 rounded border border-white/10">
                {(['low', 'medium', 'high'] as const).map(d => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => onUpdateSettings({ particlesDensity: d })}
                    className={`px-2.5 py-1 rounded text-[9px] font-mono uppercase tracking-wider transition-all ${
                      settings.particlesDensity === d
                        ? 'bg-[#d4af37] text-black font-bold'
                        : 'text-white/40 hover:text-white'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Save Data Export/Import */}
          <div className="space-y-3 pt-2 border-t border-white/5">
            <h4 className="text-[10px] font-mono font-bold text-[#d4af37] uppercase tracking-[0.2em]">
              TIMELINE ENCRYPTION (SAVE DATA)
            </h4>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleCopySave}
                className="py-2 px-3 rounded bg-black border border-white/10 hover:border-[#d4af37]/50 text-white/80 text-[10px] font-mono uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Download className="w-3.5 h-3.5 text-[#d4af37]" />}
                <span>{copied ? 'COPIED' : 'EXPORT STRING'}</span>
              </button>

              <div className="relative">
                <input
                  type="text"
                  placeholder="Paste Save String..."
                  value={importText}
                  onChange={e => setImportText(e.target.value)}
                  className="w-full h-full bg-black border border-white/10 rounded px-3 text-[10px] font-mono text-white placeholder-white/20 focus:outline-none focus:border-[#d4af37]"
                />
              </div>
            </div>

            {importText.trim().length > 0 && (
              <button
                type="button"
                onClick={handleApplyImport}
                className="w-full py-1.5 rounded bg-[#d4af37] text-black font-mono font-bold text-[10px] uppercase tracking-wider flex items-center justify-center gap-2"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>IMPORT TIMELINE</span>
              </button>
            )}

            {importSuccess === true && (
              <p className="text-[10px] font-mono text-emerald-400 text-center uppercase tracking-wider">
                ✓ Timeline restored successfully.
              </p>
            )}
            {importSuccess === false && (
              <p className="text-[10px] font-mono text-rose-400 text-center uppercase tracking-wider">
                ✕ Invalid timeline save code.
              </p>
            )}
          </div>

          {/* Hard Reset */}
          <div className="pt-2 border-t border-white/5">
            {!showConfirmReset ? (
              <button
                type="button"
                onClick={() => setShowConfirmReset(true)}
                className="w-full py-2 rounded border border-rose-950/80 bg-rose-950/20 text-rose-400 hover:bg-rose-950/40 font-mono text-[10px] uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>PURGE ALL TIMELINE DATA</span>
              </button>
            ) : (
              <div className="p-4 bg-rose-950/40 border border-rose-800/60 rounded-lg space-y-3">
                <p className="text-[11px] text-rose-200 font-sans text-center">
                  Irreversibly erase all energy reserves, upgrades, and dark matter?
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowConfirmReset(false)}
                    className="flex-1 py-1.5 rounded bg-black border border-white/10 text-white/60 font-mono text-[9px] uppercase"
                  >
                    CANCEL
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowConfirmReset(false);
                      onHardReset();
                      onClose();
                    }}
                    className="flex-1 py-1.5 rounded bg-rose-700 text-white font-mono font-bold text-[9px] uppercase"
                  >
                    PURGE EVERYTHING
                  </button>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

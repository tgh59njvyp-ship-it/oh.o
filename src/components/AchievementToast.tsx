import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, CheckCircle2 } from 'lucide-react';
import { Achievement } from '../types';

interface AchievementToastProps {
  achievement: Achievement | null;
  onClose: () => void;
}

export const AchievementToast: React.FC<AchievementToastProps> = ({
  achievement,
  onClose,
}) => {
  return (
    <AnimatePresence>
      {achievement && (
        <motion.div
          initial={{ opacity: 0, y: 50, x: 20 }}
          animate={{ opacity: 1, y: 0, x: 0 }}
          exit={{ opacity: 0, y: 50, x: 20 }}
          onClick={onClose}
          className="fixed bottom-6 right-6 z-50 flex items-center gap-3.5 p-4 bg-slate-900/90 border-2 border-amber-400 rounded-2xl shadow-2xl backdrop-blur-xl cursor-pointer max-w-sm"
        >
          <div className="p-3 rounded-xl bg-amber-500 text-slate-950 font-black shadow-lg shadow-amber-500/30">
            <Trophy className="w-6 h-6" />
          </div>

          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5 text-[10px] font-black text-amber-400 uppercase tracking-widest">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>アチーブメント解除！</span>
            </div>
            <h4 className="font-extrabold text-white text-sm">{achievement.jpName}</h4>
            <p className="text-xs text-slate-300 line-clamp-1">{achievement.description}</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

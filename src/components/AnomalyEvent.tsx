import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles } from 'lucide-react';
import { Anomaly } from '../types';

interface AnomalyEventProps {
  anomaly: Anomaly | null;
  onTapAnomaly: (anomaly: Anomaly, e: React.MouseEvent) => void;
}

export const AnomalyEvent: React.FC<AnomalyEventProps> = ({
  anomaly,
  onTapAnomaly,
}) => {
  return (
    <AnimatePresence>
      {anomaly && (
        <motion.button
          key={anomaly.id}
          type="button"
          initial={{ scale: 0, opacity: 0, rotate: -45 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          exit={{ scale: 0, opacity: 0, rotate: 45 }}
          transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          onClick={e => onTapAnomaly(anomaly, e)}
          className="fixed z-40 p-3 rounded-full bg-gradient-to-tr from-amber-500 via-yellow-300 to-amber-200 shadow-[0_0_25px_rgba(251,191,36,0.9)] cursor-pointer border-2 border-white animate-bounce group"
          style={{
            left: `${anomaly.x}%`,
            top: `${anomaly.y}%`,
            transform: 'translate(-50%, -50%)',
          }}
        >
          <Sparkles className="w-6 h-6 text-slate-950 animate-spin group-hover:scale-125 transition-transform" />
          <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap bg-amber-950/90 text-amber-200 border border-amber-400 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest shadow-lg">
            TAP!
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  );
};

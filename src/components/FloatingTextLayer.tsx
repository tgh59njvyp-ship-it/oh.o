import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FloatingText } from '../types';

interface FloatingTextLayerProps {
  items: FloatingText[];
}

export const FloatingTextLayer: React.FC<FloatingTextLayerProps> = ({ items }) => {
  return (
    <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
      <AnimatePresence>
        {items.map(item => (
          <motion.div
            key={item.id}
            initial={{
              opacity: 1,
              scale: item.isCrit ? 1.6 : 1.0,
              x: item.x,
              y: item.y,
            }}
            animate={{
              opacity: 0,
              y: item.y - 110,
              scale: item.isCrit ? 2.1 : 1.2,
              x: item.x + (Math.random() - 0.5) * 40,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: item.isCrit ? 0.95 : 0.7, ease: 'easeOut' }}
            className={`absolute font-extrabold select-none tracking-wider ${
              item.isCrit
                ? 'text-yellow-300 drop-shadow-[0_0_12px_rgba(253,224,71,0.9)] text-2xl md:text-3xl z-40'
                : item.isFever
                ? 'text-rose-400 drop-shadow-[0_0_10px_rgba(244,63,94,0.8)] text-xl md:text-2xl'
                : 'text-cyan-300 drop-shadow-[0_0_8px_rgba(6,182,212,0.8)] text-lg md:text-xl'
            }`}
            style={{
              left: 0,
              top: 0,
              transform: 'translate(-50%, -50%)',
              color: item.color,
            }}
          >
            {item.text}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

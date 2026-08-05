import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
}

interface ParticleCanvasProps {
  isFever: boolean;
  density: 'low' | 'medium' | 'high';
  clickTrigger?: { x: number; y: number; isCrit: boolean; count: number } | null;
}

export const ParticleCanvas: React.FC<ParticleCanvasProps> = ({
  isFever,
  density,
  clickTrigger,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);

  // Spawn initial ambient particles
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    const baseCount = density === 'low' ? 25 : density === 'medium' ? 50 : 90;

    // Initialize background floating dust
    if (particlesRef.current.length === 0) {
      for (let i = 0; i < baseCount; i++) {
        particlesRef.current.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.5) * 0.4 - 0.2, // slightly upward
          size: Math.random() * 2.5 + 1,
          color: isFever ? '#f43f5e' : Math.random() > 0.5 ? '#06b6d4' : '#8b5cf6',
          alpha: Math.random() * 0.6 + 0.2,
          life: 0,
          maxLife: 99999, // infinite ambient
        });
      }
    }

    const colors = ['#06b6d4', '#a855f7', '#3b82f6', '#ec4899', '#34d399'];
    const feverColors = ['#f43f5e', '#fbbf24', '#a855f7', '#38bdf8', '#f472b6'];

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const particles = particlesRef.current;

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * (isFever ? 1.8 : 1.0);
        p.y += p.vy * (isFever ? 1.8 : 1.0);

        if (p.maxLife !== 99999) {
          p.life++;
          p.alpha = Math.max(0, 1 - p.life / p.maxLife);
        }

        // Screen wrap for ambient particles
        if (p.maxLife === 99999) {
          if (p.x < 0) p.x = canvas.width;
          if (p.x > canvas.width) p.x = 0;
          if (p.y < 0) p.y = canvas.height;
          if (p.y > canvas.height) p.y = 0;
        }

        // Render particle
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.shadowBlur = isFever ? 12 : 8;
        ctx.shadowColor = p.color;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Remove dead burst particles
        if (p.maxLife !== 99999 && p.life >= p.maxLife) {
          particles.splice(i, 1);
        }
      }

      // Limit particle array size
      if (particles.length > 250) {
        particles.splice(0, particles.length - 250);
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [isFever, density]);

  // Handle burst particles on click
  useEffect(() => {
    if (!clickTrigger) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const burstCount = clickTrigger.isCrit ? 24 : 12;
    const palette = isFever
      ? ['#f43f5e', '#fbbf24', '#f472b6', '#38bdf8']
      : clickTrigger.isCrit
      ? ['#fbbf24', '#f59e0b', '#fef08a']
      : ['#06b6d4', '#8b5cf6', '#a855f7', '#60a5fa'];

    for (let i = 0; i < burstCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * (clickTrigger.isCrit ? 6 : 3.5) + 1.5;
      particlesRef.current.push({
        x: clickTrigger.x,
        y: clickTrigger.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() * 3.5 + 1.5,
        color: palette[Math.floor(Math.random() * palette.length)],
        alpha: 1.0,
        life: 0,
        maxLife: Math.floor(Math.random() * 25) + 20,
      });
    }
  }, [clickTrigger, isFever]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
};

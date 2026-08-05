import React from 'react';
import * as Icons from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { GameStats } from '../types';
import { formatNumber, formatTime } from '../utils/formatters';

interface StatsPanelProps {
  stats: GameStats;
  currentEPS: number;
  currentEnergy: number;
}

export const StatsPanel: React.FC<StatsPanelProps> = ({
  stats,
  currentEPS,
  currentEnergy,
}) => {
  const playTimeSeconds = Math.floor((Date.now() - stats.gameStartTime) / 1000);

  // Format history data for chart
  const chartData = stats.historyEPS.map((point, index) => ({
    name: `${index * 5}s`,
    eps: point.eps,
  }));

  return (
    <div className="space-y-4">
      {/* Overview Stat Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="p-4 bg-black/40 rounded-xl border border-white/5 backdrop-blur-md space-y-1">
          <div className="flex items-center gap-1.5 text-[10px] text-white/40 font-mono font-bold uppercase tracking-wider">
            <Icons.Zap className="w-3.5 h-3.5 text-[#d4af37]" />
            <span>Cumulative Yield</span>
          </div>
          <p className="text-xl font-light font-mono text-[#d4af37]">
            {formatNumber(stats.totalEnergyEarned)}
          </p>
        </div>

        <div className="p-4 bg-black/40 rounded-xl border border-white/5 backdrop-blur-md space-y-1">
          <div className="flex items-center gap-1.5 text-[10px] text-white/40 font-mono font-bold uppercase tracking-wider">
            <Icons.MousePointer className="w-3.5 h-3.5 text-[#d4af37]" />
            <span>Total Taps</span>
          </div>
          <p className="text-xl font-light font-mono text-white">
            {stats.totalClicks.toLocaleString('ja-JP')}
          </p>
        </div>

        <div className="p-4 bg-black/40 rounded-xl border border-white/5 backdrop-blur-md space-y-1">
          <div className="flex items-center gap-1.5 text-[10px] text-white/40 font-mono font-bold uppercase tracking-wider">
            <Icons.Flame className="w-3.5 h-3.5 text-amber-500" />
            <span>Overcharges</span>
          </div>
          <p className="text-xl font-light font-mono text-amber-400">
            {stats.feverCount}
          </p>
        </div>

        <div className="p-4 bg-black/40 rounded-xl border border-white/5 backdrop-blur-md space-y-1">
          <div className="flex items-center gap-1.5 text-[10px] text-white/40 font-mono font-bold uppercase tracking-wider">
            <Icons.Clock className="w-3.5 h-3.5 text-white/60" />
            <span>Uptime</span>
          </div>
          <p className="text-lg font-light font-mono text-white/80">
            {formatTime(playTimeSeconds)}
          </p>
        </div>
      </div>

      {/* EPS History Chart */}
      <div className="p-5 bg-black/40 rounded-xl border border-white/5 backdrop-blur-md space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="font-serif italic text-white/90 text-sm flex items-center gap-2">
            <Icons.TrendingUp className="w-4 h-4 text-[#d4af37]" />
            <span>Energy Production Velocity (EPS History)</span>
          </h4>
          <span className="text-xs font-mono text-[#d4af37] font-bold">
            CURRENT: {formatNumber(currentEPS)} AE/s
          </span>
        </div>

        <div className="h-48 w-full pt-2">
          {chartData.length > 1 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="epsGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#d4af37" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#d4af37" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#555" fontSize={9} tickLine={false} />
                <YAxis stroke="#555" fontSize={9} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0a0a0c',
                    borderColor: 'rgba(212,175,55,0.4)',
                    borderRadius: '0.5rem',
                    fontSize: '11px',
                    color: '#e0e0e0',
                    fontFamily: 'monospace',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="eps"
                  stroke="#d4af37"
                  strokeWidth={1.5}
                  fillOpacity={1}
                  fill="url(#epsGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-[10px] uppercase tracking-widest text-white/30 font-mono">
              Collecting Telemetry Logs...
            </div>
          )}
        </div>
      </div>

      {/* Extended Statistics List */}
      <div className="p-4 bg-black/40 rounded-xl border border-white/5 backdrop-blur-md space-y-2 text-xs">
        <h4 className="font-serif italic text-white/80 pb-2 border-b border-white/5">
          Detailed Performance Audit
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-white/50 text-[11px]">
          <div className="flex justify-between py-1 border-b border-white/5 font-mono">
            <span>PEAK MULTI-COMBO:</span>
            <span className="text-[#d4af37] font-bold">x{stats.highestCombo}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-white/5 font-mono">
            <span>ANOMALIES HARVESTED:</span>
            <span className="text-white font-bold">{stats.anomaliesTapped}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-white/5 font-mono">
            <span>ASCENSIONS EXECUTED:</span>
            <span className="text-[#d4af37] font-bold">{stats.totalAscensions}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-white/5 font-mono">
            <span>CURRENT RESERVES:</span>
            <span className="text-[#d4af37] font-bold">{formatNumber(currentEnergy)} AE</span>
          </div>
        </div>
      </div>
    </div>
  );
};

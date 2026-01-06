import React from 'react';
import { PlayerState, RealmLevel } from '../types';
import { REALM_NAMES, getQiRequirement } from '../constants';
import { User, Heart, Zap, Shield, Swords, Coins } from 'lucide-react';

interface StatusPanelProps {
  player: PlayerState;
}

const StatusPanel: React.FC<StatusPanelProps> = ({ player }) => {
  const qiReq = getQiRequirement(player.realm);
  const qiPercentage = Math.min(100, (player.qi / qiReq) * 100);
  const hpPercentage = (player.stats.hp / player.stats.maxHp) * 100;

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 space-y-6">
      <div className="flex items-center space-x-4 mb-4">
        <div className="w-16 h-16 bg-gradient-to-br from-amber-600 to-amber-800 rounded-full flex items-center justify-center border-2 border-amber-400 shadow-[0_0_15px_rgba(251,191,36,0.3)]">
           <User className="text-white w-8 h-8" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-amber-500">{player.name}</h2>
          <div className="text-slate-300 text-sm font-cinzel">{REALM_NAMES[player.realm]}</div>
        </div>
      </div>

      {/* Resources */}
      <div className="space-y-4">
        {/* HP */}
        <div>
          <div className="flex justify-between text-xs mb-1 text-slate-400">
            <span className="flex items-center gap-1"><Heart size={12} /> Vitality</span>
            <span>{player.stats.hp} / {player.stats.maxHp}</span>
          </div>
          <div className="h-2 bg-slate-900 rounded-full overflow-hidden">
            <div 
              className="h-full bg-red-600 transition-all duration-500 ease-out"
              style={{ width: `${hpPercentage}%` }}
            />
          </div>
        </div>

        {/* QI */}
        <div>
          <div className="flex justify-between text-xs mb-1 text-slate-400">
            <span className="flex items-center gap-1"><Zap size={12} /> Qi Essence</span>
            <span>{Math.floor(player.qi)} / {qiReq === Infinity ? '∞' : qiReq}</span>
          </div>
          <div className="h-2 bg-slate-900 rounded-full overflow-hidden">
            <div 
              className="h-full bg-cyan-500 transition-all duration-300 ease-out shadow-[0_0_10px_rgba(6,182,212,0.5)]"
              style={{ width: `${qiPercentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-700">
        <div className="flex items-center gap-2 text-slate-300">
          <Swords size={16} className="text-red-400" />
          <span className="text-sm">ATK: {player.stats.attack}</span>
        </div>
        <div className="flex items-center gap-2 text-slate-300">
          <Shield size={16} className="text-blue-400" />
          <span className="text-sm">DEF: {player.stats.defense}</span>
        </div>
        <div className="flex items-center gap-2 text-slate-300 col-span-2">
          <Coins size={16} className="text-yellow-400" />
          <span className="text-sm">Spirit Stones: {player.spiritStones}</span>
        </div>
      </div>
    </div>
  );
};

export default StatusPanel;
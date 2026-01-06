import React, { useState, useEffect, useCallback } from 'react';
import { PlayerState, RealmLevel, LogEntry, PlayerStats } from './types';
import { INITIAL_PLAYER_STATE, getQiRequirement, REALM_NAMES, getBaseStatsForRealm } from './constants';
import StatusPanel from './components/StatusPanel';
import GameLog from './components/GameLog';
import { generateBreakthroughStory, generateEncounter, generateInsight } from './services/geminiService';
import { Flame, Mountain, Brain, Sparkles, Sword } from 'lucide-react';

export default function App() {
  const [player, setPlayer] = useState<PlayerState>(INITIAL_PLAYER_STATE);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isMeditating, setIsMeditating] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false); // For async Gemini calls

  const addLog = useCallback((message: string, type: LogEntry['type'] = 'info') => {
    const newLog: LogEntry = {
      id: Math.random().toString(36).substr(2, 9),
      message,
      type,
      timestamp: Date.now()
    };
    setLogs(prev => [...prev.slice(-49), newLog]);
  }, []);

  // Initialize game
  useEffect(() => {
    addLog("Welcome, cultivator. Your path to immortality begins now.", "story");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Meditation Loop
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isMeditating) {
      interval = setInterval(() => {
        setPlayer(prev => {
          const qiReq = getQiRequirement(prev.realm);
          // If Qi full, stop meditating or just cap it
          if (prev.qi >= qiReq) return prev; 
          
          const gain = 1 + (prev.realm * 0.5);
          return {
            ...prev,
            qi: Math.min(qiReq, prev.qi + gain)
          };
        });
      }, 100); // Fast tick for smooth bar
    }
    return () => clearInterval(interval);
  }, [isMeditating]);

  // Actions
  const handleMeditateToggle = () => {
    setIsMeditating(!isMeditating);
    if (!isMeditating) addLog("You sit in lotus position and gather Qi.", "info");
    else addLog("You stop meditating.", "info");
  };

  const handleBreakthrough = async () => {
    if (isProcessing) return;
    const req = getQiRequirement(player.realm);
    
    if (player.qi < req) {
      addLog(`Insufficient Qi! Need ${req - Math.floor(player.qi)} more.`, "danger");
      return;
    }

    setIsMeditating(false);
    setIsProcessing(true);
    addLog("You attempt to challenge the heavens...", "story");

    // Simulation logic
    const successChance = 0.7; // 70% base chance
    const success = Math.random() < successChance;

    // Call Gemini for flavor
    const story = await generateBreakthroughStory(player.realm, success);
    addLog(story, success ? "story" : "danger");

    if (success) {
      const newRealm = player.realm + 1;
      const newStats = getBaseStatsForRealm(newRealm);
      setPlayer(prev => ({
        ...prev,
        realm: newRealm,
        qi: 0,
        maxQi: getQiRequirement(newRealm),
        stats: { ...newStats } // Heal and boost
      }));
      addLog(`You have advanced to the ${REALM_NAMES[newRealm]} realm!`, "gain");
    } else {
      setPlayer(prev => ({
        ...prev,
        qi: 0, // Lose Qi on fail
        stats: { ...prev.stats, hp: Math.floor(prev.stats.hp * 0.5) } // Lose HP
      }));
      addLog("The tribulation failed! You lost your Qi and suffered internal injuries.", "combat");
    }
    setIsProcessing(false);
  };

  const handleExplore = async () => {
    if (isProcessing) return;
    if (player.stats.hp < 20) {
      addLog("You are too weak to explore. Meditate or heal first.", "danger");
      return;
    }

    setIsMeditating(false);
    setIsProcessing(true);
    addLog("Exploring the wilderness...", "info");

    const encounter = await generateEncounter(player.realm);
    addLog(`Encounter: ${encounter.enemyName}. ${encounter.description}`, "combat");

    if (encounter.win) {
      const stoneGain = Math.floor(Math.random() * 10 * (player.realm + 1));
      addLog(`Victory! You defeated the ${encounter.enemyName} and found ${stoneGain} Spirit Stones.`, "gain");
      addLog(`You took ${encounter.damage} damage.`, "combat");
      
      setPlayer(prev => ({
        ...prev,
        spiritStones: prev.spiritStones + stoneGain,
        stats: {
          ...prev.stats,
          hp: Math.max(0, prev.stats.hp - encounter.damage)
        }
      }));
    } else {
      addLog(`Defeat! The ${encounter.enemyName} was too strong. You fled with injuries.`, "danger");
      setPlayer(prev => ({
        ...prev,
        stats: {
          ...prev.stats,
          hp: Math.max(1, prev.stats.hp - encounter.damage * 1.5)
        }
      }));
    }
    setIsProcessing(false);
  };

  const handleHeal = () => {
    const cost = 10 * (player.realm + 1);
    if (player.spiritStones >= cost && player.stats.hp < player.stats.maxHp) {
      setPlayer(prev => ({
        ...prev,
        spiritStones: prev.spiritStones - cost,
        stats: { ...prev.stats, hp: prev.stats.maxHp }
      }));
      addLog("You consumed a healing pill.", "gain");
    } else if (player.stats.hp >= player.stats.maxHp) {
      addLog("You are already healthy.", "info");
    } else {
      addLog(`Not enough stones. Need ${cost}.`, "danger");
    }
  };

  const handleInsight = async () => {
    if (isProcessing) return;
    setIsProcessing(true);
    const text = await generateInsight(player.realm);
    addLog(`Daoist Sage says: "${text}"`, "story");
    // Small Qi boost for wisdom
    const boost = 50 * (player.realm + 1);
    setPlayer(prev => ({ ...prev, qi: Math.min(getQiRequirement(prev.realm), prev.qi + boost) }));
    addLog(`The insight grants you ${boost} Qi.`, "gain");
    setIsProcessing(false);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 font-serif p-4 md:p-8 flex items-center justify-center">
      <div className="max-w-6xl w-full grid grid-cols-1 md:grid-cols-12 gap-6 h-[90vh]">
        
        {/* Left Column: Stats */}
        <div className="md:col-span-4 flex flex-col gap-4">
           <div className="text-center mb-2">
             <h1 className="text-3xl font-bold text-amber-500 tracking-wider">修仙</h1>
             <p className="text-slate-500 text-sm tracking-widest uppercase">Daoist Ascension</p>
           </div>
           <StatusPanel player={player} />
           
           {/* Controls */}
           <div className="bg-slate-800 border border-slate-700 rounded-lg p-4 grid grid-cols-2 gap-3">
              <button 
                onClick={handleMeditateToggle}
                className={`flex flex-col items-center justify-center p-4 rounded border transition-all ${isMeditating ? 'bg-cyan-900/50 border-cyan-500 text-cyan-400 animate-pulse' : 'bg-slate-700 border-slate-600 hover:bg-slate-600'}`}
              >
                <Flame className="mb-2" />
                <span>{isMeditating ? "Meditating..." : "Meditate"}</span>
              </button>

              <button 
                onClick={handleBreakthrough}
                disabled={isProcessing || player.qi < getQiRequirement(player.realm)}
                className={`flex flex-col items-center justify-center p-4 rounded border transition-all ${
                  player.qi >= getQiRequirement(player.realm) 
                    ? 'bg-amber-900/50 border-amber-500 text-amber-400 hover:bg-amber-900/80 cursor-pointer shadow-[0_0_15px_rgba(245,158,11,0.2)]' 
                    : 'bg-slate-800 border-slate-700 text-slate-600 cursor-not-allowed'
                }`}
              >
                <Sparkles className="mb-2" />
                <span>Breakthrough</span>
              </button>

              <button 
                onClick={handleExplore}
                disabled={isProcessing}
                className="flex flex-col items-center justify-center p-4 rounded border bg-slate-700 border-slate-600 hover:bg-red-900/30 hover:border-red-500 hover:text-red-400 transition-all"
              >
                <Sword className="mb-2" />
                <span>Explore</span>
              </button>

              <button 
                 onClick={handleHeal}
                 className="flex flex-col items-center justify-center p-4 rounded border bg-slate-700 border-slate-600 hover:bg-green-900/30 hover:border-green-500 hover:text-green-400 transition-all"
              >
                <Mountain className="mb-2" />
                <span>Heal (Cost)</span>
              </button>
           </div>
           
           <button 
              onClick={handleInsight}
              disabled={isProcessing}
              className="mt-2 w-full py-3 rounded border border-purple-500/50 text-purple-400 hover:bg-purple-900/20 flex items-center justify-center gap-2 transition-all"
           >
              <Brain size={18} /> Seek Enlightenment
           </button>
        </div>

        {/* Right Column: Logs / Visuals */}
        <div className="md:col-span-8 h-full">
          <GameLog logs={logs} />
        </div>

      </div>
    </div>
  );
}
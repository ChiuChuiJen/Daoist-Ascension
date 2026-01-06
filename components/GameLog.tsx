import React, { useRef, useEffect } from 'react';
import { LogEntry } from '../types';

interface GameLogProps {
  logs: LogEntry[];
}

const GameLog: React.FC<GameLogProps> = ({ logs }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  const getColor = (type: LogEntry['type']) => {
    switch (type) {
      case 'combat': return 'text-red-400';
      case 'gain': return 'text-emerald-400';
      case 'danger': return 'text-orange-500 font-bold';
      case 'story': return 'text-purple-300 italic';
      default: return 'text-slate-300';
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 border border-slate-700 rounded-lg overflow-hidden">
      <div className="p-3 bg-slate-800 border-b border-slate-700 font-bold text-slate-200">
        Destiny Log
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-2 scroll-bar-hide">
        {logs.length === 0 && <span className="text-slate-600">Your journey begins...</span>}
        {logs.map((log) => (
          <div key={log.id} className={`text-sm ${getColor(log.type)}`}>
            <span className="opacity-50 text-xs mr-2">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
            {log.message}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
};

export default GameLog;
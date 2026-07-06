import React from 'react';
import { PlayerState, Character } from '../types';
import { ArrowLeft, ArrowRight, ArrowUp, Zap, Sparkles, Swords } from 'lucide-react';
import { motion } from 'motion/react';

interface GameControlsProps {
  player: PlayerState;
  character: Character;
  onPressAction: (action: 'left' | 'right' | 'jump' | 'attack' | 'special' | 'summon', isPressed: boolean) => void;
}

export default function GameControls({ player, character, onPressAction }: GameControlsProps) {
  const isSpecialReady = player.energy >= 50;
  const isSummonReady = player.summonCharge >= player.maxSummonCharge;

  return (
    <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end gap-4 pointer-events-none z-10 select-none" id="touch-controls-panel">
      {/* Directional Pad */}
      <div className="flex gap-2 pointer-events-auto" id="d-pad">
        <button
          onTouchStart={() => onPressAction('left', true)}
          onTouchEnd={() => onPressAction('left', false)}
          onMouseDown={() => onPressAction('left', true)}
          onMouseUp={() => onPressAction('left', false)}
          onMouseLeave={() => onPressAction('left', false)}
          className="w-14 h-14 rounded-xl bg-slate-950/80 border border-slate-800 hover:bg-slate-900 flex items-center justify-center text-white cursor-pointer active:scale-90 select-none"
          id="btn-ctrl-left"
        >
          <ArrowLeft size={24} />
        </button>

        <button
          onTouchStart={() => onPressAction('right', true)}
          onTouchEnd={() => onPressAction('right', false)}
          onMouseDown={() => onPressAction('right', true)}
          onMouseUp={() => onPressAction('right', false)}
          onMouseLeave={() => onPressAction('right', false)}
          className="w-14 h-14 rounded-xl bg-slate-950/80 border border-slate-800 hover:bg-slate-900 flex items-center justify-center text-white cursor-pointer active:scale-90 select-none"
          id="btn-ctrl-right"
        >
          <ArrowRight size={24} />
        </button>
      </div>

      {/* Action Buttons Pad */}
      <div className="flex gap-2 pointer-events-auto items-end" id="actions-pad">
        {/* Summon Help (flashes when charged) */}
        <button
          onTouchStart={() => onPressAction('summon', true)}
          onTouchEnd={() => onPressAction('summon', false)}
          onMouseDown={() => onPressAction('summon', true)}
          onMouseUp={() => onPressAction('summon', false)}
          className={`w-14 h-14 rounded-xl border flex flex-col items-center justify-center text-white cursor-pointer select-none relative ${
            isSummonReady
              ? 'animate-pulse'
              : 'opacity-50'
          }`}
          style={{
            backgroundColor: isSummonReady ? `${character.color}30` : '#020617bb',
            borderColor: isSummonReady ? character.color : '#334155'
          }}
          id="btn-ctrl-summon"
        >
          <Sparkles size={20} style={{ color: isSummonReady ? character.color : '#94a3b8' }} />
          <span className="text-[8px] font-mono tracking-tighter mt-0.5">SUMMON</span>
          {isSummonReady && (
            <span className="absolute -top-1.5 -right-1.5 px-1 bg-pink-500 text-[8px] text-white font-extrabold rounded-full font-mono">
              READY
            </span>
          )}
        </button>

        {/* Special Attack (requires 50% Energy) */}
        <button
          onTouchStart={() => onPressAction('special', true)}
          onTouchEnd={() => onPressAction('special', false)}
          onMouseDown={() => onPressAction('special', true)}
          onMouseUp={() => onPressAction('special', false)}
          className={`w-14 h-14 rounded-xl border flex flex-col items-center justify-center text-white cursor-pointer select-none relative ${
            isSpecialReady ? 'border-amber-500/80' : 'opacity-50'
          }`}
          style={{
            backgroundColor: isSpecialReady ? '#f59e0b15' : '#020617bb',
            borderColor: isSpecialReady ? '#f59e0b' : '#334155'
          }}
          id="btn-ctrl-special"
        >
          <Zap size={20} className={isSpecialReady ? 'text-amber-400' : 'text-slate-400'} />
          <span className="text-[8px] font-mono tracking-tighter mt-0.5">SPECIAL</span>
        </button>

        {/* Normal Jump (Leap) */}
        <button
          onTouchStart={() => onPressAction('jump', true)}
          onTouchEnd={() => onPressAction('jump', false)}
          onMouseDown={() => onPressAction('jump', true)}
          onMouseUp={() => onPressAction('jump', false)}
          className="w-14 h-14 rounded-xl bg-slate-950/80 border border-slate-800 hover:bg-slate-900 flex flex-col items-center justify-center text-white cursor-pointer active:scale-90 select-none"
          id="btn-ctrl-jump"
        >
          <ArrowUp size={22} />
          <span className="text-[8px] font-mono tracking-tighter mt-0.5">JUMP</span>
        </button>

        {/* Normal Attack (Slash / projectile) */}
        <button
          onTouchStart={() => onPressAction('attack', true)}
          onTouchEnd={() => onPressAction('attack', false)}
          onMouseDown={() => onPressAction('attack', true)}
          onMouseUp={() => onPressAction('attack', false)}
          className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-slate-950 to-slate-900 border border-slate-700/80 hover:from-slate-900 hover:to-slate-800 flex flex-col items-center justify-center text-white cursor-pointer active:scale-95 shadow-lg select-none"
          style={{
            borderColor: character.color,
            boxShadow: `0 4px 15px ${character.color}20`
          }}
          id="btn-ctrl-attack"
        >
          <Swords size={26} style={{ color: character.color }} />
          <span className="text-[9px] font-mono tracking-wider font-extrabold mt-0.5" style={{ color: character.color }}>ATTACK</span>
        </button>
      </div>
    </div>
  );
}

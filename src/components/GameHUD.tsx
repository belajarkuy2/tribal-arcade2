import React from 'react';
import { PlayerState, Character, Stage } from '../types';
import { Heart, Zap, Sparkles, Trophy, Award, Shield, Keyboard, ShieldAlert, Volume2, VolumeX } from 'lucide-react';
import { motion } from 'motion/react';

interface GameHUDProps {
  player: PlayerState;
  character: Character;
  stage: Stage;
  isMuted: boolean;
  onToggleMute: () => void;
}

export default function GameHUD({ player, character, stage, isMuted, onToggleMute }: GameHUDProps) {
  // Safe helper to render lives icons
  const renderLives = () => {
    const livesArray = [];
    for (let i = 0; i < Math.max(0, player.lives); i++) {
      livesArray.push(
        <Heart
          key={i}
          size={16}
          className="text-red-500 fill-red-500 animate-pulse shrink-0"
          id={`hud-life-heart-${i}`}
        />
      );
    }
    return livesArray;
  };

  const isSummonReady = player.summonCharge >= player.maxSummonCharge;

  return (
    <div className="absolute top-0 left-0 right-0 p-4 flex flex-col gap-3 pointer-events-none z-10 select-none" id="game-hud-overlay">
      {/* Top Bar: Stats, Score, Level Info */}
      <div className="flex justify-between items-start gap-4">
        {/* Left Side: Player Health, Energy & Summon Charge */}
        <div className="flex flex-col gap-2 bg-slate-950/85 backdrop-blur-md rounded-2xl border border-slate-800/80 p-3 md:p-4 w-64 md:w-72 shadow-lg pointer-events-auto" id="hud-left-panel">
          {/* Header Name & Lives */}
          <div className="flex justify-between items-center pb-2 border-b border-slate-900">
            <span className="font-bold text-sm text-gray-100 flex items-center gap-1.5 font-mono">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: character.color }} />
              {character.name.split(' ')[0]}
            </span>
            <div className="flex items-center gap-1" id="hud-lives-container">
              {renderLives()}
              {player.lives <= 0 && <span className="text-xs text-red-500 uppercase font-mono font-bold">DEAD</span>}
            </div>
          </div>

          {/* Health Bar (HP) */}
          <div className="flex flex-col gap-1">
            <div className="flex justify-between items-center text-[10px] font-mono text-gray-400">
              <span className="flex items-center gap-1"><Heart size={10} className="text-red-500" /> HEALTH</span>
              <span>{Math.round(player.hp)} / {player.maxHp}</span>
            </div>
            <div className="h-3 bg-slate-900 rounded-full overflow-hidden border border-slate-800 flex">
              <div
                className="h-full bg-gradient-to-r from-red-500 to-rose-600 transition-all duration-75"
                style={{ width: `${Math.max(0, (player.hp / player.maxHp) * 100)}%` }}
              />
            </div>
          </div>

          {/* Special Energy Bar (Mana) */}
          <div className="flex flex-col gap-1">
            <div className="flex justify-between items-center text-[10px] font-mono text-gray-400">
              <span className="flex items-center gap-1"><Zap size={10} className="text-amber-400" /> SPECIAL ENERGY (COOLDOWN)</span>
              <span>{Math.round(player.energy)}%</span>
            </div>
            <div className="h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800 flex">
              <div
                className="h-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-150"
                style={{ width: `${player.energy}%` }}
              />
            </div>
          </div>

          {/* Summon Charge Progress */}
          <div className="flex flex-col gap-1 mt-0.5">
            <div className="flex justify-between items-center text-[10px] font-mono text-gray-400">
              <span className="flex items-center gap-1"><Sparkles size={10} className="text-pink-400" /> TRIBAL SUMMON CHARGE</span>
              <span style={{ color: isSummonReady ? character.color : undefined }} className={isSummonReady ? 'font-bold animate-bounce' : ''}>
                {isSummonReady ? 'READY (L / C)' : `${Math.round((player.summonCharge / player.maxSummonCharge) * 100)}%`}
              </span>
            </div>
            <div className="h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800 flex">
              <div
                className="h-full bg-gradient-to-r transition-all duration-150"
                style={{
                  width: `${(player.summonCharge / player.maxSummonCharge) * 100}%`,
                  backgroundImage: `linear-gradient(to right, ${character.color}, ${character.accentColor})`
                }}
              />
            </div>
          </div>
        </div>

        {/* Center/Right Side: Current Stage & Score */}
        <div className="flex flex-col gap-2 items-end pointer-events-auto" id="hud-right-panel">
          {/* Stage Badge */}
          <div className="flex items-center gap-2 bg-slate-950/85 backdrop-blur-md border border-slate-800/80 px-3.5 py-1.5 rounded-full shadow-md text-white">
            <Award size={14} className="text-purple-400" />
            <span className="text-xs font-mono tracking-widest uppercase text-gray-300">
              Stage {stage.num}: <span className="font-bold text-white">{stage.name}</span>
            </span>
          </div>

          {/* Score Display */}
          <div className="flex items-center gap-2 bg-slate-950/85 backdrop-blur-md border border-slate-800/80 px-4 py-2 rounded-2xl shadow-md text-white">
            <Trophy size={14} className="text-amber-400" />
            <div className="flex flex-col items-end">
              <span className="text-[9px] text-slate-500 font-mono tracking-wider">SCORE</span>
              <span className="text-sm font-bold font-mono tracking-widest text-amber-300">{player.score.toLocaleString()}</span>
            </div>
          </div>

          {/* Mute and Control Overlay Trigger */}
          <div className="flex gap-2">
            <button
              id="hud-mute-btn"
              onClick={onToggleMute}
              className="p-2 rounded-xl bg-slate-950/85 backdrop-blur-md border border-slate-800 hover:bg-slate-900 cursor-pointer text-gray-300 pointer-events-auto"
              title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
            >
              {isMuted ? <VolumeX size={14} className="text-red-400" /> : <Volume2 size={14} className="text-emerald-400" />}
            </button>
            <div className="group relative">
              <button
                id="hud-controls-help-btn"
                className="p-2 rounded-xl bg-slate-950/85 backdrop-blur-md border border-slate-800 hover:bg-slate-900 cursor-pointer text-gray-300 pointer-events-auto"
              >
                <Keyboard size={14} />
              </button>
              {/* Keyboard legend hover card */}
              <div className="absolute right-0 top-10 w-64 p-3 bg-slate-950/95 border border-slate-800 rounded-xl shadow-xl opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none flex flex-col gap-2 z-50 text-xs">
                <span className="font-bold border-b border-slate-900 pb-1 text-slate-300">Keyboard Controls</span>
                <div className="grid grid-cols-2 gap-y-1.5 font-mono text-[11px] text-gray-400">
                  <span className="font-bold text-white">A / D</span> <span>Move Left / Right</span>
                  <span className="font-bold text-white">W / SPACE</span> <span>Jump / Leap</span>
                  <span className="font-bold text-white">J / Z</span> <span>Normal Attack</span>
                  <span className="font-bold text-white">K / X</span> <span>Special (50% Energy)</span>
                  <span className="font-bold text-white">L / C</span> <span>Summon Tribe Helpers</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

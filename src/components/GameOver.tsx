import React from 'react';
import { PlayerState, Character } from '../types';
import { RotateCcw, Trophy, Skull } from 'lucide-react';
import { motion } from 'motion/react';
import { sound } from '../utils/sound';

interface GameOverProps {
  player: PlayerState;
  character: Character;
  onRestart: () => void;
}

export default function GameOver({ player, character, onRestart }: GameOverProps) {
  const triggerRestart = () => {
    sound.playSummon();
    onRestart();
  };

  return (
    <div className="flex items-center justify-center min-h-[70vh] w-full p-4 md:p-8 text-white select-none" id="game-over-screen">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-slate-950 border-2 border-red-900/60 rounded-2xl p-6 md:p-8 text-center relative overflow-hidden shadow-2xl flex flex-col gap-6"
        id="game-over-container"
      >
        {/* Glow */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full bg-red-900/20 blur-[80px]" />

        {/* Melancholy Icon */}
        <div className="mx-auto w-16 h-16 rounded-full bg-red-950/40 border border-red-500/30 flex items-center justify-center text-red-500 mb-2 animate-bounce">
          <Skull size={32} />
        </div>

        <div>
          <span className="text-xs uppercase font-extrabold tracking-widest text-red-500 font-mono">Mission Failed</span>
          <h1 className="text-4xl font-extrabold mt-1 tracking-tight" id="game-over-title">
            Game Over
          </h1>
          <p className="text-gray-400 text-sm mt-1.5 leading-relaxed">
            Your journey was cut short by the shadow forces. The seal remains open...
          </p>
        </div>

        {/* Score Panel */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col gap-1 items-center justify-center font-mono" id="game-over-score-panel">
          <span className="text-slate-500 text-xs">FINAL SCORE RECORDED</span>
          <span className="text-2xl font-black text-amber-400 flex items-center gap-2">
            <Trophy size={20} />
            {player.score.toLocaleString()}
          </span>
        </div>

        {/* Character Info */}
        <div className="text-xs text-gray-500 font-mono">
          Hero: <span className="font-bold text-slate-300" style={{ color: character.color }}>{character.name}</span> &mdash; Stage {player.stageNum}
        </div>

        {/* Action Button */}
        <div className="mt-2" id="game-over-action">
          <motion.button
            id="btn-game-over-restart"
            onClick={triggerRestart}
            className="w-full px-6 py-3.5 bg-gradient-to-r from-red-600 to-amber-700 hover:from-red-500 hover:to-amber-600 rounded-xl font-bold uppercase tracking-wider text-white flex items-center justify-center gap-2 cursor-pointer shadow-[0_4px_20px_rgba(220,38,38,0.15)] border border-white/10"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            <RotateCcw size={18} />
            Try Again
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}

import React from 'react';
import { PlayerState, Character, Stage } from '../types';
import { Trophy, ArrowRight, Heart, Star } from 'lucide-react';
import { motion } from 'motion/react';
import { sound } from '../utils/sound';

interface StageClearProps {
  player: PlayerState;
  character: Character;
  stage: Stage;
  nextStage: Stage | null;
  onNext: () => void;
}

export default function StageClear({ player, character, stage, nextStage, onNext }: StageClearProps) {
  const triggerNext = () => {
    sound.playSummon();
    onNext();
  };

  return (
    <div className="flex items-center justify-center min-h-[70vh] w-full p-4 md:p-8 text-white select-none" id="stage-clear-screen">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-xl bg-slate-950/95 border-2 rounded-2xl p-6 md:p-8 text-center relative overflow-hidden shadow-2xl flex flex-col gap-6"
        style={{ borderColor: `${character.color}40` }}
        id="stage-clear-container"
      >
        {/* Glow */}
        <div
          className="absolute -top-24 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full blur-[80px] opacity-20"
          style={{ backgroundColor: character.color }}
        />

        {/* Celebratory Icon */}
        <div className="mx-auto w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/40 flex items-center justify-center text-amber-400 mb-2">
          <Star size={32} className="animate-spin" style={{ animationDuration: '6s' }} />
        </div>

        <div>
          <span className="text-xs uppercase font-extrabold tracking-widest text-emerald-400 font-mono">Stage Completed!</span>
          <h1 className="text-4xl font-extrabold mt-1 tracking-tight" id="stage-clear-title">
            {stage.name} cleared
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            You successfully defeated <span style={{ color: stage.bossColor }} className="font-bold">{stage.bossName}</span>!
          </p>
        </div>

        {/* Stats Summary Panel */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 grid grid-cols-2 gap-4 font-mono text-sm text-left" id="stage-clear-stats">
          <div className="flex flex-col gap-1">
            <span className="text-slate-500 text-xs">TOTAL SCORE</span>
            <span className="text-xl font-bold text-amber-300 flex items-center gap-1.5">
              <Trophy size={16} />
              {player.score.toLocaleString()}
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-slate-500 text-xs">LIVES REMAINING</span>
            <span className="text-xl font-bold text-red-400 flex items-center gap-1.5">
              <Heart size={16} className="fill-red-500/20" />
              {player.lives} / 3
            </span>
          </div>

          <div className="col-span-2 flex items-center justify-between border-t border-slate-800 pt-3 mt-1 text-xs">
            <span className="text-slate-500">HERO</span>
            <span className="font-bold text-slate-200" style={{ color: character.color }}>{character.name}</span>
          </div>
        </div>

        {/* Narrative / Lore continuation info */}
        {nextStage ? (
          <div className="text-xs text-gray-400 italic bg-slate-900/50 rounded-lg p-3 border border-slate-800/60 leading-relaxed text-center">
            The dark energy leads towards the <span className="font-bold text-white">{nextStage.name}</span>. Brace yourself for the next encounter!
          </div>
        ) : (
          <div className="text-xs text-gray-400 italic bg-slate-900/50 rounded-lg p-3 border border-slate-800/60 leading-relaxed text-center">
            The seal has been found. Face the final source of corruption!
          </div>
        )}

        {/* Next Action Button */}
        <div className="mt-4" id="stage-clear-action">
          <motion.button
            id="btn-stage-clear-next"
            onClick={triggerNext}
            style={{
              background: `linear-gradient(135deg, ${character.color}, ${character.accentColor})`,
              boxShadow: `0 4px 15px ${character.color}25`
            }}
            className="w-full px-6 py-3.5 rounded-xl font-bold uppercase tracking-wider text-white flex items-center justify-center gap-2 cursor-pointer border border-white/10"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            {nextStage ? `Enter ${nextStage.name}` : 'Proceed to Victory'}
            <ArrowRight size={18} />
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}

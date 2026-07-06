import React, { useState } from 'react';
import { PlayerState, Character } from '../types';
import { Trophy, Home, Star, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { sound } from '../utils/sound';

interface VictoryScreenProps {
  player: PlayerState;
  character: Character;
  onHome: () => void;
}

export default function VictoryScreen({ player, character, onHome }: VictoryScreenProps) {
  const [currentParagraph, setCurrentParagraph] = useState(0);

  const handleNext = () => {
    sound.playHit();
    if (currentParagraph < character.ending.length - 1) {
      setCurrentParagraph(prev => prev + 1);
    }
  };

  const handleHomeClick = () => {
    sound.playSummon();
    onHome();
  };

  return (
    <div className="flex items-center justify-center min-h-[80vh] w-full p-4 md:p-8 text-white select-none" id="victory-screen">
      <div className="relative w-full max-w-2xl bg-slate-950/95 rounded-2xl border-2 p-6 md:p-10 text-white shadow-2xl flex flex-col justify-between overflow-hidden"
        style={{ borderColor: character.color }}
        id="victory-container"
      >
        {/* Glow behind container */}
        <div
          className="absolute -top-32 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full blur-[100px] opacity-25"
          style={{ backgroundColor: character.color }}
        />

        {/* Floating star particles */}
        <div className="absolute inset-0 pointer-events-none opacity-20">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 rounded-full bg-white animate-ping"
              style={{
                top: `${Math.random() * 80}%`,
                left: `${Math.random() * 80}%`,
                animationDelay: `${i * 0.4}s`,
                animationDuration: `${1.5 + Math.random() * 2}s`
              }}
            />
          ))}
        </div>

        {/* Title Block */}
        <div className="text-center flex flex-col items-center gap-1.5 border-b border-slate-900 pb-5 mb-5">
          <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/40 flex items-center justify-center text-amber-400 mb-1">
            <Sparkles size={24} className="animate-spin" style={{ animationDuration: '4s' }} />
          </div>
          <span className="text-[10px] uppercase font-bold tracking-widest text-amber-400 font-mono">The Chronicles of Ancient Tribes</span>
          <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tight" id="victory-headline">
            Campaign Victory!
          </h1>
          <p className="text-gray-400 text-xs">
            You have successfully sealed the Cosmic Rift as <span style={{ color: character.color }} className="font-bold">{character.name}</span>!
          </p>
        </div>

        {/* Scroll Story Box */}
        <div className="min-h-[150px] py-4 flex items-center justify-center text-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentParagraph}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="text-gray-200 text-base md:text-lg leading-relaxed max-w-lg mx-auto"
            >
              {character.ending[currentParagraph]}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Narrative progress bar */}
        <div className="flex gap-2 justify-center my-6">
          {character.ending.map((_, idx) => (
            <button
              key={idx}
              onClick={() => { sound.playHit(); setCurrentParagraph(idx); }}
              className="h-1.5 rounded-full transition-all cursor-pointer"
              style={{
                width: idx === currentParagraph ? '24px' : '8px',
                backgroundColor: idx === currentParagraph ? character.color : '#334155'
              }}
            />
          ))}
        </div>

        {/* Score & Finish Row */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-4 pt-4 border-t border-slate-900">
          <div className="flex items-center gap-3 bg-slate-900 px-4 py-2 rounded-xl border border-slate-800" id="victory-score">
            <Trophy size={18} className="text-amber-400" />
            <div className="flex flex-col">
              <span className="text-[9px] text-slate-500 font-mono tracking-wider">TOTAL VICTORY SCORE</span>
              <span className="text-base font-bold font-mono text-amber-300">{player.score.toLocaleString()}</span>
            </div>
          </div>

          <div className="flex gap-3 w-full sm:w-auto justify-end">
            {currentParagraph < character.ending.length - 1 ? (
              <motion.button
                id="btn-victory-next-story"
                onClick={handleNext}
                className="px-5 py-2.5 rounded-xl text-sm font-bold bg-slate-900 border border-slate-800 text-white cursor-pointer w-full sm:w-auto text-center"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Next Legend
              </motion.button>
            ) : (
              <motion.button
                id="btn-victory-home"
                onClick={handleHomeClick}
                style={{
                  background: `linear-gradient(135deg, ${character.color}, ${character.accentColor})`,
                  boxShadow: `0 4px 15px ${character.color}20`
                }}
                className="px-6 py-2.5 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2 cursor-pointer w-full sm:w-auto border border-white/10"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Home size={16} />
                Selection Menu
              </motion.button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

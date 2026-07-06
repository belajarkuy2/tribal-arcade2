import React, { useState } from 'react';
import { Character } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { BookOpen, ArrowRight, SkipForward } from 'lucide-react';
import { sound } from '../utils/sound';

interface StoryIntroProps {
  character: Character;
  onFinish: () => void;
}

export default function StoryIntro({ character, onFinish }: StoryIntroProps) {
  const [currentParagraph, setCurrentParagraph] = useState(0);

  const handleNext = () => {
    sound.playHit();
    if (currentParagraph < character.intro.length - 1) {
      setCurrentParagraph(prev => prev + 1);
    } else {
      onFinish();
    }
  };

  const handleSkip = () => {
    sound.playSummon();
    onFinish();
  };

  return (
    <div className="flex items-center justify-center min-h-[70vh] w-full p-4 md:p-8" id="story-intro-screen">
      <div className="relative w-full max-w-2xl bg-slate-950/90 rounded-2xl border border-slate-800 p-6 md:p-10 text-white shadow-2xl overflow-hidden flex flex-col justify-between" id="story-container">
        {/* Decorative corner borders matching character color */}
        <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2" style={{ borderColor: character.color }} />
        <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2" style={{ borderColor: character.color }} />
        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2" style={{ borderColor: character.color }} />
        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2" style={{ borderColor: character.color }} />

        {/* Header Icon */}
        <div className="flex items-center gap-2 mb-6 text-slate-500 font-mono text-xs uppercase tracking-widest border-b border-slate-900 pb-4">
          <BookOpen size={16} style={{ color: character.color }} />
          <span>Tribe Legends &mdash; Part I</span>
        </div>

        {/* Narrative Box */}
        <div className="min-h-[160px] flex items-center justify-center py-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentParagraph}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4 }}
              className="text-center"
            >
              <p className="text-xl md:text-2xl leading-relaxed text-gray-200 font-sans tracking-wide">
                {character.intro[currentParagraph]}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer/Controls */}
        <div className="flex items-center justify-between mt-8 pt-4 border-t border-slate-900">
          {/* Progress dots */}
          <div className="flex gap-2">
            {character.intro.map((_, idx) => (
              <div
                key={idx}
                className="h-2 rounded-full transition-all"
                style={{
                  width: idx === currentParagraph ? '24px' : '8px',
                  backgroundColor: idx === currentParagraph ? character.color : '#334155'
                }}
              />
            ))}
          </div>

          {/* Action buttons */}
          <div className="flex gap-3">
            <button
              id="btn-skip-story"
              onClick={handleSkip}
              className="flex items-center gap-1 px-4 py-2 text-xs font-bold uppercase tracking-wider text-slate-500 hover:text-slate-300 cursor-pointer"
            >
              Skip
              <SkipForward size={14} />
            </button>

            <motion.button
              id="btn-next-story"
              onClick={handleNext}
              style={{
                backgroundColor: character.color,
                boxShadow: `0 4px 14px ${character.color}25`
              }}
              className="flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold uppercase tracking-wider text-white cursor-pointer"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {currentParagraph === character.intro.length - 1 ? 'Start Mission' : 'Continue'}
              <ArrowRight size={16} />
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
}

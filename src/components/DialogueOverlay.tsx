import React, { useState, useEffect } from 'react';
import { DialogueLine, Character } from '../types';
import { motion } from 'motion/react';
import { MessageSquare, Sword, ArrowRight } from 'lucide-react';
import { sound } from '../utils/sound';

interface DialogueOverlayProps {
  dialogue: DialogueLine[];
  character: Character;
  bossName: string;
  bossColor: string;
  onComplete: () => void;
}

export default function DialogueOverlay({
  dialogue,
  character,
  bossName,
  bossColor,
  onComplete
}: DialogueOverlayProps) {
  const [lineIndex, setLineIndex] = useState(0);
  const [typedText, setTypedText] = useState('');
  const activeLine = dialogue[lineIndex];

  // Typewriter effect
  useEffect(() => {
    if (!activeLine) return;
    setTypedText('');
    let i = 0;
    const interval = setInterval(() => {
      setTypedText((prev) => prev + activeLine.text.charAt(i));
      i++;
      if (i >= activeLine.text.length) {
        clearInterval(interval);
      }
    }, 18); // Fast typing speed

    return () => clearInterval(interval);
  }, [lineIndex, activeLine]);

  const handleNext = () => {
    sound.playHit();
    if (lineIndex < dialogue.length - 1) {
      setLineIndex((prev) => prev + 1);
    } else {
      onComplete();
    }
  };

  if (!activeLine) return null;

  const isPlayer = activeLine.speaker === 'player';
  const speakerName = isPlayer ? character.name : bossName;
  const speakerColor = isPlayer ? character.color : bossColor;

  return (
    <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-xs flex flex-col justify-end p-6 z-30 select-none" id="dialogue-overlay-container">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        className="w-full max-w-4xl mx-auto bg-slate-950 border-2 border-slate-800 rounded-2xl p-5 md:p-6 shadow-2xl flex flex-col md:flex-row gap-4 items-start relative overflow-hidden"
        style={{ borderColor: `${speakerColor}40` }}
        id="dialogue-box"
      >
        {/* Subtle decorative glow in the background based on speaker */}
        <div
          className="absolute -left-10 -bottom-10 w-40 h-40 rounded-full blur-3xl opacity-10 transition-colors duration-500"
          style={{ backgroundColor: speakerColor }}
        />

        {/* Speaker Avatar Icon */}
        <div
          className="w-14 h-14 rounded-xl border-2 flex items-center justify-center shrink-0"
          style={{
            borderColor: speakerColor,
            backgroundColor: `${speakerColor}10`,
            boxShadow: `0 0 15px ${speakerColor}15`
          }}
          id="dialogue-avatar"
        >
          {isPlayer ? (
            <Sword size={24} style={{ color: character.color }} />
          ) : (
            <MessageSquare size={24} style={{ color: bossColor }} />
          )}
        </div>

        {/* Dialogue text area */}
        <div className="flex-1 flex flex-col h-full justify-between" id="dialogue-text-area">
          <div>
            <span
              className="text-xs uppercase font-extrabold tracking-widest font-mono"
              style={{ color: speakerColor }}
              id="dialogue-speaker-name"
            >
              {speakerName} {isPlayer ? `(${character.tribe})` : '(Boss)'}
            </span>
            <p className="text-gray-100 text-sm md:text-base leading-relaxed mt-1 min-h-[50px] font-mono select-text" id="dialogue-text">
              {typedText}
            </p>
          </div>

          <div className="flex justify-end mt-4" id="dialogue-action">
            <motion.button
              id="btn-dialogue-next"
              onClick={handleNext}
              className="px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-widest text-white flex items-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: speakerColor }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {lineIndex === dialogue.length - 1 ? 'Engage' : 'Next'}
              <ArrowRight size={12} />
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

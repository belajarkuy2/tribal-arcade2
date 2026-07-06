import React, { useState } from 'react';
import { CHARACTERS } from '../data/characters';
import { Character, Tribe } from '../types';
import { Sword, Wind, Hammer, Flame, Sparkles, Heart, Activity, ShieldAlert, Zap } from 'lucide-react';
import { motion } from 'motion/react';
import { sound } from '../utils/sound';

interface CharacterSelectionProps {
  onSelect: (character: Character) => void;
}

export default function CharacterSelection({ onSelect }: CharacterSelectionProps) {
  const [selectedId, setSelectedId] = useState<Tribe>('human');
  const activeChar = CHARACTERS.find((c) => c.id === selectedId) || CHARACTERS[0];

  const getTribeIcon = (id: Tribe, size: number = 20) => {
    switch (id) {
      case 'human':
        return <Sword size={size} className="text-blue-400" id={`icon-${id}`} />;
      case 'elf':
        return <Wind size={size} className="text-emerald-400" id={`icon-${id}`} />;
      case 'dwarf':
        return <Hammer size={size} className="text-amber-400" id={`icon-${id}`} />;
      case 'demon':
        return <Flame size={size} className="text-red-400" id={`icon-${id}`} />;
      case 'slime':
        return <Sparkles size={size} className="text-pink-400" id={`icon-${id}`} />;
    }
  };

  const handleSelectClick = () => {
    sound.playSummon();
    onSelect(activeChar);
  };

  const handleHoverChar = (id: Tribe) => {
    if (id !== selectedId) {
      sound.playHit();
      setSelectedId(id);
    }
  };

  // Max stats for normalization
  const maxStats = {
    hp: 150,
    attack: 20,
    speed: 1.5,
    special: 40,
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 w-full max-w-6xl mx-auto p-4 md:p-8 text-white select-none" id="character-selection-screen">
      {/* Left Column: List of Roster */}
      <div className="w-full lg:w-2/5 flex flex-col gap-4">
        <div className="mb-2">
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent uppercase" id="title-selection">
            Select Your Hero
          </h1>
          <p className="text-gray-400 text-sm mt-1" id="subtitle-selection">
            Choose a champion from the 5 ancient tribes to seal the Cosmic Rift.
          </p>
        </div>

        <div className="flex flex-col gap-3" id="roster-list">
          {CHARACTERS.map((char) => {
            const isSelected = char.id === selectedId;
            return (
              <motion.button
                key={char.id}
                id={`char-card-${char.id}`}
                onClick={() => handleSelectClick()}
                onMouseEnter={() => handleHoverChar(char.id)}
                className={`relative flex items-center gap-4 p-4 rounded-xl border text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-slate-900 border-white/30 shadow-[0_0_20px_rgba(255,255,255,0.05)]'
                    : 'bg-slate-950/60 border-slate-800/80 hover:bg-slate-900/40 hover:border-slate-700/50'
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {/* Active Indicator bar */}
                {isSelected && (
                  <motion.div
                    layoutId="active-indicator"
                    className="absolute left-0 top-0 bottom-0 w-1.5 rounded-l-xl"
                    style={{ backgroundColor: char.color }}
                  />
                )}

                <div
                  className="w-12 h-12 rounded-lg flex items-center justify-center border transition-colors"
                  style={{
                    backgroundColor: isSelected ? `${char.color}15` : '#1e293b50',
                    borderColor: isSelected ? char.color : '#334155',
                  }}
                >
                  {getTribeIcon(char.id, 24)}
                </div>

                <div className="flex-1">
                  <h3 className="font-bold text-lg leading-tight flex items-center gap-2">
                    {char.name}
                  </h3>
                  <span
                    className="text-xs uppercase font-semibold tracking-wider"
                    style={{ color: char.color }}
                  >
                    {char.tribe}
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Right Column: Character Details / Lore */}
      <div className="w-full lg:w-3/5 flex flex-col justify-between bg-slate-950/80 backdrop-blur-md rounded-2xl border border-slate-800 p-6 md:p-8 relative overflow-hidden" id="character-detail-panel">
        {/* Glow behind detail panel */}
        <div
          className="absolute -right-24 -top-24 w-80 h-80 rounded-full blur-[100px] opacity-10 transition-colors duration-500"
          style={{ backgroundColor: activeChar.color }}
        />

        <div className="flex flex-col gap-6" id="detail-content">
          {/* Header */}
          <div className="flex flex-col gap-1 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2">
              <span className="text-xs px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 uppercase tracking-widest font-mono text-gray-400">
                Tribe: {activeChar.tribe}
              </span>
            </div>
            <h2 className="text-4xl font-extrabold tracking-tight mt-2 flex items-center gap-3">
              {activeChar.name}
              {getTribeIcon(activeChar.id, 28)}
            </h2>
            <p className="text-gray-400 text-sm mt-2 italic leading-relaxed">
              "{activeChar.story}"
            </p>
          </div>

          {/* Stats Section */}
          <div className="flex flex-col gap-3" id="stats-section">
            <h4 className="text-xs uppercase tracking-widest text-slate-500 font-bold font-mono">Character Attributes</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* HP Stat */}
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="flex items-center gap-1.5 text-slate-400"><Heart size={14} className="text-red-400" /> Max Health (HP)</span>
                  <span className="font-bold text-slate-200">{activeChar.stats.hp}</span>
                </div>
                <div className="h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                  <motion.div
                    className="h-full bg-red-500 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${(activeChar.stats.hp / maxStats.hp) * 100}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </div>

              {/* Attack Stat */}
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="flex items-center gap-1.5 text-slate-400"><Activity size={14} className="text-blue-400" /> Basic Attack</span>
                  <span className="font-bold text-slate-200">{activeChar.stats.attack}</span>
                </div>
                <div className="h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                  <motion.div
                    className="h-full bg-blue-500 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${(activeChar.stats.attack / maxStats.attack) * 100}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </div>

              {/* Speed Stat */}
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="flex items-center gap-1.5 text-slate-400"><ShieldAlert size={14} className="text-emerald-400" /> Move Speed</span>
                  <span className="font-bold text-slate-200">{(activeChar.stats.speed * 100).toFixed(0)}%</span>
                </div>
                <div className="h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                  <motion.div
                    className="h-full bg-emerald-500 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${(activeChar.stats.speed / maxStats.speed) * 100}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </div>

              {/* Special Stat */}
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="flex items-center gap-1.5 text-slate-400"><Zap size={14} className="text-amber-400" /> Special Power</span>
                  <span className="font-bold text-slate-200">{activeChar.stats.special}</span>
                </div>
                <div className="h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                  <motion.div
                    className="h-full bg-amber-500 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${(activeChar.stats.special / maxStats.special) * 100}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Summon Skill Block */}
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80 flex flex-col gap-1.5" id="summon-skill-block">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-200">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: activeChar.color }} />
              Tribal Summon: <span className="italic" style={{ color: activeChar.color }}>{activeChar.summonName}</span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              {activeChar.summonDescription} Charge this ability by harvesting monster energy to launch a massive tribal charge!
            </p>
          </div>
        </div>

        {/* Action Button */}
        <div className="mt-8 flex justify-end" id="select-hero-action">
          <motion.button
            id="btn-confirm-hero"
            onClick={handleSelectClick}
            style={{
              background: `linear-gradient(135deg, ${activeChar.color}, ${activeChar.accentColor})`,
              boxShadow: `0 4px 20px ${activeChar.color}30`
            }}
            className="w-full sm:w-auto px-8 py-4 rounded-xl font-bold uppercase tracking-wider text-white flex items-center justify-center gap-2 cursor-pointer border border-white/10"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Start Story Quest
            <Sword size={18} />
          </motion.button>
        </div>
      </div>
    </div>
  );
}

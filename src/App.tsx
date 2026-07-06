import React, { useState } from 'react';
import { GameState, Character, Stage, PlayerState, DialogueLine } from './types';
import { STAGES } from './data/stages';
import { sound } from './utils/sound';
import CharacterSelection from './components/CharacterSelection';
import StoryIntro from './components/StoryIntro';
import GameHUD from './components/GameHUD';
import GameControls from './components/GameControls';
import GameCanvas from './components/GameCanvas';
import DialogueOverlay from './components/DialogueOverlay';
import StageClear from './components/StageClear';
import GameOver from './components/GameOver';
import VictoryScreen from './components/VictoryScreen';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2, VolumeX, Swords, RefreshCw, Trophy } from 'lucide-react';

export default function App() {
  const [gameState, setGameState] = useState<GameState>('CHARACTER_SELECT');
  const [selectedChar, setSelectedChar] = useState<Character | null>(null);
  const [currentStageIdx, setCurrentStageIdx] = useState(0);
  const [isMuted, setIsMuted] = useState(false);

  // Active dialogue overlay buffer
  const [dialogueBuffer, setDialogueBuffer] = useState<DialogueLine[]>([]);

  // Sync state mirroring some essential player attributes to show inside top bar or react overlays
  const [hudStats, setHudStats] = useState<PlayerState>({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    width: 0,
    height: 0,
    hp: 100,
    maxHp: 100,
    energy: 100,
    maxEnergy: 100,
    summonCharge: 0,
    maxSummonCharge: 100,
    state: 'idle',
    direction: 1,
    attackTimer: 0,
    specialTimer: 0,
    summonTimer: 0,
    hurtTimer: 0,
    invulnerableTimer: 0,
    score: 0,
    lives: 3,
    stageNum: 1
  });

  // Touch control inputs tracker passed directly to canvas physics loop
  const [touchKeys, setTouchKeys] = useState({
    left: false,
    right: false,
    jump: false,
    attack: false,
    special: false,
    summon: false,
  });

  const handleToggleMute = () => {
    const nextMuted = sound.toggleMute();
    setIsMuted(nextMuted);
  };

  const handleHeroSelect = (hero: Character) => {
    setSelectedChar(hero);
    setGameState('STORY_INTRO');
  };

  const handleFinishStoryIntro = () => {
    setCurrentStageIdx(0);
    setGameState('PLAYING');
  };

  // Pre-fight Dialog trigger called by Canvas spawner
  const handlePreStageDialogue = (lines: DialogueLine[]) => {
    setDialogueBuffer(lines);
    setGameState('PRE_STAGE_DIALOGUE');
  };

  const handleFinishPreDialogue = () => {
    setGameState('PLAYING');
    // Callback to activate Boss in Canvas loop
    if ((window as any).triggerStartBossFight) {
      (window as any).triggerStartBossFight();
    }
  };

  // Post-fight Dialog trigger called by Canvas spawner
  const handlePostStageDialogue = (lines: DialogueLine[]) => {
    setDialogueBuffer(lines);
    setGameState('POST_STAGE_DIALOGUE');
  };

  const handleFinishPostDialogue = () => {
    // Stage completed fully, trigger stage clear display cards
    if ((window as any).triggerAdvanceNextStage) {
      (window as any).triggerAdvanceNextStage();
    }
  };

  const handleStageClearCallback = (score: number, lives: number) => {
    setHudStats((prev) => ({ ...prev, score, lives }));
    setGameState('STAGE_CLEAR');
  };

  const handleProceedToNextStage = () => {
    if (currentStageIdx < STAGES.length - 1) {
      setCurrentStageIdx((prev) => prev + 1);
      setGameState('PLAYING');
    } else {
      setGameState('VICTORY');
    }
  };

  const handleGameOverCallback = (score: number, stageNum: number) => {
    setGameState('GAME_OVER');
  };

  const handleVictoryCallback = (score: number) => {
    setGameState('VICTORY');
  };

  const handleReturnToMenu = () => {
    setSelectedChar(null);
    setCurrentStageIdx(0);
    setGameState('CHARACTER_SELECT');
  };

  const handleTouchAction = (action: 'left' | 'right' | 'jump' | 'attack' | 'special' | 'summon', isPressed: boolean) => {
    setTouchKeys((prev) => ({ ...prev, [action]: isPressed }));
  };

  const currentStage = STAGES[currentStageIdx] as Stage;
  const nextStage = currentStageIdx < STAGES.length - 1 ? (STAGES[currentStageIdx + 1] as Stage) : null;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col justify-between" id="game-applet-root">
      {/* Background Star Ambient Particles decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20 z-0">
        <div className="absolute w-[2px] h-[2px] bg-white rounded-full top-1/4 left-1/3 animate-pulse" />
        <div className="absolute w-[3px] h-[3px] bg-white rounded-full top-2/3 left-1/4 animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute w-[2px] h-[2px] bg-white rounded-full top-1/2 left-3/4 animate-pulse" style={{ animationDelay: '0.5s' }} />
        <div className="absolute w-[3px] h-[3px] bg-white rounded-full top-1/3 left-4/5 animate-pulse" style={{ animationDelay: '1.5s' }} />
      </div>

      {/* App Top bar */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md px-6 py-4 flex items-center justify-between z-10 select-none" id="app-header">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-md">
            <Swords size={18} />
          </div>
          <div>
            <h1 className="font-extrabold text-base md:text-lg tracking-tight bg-gradient-to-r from-gray-100 to-gray-300 bg-clip-text text-transparent">
              TRIBAL CRUSADE
            </h1>
            <p className="text-[10px] font-mono tracking-widest text-indigo-400 uppercase leading-none mt-0.5">
              2D Side-Scrolling Arcade
            </p>
          </div>
        </div>

        {/* Global Toolbar buttons */}
        <div className="flex items-center gap-3">
          {selectedChar && gameState !== 'CHARACTER_SELECT' && (
            <button
              id="header-restart-btn"
              onClick={handleReturnToMenu}
              className="px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider bg-slate-900 border border-slate-800 hover:bg-slate-800 text-gray-300 flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw size={12} />
              Quit Game
            </button>
          )}

          <button
            id="header-mute-btn"
            onClick={handleToggleMute}
            className="p-2 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 text-gray-300 cursor-pointer"
          >
            {isMuted ? <VolumeX size={16} className="text-red-400" /> : <Volume2 size={16} className="text-emerald-400" />}
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-6 md:py-10 flex flex-col items-center justify-center z-10" id="main-gaming-zone">
        <AnimatePresence mode="wait">
          {gameState === 'CHARACTER_SELECT' && (
            <motion.div
              key="char-select"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full"
            >
              <CharacterSelection onSelect={handleHeroSelect} />
            </motion.div>
          )}

          {gameState === 'STORY_INTRO' && selectedChar && (
            <motion.div
              key="story-intro"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full"
            >
              <StoryIntro character={selectedChar} onFinish={handleFinishStoryIntro} />
            </motion.div>
          )}

          {/* Playing States, with and without Pre/Post Dialogue panels */}
          {(gameState === 'PLAYING' ||
            gameState === 'PRE_STAGE_DIALOGUE' ||
            gameState === 'POST_STAGE_DIALOGUE') &&
            selectedChar && (
              <motion.div
                key="combat-arena"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="w-full max-w-4xl flex flex-col gap-4 relative"
                id="arena-container"
              >
                {/* Embedded Game HUD */}
                <GameHUD
                  player={hudStats}
                  character={selectedChar}
                  stage={currentStage}
                  isMuted={isMuted}
                  onToggleMute={handleToggleMute}
                />

                {/* Main HTML5 Canvas Loop */}
                <div className="relative">
                  <GameCanvas
                    character={selectedChar}
                    stage={currentStage}
                    isMuted={isMuted}
                    onUpdateHUD={setHudStats}
                    onPreStageDialogue={handlePreStageDialogue}
                    onPostStageDialogue={handlePostStageDialogue}
                    onStageClear={handleStageClearCallback}
                    onGameOver={handleGameOverCallback}
                    onVictory={handleVictoryCallback}
                    activeTouchKeys={touchKeys}
                  />

                  {/* Overlaid Dialogue when boss activates or dies */}
                  {gameState === 'PRE_STAGE_DIALOGUE' && (
                    <DialogueOverlay
                      dialogue={dialogueBuffer}
                      character={selectedChar}
                      bossName={currentStage.bossName}
                      bossColor={currentStage.bossColor}
                      onComplete={handleFinishPreDialogue}
                    />
                  )}

                  {gameState === 'POST_STAGE_DIALOGUE' && (
                    <DialogueOverlay
                      dialogue={dialogueBuffer}
                      character={selectedChar}
                      bossName={currentStage.bossName}
                      bossColor={currentStage.bossColor}
                      onComplete={handleFinishPostDialogue}
                    />
                  )}
                </div>

                {/* Touch/Mouse Action controllers rendered below the canvas for full-screen immersive play */}
                <div className="relative h-20 w-full" id="embedded-touch-controllers">
                  <GameControls
                    player={hudStats}
                    character={selectedChar}
                    onPressAction={handleTouchAction}
                  />
                </div>
              </motion.div>
            )}

          {gameState === 'STAGE_CLEAR' && selectedChar && (
            <motion.div
              key="stage-clear"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="w-full"
            >
              <StageClear
                player={hudStats}
                character={selectedChar}
                stage={currentStage}
                nextStage={nextStage}
                onNext={handleProceedToNextStage}
              />
            </motion.div>
          )}

          {gameState === 'GAME_OVER' && selectedChar && (
            <motion.div
              key="game-over"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="w-full"
            >
              <GameOver
                player={hudStats}
                character={selectedChar}
                onRestart={handleReturnToMenu}
              />
            </motion.div>
          )}

          {gameState === 'VICTORY' && selectedChar && (
            <motion.div
              key="victory"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full"
            >
              <VictoryScreen
                player={hudStats}
                character={selectedChar}
                onHome={handleReturnToMenu}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* App Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 px-6 py-3.5 text-center text-xs text-slate-500 font-mono select-none" id="app-footer">
        Use <span className="text-slate-300 font-bold">W/A/S/D</span> or <span className="text-slate-300 font-bold">Arrows</span> to move &amp; jump. Press <span className="text-slate-300 font-bold">J/Z</span> for normal attacks, <span className="text-slate-300 font-bold">K/X</span> for Specials, <span className="text-slate-300 font-bold">L/C</span> to summon helpers. Touch controls also supported!
      </footer>
    </div>
  );
}

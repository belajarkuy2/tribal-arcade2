export type Tribe = 'human' | 'elf' | 'dwarf' | 'demon' | 'slime';

export interface CharacterStats {
  hp: number; // Max health
  attack: number; // Normal attack damage
  speed: number; // Movement speed factor
  special: number; // Special attack power
}

export interface Character {
  id: Tribe;
  name: string;
  tribe: string;
  story: string;
  intro: string[];
  ending: string[];
  stats: CharacterStats;
  color: string;      // Tailwind hex representation or name
  accentColor: string;
  borderColor: string;
  spriteColor: string; // Hex color for canvas drawings
  summonName: string;
  summonDescription: string;
}

export interface DialogueLine {
  speaker: 'player' | 'boss';
  text: string;
}

export interface Stage {
  num: number;
  name: string;
  theme: string;
  bossName: string;
  bossMaxHp: number;
  bossColor: string;
  bossDescription: string;
  bgColors: string[]; // Gradients for sky/background parallax
  groundColor: string;
  dialogueBefore: DialogueLine[];
  dialogueAfter: DialogueLine[];
}

export type GameState =
  | 'CHARACTER_SELECT'
  | 'STORY_INTRO'
  | 'PRE_STAGE_DIALOGUE'
  | 'PLAYING'
  | 'POST_STAGE_DIALOGUE'
  | 'STAGE_CLEAR'
  | 'GAME_OVER'
  | 'VICTORY';

// Canvas Entity Types
export interface PlayerState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  hp: number;
  maxHp: number;
  energy: number;
  maxEnergy: number;
  summonCharge: number;
  maxSummonCharge: number;
  state: 'idle' | 'running' | 'jumping' | 'attacking' | 'special' | 'hurt';
  direction: 1 | -1; // 1 = Right, -1 = Left
  attackTimer: number;
  specialTimer: number;
  summonTimer: number;
  hurtTimer: number;
  invulnerableTimer: number;
  score: number;
  lives: number;
  stageNum: number;
}

export type EnemyType = 'walker' | 'flyer' | 'charger' | 'slime';

export interface EnemyEntity {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  hp: number;
  maxHp: number;
  damage: number;
  color: string;
  type: EnemyType;
  state: 'active' | 'dying';
  dieTimer: number;
  speed: number;
  points: number;
  floatOffset: number; // for flying enemies bounce
}

export interface BossEntity {
  x: number;
  y: number;
  width: number;
  height: number;
  hp: number;
  maxHp: number;
  vx: number;
  vy: number;
  state: 'entrance' | 'active' | 'attacking' | 'spell' | 'hurt' | 'dead';
  direction: 1 | -1;
  attackTimer: number;
  spellTimer: number;
  hurtTimer: number;
  decisionTimer: number;
  phase: number;
}

export interface SummonEntity {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  hp: number;
  maxHp: number;
  color: string;
  tribe: Tribe | 'god';
  state: 'entering' | 'running' | 'attacking' | 'retreating';
  attackCooldown: number;
  jumpCooldown: number;
  isGod?: boolean;
}

export interface ProjectileEntity {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  damage: number;
  owner: 'player' | 'enemy' | 'boss' | 'summon';
  type: 'arrow' | 'fireball' | 'shockwave' | 'slime_spit' | 'energy_beam';
  width?: number; // for beam/wave projectiles
  height?: number;
}

export interface ParticleEntity {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  alpha: number;
  decay: number;
  type: 'spark' | 'smoke' | 'dust' | 'text' | 'heal' | 'energy';
  text?: string;
}

export type PowerUpType = 'heal_hp' | 'add_energy' | 'add_summon' | 'god_creature';

export interface PowerUpEntity {
  id: string;
  x: number;
  y: number;
  vy: number;
  width: number;
  height: number;
  type: PowerUpType;
  color: string;
  pulseTimer: number;
  glowColor: string;
}


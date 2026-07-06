import React, { useRef, useEffect, useState } from 'react';
import {
  Character,
  Stage,
  PlayerState,
  EnemyEntity,
  BossEntity,
  SummonEntity,
  ProjectileEntity,
  ParticleEntity,
  DialogueLine,
  PowerUpEntity,
  PowerUpType
} from '../types';
import { getStageDialogue } from '../data/stages';
import { sound } from '../utils/sound';

interface GameCanvasProps {
  character: Character;
  stage: Stage;
  isMuted: boolean;
  onUpdateHUD: (player: PlayerState) => void;
  onPreStageDialogue: (dialogue: DialogueLine[]) => void;
  onPostStageDialogue: (dialogue: DialogueLine[]) => void;
  onStageClear: (score: number, lives: number) => void;
  onGameOver: (score: number, stageNum: number) => void;
  onVictory: (score: number) => void;
  // Controls mapped from touch layout
  activeTouchKeys: {
    left: boolean;
    right: boolean;
    jump: boolean;
    attack: boolean;
    special: boolean;
    summon: boolean;
  };
}

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 450;
const GROUND_Y = 380;
const GRAVITY = 0.5;
const FRICTION = 0.85;

export default function GameCanvas({
  character,
  stage,
  isMuted,
  onUpdateHUD,
  onPreStageDialogue,
  onPostStageDialogue,
  onStageClear,
  onGameOver,
  onVictory,
  activeTouchKeys
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Use refs for the hot loop variables to avoid closures and react state lag
  const playerRef = useRef<PlayerState>({
    x: 100,
    y: GROUND_Y - 50,
    vx: 0,
    vy: 0,
    width: 32,
    height: 48,
    hp: character.stats.hp,
    maxHp: character.stats.hp,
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
    stageNum: stage.num
  });

  const enemiesRef = useRef<EnemyEntity[]>([]);
  const summonsRef = useRef<SummonEntity[]>([]);
  const projectilesRef = useRef<ProjectileEntity[]>([]);
  const particlesRef = useRef<ParticleEntity[]>([]);
  const powerUpsRef = useRef<PowerUpEntity[]>([]);
  const bossRef = useRef<BossEntity | null>(null);

  const keysPressed = useRef<{ [key: string]: boolean }>({});
  const cameraXRef = useRef<number>(0);
  const stageWidth = 2200; // Total length of stage
  const scrollLimit = stageWidth - CANVAS_WIDTH; // 1400

  // Game flow states tracked inside loop
  const isBossSpawned = useRef<boolean>(false);
  const isDialogueTriggered = useRef<boolean>(false);
  const isStageClearTriggered = useRef<boolean>(false);
  const isVictoryTriggered = useRef<boolean>(false);
  const isResetting = useRef<boolean>(false);
  const screenShakeRef = useRef<number>(0);
  const enemySpawnTimer = useRef<number>(0);
  const frameCount = useRef<number>(0);

  // Sync player data back to HUD periodically
  useEffect(() => {
    // Initial reset of player positions and stage flags on stage change
    playerRef.current.stageNum = stage.num;
    playerRef.current.x = 100;
    playerRef.current.y = GROUND_Y - 50;
    playerRef.current.vx = 0;
    playerRef.current.vy = 0;
    cameraXRef.current = 0;

    enemiesRef.current = [];
    summonsRef.current = [];
    projectilesRef.current = [];
    particlesRef.current = [];
    powerUpsRef.current = [];
    bossRef.current = null;

    isBossSpawned.current = false;
    isDialogueTriggered.current = false;
    isStageClearTriggered.current = false;
    isVictoryTriggered.current = false;
    isResetting.current = false;
    enemySpawnTimer.current = 0;
    frameCount.current = 0;

    // Push initial status back
    onUpdateHUD({ ...playerRef.current });
  }, [stage]);

  // Keyboard Event Handlers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent scrolling for gaming keys
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }
      keysPressed.current[e.code] = true;
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current[e.code] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Spawn dynamic visual particle
  const spawnParticle = (
    x: number,
    y: number,
    vx: number,
    vy: number,
    color: string,
    size: number,
    decay: number,
    type: 'spark' | 'smoke' | 'dust' | 'text' | 'heal' | 'energy',
    text?: string
  ) => {
    particlesRef.current.push({ x, y, vx, vy, color, size, alpha: 1, decay, type, text });
  };

  // Spawn visual splat or sparks at collision spot
  const spawnHitParticles = (x: number, y: number, color: string, count: number = 8) => {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1 + Math.random() * 4;
      spawnParticle(
        x,
        y,
        Math.cos(angle) * speed,
        Math.sin(angle) * speed - (Math.random() * 2),
        color,
        2 + Math.random() * 3,
        0.02 + Math.random() * 0.03,
        'spark'
      );
    }
  };

  // Spawn floaty damage text
  const spawnDamageText = (x: number, y: number, text: string, color: string = '#f87171') => {
    spawnParticle(
      x,
      y - 15,
      (Math.random() - 0.5) * 1.5,
      -1.5 - Math.random() * 1.5,
      color,
      13,
      0.02,
      'text',
      text
    );
  };

  const spawnPowerUp = (x: number, y: number, type?: PowerUpType) => {
    const types: PowerUpType[] = ['heal_hp', 'add_energy', 'add_summon', 'god_creature'];
    const chosenType = type || types[Math.floor(Math.random() * types.length)];
    
    let color = '#10b981'; // green for health
    let glowColor = '#34d399';
    if (chosenType === 'add_energy') {
      color = '#3b82f6'; // blue for energy
      glowColor = '#60a5fa';
    } else if (chosenType === 'add_summon') {
      color = '#a855f7'; // purple for summon charge
      glowColor = '#c084fc';
    } else if (chosenType === 'god_creature') {
      color = '#fbbf24'; // golden/orange for god creature
      glowColor = '#fcd34d';
    }

    powerUpsRef.current.push({
      id: `powerup-${Date.now()}-${Math.random()}`,
      x,
      y: y - 10,
      vy: -3.5, // pop upward slightly when spawned
      width: 24,
      height: 24,
      type: chosenType,
      color,
      pulseTimer: 0,
      glowColor
    });
  };

  // Automated Minion summon helper trigger: "around 5 help from same tribe"
  const triggerSummon = () => {
    const p = playerRef.current;
    if (p.summonCharge < p.maxSummonCharge) return;

    sound.playSummon();
    p.summonCharge = 0;
    p.summonTimer = 30; // brief active cooldown animation

    const minionColor = character.spriteColor;
    const count = 5;

    spawnDamageText(p.x, p.y - 30, `${character.summonName.toUpperCase()} CHARGE!`, character.color);

    for (let i = 0; i < count; i++) {
      // Spawn slightly behind camera or behind the player, staggered
      setTimeout(() => {
        if (isStageClearTriggered.current || isResetting.current) return;
        summonsRef.current.push({
          id: `summon-${Date.now()}-${i}`,
          x: cameraXRef.current - 40 - (i * 20),
          y: GROUND_Y - 30,
          vx: 4.5 + Math.random() * 1.5,
          vy: 0,
          width: 28,
          height: 32,
          hp: 60,
          maxHp: 60,
          color: minionColor,
          tribe: character.id,
          state: 'entering',
          attackCooldown: 0,
          jumpCooldown: 0
        });

        // Summon flash particles
        spawnHitParticles(cameraXRef.current + 50, GROUND_Y - 20, character.color, 12);
      }, i * 180);
    }
  };

  // Perform character-specific basic attack
  const triggerAttack = () => {
    const p = playerRef.current;
    if (p.attackTimer > 0 || p.specialTimer > 0 || p.state === 'hurt') return;

    p.state = 'attacking';
    p.attackTimer = 18; // duration in frames
    sound.playHit();

    // Spawn character-specific attacks
    if (character.id === 'human') {
      // Arthur Sword Swing - High front damage check is performed in physics update
      spawnParticle(p.x + (25 * p.direction), p.y + 10, p.direction * 3, -1, '#ffffff', 4, 0.05, 'dust');
    } else if (character.id === 'elf') {
      // Lyra fires a fast-piercing wind arrow
      projectilesRef.current.push({
        id: `arrow-${Date.now()}`,
        x: p.x + (p.direction === 1 ? p.width + 5 : -15),
        y: p.y + p.height / 2 - 3,
        vx: p.direction * 10,
        vy: 0,
        radius: 4,
        color: '#6ee7b7',
        damage: character.stats.attack,
        owner: 'player',
        type: 'arrow'
      });
    } else if (character.id === 'dwarf') {
      // Thorin hammer slam
      screenShakeRef.current = 6;
      // Hammer heavy contact particle
      spawnParticle(p.x + (30 * p.direction), GROUND_Y - 5, p.direction * 1, -2, '#fbbf24', 8, 0.04, 'smoke');
      // Create ground shockwave expanding in both directions
      projectilesRef.current.push({
        id: `wave-${Date.now()}-R`,
        x: p.x + p.width / 2,
        y: GROUND_Y - 15,
        vx: 4.5,
        vy: 0,
        radius: 12,
        color: '#fbbf24',
        damage: character.stats.attack * 0.7,
        owner: 'player',
        type: 'shockwave'
      });
      projectilesRef.current.push({
        id: `wave-${Date.now()}-L`,
        x: p.x + p.width / 2,
        y: GROUND_Y - 15,
        vx: -4.5,
        vy: 0,
        radius: 12,
        color: '#fbbf24',
        damage: character.stats.attack * 0.7,
        owner: 'player',
        type: 'shockwave'
      });
    } else if (character.id === 'demon') {
      // Malakor fire claw swipe, fires a fire orb
      projectilesRef.current.push({
        id: `fire-${Date.now()}`,
        x: p.x + (p.direction === 1 ? p.width : -10),
        y: p.y + p.height / 2 - 6,
        vx: p.direction * 6.5,
        vy: 0,
        radius: 10,
        color: '#ef4444',
        damage: character.stats.attack,
        owner: 'player',
        type: 'fireball'
      });
    } else if (character.id === 'slime') {
      // Bubbles shoots bouncing pink slime spit
      projectilesRef.current.push({
        id: `slime-${Date.now()}`,
        x: p.x + (p.direction === 1 ? p.width : -10),
        y: p.y + p.height / 3,
        vx: p.direction * 6.5,
        vy: -3.5, // parabolic trajectory
        radius: 8,
        color: '#ec4899',
        damage: character.stats.attack,
        owner: 'player',
        type: 'slime_spit'
      });
    }
  };

  // Perform character-specific ultimate special attack (cost: 50 energy)
  const triggerSpecial = () => {
    const p = playerRef.current;
    if (p.energy < 50 || p.specialTimer > 0 || p.state === 'hurt') return;

    p.energy -= 50;
    p.state = 'special';
    sound.playSpecial();

    if (character.id === 'human') {
      // Arthur Shield Charge: High-speed forward invulnerable dash
      p.specialTimer = 22;
      p.vx = p.direction * 13.5;
      p.invulnerableTimer = 22;
    } else if (character.id === 'elf') {
      // Lyra Starfall Rain: Spawn 10 falling arrows from the sky
      p.specialTimer = 30;
      for (let i = 0; i < 12; i++) {
        setTimeout(() => {
          if (isStageClearTriggered.current) return;
          // Spawn arrows randomly distributed horizontally near the screen view
          const spawnX = cameraXRef.current + 50 + (Math.random() * 700);
          projectilesRef.current.push({
            id: `starfall-${Date.now()}-${i}`,
            x: spawnX,
            y: -10,
            vx: (Math.random() - 0.5) * 1.5,
            vy: 7.5 + Math.random() * 2.5,
            radius: 5,
            color: '#10b981',
            damage: character.stats.special,
            owner: 'player',
            type: 'arrow'
          });
          // Visual star dust trail
          spawnParticle(spawnX, 10, 0, 3, '#34d399', 3, 0.03, 'energy');
        }, i * 60);
      }
    } else if (character.id === 'dwarf') {
      // Thorin Earth Tremor: Ground smash that hits and stuns all current active enemies on screen
      p.specialTimer = 35;
      screenShakeRef.current = 15;
      setTimeout(() => {
        // Shockwave ripples across the whole ground visible
        enemiesRef.current.forEach((enemy) => {
          if (enemy.state === 'active') {
            enemy.hp -= character.stats.special;
            enemy.state = enemy.hp <= 0 ? 'dying' : 'active';
            spawnHitParticles(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, '#f59e0b', 10);
            spawnDamageText(enemy.x, enemy.y, `STUNNED!`, '#fbbf24');
          }
        });

        // Deal huge damage to boss if visible on screen
        const b = bossRef.current;
        if (b && b.state !== 'dead' && b.state !== 'entrance') {
          b.hp -= character.stats.special;
          b.state = b.hp <= 0 ? 'dead' : 'active';
          b.hurtTimer = 15;
          spawnHitParticles(b.x + b.width / 2, b.y + b.height / 2, '#f59e0b', 15);
          spawnDamageText(b.x, b.y, `-${character.stats.special}`, '#f59e0b');
        }
      }, 200);
    } else if (character.id === 'demon') {
      // Malakor Hellfire Blast: Giant fireball piercing everything
      p.specialTimer = 25;
      projectilesRef.current.push({
        id: `hellfire-${Date.now()}`,
        x: p.x + (p.direction === 1 ? p.width + 10 : -35),
        y: p.y + p.height / 3 - 10,
        vx: p.direction * 5,
        vy: 0,
        radius: 28,
        color: '#f87171',
        damage: character.stats.special,
        owner: 'player',
        type: 'fireball'
      });
    } else if (character.id === 'slime') {
      // Bubbles Slime Leap Slam: Giant jump upward, followed by a heavy slam wave
      p.specialTimer = 40;
      p.vy = -14;
      p.invulnerableTimer = 40;
      // Once player touches down, spawn colossal acid splash (triggered during ground collision)
    }
  };

  // Main game logic inside requestAnimationFrame
  useEffect(() => {
    let animationId: number;

    const gameLoop = () => {
      frameCount.current++;

      // 1. UPDATE SHAKE
      if (screenShakeRef.current > 0) {
        screenShakeRef.current *= 0.9;
        if (screenShakeRef.current < 0.2) screenShakeRef.current = 0;
      }

      // 2. CHECK WIN OR LOSE CONDITIONS
      const p = playerRef.current;
      if (p.hp <= 0 && !isResetting.current) {
        isResetting.current = true;
        sound.playHurt();
        p.lives--;
        if (p.lives <= 0) {
          sound.playGameOver();
          onGameOver(p.score, p.stageNum);
        } else {
          // Respawn player
          p.hp = p.maxHp;
          p.energy = 100;
          p.x = Math.max(100, cameraXRef.current + 50);
          p.y = GROUND_Y - 100;
          p.vx = 0;
          p.vy = 0;
          p.invulnerableTimer = 90; // invulnerable brief flashes
          isResetting.current = false;
          onUpdateHUD({ ...p });
        }
      }

      // 3. READ INPUTS AND UPDATE PLAYER PHYSICS
      const leftKey = keysPressed.current['KeyA'] || keysPressed.current['ArrowLeft'] || activeTouchKeys.left;
      const rightKey = keysPressed.current['KeyD'] || keysPressed.current['ArrowRight'] || activeTouchKeys.right;
      const jumpKey = keysPressed.current['KeyW'] || keysPressed.current['ArrowUp'] || keysPressed.current['Space'] || activeTouchKeys.jump;
      const attackKey = keysPressed.current['KeyJ'] || keysPressed.current['KeyZ'] || activeTouchKeys.attack;
      const specialKey = keysPressed.current['KeyK'] || keysPressed.current['KeyX'] || activeTouchKeys.special;
      const summonKey = keysPressed.current['KeyL'] || keysPressed.current['KeyC'] || activeTouchKeys.summon;

      // Invulnerable flashes timer
      if (p.invulnerableTimer > 0) p.invulnerableTimer--;

      // Basic energy regen
      if (frameCount.current % 15 === 0 && p.energy < p.maxEnergy) {
        p.energy = Math.min(p.maxEnergy, p.energy + 1.2);
      }

      // Update attack animations
      if (p.attackTimer > 0) {
        p.attackTimer--;
        if (p.attackTimer === 0 && p.state === 'attacking') {
          p.state = 'idle';
        }
      }

      if (p.specialTimer > 0) {
        p.specialTimer--;
        if (p.specialTimer === 0) {
          // If slime is in the middle of giant leap slam, do landing blast on return
          if (character.id === 'slime' && p.state === 'special') {
            screenShakeRef.current = 14;
            // Massive acid ring wave damage
            enemiesRef.current.forEach((enemy) => {
              if (Math.abs(enemy.x - p.x) < 140 && enemy.state === 'active') {
                enemy.hp -= character.stats.special;
                enemy.state = enemy.hp <= 0 ? 'dying' : 'active';
                spawnHitParticles(enemy.x, enemy.y, '#ec4899', 12);
              }
            });
            const b = bossRef.current;
            if (b && Math.abs(b.x - p.x) < 150 && b.state !== 'dead') {
              b.hp -= character.stats.special;
              b.state = b.hp <= 0 ? 'dead' : 'active';
              b.hurtTimer = 12;
              spawnHitParticles(b.x, b.y, '#ec4899', 15);
            }
            // Spawn splash dust
            for (let i = 0; i < 15; i++) {
              spawnParticle(
                p.x + (Math.random() - 0.5) * 120,
                GROUND_Y - 5,
                (Math.random() - 0.5) * 6,
                -Math.random() * 4,
                '#f472b6',
                3 + Math.random() * 4,
                0.03,
                'spark'
              );
            }
          }
          if (p.state === 'special') p.state = 'idle';
        }
      }

      if (p.summonTimer > 0) p.summonTimer--;
      if (p.hurtTimer > 0) {
        p.hurtTimer--;
        if (p.hurtTimer === 0 && p.state === 'hurt') {
          p.state = 'idle';
        }
      }

      // Trigger actions from input
      if (attackKey) triggerAttack();
      if (specialKey) triggerSpecial();
      if (summonKey) triggerSummon();

      // Horizontal movement
      const isDashing = character.id === 'human' && p.state === 'special';
      if (!isDashing && p.state !== 'hurt') {
        if (leftKey) {
          p.vx = -3.2 * character.stats.speed;
          p.direction = -1;
          if (p.state === 'idle') p.state = 'running';
        } else if (rightKey) {
          p.vx = 3.2 * character.stats.speed;
          p.direction = 1;
          if (p.state === 'idle') p.state = 'running';
        } else {
          p.vx *= FRICTION;
          if (Math.abs(p.vx) < 0.1) {
            p.vx = 0;
            if (p.state === 'running') p.state = 'idle';
          }
        }
      }

      // Jump action
      if (jumpKey && p.y >= GROUND_Y - p.height - 1 && p.state !== 'hurt' && p.state !== 'special') {
        sound.playJump();
        p.vy = -10.5;
        p.state = 'jumping';
        // Jump dust
        for (let i = 0; i < 4; i++) {
          spawnParticle(p.x + 10, GROUND_Y - 5, (Math.random() - 0.5) * 3, -1, '#eeeeee', 3, 0.05, 'dust');
        }
      }

      // Apply Gravity and updates
      p.vy += GRAVITY;
      p.x += p.vx;
      p.y += p.vy;

      // Platform Collisions (Lock to ground level)
      if (p.y >= GROUND_Y - p.height) {
        p.y = GROUND_Y - p.height;
        p.vy = 0;
        if (p.state === 'jumping') {
          p.state = 'idle';
          // Land dust
          for (let i = 0; i < 5; i++) {
            spawnParticle(p.x + 10, GROUND_Y - 5, (Math.random() - 0.5) * 4, -0.5, '#dddddd', 2.5, 0.04, 'dust');
          }
        }
      }

      // Clamp Player Position inside scroll boundary
      const currentViewLeft = cameraXRef.current;
      const currentViewRight = cameraXRef.current + CANVAS_WIDTH;
      if (p.x < currentViewLeft) p.x = currentViewLeft;
      // Lock movement past edge of level before boss, or lock on screen during boss fight
      if (isBossSpawned.current) {
        if (p.x > currentViewRight - p.width) p.x = currentViewRight - p.width;
      } else {
        if (p.x > stageWidth - p.width) p.x = stageWidth - p.width;
      }

      // 4. UPDATE CAMERA VIEW SCROLL
      if (!isBossSpawned.current) {
        // Smooth camera track
        const targetCamX = p.x - 220;
        cameraXRef.current += (targetCamX - cameraXRef.current) * 0.1;
        cameraXRef.current = Math.max(0, Math.min(scrollLimit, cameraXRef.current));
      }

      // 5. HUMAN MELEE COLLISION CHECKS (Arthur Sword attack is instant sweep)
      if (character.id === 'human' && p.state === 'attacking' && p.attackTimer === 12) {
        const checkRangeX = p.direction === 1 ? p.x + p.width : p.x - 65;
        const meleeBox = {
          x: checkRangeX,
          y: p.y - 10,
          w: 65,
          h: p.height + 20
        };

        enemiesRef.current.forEach((enemy) => {
          if (enemy.state === 'active') {
            const hit =
              meleeBox.x < enemy.x + enemy.width &&
              meleeBox.x + meleeBox.w > enemy.x &&
              meleeBox.y < enemy.y + enemy.height &&
              meleeBox.y + meleeBox.h > enemy.y;

            if (hit) {
              enemy.hp -= character.stats.attack;
              enemy.state = enemy.hp <= 0 ? 'dying' : 'active';
              spawnHitParticles(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, character.color, 8);
              spawnDamageText(enemy.x, enemy.y, `-${character.stats.attack}`);
              p.energy = Math.min(p.maxEnergy, p.energy + 8); // energy back on successful melee strikes
            }
          }
        });

        // Hit boss
        const b = bossRef.current;
        if (b && b.state !== 'dead' && b.state !== 'entrance') {
          const hitBoss =
            meleeBox.x < b.x + b.width &&
            meleeBox.x + meleeBox.w > b.x &&
            meleeBox.y < b.y + b.height &&
            meleeBox.y + meleeBox.h > b.y;

          if (hitBoss) {
            b.hp -= character.stats.attack;
            b.state = b.hp <= 0 ? 'dead' : 'active';
            b.hurtTimer = 10;
            sound.playBossHurt();
            spawnHitParticles(b.x + b.width / 2, b.y + b.height / 2, character.color, 12);
            spawnDamageText(b.x, b.y, `-${character.stats.attack}`);
            p.energy = Math.min(p.maxEnergy, p.energy + 8);
          }
        }
      }

      // Arthur invulnerable shield charge sweep
      if (character.id === 'human' && p.state === 'special' && p.specialTimer > 0) {
        enemiesRef.current.forEach((enemy) => {
          if (enemy.state === 'active' && Math.abs(enemy.x - p.x) < 50) {
            enemy.hp -= character.stats.special / 15; // ticked continuous damage
            enemy.state = enemy.hp <= 0 ? 'dying' : 'active';
            enemy.vx = p.direction * 5; // knock back
            spawnHitParticles(enemy.x, enemy.y, '#f59e0b', 2);
          }
        });
        const b = bossRef.current;
        if (b && b.state !== 'dead' && Math.abs(b.x - p.x) < 60) {
          b.hp -= character.stats.special / 15;
          b.state = b.hp <= 0 ? 'dead' : 'active';
          b.hurtTimer = 5;
          spawnHitParticles(b.x, b.y, '#f59e0b', 3);
        }
      }

      // 6. ENEMY SPAWNER LOGIC
      if (!isBossSpawned.current && !isStageClearTriggered.current) {
        enemySpawnTimer.current++;
        // Spawn walker or flyer periodically based on progress scroll, only if total alive enemies is low
        const aliveEnemiesCount = enemiesRef.current.filter(e => e.state === 'active').length;
        if (enemySpawnTimer.current > 120 && aliveEnemiesCount < 4) {
          enemySpawnTimer.current = 0;
          const spawnX = cameraXRef.current + CANVAS_WIDTH + 50;

          // Decide stage-thematic enemy configurations
          let enemyColor = '#10b981';
          let enemyType: 'walker' | 'flyer' | 'charger' | 'slime' = 'walker';
          let hpValue = 25 + (stage.num * 8);

          const r = Math.random();
          if (r < 0.4) {
            enemyType = 'walker';
          } else if (r < 0.7) {
            enemyType = 'flyer';
          } else {
            enemyType = stage.num >= 2 ? 'charger' : 'slime';
          }

          switch (stage.num) {
            case 1:
              enemyColor = enemyType === 'flyer' ? '#84cc16' : '#22c55e'; // lime / green goblins
              break;
            case 2:
              enemyColor = enemyType === 'flyer' ? '#ef4444' : '#f97316'; // volcanic red/orange
              break;
            case 3:
              enemyColor = enemyType === 'flyer' ? '#a855f7' : '#6366f1'; // skeletal gothic violet
              break;
            case 4:
              enemyColor = enemyType === 'flyer' ? '#ec4899' : '#d946ef'; // crystal pinks
              break;
            case 5:
              enemyColor = enemyType === 'flyer' ? '#cbd5e1' : '#475569'; // dark cosmic slates
              break;
          }

          enemiesRef.current.push({
            id: `enemy-${Date.now()}-${Math.random()}`,
            x: spawnX,
            y: enemyType === 'flyer' ? 120 + Math.random() * 100 : GROUND_Y - 32,
            vx: -1.2 - (Math.random() * 0.8) - (stage.num * 0.15),
            vy: 0,
            width: 26,
            height: 32,
            hp: hpValue,
            maxHp: hpValue,
            damage: 8 + (stage.num * 2.5),
            color: enemyColor,
            type: enemyType,
            state: 'active',
            dieTimer: 0,
            speed: 1.2,
            points: 100 * stage.num,
            floatOffset: Math.random() * 100
          });
        }
      }

      // 6B. OCCASIONAL POWER-UP SPAWNER
      // Spawn a random power-up every 800 frames (approx. 13s) dropping from the sky
      if (frameCount.current % 800 === 0 && !isStageClearTriggered.current) {
        const spawnX = Math.max(cameraXRef.current + 60, Math.min(cameraXRef.current + CANVAS_WIDTH - 150, p.x + 180 + (Math.random() - 0.5) * 200));
        spawnPowerUp(spawnX, 20);
      }

      // 7. BOSS SPAWN TRIGGER
      if (!isBossSpawned.current && cameraXRef.current >= scrollLimit && !isDialogueTriggered.current) {
        // Trigger dialog scene before active battle
        isDialogueTriggered.current = true;
        const dialogueLines = getStageDialogue(stage.num, character.id, true);
        onPreStageDialogue(dialogueLines);
      }

      // Called when user completes the pre-stage dialogue overlay
      const triggerBossActiveBattle = () => {
        isBossSpawned.current = true;
        sound.playSummon(); // roar cue
        bossRef.current = {
          x: cameraXRef.current + CANVAS_WIDTH - 120,
          y: stage.num === 5 ? GROUND_Y - 100 : GROUND_Y - 80,
          width: stage.num === 5 ? 80 : 60,
          height: stage.num === 5 ? 100 : 80,
          hp: stage.bossMaxHp,
          maxHp: stage.bossMaxHp,
          vx: -1.0,
          vy: 0,
          state: 'active',
          direction: -1,
          attackTimer: 0,
          spellTimer: 0,
          hurtTimer: 0,
          decisionTimer: 0,
          phase: 1
        };
      };

      // Handle dialogue finish routing
      if (isDialogueTriggered.current && !isBossSpawned.current && bossRef.current === null) {
        // Wait for parent component to trigger fight start
        // We will expose a method or rely on external triggers, but we can check if a special lock is resolved
      }

      // 8. UPDATE ENEMIES
      enemiesRef.current.forEach((enemy) => {
        if (enemy.state === 'active') {
          // Patrol movement
          if (enemy.type === 'flyer') {
            // Hover in a beautiful wavy sinus curve
            enemy.y = (GROUND_Y - 180) + Math.sin((frameCount.current + enemy.floatOffset) * 0.05) * 35;
            // Shoot projectile occasionally
            if (frameCount.current % 180 === 0 && Math.random() < 0.6) {
              projectilesRef.current.push({
                id: `en-bullet-${Date.now()}`,
                x: enemy.x,
                y: enemy.y + 10,
                vx: -4,
                vy: 0,
                radius: 5,
                color: enemy.color,
                damage: enemy.damage * 0.6,
                owner: 'enemy',
                type: 'slime_spit'
              });
            }
          } else if (enemy.type === 'charger') {
            // Rush toward player when inside tracking range
            const distToPlayer = p.x - enemy.x;
            if (Math.abs(distToPlayer) < 220) {
              enemy.vx = distToPlayer > 0 ? 3.0 : -3.0;
            } else {
              enemy.vx = -1.8;
            }
          }

          enemy.x += enemy.vx;

          // Direct collision check with player
          const hitPlayer =
            enemy.x < p.x + p.width &&
            enemy.x + enemy.width > p.x &&
            enemy.y < p.y + p.height &&
            enemy.y + enemy.height > p.y;

          if (hitPlayer && p.invulnerableTimer <= 0 && p.state !== 'special') {
            p.hp = Math.max(0, p.hp - enemy.damage);
            p.state = 'hurt';
            p.hurtTimer = 15;
            p.invulnerableTimer = 45;
            p.vx = (p.x > enemy.x ? 1 : -1) * 4; // slight knock back
            sound.playHurt();
            spawnDamageText(p.x, p.y, `-${Math.round(enemy.damage)}`, '#ef4444');
            spawnHitParticles(p.x + p.width / 2, p.y + p.height / 2, '#ef4444', 6);
            onUpdateHUD({ ...p });
          }
        } else if (enemy.state === 'dying') {
          enemy.dieTimer++;
          if (enemy.dieTimer === 1) {
            sound.playHit();
            p.score += enemy.points;
            // Grant summon energy
            p.summonCharge = Math.min(p.maxSummonCharge, p.summonCharge + 10);
            onUpdateHUD({ ...p });
            // Loot particles
            for (let i = 0; i < 4; i++) {
              spawnParticle(
                enemy.x + 10,
                enemy.y + 10,
                (Math.random() - 0.5) * 3,
                -2 - Math.random() * 2,
                character.color,
                3,
                0.03,
                'energy'
              );
            }
            // 25% chance to spawn a power-up item at death spot
            if (Math.random() < 0.25) {
              spawnPowerUp(enemy.x, enemy.y);
            }
          }
        }
      });

      // Filter dead enemies
      enemiesRef.current = enemiesRef.current.filter((e) => e.state !== 'dying' || e.dieTimer < 15);

      // 9. UPDATE SUMMONS (Automated helpers: around 5 help from same tribe)
      summonsRef.current.forEach((sum) => {
        // Special God-like creature updates
        if (sum.isGod) {
          // Floating behavior
          sum.y = (GROUND_Y - 200) + Math.sin(frameCount.current * 0.08) * 15;
          
          // Hover towards screen center/enemies/boss
          let targetX = p.x + 100;
          // Find closest active enemy
          let closestEnemy: EnemyEntity | null = null;
          let minDist = 9999;
          enemiesRef.current.forEach((en) => {
            if (en.state === 'active') {
              const d = Math.abs(en.x - sum.x);
              if (d < minDist) {
                minDist = d;
                closestEnemy = en;
              }
            }
          });

          const b = bossRef.current;
          if (b && b.state !== 'dead' && b.state !== 'entrance') {
            targetX = b.x - 100;
          } else if (closestEnemy) {
            targetX = (closestEnemy as EnemyEntity).x - 100;
          }

          // Move horizontally toward target
          const dist = targetX - sum.x;
          if (Math.abs(dist) > 20) {
            sum.vx = dist > 0 ? 3.0 : -3.0;
          } else {
            sum.vx *= 0.9;
          }
          sum.x += sum.vx;

          // Attack: shoots extremely powerful lightning/golden energy bolts every 35 frames!
          if (sum.attackCooldown <= 0) {
            sum.attackCooldown = 35; // shoot rapidly
            sound.playSpecial();

            // Spawn 3 rapid homing or falling lightning bolts!
            for (let i = 0; i < 3; i++) {
              setTimeout(() => {
                // Shoot a massive golden fireball or star projectile
                projectilesRef.current.push({
                  id: `god-bolt-${Date.now()}-${i}`,
                  x: sum.x + sum.width / 2,
                  y: sum.y + sum.height / 2,
                  vx: (targetX + 100 - sum.x) > 0 ? 7 : -7,
                  vy: 1.5 + (i - 1) * 2, // spread out
                  radius: 12,
                  color: '#fbbf24',
                  damage: 45, // very high damage
                  owner: 'player', // behaves as player projectile
                  type: 'fireball'
                });
                
                // Spawn beautiful star gold particles
                spawnParticle(sum.x + sum.width / 2, sum.y + sum.height / 2, (Math.random() - 0.5) * 5, (Math.random() - 0.5) * 5, '#fbbf24', 5, 0.03, 'spark');
              }, i * 100);
            }
          }

          if (sum.attackCooldown > 0) sum.attackCooldown--;

          // Lifespan: a God Creature retreats after 15 seconds (900 frames)
          if (!sum.jumpCooldown) sum.jumpCooldown = 0;
          sum.jumpCooldown++; // we can repurpose jumpCooldown as age/ticks counter for simplicity!
          if (sum.jumpCooldown > 900) {
            sum.state = 'retreating';
          }
          return; // skip standard walker movement logic for god!
        }

        // Simple Minion state machine
        if (sum.state === 'entering') {
          sum.x += sum.vx;
          if (sum.x > cameraXRef.current + 60) {
            sum.state = 'running';
          }
        } else if (sum.state === 'running') {
          // Find closest active enemy
          let closestEnemy: EnemyEntity | null = null;
          let minDist = 9999;
          enemiesRef.current.forEach((en) => {
            if (en.state === 'active') {
              const d = Math.abs(en.x - sum.x);
              if (d < minDist) {
                minDist = d;
                closestEnemy = en;
              }
            }
          });

          // If boss is active, prioritize boss
          const b = bossRef.current;
          if (b && b.state !== 'dead' && b.state !== 'entrance') {
            closestEnemy = null; // target boss instead of walkers
            const dB = Math.abs(b.x - sum.x);
            if (dB < 160) {
              sum.vx = b.x > sum.x ? 3.5 : -3.5;
              if (dB < 50 && sum.attackCooldown <= 0) {
                sum.state = 'attacking';
                sum.attackCooldown = 30;
              }
            } else {
              sum.vx = 4.0;
            }
          } else if (closestEnemy) {
            const target: EnemyEntity = closestEnemy;
            const dist = target.x - sum.x;
            sum.vx = dist > 0 ? 3.8 : -3.8;

            // Attack condition
            if (Math.abs(dist) < 40 && sum.attackCooldown <= 0) {
              sum.state = 'attacking';
              sum.attackCooldown = 25;
            }
          } else {
            // No enemies: keep marching right off screen
            sum.vx = 4.2;
            if (sum.x > cameraXRef.current + CANVAS_WIDTH + 50) {
              sum.state = 'retreating';
            }
          }

          sum.x += sum.vx;
          if (sum.attackCooldown > 0) sum.attackCooldown--;
        } else if (sum.state === 'attacking') {
          // Perform attack action
          sum.vx = 0;
          // Spawn minion strike visual
          spawnParticle(sum.x + 15, sum.y + 10, (Math.random() - 0.5) * 2, -1, character.color, 3, 0.05, 'spark');

          // Check hit against nearby enemies
          enemiesRef.current.forEach((en) => {
            if (en.state === 'active' && Math.abs(en.x - sum.x) < 55) {
              en.hp -= 15; // standard helper damage
              en.state = en.hp <= 0 ? 'dying' : 'active';
              spawnHitParticles(en.x + en.width / 2, en.y + en.height / 2, character.color, 5);
              spawnDamageText(en.x, en.y, `-15`, character.spriteColor);
            }
          });

          // Check hit against boss
          const b = bossRef.current;
          if (b && b.state !== 'dead' && Math.abs(b.x - sum.x) < 60) {
            b.hp -= 15;
            b.state = b.hp <= 0 ? 'dead' : 'active';
            b.hurtTimer = 6;
            spawnHitParticles(b.x + b.width / 2, b.y + b.height / 2, character.color, 6);
            spawnDamageText(b.x, b.y, `-15`, character.spriteColor);
          }

          sum.state = 'running';
        }
      });

      // Filter active summons
      summonsRef.current = summonsRef.current.filter((s) => s.state !== 'retreating');

      // 10. UPDATE PROJECTILES
      projectilesRef.current.forEach((proj) => {
        // Move projectile
        proj.x += proj.vx;
        proj.y += proj.vy;

        // Gravity check for parabolic projectiles (e.g. slime spit)
        if (proj.type === 'slime_spit' && proj.owner === 'player') {
          proj.vy += 0.15;
        }

        // Particle trail
        if (frameCount.current % 4 === 0) {
          spawnParticle(proj.x, proj.y, -proj.vx * 0.1, (Math.random() - 0.5) * 1, proj.color, proj.radius * 0.4, 0.06, 'energy');
        }

        // Projectile off-screen boundaries removal
        const offLeft = proj.x < cameraXRef.current - 50;
        const offRight = proj.x > cameraXRef.current + CANVAS_WIDTH + 50;
        if (offLeft || offRight) {
          proj.id = 'remove';
        }

        // Check Collisions against player if owner is enemy or boss
        if (proj.owner === 'enemy' || proj.owner === 'boss') {
          const hitPlayer =
            proj.x > p.x &&
            proj.x < p.x + p.width &&
            proj.y > p.y &&
            proj.y < p.y + p.height;

          if (hitPlayer && p.invulnerableTimer <= 0 && p.state !== 'special') {
            proj.id = 'remove';
            p.hp = Math.max(0, p.hp - proj.damage);
            p.state = 'hurt';
            p.hurtTimer = 15;
            p.invulnerableTimer = 45;
            sound.playHurt();
            spawnDamageText(p.x, p.y, `-${Math.round(proj.damage)}`, '#ef4444');
            spawnHitParticles(p.x + p.width / 2, p.y + p.height / 2, '#ef4444', 8);
            onUpdateHUD({ ...p });
          }
        }

        // Check Collisions against enemies / boss if owner is player
        if (proj.owner === 'player') {
          enemiesRef.current.forEach((enemy) => {
            if (enemy.state === 'active') {
              const hitEnemy =
                proj.x > enemy.x &&
                proj.x < enemy.x + enemy.width &&
                proj.y > enemy.y &&
                proj.y < enemy.y + enemy.height;

              if (hitEnemy) {
                proj.id = 'remove';
                enemy.hp -= proj.damage;
                enemy.state = enemy.hp <= 0 ? 'dying' : 'active';
                spawnHitParticles(proj.x, proj.y, proj.color, 6);
                spawnDamageText(enemy.x, enemy.y, `-${Math.round(proj.damage)}`);
              }
            }
          });

          const b = bossRef.current;
          if (b && b.state !== 'dead' && b.state !== 'entrance') {
            const hitBoss =
              proj.x > b.x &&
              proj.x < b.x + b.width &&
              proj.y > b.y &&
              proj.y < b.y + b.height;

            if (hitBoss) {
              proj.id = 'remove';
              b.hp -= proj.damage;
              b.state = b.hp <= 0 ? 'dead' : 'active';
              b.hurtTimer = 10;
              sound.playBossHurt();
              spawnHitParticles(proj.x, proj.y, proj.color, 10);
              spawnDamageText(b.x, b.y, `-${Math.round(proj.damage)}`);
            }
          }
        }
      });

      projectilesRef.current = projectilesRef.current.filter((p) => p.id !== 'remove');

      // 11. UPDATE BOSS BEHAVIOR
      const b = bossRef.current;
      if (b) {
        if (b.state === 'active') {
          b.decisionTimer++;

          // Slow drift toward player
          const distToPlayer = p.x - b.x;
          b.direction = distToPlayer > 0 ? 1 : -1;

          if (Math.abs(distToPlayer) > 180) {
            b.vx = b.direction * 1.2;
          } else {
            b.vx *= 0.9;
          }

          b.x += b.vx;

          // AI attack decisions
          if (b.decisionTimer > 100) {
            b.decisionTimer = 0;
            const rand = Math.random();

            if (rand < 0.55) {
              // Attack 1: Ranged attack
              b.state = 'attacking';
              b.attackTimer = 40;
            } else {
              // Attack 2: Spell/Hazard
              b.state = 'spell';
              b.spellTimer = 50;
            }
          }

          // Direct collision box damage
          const hitPlayer =
            b.x < p.x + p.width &&
            b.x + b.width > p.x &&
            b.y < p.y + p.height &&
            b.y + b.height > p.y;

          if (hitPlayer && p.invulnerableTimer <= 0 && p.state !== 'special') {
            p.hp = Math.max(0, p.hp - 16);
            p.state = 'hurt';
            p.hurtTimer = 15;
            p.invulnerableTimer = 45;
            sound.playHurt();
            spawnDamageText(p.x, p.y, `-16`, '#ef4444');
            spawnHitParticles(p.x + p.width / 2, p.y + p.height / 2, '#ef4444', 8);
            onUpdateHUD({ ...p });
          }
        } else if (b.state === 'attacking') {
          b.attackTimer--;
          b.vx = 0;

          // Perform actual release of projectile mid animation
          if (b.attackTimer === 20) {
            sound.playSpecial();

            // Stage custom boss attack patterns
            if (stage.num === 1) {
              // Elder Barkthorn shoots heavy brown seed balls
              projectilesRef.current.push({
                id: `seed-${Date.now()}`,
                x: b.x,
                y: b.y + b.height / 2,
                vx: b.direction * 4.5,
                vy: 0,
                radius: 12,
                color: '#84cc16',
                damage: 15,
                owner: 'boss',
                type: 'slime_spit'
              });
            } else if (stage.num === 2) {
              // Magmator shoots spraying lava wave
              for (let i = -1; i <= 1; i++) {
                projectilesRef.current.push({
                  id: `lava-${Date.now()}-${i}`,
                  x: b.x,
                  y: b.y + b.height / 2,
                  vx: b.direction * 5,
                  vy: i * 1.5,
                  radius: 8,
                  color: '#f97316',
                  damage: 18,
                  owner: 'boss',
                  type: 'fireball'
                });
              }
            } else if (stage.num === 3) {
              // Lich Lord fires homing purple bone shards
              projectilesRef.current.push({
                id: `shard-${Date.now()}`,
                x: b.x,
                y: b.y + 10,
                vx: b.direction * 6,
                vy: (p.y - b.y) * 0.012, // simple vector lead
                radius: 6,
                color: '#c084fc',
                damage: 20,
                owner: 'boss',
                type: 'arrow'
              });
            } else if (stage.num === 4) {
              // Void stalker shoots void beams
              projectilesRef.current.push({
                id: `void-${Date.now()}`,
                x: b.x,
                y: b.y + 20,
                vx: b.direction * 7,
                vy: 0,
                radius: 14,
                color: '#db2777',
                damage: 24,
                owner: 'boss',
                type: 'energy_beam'
              });
            } else if (stage.num === 5) {
              // Ultimate Chaos Dragon spews continuous rapid stars
              for (let i = 0; i < 4; i++) {
                setTimeout(() => {
                  if (!b || b.state === 'dead') return;
                  projectilesRef.current.push({
                    id: `chaos-${Date.now()}-${i}`,
                    x: b.x,
                    y: b.y + 30,
                    vx: b.direction * (6 + i * 0.5),
                    vy: (p.y - b.y) * 0.015,
                    radius: 8,
                    color: '#e2e8f0',
                    damage: 25,
                    owner: 'boss',
                    type: 'fireball'
                  });
                }, i * 120);
              }
            }
          }

          if (b.attackTimer === 0) b.state = 'active';
        } else if (b.state === 'spell') {
          b.spellTimer--;
          b.vx = 0;

          // Release magical high stakes map hazards mid animation
          if (b.spellTimer === 25) {
            sound.playSummon();
            screenShakeRef.current = 8;

            if (stage.num === 1) {
              // Root spikes under player
              spawnDamageText(p.x, GROUND_Y - 40, 'ROOT TRAP!', '#84cc16');
              projectilesRef.current.push({
                id: `root-${Date.now()}`,
                x: p.x,
                y: GROUND_Y - 20,
                vx: 0,
                vy: -5,
                radius: 15,
                color: '#4d7c0f',
                damage: 22,
                owner: 'boss',
                type: 'shockwave'
              });
            } else if (stage.num === 2) {
              // Falling magma debris
              for (let i = 0; i < 5; i++) {
                const dropX = cameraXRef.current + 80 + i * 150;
                projectilesRef.current.push({
                  id: `magmadrop-${Date.now()}-${i}`,
                  x: dropX,
                  y: -10,
                  vx: 0,
                  vy: 5,
                  radius: 8,
                  color: '#ea580c',
                  damage: 25,
                  owner: 'boss',
                  type: 'fireball'
                });
              }
            } else if (stage.num === 3) {
              // Spawn skeleton walkers
              enemiesRef.current.push({
                id: `boss-minion-${Date.now()}`,
                x: b.x - 30,
                y: GROUND_Y - 32,
                vx: -2.2,
                vy: 0,
                width: 24,
                height: 32,
                hp: 35,
                maxHp: 35,
                damage: 10,
                color: '#a855f7',
                type: 'walker',
                state: 'active',
                dieTimer: 0,
                speed: 1,
                points: 200,
                floatOffset: 0
              });
              spawnDamageText(b.x - 30, b.y - 15, 'RISE!', '#a855f7');
            } else if (stage.num === 4) {
              // Void stalker teleports to a random X coordinate on screen
              const teleportX = cameraXRef.current + 100 + Math.random() * (CANVAS_WIDTH - 250);
              spawnHitParticles(b.x + b.width / 2, b.y + b.height / 2, '#db2777', 15);
              b.x = teleportX;
              spawnHitParticles(b.x + b.width / 2, b.y + b.height / 2, '#db2777', 15);
              spawnDamageText(b.x, b.y, 'BLINK!', '#db2777');
            } else if (stage.num === 5) {
              // Colossal meteor shower across the full screen
              spawnDamageText(b.x, b.y - 40, 'METEOR APOCALYPSE!', '#ef4444');
              for (let i = 0; i < 10; i++) {
                setTimeout(() => {
                  if (!b || b.state === 'dead') return;
                  const dropX = cameraXRef.current + Math.random() * CANVAS_WIDTH;
                  projectilesRef.current.push({
                    id: `meteor-${Date.now()}-${i}`,
                    x: dropX,
                    y: -20,
                    vx: -2,
                    vy: 6.5,
                    radius: 12,
                    color: '#ef4444',
                    damage: 30,
                    owner: 'boss',
                    type: 'fireball'
                  });
                }, i * 80);
              }
            }
          }

          if (b.spellTimer === 0) b.state = 'active';
        } else if (b.state === 'dead') {
          // Play explosion and trigger post-fight dialogue
          b.vx = 0;
          b.vy = 0;

          if (!isStageClearTriggered.current) {
            isStageClearTriggered.current = true;
            sound.playExplosion();
            screenShakeRef.current = 15;

            // Spawn immense reward stars
            for (let i = 0; i < 20; i++) {
              spawnParticle(
                b.x + b.width / 2 + (Math.random() - 0.5) * 80,
                b.y + b.height / 2 + (Math.random() - 0.5) * 80,
                (Math.random() - 0.5) * 8,
                -Math.random() * 6,
                '#fbbf24',
                3 + Math.random() * 5,
                0.01,
                'spark'
              );
            }

            p.score += 5000 * stage.num;
            onUpdateHUD({ ...p });

            // Fire dialogueAfter sequence
            setTimeout(() => {
              const afterDialogue = getStageDialogue(stage.num, character.id, false);
              onPostStageDialogue(afterDialogue);
            }, 1500);
          }
        }

        if (b.hurtTimer > 0) b.hurtTimer--;
      }

      // 11B. UPDATE POWER UPS
      powerUpsRef.current.forEach((pu) => {
        // Apply gravity until touching ground
        if (pu.y < GROUND_Y - pu.height) {
          pu.vy += 0.25; // small gravity
        } else {
          pu.y = GROUND_Y - pu.height;
          pu.vy = 0;
        }
        pu.y += pu.vy;

        // Pulse timer for glow/hover effect
        pu.pulseTimer++;

        // Collision detection with player
        const hitPlayer =
          pu.x < p.x + p.width &&
          pu.x + pu.width > p.x &&
          pu.y < p.y + p.height &&
          pu.y + pu.height > p.y;

        if (hitPlayer) {
          // Play pick sound
          sound.playHit();
          
          // Apply power up effect
          if (pu.type === 'heal_hp') {
            const healAmount = Math.round(p.maxHp * 0.35); // heal 35% HP
            p.hp = Math.min(p.maxHp, p.hp + healAmount);
            spawnDamageText(p.x, p.y, `+${healAmount} HP!`, '#10b981');
            spawnHitParticles(pu.x + pu.width / 2, pu.y + pu.height / 2, '#10b981', 12);
          } else if (pu.type === 'add_energy') {
            const energyAmount = 50;
            p.energy = Math.min(p.maxEnergy, p.energy + energyAmount);
            spawnDamageText(p.x, p.y, `+${energyAmount} ENERGY!`, '#3b82f6');
            spawnHitParticles(pu.x + pu.width / 2, pu.y + pu.height / 2, '#3b82f6', 12);
          } else if (pu.type === 'add_summon') {
            p.summonCharge = p.maxSummonCharge;
            spawnDamageText(p.x, p.y, `SUMMON CHARGED!`, '#a855f7');
            spawnHitParticles(pu.x + pu.width / 2, pu.y + pu.height / 2, '#a855f7', 15);
          } else if (pu.type === 'god_creature') {
            spawnDamageText(p.x, p.y, `TRIBAL DEITY RISES!`, '#fbbf24');
            spawnHitParticles(pu.x + pu.width / 2, pu.y + pu.height / 2, '#fbbf24', 20);
            
            // Spawn the god creature!
            // It will be a flying giant entity with a golden aura
            summonsRef.current.push({
              id: `god-${Date.now()}`,
              x: cameraXRef.current - 50,
              y: GROUND_Y - 200, // hovers high in the sky!
              vx: 3.5,
              vy: 0,
              width: 50,
              height: 50,
              hp: 1000, // invincible/huge HP
              maxHp: 1000,
              color: '#fbbf24',
              tribe: 'god',
              state: 'entering',
              attackCooldown: 0,
              jumpCooldown: 0,
              isGod: true
            });
            screenShakeRef.current = 10;
          }

          // Mark power up for removal
          pu.id = 'remove';
          onUpdateHUD({ ...p });
        }
      });

      // Filter collected power ups
      powerUpsRef.current = powerUpsRef.current.filter((pu) => pu.id !== 'remove');

      // 12. UPDATE PARTICLES
      particlesRef.current.forEach((part) => {
        part.x += part.vx;
        part.y += part.vy;
        part.alpha -= part.decay;
        if (part.type === 'spark') {
          part.vy += 0.08; // light gravity for visual weight
        }
      });

      // Filter dead particles
      particlesRef.current = particlesRef.current.filter((p) => p.alpha > 0);

      // 13. RENDER ALL CANVAS DRAWINGS
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (ctx && canvas) {
        // Apply camera screen shake
        ctx.save();
        if (screenShakeRef.current > 0) {
          const dx = (Math.random() - 0.5) * screenShakeRef.current;
          const dy = (Math.random() - 0.5) * screenShakeRef.current;
          ctx.translate(dx, dy);
        }

        ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        // A. BACKGROUND PARALLAX LAYERS DRAW
        // SKY LAYER
        const skyGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
        skyGrad.addColorStop(0, stage.bgColors[0]);
        skyGrad.addColorStop(1, stage.bgColors[1]);
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        // LAYER 2: MOUNTAINS / HIGH SKY CLOUDS (Slower, track 0.15 of camera)
        ctx.fillStyle = stage.bgColors[2];
        const cloudOffset = -(cameraXRef.current * 0.15) % CANVAS_WIDTH;
        ctx.beginPath();
        // Draw custom geometric wavy hills representing distance
        ctx.moveTo(cloudOffset, CANVAS_HEIGHT);
        for (let i = 0; i <= 10; i++) {
          const cx = cloudOffset + i * 100;
          const cy = 200 + Math.sin(i * 1.5) * 20;
          ctx.lineTo(cx, cy);
        }
        ctx.lineTo(cloudOffset + 1000, CANVAS_HEIGHT);
        ctx.closePath();
        ctx.fill();

        // Draw same repeat loop to cover screen right seam gap
        ctx.beginPath();
        ctx.moveTo(cloudOffset + CANVAS_WIDTH, CANVAS_HEIGHT);
        for (let i = 0; i <= 10; i++) {
          const cx = cloudOffset + CANVAS_WIDTH + i * 100;
          const cy = 200 + Math.sin(i * 1.5) * 20;
          ctx.lineTo(cx, cy);
        }
        ctx.lineTo(cloudOffset + CANVAS_WIDTH + 1000, CANVAS_HEIGHT);
        ctx.closePath();
        ctx.fill();

        // LAYER 3: FOREST PILLARS / HOUSES / RUINS SHADOWS (Track 0.4 of camera)
        ctx.fillStyle = stage.bgColors[3];
        const foliageOffset = -(cameraXRef.current * 0.4) % CANVAS_WIDTH;
        ctx.beginPath();
        ctx.moveTo(foliageOffset, CANVAS_HEIGHT);
        for (let i = 0; i <= 12; i++) {
          const cx = foliageOffset + i * 80;
          const cy = 280 + Math.cos(i * 1.1) * 35;
          ctx.lineTo(cx, cy);
        }
        ctx.lineTo(foliageOffset + 1000, CANVAS_HEIGHT);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(foliageOffset + CANVAS_WIDTH, CANVAS_HEIGHT);
        for (let i = 0; i <= 12; i++) {
          const cx = foliageOffset + CANVAS_WIDTH + i * 80;
          const cy = 280 + Math.cos(i * 1.1) * 35;
          ctx.lineTo(cx, cy);
        }
        ctx.lineTo(foliageOffset + CANVAS_WIDTH + 1000, CANVAS_HEIGHT);
        ctx.closePath();
        ctx.fill();

        // TRANSLATE TO LOCAL WORLD SCROLL CAMERA COORDS
        ctx.translate(-cameraXRef.current, 0);

        // B. DRAW GROUND
        ctx.fillStyle = stage.groundColor;
        ctx.fillRect(0, GROUND_Y, stageWidth, CANVAS_HEIGHT - GROUND_Y);

        // Ground border decoration line
        ctx.strokeStyle = '#ffffff25';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, GROUND_Y);
        ctx.lineTo(stageWidth, GROUND_Y);
        ctx.stroke();

        // C. DRAW SUMMONS HELPERS
        summonsRef.current.forEach((sum) => {
          ctx.save();
          ctx.fillStyle = sum.color;
          ctx.strokeStyle = '#000000';
          ctx.lineWidth = 1.5;

          // Cute geometric minion shapes based on character tribe
          if (sum.isGod) {
            // Draw a massive glowing Sun / Thunder Spirit
            ctx.shadowColor = '#fbbf24';
            ctx.shadowBlur = 15;
            
            // Draw golden halo
            ctx.fillStyle = '#f59e0b';
            ctx.beginPath();
            ctx.arc(sum.x + sum.width / 2, sum.y + sum.height / 2, 22, 0, Math.PI * 2);
            ctx.fill();

            // Draw inner core
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(sum.x + sum.width / 2, sum.y + sum.height / 2, 14, 0, Math.PI * 2);
            ctx.fill();

            // Draw crown spikes
            ctx.fillStyle = '#fbbf24';
            for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 4) {
              const spikeLength = 28 + Math.sin(frameCount.current * 0.15 + angle * 4) * 5;
              const sx = sum.x + sum.width / 2 + Math.cos(angle) * spikeLength;
              const sy = sum.y + sum.height / 2 + Math.sin(angle) * spikeLength;
              ctx.beginPath();
              ctx.moveTo(sum.x + sum.width / 2 + Math.cos(angle - 0.2) * 12, sum.y + sum.height / 2 + Math.sin(angle - 0.2) * 12);
              ctx.lineTo(sx, sy);
              ctx.lineTo(sum.x + sum.width / 2 + Math.cos(angle + 0.2) * 12, sum.y + sum.height / 2 + Math.sin(angle + 0.2) * 12);
              ctx.closePath();
              ctx.fill();
            }

            // Draw glowing divine eyes
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(sum.x + sum.width / 2 - 8, sum.y + sum.height / 2 - 3, 4, 6);
            ctx.fillRect(sum.x + sum.width / 2 + 4, sum.y + sum.height / 2 - 3, 4, 6);
          } else if (sum.tribe === 'slime') {
            // Tiny bouncing round gel
            ctx.beginPath();
            ctx.arc(sum.x + sum.width / 2, sum.y + sum.height / 2 + (frameCount.current % 15 < 7 ? -4 : 0), 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            // Tiny eyes
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(sum.x + 10, sum.y + 12, 3, 3);
            ctx.fillRect(sum.x + 16, sum.y + 12, 3, 3);
          } else if (sum.tribe === 'elf') {
            // Slender elf shape
            ctx.fillRect(sum.x + 4, sum.y, 20, sum.height);
            ctx.strokeRect(sum.x + 4, sum.y, 20, sum.height);
            // Draw small bow
            ctx.strokeStyle = '#fbbf24';
            ctx.beginPath();
            ctx.arc(sum.x + 22, sum.y + sum.height / 2, 8, -Math.PI / 2, Math.PI / 2);
            ctx.stroke();
          } else if (sum.tribe === 'dwarf') {
            // Stout short stout rectangle (Miner wheel)
            ctx.fillStyle = '#f59e0b';
            ctx.beginPath();
            ctx.arc(sum.x + 15, sum.y + 16, 14, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            // Wheel spikes
            ctx.strokeStyle = '#ffffff';
            ctx.beginPath();
            ctx.moveTo(sum.x + 15, sum.y + 2);
            ctx.lineTo(sum.x + 15, sum.y + 30);
            ctx.moveTo(sum.x + 2, sum.y + 16);
            ctx.lineTo(sum.x + 28, sum.y + 16);
            ctx.stroke();
          } else if (sum.tribe === 'demon') {
            // Floating fiery imp shapes
            ctx.fillStyle = '#ef4444';
            ctx.beginPath();
            ctx.moveTo(sum.x + 14, sum.y);
            ctx.lineTo(sum.x + 6, sum.y + 14);
            ctx.lineTo(sum.x + 22, sum.y + 14);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            // Wings
            ctx.fillStyle = '#7f1d1d';
            ctx.fillRect(sum.x - 4, sum.y + 4, 8, 4);
            ctx.fillRect(sum.x + 22, sum.y + 4, 8, 4);
          } else {
            // Human Royal Footman (sturdy helmet knight with spear)
            ctx.fillStyle = '#475569';
            ctx.fillRect(sum.x + 2, sum.y, 24, sum.height);
            ctx.strokeRect(sum.x + 2, sum.y, 24, sum.height);
            // Blue mantle
            ctx.fillStyle = '#3b82f6';
            ctx.fillRect(sum.x + 4, sum.y + 12, 20, 10);
            // Spear
            ctx.strokeStyle = '#94a3b8';
            ctx.beginPath();
            ctx.moveTo(sum.x + 26, sum.y - 4);
            ctx.lineTo(sum.x + 26, sum.y + 30);
            ctx.stroke();
          }
          ctx.restore();
        });

        // D. DRAW ENEMIES
        enemiesRef.current.forEach((enemy) => {
          ctx.save();
          ctx.fillStyle = enemy.color;
          ctx.strokeStyle = '#000000';
          ctx.lineWidth = 1.5;

          if (enemy.state === 'dying') {
            // Melts/Shrinks away
            ctx.globalAlpha = Math.max(0, 1 - enemy.dieTimer / 15);
            ctx.translate(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2);
            ctx.scale(1 - enemy.dieTimer / 15, 1 - enemy.dieTimer / 15);
            ctx.translate(-(enemy.x + enemy.width / 2), -(enemy.y + enemy.height / 2));
          }

          // Custom visual shapes for enemy types
          if (enemy.type === 'flyer') {
            // Flying bat wing design
            ctx.beginPath();
            ctx.arc(enemy.x + 13, enemy.y + 10, 10, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            // Wing flaps
            ctx.fillStyle = '#000000';
            ctx.beginPath();
            ctx.moveTo(enemy.x - 6, enemy.y + 6);
            ctx.lineTo(enemy.x + 6, enemy.y + 12);
            ctx.lineTo(enemy.x + 6, enemy.y);
            ctx.closePath();
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(enemy.x + 32, enemy.y + 6);
            ctx.lineTo(enemy.x + 20, enemy.y + 12);
            ctx.lineTo(enemy.x + 20, enemy.y);
            ctx.closePath();
            ctx.fill();
          } else if (enemy.type === 'charger') {
            // Charging horned minion
            ctx.fillRect(enemy.x, enemy.y, 26, 32);
            ctx.strokeRect(enemy.x, enemy.y, 26, 32);
            // White Horns
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.moveTo(enemy.x + 4, enemy.y);
            ctx.lineTo(enemy.x, enemy.y - 10);
            ctx.lineTo(enemy.x + 10, enemy.y);
            ctx.closePath();
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(enemy.x + 22, enemy.y);
            ctx.lineTo(enemy.x + 26, enemy.y - 10);
            ctx.lineTo(enemy.x + 16, enemy.y);
            ctx.closePath();
            ctx.fill();
          } else {
            // standard walking shadow golem
            ctx.fillRect(enemy.x, enemy.y, 26, 32);
            ctx.strokeRect(enemy.x, enemy.y, 26, 32);
            // Glowing red eyes
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(enemy.x + 4, enemy.y + 6, 4, 3);
            ctx.fillRect(enemy.x + 18, enemy.y + 6, 4, 3);
          }

          // Render health bar above tough enemies
          if (enemy.hp < enemy.maxHp && enemy.state === 'active') {
            const hBarW = 26;
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(enemy.x, enemy.y - 10, hBarW, 4);
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(enemy.x, enemy.y - 10, hBarW * (enemy.hp / enemy.maxHp), 4);
          }

          ctx.restore();
        });

        // E. DRAW BOSS
        const b = bossRef.current;
        if (b) {
          ctx.save();
          ctx.fillStyle = stage.bossColor;
          ctx.strokeStyle = '#000000';
          ctx.lineWidth = 2;

          if (b.hurtTimer > 0) {
            // Damage flash white effect
            ctx.fillStyle = '#ffffff';
          }

          if (b.state === 'dead') {
            // Exploding dissolve
            ctx.globalAlpha = 0.5;
            ctx.fillStyle = '#334155';
          }

          // Draw Giant custom stage Boss graphics!
          if (stage.num === 1) {
            // Elder Barkthorn (Ancient Tree monster with root appendages)
            ctx.fillRect(b.x, b.y, b.width, b.height);
            ctx.strokeRect(b.x, b.y, b.width, b.height);
            // Leaf canopy hair
            ctx.fillStyle = '#15803d';
            ctx.fillRect(b.x - 10, b.y - 30, b.width + 20, 35);
            ctx.strokeRect(b.x - 10, b.y - 30, b.width + 20, 35);
          } else if (stage.num === 2) {
            // Magmator Slag Titan (Lumbering lava stone core)
            ctx.fillRect(b.x, b.y, b.width, b.height);
            ctx.strokeRect(b.x, b.y, b.width, b.height);
            // Lava stripes
            ctx.fillStyle = '#f97316';
            ctx.fillRect(b.x + 10, b.y + 20, b.width - 20, 8);
            ctx.fillRect(b.x + 15, b.y + 50, b.width - 30, 8);
          } else if (stage.num === 3) {
            // Lich King Morghur (Floating skeleton with wizard crown and cape)
            ctx.fillRect(b.x + 10, b.y, b.width - 20, b.height);
            ctx.strokeRect(b.x + 10, b.y, b.width - 20, b.height);
            // Wizard Hat
            ctx.fillStyle = '#7c3aed';
            ctx.beginPath();
            ctx.moveTo(b.x + b.width / 2, b.y - 25);
            ctx.lineTo(b.x + 10, b.y);
            ctx.lineTo(b.x + b.width - 10, b.y);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          } else if (stage.num === 4) {
            // Void Stalker (Creepy alien eye cluster)
            ctx.beginPath();
            ctx.arc(b.x + b.width / 2, b.y + b.height / 2, 35, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            // Outer eyeballs
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(b.x + b.width / 2, b.y + b.height / 2, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ec4899';
            ctx.beginPath();
            ctx.arc(b.x + b.width / 2, b.y + b.height / 2, 6, 0, Math.PI * 2);
            ctx.fill();
          } else if (stage.num === 5) {
            // Colossal Chaos Dragon (Massive wings and dragon scales)
            // Body
            ctx.fillRect(b.x, b.y, b.width, b.height);
            ctx.strokeRect(b.x, b.y, b.width, b.height);
            // Dragon horns
            ctx.fillStyle = '#1e293b';
            ctx.beginPath();
            ctx.moveTo(b.x + 15, b.y);
            ctx.lineTo(b.x - 5, b.y - 25);
            ctx.lineTo(b.x + 25, b.y);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            // Large dragon wings
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(b.x + b.width - 5, b.y + 10, 45, 30);
            ctx.strokeRect(b.x + b.width - 5, b.y + 10, 45, 30);
          }

          // Boss Active visual casting auras
          if (b.state === 'attacking') {
            ctx.strokeStyle = '#ea580c';
            ctx.lineWidth = 3;
            ctx.strokeRect(b.x - 4, b.y - 4, b.width + 8, b.height + 8);
          } else if (b.state === 'spell') {
            ctx.strokeStyle = '#c084fc';
            ctx.lineWidth = 3.5;
            ctx.strokeRect(b.x - 6, b.y - 6, b.width + 12, b.height + 12);
          }

          // Draw Boss HUD Name & HP above arena top center
          ctx.restore();
          ctx.save();
          // Translate to screen coords (don't translate with camera view scroll)
          ctx.translate(cameraXRef.current, 0);
          const bossBarW = 400;
          const bossBarX = (CANVAS_WIDTH - bossBarW) / 2;

          ctx.fillStyle = '#090d16cc';
          ctx.fillRect(bossBarX - 10, 30, bossBarW + 20, 36);
          ctx.strokeStyle = stage.bossColor;
          ctx.lineWidth = 1.5;
          ctx.strokeRect(bossBarX - 10, 30, bossBarW + 20, 36);

          // Name
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 11px monospace';
          ctx.fillText(stage.bossName.toUpperCase(), bossBarX, 45);

          // HP Fill
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(bossBarX, 50, bossBarW, 8);
          ctx.fillStyle = stage.bossColor;
          ctx.fillRect(bossBarX, 50, bossBarW * (b.hp / b.maxHp), 8);
          ctx.restore();
        }

        // E2. DRAW POWER UPS
        powerUpsRef.current.forEach((pu) => {
          ctx.save();
          // Bounce/Hover effect using sine wave
          const hoverY = Math.sin(pu.pulseTimer * 0.1) * 4;
          
          // Draw outer glowing halo
          ctx.shadowColor = pu.glowColor;
          ctx.shadowBlur = 12 + Math.sin(pu.pulseTimer * 0.1) * 5;
          ctx.fillStyle = pu.color;
          
          // Draw power up container (diamond shield)
          ctx.beginPath();
          ctx.moveTo(pu.x + pu.width / 2, pu.y + hoverY);
          ctx.lineTo(pu.x + pu.width, pu.y + pu.height / 2 + hoverY);
          ctx.lineTo(pu.x + pu.width / 2, pu.y + pu.height + hoverY);
          ctx.lineTo(pu.x, pu.y + pu.height / 2 + hoverY);
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          // Draw symbol inside
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 11px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.shadowBlur = 0; // disable shadow for crisp text inside

          let symbol = '';
          if (pu.type === 'heal_hp') symbol = 'HP';
          else if (pu.type === 'add_energy') symbol = 'SP';
          else if (pu.type === 'add_summon') symbol = '⚡';
          else if (pu.type === 'god_creature') symbol = '👑';

          ctx.fillText(symbol, pu.x + pu.width / 2, pu.y + pu.height / 2 + hoverY);
          ctx.restore();
        });

        // F. DRAW PROJECTILES
        projectilesRef.current.forEach((proj) => {
          ctx.save();
          ctx.fillStyle = proj.color;
          ctx.shadowColor = proj.color;
          ctx.shadowBlur = 8;

          ctx.beginPath();
          ctx.arc(proj.x, proj.y, proj.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });

        // G. DRAW PARTICLES
        particlesRef.current.forEach((part) => {
          ctx.save();
          ctx.globalAlpha = part.alpha;
          ctx.fillStyle = part.color;

          if (part.type === 'text' && part.text) {
            ctx.font = 'bold 13px monospace';
            ctx.fillText(part.text, part.x, part.y);
          } else {
            ctx.fillRect(part.x, part.y, part.size, part.size);
          }
          ctx.restore();
        });

        // H. DRAW PLAYER HERO
        ctx.save();
        if (p.hurtTimer > 0 || (p.invulnerableTimer > 0 && Math.floor(frameCount.current / 4) % 2 === 0)) {
          // Hurt flashes or invulnerability frames blinking
          ctx.globalAlpha = 0.55;
        }

        // Draw Player core visual rectangle
        ctx.fillStyle = character.spriteColor;
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;
        ctx.fillRect(p.x, p.y, p.width, p.height);
        ctx.strokeRect(p.x, p.y, p.width, p.height);

        // Eyes based on moving direction
        ctx.fillStyle = '#000000';
        const eyeOffset = p.direction === 1 ? p.width - 10 : 4;
        ctx.fillRect(p.x + eyeOffset, p.y + 10, 3, 5);
        ctx.fillRect(p.x + eyeOffset + 4, p.y + 10, 3, 5);

        // Glowing Shield or Special active outline
        if (p.state === 'special' && character.id === 'human') {
          // Golden charging shield sphere
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(p.x + p.width / 2, p.y + p.height / 2, p.height / 2 + 5, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Draw Tribal Weapons & Attacks
        if (character.id === 'human') {
          // Arthur's broadsword
          ctx.strokeStyle = '#94a3b8';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          if (p.state === 'attacking') {
            // sword slash swing trajectory arc
            ctx.arc(p.x + p.width / 2 + (20 * p.direction), p.y + p.height / 2, 22, -Math.PI / 4, Math.PI / 4);
          } else {
            // sword sheathed or held
            ctx.moveTo(p.x + (p.direction === 1 ? p.width : -4), p.y + 16);
            ctx.lineTo(p.x + (p.direction === 1 ? p.width + 12 : -16), p.y - 2);
          }
          ctx.stroke();
        } else if (character.id === 'elf') {
          // Lyra's longbow
          ctx.strokeStyle = '#10b981';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(p.x + (p.direction === 1 ? p.width : 0), p.y + p.height / 2, 14, -Math.PI / 2, Math.PI / 2);
          ctx.stroke();
        } else if (character.id === 'dwarf') {
          // Thorin's runic hammer
          ctx.fillStyle = '#b45309';
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 1.5;
          ctx.fillRect(p.x + (p.direction === 1 ? p.width - 2 : -12), p.y + 15, p.direction * 14, 4); // Handle
          ctx.fillRect(p.x + (p.direction === 1 ? p.width + 12 : -24), p.y + 5, 12, 24); // Hammer Head
          ctx.strokeRect(p.x + (p.direction === 1 ? p.width + 12 : -24), p.y + 5, 12, 24);
        } else if (character.id === 'demon') {
          // Malakor's hellfire flames
          ctx.fillStyle = '#ef4444';
          ctx.beginPath();
          ctx.arc(p.x + (p.direction === 1 ? p.width - 2 : 2), p.y + 24, 6 + Math.sin(frameCount.current * 0.2) * 2, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();

        // I. BOSS WARNING BANNER
        if (isDialogueTriggered.current && !isBossSpawned.current && frameCount.current % 30 < 20) {
          ctx.save();
          ctx.translate(cameraXRef.current, 0);
          ctx.fillStyle = '#ef4444';
          ctx.font = 'black 20px monospace';
          ctx.textAlign = 'center';
          ctx.fillText('WARNING: BOSS AHEAD!', CANVAS_WIDTH / 2, 180);
          ctx.restore();
        }

        ctx.restore(); // screen shake restore
      }

      // Check ultimate victory
      if (b && b.state === 'dead' && stage.num === 5 && !isVictoryTriggered.current) {
        isVictoryTriggered.current = true;
        setTimeout(() => {
          onVictory(p.score);
        }, 2500);
      }

      animationId = requestAnimationFrame(gameLoop);
    };

    animationId = requestAnimationFrame(gameLoop);

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [stage, character, activeTouchKeys]);

  // Handle manual trigger when dialog finishes
  useEffect(() => {
    // If dialogue is completed externally and we are locked in pre-boss stage
    // triggerBossActiveBattle() is called to let the fight commence!
  }, []);

  // Expose triggers
  useEffect(() => {
    (window as any).triggerStartBossFight = () => {
      isDialogueTriggered.current = false;
      isBossSpawned.current = true;
      sound.playSummon(); // roar cue

      // Spawn Boss
      bossRef.current = {
        x: cameraXRef.current + CANVAS_WIDTH - 120,
        y: stage.num === 5 ? GROUND_Y - 110 : GROUND_Y - 80,
        width: stage.num === 5 ? 85 : 60,
        height: stage.num === 5 ? 110 : 80,
        hp: stage.bossMaxHp,
        maxHp: stage.bossMaxHp,
        vx: -1.0,
        vy: 0,
        state: 'active',
        direction: -1,
        attackTimer: 0,
        spellTimer: 0,
        hurtTimer: 0,
        decisionTimer: 0,
        phase: 1
      };
    };

    (window as any).triggerAdvanceNextStage = () => {
      isStageClearTriggered.current = false;
      onStageClear(playerRef.current.score, playerRef.current.lives);
    };

    return () => {
      delete (window as any).triggerStartBossFight;
      delete (window as any).triggerAdvanceNextStage;
    };
  }, [stage, character]);

  return (
    <div className="relative w-full aspect-video rounded-2xl border border-slate-800 overflow-hidden shadow-2xl bg-black" id="canvas-wrapper">
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        className="w-full h-full block"
        id="game-canvas"
      />
    </div>
  );
}

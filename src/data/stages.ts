import { Stage, Tribe, DialogueLine } from '../types';

export const STAGES: Omit<Stage, 'dialogueBefore' | 'dialogueAfter'>[] = [
  {
    num: 1,
    name: 'Whispering Forest',
    theme: 'Forest Wilderness',
    bossName: 'Elder Barkthorn',
    bossMaxHp: 200,
    bossColor: '#4d7c0f', // deep green-700
    bossDescription: 'A colossal ancient treant corrupted by dark shadow rot, throwing massive boulder-like seeds and roots.',
    bgColors: ['#ecfdf5', '#a7f3d0', '#6ee7b7', '#34d399'], // Emerald green theme
    groundColor: '#14532d', // deep forest green
  },
  {
    num: 2,
    name: 'Ironforge Mountain',
    theme: 'Volcanic Peak',
    bossName: 'Slag Titan Magmator',
    bossMaxHp: 350,
    bossColor: '#ea580c', // orange-600
    bossDescription: 'A lumbering lava golem born in the heart of the great forge, spraying molten rocks and ground-shaking fire waves.',
    bgColors: ['#fef2f2', '#fecaca', '#fca5a5', '#f87171'], // Volcanic red theme
    groundColor: '#451a03', // dark volcanic stone brown
  },
  {
    num: 3,
    name: 'Citadel of Shadows',
    theme: 'Ruined Gothic Castle',
    bossName: 'Lich King Morghur',
    bossMaxHp: 500,
    bossColor: '#7c3aed', // purple-600
    bossDescription: 'An undead sovereign floating above the gargoyles, summoning bone shards and firing shadow orbs.',
    bgColors: ['#faf5ff', '#e9d5ff', '#d8b4fe', '#c084fc'], // Purple gothic theme
    groundColor: '#1e1b4b', // deep obsidian indigo
  },
  {
    num: 4,
    name: 'Abyssal Rift',
    theme: 'Deep Crystalline Cave',
    bossName: 'Void Stalker Gorgonus',
    bossMaxHp: 700,
    bossColor: '#db2777', // pink-600
    bossDescription: 'A multi-eyed horror lurking in the rift, shooting void beams and teleporting around the arena.',
    bgColors: ['#fdf2f8', '#fbcfe8', '#f9a8d4', '#f472b6'], // Crystalline violet theme
    groundColor: '#311042', // void dark magenta
  },
  {
    num: 5,
    name: 'Chaos Sanctum',
    theme: 'Ethereal Cosmic Gates',
    bossName: 'The Chaos Dragon',
    bossMaxHp: 1000,
    bossColor: '#1e293b', // slate-800
    bossDescription: 'The primordial core of the shadow corruption, attacking with meteor storms, wing gusts, and colossal energy breath.',
    bgColors: ['#f8fafc', '#e2e8f0', '#cbd5e1', '#94a3b8'], // Cosmic silver/slate theme
    groundColor: '#0f172a', // deep space slate blue
  }
];

export function getStageDialogue(stageNum: number, characterId: Tribe, isBefore: boolean): DialogueLine[] {
  if (isBefore) {
    switch (stageNum) {
      case 1:
        switch (characterId) {
          case 'human':
            return [
              { speaker: 'boss', text: 'Arthur! A puny human knight dares enter my corrupted woods?' },
              { speaker: 'player', text: 'I stand for the light of Solaria, Elder! Prepare to be cleansed!' },
              { speaker: 'boss', text: 'Your steel will rust, and your shield will shatter! Feel the rot!' }
            ];
          case 'elf':
            return [
              { speaker: 'boss', text: 'Lyra... you have abandoned your post at the canopy. The rot is inevitable!' },
              { speaker: 'player', text: 'I will free your spirit from this poison, Barkthorn! Stand down!' },
              { speaker: 'boss', text: 'The World Tree is already ours. You will feed its decaying roots!' }
            ];
          case 'dwarf':
            return [
              { speaker: 'boss', text: 'A smelly dwarf in my forest? Go back to your stone mines, dweller!' },
              { speaker: 'player', text: 'Your branches make great firewood, tree-beard! Taste my hammer!' },
              { speaker: 'boss', text: 'Crude stone-clipper! I will crush you into soil!' }
            ];
          case 'demon':
            return [
              { speaker: 'boss', text: 'Foul demon! You bring hellfire to my sacred whispering canopy?!' },
              { speaker: 'player', text: 'My fire will burn away your rot, old tree. It is time to embrace the embers.' },
              { speaker: 'boss', text: 'You are an outcast of your own kin! Your flame will wither here!' }
            ];
          case 'slime':
            return [
              { speaker: 'boss', text: 'What is this bouncy jelly? Be gone, squishy marsh-pest!' },
              { speaker: 'player', text: 'Splat! *angry pink bubble noises* (You made my puddle salty! Prepare to be bounced!)' },
              { speaker: 'boss', text: 'Disgusting puddle of slime! I will absorb you as fertilizer!' }
            ];
        }
        break;

      case 2:
        switch (characterId) {
          case 'human':
            return [
              { speaker: 'boss', text: 'Humans are soft and weak. You will melt in my presence!' },
              { speaker: 'player', text: 'My shield is forged in the fires of courage! Your flames cannot pierce it!' },
              { speaker: 'boss', text: 'We will see how brave you are when you are buried in liquid slag!' }
            ];
          case 'elf':
            return [
              { speaker: 'boss', text: 'An elf in the volcanic heights? You will burn like dry kindling!' },
              { speaker: 'player', text: 'The cool winds of Whisperwood will freeze your molten core, giant!' },
              { speaker: 'boss', text: 'Wind only fans my flames! I will reduce you to ash!' }
            ];
          case 'dwarf':
            return [
              { speaker: 'boss', text: 'Thorin! This forge belongs to the magma-born now!' },
              { speaker: 'player', text: "You're sitting on MY anvil, you overgrown pile of slag! Time to remodel!" },
              { speaker: 'boss', text: 'You dare challenge the titan? I will forge your tomb from your own hammer!' }
            ];
          case 'demon':
            return [
              { speaker: 'boss', text: 'Malakor... the rogue exile. Playing hero for the surface dwellers?' },
              { speaker: 'player', text: 'I belong to no one. But your fire is weak compared to my purgatory!' },
              { speaker: 'boss', text: 'Traitor! The Shadow Council ordered your ashes scattered. I will comply!' }
            ];
          case 'slime':
            return [
              { speaker: 'boss', text: 'Mmm, boiled jelly. You will evaporate in a single blast, slime!' },
              { speaker: 'player', text: 'Gloop! *bouncy splash* (You are way too hot, mister golem! Cooling you down!)' },
              { speaker: 'boss', text: 'Bubbly nuisance! Sizzle away under my feet!' }
            ];
        }
        break;

      case 3:
        switch (characterId) {
          case 'human':
            return [
              { speaker: 'boss', text: 'Another righteous crusader. You will make a fine general in my army of bone.' },
              { speaker: 'player', text: 'You will not claim another soul, Lich King! Solaria guide my sword!' },
              { speaker: 'boss', text: 'Your light is an illusion. The dark night is eternal.' }
            ];
          case 'elf':
            return [
              { speaker: 'boss', text: 'An elf... your centuries of life will feed my phylactery well.' },
              { speaker: 'player', text: 'My arrows carry the breath of life itself. Return to the dirt, shadow!' },
              { speaker: 'boss', text: 'Life is but a fleeting moment. Death is the absolute truth!' }
            ];
          case 'dwarf':
            return [
              { speaker: 'boss', text: 'Dwarven bones are heavy and hard to animate, but they make sturdy shield-skeletons.' },
              { speaker: 'player', text: "Try animating yourself after I smash your royal skull to powder!" },
              { speaker: 'boss', text: 'Impertinent dwarf! Feel the cold grip of the grave!' }
            ];
          case 'demon':
            return [
              { speaker: 'boss', text: 'Ah, the demon outcast. Wasting your infernal power on righteousness.' },
              { speaker: 'player', text: 'Your cold death means nothing to the fire burning in my soul!' },
              { speaker: 'boss', text: 'Then I shall snuff out your little flame and raise your corpse as my champion.' }
            ];
          case 'slime':
            return [
              { speaker: 'boss', text: 'How do I even raise a skeleton from... liquid jelly? Most puzzling.' },
              { speaker: 'player', text: 'Squish! *wobbly slime wobble* (I have no bones to break, skeleton man! Slime splash!)' },
              { speaker: 'boss', text: 'Useless pile of goo! I will freeze you solid and shatter you!' }
            ];
        }
        break;

      case 4:
        switch (characterId) {
          case 'human':
            return [
              { speaker: 'boss', text: 'The light of humanity is but a tiny, insignificant flicker in the void.' },
              { speaker: 'player', text: 'A flicker is all I need to guide my path and strike down your shadows!' },
              { speaker: 'boss', text: 'Then step into the dark, little spark, and be extinguished!' }
            ];
          case 'elf':
            return [
              { speaker: 'boss', text: 'Your stars will fade into the black abyss, little warden.' },
              { speaker: 'player', text: 'The stars shine brightest in the deepest dark. Prepare to be blinded!' },
              { speaker: 'boss', text: 'Your optimism is pathetic. The rift consumes all stars!' }
            ];
          case 'dwarf':
            return [
              { speaker: 'boss', text: 'You mined too deep, dwarf. You found your own grave.' },
              { speaker: 'player', text: "I've mined worse than you for breakfast, shadow-bug! Let's cracking!" },
              { speaker: 'boss', text: 'Your metallic hammer is nothing compared to the gravity of the void!' }
            ];
          case 'demon':
            return [
              { speaker: 'boss', text: 'Malakor... the high council has ordered your final demise.' },
              { speaker: 'player', text: "They sent a creeping worm to do a lord's work? Let's end this!" },
              { speaker: 'boss', text: 'Your pride will be your downfall. The void watches and hungers!' }
            ];
          case 'slime':
            return [
              { speaker: 'boss', text: 'The void swallows all matter... including your gelatinous form.' },
              { speaker: 'player', text: 'Pop! *neon slime shine* (I am too bouncy, you will choke if you swallow me!)' },
              { speaker: 'boss', text: 'Such simple thoughts. I will digest your jelly in the cosmic void!' }
            ];
        }
        break;

      case 5:
        switch (characterId) {
          case 'human':
            return [
              { speaker: 'boss', text: 'The age of humanity ends here, Arthur of Aegis!' },
              { speaker: 'player', text: 'For Solaria! For the Vanguard! The final seal will be shut today!' },
              { speaker: 'boss', text: 'Your little sword cannot puncture the cosmos! Behold primordial doom!' }
            ];
          case 'elf':
            return [
              { speaker: 'boss', text: 'The World Tree will wither, Lyra. And you will wither with it!' },
              { speaker: 'player', text: 'Its leaves will whisper my victory forever! Die, cosmic worm!' },
              { speaker: 'boss', text: 'Your forest was just a speck in my vision. Feel the cosmic tempest!' }
            ];
          case 'dwarf':
            return [
              { speaker: 'boss', text: 'Your mountain will crumble to stardust under my wings, Thorin!' },
              { speaker: 'player', text: 'Dwarven steel never crumbles! For the Ironforge clan and the ancestors!' },
              { speaker: 'boss', text: 'I will forge your entire race into a belt of dead asteroids!' }
            ];
          case 'demon':
            return [
              { speaker: 'boss', text: 'You turned your back on the pure darkness, Malakor. Foolish!' },
              { speaker: 'player', text: 'I chose the flame that purges, not the shadow that enslaves! Taste purgatory!' },
              { speaker: 'boss', text: 'Rebel prince! I will strip the fire from your bones and leave you frozen!' }
            ];
          case 'slime':
            return [
              { speaker: 'boss', text: 'A mere jelly-slime dares challenge the core of all existence?' },
              { speaker: 'player', text: 'BOUNCE! *colossal colorful slime rumble* (Ultimate giant slime jump! Squish time!)' },
              { speaker: 'boss', text: 'I will scatter your liquid soul across five million dimensions!' }
            ];
        }
        break;
    }
  } else {
    // Post-battle dialogues
    switch (stageNum) {
      case 1:
        return [
          { speaker: 'player', text: 'The forest corruption is fading... Barkthorn is at peace.' },
          { speaker: 'player', text: 'But the source comes from deeper inside the fiery volcanic peaks. I must press on!' }
        ];
      case 2:
        return [
          { speaker: 'player', text: 'The Slag Titan is cooled. The mountain forge breaths once more.' },
          { speaker: 'player', text: 'Yet, the dark magic flows towards the Gothic Citadel. The dead are rising... I must go!' }
        ];
      case 3:
        return [
          { speaker: 'player', text: 'The Lich King has crumbled. His skeletal army returns to dust.' },
          { speaker: 'player', text: 'The air grows heavy... a massive void rift is tearing open in the cavern depths. Let us venture in!' }
        ];
      case 4:
        return [
          { speaker: 'player', text: 'The Void Stalker has been cast back into the dimensional rift.' },
          { speaker: 'player', text: 'I can see the Chaos Sanctum shining above the stars... This is it. The final stand.' }
        ];
      case 5:
        return [
          { speaker: 'player', text: 'It is done. The Chaos Dragon is defeated, and the cosmic rift is sealed.' },
          { speaker: 'player', text: 'The realms are safe, and light returns to the lands.' }
        ];
    }
  }
  return [];
}

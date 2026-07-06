import { Character } from '../types';

export const CHARACTERS: Character[] = [
  {
    id: 'human',
    name: 'Arthur of Solaria',
    tribe: 'Human Vanguard',
    story: 'A legendary knight of the Royal Vanguard who wields a broadsword and the legendary Shield of Aegis, fighting to restore peace and unify the fractured realms.',
    intro: [
      'Solaria was once a kingdom of radiant light and prosperity. But as the dark corruption rose, ancient seals cracked open, spewing rogue monsters across all regions.',
      'Arthur, a brave knight of the Vanguard, is tasked with restoring order. Armed with his trusty steel blade and the magical Aegis Shield, he marches into battle.',
      'To save his people, Arthur must venture through the wilderness, traverse volcanic caverns, and breach the Chaos Sanctum to seal the rift forever.'
    ],
    ending: [
      'With the Chaos Dragon defeated and the rift sealed, Arthur returned to Solaria as a beacon of unity and hope.',
      'The human kingdom and the other tribes celebrated his triumph, declaring a new age of peace and mutual respect across the lands.',
      "Arthur's sword was laid to rest, but his courage remains etched in history for generations to come."
    ],
    stats: {
      hp: 120,
      attack: 15,
      speed: 1.0,
      special: 25,
    },
    color: '#3b82f6', // Tailwind blue-500
    accentColor: '#1d4ed8', // Tailwind blue-700
    borderColor: 'border-blue-500/30',
    spriteColor: '#5fa2ff', // Light blue
    summonName: 'Royal Footmen',
    summonDescription: 'Summons 5 armored Royal Footmen rushing forward with shields and spears to impale all enemies.'
  },
  {
    id: 'elf',
    name: 'Lyra of Whisperwood',
    tribe: 'Whisperwood Elves',
    story: 'Warden of the canopy, Lyra utilizes her celestial longbow and wind magic to purify the corruption creeping up the roots of the World Tree.',
    intro: [
      'Whisperwood, the ancient sanctuary of the elves, has fallen quiet. A dark violet rot is spreading up the roots of the sacred World Tree.',
      'Lyra, the chosen Warden of the Whisperwood, steps forward. Armed with her celestial bow, she can channel wind currents to glide and strike from afar.',
      'She must venture out of her quiet forest, following the path of rot, to defeat the bosses behind the corruption and purify the sacred seed.'
    ],
    ending: [
      'As the Chaos Dragon dissolved into dust, a wave of pure emerald light washed over the world.',
      'Lyra returned to Whisperwood to find the World Tree in magnificent bloom, its roots cleansed and glowing with vital energy.',
      'The forest spirits sang beautiful melodies of her triumph, and she was crowned the High Guardian of the Woods.'
    ],
    stats: {
      hp: 90,
      attack: 12,
      speed: 1.25,
      special: 30,
    },
    color: '#10b981', // Tailwind emerald-500
    accentColor: '#047857', // Tailwind emerald-700
    borderColor: 'border-emerald-500/30',
    spriteColor: '#34d399', // Emerald green
    summonName: 'Forest Archers',
    summonDescription: 'Summons 5 Woodland Elven Archers who fire rapid, piercing magical arrows across the entire screen.'
  },
  {
    id: 'dwarf',
    name: 'Thorin Goldhammer',
    tribe: 'Ironforge Dwarves',
    story: 'A master blacksmith and cavern warrior who refuses to let the great Under-Mountain vaults be defiled. He pulverizes foes with his thunderous runic hammer.',
    intro: [
      'The Great Under-Mountain, home to the Ironforge clan, echoes with the sound of steel and magma.',
      'The legendary subterranean smithy has been overrun by stone golems and lava beasts. Thorin Goldhammer, forging master, will stand for it no longer.',
      'Grasping his thunderous runic hammer, Thorin sets off to pulverize the cave dwellers and reclaim the halls of his ancestors.'
    ],
    ending: [
      'Thorin slammed his heavy runic hammer onto the central anvil, sparks of liquid gold flying through the underground halls.',
      'The Great Forge roared back to life, and the dwarves cheered, clinking heavy mugs of ale in honor of their greatest warrior.',
      'The mountain was reclaimed, and the under-world remained safe under the vigilant watch of Thorin Goldhammer.'
    ],
    stats: {
      hp: 150,
      attack: 18,
      speed: 0.8,
      special: 35,
    },
    color: '#f59e0b', // Tailwind amber-500
    accentColor: '#b45309', // Tailwind amber-700
    borderColor: 'border-amber-500/30',
    spriteColor: '#fbbf24', // Amber gold
    summonName: 'Miner Cohort',
    summonDescription: 'Summons 5 sturdy Miner Dwarves rolling forward with spinning pickaxes, dealing heavy contact damage.'
  },
  {
    id: 'demon',
    name: 'Malakor the Rogue',
    tribe: 'Abyssal Outcasts',
    story: 'Exiled from the Nether Abyss for showing mercy, Malakor commands black hellfire to burn away the shadow corruption and restore his clan’s honor.',
    intro: [
      'The Nether Abyss is a dark place of sulfur and lava, governed by strict demonic codes of honor.',
      'Malakor was cast out when he refused to slaughter innocent surface villagers, branded as a traitor by the corrupt Shadow Council.',
      'To prove his honor and redeem his name, Malakor channels the dark purgatory flames to burn both rogue demons and surface threats.'
    ],
    ending: [
      'As the Chaos Dragon fell, Malakor stood amidst the embers. The shadow magic corrupting the Demonic Council evaporated.',
      'Welcomed back to the Abyss with open arms, the outcast prince was crowned the new Lord of Cinders.',
      'He established a treaty with the surface, ensuring that fire would henceforth protect, rather than destroy.'
    ],
    stats: {
      hp: 110,
      attack: 16,
      speed: 1.1,
      special: 28,
    },
    color: '#ef4444', // Tailwind red-500
    accentColor: '#b91c1c', // Tailwind red-700
    borderColor: 'border-red-500/30',
    spriteColor: '#f87171', // Fiery red
    summonName: 'Imp Swarm',
    summonDescription: 'Summons 5 flying Imp Familiars who swarm the screen, hurling explosive fireballs at targets.'
  },
  {
    id: 'slime',
    name: 'Bubbles the Bouncy',
    tribe: 'Gelatinous Marsh',
    story: 'An incredibly resilient and bouncy gelatinous being who seeks to save the drying Slime Marshes by obtaining the legendary Primordial Elixir.',
    intro: [
      'Deep in the damp, misty Slime Marshes, the water is turning to ash. Heavy volcanic heat is evaporating the slime pools.',
      'Bubbles, an exceptionally bouncy and friendly gel-being, decides to bounce into action to save his blobby family.',
      'Armed with sticky bubbles and gravity-defying leap slams, Bubbles sets off on a gooey quest to retrieve the legendary Primordial Elixir.'
    ],
    ending: [
      'Bubbles bounced onto the highest altar, retrieving the glowing blue vial of Primordial Elixir.',
      'Returning to the Slime Marshes, Bubbles dissolved the liquid into the dried beds. Instantly, the marsh expanded with beautiful, colorful slimes!',
      'Bubbles was declared the grand Supreme Emperor of Slimes, bouncing high into the sky in celebration.'
    ],
    stats: {
      hp: 130,
      attack: 10,
      speed: 1.15,
      special: 22,
    },
    color: '#ec4899', // Tailwind pink-500
    accentColor: '#be185d', // Tailwind pink-700
    borderColor: 'border-pink-500/30',
    spriteColor: '#f472b6', // Pink slime
    summonName: 'Slime Family',
    summonDescription: 'Summons 5 tiny Bouncy Slimes who roll and jump wildly across the screen, absorbing or popping on contact with foes.'
  }
];

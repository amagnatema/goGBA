export type GameFaq = {
  question: string;
  answer: string;
};

export type GameEntry = {
  slug: string;
  title: string;
  shortTitle: string;
  metaTitle: string;
  metaDescription: string;
  description: string;
  genre: string;
  releaseYear: number;
  publisher: string;
  developer: string;
  players: string;
  region: string;
  difficulty: "Relaxed" | "Moderate" | "Challenging";
  keywords: string[];
  highlights: string[];
  howToPlay: string[];
  faqs: GameFaq[];
};

export const games = [
  {
    slug: "pokemon-fire-red",
    title: "Pokemon Fire Red",
    shortTitle: "Fire Red",
    metaTitle: "Pokemon Fire Red Online",
    metaDescription:
      "Play Pokemon Fire Red online in a browser GBA emulator with local saves, keyboard controls, and mobile touch controls.",
    description:
      "Return to Kanto with a sharper Game Boy Advance presentation, classic monster collecting, and a smooth route structure that works especially well for short browser sessions.",
    genre: "RPG",
    releaseYear: 2004,
    publisher: "Nintendo",
    developer: "Game Freak",
    players: "1 player",
    region: "Game Boy Advance",
    difficulty: "Moderate",
    keywords: ["pokemon fire red online", "gba pokemon emulator", "play pokemon gba"],
    highlights: [
      "Classic Kanto adventure with GBA-era polish.",
      "Local save states make gyms, caves, and rival battles easy to resume.",
      "Works with keyboard and touch controls in RetroPixel.",
    ],
    howToPlay: [
      "Open RetroPixel and choose a legally owned Pokemon Fire Red .gba file.",
      "Use the on-screen controls or keyboard mapping to move, battle, and open menus.",
      "Save through the in-game menu and use RetroPixel save states for quick checkpoints.",
    ],
    faqs: [
      {
        question: "Can I play Pokemon Fire Red without installing an emulator?",
        answer: "Yes. RetroPixel runs in a modern browser, so you can load your local .gba file without installing a desktop emulator.",
      },
      {
        question: "Does this page provide a Pokemon Fire Red ROM download?",
        answer: "No. RetroPixel does not provide ROM downloads. Use a legally owned local .gba file.",
      },
      {
        question: "Can Pokemon Fire Red save in the browser?",
        answer: "Yes. RetroPixel stores saves locally in your browser using SRAM and save states.",
      },
    ],
  },
  {
    slug: "pokemon-emerald",
    title: "Pokemon Emerald",
    shortTitle: "Emerald",
    metaTitle: "Pokemon Emerald Online",
    metaDescription:
      "Play Pokemon Emerald online with RetroPixel, a browser GBA emulator for Hoenn adventures, local saves, and touch controls.",
    description:
      "Explore Hoenn, tackle the Battle Frontier, and keep long RPG progress local in the browser with quick save-state support.",
    genre: "RPG",
    releaseYear: 2004,
    publisher: "Nintendo",
    developer: "Game Freak",
    players: "1 player",
    region: "Game Boy Advance",
    difficulty: "Moderate",
    keywords: ["pokemon emerald online", "play pokemon emerald gba", "hoenn gba emulator"],
    highlights: [
      "Hoenn campaign with expanded post-game challenges.",
      "Great fit for save states before gyms, contests, and Frontier battles.",
      "Playable on desktop keyboards and mobile touch screens.",
    ],
    howToPlay: [
      "Load your legally owned Pokemon Emerald .gba file in RetroPixel.",
      "Map controls or use the touch overlay to explore Hoenn.",
      "Keep browser storage enabled so SRAM and save states remain available.",
    ],
    faqs: [
      {
        question: "Is Pokemon Emerald playable on mobile browsers?",
        answer: "Yes. RetroPixel includes touch controls for phones and tablets.",
      },
      {
        question: "Will my Pokemon Emerald progress stay after closing the tab?",
        answer: "Progress can persist locally when browser storage is available and not cleared.",
      },
      {
        question: "Are link cable features supported online?",
        answer: "RetroPixel is focused on local single-player browser emulation, so link cable features are not provided.",
      },
    ],
  },
  {
    slug: "metroid-fusion",
    title: "Metroid Fusion",
    shortTitle: "Metroid Fusion",
    metaTitle: "Metroid Fusion Online",
    metaDescription:
      "Play Metroid Fusion online in RetroPixel with responsive browser GBA controls and local save-state support.",
    description:
      "Guide Samus through a tense, mission-driven adventure where quick action, map reading, and precise movement shine in a compact GBA format.",
    genre: "Action adventure",
    releaseYear: 2002,
    publisher: "Nintendo",
    developer: "Nintendo R&D1",
    players: "1 player",
    region: "Game Boy Advance",
    difficulty: "Challenging",
    keywords: ["metroid fusion online", "play metroid fusion gba", "gba action adventure"],
    highlights: [
      "Fast action with a clear mission structure.",
      "Save states are useful before boss fights and escape routes.",
      "Crisp controls for keyboard-focused play.",
    ],
    howToPlay: [
      "Choose your local Metroid Fusion .gba file in the emulator.",
      "Use keyboard controls for movement, aiming, jumping, and firing.",
      "Create save states before boss rooms or difficult platforming sections.",
    ],
    faqs: [
      {
        question: "Is Metroid Fusion good for short browser sessions?",
        answer: "Yes. Its mission rooms and save stations make it easy to play in focused bursts.",
      },
      {
        question: "Does RetroPixel support Metroid Fusion save states?",
        answer: "Yes. Save states can be stored locally in the browser.",
      },
      {
        question: "Do I need a controller to play Metroid Fusion online?",
        answer: "No. Keyboard controls and mobile touch controls are available.",
      },
    ],
  },
  {
    slug: "mother-3",
    title: "Mother 3",
    shortTitle: "Mother 3",
    metaTitle: "Mother 3 Online",
    metaDescription:
      "Play Mother 3 online with a browser GBA emulator that supports local files, local saves, and flexible controls.",
    description:
      "A story-rich GBA RPG with rhythm-based battles, memorable chapters, and a structure that benefits from reliable local save handling.",
    genre: "RPG",
    releaseYear: 2006,
    publisher: "Nintendo",
    developer: "Brownie Brown and HAL Laboratory",
    players: "1 player",
    region: "Game Boy Advance",
    difficulty: "Moderate",
    keywords: ["mother 3 online", "play mother 3 gba", "gba rpg emulator"],
    highlights: [
      "Chapter-based RPG pacing that works well in browser sessions.",
      "Save states help before rhythm battles and major story beats.",
      "Local file handling keeps your ROM and saves in your browser.",
    ],
    howToPlay: [
      "Load a legally owned Mother 3 .gba file.",
      "Use the emulator controls to move, open menus, and time battle inputs.",
      "Use local save states alongside in-game saves for extra checkpoints.",
    ],
    faqs: [
      {
        question: "Does RetroPixel include Mother 3 patches or ROM files?",
        answer: "No. RetroPixel only runs local .gba files that you provide.",
      },
      {
        question: "Can Mother 3 be played with touch controls?",
        answer: "Yes. RetroPixel includes mobile controls, though rhythm timing may feel best on a keyboard.",
      },
      {
        question: "Where are Mother 3 save states stored?",
        answer: "They are stored locally in your browser storage.",
      },
    ],
  },
  {
    slug: "advance-wars",
    title: "Advance Wars",
    shortTitle: "Advance Wars",
    metaTitle: "Advance Wars Online",
    metaDescription:
      "Play Advance Wars online in a browser GBA emulator with local saves for tactical campaigns and quick missions.",
    description:
      "A bright, readable turn-based strategy game where each mission rewards careful positioning, smart captures, and steady resource control.",
    genre: "Strategy",
    releaseYear: 2001,
    publisher: "Nintendo",
    developer: "Intelligent Systems",
    players: "1-4 players locally",
    region: "Game Boy Advance",
    difficulty: "Challenging",
    keywords: ["advance wars online", "gba strategy game", "play advance wars browser"],
    highlights: [
      "Turn-based maps are easy to pause and resume.",
      "Save states help test tactical openings without losing progress.",
      "Clear GBA visuals scale well in the browser canvas.",
    ],
    howToPlay: [
      "Open your local Advance Wars .gba file in RetroPixel.",
      "Select units, capture cities, and plan each turn with keyboard or touch input.",
      "Save between missions and keep extra checkpoints with save states.",
    ],
    faqs: [
      {
        question: "Is Advance Wars playable online as a single-player game?",
        answer: "Yes. The campaign and war room missions work well through local browser emulation.",
      },
      {
        question: "Does RetroPixel support online multiplayer for Advance Wars?",
        answer: "No. RetroPixel focuses on local browser play and local saves.",
      },
      {
        question: "Can I pause Advance Wars and come back later?",
        answer: "Yes. Save states and browser-local saves help you resume missions later.",
      },
    ],
  },
  {
    slug: "mario-kart-super-circuit",
    title: "Mario Kart: Super Circuit",
    shortTitle: "Super Circuit",
    metaTitle: "Mario Kart Super Circuit Online",
    metaDescription:
      "Play Mario Kart: Super Circuit online with RetroPixel, a browser-based GBA emulator for quick racing sessions.",
    description:
      "Portable Mario Kart racing with cup progression, item chaos, and compact tracks that suit quick sessions on desktop or mobile.",
    genre: "Racing",
    releaseYear: 2001,
    publisher: "Nintendo",
    developer: "Intelligent Systems",
    players: "1 player",
    region: "Game Boy Advance",
    difficulty: "Moderate",
    keywords: ["mario kart super circuit online", "gba racing game", "play mario kart gba"],
    highlights: [
      "Short races make it a natural fit for browser play.",
      "Keyboard controls cover steering, items, and acceleration cleanly.",
      "Save cup progress locally in the browser.",
    ],
    howToPlay: [
      "Load your legally owned Mario Kart: Super Circuit .gba file.",
      "Use the D-pad controls to steer and action buttons for items and acceleration.",
      "Save progress locally after cups and unlocks.",
    ],
    faqs: [
      {
        question: "Can I play Mario Kart: Super Circuit on a phone?",
        answer: "Yes. RetroPixel has touch controls for mobile browser play.",
      },
      {
        question: "Does RetroPixel include the Mario Kart ROM?",
        answer: "No. You need to provide your own legally owned .gba file.",
      },
      {
        question: "Are multiplayer races supported?",
        answer: "RetroPixel is focused on local single-player browser emulation.",
      },
    ],
  },
  {
    slug: "the-legend-of-zelda-the-minish-cap",
    title: "The Legend of Zelda: The Minish Cap",
    shortTitle: "The Minish Cap",
    metaTitle: "The Legend of Zelda: The Minish Cap Online",
    metaDescription:
      "Play The Minish Cap online in RetroPixel with local saves, browser controls, and a focused GBA adventure page.",
    description:
      "A colorful Zelda adventure built around shrinking, clever dungeons, and tight top-down action that remains easy to read on modern screens.",
    genre: "Adventure",
    releaseYear: 2004,
    publisher: "Nintendo",
    developer: "Capcom and Flagship",
    players: "1 player",
    region: "Game Boy Advance",
    difficulty: "Moderate",
    keywords: ["minish cap online", "zelda gba online", "play zelda minish cap browser"],
    highlights: [
      "Puzzle dungeons and overworld routes are easy to checkpoint.",
      "Works well with keyboard controls for movement and items.",
      "Browser-local saves help preserve long adventure progress.",
    ],
    howToPlay: [
      "Choose a legally owned The Minish Cap .gba file.",
      "Use RetroPixel controls for movement, sword attacks, items, and menus.",
      "Keep in-game saves and save states for dungeon checkpoints.",
    ],
    faqs: [
      {
        question: "Can The Minish Cap run in the browser?",
        answer: "Yes. RetroPixel can run local GBA files in a modern browser.",
      },
      {
        question: "Are saves stored on RetroPixel servers?",
        answer: "No. Saves are stored locally in your browser.",
      },
      {
        question: "Is a download required to play The Minish Cap online?",
        answer: "No emulator download is required, but you need your own local .gba file.",
      },
    ],
  },
  {
    slug: "castlevania-aria-of-sorrow",
    title: "Castlevania: Aria of Sorrow",
    shortTitle: "Aria of Sorrow",
    metaTitle: "Castlevania: Aria of Sorrow Online",
    metaDescription:
      "Play Castlevania: Aria of Sorrow online with browser GBA controls, local save states, and fast resume support.",
    description:
      "A compact action RPG with castle exploration, soul collecting, and satisfying combat that benefits from precise controls and quick checkpoints.",
    genre: "Action RPG",
    releaseYear: 2003,
    publisher: "Konami",
    developer: "Konami Computer Entertainment Tokyo",
    players: "1 player",
    region: "Game Boy Advance",
    difficulty: "Challenging",
    keywords: ["aria of sorrow online", "castlevania gba online", "play castlevania browser"],
    highlights: [
      "Fast exploration and combat suit keyboard play.",
      "Save states help before bosses and rare soul farming.",
      "Detailed pixel art remains readable in RetroPixel.",
    ],
    howToPlay: [
      "Load a legally owned Castlevania: Aria of Sorrow .gba file.",
      "Use controls for movement, attacks, jumps, backdash, and menus.",
      "Create save states before bosses or difficult rooms.",
    ],
    faqs: [
      {
        question: "Is Aria of Sorrow playable without installing software?",
        answer: "Yes. RetroPixel runs in the browser and loads local GBA files.",
      },
      {
        question: "Can I use save states for soul farming?",
        answer: "Yes. Local save states can help create quick retry points.",
      },
      {
        question: "Does RetroPixel host Castlevania ROMs?",
        answer: "No. RetroPixel does not host or distribute ROM files.",
      },
    ],
  },
  {
    slug: "golden-sun",
    title: "Golden Sun",
    shortTitle: "Golden Sun",
    metaTitle: "Golden Sun Online",
    metaDescription:
      "Play Golden Sun online in a browser GBA emulator with local saves for dungeons, puzzles, and RPG battles.",
    description:
      "A polished GBA RPG known for Psynergy puzzles, Djinn collecting, and dramatic turn-based battles that reward steady progress tracking.",
    genre: "RPG",
    releaseYear: 2001,
    publisher: "Nintendo",
    developer: "Camelot Software Planning",
    players: "1 player",
    region: "Game Boy Advance",
    difficulty: "Moderate",
    keywords: ["golden sun online", "play golden sun gba", "gba rpg browser"],
    highlights: [
      "Dungeon puzzles are easier to resume with save states.",
      "Turn-based battles work comfortably with keyboard or touch controls.",
      "Long RPG progress can stay local in browser storage.",
    ],
    howToPlay: [
      "Select your legally owned Golden Sun .gba file.",
      "Use menu controls to manage Psynergy, Djinn, equipment, and saves.",
      "Create browser save states before puzzles, bosses, or long routes.",
    ],
    faqs: [
      {
        question: "Can Golden Sun save progress in RetroPixel?",
        answer: "Yes. RetroPixel supports local saves and save states in the browser.",
      },
      {
        question: "Does Golden Sun need a powerful device?",
        answer: "Most modern desktop and mobile browsers can handle GBA emulation, though performance depends on the device.",
      },
      {
        question: "Can I import old Golden Sun save files?",
        answer: "RetroPixel is built around local browser storage, with save handling available through the emulator interface.",
      },
    ],
  },
  {
    slug: "kirby-nightmare-in-dream-land",
    title: "Kirby: Nightmare in Dream Land",
    shortTitle: "Nightmare in Dream Land",
    metaTitle: "Kirby: Nightmare in Dream Land Online",
    metaDescription:
      "Play Kirby: Nightmare in Dream Land online with RetroPixel, a browser GBA emulator for quick platforming sessions.",
    description:
      "A colorful platformer with copy abilities, breezy stages, and short levels that fit neatly into mobile and desktop browser play.",
    genre: "Platformer",
    releaseYear: 2002,
    publisher: "Nintendo",
    developer: "HAL Laboratory",
    players: "1 player",
    region: "Game Boy Advance",
    difficulty: "Relaxed",
    keywords: ["kirby nightmare in dream land online", "kirby gba online", "gba platformer browser"],
    highlights: [
      "Short stages are ideal for quick play sessions.",
      "Copy abilities and simple controls translate well to touch input.",
      "Save states make level retries instant.",
    ],
    howToPlay: [
      "Load your legally owned Kirby: Nightmare in Dream Land .gba file.",
      "Move, jump, inhale, and use copy abilities with keyboard or touch controls.",
      "Use save states to resume from favorite stages or boss doors.",
    ],
    faqs: [
      {
        question: "Is Kirby: Nightmare in Dream Land beginner friendly?",
        answer: "Yes. It is one of the more relaxed GBA platformers and works well for casual play.",
      },
      {
        question: "Can I play Kirby online on mobile?",
        answer: "Yes. RetroPixel includes touch controls for mobile browsers.",
      },
      {
        question: "Does RetroPixel provide Kirby game downloads?",
        answer: "No. RetroPixel only runs local .gba files that you provide.",
      },
    ],
  },
] as const satisfies readonly GameEntry[];

export type GameSlug = (typeof games)[number]["slug"];

export const popularGameSlugs = [
  "pokemon-fire-red",
  "pokemon-emerald",
  "metroid-fusion",
  "mother-3",
] as const satisfies readonly GameSlug[];

export function getGameBySlug(slug: string) {
  return games.find((game) => game.slug === slug);
}

export function getGamePath(slug: string) {
  return `/games/${slug}`;
}

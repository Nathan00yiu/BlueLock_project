export type MomentFxType =
  | "isagi"
  | "rin"
  | "shidou"
  | "nagi"
  | "barou"
  | "kaiser"
  | "bachira"
  | "sae"
  | "chigiri"
  | "aiku"
  | "kunigami"
  | "reo";

export interface AuraShaderPreset {
  primaryColor: string;
  secondaryColor: string;
  turbulence: number;
  speed: number;
  vortexStrength: number;
  curlScale: number;
  emberIntensity: number;
}

export interface MomentStat {
  label: string;
  value: string;
}

export interface PeakMoment {
  id: string;
  fxType: MomentFxType;
  index: string;
  character: string;
  japaneseName: string;
  jerseyNumber: string;
  epithet: string;
  title: string;
  impactWord: string;
  subImpactWord: string;
  arc: string;
  chapterTag: string;
  egoRating: number;
  quote: string;
  tacticalNote: string;
  /** Cleaned & selectively aura-accented 16:9 edit of the real manga panel in public/panels/edited/ */
  panelImage: string;
  /** Untouched original real manga panel in public/panels/ */
  originalPanelImage: string;
  panelAlt: string;
  accentColor: string;
  secondaryColor: string;
  accentRgb: string;
  panelSkew: "left" | "right";
  /** Subtle directional Ken Burns pan vector (in percent) during 1.0 -> 1.08 scroll zoom */
  panTarget: { x: number; y: number };
  shader: AuraShaderPreset;
  stats: MomentStat[];
}

export const HERO_AURA_PRESET: AuraShaderPreset = {
  primaryColor: "#00D1FF",
  secondaryColor: "#0066FF",
  turbulence: 1.0,
  speed: 1.0,
  vortexStrength: 1.15,
  curlScale: 0.72,
  emberIntensity: 1.0,
};

export const PEAK_MOMENTS: PeakMoment[] = [
  {
    id: "isagi-metavision",
    fxType: "isagi",
    index: "01",
    character: "ISAGI YOICHI",
    japaneseName: "潔 世一",
    jerseyNumber: "#11",
    epithet: "ADAPTIVE EGOIST",
    title: "Metavision / Two-Gun Volley",
    impactWord: "METAVISION",
    subImpactWord: "TWO-GUN VOLLEY // ZERO-TOUCH STRIKE",
    arc: "NEO EGOIST LEAGUE",
    chapterTag: "BM vs. PXG // CH. 257",
    egoRating: 97,
    quote: "Destroy my own formula. Feint with the left, detonate with the right—from a fourth-dimensional vantage point.",
    tacticalNote:
      "Surrounded by two world-class rivals, Isagi fakes a left-footed direct shot mid-air and fires an instantaneous right-footed Two-Gun Volley—locking every puzzle piece on the pitch into electric cyan.",
    panelImage: "/panels/edited/isagi-metavision.png",
    originalPanelImage: "/panels/isagi-metavision.png",
    panelAlt:
      "Official Blue Lock manga double-page spread of Isagi Yoichi firing his Two-Gun Direct Volley with puzzle-piece pistols accented in electric cyan",
    accentColor: "#00D1FF",
    secondaryColor: "#0066FF",
    accentRgb: "0, 209, 255",
    panelSkew: "left",
    panTarget: { x: -2.2, y: -1.4 },
    shader: {
      primaryColor: "#00D1FF",
      secondaryColor: "#0066FF",
      turbulence: 1.15,
      speed: 1.25,
      vortexStrength: 1.3,
      curlScale: 0.85,
      emberIntensity: 1.15,
    },
    stats: [
      { label: "SPATIAL IQ", value: "S+ // 99" },
      { label: "RELEASE TIME", value: "0.14 SEC" },
      { label: "GUNS LOADED", value: "LEFT + RIGHT" },
    ],
  },
  {
    id: "rin-flow",
    fxType: "rin",
    index: "02",
    character: "RIN ITOSHI",
    japaneseName: "糸師 凛",
    jerseyNumber: "#10",
    epithet: "PUPPETEER UNBOUND",
    title: "Flow State / Destroyer",
    impactWord: "FLOW",
    subImpactWord: "DESTROYER // HIDEOUSLY BEAUTIFUL",
    arc: "U-20 JAPAN MATCH",
    chapterTag: "BLUE LOCK XI vs. U-20 // CH. 143",
    egoRating: 98,
    quote: "Shed the puppet strings. Drag out your opponent's strongest weapon—and crush it head-on.",
    tacticalNote:
      "Abandoning sterile perfection for primal destruction. Chaotic teal currents bend both body torque and outside-foot trajectories past defenders trying to read a rational line.",
    panelImage: "/panels/edited/rin-flow.png",
    originalPanelImage: "/panels/rin-flow.jpg",
    panelAlt:
      "Official Blue Lock manga panel of Rin Itoshi entering Destroyer Flow state enveloped in chaotic liquid-ink aura accented in vivid teal-green",
    accentColor: "#00FFA3",
    secondaryColor: "#009E6D",
    accentRgb: "0, 255, 163",
    panelSkew: "right",
    panTarget: { x: 0.8, y: -2.0 },
    shader: {
      primaryColor: "#00FFA3",
      secondaryColor: "#009E6D",
      turbulence: 1.65,
      speed: 1.45,
      vortexStrength: 1.55,
      curlScale: 1.1,
      emberIntensity: 1.25,
    },
    stats: [
      { label: "FLOW DEPTH", value: "ABYSSAL" },
      { label: "CURVE TORQUE", value: "98.4 RPM" },
      { label: "DUEL WIN RATE", value: "100% // 1v1" },
    ],
  },
  {
    id: "shidou-u20",
    fxType: "shidou",
    index: "03",
    character: "SHIDOU RYUSEI",
    japaneseName: "士道 龍聖",
    jerseyNumber: "#13",
    epithet: "PENALTY-BOX DEMON",
    title: "U-20 Big Bang Drive",
    impactWord: "BIG BANG",
    subImpactWord: "BIG BANG DRIVE // 30M OVERHEAD VOLLEY",
    arc: "U-20 JAPAN MATCH",
    chapterTag: "BLUE LOCK XI vs. U-20 // CH. 130",
    egoRating: 97,
    quote: "Right in the womb of the goal! Explosion of pure biological instinct at terminal altitude.",
    tacticalNote:
      "Zero hesitation, back completely to the net, 30 meters out. Shidou suspends upside down in the stadium floodlights and ignites a crimson shockwave straight into the top corner.",
    panelImage: "/panels/edited/shidou-u20.png",
    originalPanelImage: "/panels/shidou-u20.png",
    panelAlt:
      "Official Blue Lock manga Chapter 130 spread of Shidou Ryusei blasting his Big Bang Drive past Gagamaru with selective electric crimson energy accents",
    accentColor: "#FF1E56",
    secondaryColor: "#FF5E1E",
    accentRgb: "255, 30, 86",
    panelSkew: "left",
    panTarget: { x: 2.4, y: -1.2 },
    shader: {
      primaryColor: "#FF1E56",
      secondaryColor: "#FF5E1E",
      turbulence: 2.05,
      speed: 1.8,
      vortexStrength: 1.75,
      curlScale: 1.35,
      emberIntensity: 1.45,
    },
    stats: [
      { label: "STRIKE RANGE", value: "30.0 M" },
      { label: "IMPACT APEX", value: "2.48 M" },
      { label: "INSTINCT INDEX", value: "OVERFLOW" },
    ],
  },
  {
    id: "nagi-trap",
    fxType: "nagi",
    index: "04",
    character: "NAGI SEISHIRO",
    japaneseName: "凪 誠士郎",
    jerseyNumber: "#07",
    epithet: "LAZY GENIUS",
    title: "Five-Shot Fake Volley",
    impactWord: "PHANTOM",
    subImpactWord: "FIVE-STAGE REVOLVER // ZERO GRAVITY",
    arc: "NEO EGOIST LEAGUE",
    chapterTag: "MANSHINE vs. BM // CH. 190",
    egoRating: 95,
    quote: "What a miracle. One dead-stop touch kills all momentum and freezes the entire defense in ice.",
    tacticalNote:
      "Five consecutive mid-air feints chain without the ball ever kissing the turf. Every kinetic vector evaporates on contact, conjuring an icy phantom aura before the final lethal volley.",
    panelImage: "/panels/edited/nagi-trap.png",
    originalPanelImage: "/panels/nagi-trap.png",
    panelAlt:
      "Official Blue Lock manga double-page spread of Nagi Seishiro unleashing his Five-Stage Revolver Fake Volley accented in icy blue-white",
    accentColor: "#A8D8FF",
    secondaryColor: "#4F83B8",
    accentRgb: "168, 216, 255",
    panelSkew: "right",
    panTarget: { x: 1.8, y: -1.8 },
    shader: {
      primaryColor: "#A8D8FF",
      secondaryColor: "#4F83B8",
      turbulence: 0.72,
      speed: 0.78,
      vortexStrength: 0.85,
      curlScale: 0.58,
      emberIntensity: 1.05,
    },
    stats: [
      { label: "FIRST TOUCH", value: "0.00 DRIFT" },
      { label: "CHAIN FEINTS", value: "5 STAGES" },
      { label: "AURA STATE", value: "ABSOLUTE ZERO" },
    ],
  },
  {
    id: "barou-king",
    fxType: "barou",
    index: "05",
    character: "BAROU SHOEI",
    japaneseName: "馬狼 照英",
    jerseyNumber: "#13",
    epithet: "VILLAIN KING",
    title: "The King's Awakening",
    impactWord: "KING",
    subImpactWord: "PREDATOR CHARGE // LION SOVEREIGN",
    arc: "NEO EGOIST LEAGUE",
    chapterTag: "BM vs. UBERS // CH. 211",
    egoRating: 94,
    quote: "I will never pass to become a side character. I will devour the hero's light and rule from the dark.",
    tacticalNote:
      "Refusing subjugation, Barou detonates his ego into dark violet lightning and a surging spectral lion. Every defender collapses before the King's unstoppable charging path to the net.",
    panelImage: "/panels/edited/barou-king.png",
    originalPanelImage: "/panels/barou-king.png",
    panelAlt:
      "Official Blue Lock manga panel of Shoei Barou charging forward backed by a colossal roaring lion and crackling lightning accented in dark violet",
    accentColor: "#B026FF",
    secondaryColor: "#5E00B8",
    accentRgb: "176, 38, 255",
    panelSkew: "left",
    panTarget: { x: -1.8, y: -1.6 },
    shader: {
      primaryColor: "#B026FF",
      secondaryColor: "#5E00B8",
      turbulence: 1.9,
      speed: 1.65,
      vortexStrength: 1.45,
      curlScale: 1.45,
      emberIntensity: 1.4,
    },
    stats: [
      { label: "SHOT POWER", value: "99 // CANNON" },
      { label: "CHOP ANGLE", value: "74° CUT" },
      { label: "DOMINANCE", value: "TYRANT" },
    ],
  },
  {
    id: "kaiser-impact",
    fxType: "kaiser",
    index: "06",
    character: "MICHAEL KAISER",
    japaneseName: "ミヒャエル・カイザー",
    jerseyNumber: "#10",
    epithet: "GOD'S CHOSEN EMPEROR",
    title: "Kaiser Impact / Beinschuss",
    impactWord: "IMPACT",
    subImpactWord: "KAISER IMPACT // INVERTED OVERHEAD",
    arc: "NEO EGOIST LEAGUE",
    chapterTag: "BM vs. UBERS // CH. 220",
    egoRating: 99,
    quote: "Kneel before the impossible. Zero wasted motion—the fastest swing speed in the world.",
    tacticalNote:
      "Suspended upside down under brutal defensive pressure, Kaiser threads an impossible nutmeg bicycle-kick Kaiser Impact straight through the needle's eye with royal-blue and gold precision.",
    panelImage: "/panels/edited/kaiser-impact.png",
    originalPanelImage: "/panels/kaiser-impact.png",
    panelAlt:
      "Official Blue Lock manga Chapter 220 spread of Michael Kaiser executing his inverted bicycle-kick Kaiser Impact with royal blue and gold accents",
    accentColor: "#2979FF",
    secondaryColor: "#F5C451",
    accentRgb: "41, 121, 255",
    panelSkew: "right",
    panTarget: { x: 2.0, y: -1.2 },
    shader: {
      primaryColor: "#2979FF",
      secondaryColor: "#F5C451",
      turbulence: 1.45,
      speed: 1.95,
      vortexStrength: 1.65,
      curlScale: 1.2,
      emberIntensity: 1.38,
    },
    stats: [
      { label: "SWING SPEED", value: "WORLD #1" },
      { label: "NUTMEG GAP", value: "0.22 M" },
      { label: "TIER", value: "NEW GEN XI" },
    ],
  },
  {
    id: "bachira-monster",
    fxType: "bachira",
    index: "07",
    character: "MEGURU BACHIRA",
    japaneseName: "蜂楽 廻",
    jerseyNumber: "#08",
    epithet: "MONSTER TRICKSTER",
    title: "The Monster's Dribble",
    impactWord: "MONSTER",
    subImpactWord: "GINGA X MONSTER // FREEFORM CHAOS",
    arc: "NEO EGOIST LEAGUE",
    chapterTag: "FC BARCHA vs. MANSHINE // CH. 296",
    egoRating: 93,
    quote: "Dance with the rhythm inside your chest. When the monster laughs, nobody can read the next touch.",
    tacticalNote:
      "Pure elastic creativity fused with Brazilian ginga. Bachira paints erratic yellow-and-black ink trajectories through entire defensive clusters, turning 1v3 traps into playful solo art.",
    panelImage: "/panels/edited/bachira-monster.png",
    originalPanelImage: "/panels/bachira-monster.png",
    panelAlt:
      "Official Blue Lock manga panel of Meguru Bachira acrobatically dribbling past defenders surrounded by sketchy electric yellow monster aura wisps",
    accentColor: "#FFD600",
    secondaryColor: "#FF8A00",
    accentRgb: "255, 214, 0",
    panelSkew: "left",
    panTarget: { x: -2.0, y: 1.2 },
    shader: {
      primaryColor: "#FFD600",
      secondaryColor: "#FF8A00",
      turbulence: 1.85,
      speed: 1.55,
      vortexStrength: 1.6,
      curlScale: 1.3,
      emberIntensity: 1.3,
    },
    stats: [
      { label: "DRIBBLE IQ", value: "S+ // 98" },
      { label: "FEINT RATE", value: "CHAOTIC" },
      { label: "FLOW STYLE", value: "GINGA" },
    ],
  },
  {
    id: "sae-maestro",
    fxType: "sae",
    index: "08",
    character: "SAE ITOSHI",
    japaneseName: "糸師 冴",
    jerseyNumber: "#10",
    epithet: "MIDFIELD MAESTRO",
    title: "Beautiful Destruction",
    impactWord: "MAESTRO",
    subImpactWord: "BEAUTIFUL DESTRUCTION // COUNTER-DRIBBLE",
    arc: "U-20 JAPAN MATCH",
    chapterTag: "BLUE LOCK XI vs. U-20 // CH. 140",
    egoRating: 99,
    quote: "Only idiots chase ugly numbers. Football is the act of beautiful destruction.",
    tacticalNote:
      "Hovering weightlessly above a desperate slide tackle while streams of cold calculation swirl around him, Sae turns high-speed counter-dribbling into lethal mathematical ballet.",
    panelImage: "/panels/edited/sae-maestro.png",
    originalPanelImage: "/panels/sae-maestro.png",
    panelAlt:
      "Official Blue Lock manga Chapter 140 spread of Sae Itoshi floating over Hiori's slide tackle amid swirling numerical aura accented in magenta-crimson",
    accentColor: "#FF2A6D",
    secondaryColor: "#8A0E3F",
    accentRgb: "255, 42, 109",
    panelSkew: "right",
    panTarget: { x: 0.4, y: -2.2 },
    shader: {
      primaryColor: "#FF2A6D",
      secondaryColor: "#8A0E3F",
      turbulence: 0.95,
      speed: 1.15,
      vortexStrength: 1.25,
      curlScale: 0.78,
      emberIntensity: 1.2,
    },
    stats: [
      { label: "PASS VECTOR", value: "0.01° ERR" },
      { label: "COUNTER TEMPO", value: "SURGICAL" },
      { label: "TIER", value: "NEW GEN XI" },
    ],
  },
  {
    id: "chigiri-panther",
    fxType: "chigiri",
    index: "09",
    character: "HYOMA CHIGIRI",
    japaneseName: "千切 豹馬",
    jerseyNumber: "#44",
    epithet: "RED PANTHER",
    title: "44° Panther Snipe",
    impactWord: "44° SNIPE",
    subImpactWord: "RED PANTHER // GOLDEN ZONE ACCELERATION",
    arc: "NEO EGOIST LEAGUE",
    chapterTag: "MANSHINE vs. BM // CH. 176",
    egoRating: 92,
    quote: "Break every chain. Hit top gear on the left flank and fire from my forty-four-degree golden zone.",
    tacticalNote:
      "Mach-speed flank acceleration blurs defenders into static ink smears. Cutting inside at full sprint, Chigiri locks onto the exact 44° diagonal coordinate and curls a scarlet missile into the far upper corner.",
    panelImage: "/panels/edited/chigiri-panther.png",
    originalPanelImage: "/panels/chigiri-panther.png",
    panelAlt:
      "Official Blue Lock manga double-page spread of Hyoma Chigiri unleashing his 44-degree Panther Snipe shot accented in electric scarlet-pink",
    accentColor: "#FF3B5C",
    secondaryColor: "#FF7096",
    accentRgb: "255, 59, 92",
    panelSkew: "left",
    panTarget: { x: -2.4, y: -1.4 },
    shader: {
      primaryColor: "#FF3B5C",
      secondaryColor: "#FF7096",
      turbulence: 1.35,
      speed: 2.1,
      vortexStrength: 1.35,
      curlScale: 1.05,
      emberIntensity: 1.35,
    },
    stats: [
      { label: "TOP SPEED", value: "98 // MACH" },
      { label: "GOLDEN ZONE", value: "44° LEFT" },
      { label: "ACCELERATION", value: "INSTANT" },
    ],
  },
  {
    id: "aiku-wall",
    fxType: "aiku",
    index: "10",
    character: "OLIVER AIKU",
    japaneseName: "オリヴァ・愛空",
    jerseyNumber: "#02",
    epithet: "FINAL WALL",
    title: "Final Wall / Serpent Defense",
    impactWord: "LOCKDOWN",
    subImpactWord: "SERPENT FLOW // 0% GOAL PROBABILITY",
    arc: "U-20 JAPAN MATCH",
    chapterTag: "BLUE LOCK XI vs. U-20 // CH. 145",
    egoRating: 94,
    quote: "Every striker's data is already compiled. Step into my penalty box and watch your options drop to zero.",
    tacticalNote:
      "Launching full-extension across the penalty box in defensive Flow, Aiku reads Rin's lethal shot trajectory mid-release and whips it skyward—coiling like an emerald viper over Japan's final line.",
    panelImage: "/panels/edited/aiku-wall.png",
    originalPanelImage: "/panels/aiku-wall.png",
    panelAlt:
      "Official Blue Lock manga Chapter 145 spread of Oliver Aiku leaping horizontally in Flow state to deflect Rin's shot with emerald accents",
    accentColor: "#10B981",
    secondaryColor: "#047857",
    accentRgb: "16, 185, 129",
    panelSkew: "right",
    panTarget: { x: 2.2, y: -1.5 },
    shader: {
      primaryColor: "#10B981",
      secondaryColor: "#047857",
      turbulence: 1.1,
      speed: 1.1,
      vortexStrength: 1.05,
      curlScale: 0.9,
      emberIntensity: 1.18,
    },
    stats: [
      { label: "CLEARANCE", value: "99 // WALL" },
      { label: "AIR DUELS", value: "DOMINANT" },
      { label: "THREAT READ", value: "SERPENT HUD" },
    ],
  },
  {
    id: "kunigami-wildcard",
    fxType: "kunigami",
    index: "11",
    character: "RENSUKE KUNIGAMI",
    japaneseName: "國神 錬介",
    jerseyNumber: "#50",
    epithet: "WILD CARD CYBORG",
    title: "Wild Card / Left-Footed Knuckle",
    impactWord: "WILD CARD",
    subImpactWord: "FALLING HERO // LEFT CANNON DETONATION",
    arc: "NEO EGOIST LEAGUE",
    chapterTag: "BM vs. MANSHINE // CH. 185",
    egoRating: 93,
    quote: "Forget being a hero. Survive the furnace, forge both legs into weapons, and blow the net off its hinges.",
    tacticalNote:
      "Reborn from the Wild Card abyss with ambidextrous physicality modeled on Noel Noa, Kunigami hijacks the loose rebound mid-air and detonates a blazing ember-orange power volley straight into the roof of the net.",
    panelImage: "/panels/edited/kunigami-wildcard.png",
    originalPanelImage: "/panels/kunigami-wildcard.png",
    panelAlt:
      "Official Blue Lock manga Chapter 185 double-page spread of Wild Card Rensuke Kunigami unleashing an explosive mid-air goal strike accented in blazing ember orange",
    accentColor: "#FF6B00",
    secondaryColor: "#C2410C",
    accentRgb: "255, 107, 0",
    panelSkew: "left",
    panTarget: { x: -2.2, y: -1.8 },
    shader: {
      primaryColor: "#FF6B00",
      secondaryColor: "#C2410C",
      turbulence: 1.95,
      speed: 1.6,
      vortexStrength: 1.5,
      curlScale: 1.32,
      emberIntensity: 1.5,
    },
    stats: [
      { label: "SHOT FORCE", value: "99 // FURNACE" },
      { label: "DOMINANT FOOT", value: "AMBIDEXTROUS" },
      { label: "ORIGIN", value: "WILD CARD" },
    ],
  },
  {
    id: "reo-chameleon",
    fxType: "reo",
    index: "12",
    character: "REO MIKAGE",
    japaneseName: "御影 玲王",
    jerseyNumber: "#14",
    epithet: "THE CHAMELEON",
    title: "Chameleon Copy / 99% Sync",
    impactWord: "CHAMELEON",
    subImpactWord: "99% SYNCHRONIZATION // TRIVELA COPY",
    arc: "NEO EGOIST LEAGUE",
    chapterTag: "MANSHINE vs. BM // CH. 174",
    egoRating: 92,
    quote: "Anything a genius can do, I can dissect, synthesize, and recreate at ninety-nine percent purity.",
    tacticalNote:
      "Overlaying Rin's and Sae's biomechanical wireframe directly onto his own stride, Reo shifts seamlessly into Chameleon mode—whipping an amethyst outside-spin trivela that leaves even Isagi and Nagi frozen.",
    panelImage: "/panels/edited/reo-chameleon.png",
    originalPanelImage: "/panels/reo-chameleon.png",
    panelAlt:
      "Official Blue Lock manga Chapter 174 double-page spread of Reo Mikage executing his Chameleon wireframe outside-spin shot accented in amethyst violet",
    accentColor: "#C084FC",
    secondaryColor: "#7E22CE",
    accentRgb: "192, 132, 252",
    panelSkew: "right",
    panTarget: { x: 1.6, y: -1.8 },
    shader: {
      primaryColor: "#C084FC",
      secondaryColor: "#7E22CE",
      turbulence: 1.3,
      speed: 1.35,
      vortexStrength: 1.4,
      curlScale: 0.96,
      emberIntensity: 1.22,
    },
    stats: [
      { label: "COPY SYNC", value: "99% // MAX" },
      { label: "ALL-ROUND", value: "S // VERSATILE" },
      { label: "ARCHETYPE", value: "CHAMELEON" },
    ],
  },
];

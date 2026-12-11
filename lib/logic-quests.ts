export type LoopActionType =
  | "move_forward"
  | "water_plant"
  | "hop_two_tiles"
  | "smart_sensor_water"
  | "light_beacon";

export interface LogicGridTile {
  index: number;
  label: string;
  hasDryPlant?: boolean;
  hasWateredPlant?: boolean;
  hasPuddle?: boolean;
  hasBeacon?: boolean;
  isGoal?: boolean;
}

export interface LogicQuestLevel {
  id: string;
  order: number;
  title: string;
  subtitle: string;
  conceptTag: string;
  story: string;
  missionGoal: string;
  hint: string;
  /** Second, more exact hint. */
  clue: string;
  tiles: LogicGridTile[];
  allowedActions: {
    id: LoopActionType;
    label: string;
    codeSnippet: string;
    description: string;
  }[];
  defaultConfig: {
    startValue: number;
    endValue: number;
    stepValue: number;
    bodyActions: LoopActionType[];
  };
  targetConfig: {
    startValue: number;
    endValue: number;
    stepValue: number;
    bodyActions: LoopActionType[];
  };
  takeawayMessage: string;
}

export interface LogicSimulationStep {
  iterationIndex: number;
  loopVarValue: number;
  actionExecuted: LoopActionType;
  bytoPosition: number;
  wateredTileIndices: number[];
  litBeaconIndices: number[];
  logLine: string;
  /** Byto tried to walk past the last tile. */
  bumped: boolean;
  /** This action broke the level (splash or too much water). */
  trouble: boolean;
}

export interface LogicSimulationResult {
  passed: boolean;
  stars: number; // 0, 1, 2, or 3
  feedback: string;
  steps: LogicSimulationStep[];
  finalPosition: number;
  wateredTileIndices: number[];
  litBeaconIndices: number[];
  hitPuddle: boolean;
  /** Solved with no bumps, no extra blocks and the intended step size. */
  neat: boolean;
  generatedJsCode: string;
  generatedPythonCode: string;
}

export const LOGIC_QUEST_LEVELS: LogicQuestLevel[] = [
  {
    id: "quest-1-for-loop-sprint",
    order: 1,
    title: "Level 1: Garden Sprint",
    subtitle: "Repeat one step",
    conceptTag: "for (let i = 0; i < 5; i++)",
    story: "Byto wants to reach the flag on Tile 5.",
    missionGoal: "Make Byto walk 5 steps to the flag.",
    hint: "Count the steps to the flag.",
    clue: "Make Stop 5.",
    tiles: [
      { index: 0, label: "Start (0)" },
      { index: 1, label: "Tile 1" },
      { index: 2, label: "Tile 2" },
      { index: 3, label: "Tile 3" },
      { index: 4, label: "Tile 4" },
      { index: 5, label: "Goal (5)", isGoal: true },
    ],
    allowedActions: [
      {
        id: "move_forward",
        label: "Walk",
        codeSnippet: "byto.moveForward();",
        description: "Walk 1 tile.",
      },
    ],
    defaultConfig: {
      startValue: 0,
      endValue: 2,
      stepValue: 1,
      bodyActions: ["move_forward"],
    },
    targetConfig: {
      startValue: 0,
      endValue: 5,
      stepValue: 1,
      bodyActions: ["move_forward"],
    },
    takeawayMessage: "You made your first loop. 5 steps, one rule!",
  },
  {
    id: "quest-2-water-row-plants",
    order: 2,
    title: "Level 2: Plant Row",
    subtitle: "Two actions in one loop",
    conceptTag: "Multi-Step Loop Body",
    story: "Four thirsty plants are waiting by the window.",
    missionGoal: "Walk and water all 4 plants.",
    hint: "Byto must walk, then do one more thing.",
    clue: "Add Water after Walk.",
    tiles: [
      { index: 0, label: "Start (0)" },
      { index: 1, label: "Plant 1", hasDryPlant: true },
      { index: 2, label: "Plant 2", hasDryPlant: true },
      { index: 3, label: "Plant 3", hasDryPlant: true },
      { index: 4, label: "Plant 4", hasDryPlant: true, isGoal: true },
    ],
    allowedActions: [
      {
        id: "move_forward",
        label: "Walk",
        codeSnippet: "byto.moveForward();",
        description: "Walk 1 tile.",
      },
      {
        id: "water_plant",
        label: "Water",
        codeSnippet: "byto.waterPlant();",
        description: "Water this tile.",
      },
    ],
    defaultConfig: {
      startValue: 0,
      endValue: 4,
      stepValue: 1,
      bodyActions: ["move_forward"],
    },
    targetConfig: {
      startValue: 0,
      endValue: 4,
      stepValue: 1,
      bodyActions: ["move_forward", "water_plant"],
    },
    takeawayMessage: "One loop watered all 4 plants!",
  },
  {
    id: "quest-3-stepping-stones-step-by-2",
    order: 3,
    title: "Level 3: Stepping Stones",
    subtitle: "Count by 2",
    conceptTag: "for (let i = 0; i < 6; i += 2)",
    story: "Rain left puddles on Tiles 1, 3 and 5.",
    missionGoal: "Hop over the puddles to Tile 6.",
    hint: "Let i count by 2.",
    clue: "Make Step 2. Keep Stop 6.",
    tiles: [
      { index: 0, label: "Start (0)" },
      { index: 1, label: "Puddle 1", hasPuddle: true },
      { index: 2, label: "Stone 2" },
      { index: 3, label: "Puddle 3", hasPuddle: true },
      { index: 4, label: "Stone 4" },
      { index: 5, label: "Puddle 5", hasPuddle: true },
      { index: 6, label: "Stone 6 (Goal)", isGoal: true },
    ],
    allowedActions: [
      {
        id: "hop_two_tiles",
        label: "Hop 2",
        codeSnippet: "byto.hop(2);",
        description: "Jump 2 tiles.",
      },
      {
        id: "move_forward",
        label: "Walk",
        codeSnippet: "byto.moveForward();",
        description: "Walk 1 tile.",
      },
    ],
    defaultConfig: {
      startValue: 0,
      endValue: 6,
      stepValue: 1,
      bodyActions: ["hop_two_tiles"],
    },
    targetConfig: {
      startValue: 0,
      endValue: 6,
      stepValue: 2,
      bodyActions: ["hop_two_tiles"],
    },
    takeawayMessage: "Your loop can count by 2s!",
  },
  {
    id: "quest-4-loop-with-if-else",
    order: 4,
    title: "Level 4: Smart Garden",
    subtitle: "Loop with a check",
    conceptTag: "for + if (plantIsDry)",
    story: "Maya already watered two plants. Do not flood them!",
    missionGoal: "Water only the dry plants.",
    hint: "Check the plant before you water.",
    clue: "Add Water if dry after Walk.",
    tiles: [
      { index: 0, label: "Start (0)" },
      { index: 1, label: "Dry (1)", hasDryPlant: true },
      { index: 2, label: "Watered (2)", hasWateredPlant: true },
      { index: 3, label: "Dry (3)", hasDryPlant: true },
      { index: 4, label: "Watered (4)", hasWateredPlant: true },
      { index: 5, label: "Dry (5)", hasDryPlant: true, isGoal: true },
    ],
    allowedActions: [
      {
        id: "move_forward",
        label: "Walk",
        codeSnippet: "byto.moveForward();",
        description: "Walk 1 tile.",
      },
      {
        id: "smart_sensor_water",
        label: "Water if dry",
        codeSnippet: "if (tile.isDry) { byto.waterPlant(); }",
        description:
          "Water only if dry.",
      },
      {
        id: "water_plant",
        label: "Water",
        codeSnippet: "byto.waterPlant();",
        description: "Water without checking.",
      },
    ],
    defaultConfig: {
      startValue: 0,
      endValue: 5,
      stepValue: 1,
      bodyActions: ["move_forward"],
    },
    targetConfig: {
      startValue: 0,
      endValue: 5,
      stepValue: 1,
      bodyActions: ["move_forward", "smart_sensor_water"],
    },
    takeawayMessage: "Your loop checked before it acted!",
  },
  {
    id: "quest-5-makerspace-beacons",
    order: 5,
    title: "Level 5: Science Fair",
    subtitle: "Three actions in one loop",
    conceptTag: "Full Sequence Inside a Loop",
    story: "It is Science Fair night at four stations.",
    missionGoal: "Water each plant and light each beacon.",
    hint: "One thing is missing from the loop.",
    clue: "Add Light after Water.",
    tiles: [
      { index: 0, label: "Start (0)" },
      {
        index: 1,
        label: "Station 1",
        hasDryPlant: true,
        hasBeacon: true,
      },
      {
        index: 2,
        label: "Station 2",
        hasDryPlant: true,
        hasBeacon: true,
      },
      {
        index: 3,
        label: "Station 3",
        hasDryPlant: true,
        hasBeacon: true,
      },
      {
        index: 4,
        label: "Station 4",
        hasDryPlant: true,
        hasBeacon: true,
        isGoal: true,
      },
    ],
    allowedActions: [
      {
        id: "move_forward",
        label: "Walk",
        codeSnippet: "byto.moveForward();",
        description: "Walk to the next station.",
      },
      {
        id: "water_plant",
        label: "Water",
        codeSnippet: "byto.waterPlant();",
        description: "Water this plant.",
      },
      {
        id: "light_beacon",
        label: "Light",
        codeSnippet: "byto.lightBeacon();",
        description: "Switch on the light.",
      },
    ],
    defaultConfig: {
      startValue: 0,
      endValue: 4,
      stepValue: 1,
      bodyActions: ["move_forward", "water_plant"],
    },
    targetConfig: {
      startValue: 0,
      endValue: 4,
      stepValue: 1,
      bodyActions: ["move_forward", "water_plant", "light_beacon"],
    },
    takeawayMessage: "You are a Loop Legend!",
  },
];

/**
 * The star rule, kept in one place so it is easy to tune.
 * 1 = solved with "Show me", 2 = solved it yourself, 3 = yourself and neat.
 */
export function scoreStars(neat: boolean, usedShowMe: boolean): number {
  if (usedShowMe) return 1;
  return neat ? 3 : 2;
}

export function simulateLogicQuest(
  quest: LogicQuestLevel,
  config: {
    startValue: number;
    endValue: number;
    stepValue: number;
    bodyActions: LoopActionType[];
    usedShowMe?: boolean;
  }
): LogicSimulationResult {
  const start = Math.max(0, Math.min(20, Number(config.startValue ?? 0)));
  const end = Math.max(0, Math.min(20, Number(config.endValue ?? 1)));
  const step = Math.max(1, Math.min(10, Number(config.stepValue ?? 1)));
  const actions = Array.isArray(config.bodyActions) ? config.bodyActions : [];

  const actionMetaMap = new Map(quest.allowedActions.map((a) => [a.id, a]));
  const bodyJsLines =
    actions.length > 0
      ? actions
          .map((a) => `  ${actionMetaMap.get(a)?.codeSnippet || `${a}();`}`)
          .join("\n")
      : "  // Add actions inside your loop!";
  const stepExpr = step === 1 ? "i++" : `i += ${step}`;
  const generatedJsCode = `for (let i = ${start}; i < ${end}; ${stepExpr}) {\n${bodyJsLines}\n}`;

  const bodyPyLines =
    actions.length > 0
      ? actions
          .map(
            (a) =>
              `    ${(actionMetaMap.get(a)?.codeSnippet || `${a}()`).replace(
                /;/g,
                ""
              )}`
          )
          .join("\n")
      : "    pass";
  const generatedPythonCode = `for i in range(${start}, ${end}, ${step}):\n${bodyPyLines}`;

  if (actions.length === 0) {
    return {
      passed: false,
      stars: 0,
      feedback: "Your loop is empty. Add a block first.",
      steps: [],
      finalPosition: 0,
      wateredTileIndices: [],
      litBeaconIndices: [],
      hitPuddle: false,
      neat: false,
      generatedJsCode,
      generatedPythonCode,
    };
  }

  if (start >= end) {
    return {
      passed: false,
      stars: 0,
      feedback: "The loop runs 0 times. Make Stop bigger than Start.",
      steps: [],
      finalPosition: 0,
      wateredTileIndices: [],
      litBeaconIndices: [],
      hitPuddle: false,
      neat: false,
      generatedJsCode,
      generatedPythonCode,
    };
  }

  let pos = 0;
  const maxTileIdx = quest.tiles.length - 1;
  const watered = new Set<number>();
  const beacons = new Set<number>();
  let hitPuddle = false;
  let overWatered = false;
  let bumps = 0;
  const steps: LogicSimulationStep[] = [];

  let iterCount = 0;
  for (let i = start; i < end && iterCount < 15; i += step) {
    iterCount++;
    for (const act of actions) {
      let logLine = "";
      let bumped = false;
      let trouble = false;
      if (act === "move_forward") {
        bumped = pos + 1 > maxTileIdx;
        pos = Math.min(maxTileIdx, pos + 1);
        const tile = quest.tiles[pos];
        if (tile?.hasPuddle) {
          hitPuddle = true;
          trouble = true;
          logLine = `[i = ${i}] moveForward() → Splash! Stepped into Puddle at Tile ${pos}!`;
        } else {
          logLine = `[i = ${i}] moveForward() → Byto moved to Tile ${pos}`;
        }
      } else if (act === "hop_two_tiles") {
        bumped = pos + 2 > maxTileIdx;
        pos = Math.min(maxTileIdx, pos + 2);
        const tile = quest.tiles[pos];
        if (tile?.hasPuddle) {
          hitPuddle = true;
          trouble = true;
          logLine = `[i = ${i}] hop(2) → Splash! Landed in Puddle at Tile ${pos}!`;
        } else {
          logLine = `[i = ${i}] hop(2) → Byto hopped over puddle to Tile ${pos}`;
        }
      } else if (act === "water_plant") {
        const tile = quest.tiles[pos];
        if (tile?.hasWateredPlant) {
          overWatered = true;
          trouble = true;
          logLine = `[i = ${i}] waterPlant() at Tile ${pos} → Oops! That plant was ALREADY watered by Maya!`;
        } else if (tile?.hasDryPlant) {
          watered.add(pos);
          logLine = `[i = ${i}] waterPlant() at Tile ${pos} → Plant watered!`;
        } else {
          logLine = `[i = ${i}] waterPlant() at Tile ${pos} → No dry plant on this tile.`;
        }
      } else if (act === "smart_sensor_water") {
        const tile = quest.tiles[pos];
        if (tile?.hasDryPlant) {
          watered.add(pos);
          logLine = `[i = ${i}] if (tile.isDry) at Tile ${pos} → TRUE! Watered dry plant`;
        } else {
          logLine = `[i = ${i}] if (tile.isDry) at Tile ${pos} → FALSE (already watered), skipped safely!`;
        }
      } else if (act === "light_beacon") {
        const tile = quest.tiles[pos];
        if (tile?.hasBeacon) {
          beacons.add(pos);
          logLine = `[i = ${i}] lightBeacon() at Tile ${pos} → Spotlight shining!`;
        } else {
          logLine = `[i = ${i}] lightBeacon() at Tile ${pos} → No beacon here.`;
        }
      }

      if (bumped) bumps++;

      steps.push({
        iterationIndex: iterCount,
        loopVarValue: i,
        actionExecuted: act,
        bytoPosition: pos,
        wateredTileIndices: Array.from(watered),
        litBeaconIndices: Array.from(beacons),
        logLine,
        bumped,
        trouble,
      });
    }
  }

  // Evaluate quest success criteria
  const requiredDryPlants = quest.tiles
    .filter((t) => t.hasDryPlant)
    .map((t) => t.index);
  const requiredBeacons = quest.tiles
    .filter((t) => t.hasBeacon)
    .map((t) => t.index);
  const goalTile = quest.tiles.find((t) => t.isGoal)?.index ?? maxTileIdx;

  const allPlantsWatered = requiredDryPlants.every((idx) => watered.has(idx));
  const allBeaconsLit = requiredBeacons.every((idx) => beacons.has(idx));
  const reachedGoal = pos === goalTile;

  const problem = hitPuddle
    ? "Splash! Hop over the puddles."
    : overWatered
    ? "Too much water! Check before you water."
    : !reachedGoal
    ? `Byto stopped on ${pos}. The flag is on ${goalTile}.`
    : !allPlantsWatered
    ? "Some plants are still dry."
    : !allBeaconsLit
    ? "Almost! Some lights are still off."
    : null;

  const neat =
    problem === null &&
    bumps === 0 &&
    step === quest.targetConfig.stepValue &&
    actions.length <= quest.targetConfig.bodyActions.length;

  return {
    passed: problem === null,
    stars:
      problem === null ? scoreStars(neat, Boolean(config.usedShowMe)) : 0,
    feedback:
      problem ??
      (bumps > 0
        ? "Solved, but Byto bumped the edge."
        : quest.takeawayMessage),
    steps,
    finalPosition: pos,
    wateredTileIndices: Array.from(watered),
    litBeaconIndices: Array.from(beacons),
    hitPuddle,
    neat,
    generatedJsCode,
    generatedPythonCode,
  };
}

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
  generatedJsCode: string;
  generatedPythonCode: string;
}

export const LOGIC_QUEST_LEVELS: LogicQuestLevel[] = [
  {
    id: "quest-1-for-loop-sprint",
    order: 1,
    title: "Level 1: The Straight-Line Garden Sprint",
    subtitle: "Learn how a `for` loop counts from 0 up to N",
    conceptTag: "for (let i = 0; i < 5; i++)",
    story:
      "Byto is at Tile 0 and needs to walk 5 steps forward to reach the Solar Charging Flag at Tile 5! Instead of writing `moveForward()` 5 separate times, set the `for` loop limit so Byto repeats `moveForward()` 5 times.",
    missionGoal:
      "Set `i < 5` with `step = 1` and place `moveForward()` inside the loop body so Byto lands on Tile 5.",
    hint: "When `i` starts at 0 and stops at `i < 5` (going up by 1 each time), the loop runs for i = 0, 1, 2, 3, 4 — that's 5 steps total!",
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
        label: "moveForward()",
        codeSnippet: "byto.moveForward();",
        description: "Moves Byto 1 tile to the right.",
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
    takeawayMessage:
      "Awesome! You just used your first `for` loop (`for (let i = 0; i < 5; i++)`) to repeat an action 5 times cleanly!",
  },
  {
    id: "quest-2-water-row-plants",
    order: 2,
    title: "Level 2: Room 4B Window Plant Row",
    subtitle: "Put multiple commands inside a single `for` loop",
    conceptTag: "Multi-Step Loop Body",
    story:
      "Room 4B has 4 thirsty window plants sitting on Tiles 1, 2, 3, and 4. On each round of the `for` loop, Byto needs to first step onto the next tile AND then water the plant on that tile!",
    missionGoal:
      "Run the loop 4 times (`i = 0` to `i < 4`) with two actions inside the loop body in order: `moveForward()` followed by `waterPlant()`.",
    hint: "Make sure `moveForward()` comes first inside the loop, and `waterPlant()` comes second, with `i < 4`.",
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
        label: "moveForward()",
        codeSnippet: "byto.moveForward();",
        description: "Moves Byto 1 tile forward.",
      },
      {
        id: "water_plant",
        label: "waterPlant()",
        codeSnippet: "byto.waterPlant();",
        description: "Waters the plant on Byto's current tile.",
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
    takeawayMessage:
      "3 Stars! Putting both `moveForward()` and `waterPlant()` inside the curly braces `{ ... }` watered all 4 plants with just 1 loop!",
  },
  {
    id: "quest-3-stepping-stones-step-by-2",
    order: 3,
    title: "Level 3: The Even-Numbered Stepping Stones",
    subtitle: "Change the loop step size (`i += 2`) to skip puddles",
    conceptTag: "for (let i = 0; i < 6; i += 2)",
    story:
      "Oh no! Odd-numbered tiles (1, 3, 5) have muddy rain puddles after recess! Byto needs to hop 2 tiles at a time onto the dry even tiles (2, 4, 6) by changing the loop step increment to `i += 2`.",
    missionGoal:
      "Set `i = 0`, `i < 6`, and `step = 2` (`i += 2`), and place `hopTwoTiles()` inside the loop so Byto lands safely on Tiles 2, 4, and 6!",
    hint: "When `i` starts at 0, stops at `i < 6`, and increases by `step = 2`, `i` takes the values 0, 2, 4 — that's 3 two-tile hops straight to Tile 6!",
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
        label: "hopTwoTiles()",
        codeSnippet: "byto.hop(2);",
        description: "Jumps 2 tiles forward over a puddle.",
      },
      {
        id: "move_forward",
        label: "moveForward()",
        codeSnippet: "byto.moveForward();",
        description: "Moves 1 tile forward (watch out for puddles!).",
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
    takeawayMessage:
      "Brilliant! You learned that a `for` loop doesn't have to count by 1—using `i += 2` lets your loop count by 2s (0, 2, 4)!",
  },
  {
    id: "quest-4-loop-with-if-else",
    order: 4,
    title: "Level 4: Smart Sensor Garden (`for` + `if / else`)",
    subtitle: "Combine a `for` loop with a smart `if` condition",
    conceptTag: "for + if (plantIsDry)",
    story:
      "In the school greenhouse, Maya already watered Tiles 2 and 4, while Tiles 1, 3, and 5 are still dry! If Byto uses regular `waterPlant()` on every tile, Tiles 2 and 4 will get flooded. Use `if (plantIsDry) waterPlant()` inside your 5-step loop!",
    missionGoal:
      "Loop 5 times (`i = 0` to `i < 5`, `step = 1`) using `moveForward()` followed by `if (plantIsDry) waterPlant()` so only dry plants get watered.",
    hint: "Add `moveForward()` first, then add `if (plantIsDry) waterPlant()` second inside the loop body, with `i < 5`.",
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
        label: "moveForward()",
        codeSnippet: "byto.moveForward();",
        description: "Steps 1 tile forward.",
      },
      {
        id: "smart_sensor_water",
        label: "if (plantIsDry) waterPlant()",
        codeSnippet: "if (tile.isDry) { byto.waterPlant(); }",
        description:
          "Checks soil sensor first: waters ONLY if the plant is dry!",
      },
      {
        id: "water_plant",
        label: "waterPlant() (Always)",
        codeSnippet: "byto.waterPlant();",
        description: "Pours water without checking (risks over-watering!).",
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
    takeawayMessage:
      "Masterful logic! Combining a `for` loop with an `if` condition inside it is one of the most powerful patterns in all of computer programming.",
  },
  {
    id: "quest-5-makerspace-beacons",
    order: 5,
    title: "Level 5: Makerspace Energy Beacons (Boss Quest)",
    subtitle: "Light up every beacon and water every plant in one loop!",
    conceptTag: "Full Sequence Inside a Loop",
    story:
      "It's Science Fair Night in Room 4B! Across 4 display stations (Tiles 1 to 4), Byto needs to move to each station, water its display plant, AND light up its presentation beacon!",
    missionGoal:
      "Run a 4-iteration loop (`i = 0` to `i < 4`, `step = 1`) with 3 actions in the body: `moveForward()`, `waterPlant()`, and `lightBeacon()`.",
    hint: "Place all 3 actions inside the loop in order: `moveForward()` → `waterPlant()` → `lightBeacon()`, and set `i < 4`.",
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
        label: "moveForward()",
        codeSnippet: "byto.moveForward();",
        description: "Moves Byto to the next Science Fair station.",
      },
      {
        id: "water_plant",
        label: "waterPlant()",
        codeSnippet: "byto.waterPlant();",
        description: "Waters the display plant at the current station.",
      },
      {
        id: "light_beacon",
        label: "lightBeacon()",
        codeSnippet: "byto.lightBeacon();",
        description: "Switches on the Science Fair spotlight at this station.",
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
    takeawayMessage:
      "Congratulations, Loop Legend! You mastered `for` loops, loop counters, custom step sizes (`i += 2`), and conditional sensors!",
  },
];

export function simulateLogicQuest(
  quest: LogicQuestLevel,
  config: {
    startValue: number;
    endValue: number;
    stepValue: number;
    bodyActions: LoopActionType[];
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
      feedback:
        "Your `for` loop body is empty! Add at least one action block inside `{ ... }` before running.",
      steps: [],
      finalPosition: 0,
      wateredTileIndices: [],
      litBeaconIndices: [],
      hitPuddle: false,
      generatedJsCode,
      generatedPythonCode,
    };
  }

  if (start >= end) {
    return {
      passed: false,
      stars: 0,
      feedback: `Because start (${start}) is already >= end (${end}), the condition \`i < ${end}\` is false right away and the loop runs 0 times! Make sure \`end\` is bigger than \`start\`.`,
      steps: [],
      finalPosition: 0,
      wateredTileIndices: [],
      litBeaconIndices: [],
      hitPuddle: false,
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
  const steps: LogicSimulationStep[] = [];

  let iterCount = 0;
  for (let i = start; i < end && iterCount < 15; i += step) {
    iterCount++;
    for (const act of actions) {
      let logLine = "";
      if (act === "move_forward") {
        pos = Math.min(maxTileIdx, pos + 1);
        const tile = quest.tiles[pos];
        if (tile?.hasPuddle) {
          hitPuddle = true;
          logLine = `[i = ${i}] moveForward() → Splash! Stepped into Puddle at Tile ${pos}!`;
        } else {
          logLine = `[i = ${i}] moveForward() → Byto moved to Tile ${pos}`;
        }
      } else if (act === "hop_two_tiles") {
        pos = Math.min(maxTileIdx, pos + 2);
        const tile = quest.tiles[pos];
        if (tile?.hasPuddle) {
          hitPuddle = true;
          logLine = `[i = ${i}] hop(2) → Splash! Landed in Puddle at Tile ${pos}!`;
        } else {
          logLine = `[i = ${i}] hop(2) → Byto hopped over puddle to Tile ${pos}`;
        }
      } else if (act === "water_plant") {
        const tile = quest.tiles[pos];
        if (tile?.hasWateredPlant) {
          overWatered = true;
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

      steps.push({
        iterationIndex: iterCount,
        loopVarValue: i,
        actionExecuted: act,
        bytoPosition: pos,
        wateredTileIndices: Array.from(watered),
        litBeaconIndices: Array.from(beacons),
        logLine,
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

  if (hitPuddle) {
    return {
      passed: false,
      stars: 0,
      feedback:
        "Splash! Byto stepped into a puddle. Try using `hopTwoTiles()` and `i += 2` to jump onto the even stepping stones!",
      steps,
      finalPosition: pos,
      wateredTileIndices: Array.from(watered),
      litBeaconIndices: Array.from(beacons),
      hitPuddle: true,
      generatedJsCode,
      generatedPythonCode,
    };
  }

  if (overWatered) {
    return {
      passed: false,
      stars: 0,
      feedback:
        "Careful! Using regular `waterPlant()` flooded the plants Maya already watered on Tiles 2 and 4. Use `if (plantIsDry) waterPlant()` instead!",
      steps,
      finalPosition: pos,
      wateredTileIndices: Array.from(watered),
      litBeaconIndices: Array.from(beacons),
      hitPuddle: false,
      generatedJsCode,
      generatedPythonCode,
    };
  }

  const allPlantsWatered = requiredDryPlants.every((idx) => watered.has(idx));
  const allBeaconsLit = requiredBeacons.every((idx) => beacons.has(idx));
  const reachedGoal = pos === goalTile;

  if (!reachedGoal) {
    return {
      passed: false,
      stars: 0,
      feedback: `Byto stopped at Tile ${pos}, but the goal is at Tile ${goalTile}. Check your loop's \`i < ${end}\` limit and step value (${step})!`,
      steps,
      finalPosition: pos,
      wateredTileIndices: Array.from(watered),
      litBeaconIndices: Array.from(beacons),
      hitPuddle: false,
      generatedJsCode,
      generatedPythonCode,
    };
  }

  if (!allPlantsWatered) {
    return {
      passed: false,
      stars: 0,
      feedback: `Byto reached Tile ${pos}, but ${
        requiredDryPlants.length - watered.size
      } dry plant(s) still need water! Make sure a watering action is inside your loop body after moving.`,
      steps,
      finalPosition: pos,
      wateredTileIndices: Array.from(watered),
      litBeaconIndices: Array.from(beacons),
      hitPuddle: false,
      generatedJsCode,
      generatedPythonCode,
    };
  }

  if (!allBeaconsLit) {
    return {
      passed: false,
      stars: 0,
      feedback:
        "Byto moved and watered the plants, but the Science Fair beacons aren't all lit! Add `lightBeacon()` inside your loop body.",
      steps,
      finalPosition: pos,
      wateredTileIndices: Array.from(watered),
      litBeaconIndices: Array.from(beacons),
      hitPuddle: false,
      generatedJsCode,
      generatedPythonCode,
    };
  }

  // Check if they matched the target step increment (e.g. step=2 on Quest 3)
  const matchesTargetStep = step === quest.targetConfig.stepValue;
  const stars =
    matchesTargetStep &&
    actions.length <= quest.targetConfig.bodyActions.length
      ? 3
      : 2;

  return {
    passed: true,
    stars,
    feedback: quest.takeawayMessage,
    steps,
    finalPosition: pos,
    wateredTileIndices: Array.from(watered),
    litBeaconIndices: Array.from(beacons),
    hitPuddle: false,
    generatedJsCode,
    generatedPythonCode,
  };
}

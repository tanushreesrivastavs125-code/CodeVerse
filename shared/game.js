// CodeVerse Campaign Game Engine
// Deterministic simulation and world state module shared across backend API and frontend renderer.
// Tile key:
//   # : Void / Wall (impassable perimeter or obstacle)
//   . : Floor (traversable tile)
//   S : Spawn point (initial drone position)
//   G : Extraction portal (objective goal)
//   C : Energy shard (collectible)
//   H : Corruption hazard (fatal if stepped directly; clearable via jump)
//   T : Terminal (deploys bridges when activated)
//   B : Bridge (void breach until activated by terminal)
//   X : Firewall guardian (boss entity requiring pulse charges)

export const createLevel = (
  id,
  title,
  zone,
  concept,
  briefing,
  hint,
  map,
  direction = 0,
  par = 10,
  extra = {}
) => ({
  id,
  title,
  zone,
  concept,
  briefing,
  hint,
  map,
  direction,
  par,
  ...extra
});

// Districts taxonomy for campaign grouping
export const DISTRICTS = [
  { id: 1, name: 'Neon Outskirts', sectors: [1, 2, 3, 4], focus: 'Sequences, collection, turns & loops' },
  { id: 2, name: 'Cipher District', sectors: [5, 6, 7, 8], focus: 'Jumps, terminals, bridges & conditions' },
  { id: 3, name: 'Firewall Core', sectors: [9, 10, 11, 12], focus: 'Sensors, combined mechanics & guardian combat' },
  { id: 4, name: 'Shadow Network', sectors: [13, 14, 15, 16], focus: 'Longer routes, multiple objectives & advanced loops' },
  { id: 5, name: 'Quantum Grid', sectors: [17, 18, 19, 20], focus: 'Adaptive programs, sensor decisions & tight efficiency' },
  { id: 6, name: 'Singularity', sectors: [21, 22, 23, 24], focus: 'Expert combinations, demanding routes & final 8-point guardian' },
  { id: 7, name: 'Algorithmic Core', sectors: [25, 26, 27, 28, 29, 30, 31, 32], focus: 'Variables, counters, comparisons & while loops' },
  { id: 8, name: 'Procedural Matrix', sectors: [33, 34, 35, 36, 37, 38], focus: 'Named routines, parameters, arguments & procedural composition' },
  { id: 9, name: 'Memory Matrix', sectors: [39, 40, 41, 42, 43, 44], focus: 'Fixed-length integer arrays, zero-based indexing, element updates, traversal & array processing' },
  { id: 10, name: 'Search Matrix', sectors: [45, 46, 47, 48, 49, 50], focus: 'Linear search, early termination, sorted array properties, midpoint arithmetic, binary search bounds & search mastery' },
  { id: 11, name: 'Sorting Matrix', sectors: [51, 52, 53, 54, 55, 56], focus: 'Adjacent swaps, single-pass bubbling, nested bubble sort, early-exit flags, selection sort & sorting mastery' },
  { id: 12, name: 'Recursion Core', sectors: [57, 58, 59, 60, 61, 62], focus: 'Base cases, bounded recursion, stack unwinding, numeric return values & recursive mastery' }
];

export const FINAL_CORE_STAGE = 'E6';

function generateAdvancedLevels() {
  const designs = [
    ['Relay Ascent', 'Shadow Network', 3, 9, 3, 0, false, 0],
    ['Corrupted Relay', 'Shadow Network', 3, 10, 4, 1, false, 0],
    ['Bridge Labyrinth', 'Shadow Network', 3, 10, 4, 2, true, 0],
    ['Shadow Sentinel', 'Shadow Network', 3, 11, 5, 2, true, 4],
    ['Sensor Sweep', 'Quantum Grid', 4, 11, 5, 3, true, 4],
    ['Fractured Lanes', 'Quantum Grid', 4, 11, 6, 4, true, 4],
    ['Quantum Lock', 'Quantum Grid', 4, 11, 7, 5, true, 5],
    ['Grid Overload', 'Quantum Grid', 4, 11, 8, 6, true, 5],
    ['Deep Core Descent', 'Singularity', 5, 11, 8, 6, true, 6],
    ['Blackout Protocol', 'Singularity', 5, 11, 9, 7, true, 6],
    ['Last Transmission', 'Singularity', 5, 11, 10, 8, true, 7],
    ['The Singularity', 'Singularity', 5, 11, 12, 9, true, 8]
  ];

  return designs.map(([title, zone, lanes, width, crystals, hazards, bridges, bossHealth], index) => {
    const id = index + 13;
    const height = lanes * 2 + 1;
    const grid = Array.from({ length: height }, () => Array(width).fill('#'));
    const path = [];

    for (let lane = 0; lane < lanes; lane++) {
      const y = lane * 2 + 1;
      const xs = Array.from({ length: width - 2 }, (_, i) => (lane % 2 ? width - 2 - i : i + 1));
      for (const x of xs) {
        grid[y][x] = '.';
        path.push({ x, y });
      }
      if (lane < lanes - 1) {
        const x = xs.at(-1);
        grid[y + 1][x] = '.';
        path.push({ x, y: y + 1 });
      }
    }

    const place = (i, tile) => {
      const p = path[i];
      grid[p.y][p.x] = tile;
    };

    place(0, 'S');
    place(path.length - 1, 'G');

    if (bridges) {
      place(1, 'T');
      place(2, 'B');
      place(3, 'B');
    }

    if (bossHealth) {
      place(path.length - 3, 'X');
    }

    const eligible = path
      .map((p, i) => ({ p, i }))
      .filter(
        ({ p, i }) =>
          i > 4 &&
          i < path.length - 4 &&
          grid[p.y][p.x] === '.' &&
          path[i - 1].y === p.y &&
          path[i + 1].y === p.y
      );

    const hazardIndices = [];
    for (const { i } of eligible) {
      if (hazardIndices.length === hazards) break;
      if (hazardIndices.every((h) => Math.abs(h - i) > 1)) {
        place(i, 'H');
        hazardIndices.push(i);
      }
    }

    const available = path
      .map((p, i) => ({ p, i }))
      .filter(({ p, i }) => i > 0 && i < path.length - 1 && grid[p.y][p.x] === '.');

    for (let i = 0; i < crystals; i++) {
      place(available[Math.floor((i * available.length) / crystals)].i, 'C');
    }

    const turns = (lanes - 1) * 2;
    const par = path.length - 1 - hazards + turns + crystals + (bridges ? 1 : 0) + bossHealth;
    const maxActions = par + Math.max(1, 13 - index);
    const maxBlocks = par + 12 - index;

    return createLevel(
      id,
      title,
      zone,
      id >= 17 ? 'Adaptive programs' : 'Advanced loops',
      `Recover ${crystals} shards across ${lanes} lanes${hazards ? `, jump ${hazards} corruption tiles` : ''}${bridges ? ', restore the bridges' : ''}${bossHealth ? `, and break a ${bossHealth}-point guardian shield` : ''}. Use loops${id >= 17 ? ' and a sensor condition' : ''} to extract within the program limits.`,
      'Plan each lane before launching. Alternate right and left turns at the ends, jump red tiles, and collect before leaving a shard. A repeat block saves program space; sensors can check energy before collecting.',
      grid.map((row) => row.join('')),
      0,
      par,
      {
        bossHealth,
        maxActions,
        maxBlocks,
        requireLoops: true,
        requireSensors: id >= 17,
        difficulty: id
      }
    );
  });
}

// Canonical campaign sectors (24 progressively challenging missions across six districts)
export const levels = [
  createLevel(
    1,
    'Boot Sequence',
    'Neon Outskirts',
    'Sequences',
    'Reach the extraction portal. Each move advances one tile.',
    'Three forward moves reach the portal.',
    ['#######', '#S..G##', '#######'],
    0,
    3,
    { difficulty: 1 }
  ),
  createLevel(
    2,
    'Energy Run',
    'Neon Outskirts',
    'Actions',
    'Recover both energy shards, then reach extraction.',
    'Move onto a shard and use collect before moving on.',
    ['########', '#SC.CG##', '########'],
    0,
    6,
    { difficulty: 2 }
  ),
  createLevel(
    3,
    'The First Turn',
    'Neon Outskirts',
    'Direction',
    'Navigate the corner and collect the shard.',
    'Turn right to face south. Turning does not change your tile.',
    ['#######', '#S..###', '###C###', '###G###', '#######'],
    0,
    6,
    { difficulty: 3 }
  ),
  createLevel(
    4,
    'Loop Runner',
    'Neon Outskirts',
    'Loops',
    'Cross the long corridor with a compact program.',
    'A repeat block can hold both move and collect.',
    ['##########', '#SCCCC.G##', '##########'],
    0,
    11,
    { difficulty: 4 }
  ),
  createLevel(
    5,
    'Broken Circuit',
    'Cipher District',
    'Jump',
    'Jump across the corrupted tile. Recover the energy before exiting.',
    'Jump travels two tiles in your current direction.',
    ['########', '#S.H.CG#', '########'],
    0,
    5,
    { difficulty: 5 }
  ),
  createLevel(
    6,
    'Switch Protocol',
    'Cipher District',
    'State',
    'Activate the terminal to extend the bridge, then escape.',
    'Stand on the terminal and activate it before crossing B.',
    ['#########', '#STBB.CG#', '#########'],
    0,
    8,
    { difficulty: 6 }
  ),
  createLevel(
    7,
    'Signal Scanner',
    'Cipher District',
    'Conditions',
    'Recover the scattered shards along the corridor.',
    'Repeat: move, then if standing on energy, collect.',
    ['###########', '#S.C.C..CG#', '###########'],
    0,
    11,
    { difficulty: 7 }
  ),
  createLevel(
    8,
    'The Spiral',
    'Cipher District',
    'Nested logic',
    'Follow the path around the void. Collect the shard inside.',
    'Move east, turn south, then turn west on the lower path.',
    ['#########', '#S....###', '#####.###', '##GC..###', '#########'],
    0,
    12,
    { difficulty: 8 }
  ),
  createLevel(
    9,
    'Double Breach',
    'Firewall Core',
    'Jump + state',
    'Power the bridge, jump the hazard and claim the shard.',
    'Activate the terminal, cross the bridge, and jump over the hazard.',
    ['###########', '#STBB.HCG##', '###########'],
    0,
    9,
    { difficulty: 9 }
  ),
  createLevel(
    10,
    'Dead End Decoder',
    'Firewall Core',
    'Sensors',
    'Follow the bent passage to extraction.',
    'Repeat: if a wall is ahead, turn right; otherwise move. Collect when standing on energy.',
    ['#########', '#S...####', '####.####', '####C####', '####G####', '#########'],
    0,
    9,
    { difficulty: 10 }
  ),
  createLevel(
    11,
    'Firewall Guardian',
    'Firewall Core',
    'Boss battle',
    'Collect the charge. Face the guardian and fire three pulses to break its shield.',
    'Pulse works within three tiles in the direction you face. Defeat the guardian before crossing its tile.',
    ['#########', '#SC.X.G##', '#########'],
    0,
    10,
    { bossHealth: 3, difficulty: 11 }
  ),
  createLevel(
    12,
    'Zero Day Escape',
    'Firewall Core',
    'Final mission',
    'Recover every shard, extend the bridge, cross the breach, and destroy the core.',
    'First move onto the terminal and activate. Jump the hazard, collect the second shard, then pulse the core three times.',
    ['#############', '#SCTBB.HC.XG#', '#############'],
    0,
    16,
    { bossHealth: 3, difficulty: 12 }
  ),
  ...generateAdvancedLevels(),

  // District 7: Algorithmic Core (Levels 25–32)
  // Stage E: Interactive variables, counters, comparisons, and while loops
  createLevel(
    25,
    'Data Genesis',
    'Algorithmic Core',
    'Variables & Initialization',
    'Initialize variable "target" to 2, then step forward 2 tiles to reach the extraction portal.',
    'Use the set variable block before your movement blocks. Watch the Variables panel record the value.',
    ['#####', '#S.G#', '#####'],
    0,
    3,
    { difficulty: 25, requireVariables: true }
  ),
  createLevel(
    26,
    'Step Counter',
    'Algorithmic Core',
    'Updating Variables & Counters',
    'Collect both energy shards and track each collection with a counter variable "count".',
    'Set count to 0 at the start. Move onto each shard, collect it, and change count by 1.',
    ['######', '#SC.CG#', '######'],
    0,
    6,
    { difficulty: 26, requireVariables: true, requireVarChange: true }
  ),
  createLevel(
    27,
    'Decision Gate',
    'Algorithmic Core',
    'Value Comparisons & If/Else',
    'Compare collected energy with threshold 1. If energy >= 1, turn south toward extraction; else stay on path.',
    'Set power to 0, collect the shard, change power by 1. Use an if block comparing power >= 1 to turn south.',
    ['######', '#S.C##', '###.##', '###G##', '######'],
    0,
    6,
    { difficulty: 27, requireVariables: true }
  ),
  createLevel(
    28,
    'While Loop Protocol',
    'Algorithmic Core',
    'While Loops (Repeat While True)',
    'Advance to extraction using a while loop: repeat while step counter is less than 5.',
    'A while loop checks its condition before every step. As long as step < 5, it executes the loop body.',
    ['########', '#S....G#', '########'],
    0,
    6,
    { difficulty: 28, requireWhile: true }
  ),
  createLevel(
    29,
    'Loop Termination',
    'Algorithmic Core',
    'Counter Termination',
    'Recover 3 energy shards. Update counter "shards" inside the while loop so it terminates after 3 shards.',
    'Inside the loop: move forward, collect shard, and change shards by 1 so shards < 3 becomes false.',
    ['##########', '#S.C.C.CG#', '##########'],
    0,
    10,
    { difficulty: 29, requireWhile: true, requireVarChange: true }
  ),
  createLevel(
    30,
    'Algorithm Fusion',
    'Algorithmic Core',
    'Loop, Counter & Sensor Fusion',
    'Restore the bridge, jump the breach, and use a while loop with a counter to traverse the corridor.',
    'Set step to 0. Activate the terminal, while step < 3 advance, then jump the corruption hazard to extract.',
    ['############', '#STBB.H.C.G#', '############'],
    0,
    10,
    { difficulty: 30, requireWhile: true, requireVariables: true }
  ),
  createLevel(
    31,
    'Infinite Loop Diagnosis',
    'Algorithmic Core',
    'Diagnosing Non-Terminating Loops',
    'Diagnose the runaway loop! A loop without counter updates runs forever. Add "change count by 1" inside the loop.',
    'Without updating the counter inside the loop, count < 4 never becomes false, hitting the execution limit.',
    ['#######', '#S...G#', '#######'],
    0,
    6,
    { difficulty: 31, requireWhile: true, requireVarChange: true }
  ),
  createLevel(
    32,
    'Algorithmic Master',
    'Algorithmic Core',
    'Independent Algorithmic Mastery',
    'Final Chapter Mission: Deploy bridges, recover shards, and dismantle the guardian using a counter-driven while loop.',
    'Set pulses to 0. Use while pulses < 3 to fire directed pulse blasts and dismantle the 3-point guardian shield.',
    ['##############', '#STBB.C..X.G##', '##############'],
    0,
    15,
    { bossHealth: 3, difficulty: 32, requireWhile: true, requireVariables: true }
  ),

  // District 8: Procedural Matrix (Levels 33–38)
  // Stage E2: Beginner-friendly functions, parameters, and reusable robot routines
  createLevel(
    33,
    'Routine Protocol',
    'Procedural Matrix',
    'Defining & Calling Routines',
    'Define routine "walkThree" and call it to guide the drone to the extraction portal.',
    'A routine definition teaches the drone instructions. Drag a "call routine" block into main to execute it.',
    ['######', '#S..G#', '######'],
    0,
    3,
    { difficulty: 33, requireFunction: true }
  ),
  createLevel(
    34,
    'Echo Corridor',
    'Procedural Matrix',
    'Routine Reusability',
    'Define reusable routine "advance" and call it at least twice to collect shards in both corridors.',
    'Write the common movement steps once in your routine, then call it twice to traverse both lanes.',
    ['#######', '#SC.###', '###.###', '#GC.###', '#######'],
    0,
    8,
    { difficulty: 34, requireFunctionCalls: 2 }
  ),
  createLevel(
    35,
    'Parameter Matrix',
    'Procedural Matrix',
    'Numeric Parameters & Arguments',
    'Define routine "march" with parameter "steps", and call it with argument 5 to advance across the corridor.',
    'A parameter lets a routine accept a dynamic value. Call march with argument 5 to repeat movement 5 times.',
    ['########', '#S....G#', '########'],
    0,
    5,
    { difficulty: 35, requireParameter: true }
  ),
  createLevel(
    36,
    'Modulated Strides',
    'Procedural Matrix',
    'Varying Arguments Across Calls',
    'Call parameterized routine "march" twice with different arguments (2, then 4) to navigate both straight corridors.',
    'Call march with argument 2 for the upper lane, collect the shard, turn, and call march with 4 for the long stretch.',
    ['#######', '#S.C###', '###.###', '###.###', '###.###', '###G###', '#######'],
    0,
    6,
    { difficulty: 36, requireDifferentArguments: true }
  ),
  createLevel(
    37,
    'Procedural Composition',
    'Procedural Matrix',
    'Composing Routines in Loops',
    'Compose routine "clearSection" inside a loop to leap corruption hazards and recover energy shards along the route.',
    'Place your "call clearSection" block inside a repeat loop so the drone vaults breaches and gathers shards repeatedly.',
    ['############', '#S.H.C.H.CG#', '############'],
    0,
    7,
    { difficulty: 37, requireComposedFunction: true }
  ),
  createLevel(
    38,
    'Procedural Architect',
    'Procedural Matrix',
    'Comprehensive Procedural Mastery',
    'Final Chapter Mission: Deploy bridges, leap hazards, recover shards, and dismantle the guardian using parameterized routines.',
    'Combine reusable routines for traversal and pulse strikes to conquer every sector objective and extract safely.',
    ['################', '#STBB.H.C..X.G##', '################'],
    0,
    16,
    { bossHealth: 3, difficulty: 38, requireFunction: true, requireDifferentArguments: true }
  ),

  // District 9: Memory Matrix (Levels 39–44)
  // Stage E3: Beginner-friendly fixed-length integer arrays, zero-based indexing, element updates & traversal
  createLevel(
    39,
    'Memory Allocation',
    'Memory Matrix',
    'Array Creation & Numbered Cells',
    'Initialize array "cells" with power levels [2, 1, 3] to calibrate the drone capacitor banks, then navigate to the extraction portal.',
    'Create an array with values [2, 1, 3]. In the Array Watch panel, inspect the numbered cells (0, 1, 2). Advance to extraction.',
    ['#######', '#S...G#', '#######'],
    0,
    4,
    { difficulty: 39, requireArray: true }
  ),
  createLevel(
    40,
    'Zero-Based Reading',
    'Memory Matrix',
    'Zero-Based Indexing',
    'The passcode distance to the energy shard is stored at index 0 of array "codes" [3, 1, 4]. Read codes[0] into variable "dist" to reach the shard and extract.',
    'In programming, index 0 is the first cell! Read codes[0] (value 3) and repeat move forward that many times.',
    ['##########', '#S..C...G#', '##########'],
    0,
    8,
    { difficulty: 40, requireArray: true, requireArrayRead: true }
  ),
  createLevel(
    41,
    'Element Mutation',
    'Memory Matrix',
    'Updating Array Elements',
    'Calibrate the bridge security buffer: update broken cell "bridgeBuffer" at index 1 from 0 to 1, activate the terminal, and cross the bridge.',
    'Use "set array bridgeBuffer at index 1 to 1" to repair the configuration, then move onto the terminal, activate it, and extract.',
    ['##########', '#STBB.C.G#', '##########'],
    0,
    9,
    { difficulty: 41, requireArray: true, requireArraySet: true }
  ),
  createLevel(
    42,
    'Array Traversal',
    'Memory Matrix',
    'Traversing with Index Counters',
    'Traverse array "shards" [1, 1, 1] using while loop and counter "i". At each station, move forward, collect the shard, and advance the counter.',
    'Set counter i = 0. In while i < 3: read shards[i], move forward twice, collect shard, and change i by 1 to advance through the array.',
    ['###########', '#S.C.C.CG##', '###########'],
    0,
    10,
    { difficulty: 42, requireArray: true, requireArrayTraversal: true, requireWhile: true }
  ),
  createLevel(
    43,
    'Routine Processing',
    'Memory Matrix',
    'Processing Arrays with Routines',
    'Define routine "inspectSector" with parameter "hazardFlag". Traverse array "hazards" [0, 1, 0] to safely jump breaches when flagged.',
    'If hazardFlag == 1, jump across breach; else move forward. Pass hazards[i] to your routine on each iteration.',
    ['############', '#S.C.H.C.G##', '############'],
    0,
    10,
    { difficulty: 43, requireArray: true, requireFunction: true, requireParameter: true }
  ),
  createLevel(
    44,
    'Array Architect',
    'Memory Matrix',
    'Independent Array Mastery Challenge',
    'Final Chapter Mission: Coordinate power cells, bridge deployment, shard recovery, and guardian combat using arrays, traversal, and mutation.',
    'Initialize array "matrix" [3, 1, 0]. Traverse to deploy the bridge, recover the energy shard, update matrix[2] to register shield takedown, and defeat the guardian.',
    ['################', '#STBB.C..X..G###', '################'],
    0,
    16,
    { bossHealth: 3, difficulty: 44, requireArray: true, requireArrayRead: true, requireArraySet: true, requireWhile: true }
  ),

  // District 10: Search Matrix (Levels 45–50)
  // Stage E4: Beginner-friendly linear search, early exit, sorted arrays & binary search
  createLevel(
    45,
    'Sequential Scan',
    'Search Matrix',
    'Sequential Search & Target Matching',
    'Scan array "sensors" [4, 7, 2, 9] cell-by-cell to locate target value 2. Inspect cells until found, set variable "found" to index 2, and step to the portal.',
    'Initialize found to -1. Check sensors[0], then sensors[1], then sensors[2]. Since sensors[2] equals 2, set found to 2 and extract.',
    ['########', '#S...G##', '########'],
    0,
    6,
    {
      difficulty: 45,
      requireArray: true,
      requireArrayRead: true,
      requireVariables: true,
      requireTargetMatch: true,
      initialArrays: { sensors: [4, 7, 2, 9] },
      initialVariables: { target: 2, found: -1 }
    }
  ),
  createLevel(
    46,
    'Linear Search Protocol',
    'Search Matrix',
    'Linear Search with Counter Loop',
    'Implement linear search over array "data" [5, 12, 8, 21, 3] to find target 21. Loop with counter "i" from 0 to length - 1, compare data[i] == target, and store the matching index in "found".',
    'Set found to -1 and i to 0. While i < 5: read data[i], if data[i] == target then set found = i, change i by 1. Advance to portal.',
    ['#########', '#S....G##', '#########'],
    0,
    8,
    {
      difficulty: 46,
      requireArray: true,
      requireArrayRead: true,
      requireArrayTraversal: true,
      requireWhile: true,
      requireLinearSearch: true,
      initialArrays: { data: [5, 12, 8, 21, 3] },
      initialVariables: { target: 21, found: -1 }
    }
  ),
  createLevel(
    47,
    'Early Termination',
    'Search Matrix',
    'Early Loop Break & Absent Targets',
    'Enhance linear search on array "codes" [14, 9, 27, 42, 6] to find target 27. When found, record the index in "found" and break out of the loop early so unnecessary comparisons are avoided. If absent, "found" remains -1.',
    'Inside your search loop, once data[i] == target, record found = i and use the "break out of loop" block to halt further comparisons.',
    ['##########', '#STBB..G##', '##########'],
    0,
    10,
    {
      difficulty: 47,
      requireArray: true,
      requireWhile: true,
      requireBreak: true,
      requireSearchExit: true,
      initialArrays: { codes: [14, 9, 27, 42, 6] },
      initialVariables: { target: 27, found: -1 }
    }
  ),
  createLevel(
    48,
    'The Power of Order',
    'Search Matrix',
    'Sorted Arrays & Range Elimination',
    'Binary search requires sorted arrays! Inspect sorted array "archive" [3, 8, 15, 24, 39, 50, 72]. Compare target 39 with middle value archive[3] (24). Since 39 > 24, eliminate cells 0 to 3! Set low = 4, collect the shard, and extract.',
    'When items are sorted, a single comparison eliminates half the remaining array! Check archive[3]; since 39 > 24, set low to 4.',
    ['##########', '#S.C...G##', '##########'],
    0,
    8,
    {
      difficulty: 48,
      requireArray: true,
      requireVariables: true,
      requireSortedArray: true,
      initialArrays: { archive: [3, 8, 15, 24, 39, 50, 72] },
      initialVariables: { target: 39, low: 0, high: 6 }
    }
  ),
  createLevel(
    49,
    'Binary Search Matrix',
    'Search Matrix',
    'Binary Search Bounds & Midpoint',
    'Implement binary search over sorted array "grid" [2, 6, 11, 19, 27, 34, 45] to find target 19 in at most 3 comparisons! Update low, mid, and high indexes to halve the range each step.',
    'Set low = 0, high = 6, found = -1. While low <= high: mid = (low + high) / 2. If grid[mid] == target: found = mid, break. Else if grid[mid] < target: low = mid + 1. Else: high = mid - 1.',
    ['############', '#STBB.C..G##', '############'],
    0,
    12,
    {
      difficulty: 49,
      requireArray: true,
      requireWhile: true,
      requireBinarySearch: true,
      requireSortedArray: true,
      maxComparisons: 3,
      initialArrays: { grid: [2, 6, 11, 19, 27, 34, 45] },
      initialVariables: { target: 19, low: 0, high: 6, found: -1 }
    }
  ),
  createLevel(
    50,
    'Search Master Climax',
    'Search Matrix',
    'Independent Search Mastery Challenge',
    'Final Chapter Mission: The guardian core tests your algorithm against multiple targets! Implement binary search on sorted array "coreKeys" [1, 5, 12, 18, 25, 33, 42, 59]. If target found, deploy bridge, leap hazard, collect shard, and disable guardian!',
    'Combine binary search with loop termination. Your algorithm must correctly find targets and report -1 for missing values across server evaluation cases.',
    ['################', '#STBB.H.C..X.G##', '################'],
    0,
    16,
    {
      bossHealth: 3,
      difficulty: 50,
      requireArray: true,
      requireWhile: true,
      requireBinarySearch: true,
      requireSortedArray: true,
      requireSearchMastery: true,
      initialArrays: { coreKeys: [1, 5, 12, 18, 25, 33, 42, 59] },
      initialVariables: { target: 18, low: 0, high: 7, found: -1 }
    }
  ),

  // District 11: Sorting Matrix (Levels 51–56)
  createLevel(
    51,
    'Swap Protocol',
    'Sorting Matrix',
    'Compare & Swap Two Cells',
    'Compare cells[0] and cells[1] in array "cells" [9, 3]. Because 9 > 3, these two values are in the wrong order, so swap them! Then guide the drone to the portal.',
    'Check if cells[0] > cells[1]. Inside the if block, use "swap cells[0] and cells[1]". Then move forward 3 times.',
    ['########', '#S...G##', '########'],
    0,
    6,
    {
      difficulty: 51,
      requireArray: true,
      requireSwap: true,
      requireSortedOutput: true,
      sortingMode: 'swap',
      initialArrays: { cells: [9, 3] }
    }
  ),
  createLevel(
    52,
    'Bubble Pass',
    'Sorting Matrix',
    'Single Bubble-Sort Pass',
    'Run ONE left-to-right pass over "values" [8, 3, 5, 1] using index j (from 0 while j < 3). Compare values[j] > values[j + 1] and swap wrong-order pairs so the largest value (8) bubbles to the right end!',
    'Notice one pass places only the largest element (8) at the end ([3, 5, 1, 8]). Full sorting needs multiple passes!',
    ['#########', '#S....G##', '#########'],
    0,
    8,
    {
      difficulty: 52,
      requireArray: true,
      requireWhile: true,
      requireSwap: true,
      requireBubblePass: true,
      sortingMode: 'bubble_pass',
      initialArrays: { values: [8, 3, 5, 1] },
      initialVariables: { passNum: 0 }
    }
  ),
  createLevel(
    53,
    'Full Bubble Sort',
    'Sorting Matrix',
    'Nested Bubble Sort',
    'Sort "data" [6, -2, 4, -2, 1] (including negative numbers and duplicates) into ascending order! Repeat outer passNum from 0 while passNum < length - 1, shrinking the inner boundary each pass.',
    'Use an outer while loop for passNum (0 to length - 2) and an inner while loop for j (0 to length - 2 - passNum). Swap when data[j] > data[j + 1].',
    ['##########', '#STBB..G##', '##########'],
    0,
    10,
    {
      difficulty: 53,
      requireArray: true,
      requireWhile: true,
      requireSwap: true,
      requireNestedIteration: true,
      requireSortedOutput: true,
      sortingMode: 'bubble',
      initialArrays: { data: [6, -2, 4, -2, 1] },
      initialVariables: { passNum: 0 }
    }
  ),
  createLevel(
    54,
    'Early-Exit Bubble Sort',
    'Sorting Matrix',
    'Flag-Driven Early Termination',
    'Sort "packets" [1, 2, 3, 5, 4] without wasted passes! Set a flag swapped = 0 at the start of each pass, set swapped = 1 whenever a swap occurs, and break out of the outer loop if swapped == 0.',
    'If a full pass makes zero swaps (swapped == 0), every element is already in ascending order, so break early!',
    ['##########', '#S.C...G##', '##########'],
    0,
    8,
    {
      difficulty: 54,
      requireArray: true,
      requireWhile: true,
      requireSwap: true,
      requireEarlyExitFlag: true,
      requireSortedOutput: true,
      sortingMode: 'bubble_early',
      initialArrays: { packets: [1, 2, 3, 5, 4] },
      initialVariables: { passNum: 0, swapped: 1 }
    }
  ),
  createLevel(
    55,
    'Selection Sort',
    'Sorting Matrix',
    'Minimum Candidate Selection',
    'Implement selection sort on "cores" [7, -3, 4, -3, 2]! For each position i from 0 to length - 2, scan remaining cells with j = i + 1 to find the smallest value index minIdx, then swap cores[i] and cores[minIdx].',
    'Initialize minIdx = i before the inner scan. Whenever cores[j] < cores[minIdx], update minIdx = j. Swap once after the inner loop ends.',
    ['############', '#STBB.C..G##', '############'],
    0,
    12,
    {
      difficulty: 55,
      requireArray: true,
      requireWhile: true,
      requireSwap: true,
      requireNestedIteration: true,
      requireSelectionSort: true,
      requireSortedOutput: true,
      sortingMode: 'selection',
      initialArrays: { cores: [7, -3, 4, -3, 2] },
      initialVariables: { i: 0, minIdx: 0 }
    }
  ),
  createLevel(
    56,
    'Sorting Mastery Climax',
    'Sorting Matrix',
    'Independent Sorting Challenge',
    'Final Sorting Mission: Sort "keys" [12, -5, 7, -5, 0, 9, 3] into ascending order using any general comparison sort! Your solution must pass backend tests (empty, duplicates, negatives, reverse-sorted), deploy the bridge, leap the hazard, collect the shard, and neutralize the guardian.',
    'Use array length dynamically (never hardcode array size or answers). Deploy bridge, jump hazard, collect shard, fire 3 pulses, and extract.',
    ['################', '#STBB.H.C..X.G##', '################'],
    0,
    16,
    {
      bossHealth: 3,
      difficulty: 56,
      requireArray: true,
      requireWhile: true,
      requireSortedOutput: true,
      requireSortingMastery: true,
      sortingMode: 'mastery',
      initialArrays: { keys: [12, -5, 7, -5, 0, 9, 3] }
    }
  ),

  // District 12: Recursion Core (Levels 57–62 — Final Core-Concept Chapter)
  createLevel(
    57,
    'Base Case Protocol',
    'Recursion Core',
    'Base Cases & Stopping Condition',
    'Define a recursive routine "step_run" with parameter n that checks a base case FIRST: if n <= 0, return early to stop. Otherwise move forward and call step_run(n - 1). Call step_run(4) to reach the portal.',
    'Every recursive function needs a base case that returns without recursing so the stack never overflows.',
    ['#######', '#S...G#', '#######'],
    0,
    6,
    {
      difficulty: 57,
      allowRecursion: true,
      requireRecursion: true,
      requireBaseCase: true,
      recursionMode: 'base_case'
    }
  ),
  createLevel(
    58,
    'Recursive Countdown',
    'Recursion Core',
    'Bounded Recursive Countdown',
    'Write recursive routine "countdown(steps)" to harvest every shard! When steps <= 0, return early. Otherwise move forward, collect energy if detected, and recurse with countdown(steps - 1). Call countdown(6).',
    'Each recursive call passes steps - 1 so every new stack frame moves one step closer to the base case steps <= 0.',
    ['#########', '#S.C.C.G#', '#########'],
    0,
    9,
    {
      difficulty: 58,
      allowRecursion: true,
      requireRecursion: true,
      requireBaseCase: true,
      recursionMode: 'countdown'
    }
  ),
  createLevel(
    59,
    'Down & Unwind',
    'Recursion Core',
    'Pre-Call Actions & Stack Unwinding',
    'Observe work BEFORE and AFTER a recursive call! In "patrol(n)", at base case n <= 0 activate the terminal and turn around (right, right), then return. Otherwise move BEFORE calling patrol(n - 1), and move AFTER it returns during unwinding! Call patrol(3), then turn left and cross the bridge to G.',
    'Commands before the recursive call run on the way down; commands after it wait on the call stack and resume during unwinding.',
    ['#######', '#S..T##', '#B#####', '#G#####', '#######'],
    0,
    14,
    {
      difficulty: 59,
      allowRecursion: true,
      requireRecursion: true,
      requireBaseCase: true,
      requireUnwindAction: true,
      recursionMode: 'unwind'
    }
  ),
  createLevel(
    60,
    'Return Signal',
    'Recursion Core',
    'Recursive Numeric Return Values',
    'Define a returning recursive function "sum_to(n)" that returns 0 when n <= 0, or returns n + sum_to(n - 1)! Store answer = sum_to(targetN), then collect the shard and fly to the extraction portal.',
    'Returning functions send integer values back to suspended callers so nested additions like n + sum_to(n - 1) combine on unwind.',
    ['###########', '#S....C..G#', '###########'],
    0,
    10,
    {
      difficulty: 60,
      allowRecursion: true,
      allowFunctionReturns: true,
      requireRecursion: true,
      requireBaseCase: true,
      requireReturnValue: true,
      recursionMode: 'return_value',
      initialVariables: { targetN: 3, answer: 0 }
    }
  ),
  createLevel(
    61,
    'Recursive Array Scan',
    'Recursion Core',
    'Recursive Array Traversal',
    'Search array "beacons" [4, 9, -2, 15, 7] without loops using recursive function "scan(i)"! Base cases: if i >= length of beacons return -1; if beacons[i] == target return i; otherwise return scan(i + 1). Store found = scan(0), activate the bridge, collect energy, and reach G.',
    'Check index bounds first as your base case before reading beacons[i], then recurse on index i + 1.',
    ['##########', '#STBB.C.G#', '##########'],
    0,
    12,
    {
      difficulty: 61,
      allowRecursion: true,
      allowFunctionReturns: true,
      requireRecursion: true,
      requireBaseCase: true,
      requireReturnValue: true,
      requireArray: true,
      recursionMode: 'array_search',
      initialArrays: { beacons: [4, 9, -2, 15, 7] },
      initialVariables: { target: 15, found: -1 }
    }
  ),
  createLevel(
    62,
    'Recursion Mastery Climax',
    'Recursion Core',
    'Independent Recursion Challenge',
    'Final Core Challenge: Write a recursive returning function "count_matches(i)" to count how many times "target" appears in "signals" [3, -1, 5, 0, 5] and store count = count_matches(0)! Then deploy the bridge, leap the hazard, collect energy, destroy the 3-HP guardian, and extract at G.',
    'Combine recursive base cases, array indexing, return values, local frame isolation, and full tactical drone control.',
    ['################', '#STBB.H.C..X.G##', '################'],
    0,
    16,
    {
      bossHealth: 3,
      difficulty: 62,
      allowRecursion: true,
      allowFunctionReturns: true,
      requireRecursion: true,
      requireBaseCase: true,
      requireReturnValue: true,
      requireArray: true,
      requireRecursionMastery: true,
      recursionMode: 'mastery',
      initialArrays: { signals: [3, -1, 5, 0, 5] },
      initialVariables: { target: 5, count: 0 }
    }
  )
];

// Heading vectors: 0: East, 1: South, 2: West, 3: North
export const directions = [
  { x: 1, y: 0 },
  { x: 0, y: 1 },
  { x: -1, y: 0 },
  { x: 0, y: -1 }
];

export const VALID_COMMANDS = new Set([
  'move',
  'left',
  'right',
  'jump',
  'collect',
  'activate',
  'pulse',
  'repeat',
  'if',
  'var_set',
  'var_change',
  'while',
  'break',
  'fn_def',
  'fn_call',
  'return',
  'array_init',
  'array_set',
  'array_swap'
]);

export const VALID_SENSORS = new Set([
  'wall',
  'energy',
  'hazard',
  'terminal',
  'guardian'
]);

export const VALID_COMPARISONS = new Set([
  '==',
  '!=',
  '<',
  '<=',
  '>',
  '>='
]);

export const MAX_VARIABLES = 10;
export const MAX_ARRAYS = 5;
export const MAX_ARRAY_LENGTH = 10;
export const MAX_FUNCTIONS = 5;
export const MAX_PARAMS_PER_FUNCTION = 3;
export const MAX_CALL_DEPTH = 8;
export const MAX_TOTAL_CALLS = 60;
export const MAX_EXPRESSION_DEPTH = 8;
export const MAX_TRACE_FRAMES = 600;
export const IDENTIFIER_REGEX = /^[a-zA-Z][a-zA-Z0-9_]{0,23}$/;

export const RESERVED_IDENTIFIERS = new Set([
  // JavaScript keywords & builtins
  'break', 'case', 'catch', 'class', 'const', 'continue', 'debugger', 'default',
  'delete', 'do', 'else', 'export', 'extends', 'finally', 'for', 'function',
  'if', 'import', 'in', 'instanceof', 'new', 'return', 'super', 'switch',
  'this', 'throw', 'try', 'typeof', 'var', 'void', 'while', 'with', 'yield',
  'let', 'static', 'enum', 'await', 'async', 'null', 'true', 'false',
  'undefined', 'nan', 'infinity', 'window', 'document', 'global', 'globalthis',
  'process', 'console', 'math', 'string', 'number', 'object', 'array', 'boolean',

  // Python keywords
  'and', 'as', 'assert', 'def', 'del', 'elif', 'except', 'from', 'global',
  'is', 'lambda', 'nonlocal', 'not', 'or', 'pass', 'raise', 'none',

  // Java keywords
  'abstract', 'byte', 'char', 'double', 'final', 'float', 'goto', 'implements',
  'int', 'interface', 'long', 'native', 'package', 'private', 'protected',
  'public', 'short', 'strictfp', 'synchronized', 'throws', 'transient',
  'volatile', 'record', 'sealed', 'permits', 'system',

  // C / C++ keywords
  'auto', 'extern', 'inline', 'register', 'restrict', 'signed', 'sizeof',
  'struct', 'typedef', 'union', 'unsigned', 'bool', 'const_cast', 'dynamic_cast',
  'explicit', 'friend', 'mutable', 'namespace', 'operator', 'reinterpret_cast',
  'static_cast', 'template', 'typeid', 'typename', 'using', 'virtual', 'wchar_t',
  'concept', 'requires', 'co_await', 'co_return', 'co_yield', 'char8_t',
  'char16_t', 'char32_t', 'constexpr', 'consteval', 'constinit', 'decltype',
  'noexcept', 'nullptr', 'static_assert', 'thread_local', 'printf', 'malloc',
  'free', 'exit', 'stdio', 'stdlib', 'iostream', 'vector', 'map',

  // CodeVerse helper identifiers & models
  'drone', 'level', 'main', 'program', 'cvvar', 'consoledronesimulator',
  'console_drone_simulator', 'run_learner_program', 'runlearnerprogram',

  // Object prototype properties
  '__proto__', 'constructor', 'prototype', 'tostring', 'valueof',
  'hasownproperty', 'isprototypeof', 'propertyisenumerable', 'tolocalestring'
]);

export function getIdentifierError(name) {
  if (typeof name !== 'string' || name.length === 0) {
    return 'Variable name cannot be empty.';
  }
  if (name.startsWith('_')) {
    return `Variable "${name}" cannot begin with an underscore ("_"). Underscores at the start are reserved for system internals.`;
  }
  if (name.length > 24) {
    return `Variable "${name}" is too long (${name.length} characters). Variable names must be 24 characters or fewer.`;
  }
  if (!IDENTIFIER_REGEX.test(name)) {
    return `Variable "${name}" must start with a letter and contain only alphanumeric characters and underscores.`;
  }
  if (RESERVED_IDENTIFIERS.has(name.toLowerCase())) {
    return `"${name}" is a reserved keyword or helper identifier in CodeVerse and cannot be used as a variable name.`;
  }
  return null;
}

export function isValidIdentifier(name) {
  return getIdentifierError(name) === null;
}

function validateOperand(operand, exprDepth = 0, ctx = null) {
  if (exprDepth > MAX_EXPRESSION_DEPTH) {
    throw new Error(`Expression nesting exceeds the limit of ${MAX_EXPRESSION_DEPTH} levels.`);
  }
  if (typeof operand === 'number') {
    if (!Number.isInteger(operand) || operand < -10000 || operand > 10000) {
      throw new Error('Numeric values must be integers between -10,000 and 10,000.');
    }
    return;
  }
  if (typeof operand === 'string') {
    const err = getIdentifierError(operand);
    if (err) throw new Error(err);
    return;
  }
  if (operand && typeof operand === 'object') {
    if (operand.type === 'var_get') {
      const v = operand.var || operand.variable;
      const err = getIdentifierError(v);
      if (err) throw new Error(err);
      return;
    }
    if (operand.type === 'fn_call') {
      const fnName = operand.name;
      const err = getIdentifierError(fnName);
      if (err) throw new Error(err);
      if (ctx?.definedFunctions) {
        if (!ctx.definedFunctions.has(fnName)) {
          throw new Error(`Undefined function "${fnName}". Define the function before calling it.`);
        }
        const fnDef = ctx.definedFunctions.get(fnName);
        if (!fnDef.returnsValue) {
          throw new Error(`Procedure "${fnName}" does not return a value and cannot be used inside an expression.`);
        }
        const args = operand.args || [];
        if (!Array.isArray(args)) {
          throw new Error(`Arguments for function "${fnName}" must be a list.`);
        }
        if (args.length !== fnDef.params.length) {
          throw new Error(`Function "${fnName}" expects ${fnDef.params.length} argument(s), but received ${args.length}.`);
        }
        for (const arg of args) {
          validateOperand(arg, exprDepth + 1, ctx);
        }
      } else if (Array.isArray(operand.args)) {
        for (const arg of operand.args) {
          validateOperand(arg, exprDepth + 1, ctx);
        }
      }
      return;
    }
    if (operand.type === 'array_get') {
      const arrName = operand.name || operand.array;
      const err = getIdentifierError(arrName);
      if (err) throw new Error(err);
      validateOperand(operand.index !== undefined ? operand.index : 0, exprDepth + 1, ctx);
      return;
    }
    if (operand.type === 'array_length') {
      const arrName = operand.name || operand.array;
      const err = getIdentifierError(arrName);
      if (err) throw new Error(err);
      return;
    }
    if (operand.type === 'binary_op' || operand.type === 'math_op') {
      const validOps = new Set(['+', '-', '*', '/']);
      if (!validOps.has(operand.op)) {
        throw new Error(`Unsupported arithmetic operator: "${operand.op}". Valid operators are +, -, *, /.`);
      }
      validateOperand(operand.left, exprDepth + 1, ctx);
      validateOperand(operand.right, exprDepth + 1, ctx);
      return;
    }
    if (operand.type === 'midpoint') {
      validateOperand(operand.low, exprDepth + 1, ctx);
      validateOperand(operand.high, exprDepth + 1, ctx);
      return;
    }
    if (operand.type === 'literal') {
      if (!Number.isInteger(operand.value) || operand.value < -10000 || operand.value > 10000) {
        throw new Error('Literal values must be integers between -10,000 and 10,000.');
      }
      return;
    }
  }
  throw new Error(`Invalid operand in program: ${JSON.stringify(operand)}`);
}

function validateCondition(cond, nodeSensor, ctx = null) {
  if (nodeSensor) {
    if (!VALID_SENSORS.has(nodeSensor)) {
      throw new Error(`Unknown sensor: ${nodeSensor}`);
    }
    return;
  }
  if (typeof cond === 'string') {
    if (!VALID_SENSORS.has(cond)) {
      throw new Error(`Unknown sensor condition: ${cond}`);
    }
    return;
  }
  if (cond && typeof cond === 'object') {
    if (cond.type === 'sensor') {
      if (!VALID_SENSORS.has(cond.sensor)) {
        throw new Error(`Unknown sensor: ${cond.sensor}`);
      }
      return;
    }
    if (cond.type === 'compare') {
      if (!VALID_COMPARISONS.has(cond.op)) {
        throw new Error(`Unsupported comparison operator: "${cond.op}".`);
      }
      validateOperand(cond.left, 0, ctx);
      validateOperand(cond.right, 0, ctx);
      return;
    }
  }
  throw new Error('Condition must be a sensor query or comparison.');
}

/**
 * Validates the AST command tree before execution, including unexecuted branches.
 * Rejects malformed values, unbound repetitions, undefined variables, and unknown commands.
 *
 * @param {Array} program
 * @param {number | object} [optionsOrMaxDepth=8]
 */
export function validateProgram(program, optionsOrMaxDepth = 8) {
  const opts = typeof optionsOrMaxDepth === 'number'
    ? { maxDepth: optionsOrMaxDepth }
    : (optionsOrMaxDepth || {});
  const maxDepth = opts.maxDepth ?? 8;
  const allowRecursion = Boolean(opts.allowRecursion);
  if (!Array.isArray(program)) {
    throw new Error('Program must be a list of commands.');
  }

  // Bound raw payload size to avoid memory exhaustion
  try {
    const serialized = JSON.stringify(program);
    if (serialized && serialized.length > 65536) {
      throw new Error('Program payload exceeds maximum size limit (64KB).');
    }
  } catch (err) {
    if (err.message.includes('maximum size limit')) throw err;
    throw new Error('Program serialization failure.');
  }

  let totalNodes = 0;
  const declaredVars = new Set();
  const declaredArrays = new Set();
  const definedFunctions = new Map();
  const validationCtx = { definedFunctions };

  // First pass: collect and validate program-level function definitions
  for (const node of program) {
    if (node && node.type === 'fn_def') {
      const fnName = node.name;
      const nameErr = getIdentifierError(fnName);
      if (nameErr) throw new Error(nameErr);
      if (definedFunctions.has(fnName)) {
        throw new Error(`Function "${fnName}" is already defined. Function names must be unique.`);
      }

      const params = node.params || [];
      if (!Array.isArray(params)) {
        throw new Error(`Parameters for function "${fnName}" must be a list of names.`);
      }
      if (params.length > MAX_PARAMS_PER_FUNCTION) {
        throw new Error(`Function "${fnName}" exceeds the limit of ${MAX_PARAMS_PER_FUNCTION} parameters.`);
      }

      const seenParams = new Set();
      for (const p of params) {
        const pErr = getIdentifierError(p);
        if (pErr) throw new Error(pErr);
        if (seenParams.has(p)) {
          throw new Error(`Duplicate parameter "${p}" in function "${fnName}".`);
        }
        seenParams.add(p);
      }

      const returnsValue = Boolean(node.returnsValue || node.returnType === 'int');
      definedFunctions.set(fnName, {
        name: fnName,
        params,
        returnsValue,
        body: node.body || []
      });
    }
  }

  if (definedFunctions.size > MAX_FUNCTIONS) {
    throw new Error(`Program exceeds the limit of ${MAX_FUNCTIONS} function definitions.`);
  }

  // Check call graph for direct or indirect recursion (unless explicitly enabled on Stage E6 levels)
  if (!allowRecursion) {
    const callGraph = new Map();
    const collectOperandCalls = (op, callees) => {
      if (!op || typeof op !== 'object') return;
      if (op.type === 'fn_call') {
        callees.add(op.name);
        if (Array.isArray(op.args)) {
          for (const a of op.args) collectOperandCalls(a, callees);
        }
      }
      if (op.index) collectOperandCalls(op.index, callees);
      if (op.value) collectOperandCalls(op.value, callees);
      if (op.left) collectOperandCalls(op.left, callees);
      if (op.right) collectOperandCalls(op.right, callees);
      if (op.low) collectOperandCalls(op.low, callees);
      if (op.high) collectOperandCalls(op.high, callees);
    };

    for (const [name, fn] of definedFunctions) {
      const callees = new Set();
      const findCalls = (nodes) => {
        if (!Array.isArray(nodes)) return;
        for (const n of nodes) {
          if (!n || typeof n !== 'object') continue;
          if (n.type === 'fn_call') {
            callees.add(n.name);
            if (Array.isArray(n.args)) {
              for (const a of n.args) collectOperandCalls(a, callees);
            }
          }
          if (n.value) collectOperandCalls(n.value, callees);
          if (n.index) collectOperandCalls(n.index, callees);
          if (n.indexA) collectOperandCalls(n.indexA, callees);
          if (n.indexB) collectOperandCalls(n.indexB, callees);
          if (n.condition && typeof n.condition === 'object') {
            collectOperandCalls(n.condition.left, callees);
            collectOperandCalls(n.condition.right, callees);
          }
          if (Array.isArray(n.body)) findCalls(n.body);
          if (Array.isArray(n.elseBody)) findCalls(n.elseBody);
        }
      };
      findCalls(fn.body);
      callGraph.set(name, callees);
    }

    // Check cycles in call graph
    for (const [name] of definedFunctions) {
      const visited = new Set();
      const stack = new Set();

      const hasCycle = (curr) => {
        visited.add(curr);
        stack.add(curr);
        const targets = callGraph.get(curr) || new Set();
        for (const target of targets) {
          if (stack.has(target)) {
            return target;
          }
          if (!visited.has(target)) {
            const cycleTarget = hasCycle(target);
            if (cycleTarget) return cycleTarget;
          }
        }
        stack.delete(curr);
        return null;
      };

      const cycleFn = hasCycle(name);
      if (cycleFn) {
        throw new Error(`Recursion is not permitted in this stage. Function "${cycleFn}" cannot call itself directly or indirectly.`);
      }
    }
  }

  function traverse(nodes, depth, inLoop = false, currentFn = null) {
    if (depth > maxDepth) {
      throw new Error(`Program nesting is limited to ${maxDepth}.`);
    }
    if (!Array.isArray(nodes)) {
      throw new Error('Invalid command list.');
    }

    for (const node of nodes) {
      if (!node || typeof node !== 'object' || Array.isArray(node)) {
        throw new Error('Invalid command.');
      }
      if (!VALID_COMMANDS.has(node.type)) {
        throw new Error(`Unknown command: ${node.type}`);
      }
      totalNodes++;
      if (totalNodes > 300) {
        throw new Error('Program exceeds the 300-instruction limit.');
      }

      if (node.type === 'fn_def') {
        if (depth > 0) {
          throw new Error('Function definitions must be at top-level.');
        }
        if (!Array.isArray(node.body)) {
          throw new Error(`Function "${node.name}" body must be a list of commands.`);
        }
        const fnMeta = definedFunctions.get(node.name);
        traverse(node.body, depth + 1, false, fnMeta);
      } else if (node.type === 'return') {
        if (!currentFn) {
          throw new Error('The return statement can only be used inside a function or routine.');
        }
        const hasValue = node.value !== undefined && node.value !== null;
        if (currentFn.returnsValue && !hasValue) {
          throw new Error(`Function "${currentFn.name}" must return an integer value.`);
        }
        if (!currentFn.returnsValue && hasValue) {
          throw new Error(`Procedure "${currentFn.name}" does not return a value. Omit the return value or define a returning function.`);
        }
        if (hasValue) {
          validateOperand(node.value, 0, validationCtx);
        }
      } else if (node.type === 'break') {
        if (!inLoop) {
          throw new Error('The break command can only be used inside a loop (repeat or while).');
        }
      } else if (node.type === 'fn_call') {
        const fnName = node.name;
        const err = getIdentifierError(fnName);
        if (err) throw new Error(err);
        if (!definedFunctions.has(fnName)) {
          throw new Error(`Undefined function "${fnName}". Define the function before calling it.`);
        }
        const fnDef = definedFunctions.get(fnName);
        if (fnDef.returnsValue) {
          throw new Error(`Function "${fnName}" returns an integer value and must be used inside a variable assignment, condition, arithmetic expression, or return statement.`);
        }
        const args = node.args || [];
        if (!Array.isArray(args)) {
          throw new Error(`Arguments for function "${fnName}" must be a list.`);
        }
        if (args.length !== fnDef.params.length) {
          throw new Error(`Function "${fnName}" expects ${fnDef.params.length} argument(s), but received ${args.length}.`);
        }
        for (const arg of args) {
          validateOperand(arg, 0, validationCtx);
        }
      } else if (node.type === 'var_set') {
        const varName = node.var || node.variable;
        const err = getIdentifierError(varName);
        if (err) throw new Error(err);
        if (declaredArrays.has(varName)) {
          throw new Error(`Identifier "${varName}" is already used as an array. Variable and array names must be distinct.`);
        }
        declaredVars.add(varName);
        if (declaredVars.size > MAX_VARIABLES) {
          throw new Error(`Program exceeds the limit of ${MAX_VARIABLES} variables.`);
        }
        validateOperand(node.value !== undefined ? node.value : 0, 0, validationCtx);
      } else if (node.type === 'var_change') {
        const varName = node.var || node.variable;
        const err = getIdentifierError(varName);
        if (err) throw new Error(err);
        if (declaredArrays.has(varName)) {
          throw new Error(`Identifier "${varName}" is already used as an array. Variable and array names must be distinct.`);
        }
        declaredVars.add(varName);
        if (declaredVars.size > MAX_VARIABLES) {
          throw new Error(`Program exceeds the limit of ${MAX_VARIABLES} variables.`);
        }
        if (node.amount !== undefined) {
          if (!Number.isInteger(node.amount) || node.amount < -10000 || node.amount > 10000) {
            throw new Error('Counter amount must be an integer between -10,000 and 10,000.');
          }
        }
      } else if (node.type === 'array_init') {
        const arrName = node.name || node.array;
        const err = getIdentifierError(arrName);
        if (err) throw new Error(err);
        if (declaredVars.has(arrName)) {
          throw new Error(`Identifier "${arrName}" is already used as a variable. Variable and array names must be distinct.`);
        }
        if (definedFunctions.has(arrName)) {
          throw new Error(`Identifier "${arrName}" is already used as a function.`);
        }
        declaredArrays.add(arrName);
        if (declaredArrays.size > MAX_ARRAYS) {
          throw new Error(`Program exceeds the limit of ${MAX_ARRAYS} arrays.`);
        }
        const vals = Array.isArray(node.values) ? node.values : (Array.isArray(node.elements) ? node.elements : (node.values || []));
        if (!Array.isArray(vals)) {
          throw new Error(`Array "${arrName}" values must be a list.`);
        }
        if (vals.length > MAX_ARRAY_LENGTH) {
          throw new Error(`Array "${arrName}" exceeds the maximum length of ${MAX_ARRAY_LENGTH} elements.`);
        }
        for (const v of vals) {
          validateOperand(v, 0, validationCtx);
        }
      } else if (node.type === 'array_set') {
        const arrName = node.name || node.array;
        const err = getIdentifierError(arrName);
        if (err) throw new Error(err);
        if (declaredVars.has(arrName)) {
          throw new Error(`Identifier "${arrName}" is already used as a variable. Variable and array names must be distinct.`);
        }
        declaredArrays.add(arrName);
        if (declaredArrays.size > MAX_ARRAYS) {
          throw new Error(`Program exceeds the limit of ${MAX_ARRAYS} arrays.`);
        }
        validateOperand(node.index !== undefined ? node.index : 0, 0, validationCtx);
        validateOperand(node.value !== undefined ? node.value : 0, 0, validationCtx);
      } else if (node.type === 'array_swap') {
        const arrName = node.name || node.array;
        const err = getIdentifierError(arrName);
        if (err) throw new Error(err);
        if (declaredVars.has(arrName)) {
          throw new Error(`Identifier "${arrName}" is already used as a variable. Variable and array names must be distinct.`);
        }
        declaredArrays.add(arrName);
        if (declaredArrays.size > MAX_ARRAYS) {
          throw new Error(`Program exceeds the limit of ${MAX_ARRAYS} arrays.`);
        }
        validateOperand(node.indexA !== undefined ? node.indexA : 0, 0, validationCtx);
        validateOperand(node.indexB !== undefined ? node.indexB : 0, 0, validationCtx);
      } else if (node.type === 'repeat') {
        if (!Number.isInteger(node.count) || node.count < 1 || node.count > 30) {
          throw new Error('Repeat count must be between 1 and 30.');
        }
        if (!Array.isArray(node.body)) {
          throw new Error('Repeat block must contain a body array of commands.');
        }
        traverse(node.body, depth + 1, true, currentFn);
      } else if (node.type === 'while') {
        validateCondition(node.condition, node.sensor, validationCtx);
        if (node.condition && typeof node.condition === 'object' && node.condition.type === 'compare') {
          if (typeof node.condition.left === 'string') declaredVars.add(node.condition.left);
          else if (node.condition.left && (node.condition.left.var || node.condition.left.variable)) declaredVars.add(node.condition.left.var || node.condition.left.variable);
          if (typeof node.condition.right === 'string') declaredVars.add(node.condition.right);
          else if (node.condition.right && (node.condition.right.var || node.condition.right.variable)) declaredVars.add(node.condition.right.var || node.condition.right.variable);
          if (declaredVars.size > MAX_VARIABLES) {
            throw new Error(`Program exceeds the limit of ${MAX_VARIABLES} variables.`);
          }
        }
        if (!Array.isArray(node.body)) {
          throw new Error('While block must contain a body array of commands.');
        }
        if (node.body.length > 0) {
          traverse(node.body, depth + 1, true, currentFn);
        }
      } else if (node.type === 'if') {
        validateCondition(node.condition, node.sensor, validationCtx);
        if (node.condition && typeof node.condition === 'object' && node.condition.type === 'compare') {
          if (typeof node.condition.left === 'string') declaredVars.add(node.condition.left);
          else if (node.condition.left && (node.condition.left.var || node.condition.left.variable)) declaredVars.add(node.condition.left.var || node.condition.left.variable);
          if (typeof node.condition.right === 'string') declaredVars.add(node.condition.right);
          else if (node.condition.right && (node.condition.right.var || node.condition.right.variable)) declaredVars.add(node.condition.right.var || node.condition.right.variable);
          if (declaredVars.size > MAX_VARIABLES) {
            throw new Error(`Program exceeds the limit of ${MAX_VARIABLES} variables.`);
          }
        }
        if (!Array.isArray(node.body)) {
          throw new Error('If block must contain a body array of commands.');
        }
        traverse(node.body, depth + 1, inLoop, currentFn);
        if (node.elseBody !== undefined) {
          if (!Array.isArray(node.elseBody)) {
            throw new Error('Else body must be an array of commands.');
          }
          traverse(node.elseBody, depth + 1, inLoop, currentFn);
        }
      }
    }
  }

  traverse(program, 0, false);
  return true;
}

/**
 * Calculates initial world state for a sector definition.
 *
 * @param {object} level
 * @returns {object}
 */
export function initialState(level) {
  let x = 0;
  let y = 0;
  level.map.forEach((row, ry) => {
    [...row].forEach((char, rx) => {
      if (char === 'S') {
        x = rx;
        y = ry;
      }
    });
  });

  const hasBoss = level.map.some(row => row.includes('X'));
  const bossHP = hasBoss ? (level.bossHealth || 3) : 0;

  const initVars = {};
  if (level.initialVariables) {
    for (const [k, v] of Object.entries(level.initialVariables)) {
      initVars[k] = v;
    }
  }

  const initArrs = {};
  if (level.initialArrays) {
    for (const [k, v] of Object.entries(level.initialArrays)) {
      initArrs[k] = [...v];
    }
  }

  return {
    x,
    y,
    direction: level.direction ?? 0,
    collected: [],
    bridge: false,
    bossHP,
    health: 3,
    steps: 0,
    variables: initVars,
    arrays: initArrs,
    comparisons: 0,
    swaps: 0,
    event: 'ready',
    message: 'Program the drone. The city is waiting.'
  };
}

/**
 * Simulates drone program execution against a sector map deterministically.
 *
 * @param {object} level - Level definition object
 * @param {Array} program - Validated AST command array
 * @returns {object} Simulation outcome with frames, final state, and stars
 */
export function simulate(level, program, options = {}) {
  validateProgram(program, {
    allowRecursion: Boolean(level?.allowRecursion),
    allowFunctionReturns: Boolean(level?.allowFunctionReturns)
  });

  // Collect program-level function definitions before execution
  const functionsMap = new Map();
  for (const node of program) {
    if (node && node.type === 'fn_def') {
      functionsMap.set(node.name, {
        name: node.name,
        params: node.params || [],
        returnsValue: Boolean(node.returnsValue || node.returnType === 'int'),
        body: node.body || []
      });
    }
  }

  let state = initialState(level);
  if (options.initialVariablesOverride) {
    state.variables = { ...state.variables, ...options.initialVariablesOverride };
  }
  if (options.initialArraysOverride) {
    state.arrays = { ...state.arrays, ...options.initialArraysOverride };
  }
  state.lastArrayRead = null;
  state.lastComparison = null;

  const cloneArrays = (arrs) => {
    const copy = {};
    for (const [k, v] of Object.entries(arrs || {})) {
      copy[k] = [...v];
    }
    return copy;
  };

  const initialMultisets = {};
  const initialSortedFlags = {};
  for (const [k, v] of Object.entries(state.arrays)) {
    initialMultisets[k] = [...v].sort((a, b) => a - b);
    initialSortedFlags[k] = v.every((val, idx) => idx === 0 || v[idx - 1] <= val);
  }

  let ticks = 0;
  let stopped = false;
  let executedLoops = 0;
  let executedWhileLoops = 0;
  let maxExecutedLoopDepth = 0;
  let executedSensors = 0;
  let executedVarUpdates = 0;
  let executedFunctionCalls = 0;
  let executedArrayReads = 0;
  let executedArraySets = 0;
  let executedSwaps = 0;
  let executedArrayTraversals = 0;
  let executedBreaks = 0;
  let executedComparisons = 0;
  let executedRecursiveCalls = 0;
  let maxExecutedCallDepth = 0;
  let executedActionsAfterRecursiveCall = 0;
  let executedValueReturns = 0;
  let executedBaseCaseReturns = 0;
  let nextInvocationId = 0;
  let traceTruncated = false;
  const arrayLoopAccesses = new Map();
  const executedFunctions = new Set();
  const executedArgValues = new Set();
  let executedInsideLoopOrCond = false;
  let hasParameterizedCall = false;

  const callStack = [];

  const getCallStackSnapshot = () =>
    callStack.map(f => ({
      id: f.id,
      name: f.name,
      depth: f.depth,
      status: f.status,
      caller: f.caller,
      callerId: f.callerId,
      params: { ...f.params },
      locals: { ...f.locals },
      returnNodeId: f.returnNodeId,
      returnsValue: f.returnsValue,
      waitMessage: f.waitMessage || null,
      waitNodeId: f.waitNodeId || null,
      baseCaseCheck: f.baseCaseCheck ? { ...f.baseCaseCheck } : null
    }));

  const markUnwindWork = () => {
    if (callStack.length > 0) {
      const top = callStack[callStack.length - 1];
      if (top.didRecurse) {
        executedActionsAfterRecursiveCall++;
      }
    }
  };

  const frames = [{
    ...state,
    collected: [...state.collected],
    variables: { ...state.variables },
    arrays: cloneArrays(state.arrays),
    callStack: [],
    activeRoutine: null,
    activeInvocationId: null,
    comparisons: 0,
    swaps: 0,
    searchBounds: (state.variables.low !== undefined && state.variables.high !== undefined)
      ? {
          low: state.variables.low,
          high: state.variables.high,
          mid: state.variables.mid
        }
      : null
  }];
  const totalEnergy = level.map.join('').split('C').length - 1;

  const tile = (x, y) => level.map[y]?.[x] || '#';

  const snapshot = (event, message, isCondition = false, meta = {}) => {
    state = {
      ...state,
      event,
      message,
      variables: { ...state.variables },
      arrays: cloneArrays(state.arrays),
      comparisons: executedComparisons,
      swaps: executedSwaps,
      steps: isCondition ? state.steps : state.steps + 1
    };
    const topFrame = callStack.length > 0 ? callStack[callStack.length - 1] : null;
    const frameEntry = {
      ...state,
      ...meta,
      callStack: getCallStackSnapshot(),
      activeRoutine: meta.activeRoutine !== undefined ? meta.activeRoutine : (topFrame ? topFrame.name : null),
      activeInvocationId: meta.activeInvocationId !== undefined ? meta.activeInvocationId : (topFrame ? topFrame.id : null),
      variables: { ...state.variables },
      arrays: cloneArrays(state.arrays),
      arrayRead: state.lastArrayRead ? { ...state.lastArrayRead } : null,
      collected: [...state.collected],
      comparisons: executedComparisons,
      swaps: executedSwaps,
      lastComparison: state.lastComparison ? { ...state.lastComparison } : null,
      searchBounds: (state.variables.low !== undefined && state.variables.high !== undefined)
        ? {
            low: state.variables.low,
            high: state.variables.high,
            mid: state.variables.mid
          }
        : null
    };
    if (frames.length < MAX_TRACE_FRAMES) {
      frames.push(frameEntry);
    } else if (event === 'stack_limit' || event === 'crash' || event === 'loop_limit') {
      frames[MAX_TRACE_FRAMES - 1] = frameEntry;
    } else if (!traceTruncated) {
      traceTruncated = true;
      frames.push({
        ...frameEntry,
        event: 'trace_truncated',
        message: `Execution trace preview capped at ${MAX_TRACE_FRAMES} frames while execution continues.`
      });
    }
  };

  const ahead = (distance = 1) => {
    const d = directions[state.direction];
    return {
      x: state.x + d.x * distance,
      y: state.y + d.y * distance
    };
  };

  const blocked = (x, y) => {
    const t = tile(x, y);
    return t === '#' || (t === 'B' && !state.bridge) || (t === 'X' && state.bossHP > 0);
  };

  const sensor = name => {
    const a = ahead(1);
    switch (name) {
      case 'wall':
        return blocked(a.x, a.y);
      case 'energy':
        return tile(state.x, state.y) === 'C' && !state.collected.includes(`${state.x},${state.y}`);
      case 'hazard':
        return tile(a.x, a.y) === 'H';
      case 'terminal':
        return tile(state.x, state.y) === 'T';
      case 'guardian':
        return tile(a.x, a.y) === 'X' && state.bossHP > 0;
      default:
        throw new Error(`Unknown sensor: ${name}`);
    }
  };

  function resolveOperand(operand, currentLoopDepth = 0) {
    if (typeof operand === 'number') {
      if (!Number.isFinite(operand)) throw new Error('Invalid numeric value.');
      const intVal = Math.trunc(operand) || 0;
      if (intVal < -10000 || intVal > 10000) {
        throw new Error(`Value out of bounds (${intVal}). Numbers must be between -10,000 and 10,000.`);
      }
      return intVal;
    }
    let vName = null;
    if (typeof operand === 'string') {
      vName = operand;
    } else if (operand && typeof operand === 'object') {
      if (operand.type === 'var_get') {
        vName = operand.var || operand.variable;
      } else if (operand.type === 'fn_call') {
        return executeFunctionCall(operand, currentLoopDepth, true);
      } else if (operand.type === 'array_length') {
        const arrName = operand.name || operand.array;
        if (!(arrName in state.arrays)) {
          throw new Error(`Array "${arrName}" is used before being created.`);
        }
        return state.arrays[arrName].length;
      } else if (operand.type === 'array_get') {
        executedArrayReads++;
        const arrName = operand.name || operand.array;
        if (!(arrName in state.arrays)) {
          throw new Error(`Array "${arrName}" is used before being created.`);
        }
        const arr = state.arrays[arrName];
        const rawIdx = resolveOperand(operand.index !== undefined ? operand.index : 0, currentLoopDepth);
        if (!Number.isInteger(rawIdx)) {
          throw new Error(`Array index must be an integer, received: ${rawIdx}`);
        }
        if (rawIdx < 0 || rawIdx >= arr.length) {
          throw new Error(
            arr.length === 0
              ? `Array index out of bounds: ${rawIdx}. Array "${arrName}" is empty (length 0).`
              : `Array index out of bounds: ${rawIdx}. Array "${arrName}" has length ${arr.length}, so valid indexes are 0 to ${arr.length - 1}.`
          );
        }
        if (currentLoopDepth > 0) {
          if (!arrayLoopAccesses.has(arrName)) {
            arrayLoopAccesses.set(arrName, new Set());
          }
          arrayLoopAccesses.get(arrName).add(rawIdx);
          if (arrayLoopAccesses.get(arrName).size >= 2) {
            executedArrayTraversals++;
          }
        }
        state.lastArrayRead = {
          name: arrName,
          index: rawIdx,
          value: arr[rawIdx]
        };
        return arr[rawIdx];
      } else if (operand.type === 'binary_op' || operand.type === 'math_op') {
        const leftVal = resolveOperand(operand.left, currentLoopDepth);
        const rightVal = resolveOperand(operand.right, currentLoopDepth);
        let res = 0;
        switch (operand.op) {
          case '+': res = leftVal + rightVal; break;
          case '-': res = leftVal - rightVal; break;
          case '*': res = leftVal * rightVal; break;
          case '/':
            if (rightVal === 0) {
              throw new Error('Division by zero is not allowed.');
            }
            res = Math.trunc(leftVal / rightVal) || 0;
            break;
          default:
            throw new Error(`Unsupported arithmetic operator: "${operand.op}".`);
        }
        if (res < -10000 || res > 10000) {
          throw new Error(`Arithmetic result out of bounds (${res}). Numbers must be between -10,000 and 10,000.`);
        }
        return res || 0;
      } else if (operand.type === 'midpoint') {
        const lowVal = resolveOperand(operand.low, currentLoopDepth);
        const highVal = resolveOperand(operand.high, currentLoopDepth);
        const midVal = Math.trunc((lowVal + highVal) / 2) || 0;
        if (midVal < -10000 || midVal > 10000) {
          throw new Error(`Midpoint value out of bounds (${midVal}). Numbers must be between -10,000 and 10,000.`);
        }
        return midVal;
      } else if (operand.type === 'literal') {
        const intVal = Math.trunc(operand.value) || 0;
        if (intVal < -10000 || intVal > 10000) {
          throw new Error(`Value out of bounds (${intVal}). Numbers must be between -10,000 and 10,000.`);
        }
        return intVal;
      }
    }

    if (vName) {
      const err = getIdentifierError(vName);
      if (err) throw new Error(err);

      // Check active routine call frame local variables & parameters first
      if (callStack.length > 0) {
        const currentFrame = callStack[callStack.length - 1];
        if (vName in currentFrame.locals) {
          return currentFrame.locals[vName];
        }
      }

      // Check program-wide global variables
      if (vName in state.variables) {
        return state.variables[vName];
      }
      throw new Error(`Variable "${vName}" is used before being set.`);
    }

    throw new Error(`Invalid operand in expression: ${JSON.stringify(operand)}`);
  }

  function formatOperandLabel(op) {
    if (typeof op === 'number' || typeof op === 'string') return String(op);
    if (!op || typeof op !== 'object') return '0';
    if (op.type === 'literal') return String(op.value);
    if (op.type === 'var_get') return String(op.var || op.variable || 'var');
    if (op.type === 'array_get') return `${op.name || op.array}[${formatOperandLabel(op.index ?? 0)}]`;
    if (op.type === 'array_length') return `${op.name || op.array}.length`;
    if (op.type === 'binary_op' || op.type === 'math_op') {
      return `${formatOperandLabel(op.left)} ${op.op || '+'} ${formatOperandLabel(op.right)}`;
    }
    if (op.type === 'midpoint') return `midpoint(${formatOperandLabel(op.low)}, ${formatOperandLabel(op.high)})`;
    if (op.type === 'fn_call') {
      const args = Array.isArray(op.args) ? op.args.map(formatOperandLabel).join(', ') : '';
      return `${op.name || 'fn'}(${args})`;
    }
    return String(op.var ?? op.name ?? '');
  }

  function evaluateCondition(cond, nodeSensor, currentLoopDepth = 0) {
    if (nodeSensor) {
      const outcome = sensor(nodeSensor);
      return {
        outcome,
        text: `sensor("${nodeSensor}")`,
        meta: { sensor: nodeSensor, outcome }
      };
    }
    if (typeof cond === 'string') {
      const outcome = sensor(cond);
      return {
        outcome,
        text: `sensor("${cond}")`,
        meta: { sensor: cond, outcome }
      };
    }
    if (cond && typeof cond === 'object') {
      if (cond.type === 'sensor') {
        const outcome = sensor(cond.sensor);
        return {
          outcome,
          text: `sensor("${cond.sensor}")`,
          meta: { sensor: cond.sensor, outcome }
        };
      }
      if (cond.type === 'compare') {
        executedComparisons++;
        state.comparisons = executedComparisons;
        state.lastArrayRead = null;
        const leftVal = resolveOperand(cond.left, currentLoopDepth);
        const leftCell = cond.left && typeof cond.left === 'object' && cond.left.type === 'array_get' && state.lastArrayRead
          ? { ...state.lastArrayRead }
          : null;
        state.lastArrayRead = null;
        const rightVal = resolveOperand(cond.right, currentLoopDepth);
        const rightCell = cond.right && typeof cond.right === 'object' && cond.right.type === 'array_get' && state.lastArrayRead
          ? { ...state.lastArrayRead }
          : null;
        const leftLabel = leftCell
          ? `${leftCell.name}[${leftCell.index}]`
          : formatOperandLabel(cond.left);
        const rightLabel = rightCell
          ? `${rightCell.name}[${rightCell.index}]`
          : formatOperandLabel(cond.right);
        let outcome = false;
        switch (cond.op) {
          case '<': outcome = leftVal < rightVal; break;
          case '<=': outcome = leftVal <= rightVal; break;
          case '>': outcome = leftVal > rightVal; break;
          case '>=': outcome = leftVal >= rightVal; break;
          case '==': outcome = leftVal === rightVal; break;
          case '!=': outcome = leftVal !== rightVal; break;
          default:
            throw new Error(`Unsupported comparison operator: "${cond.op}".`);
        }
        const text = `${leftLabel} ${cond.op} ${rightLabel} (${leftVal} ${cond.op} ${rightVal})`;
        state.lastComparison = {
          left: leftLabel,
          leftVal,
          op: cond.op,
          right: rightLabel,
          rightVal,
          outcome,
          leftCell,
          rightCell
        };
        if (callStack.length > 0) {
          callStack[callStack.length - 1].baseCaseCheck = {
            text: `${leftLabel} ${cond.op} ${rightLabel}`,
            evaluated: text,
            outcome
          };
        }
        return {
          outcome,
          text,
          meta: {
            comparison: {
              left: leftLabel,
              leftVal,
              op: cond.op,
              right: rightLabel,
              rightVal,
              outcome,
              leftCell,
              rightCell
            },
            outcome
          }
        };
      }
    }
    throw new Error('Condition must be a sensor query or comparison.');
  }

  function executeFunctionCall(node, loopDepth = 0, asExpression = false) {
    executedFunctionCalls++;
    executedFunctions.add(node.name);
    if (loopDepth > 0 || callStack.length > 0) {
      executedInsideLoopOrCond = true;
    }

    const fnDef = functionsMap.get(node.name);
    if (!fnDef) {
      throw new Error(`Undefined function "${node.name}". Define the function before calling it.`);
    }

    if (asExpression && !fnDef.returnsValue) {
      throw new Error(`Procedure "${node.name}" does not return a value and cannot be used inside an expression.`);
    }
    if (!asExpression && fnDef.returnsValue) {
      throw new Error(`Function "${node.name}" returns an integer value and must be used inside an expression or assignment.`);
    }

    const expectedParams = fnDef.params || [];
    const passedArgs = node.args || [];
    if (passedArgs.length !== expectedParams.length) {
      throw new Error(`Function "${node.name}" expects ${expectedParams.length} argument(s), but received ${passedArgs.length}.`);
    }

    if (!level?.allowRecursion && callStack.some(f => f.name === node.name)) {
      throw new Error(`Recursion is not permitted in this stage. Function "${node.name}" cannot call itself directly or indirectly.`);
    }

    if (callStack.length >= MAX_CALL_DEPTH) {
      const limitErr = new Error(`Missing or unreachable base case: call stack depth limit exceeded (maximum ${MAX_CALL_DEPTH} frames).`);
      limitErr.isStackLimit = true;
      limitErr.nodeId = node.nodeId || null;
      limitErr.blockId = node.blockId || null;
      throw limitErr;
    }

    if (executedFunctionCalls > MAX_TOTAL_CALLS) {
      const totalErr = new Error(`Missing or unreachable base case: maximum total function calls (${MAX_TOTAL_CALLS}) exceeded.`);
      totalErr.isStackLimit = true;
      totalErr.nodeId = node.nodeId || null;
      totalErr.blockId = node.blockId || null;
      throw totalErr;
    }

    // Arguments evaluated left-to-right in caller scope (pass-by-value)
    const evaluatedArgs = passedArgs.map(arg => resolveOperand(arg, loopDepth));
    if (evaluatedArgs.length > 0) {
      hasParameterizedCall = true;
      for (const v of evaluatedArgs) executedArgValues.add(v);
    }

    const callerFrame = callStack.length > 0 ? callStack[callStack.length - 1] : null;
    const callerName = callerFrame ? callerFrame.name : 'main';
    const isRecursiveEntry = callStack.some(f => f.name === node.name);
    if (isRecursiveEntry) {
      executedRecursiveCalls++;
    }

    if (callerFrame) {
      callerFrame.status = 'waiting';
      callerFrame.waitMessage = 'This call waits here while the smaller problem is solved.';
      callerFrame.waitNodeId = node.nodeId || null;
      if (isRecursiveEntry || callerFrame.name === node.name) {
        callerFrame.didRecurse = true;
      }
    }

    const invocationId = ++nextInvocationId;
    const newFrame = {
      id: invocationId,
      name: node.name,
      depth: callStack.length + 1,
      status: 'active',
      params: Object.create(null),
      locals: Object.create(null),
      caller: callerName,
      callerId: callerFrame ? callerFrame.id : null,
      returnNodeId: node.nodeId || null,
      returnsValue: Boolean(fnDef.returnsValue),
      waitMessage: null,
      waitNodeId: null,
      baseCaseCheck: null,
      didRecurse: false
    };

    for (let i = 0; i < expectedParams.length; i++) {
      const pName = expectedParams[i];
      newFrame.params[pName] = evaluatedArgs[i];
      newFrame.locals[pName] = evaluatedArgs[i];
    }

    callStack.push(newFrame);
    if (callStack.length > maxExecutedCallDepth) {
      maxExecutedCallDepth = callStack.length;
    }

    const argsSummary = evaluatedArgs.join(', ');
    const callMeta = {
      callStack: getCallStackSnapshot(),
      activeRoutine: node.name,
      activeInvocationId: invocationId,
      fnCall: {
        id: invocationId,
        name: node.name,
        args: evaluatedArgs,
        caller: callerName,
        callerId: callerFrame ? callerFrame.id : null,
        depth: newFrame.depth,
        isRecursive: isRecursiveEntry,
        waitMessage: isRecursiveEntry ? 'This call waits here while the smaller problem is solved.' : null,
        explanation: isRecursiveEntry
          ? `Recursive call #${invocationId} ${node.name}(${argsSummary}) pushed at depth ${newFrame.depth}. Caller ${callerName} waits here while the smaller problem is solved.`
          : `"${node.name}" runs these instructions whenever you call it.`
      }
    };
    if (node.nodeId) callMeta.nodeId = node.nodeId;
    if (node.blockId) callMeta.blockId = node.blockId;

    snapshot('fn_call', `Calling ${fnDef.returnsValue ? 'function' : 'routine'} "${node.name}"(${argsSummary}).`, true, callMeta);

    let bodyResult = null;
    if (Array.isArray(fnDef.body) && fnDef.body.length > 0) {
      // Reset structural block nesting depth per frame; callStack depth enforces bounded recursion
      bodyResult = run(fnDef.body, 0, 0);
    }

    const hasReturnedValue = Boolean(bodyResult && bodyResult.__cvReturn && bodyResult.hasValue);
    const returnValue = hasReturnedValue ? bodyResult.value : undefined;
    if (fnDef.returnsValue && !stopped && !hasReturnedValue) {
      throw new Error(`Function "${node.name}" finished without returning an integer value.`);
    }

    const wasBaseCase = !newFrame.didRecurse;
    if (bodyResult && bodyResult.__cvReturn && wasBaseCase) {
      executedBaseCaseReturns++;
    }

    callStack.pop();
    if (callerFrame) {
      callerFrame.status = 'active';
      callerFrame.waitMessage = null;
      callerFrame.waitNodeId = null;
    }

    const returnMeta = {
      callStack: getCallStackSnapshot(),
      activeRoutine: callStack.length > 0 ? callStack[callStack.length - 1].name : null,
      activeInvocationId: callStack.length > 0 ? callStack[callStack.length - 1].id : null,
      fnReturn: {
        id: invocationId,
        name: node.name,
        args: evaluatedArgs,
        caller: callerName,
        callerId: callerFrame ? callerFrame.id : null,
        returnsValue: Boolean(fnDef.returnsValue),
        hasValue: hasReturnedValue,
        value: returnValue,
        isBaseCase: wasBaseCase,
        explanation: hasReturnedValue
          ? `${node.name}(${argsSummary}) returned ${returnValue} — unwinding frame #${invocationId} back to ${callerName}.`
          : `${node.name}(${argsSummary}) finished — unwinding frame #${invocationId} back to ${callerName}.`
      }
    };
    if (node.nodeId) returnMeta.nodeId = node.nodeId;
    if (node.blockId) returnMeta.blockId = node.blockId;

    snapshot(
      'fn_return',
      returnMeta.fnReturn.explanation,
      true,
      returnMeta
    );
    return returnValue ?? 0;
  }

  function run(nodes, depth = 0, loopDepth = 0) {
    if (depth > 8) throw new Error('Program nesting is limited to 8.');

    for (const node of nodes) {
      if (stopped) return;
      state.lastArrayRead = null;
      state.lastComparison = null;
      if (++ticks > 1000) throw new Error('Program exceeds the 1000-instruction execution limit.');

      if (node.type === 'fn_def') {
        // Function definitions are collected prior to execution and do not execute inline
        continue;
      }

      if (node.type === 'return') {
        if (callStack.length === 0) {
          throw new Error('The return statement can only be used inside a function or routine.');
        }
        const activeFnFrame = callStack[callStack.length - 1];
        const activeFnDef = functionsMap.get(activeFnFrame.name);
        const hasValue = node.value !== undefined && node.value !== null;
        if (activeFnDef?.returnsValue && !hasValue) {
          throw new Error(`Function "${activeFnFrame.name}" must return an integer value.`);
        }
        if (!activeFnDef?.returnsValue && hasValue) {
          throw new Error(`Procedure "${activeFnFrame.name}" does not return a value.`);
        }
        if (hasValue) {
          const computed = resolveOperand(node.value, loopDepth);
          if (computed < -10000 || computed > 10000) {
            throw new Error(`Return value out of bounds (${computed}). Must be between -10,000 and 10,000.`);
          }
          executedValueReturns++;
          return { __cvReturn: true, hasValue: true, value: computed };
        }
        return { __cvReturn: true, hasValue: false, value: undefined };
      }

      if (node.type === 'break') {
        executedBreaks++;
        const breakMeta = {};
        if (node.nodeId) breakMeta.nodeId = node.nodeId;
        if (node.blockId) breakMeta.blockId = node.blockId;
        snapshot('break', 'Breaking out of loop.', true, breakMeta);
        return { break: true };
      }

      if (node.type === 'array_init') {
        const arrName = node.name || node.array;
        const err = getIdentifierError(arrName);
        if (err) throw new Error(err);
        if (options.readOnlyArrays && options.readOnlyArrays.includes(arrName)) {
          throw new Error(`Cannot re-initialize input array "${arrName}".`);
        }

        if (Object.keys(state.arrays).length >= MAX_ARRAYS && !(arrName in state.arrays)) {
          throw new Error(`Maximum limit of ${MAX_ARRAYS} arrays exceeded.`);
        }

        const rawVals = Array.isArray(node.values) ? node.values : (Array.isArray(node.elements) ? node.elements : (node.values || []));
        if (!Array.isArray(rawVals)) {
          throw new Error(`Array "${arrName}" values must be a list.`);
        }
        if (rawVals.length > MAX_ARRAY_LENGTH) {
          throw new Error(`Array "${arrName}" exceeds the maximum length of ${MAX_ARRAY_LENGTH} elements.`);
        }

        const evaluatedVals = rawVals.map(v => resolveOperand(v, loopDepth));
        for (const v of evaluatedVals) {
          if (v < -10000 || v > 10000) {
            throw new Error(`Array element out of bounds (${v}). Values must be between -10,000 and 10,000.`);
          }
        }

        state.arrays[arrName] = evaluatedVals;
        if (!(arrName in initialMultisets)) {
          initialMultisets[arrName] = [...evaluatedVals].sort((a, b) => a - b);
          initialSortedFlags[arrName] = evaluatedVals.every((val, idx) => idx === 0 || evaluatedVals[idx - 1] <= val);
        }
        const initText = `Created array ${arrName} with [${evaluatedVals.join(', ')}] (${evaluatedVals.length} cells).`;
        const arrMeta = {
          arrays: cloneArrays(state.arrays),
          arrayMutation: {
            type: 'init',
            name: arrName,
            values: [...evaluatedVals],
            explanation: initText
          }
        };
        if (node.nodeId) arrMeta.nodeId = node.nodeId;
        if (node.blockId) arrMeta.blockId = node.blockId;
        snapshot('array_init', initText, true, arrMeta);
        continue;
      }

      if (node.type === 'array_set') {
        executedArraySets++;
        const arrName = node.name || node.array;
        const err = getIdentifierError(arrName);
        if (err) throw new Error(err);

        if (!(arrName in state.arrays)) {
          throw new Error(`Array "${arrName}" must be created before setting elements.`);
        }

        const arr = state.arrays[arrName];
        const rawIdx = resolveOperand(node.index !== undefined ? node.index : 0, loopDepth);
        if (!Number.isInteger(rawIdx)) {
          throw new Error(`Array index must be an integer, received: ${rawIdx}`);
        }
        if (rawIdx < 0 || rawIdx >= arr.length) {
          throw new Error(
            arr.length === 0
              ? `Array index out of bounds: ${rawIdx}. Array "${arrName}" is empty (length 0).`
              : `Array index out of bounds: ${rawIdx}. Array "${arrName}" has length ${arr.length}, so valid indexes are 0 to ${arr.length - 1}.`
          );
        }

        if (loopDepth > 0) {
          if (!arrayLoopAccesses.has(arrName)) {
            arrayLoopAccesses.set(arrName, new Set());
          }
          arrayLoopAccesses.get(arrName).add(rawIdx);
          if (arrayLoopAccesses.get(arrName).size >= 2) {
            executedArrayTraversals++;
          }
        }

        const val = resolveOperand(node.value !== undefined ? node.value : 0, loopDepth);
        if (val < -10000 || val > 10000) {
          throw new Error(`Array value out of bounds (${val}). Values must be between -10,000 and 10,000.`);
        }

        const prevVal = arr[rawIdx];
        arr[rawIdx] = val;
        const changeText = `Updated ${arrName}[${rawIdx}] from ${prevVal} to ${val}.`;
        const arrMeta = {
          arrays: cloneArrays(state.arrays),
          arrayMutation: {
            type: 'set',
            name: arrName,
            index: rawIdx,
            prevVal,
            val,
            explanation: changeText
          }
        };
        if (node.nodeId) arrMeta.nodeId = node.nodeId;
        if (node.blockId) arrMeta.blockId = node.blockId;
        snapshot('array_set', changeText, true, arrMeta);
        continue;
      }

      if (node.type === 'array_swap') {
        const arrName = node.name || node.array;
        const err = getIdentifierError(arrName);
        if (err) throw new Error(err);

        if (!(arrName in state.arrays)) {
          throw new Error(`Array "${arrName}" must be created before swapping elements.`);
        }

        const arr = state.arrays[arrName];
        const rawIdxA = resolveOperand(node.indexA !== undefined ? node.indexA : 0, loopDepth);
        const rawIdxB = resolveOperand(node.indexB !== undefined ? node.indexB : 0, loopDepth);

        if (!Number.isInteger(rawIdxA)) {
          throw new Error(`Array swap index must be an integer, received: ${rawIdxA}`);
        }
        if (!Number.isInteger(rawIdxB)) {
          throw new Error(`Array swap index must be an integer, received: ${rawIdxB}`);
        }

        // Validate both bounds atomically BEFORE either write so invalid swaps leave the array unchanged
        if (rawIdxA < 0 || rawIdxA >= arr.length) {
          throw new Error(
            arr.length === 0
              ? `Array index out of bounds: ${rawIdxA}. Array "${arrName}" is empty (length 0).`
              : `Array index out of bounds: ${rawIdxA}. Array "${arrName}" has length ${arr.length}, so valid indexes are 0 to ${arr.length - 1}.`
          );
        }
        if (rawIdxB < 0 || rawIdxB >= arr.length) {
          throw new Error(
            arr.length === 0
              ? `Array index out of bounds: ${rawIdxB}. Array "${arrName}" is empty (length 0).`
              : `Array index out of bounds: ${rawIdxB}. Array "${arrName}" has length ${arr.length}, so valid indexes are 0 to ${arr.length - 1}.`
          );
        }

        if (loopDepth > 0) {
          if (!arrayLoopAccesses.has(arrName)) {
            arrayLoopAccesses.set(arrName, new Set());
          }
          arrayLoopAccesses.get(arrName).add(rawIdxA);
          arrayLoopAccesses.get(arrName).add(rawIdxB);
          if (arrayLoopAccesses.get(arrName).size >= 2) {
            executedArrayTraversals++;
          }
        }

        const valA = arr[rawIdxA];
        const valB = arr[rawIdxB];
        const isSameIndex = rawIdxA === rawIdxB;
        if (!isSameIndex) {
          arr[rawIdxA] = valB;
          arr[rawIdxB] = valA;
          executedSwaps++;
        }

        const swapReason = isSameIndex
          ? `Same-index swap at ${arrName}[${rawIdxA}] (${valA}): array unchanged.`
          : valA > valB
          ? `Swapped ${arrName}[${rawIdxA}] (${valA}) and ${arrName}[${rawIdxB}] (${valB}): These two values are in the wrong order, so we swap them.`
          : `Swapped ${arrName}[${rawIdxA}] (${valA}) and ${arrName}[${rawIdxB}] (${valB}).`;

        const swapMeta = {
          arrays: cloneArrays(state.arrays),
          swaps: executedSwaps,
          arraySwap: {
            name: arrName,
            indexA: rawIdxA,
            indexB: rawIdxB,
            valA,
            valB,
            swapped: !isSameIndex,
            explanation: swapReason
          }
        };
        if (node.nodeId) swapMeta.nodeId = node.nodeId;
        if (node.blockId) swapMeta.blockId = node.blockId;
        snapshot('array_swap', swapReason, true, swapMeta);
        continue;
      }

      if (node.type === 'fn_call') {
        executeFunctionCall(node, loopDepth, false);
        continue;
      }

      if (node.type === 'var_set') {
        markUnwindWork();
        const varName = node.var || node.variable;
        const err = getIdentifierError(varName);
        if (err) throw new Error(err);
        if (options.readOnlyVariables && options.readOnlyVariables.includes(varName)) {
          throw new Error(`Cannot modify input variable "${varName}".`);
        }
        const val = resolveOperand(node.value !== undefined ? node.value : 0, loopDepth);
        if (val < -10000 || val > 10000) {
          throw new Error(`Variable "${varName}" out of bounds (${val}). Must be between -10,000 and 10,000.`);
        }

        if (callStack.length > 0) {
          // Inside routine: assignment strictly affects local frame
          const currentFrame = callStack[callStack.length - 1];
          const prevVal = currentFrame.locals[varName];
          currentFrame.locals[varName] = val;
          const changeText = prevVal !== undefined
            ? `Local ${varName} changed from ${prevVal} to ${val} in ${currentFrame.name}.`
            : `Set local ${varName} to ${val} in ${currentFrame.name}.`;
          const varMeta = {
            varMutation: { varName, prevVal: prevVal ?? null, val, changeText, isLocal: true, routine: currentFrame.name },
            variables: { ...state.variables }
          };
          if (node.nodeId) varMeta.nodeId = node.nodeId;
          if (node.blockId) varMeta.blockId = node.blockId;
          snapshot('var_set', changeText, true, varMeta);
        } else {
          // Program-wide global assignment
          if (Object.keys(state.variables).length >= MAX_VARIABLES && !(varName in state.variables)) {
            throw new Error(`Maximum limit of ${MAX_VARIABLES} variables exceeded.`);
          }
          const prevVal = state.variables[varName];
          state.variables[varName] = val;
          const changeText = prevVal !== undefined
            ? `${varName} changed from ${prevVal} to ${val}.`
            : `Set ${varName} to ${val}.`;
          const varMeta = {
            varMutation: { varName, prevVal: prevVal ?? null, val, changeText, isLocal: false },
            variables: { ...state.variables }
          };
          if (node.nodeId) varMeta.nodeId = node.nodeId;
          if (node.blockId) varMeta.blockId = node.blockId;
          snapshot('var_set', changeText, true, varMeta);
        }
        continue;
      }

      if (node.type === 'var_change') {
        executedVarUpdates++;
        const varName = node.var || node.variable;
        const err = getIdentifierError(varName);
        if (err) throw new Error(err);
        if (options.readOnlyVariables && options.readOnlyVariables.includes(varName)) {
          throw new Error(`Cannot modify input variable "${varName}".`);
        }
        const amount = Number.isInteger(node.amount) ? node.amount : 1;

        if (callStack.length > 0) {
          const currentFrame = callStack[callStack.length - 1];
          if (varName in currentFrame.locals) {
            const prevVal = currentFrame.locals[varName];
            const newVal = prevVal + amount;
            if (newVal < -10000 || newVal > 10000) {
              throw new Error(`Variable "${varName}" out of bounds (${newVal}). Must be between -10,000 and 10,000.`);
            }
            currentFrame.locals[varName] = newVal;
            const changeText = `Local ${varName} changed from ${prevVal} to ${newVal} in ${currentFrame.name}.`;
            const varMeta = {
              varMutation: { varName, prevVal, val: newVal, changeText, isLocal: true, routine: currentFrame.name },
              variables: { ...state.variables }
            };
            if (node.nodeId) varMeta.nodeId = node.nodeId;
            if (node.blockId) varMeta.blockId = node.blockId;
            snapshot('var_change', changeText, true, varMeta);
          } else if (varName in state.variables) {
            // Assignment/mutation inside routine initializes local shadow
            const prevVal = state.variables[varName];
            const newVal = prevVal + amount;
            if (newVal < -10000 || newVal > 10000) {
              throw new Error(`Variable "${varName}" out of bounds (${newVal}). Must be between -10,000 and 10,000.`);
            }
            currentFrame.locals[varName] = newVal;
            const changeText = `Local ${varName} initialized from global to ${newVal} in ${currentFrame.name}.`;
            const varMeta = {
              varMutation: { varName, prevVal, val: newVal, changeText, isLocal: true, routine: currentFrame.name },
              variables: { ...state.variables }
            };
            if (node.nodeId) varMeta.nodeId = node.nodeId;
            if (node.blockId) varMeta.blockId = node.blockId;
            snapshot('var_change', changeText, true, varMeta);
          } else {
            throw new Error(`Variable "${varName}" must be set before changing it.`);
          }
        } else {
          if (!(varName in state.variables)) {
            throw new Error(`Variable "${varName}" must be set before changing it.`);
          }
          const prevVal = state.variables[varName];
          const newVal = prevVal + amount;
          if (newVal < -10000 || newVal > 10000) {
            throw new Error(`Variable "${varName}" out of bounds (${newVal}). Must be between -10,000 and 10,000.`);
          }
          state.variables[varName] = newVal;
          const changeText = `${varName} changed from ${prevVal} to ${newVal}.`;
          const varMeta = {
            varMutation: { varName, prevVal, val: newVal, changeText, isLocal: false },
            variables: { ...state.variables }
          };
          if (node.nodeId) varMeta.nodeId = node.nodeId;
          if (node.blockId) varMeta.blockId = node.blockId;
          snapshot('var_change', changeText, true, varMeta);
        }
        continue;
      }

      if (node.type === 'repeat') {
        executedLoops++;
        maxExecutedLoopDepth = Math.max(maxExecutedLoopDepth, loopDepth + 1);
        for (let i = 0; i < node.count; i++) {
          if (stopped) break;
          const res = run(node.body, depth + 1, loopDepth + 1);
          if (res?.__cvReturn) return res;
          if (res?.break) break;
        }
        continue;
      }

      if (node.type === 'while') {
        executedLoops++;
        executedWhileLoops++;
        let loopIters = 0;
        const MAX_WHILE_ITERS = 200;

        while (true) {
          if (stopped) break;
          ticks++;
          loopIters++;

          if (loopIters > MAX_WHILE_ITERS || ticks > 1000) {
            stopped = true;
            const runawayMsg = 'This loop kept repeating because its condition never became false. Try updating the counter inside it.';
            state.message = runawayMsg;
            snapshot('loop_limit', runawayMsg, true, {
              variables: { ...state.variables },
              nodeId: node.nodeId,
              blockId: node.blockId,
              whileCondition: {
                expr: 'runaway_limit',
                outcome: true,
                iteration: loopIters,
                explanation: runawayMsg
              }
            });
            break;
          }

          const condEval = evaluateCondition(node.condition, node.sensor, loopDepth);
          const condMeta = {
            variables: { ...state.variables },
            whileCondition: {
              expr: condEval.text,
              outcome: condEval.outcome,
              iteration: loopIters,
              explanation: `While [${condEval.text}] is ${condEval.outcome ? 'TRUE' : 'FALSE'} (iteration ${loopIters}).`
            }
          };
          if (node.nodeId) condMeta.nodeId = node.nodeId;
          if (node.blockId) condMeta.blockId = node.blockId;
          snapshot('while_step', `While [${condEval.text}] is ${condEval.outcome ? 'TRUE' : 'FALSE'}.`, true, condMeta);

          if (!condEval.outcome) {
            break;
          }

          maxExecutedLoopDepth = Math.max(maxExecutedLoopDepth, loopDepth + 1);
          if (Array.isArray(node.body) && node.body.length > 0) {
            const res = run(node.body, depth + 1, loopDepth + 1);
            if (res?.__cvReturn) return res;
            if (res?.break) break;
          }
        }
        continue;
      }

      if (node.type === 'if') {
        executedSensors++;
        const condEval = evaluateCondition(node.condition, node.sensor, loopDepth);
        const shouldRecord = options.recordConditions || Boolean(node.nodeId || node.blockId);
        if (shouldRecord) {
          const outcomeText = condEval.outcome
            ? `Condition [${condEval.text}] is TRUE → Executing IF body.`
            : `Condition [${condEval.text}] is FALSE → ${node.elseBody?.length ? 'Executing ELSE body.' : 'Skipping IF body.'}`;
          const condMeta = {
            variables: { ...state.variables },
            condition: {
              sensor: node.sensor || 'compare',
              outcome: condEval.outcome,
              explanation: outcomeText,
              detail: condEval.meta
            }
          };
          if (node.nodeId) condMeta.nodeId = node.nodeId;
          if (node.blockId) condMeta.blockId = node.blockId;
          snapshot('condition', outcomeText, true, condMeta);
        }
        if (condEval.outcome) {
          const res = run(node.body, depth + 1, loopDepth);
          if (res?.break || res?.__cvReturn) return res;
        } else if (node.elseBody && node.elseBody.length > 0) {
          const res = run(node.elseBody, depth + 1, loopDepth);
          if (res?.break || res?.__cvReturn) return res;
        }
        continue;
      }

      if (state.steps >= 150) {
        throw new Error('A run can contain at most 150 actions.');
      }

      markUnwindWork();
      const actionMeta = {};
      if (node.nodeId) actionMeta.nodeId = node.nodeId;
      if (node.blockId) actionMeta.blockId = node.blockId;

      if (node.type === 'left' || node.type === 'right') {
        state.direction = (state.direction + (node.type === 'left' ? 3 : 1)) % 4;
        snapshot('turn', 'Heading adjusted.', false, actionMeta);
      } else if (node.type === 'move' || node.type === 'jump') {
        const distance = node.type === 'jump' ? 2 : 1;
        const target = ahead(distance);
        const targetTile = tile(target.x, target.y);

        if (!options.isAssessmentCase && (blocked(target.x, target.y) || targetTile === 'H')) {
          state.health = Math.max(0, state.health - 1);
          const isHazard = targetTile === 'H';
          snapshot(
            'crash',
            isHazard
              ? 'Corruption hit! Jump over red tiles.'
              : 'Route blocked. Change your program and retry.',
            false,
            actionMeta
          );
          stopped = true;
          break;
        }

        state.x = target.x;
        state.y = target.y;
        snapshot(
          node.type === 'jump' ? 'jump' : 'move',
          node.type === 'jump' ? 'Breach cleared.' : 'Drone advancing.',
          false,
          actionMeta
        );
      } else if (node.type === 'collect') {
        const key = `${state.x},${state.y}`;
        if (sensor('energy')) {
          state.collected = [...state.collected, key];
          snapshot('collect', 'Energy shard recovered.', false, actionMeta);
        } else {
          snapshot('miss', 'No energy on this tile.', false, actionMeta);
        }
      } else if (node.type === 'activate') {
        if (sensor('terminal')) {
          state.bridge = true;
          snapshot('activate', 'Bridge deployed. Route restored.', false, actionMeta);
        } else {
          snapshot('miss', 'Move onto a terminal to activate it.', false, actionMeta);
        }
      } else if (node.type === 'pulse') {
        let hit = false;
        for (let i = 1; i <= 3; i++) {
          const p = ahead(i);
          const t = tile(p.x, p.y);
          if (t === 'X' && state.bossHP > 0) {
            hit = true;
            state.bossHP--;
            break;
          }
          if (t === '#' || t === 'H' || (t === 'B' && !state.bridge)) {
            break;
          }
        }
        snapshot(
          hit ? 'pulse' : 'miss',
          hit
            ? (state.bossHP ? 'Guardian shield damaged.' : 'Firewall destroyed!')
            : 'No guardian in range.',
          false,
          actionMeta
        );
      }
    }
  }

  // Execute top-level non-function statements sequentially
  const mainStatements = program.filter(n => n && n.type !== 'fn_def');
  try {
    run(mainStatements);
  } catch (err) {
    if (err && err.isStackLimit) {
      stopped = true;
      state.crashed = true;
      state.health = Math.max(0, state.health - 1);
      state.message = err.message;
      snapshot('stack_limit', err.message, false, {
        nodeId: err.nodeId || null,
        blockId: err.blockId || null,
        stackLimit: true
      });
    } else {
      throw err;
    }
  }

  if (level.requireSortedArray || level.requireBinarySearch) {
    for (const [arrName, arr] of Object.entries(state.arrays)) {
      for (let i = 0; i < arr.length - 1; i++) {
        if (arr[i] > arr[i + 1]) {
          throw new Error(`Array "${arrName}" is not sorted in ascending order. Binary search requires sorted elements.`);
        }
      }
    }
  }

  const countBlocks = nodes =>
    nodes.reduce(
      (sum, n) =>
        sum + 1 + (n.body ? countBlocks(n.body) : 0) + (n.elseBody ? countBlocks(n.elseBody) : 0),
      0
    );

  const hasCommand = type => {
    const search = nodes =>
      nodes.some(
        n =>
          n.type === type ||
          (n.body && search(n.body)) ||
          (n.elseBody && search(n.elseBody))
      );
    return search(program);
  };

  const isAssessment = Boolean(options.isAssessmentCase);
  const allArraysEmptyOrSingle = Object.values(state.arrays).every(arr => arr.length <= 1);
  const allArraysInitiallySorted = Object.values(initialSortedFlags).every(Boolean);

  let multisetMismatchName = null;
  let unsortedArrayName = null;
  let bubblePassMissingMaxName = null;
  for (const [arrName, arr] of Object.entries(state.arrays)) {
    const expectedMultiset = initialMultisets[arrName];
    if (expectedMultiset) {
      const currentSorted = [...arr].sort((a, b) => a - b);
      if (
        currentSorted.length !== expectedMultiset.length ||
        currentSorted.some((val, idx) => val !== expectedMultiset[idx])
      ) {
        multisetMismatchName = arrName;
        break;
      }
    }
    if (arr.length > 1) {
      const isSorted = arr.every((val, idx) => idx === 0 || arr[idx - 1] <= val);
      if (!isSorted && !unsortedArrayName) {
        unsortedArrayName = arrName;
      }
      const maxVal = Math.max(...arr);
      if (arr[arr.length - 1] !== maxVal && !bubblePassMissingMaxName) {
        bubblePassMissingMaxName = arrName;
      }
    }
  }

  const programBlocks = countBlocks(program);
  const constraintMessage =
    level.requireArray && Object.keys(state.arrays).length === 0
      ? 'This sector requires creating and initializing an array.'
      : level.requireArrayRead && executedArrayReads === 0 && !(isAssessment && allArraysEmptyOrSingle)
      ? 'This sector requires reading a value from an array using an index.'
      : level.requireArraySet && executedArraySets === 0
      ? 'This sector requires updating an array element.'
      : level.requireArrayTraversal && executedArrayTraversals === 0
      ? 'This sector requires traversing an array using an index counter inside a loop.'
      : level.requireSwap && executedSwaps === 0 && !(isAssessment && allArraysInitiallySorted)
      ? 'This sector requires swapping array elements to fix out-of-order values.'
      : level.requireNestedIteration && maxExecutedLoopDepth < 2 && !(isAssessment && allArraysEmptyOrSingle)
      ? 'This sector requires nested iteration (an inner comparison loop inside an outer pass loop).'
      : level.requireEarlyExitFlag && executedBreaks === 0 && !isAssessment
      ? 'This sector requires breaking out of the outer loop early once a pass finishes with zero swaps.'
      : level.requireBubblePass && (executedComparisons === 0 || bubblePassMissingMaxName)
      ? (bubblePassMissingMaxName
        ? `Bubble pass incomplete on "${bubblePassMissingMaxName}": the largest element must move to the rightmost cell.`
        : 'This sector requires comparing adjacent pairs during the bubble pass.')
      : (level.requireSortedOutput || level.requireBubblePass || level.requireSortingMastery) && multisetMismatchName
      ? `Array "${multisetMismatchName}" values were altered or replaced. Sorting must keep the exact original elements and duplicates.`
      : (level.requireSortedOutput || level.requireSortingMastery) && unsortedArrayName
      ? `Array "${unsortedArrayName}" is not sorted in ascending order.`
      : level.requireSortingMastery && executedComparisons === 0 && !(isAssessment && allArraysEmptyOrSingle)
      ? 'This sector requires comparing array elements to sort dynamically.'
      : level.requireTargetMatch && (state.variables.found === undefined || state.variables.found === -1)
      ? 'This sector requires locating the target and setting variable "found" to its index.'
      : level.requireLinearSearch && (executedArrayReads === 0 || executedWhileLoops === 0)
      ? 'This sector requires implementing linear search using an index counter and comparisons inside a while loop.'
      : level.requireBreak && executedBreaks === 0 && (!isAssessment || Object.values(state.arrays).some(arr => arr.includes(state.variables.target)))
      ? 'This sector requires breaking out of the loop early once the target is found.'
      : level.requireSearchExit && executedBreaks === 0 && (!isAssessment || Object.values(state.arrays).some(arr => arr.includes(state.variables.target)))
      ? 'This sector requires breaking out of the loop early once the target is found.'
      : level.requireBinarySearch && (executedWhileLoops === 0 || executedComparisons === 0)
      ? 'This sector requires implementing binary search using low, mid, and high bounds.'
      : level.requireSearchMastery && (executedWhileLoops === 0 || executedComparisons === 0)
      ? 'This sector requires implementing binary search to find target keys and dismantle the guardian.'
      : !isAssessment && level.maxComparisons && executedComparisons > level.maxComparisons
      ? `Comparison limit exceeded: ${executedComparisons}/${level.maxComparisons}. Binary search should narrow the range faster.`
      : level.requireRecursion && executedRecursiveCalls === 0 && !(isAssessment && options.allowZeroDepthAssessment)
      ? 'This sector requires a function or routine that calls itself recursively.'
      : level.requireBaseCase && executedBaseCaseReturns === 0
      ? 'This sector requires a base case that stops recursion and returns cleanly.'
      : level.requireUnwindAction && executedActionsAfterRecursiveCall === 0
      ? 'This sector requires performing actions after the recursive call so work runs while the call stack unwinds.'
      : level.requireReturnValue && executedValueReturns === 0
      ? 'This sector requires returning an integer value from your recursive function.'
      : level.requireFunction && (executedFunctionCalls === 0 || executedFunctions.size === 0)
      ? 'This sector requires defining and calling a routine.'
      : level.requireFunctionCalls && executedFunctionCalls < level.requireFunctionCalls
      ? `This sector requires calling a routine at least ${level.requireFunctionCalls} times to demonstrate reuse.`
      : level.requireParameter && !hasParameterizedCall
      ? 'This sector requires defining a routine with a parameter and passing an argument.'
      : level.requireDifferentArguments && executedArgValues.size < 2
      ? 'This sector requires calling a parameterized routine with at least two different argument values.'
      : level.requireComposedFunction && !executedInsideLoopOrCond
      ? 'This sector requires composing a routine inside a loop or conditional statement.'
      : level.requireVariables && Object.keys(state.variables).length === 0
      ? 'This sector requires initializing and using a variable.'
      : level.requireVarChange && executedVarUpdates === 0
      ? 'This sector requires updating a counter variable.'
      : level.requireWhile && (!hasCommand('while') || executedWhileLoops === 0) && !(isAssessment && allArraysEmptyOrSingle)
      ? 'This sector requires an executed while loop.'
      : level.requireLoops && (!hasCommand('repeat') || executedLoops === 0)
      ? 'This sector requires an executed repeat block.'
      : level.requireSensors && (!hasCommand('if') || executedSensors === 0)
      ? 'This sector requires an evaluated sensor condition.'
      : level.maxBlocks && programBlocks > level.maxBlocks
      ? `Program too large: ${programBlocks}/${level.maxBlocks} blocks. Use loops to reduce repetition.`
      : level.maxActions && state.steps > level.maxActions
      ? `Action limit exceeded: ${state.steps}/${level.maxActions}. Plan a more efficient route.`
      : '';

  const reachedGoal = tile(state.x, state.y) === 'G';
  const collectedAll = state.collected.length === totalEnergy;
  const bossDefeated = state.bossHP === 0;
  let passed = !stopped && !constraintMessage && (isAssessment || (reachedGoal && collectedAll && bossDefeated));

  const message = passed
    ? (isAssessment ? 'Assessment case completed successfully.' : 'Sector secured. Next level unlocked.')
    : stopped
    ? state.message
    : constraintMessage ||
      (reachedGoal
        ? 'Recover all energy shards and defeat the guardian before extracting.'
        : 'Program finished. Guide the drone to the exit portal.');

  const stars = passed
    ? programBlocks <= Math.ceil(level.par / 2)
      ? 3
      : state.steps <= level.par
      ? 2
      : 1
    : 0;

  return {
    passed,
    stars,
    frames,
    state: { ...state, message },
    message,
    totalEnergy,
    programBlocks,
    executedComparisons,
    executedBreaks,
    executedSwaps,
    maxExecutedLoopDepth,
    executedRecursiveCalls,
    maxExecutedCallDepth,
    executedActionsAfterRecursiveCall,
    executedValueReturns,
    executedBaseCaseReturns
  };
}

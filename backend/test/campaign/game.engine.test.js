import test from 'node:test';
import assert from 'node:assert/strict';
import {
  levels,
  createLevel,
  directions,
  initialState,
  validateProgram,
  simulate
} from '../../../shared/game.js';

// Shorthand command generators for readable tests
const m = { type: 'move' };
const l = { type: 'left' };
const r = { type: 'right' };
const j = { type: 'jump' };
const c = { type: 'collect' };
const a = { type: 'activate' };
const p = { type: 'pulse' };
const repeat = (count, ...body) => ({ type: 'repeat', count, body });
const ifSensor = (sensor, body, elseBody = []) => ({ type: 'if', sensor, body, elseBody });

test('Level definitions and initial world state', () => {
  assert.equal(levels.length, 62);
  assert.equal(directions.length, 4);
  assert.deepEqual(directions[0], { x: 1, y: 0 }); // East
  assert.deepEqual(directions[1], { x: 0, y: 1 }); // South
  assert.deepEqual(directions[2], { x: -1, y: 0 }); // West
  assert.deepEqual(directions[3], { x: 0, y: -1 }); // North

  const l1 = levels[0];
  assert.equal(l1.id, 1);
  assert.equal(l1.title, 'Boot Sequence');
  assert.equal(l1.par, 3);
  assert.equal(l1.direction, 0);

  const state1 = initialState(l1);
  assert.equal(state1.x, 1);
  assert.equal(state1.y, 1);
  assert.equal(state1.direction, 0);
  assert.deepEqual(state1.collected, []);
  assert.equal(state1.bridge, false);
  assert.equal(state1.bossHP, 0);
  assert.equal(state1.health, 3);
  assert.equal(state1.event, 'ready');
});

test('Level 1: Solvable baseline with sequences and loops', () => {
  const l1 = levels[0];

  // Solution 1: Direct moves (par=3, steps=3, blocks=3 -> 2 stars)
  const directSolution = [m, m, m];
  const directRes = simulate(l1, directSolution);
  assert.equal(directRes.passed, true);
  assert.equal(directRes.stars, 2);
  assert.equal(directRes.state.steps, 3);
  assert.equal(directRes.state.x, 4);
  assert.equal(directRes.state.y, 1);
  assert.equal(directRes.frames.length, 4);

  // Solution 2: Repeat loop (blocks=2 <= ceil(3/2)=2 -> 3 stars)
  const loopSolution = [repeat(3, m)];
  const loopRes = simulate(l1, loopSolution);
  assert.equal(loopRes.passed, true);
  assert.equal(loopRes.stars, 3);
  assert.equal(loopRes.frames.length, 4);
  assert.equal(loopRes.message, 'Sector secured. Next level unlocked.');
});

test('Level 2: Solvable with actions and collection', () => {
  const l2 = levels[1];
  assert.equal(l2.par, 6);

  // Map: #SC.CG## -> Spawn at (1,1), C at (2,1), C at (4,1), G at (5,1)
  const solution = [m, c, m, m, c, m];
  const res = simulate(l2, solution);
  assert.equal(res.passed, true);
  assert.equal(res.totalEnergy, 2);
  assert.equal(res.state.collected.length, 2);
  assert.equal(res.state.x, 5);
  assert.equal(res.state.y, 1);
  assert.equal(res.stars, 2); // 6 blocks > ceil(6/2)=3, steps=6 <= 6

  // Incomplete collection fails
  const incomplete = [repeat(4, m)];
  const incompleteRes = simulate(l2, incomplete);
  assert.equal(incompleteRes.passed, false);
  assert.match(incompleteRes.message, /Recover all energy shards/);
});

test('Level 3: Solvable with directional turns and navigation', () => {
  const l3 = levels[2];
  // Map:
  // #######
  // #S..###
  // ###C###
  // ###G###
  // #######
  // Spawn at (1,1), East. Move 2 to (3,1), turn right to face South (1), move to (3,2), collect, move to (3,3) G.
  const solution = [m, m, r, m, c, m];
  const res = simulate(l3, solution);
  assert.equal(res.passed, true);
  assert.equal(res.state.direction, 1); // Facing South
  assert.equal(res.state.x, 3);
  assert.equal(res.state.y, 3);
  assert.equal(res.state.collected.length, 1);
});

test('World collisions: wall collisions result in crash and halts run', () => {
  const l1 = levels[0];
  // Spawn at (1,1) facing East. Turning right faces South (1,2 is wall #)
  const crashProgram = [r, m, m, m];
  const res = simulate(l1, crashProgram);
  assert.equal(res.passed, false);
  assert.equal(res.state.event, 'crash');
  assert.equal(res.state.health, 2);
  assert.match(res.message, /Route blocked/);
  // Crashes on step 2; remaining move commands are halted
  assert.equal(res.state.steps, 2);
});

test('Hazards and jump landing rules', () => {
  // Test map with a hazard: #S.H.CG#
  const hazardLevel = createLevel(
    99,
    'Hazard Test',
    'Test Zone',
    'Jump',
    'Jump the breach',
    'Jump over H',
    ['########', '#S.H.CG#', '########'],
    0,
    5
  );

  // Stepping into hazard H directly causes crash
  const walkIntoHazard = [m, m];
  const walkRes = simulate(hazardLevel, walkIntoHazard);
  assert.equal(walkRes.passed, false);
  assert.equal(walkRes.state.event, 'crash');
  assert.match(walkRes.message, /Corruption hit!/);

  // Jumping 2 tiles forward clears hazard H: from (2,1) jumps to (4,1), then moves to (5,1), collects, and moves to (6,1) G
  const jumpSuccess = [m, j, m, c, m];
  const jumpRes = simulate(hazardLevel, jumpSuccess);
  assert.equal(jumpRes.passed, true);
  assert.equal(jumpRes.state.x, 6);

  // Jumping into a wall causes crash
  const jumpIntoWall = [r, j];
  const wallRes = simulate(hazardLevel, jumpIntoWall);
  assert.equal(wallRes.passed, false);
  assert.equal(wallRes.state.event, 'crash');
});

test('Terminal and bridge deployment state', () => {
  // Map with Terminal at (2,1) and Bridge at (3,1): #STB.G##
  const bridgeLevel = createLevel(
    98,
    'Bridge Test',
    'Test Zone',
    'Terminals',
    'Activate bridge',
    'Terminal first',
    ['########', '#STB.G##', '########'],
    0,
    5
  );

  // Crossing bridge B before activating crashes
  const unactivatedRun = [m, m];
  const unactivatedRes = simulate(bridgeLevel, unactivatedRun);
  assert.equal(unactivatedRes.passed, false);
  assert.equal(unactivatedRes.state.event, 'crash');

  // Activate terminal and cross bridge safely
  const activatedRun = [m, a, m, m, m];
  const activatedRes = simulate(bridgeLevel, activatedRun);
  assert.equal(activatedRes.passed, true);
  assert.equal(activatedRes.state.bridge, true);

  // Activating terminal when not standing on one produces miss
  const missRun = [a];
  const missRes = simulate(bridgeLevel, missRun);
  assert.equal(missRes.frames[1].event, 'miss');
  assert.equal(missRes.state.bridge, false);
});

test('Firewall guardian line-of-sight and pulse range', () => {
  // Map: #S...XG# with Boss shield 2
  const bossLevel = createLevel(
    97,
    'Boss Test',
    'Test Zone',
    'Combat',
    'Defeat guardian',
    'Fire 2 pulses',
    ['########', '#S...XG#', '########'],
    0,
    8,
    { bossHealth: 2 }
  );

  // Stepping into active guardian crashes
  const ramBoss = [repeat(5, m)];
  const ramRes = simulate(bossLevel, ramBoss);
  assert.equal(ramRes.passed, false);
  assert.equal(ramRes.state.event, 'crash');

  // Pulse from distance 4 (out of 3-tile range) misses
  const outOfRange = [p];
  const outRes = simulate(bossLevel, outOfRange);
  assert.equal(outRes.frames[1].event, 'miss');

  // Move within 3 tiles (at x=2, boss at x=5, distance=3), fire 2 pulses, move through
  const combatSuccess = [m, m, p, p, m, m, m];
  const combatRes = simulate(bossLevel, combatSuccess);
  assert.equal(combatRes.passed, true);
  assert.equal(combatRes.state.bossHP, 0);
});

test('Conditionals and sensors', () => {
  // Sensor scanner: checks wall and energy
  const scannerLevel = createLevel(
    96,
    'Scanner Test',
    'Test Zone',
    'Sensors',
    'Use sensors',
    'Scan and react',
    ['#######', '#S.C.G#', '#######'],
    0,
    6
  );

  const conditionalProgram = [
    repeat(4, m, ifSensor('energy', [c]))
  ];
  const res = simulate(scannerLevel, conditionalProgram);
  assert.equal(res.passed, true);
  assert.equal(res.state.collected.length, 1);
});

test('Static program validation and bounded execution limits', () => {
  const l1 = levels[0];

  // Must be array
  assert.throws(() => validateProgram(null), /Program must be a list of commands/);
  assert.throws(() => validateProgram({ type: 'move' }), /Program must be a list of commands/);

  // Unknown command rejected upfront
  assert.throws(() => validateProgram([{ type: 'hackServer' }]), /Unknown command: hackServer/);

  // Invalid repeat count rejected upfront
  assert.throws(() => validateProgram([repeat(0, m)]), /Repeat count must be between 1 and 30/);
  assert.throws(() => validateProgram([repeat(31, m)]), /Repeat count must be between 1 and 30/);
  assert.throws(() => validateProgram([repeat('many', m)]), /Repeat count must be between 1 and 30/);

  // Unknown sensor rejected upfront, even in unexecuted branch
  assert.throws(
    () => validateProgram([ifSensor('magicSensor', [m])]),
    /Unknown sensor: magicSensor/
  );

  // Nesting depth limit (depth > 8)
  let nested = [m];
  for (let i = 0; i < 9; i++) {
    nested = [repeat(1, ...nested)];
  }
  assert.throws(() => validateProgram(nested), /Program nesting is limited to 8/);

  // Total instructions limit (> 300 AST nodes)
  const massiveProgram = Array(301).fill(m);
  assert.throws(() => validateProgram(massiveProgram), /Program exceeds the 300-instruction limit/);

  // Runtime action step limit (150 actions)
  const infiniteLoop = [repeat(30, repeat(6, l))]; // 180 turn actions
  assert.throws(() => simulate(l1, infiniteLoop), /A run can contain at most 150 actions/);
});

test('Sensors: hazard, wall, guardian detection and elseBody branching', () => {
  // Test map: #S.H.XG# with guardian shield 1
  const complexLevel = createLevel(
    95,
    'Sensor Matrix Test',
    'Test Zone',
    'Advanced Sensors',
    'Test all sensors and branches',
    'Evaluate conditions',
    ['########', '#S.H.XG#', '########'],
    0,
    10,
    { bossHealth: 1 }
  );

  // If hazard ahead, jump; else move
  const adaptiveProgram = [
    m, // at (2,1)
    ifSensor('hazard', [j], [m]), // hazard ahead at (3,1), so branch takes [j] -> lands at (4,1)
    ifSensor('guardian', [p], [m]), // guardian ahead at (5,1), so fires pulse
    m, // moves to (5,1)
    m // moves to (6,1) G
  ];

  const res = simulate(complexLevel, adaptiveProgram);
  assert.equal(res.passed, true);
  assert.equal(res.state.bossHP, 0);
  assert.equal(res.state.x, 6);

  // Test wall sensor: at spawn (1,1), turning left faces North (1,0 is # wall)
  const wallSensorLevel = levels[0];
  const wallProgram = [
    l,
    ifSensor('wall', [r, r], [m]) // wall ahead -> takes body: turns right twice (now South)
  ];
  const wallRes = simulate(wallSensorLevel, wallProgram);
  assert.equal(wallRes.state.direction, 1); // Facing South
});

test('Pulse obstruction: obstacles block line-of-sight to guardian', () => {
  // Map: #S.#.XG# where '#' at (3,1) blocks pulse from (2,1) to guardian at (5,1)
  const wallBlockedLevel = createLevel(
    94,
    'Pulse Wall Blocked',
    'Test Zone',
    'LOS',
    'Pulse cannot penetrate walls',
    'LOS blocked',
    ['########', '#S.#.XG#', '########'],
    0,
    5,
    { bossHealth: 1 }
  );

  const blockedPulse = [m, p]; // at (2,1), wall at (3,1) blocks pulse
  const blockedRes = simulate(wallBlockedLevel, blockedPulse);
  assert.equal(blockedRes.frames[2].event, 'miss');
  assert.equal(blockedRes.state.bossHP, 1);
});

test('Static program validation: payload size bound check', () => {
  // Program payload exceeding 64KB
  const hugePayload = Array(2000).fill({ type: 'move' });
  assert.throws(
    () => validateProgram(hugePayload),
    /Program payload exceeds maximum size limit|Program exceeds the 300-instruction limit/
  );
});

test('Determinism: identical inputs yield identical frame snapshots', () => {
  const l1 = levels[0];
  const prog = [repeat(3, m)];

  const run1 = simulate(l1, prog);
  const run2 = simulate(l1, prog);

  assert.deepEqual(run1.frames, run2.frames);
  assert.equal(run1.stars, run2.stars);
  assert.equal(run1.state.steps, run2.state.steps);
  assert.equal(run1.frames.length, 4);

  // Frame 0: ready state at (1,1)
  assert.equal(run1.frames[0].event, 'ready');
  assert.equal(run1.frames[0].x, 1);

  // Frame 3: extraction reached at (4,1)
  assert.equal(run1.frames[3].event, 'move');
  assert.equal(run1.frames[3].x, 4);
});

test('62-level campaign structural integrity and district distribution', () => {
  assert.equal(levels.length, 62);

  // Verify unique IDs 1..62
  const ids = levels.map((l) => l.id);
  assert.deepEqual(ids, Array.from({ length: 62 }, (_, i) => i + 1));

  // Verify map invariants: exactly one 'S', exactly one 'G', valid par
  for (const lvl of levels) {
    const flattened = lvl.map.join('');
    const sCount = (flattened.match(/S/g) || []).length;
    const gCount = (flattened.match(/G/g) || []).length;
    assert.equal(sCount, 1, `Level ${lvl.id} must have exactly one spawn tile`);
    assert.equal(gCount, 1, `Level ${lvl.id} must have exactly one extraction goal`);
    assert.ok(lvl.par >= 1, `Level ${lvl.id} must have par >= 1`);
  }

  // Verify districts taxonomy (12 districts)
  const districts = [
    { name: 'Neon Outskirts', slice: [0, 4], expectedCount: 4 },
    { name: 'Cipher District', slice: [4, 8], expectedCount: 4 },
    { name: 'Firewall Core', slice: [8, 12], expectedCount: 4 },
    { name: 'Shadow Network', slice: [12, 16], expectedCount: 4 },
    { name: 'Quantum Grid', slice: [16, 20], expectedCount: 4 },
    { name: 'Singularity', slice: [20, 24], expectedCount: 4 },
    { name: 'Algorithmic Core', slice: [24, 32], expectedCount: 8 },
    { name: 'Procedural Matrix', slice: [32, 38], expectedCount: 6 },
    { name: 'Memory Matrix', slice: [38, 44], expectedCount: 6 },
    { name: 'Search Matrix', slice: [44, 50], expectedCount: 6 },
    { name: 'Sorting Matrix', slice: [50, 56], expectedCount: 6 },
    { name: 'Recursion Core', slice: [56, 62], expectedCount: 6 }
  ];

  for (const d of districts) {
    const districtLevels = levels.slice(d.slice[0], d.slice[1]);
    assert.equal(districtLevels.length, d.expectedCount);
    for (const lvl of districtLevels) {
      assert.equal(lvl.zone, d.name);
    }
  }

  // Verify guardian boss health progression
  assert.equal(levels[10].bossHealth, 3); // Level 11
  assert.equal(levels[11].bossHealth, 3); // Level 12
  assert.equal(levels[15].bossHealth, 4); // Level 16
  assert.equal(levels[16].bossHealth, 4); // Level 17
  assert.equal(levels[17].bossHealth, 4); // Level 18
  assert.equal(levels[18].bossHealth, 5); // Level 19
  assert.equal(levels[19].bossHealth, 5); // Level 20
  assert.equal(levels[20].bossHealth, 6); // Level 21
  assert.equal(levels[21].bossHealth, 6); // Level 22
  assert.equal(levels[22].bossHealth, 7); // Level 23
  assert.equal(levels[23].bossHealth, 8); // Level 24 (Boss)
});

test('Advanced sector requirements and dead branch execution guards', () => {
  // Levels 13-24 require loops
  for (let i = 12; i < 24; i++) {
    assert.equal(levels[i].requireLoops, true, `Level ${levels[i].id} must require loops`);
  }

  // Levels 17-24 require sensors
  for (let i = 16; i < 24; i++) {
    assert.equal(levels[i].requireSensors, true, `Level ${levels[i].id} must require sensors`);
  }

  // An unexecuted repeat block hidden inside an unexecuted if-branch must not satisfy requireLoops
  const lvl13 = levels[12];
  const deadLoopProg = [
    m,
    ifSensor('wall', [repeat(2, m)]) // wall is false at (1,1) facing east
  ];
  const deadLoopRes = simulate(lvl13, deadLoopProg);
  assert.equal(deadLoopRes.passed, false);
  assert.match(deadLoopRes.message, /requires an executed repeat block/);

  // A program without sensor conditions must fail requireSensors
  const lvl17 = levels[16];
  const noSensorProg = [
    repeat(1, m)
  ];
  const noSensorRes = simulate(lvl17, noSensorProg);
  assert.equal(noSensorRes.passed, false);
  assert.match(noSensorRes.message, /requires an evaluated sensor condition/);
});

test('Playable solutions for all 62 campaign levels', () => {
  const solutions1to12 = [
    [repeat(3, m)],
    [m, c, m, m, c, m],
    [m, m, r, m, c, m],
    [repeat(4, m, c), m, m],
    [m, j, m, c, m],
    [m, a, repeat(4, m), c, m],
    [repeat(8, m, ifSensor('energy', [c]))],
    [repeat(4, m), r, m, m, r, m, m, c, m],
    [m, a, repeat(3, m), j, c, m],
    [repeat(8, ifSensor('wall', [r], [m]), ifSensor('energy', [c]))],
    [m, c, m, repeat(3, p), repeat(3, m)],
    [m, c, m, a, repeat(3, m), j, c, m, repeat(3, p), m, m]
  ];

  function advancedSolver(level) {
    const cells = [];
    level.map.forEach((row, y) => [...row].forEach((tile, x) => {
      if (tile !== '#') cells.push({ x, y, tile });
    }));

    const start = cells.find(point => point.tile === 'S');
    const path = [start];
    let prev;
    while (path.at(-1).tile !== 'G') {
      const current = path.at(-1);
      const next = cells.find(point => point !== prev && Math.abs(point.x - current.x) + Math.abs(point.y - current.y) === 1);
      assert.ok(next, `Path should be continuous in level ${level.id}`);
      prev = current;
      path.push(next);
    }

    let dir = 0;
    let idx = 0;
    const commands = [];

    while (idx < path.length) {
      const here = path[idx];
      if (here.tile === 'C') {
        commands.push(level.requireSensors ? ifSensor('energy', [c]) : c);
      }
      if (here.tile === 'T') {
        commands.push(a);
      }
      if (idx === path.length - 1) break;

      const next = path[idx + 1];
      const wanted = next.x > here.x ? 0 : next.y > here.y ? 1 : next.x < here.x ? 2 : 3;
      const turn = (wanted - dir + 4) % 4;

      if (turn === 3) commands.push(l);
      else for (let i = 0; i < turn; i++) commands.push(r);
      dir = wanted;

      if (next.tile === 'H') {
        commands.push(j);
        idx += 2;
      } else {
        if (next.tile === 'X') {
          commands.push(...Array(level.bossHealth || 3).fill(p));
        }
        commands.push(m);
        idx++;
      }
    }

    const compact = [];
    for (let i = 0; i < commands.length;) {
      let end = i + 1;
      while (end < commands.length && JSON.stringify(commands[end]) === JSON.stringify(commands[i])) end++;
      const count = end - i;
      compact.push(count > 1 ? repeat(count, commands[i]) : commands[i]);
      i = end;
    }

    return compact.some(node => node.type === 'repeat') ? compact : [repeat(1, ...compact)];
  }

  const stageESolutions = {
    25: [
      { type: 'var_set', variable: 'target', value: 2 },
      m, m
    ],
    26: [
      { type: 'var_set', variable: 'count', value: 0 },
      m, c, { type: 'var_change', variable: 'count', amount: 1 },
      m, m, c, { type: 'var_change', variable: 'count', amount: 1 },
      m
    ],
    27: [
      m, m, c,
      { type: 'var_set', variable: 'power', value: 1 },
      {
        type: 'if',
        condition: { type: 'compare', left: { type: 'var_get', var: 'power' }, op: '>=', right: 1 },
        body: [r, m, m]
      }
    ],
    28: [
      { type: 'var_set', variable: 'step', value: 0 },
      {
        type: 'while',
        condition: { type: 'compare', left: { type: 'var_get', var: 'step' }, op: '<', right: 5 },
        body: [
          m,
          { type: 'var_change', variable: 'step', amount: 1 }
        ]
      }
    ],
    29: [
      { type: 'var_set', variable: 'shards', value: 0 },
      {
        type: 'while',
        condition: { type: 'compare', left: { type: 'var_get', var: 'shards' }, op: '<', right: 3 },
        body: [
          m, m, c,
          { type: 'var_change', variable: 'shards', amount: 1 }
        ]
      },
      m
    ],
    30: [
      m, a,
      { type: 'var_set', variable: 'step', value: 0 },
      {
        type: 'while',
        condition: { type: 'compare', left: { type: 'var_get', var: 'step' }, op: '<', right: 3 },
        body: [
          m,
          { type: 'var_change', variable: 'step', amount: 1 }
        ]
      },
      j, m, c, m, m
    ],
    31: [
      { type: 'var_set', variable: 'count', value: 0 },
      {
        type: 'while',
        condition: { type: 'compare', left: { type: 'var_get', var: 'count' }, op: '<', right: 4 },
        body: [
          m,
          { type: 'var_change', variable: 'count', amount: 1 }
        ]
      }
    ],
    32: [
      m, a, m, m, m, m, c,
      { type: 'var_set', variable: 'pulses', value: 0 },
      {
        type: 'while',
        condition: { type: 'compare', left: { type: 'var_get', var: 'pulses' }, op: '<', right: 3 },
        body: [
          p,
          { type: 'var_change', variable: 'pulses', amount: 1 }
        ]
      },
      m, m, m, m, m
    ],
    33: [
      { type: 'fn_def', name: 'go', params: [], body: [{ type: 'repeat', count: 3, body: [m] }] },
      { type: 'fn_call', name: 'go', args: [] }
    ],
    34: [
      { type: 'fn_def', name: 'sweep', params: [], body: [m, c, m] },
      { type: 'fn_call', name: 'sweep', args: [] },
      r, m, m, r,
      { type: 'fn_call', name: 'sweep', args: [] }
    ],
    35: [
      {
        type: 'fn_def',
        name: 'march',
        params: ['steps'],
        body: [
          { type: 'var_set', variable: 'i', value: 0 },
          {
            type: 'while',
            condition: { type: 'compare', left: 'i', op: '<', right: 'steps' },
            body: [
              m,
              { type: 'var_change', variable: 'i', amount: 1 }
            ]
          }
        ]
      },
      { type: 'fn_call', name: 'march', args: [5] }
    ],
    36: [
      {
        type: 'fn_def',
        name: 'walk',
        params: ['dist'],
        body: [
          { type: 'var_set', variable: 'd', value: 0 },
          {
            type: 'while',
            condition: { type: 'compare', left: 'd', op: '<', right: 'dist' },
            body: [
              m,
              { type: 'var_change', variable: 'd', amount: 1 }
            ]
          }
        ]
      },
      { type: 'fn_call', name: 'walk', args: [2] },
      c, r,
      { type: 'fn_call', name: 'walk', args: [4] }
    ],
    37: [
      { type: 'fn_def', name: 'clearSection', params: [], body: [m, j, m, c] },
      { type: 'repeat', count: 2, body: [{ type: 'fn_call', name: 'clearSection', args: [] }] },
      m
    ],
    38: [
      {
        type: 'fn_def',
        name: 'strike',
        params: ['count'],
        body: [
          { type: 'var_set', variable: 'k', value: 0 },
          {
            type: 'while',
            condition: { type: 'compare', left: 'k', op: '<', right: 'count' },
            body: [
              p,
              { type: 'var_change', variable: 'k', amount: 1 }
            ]
          }
        ]
      },
      m, a, m, m, m, j, m, c,
      { type: 'fn_call', name: 'strike', args: [1] },
      { type: 'fn_call', name: 'strike', args: [2] },
      m, m, m, m, m
    ],
    39: [
      { type: 'array_init', name: 'cells', values: [2, 1, 3] },
      m, m, m, m
    ],
    40: [
      { type: 'array_init', name: 'codes', values: [3, 1, 4] },
      { type: 'var_set', variable: 'dist', value: { type: 'array_get', name: 'codes', index: 0 } },
      { type: 'repeat', count: 3, body: [m] },
      c,
      { type: 'repeat', count: 4, body: [m] }
    ],
    41: [
      { type: 'array_init', name: 'bridgeBuffer', values: [0, 0, 0] },
      { type: 'array_set', name: 'bridgeBuffer', index: 1, value: 1 },
      m, a, m, m, m, m, c, m, m
    ],
    42: [
      { type: 'array_init', name: 'shards', values: [1, 1, 1] },
      { type: 'var_set', variable: 'i', value: 0 },
      {
        type: 'while',
        condition: { type: 'compare', left: 'i', op: '<', right: 3 },
        body: [
          { type: 'var_set', variable: 'val', value: { type: 'array_get', name: 'shards', index: 'i' } },
          m, m, c,
          { type: 'var_change', variable: 'i', amount: 1 }
        ]
      },
      m
    ],
    43: [
      {
        type: 'fn_def',
        name: 'inspectSector',
        params: ['hazardFlag'],
        body: [
          { type: 'if', condition: { type: 'compare', left: 'hazardFlag', op: '==', right: 1 }, body: [j], elseBody: [m] }
        ]
      },
      { type: 'array_init', name: 'hazards', values: [0, 1, 0] },
      m, m, c, m,
      { type: 'fn_call', name: 'inspectSector', args: [{ type: 'array_get', name: 'hazards', index: 1 }] },
      m, c, m, m
    ],
    44: [
      { type: 'array_init', name: 'matrix', values: [3, 1, 0] },
      { type: 'var_set', variable: 'p', value: { type: 'array_get', name: 'matrix', index: 0 } },
      m, a, m, m, m, m, c, m, m,
      {
        type: 'while',
        condition: { type: 'compare', left: 'p', op: '>', right: 0 },
        body: [
          p,
          { type: 'var_change', variable: 'p', amount: -1 }
        ]
      },
      { type: 'array_set', name: 'matrix', index: 2, value: 1 },
      m, m, m, m
    ],
    45: [
      { type: 'var_set', variable: 'found', value: -1 },
      { type: 'if', condition: { type: 'compare', left: { type: 'array_get', name: 'sensors', index: 0 }, op: '==', right: 'target' }, body: [{ type: 'var_set', variable: 'found', value: 0 }] },
      { type: 'if', condition: { type: 'compare', left: { type: 'array_get', name: 'sensors', index: 1 }, op: '==', right: 'target' }, body: [{ type: 'var_set', variable: 'found', value: 1 }] },
      { type: 'if', condition: { type: 'compare', left: { type: 'array_get', name: 'sensors', index: 2 }, op: '==', right: 'target' }, body: [{ type: 'var_set', variable: 'found', value: 2 }] },
      m, m, m, m
    ],
    46: [
      { type: 'var_set', variable: 'i', value: 0 },
      { type: 'var_set', variable: 'found', value: -1 },
      {
        type: 'while',
        condition: { type: 'compare', left: 'i', op: '<', right: 5 },
        body: [
          {
            type: 'if',
            condition: { type: 'compare', left: { type: 'array_get', name: 'data', index: 'i' }, op: '==', right: 'target' },
            body: [{ type: 'var_set', variable: 'found', value: 'i' }]
          },
          { type: 'var_change', variable: 'i', amount: 1 }
        ]
      },
      m, m, m, m, m
    ],
    47: [
      { type: 'var_set', variable: 'i', value: 0 },
      { type: 'var_set', variable: 'found', value: -1 },
      {
        type: 'while',
        condition: { type: 'compare', left: 'i', op: '<', right: { type: 'array_length', name: 'codes' } },
        body: [
          {
            type: 'if',
            condition: { type: 'compare', left: { type: 'array_get', name: 'codes', index: 'i' }, op: '==', right: 'target' },
            body: [
              { type: 'var_set', variable: 'found', value: 'i' },
              { type: 'break' }
            ]
          },
          { type: 'var_change', variable: 'i', amount: 1 }
        ]
      },
      m, a, m, m, m, m, m
    ],
    48: [
      { type: 'var_set', variable: 'mid', value: 3 },
      {
        type: 'if',
        condition: { type: 'compare', left: { type: 'array_get', name: 'archive', index: 'mid' }, op: '<', right: 'target' },
        body: [
          { type: 'var_set', variable: 'low', value: { type: 'binary_op', op: '+', left: 'mid', right: 1 } }
        ]
      },
      m, m, c, m, m, m, m
    ],
    49: [
      { type: 'var_set', variable: 'low', value: 0 },
      { type: 'var_set', variable: 'high', value: 6 },
      { type: 'var_set', variable: 'found', value: -1 },
      {
        type: 'while',
        condition: { type: 'compare', left: 'low', op: '<=', right: 'high' },
        body: [
          { type: 'var_set', variable: 'mid', value: { type: 'midpoint', low: 'low', high: 'high' } },
          {
            type: 'if',
            condition: { type: 'compare', left: { type: 'array_get', name: 'grid', index: 'mid' }, op: '==', right: 'target' },
            body: [
              { type: 'var_set', variable: 'found', value: 'mid' },
              { type: 'break' }
            ],
            elseBody: [
              {
                type: 'if',
                condition: { type: 'compare', left: { type: 'array_get', name: 'grid', index: 'mid' }, op: '<', right: 'target' },
                body: [
                  { type: 'var_set', variable: 'low', value: { type: 'binary_op', op: '+', left: 'mid', right: 1 } }
                ],
                elseBody: [
                  { type: 'var_set', variable: 'high', value: { type: 'binary_op', op: '-', left: 'mid', right: 1 } }
                ]
              }
            ]
          }
        ]
      },
      m, a, m, m, m, m, c, m, m, m
    ],
    50: [
      { type: 'var_set', variable: 'low', value: 0 },
      { type: 'var_set', variable: 'high', value: { type: 'binary_op', op: '-', left: { type: 'array_length', name: 'coreKeys' }, right: 1 } },
      { type: 'var_set', variable: 'found', value: -1 },
      {
        type: 'while',
        condition: { type: 'compare', left: 'low', op: '<=', right: 'high' },
        body: [
          { type: 'var_set', variable: 'mid', value: { type: 'midpoint', low: 'low', high: 'high' } },
          {
            type: 'if',
            condition: { type: 'compare', left: { type: 'array_get', name: 'coreKeys', index: 'mid' }, op: '==', right: 'target' },
            body: [
              { type: 'var_set', variable: 'found', value: 'mid' },
              { type: 'break' }
            ],
            elseBody: [
              {
                type: 'if',
                condition: { type: 'compare', left: { type: 'array_get', name: 'coreKeys', index: 'mid' }, op: '<', right: 'target' },
                body: [
                  { type: 'var_set', variable: 'low', value: { type: 'binary_op', op: '+', left: 'mid', right: 1 } }
                ],
                elseBody: [
                  { type: 'var_set', variable: 'high', value: { type: 'binary_op', op: '-', left: 'mid', right: 1 } }
                ]
              }
            ]
          }
        ]
      },
      m, a, m, m, m, j, m, c, m, m, p, p, p, m, m, m
    ],
    51: [
      {
        type: 'if',
        condition: {
          type: 'compare',
          left: { type: 'array_get', name: 'cells', index: 0 },
          op: '>',
          right: { type: 'array_get', name: 'cells', index: 1 }
        },
        body: [{ type: 'array_swap', name: 'cells', indexA: 0, indexB: 1 }]
      },
      m, m, m, m
    ],
    52: [
      { type: 'var_set', variable: 'j', value: 0 },
      {
        type: 'while',
        condition: { type: 'compare', left: 'j', op: '<', right: 3 },
        body: [
          {
            type: 'if',
            condition: {
              type: 'compare',
              left: { type: 'array_get', name: 'values', index: 'j' },
              op: '>',
              right: { type: 'array_get', name: 'values', index: { type: 'binary_op', op: '+', left: 'j', right: 1 } }
            },
            body: [
              {
                type: 'array_swap',
                name: 'values',
                indexA: 'j',
                indexB: { type: 'binary_op', op: '+', left: 'j', right: 1 }
              }
            ]
          },
          { type: 'var_change', variable: 'j', amount: 1 }
        ]
      },
      m, m, m, m, m
    ],
    53: [
      { type: 'var_set', variable: 'passNum', value: 0 },
      {
        type: 'while',
        condition: {
          type: 'compare',
          left: 'passNum',
          op: '<',
          right: { type: 'binary_op', op: '-', left: { type: 'array_length', name: 'data' }, right: 1 }
        },
        body: [
          { type: 'var_set', variable: 'j', value: 0 },
          {
            type: 'var_set',
            variable: 'limit',
            value: {
              type: 'binary_op',
              op: '-',
              left: { type: 'binary_op', op: '-', left: { type: 'array_length', name: 'data' }, right: 1 },
              right: 'passNum'
            }
          },
          {
            type: 'while',
            condition: { type: 'compare', left: 'j', op: '<', right: 'limit' },
            body: [
              {
                type: 'if',
                condition: {
                  type: 'compare',
                  left: { type: 'array_get', name: 'data', index: 'j' },
                  op: '>',
                  right: { type: 'array_get', name: 'data', index: { type: 'binary_op', op: '+', left: 'j', right: 1 } }
                },
                body: [
                  {
                    type: 'array_swap',
                    name: 'data',
                    indexA: 'j',
                    indexB: { type: 'binary_op', op: '+', left: 'j', right: 1 }
                  }
                ]
              },
              { type: 'var_change', variable: 'j', amount: 1 }
            ]
          },
          { type: 'var_change', variable: 'passNum', amount: 1 }
        ]
      },
      m, a, m, m, m, m, m
    ],
    54: [
      { type: 'var_set', variable: 'passNum', value: 0 },
      {
        type: 'while',
        condition: {
          type: 'compare',
          left: 'passNum',
          op: '<',
          right: { type: 'binary_op', op: '-', left: { type: 'array_length', name: 'packets' }, right: 1 }
        },
        body: [
          { type: 'var_set', variable: 'swapped', value: 0 },
          { type: 'var_set', variable: 'j', value: 0 },
          {
            type: 'var_set',
            variable: 'limit',
            value: {
              type: 'binary_op',
              op: '-',
              left: { type: 'binary_op', op: '-', left: { type: 'array_length', name: 'packets' }, right: 1 },
              right: 'passNum'
            }
          },
          {
            type: 'while',
            condition: { type: 'compare', left: 'j', op: '<', right: 'limit' },
            body: [
              {
                type: 'if',
                condition: {
                  type: 'compare',
                  left: { type: 'array_get', name: 'packets', index: 'j' },
                  op: '>',
                  right: { type: 'array_get', name: 'packets', index: { type: 'binary_op', op: '+', left: 'j', right: 1 } }
                },
                body: [
                  {
                    type: 'array_swap',
                    name: 'packets',
                    indexA: 'j',
                    indexB: { type: 'binary_op', op: '+', left: 'j', right: 1 }
                  },
                  { type: 'var_set', variable: 'swapped', value: 1 }
                ]
              },
              { type: 'var_change', variable: 'j', amount: 1 }
            ]
          },
          {
            type: 'if',
            condition: { type: 'compare', left: 'swapped', op: '==', right: 0 },
            body: [{ type: 'break' }]
          },
          { type: 'var_change', variable: 'passNum', amount: 1 }
        ]
      },
      m, m, c, m, m, m, m
    ],
    55: [
      { type: 'var_set', variable: 'i', value: 0 },
      {
        type: 'while',
        condition: {
          type: 'compare',
          left: 'i',
          op: '<',
          right: { type: 'binary_op', op: '-', left: { type: 'array_length', name: 'cores' }, right: 1 }
        },
        body: [
          { type: 'var_set', variable: 'minIdx', value: 'i' },
          { type: 'var_set', variable: 'j', value: { type: 'binary_op', op: '+', left: 'i', right: 1 } },
          {
            type: 'while',
            condition: { type: 'compare', left: 'j', op: '<', right: { type: 'array_length', name: 'cores' } },
            body: [
              {
                type: 'if',
                condition: {
                  type: 'compare',
                  left: { type: 'array_get', name: 'cores', index: 'j' },
                  op: '<',
                  right: { type: 'array_get', name: 'cores', index: 'minIdx' }
                },
                body: [{ type: 'var_set', variable: 'minIdx', value: 'j' }]
              },
              { type: 'var_change', variable: 'j', amount: 1 }
            ]
          },
          {
            type: 'if',
            condition: { type: 'compare', left: 'minIdx', op: '!=', right: 'i' },
            body: [{ type: 'array_swap', name: 'cores', indexA: 'i', indexB: 'minIdx' }]
          },
          { type: 'var_change', variable: 'i', amount: 1 }
        ]
      },
      m, a, m, m, m, m, c, m, m, m
    ],
    56: [
      { type: 'var_set', variable: 'passNum', value: 0 },
      {
        type: 'while',
        condition: {
          type: 'compare',
          left: 'passNum',
          op: '<',
          right: { type: 'binary_op', op: '-', left: { type: 'array_length', name: 'keys' }, right: 1 }
        },
        body: [
          { type: 'var_set', variable: 'swapped', value: 0 },
          { type: 'var_set', variable: 'j', value: 0 },
          {
            type: 'var_set',
            variable: 'limit',
            value: {
              type: 'binary_op',
              op: '-',
              left: { type: 'binary_op', op: '-', left: { type: 'array_length', name: 'keys' }, right: 1 },
              right: 'passNum'
            }
          },
          {
            type: 'while',
            condition: { type: 'compare', left: 'j', op: '<', right: 'limit' },
            body: [
              {
                type: 'if',
                condition: {
                  type: 'compare',
                  left: { type: 'array_get', name: 'keys', index: 'j' },
                  op: '>',
                  right: { type: 'array_get', name: 'keys', index: { type: 'binary_op', op: '+', left: 'j', right: 1 } }
                },
                body: [
                  {
                    type: 'array_swap',
                    name: 'keys',
                    indexA: 'j',
                    indexB: { type: 'binary_op', op: '+', left: 'j', right: 1 }
                  },
                  { type: 'var_set', variable: 'swapped', value: 1 }
                ]
              },
              { type: 'var_change', variable: 'j', amount: 1 }
            ]
          },
          {
            type: 'if',
            condition: { type: 'compare', left: 'swapped', op: '==', right: 0 },
            body: [{ type: 'break' }]
          },
          { type: 'var_change', variable: 'passNum', amount: 1 }
        ]
      },
      m, a, m, m, m, j, m, c, m, m, p, p, p, m, m, m
    ],
    57: [
      {
        type: 'fn_def',
        name: 'step_run',
        params: ['n'],
        body: [
          {
            type: 'if',
            condition: { type: 'compare', left: 'n', op: '<=', right: 0 },
            body: [{ type: 'return' }]
          },
          m,
          { type: 'fn_call', name: 'step_run', args: [{ type: 'binary_op', op: '-', left: 'n', right: 1 }] }
        ]
      },
      { type: 'fn_call', name: 'step_run', args: [4] }
    ],
    58: [
      {
        type: 'fn_def',
        name: 'countdown',
        params: ['steps'],
        body: [
          {
            type: 'if',
            condition: { type: 'compare', left: 'steps', op: '<=', right: 0 },
            body: [{ type: 'return' }]
          },
          m,
          { type: 'if', sensor: 'energy', body: [c] },
          { type: 'fn_call', name: 'countdown', args: [{ type: 'binary_op', op: '-', left: 'steps', right: 1 }] }
        ]
      },
      { type: 'fn_call', name: 'countdown', args: [6] }
    ],
    59: [
      {
        type: 'fn_def',
        name: 'patrol',
        params: ['n'],
        body: [
          {
            type: 'if',
            condition: { type: 'compare', left: 'n', op: '<=', right: 0 },
            body: [a, r, r, { type: 'return' }]
          },
          m,
          { type: 'fn_call', name: 'patrol', args: [{ type: 'binary_op', op: '-', left: 'n', right: 1 }] },
          m
        ]
      },
      { type: 'fn_call', name: 'patrol', args: [3] },
      l, m, m
    ],
    60: [
      {
        type: 'fn_def',
        name: 'sum_to',
        params: ['n'],
        returnsValue: true,
        returnType: 'int',
        body: [
          {
            type: 'if',
            condition: { type: 'compare', left: 'n', op: '<=', right: 0 },
            body: [{ type: 'return', value: 0 }]
          },
          {
            type: 'return',
            value: {
              type: 'binary_op',
              op: '+',
              left: 'n',
              right: { type: 'fn_call', name: 'sum_to', args: [{ type: 'binary_op', op: '-', left: 'n', right: 1 }] }
            }
          }
        ]
      },
      { type: 'var_set', variable: 'answer', value: { type: 'fn_call', name: 'sum_to', args: ['targetN'] } },
      repeat(5, m),
      c,
      repeat(3, m)
    ],
    61: [
      {
        type: 'fn_def',
        name: 'scan',
        params: ['i'],
        returnsValue: true,
        returnType: 'int',
        body: [
          {
            type: 'if',
            condition: { type: 'compare', left: 'i', op: '>=', right: { type: 'array_length', name: 'beacons' } },
            body: [{ type: 'return', value: -1 }]
          },
          {
            type: 'if',
            condition: { type: 'compare', left: { type: 'array_get', name: 'beacons', index: 'i' }, op: '==', right: 'target' },
            body: [{ type: 'return', value: 'i' }]
          },
          {
            type: 'return',
            value: { type: 'fn_call', name: 'scan', args: [{ type: 'binary_op', op: '+', left: 'i', right: 1 }] }
          }
        ]
      },
      { type: 'var_set', variable: 'found', value: { type: 'fn_call', name: 'scan', args: [0] } },
      m, a, repeat(4, m), c, repeat(2, m)
    ],
    62: [
      {
        type: 'fn_def',
        name: 'count_matches',
        params: ['i'],
        returnsValue: true,
        returnType: 'int',
        body: [
          {
            type: 'if',
            condition: { type: 'compare', left: 'i', op: '>=', right: { type: 'array_length', name: 'signals' } },
            body: [{ type: 'return', value: 0 }]
          },
          {
            type: 'if',
            condition: { type: 'compare', left: { type: 'array_get', name: 'signals', index: 'i' }, op: '==', right: 'target' },
            body: [
              {
                type: 'return',
                value: {
                  type: 'binary_op',
                  op: '+',
                  left: 1,
                  right: { type: 'fn_call', name: 'count_matches', args: [{ type: 'binary_op', op: '+', left: 'i', right: 1 }] }
                }
              }
            ]
          },
          {
            type: 'return',
            value: { type: 'fn_call', name: 'count_matches', args: [{ type: 'binary_op', op: '+', left: 'i', right: 1 }] }
          }
        ]
      },
      { type: 'var_set', variable: 'count', value: { type: 'fn_call', name: 'count_matches', args: [0] } },
      m, a, m, m, m, j, m, c, m, m, p, p, p, m, m, m
    ]
  };

  for (let i = 0; i < 62; i++) {
    const lvl = levels[i];
    let prog;
    if (i < 12) {
      prog = solutions1to12[i];
    } else if (i < 24) {
      prog = advancedSolver(lvl);
    } else {
      prog = stageESolutions[lvl.id];
    }
    const result = simulate(lvl, prog);

    assert.equal(result.passed, true, `Level ${lvl.id} (${lvl.title}) failed: ${result.message}`);
    assert.ok(result.stars >= 1, `Level ${lvl.id} earned 0 stars`);
    assert.equal(result.state.collected.length, result.totalEnergy, `Level ${lvl.id} missed energy shards`);

    if (lvl.maxActions) {
      assert.ok(result.state.steps <= lvl.maxActions, `Level ${lvl.id} exceeded maxActions budget`);
    }
    if (lvl.maxBlocks) {
      assert.ok(result.programBlocks <= lvl.maxBlocks, `Level ${lvl.id} exceeded maxBlocks budget`);
    }
  }
});

test('Stage E: Variable operations, constraints and bounded while loop simulation', () => {
  // Test runaway while loop bounded iteration limit & friendly error message
  const runawayLevel = levels[30]; // Level 31
  const runawayProg = [
    { type: 'var_set', variable: 'counter', value: 0 },
    {
      type: 'while',
      condition: { type: 'compare', left: { type: 'var_get', var: 'counter' }, op: '<', right: 3 },
      body: [] // empty body, counter never increments -> loop runs beyond 200 iterations
    }
  ];

  const runawayRes = simulate(runawayLevel, runawayProg);
  assert.equal(runawayRes.passed, false);
  assert.equal(runawayRes.state.event, 'loop_limit');
  assert.equal(runawayRes.message, 'This loop kept repeating because its condition never became false. Try updating the counter inside it.');

  // Test requireVariables constraint
  const lvl25 = levels[24];
  const noVarProg = [m, m];
  const noVarRes = simulate(lvl25, noVarProg);
  assert.equal(noVarRes.passed, false);
  assert.match(noVarRes.message, /requires initializing and using a variable/);

  // Test requireVarChange constraint
  const lvl26 = levels[25];
  const noChangeProg = [
    { type: 'var_set', variable: 'count', value: 0 },
    m, c, m, m, c, m
  ];
  const noChangeRes = simulate(lvl26, noChangeProg);
  assert.equal(noChangeRes.passed, false);
  assert.match(noChangeRes.message, /requires updating a counter variable/);

  // Test requireWhile constraint
  const lvl28 = levels[27];
  const noWhileProg = [repeat(5, m)];
  const noWhileRes = simulate(lvl28, noWhileProg);
  assert.equal(noWhileRes.passed, false);
  assert.match(noWhileRes.message, /requires an executed while loop/);
});

test('Stage E2: Function routine execution, parameter passing, and constraints', () => {
  // Test requireFunction constraint on Level 33
  const lvl33 = levels[32];
  // 1. Unused routine definition must NOT satisfy requireFunction
  const unusedProg = [
    { type: 'fn_def', name: 'unused', params: [], body: [m] },
    repeat(3, m)
  ];
  const unusedRes = simulate(lvl33, unusedProg);
  assert.equal(unusedRes.passed, false);
  assert.match(unusedRes.message, /requires defining and calling a routine/);

  // 2. Program with no routine fails
  const noFnProg = [repeat(3, m)];
  const noFnRes = simulate(lvl33, noFnProg);
  assert.equal(noFnRes.passed, false);
  assert.match(noFnRes.message, /requires defining and calling a routine/);

  // Test requireFunctionCalls constraint on Level 34
  const lvl34 = levels[33];
  const singleCallProg = [
    { type: 'fn_def', name: 'step', params: [], body: [m] },
    { type: 'fn_call', name: 'step', args: [] },
    c, m, r, m, m, r, m, c, m
  ];
  const singleCallRes = simulate(lvl34, singleCallProg);
  assert.equal(singleCallRes.passed, false);
  assert.match(singleCallRes.message, /requires calling a routine at least 2 times/);

  // Test requireParameter constraint on Level 35
  const lvl35 = levels[34];
  const noParamProg = [
    { type: 'fn_def', name: 'march', params: [], body: [repeat(5, m)] },
    { type: 'fn_call', name: 'march', args: [] }
  ];
  const noParamRes = simulate(lvl35, noParamProg);
  assert.equal(noParamRes.passed, false);
  assert.match(noParamRes.message, /requires defining a routine with a parameter/);

  // Test requireDifferentArguments constraint on Level 36
  const lvl36 = levels[35];
  const sameArgsProg = [
    { type: 'fn_def', name: 'walk', params: ['dist'], body: [m] },
    { type: 'fn_call', name: 'walk', args: [2] },
    { type: 'fn_call', name: 'walk', args: [2] }
  ];
  const sameArgsRes = simulate(lvl36, sameArgsProg);
  assert.equal(sameArgsRes.passed, false);
  assert.match(sameArgsRes.message, /requires calling a parameterized routine with at least two different argument values/);

  // Test requireComposedFunction constraint on Level 37
  const lvl37 = levels[36];
  const notComposedProg = [
    { type: 'fn_def', name: 'clear', params: [], body: [m, j, m, c] },
    { type: 'fn_call', name: 'clear', args: [] },
    { type: 'fn_call', name: 'clear', args: [] },
    m
  ];
  const notComposedRes = simulate(lvl37, notComposedProg);
  assert.equal(notComposedRes.passed, false);
  assert.match(notComposedRes.message, /requires composing a routine inside a loop/);
});

test('Stage E3: Fixed-length integer arrays, indexing, mutation, and constraints', () => {
  const l1 = levels[0];

  // 1. Array creation & limits
  // Exceeding MAX_ARRAYS (limit 5)
  const tooManyArrays = [
    { type: 'array_init', name: 'a1', values: [1] },
    { type: 'array_init', name: 'a2', values: [1] },
    { type: 'array_init', name: 'a3', values: [1] },
    { type: 'array_init', name: 'a4', values: [1] },
    { type: 'array_init', name: 'a5', values: [1] },
    { type: 'array_init', name: 'a6', values: [1] }
  ];
  assert.throws(() => validateProgram(tooManyArrays), /limit of 5 arrays/);

  // Exceeding MAX_ARRAY_LENGTH (limit 10)
  const tooLongArray = [
    { type: 'array_init', name: 'big', values: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] }
  ];
  assert.throws(() => validateProgram(tooLongArray), /maximum length of 10 elements/);

  // Name collision: variable and array with same identifier
  const collisionVarFirst = [
    { type: 'var_set', variable: 'sharedName', value: 5 },
    { type: 'array_init', name: 'sharedName', values: [1, 2] }
  ];
  assert.throws(() => validateProgram(collisionVarFirst), /already used as a variable/);

  const collisionArrFirst = [
    { type: 'array_init', name: 'data', values: [1, 2] },
    { type: 'var_set', variable: 'data', value: 5 }
  ];
  assert.throws(() => validateProgram(collisionArrFirst), /already used as an array/);

  // 2. Out of bounds index access rejection
  // Negative index
  const negIndexProg = [
    { type: 'array_init', name: 'nums', values: [10, 20] },
    { type: 'var_set', variable: 'v', value: { type: 'array_get', name: 'nums', index: -1 } }
  ];
  assert.throws(() => simulate(l1, negIndexProg), /Array index out of bounds: -1/);

  // Index >= length
  const oobIndexProg = [
    { type: 'array_init', name: 'nums', values: [10, 20] },
    { type: 'var_set', variable: 'v', value: { type: 'array_get', name: 'nums', index: 2 } }
  ];
  assert.throws(() => simulate(l1, oobIndexProg), /Array index out of bounds: 2. Array "nums" has length 2, so valid indexes are 0 to 1/);

  // Out of bounds on array_set
  const oobSetProg = [
    { type: 'array_init', name: 'nums', values: [10, 20] },
    { type: 'array_set', name: 'nums', index: 5, value: 99 }
  ];
  assert.throws(() => simulate(l1, oobSetProg), /Array index out of bounds: 5/);

  // Empty array bounds message
  const emptyArrProg = [
    { type: 'array_init', name: 'empty', values: [] },
    { type: 'var_set', variable: 'v', value: { type: 'array_get', name: 'empty', index: 0 } }
  ];
  assert.throws(() => simulate(l1, emptyArrProg), /Array "empty" is empty \(length 0\)/);

  // 3. Level constraint checks
  // Level 39: requireArray
  const lvl39 = levels[38];
  const noArrayProg = [m, m, m, m];
  const noArrayRes = simulate(lvl39, noArrayProg);
  assert.equal(noArrayRes.passed, false);
  assert.match(noArrayRes.message, /requires creating and initializing an array/);

  // Level 40: requireArrayRead
  const lvl40 = levels[39];
  const noReadProg = [
    { type: 'array_init', name: 'codes', values: [3, 1, 4] },
    repeat(3, m), c, repeat(4, m)
  ];
  const noReadRes = simulate(lvl40, noReadProg);
  assert.equal(noReadRes.passed, false);
  assert.match(noReadRes.message, /requires reading a value from an array using an index/);

  // Level 41: requireArraySet
  const lvl41 = levels[40];
  const noSetProg = [
    { type: 'array_init', name: 'bridgeBuffer', values: [0, 0, 0] },
    m, a, repeat(4, m), c, m, m
  ];
  const noSetRes = simulate(lvl41, noSetProg);
  assert.equal(noSetRes.passed, false);
  assert.match(noSetRes.message, /requires updating an array element/);

  // Level 42: requireArrayTraversal
  const lvl42 = levels[41];
  const noTraversalProg = [
    { type: 'array_init', name: 'shards', values: [1, 1, 1] },
    { type: 'var_set', variable: 'v', value: { type: 'array_get', name: 'shards', index: 0 } },
    { type: 'var_set', variable: 'k', value: 0 },
    {
      type: 'while',
      condition: { type: 'compare', left: 'k', op: '<', right: 3 },
      body: [m, m, c, { type: 'var_change', variable: 'k', amount: 1 }]
    },
    m
  ];
  const noTraversalRes = simulate(lvl42, noTraversalProg);
  assert.equal(noTraversalRes.passed, false);
  assert.match(noTraversalRes.message, /requires traversing an array using an index counter inside a loop/);
});

test('Stage E4 search mechanics: break statements, midpoint calculation, and sorted arrays', () => {
  // 1. Break statement placement validation
  assert.throws(
    () => validateProgram([{ type: 'break' }]),
    /The break command can only be used inside a loop \(repeat or while\)/
  );

  assert.equal(
    validateProgram([
      {
        type: 'while',
        condition: { type: 'compare', left: 1, op: '==', right: 1 },
        body: [{ type: 'break' }]
      }
    ]),
    true
  );

  assert.equal(
    validateProgram([
      {
        type: 'repeat',
        count: 3,
        body: [{ type: 'break' }]
      }
    ]),
    true
  );

  // 2. Break early halts execution immediately
  const breakLvl = levels[0];
  const breakProg = [
    { type: 'var_set', variable: 'cnt', value: 0 },
    {
      type: 'repeat',
      count: 10,
      body: [
        { type: 'var_change', variable: 'cnt', amount: 1 },
        { type: 'break' }
      ]
    }
  ];
  const breakSim = simulate(breakLvl, breakProg);
  assert.equal(breakSim.state.variables.cnt, 1, 'Break should exit loop on first iteration');

  // 3. Midpoint and arithmetic operand calculation
  const mathProg = [
    { type: 'var_set', variable: 'low', value: 3 },
    { type: 'var_set', variable: 'high', value: 8 },
    { type: 'var_set', variable: 'mid', value: { type: 'midpoint', low: 'low', high: 'high' } },
    { type: 'var_set', variable: 'sum', value: { type: 'binary_op', op: '+', left: 'low', right: 'high' } },
    { type: 'var_set', variable: 'diff', value: { type: 'binary_op', op: '-', left: 'high', right: 'low' } }
  ];
  const mathSim = simulate(breakLvl, mathProg);
  assert.equal(mathSim.state.variables.mid, 5, 'Math.trunc((3 + 8) / 2) = 5');
  assert.equal(mathSim.state.variables.sum, 11, '3 + 8 = 11');
  assert.equal(mathSim.state.variables.diff, 5, '8 - 3 = 5');

  // 4. Sorted array requirement
  const lvl48 = levels[47];
  const unsortedProg = [
    { type: 'array_init', name: 'archive', values: [5, 2, 8] },
    { type: 'var_set', variable: 'mid', value: 1 },
    m, m, c, m, m, m, m
  ];
  assert.throws(
    () => simulate(lvl48, unsortedProg),
    /is not sorted in ascending order. Binary search requires sorted elements/
  );
});

test('Stage E5 sorting mechanics: atomic array_swap, constraints, and multiset integrity', () => {
  const l1 = levels[0];

  // 1. Atomic array_swap on valid indexes works and records swap telemetry
  const validSwap = simulate(
    { ...l1, initialArrays: { vals: [9, -3, 5] } },
    [{ type: 'array_swap', name: 'vals', indexA: 0, indexB: 2 }]
  );
  assert.deepEqual(validSwap.state.arrays.vals, [5, -3, 9]);
  assert.equal(validSwap.executedSwaps, 1);

  // 2. Same-index swap leaves array untouched
  const sameIdxSwap = simulate(
    { ...l1, initialArrays: { vals: [4, 7] } },
    [{ type: 'array_swap', name: 'vals', indexA: 1, indexB: 1 }]
  );
  assert.deepEqual(sameIdxSwap.state.arrays.vals, [4, 7]);
  assert.equal(sameIdxSwap.executedSwaps, 0);

  // 3. Out-of-bounds index in array_swap throws cleanly without mutating array
  assert.throws(
    () => simulate(
      { ...l1, initialArrays: { vals: [10, 20] } },
      [{ type: 'array_swap', name: 'vals', indexA: 0, indexB: 5 }]
    ),
    /Array index out of bounds: 5/
  );

  // 4. Empty-array swap rejects cleanly
  assert.throws(
    () => simulate(
      { ...l1, initialArrays: { vals: [] } },
      [{ type: 'array_swap', name: 'vals', indexA: 0, indexB: 0 }]
    ),
    /is empty \(length 0\)/
  );

  // 5. Replacing array contents with different sorted values violates multiset integrity
  const lvl53 = levels[52];
  const fakeReplaceProg = [
    { type: 'var_set', variable: 'passNum', value: 0 },
    {
      type: 'while',
      condition: { type: 'compare', left: 'passNum', op: '<', right: 1 },
      body: [
        { type: 'var_set', variable: 'j', value: 0 },
        {
          type: 'while',
          condition: { type: 'compare', left: 'j', op: '<', right: 1 },
          body: [
            { type: 'array_swap', name: 'data', indexA: 0, indexB: 1 },
            { type: 'var_change', variable: 'j', amount: 1 }
          ]
        },
        { type: 'var_change', variable: 'passNum', amount: 1 }
      ]
    },
    { type: 'array_init', name: 'data', values: [-2, -2, 1, 4, 99] },
    m, a, m, m, m, m, m
  ];
  const fakeRes = simulate(lvl53, fakeReplaceProg);
  assert.equal(fakeRes.passed, false);
  assert.match(fakeRes.message, /values were altered or replaced|no longer contains/);

  // 6. Bubble pass level (52) verifies largest element reached end after one pass
  const lvl52 = levels[51];
  const badPassProg = [
    { type: 'var_set', variable: 'j', value: 0 },
    {
      type: 'while',
      condition: { type: 'compare', left: 'j', op: '<', right: 1 },
      body: [
        {
          type: 'if',
          condition: {
            type: 'compare',
            left: { type: 'array_get', name: 'values', index: 'j' },
            op: '>',
            right: { type: 'array_get', name: 'values', index: 1 }
          },
          body: [{ type: 'array_swap', name: 'values', indexA: 0, indexB: 1 }]
        },
        { type: 'var_change', variable: 'j', amount: 1 }
      ]
    },
    m, m, m, m, m
  ];
  const badPassRes = simulate(lvl52, badPassProg);
  assert.equal(badPassRes.passed, false);
  assert.match(badPassRes.message, /Bubble pass incomplete|largest element must move to the rightmost cell/i);
});

test('Stage E6 recursion mechanics: base cases, unwinding, return values, local isolation, and stack bounds', () => {
  const lvl33 = levels[32]; // Earlier Stage E2 level (allowRecursion: false)
  const lvl57 = levels[56];
  const lvl59 = levels[58];
  const lvl60 = levels[59];

  // 1. Earlier levels keep recursion disabled
  const directRec = [
    {
      type: 'fn_def',
      name: 'loop_fn',
      params: ['n'],
      body: [
        { type: 'if', condition: { type: 'compare', left: 'n', op: '<=', right: 0 }, body: [{ type: 'return' }] },
        m,
        { type: 'fn_call', name: 'loop_fn', args: [{ type: 'binary_op', op: '-', left: 'n', right: 1 }] }
      ]
    },
    { type: 'fn_call', name: 'loop_fn', args: [2] }
  ];
  assert.throws(() => validateProgram(directRec), /Recursion is not permitted/);
  assert.throws(() => simulate(lvl33, directRec), /Recursion is not permitted/);

  // 2. Return placement & return type mismatches rejected statically
  assert.throws(
    () => validateProgram([{ type: 'return', value: 1 }], { allowRecursion: true, allowFunctionReturns: true }),
    /can only be used inside a function/
  );
  assert.throws(
    () => validateProgram([
      { type: 'fn_def', name: 'void_fn', params: [], returnsValue: false, body: [{ type: 'return', value: 5 }] }
    ], { allowRecursion: true, allowFunctionReturns: true }),
    /does not return a value/
  );
  assert.throws(
    () => validateProgram([
      { type: 'fn_def', name: 'int_fn', params: [], returnsValue: true, returnType: 'int', body: [{ type: 'return' }] }
    ], { allowRecursion: true, allowFunctionReturns: true }),
    /must return an integer value/
  );
  assert.throws(
    () => validateProgram([
      { type: 'fn_def', name: 'void_fn', params: [], returnsValue: false, body: [] },
      { type: 'var_set', variable: 'x', value: { type: 'fn_call', name: 'void_fn', args: [] } }
    ], { allowRecursion: true, allowFunctionReturns: true }),
    /does not return a value/
  );

  // 3. Nested expression caller state preservation + isolated local variables + left-to-right arg eval
  const nestedRes = simulate(
    { ...lvl60, initialVariables: { targetN: 4, answer: 0 } },
    [
      {
        type: 'fn_def',
        name: 'trace_sum',
        params: ['n'],
        returnsValue: true,
        returnType: 'int',
        body: [
          { type: 'var_set', variable: 'keep', value: 'n' },
          { type: 'if', condition: { type: 'compare', left: 'n', op: '<=', right: 0 }, body: [{ type: 'return', value: 0 }] },
          {
            type: 'return',
            value: {
              type: 'binary_op',
              op: '+',
              left: 'keep',
              right: { type: 'fn_call', name: 'trace_sum', args: [{ type: 'binary_op', op: '-', left: 'n', right: 1 }] }
            }
          }
        ]
      },
      { type: 'var_set', variable: 'answer', value: { type: 'fn_call', name: 'trace_sum', args: ['targetN'] } },
      repeat(5, m), c, repeat(3, m)
    ]
  );
  assert.equal(nestedRes.passed, true);
  assert.equal(nestedRes.state.variables.answer, 10);
  assert.ok(nestedRes.executedRecursiveCalls >= 4);
  assert.ok(nestedRes.frames.some(f => f.event === 'fn_call'));
  assert.ok(nestedRes.frames.some(f => f.event === 'fn_return'));

  // 4. Missing base case stops cleanly at bounded stack_limit with 0 stars & passed: false
  const infiniteProg = [
    {
      type: 'fn_def',
      name: 'spin',
      params: ['n'],
      body: [{ type: 'fn_call', name: 'spin', args: [{ type: 'binary_op', op: '+', left: 'n', right: 1 }] }]
    },
    { type: 'fn_call', name: 'spin', args: [1] }
  ];
  const overflowRes = simulate(lvl57, infiniteProg);
  assert.equal(overflowRes.passed, false);
  assert.equal(overflowRes.stars, 0);
  assert.equal(overflowRes.state.crashed, true);
  assert.equal(overflowRes.state.event, 'stack_limit');
  assert.match(overflowRes.message, /Missing or unreachable base case|Maximum call stack depth/);

  // 5. Level 59 rejects patrol without post-call unwinding action
  const noUnwindProg = [
    {
      type: 'fn_def',
      name: 'patrol',
      params: ['n'],
      body: [
        { type: 'if', condition: { type: 'compare', left: 'n', op: '<=', right: 0 }, body: [a, r, r, { type: 'return' }] },
        m,
        { type: 'fn_call', name: 'patrol', args: [{ type: 'binary_op', op: '-', left: 'n', right: 1 }] }
      ]
    },
    { type: 'fn_call', name: 'patrol', args: [3] },
    m, m, m, l, m, m
  ];
  const noUnwindRes = simulate(lvl59, noUnwindProg);
  assert.equal(noUnwindRes.passed, false);
  assert.match(noUnwindRes.message, /after the recursive call|unwind/i);

  // 6. Composite operands in condition produce string labels (never raw AST objects) for UI telemetry
  const compSim = simulate(
    { ...levels[54] },
    [
      { type: 'var_set', variable: 'i', value: 0 },
      {
        type: 'while',
        condition: {
          type: 'compare',
          left: 'i',
          op: '<',
          right: { type: 'binary_op', op: '-', left: { type: 'array_length', name: 'cores' }, right: 1 }
        },
        body: [{ type: 'var_change', variable: 'i', amount: 1 }]
      }
    ]
  );
  const compFrames = compSim.frames.filter(f => f.lastComparison);
  assert.ok(compFrames.length > 0);
  for (const f of compFrames) {
    assert.equal(typeof f.lastComparison.left, 'string');
    assert.equal(typeof f.lastComparison.right, 'string');
  }
  assert.ok(compFrames.some(f => f.lastComparison.right === 'cores.length - 1'));
});

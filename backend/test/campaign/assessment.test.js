import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { runLevelAssessment } from '../../src/services/assessmentService.js';
import { levels } from '../../../shared/game.js';

describe('Search Assessment Service & Parity', () => {
  const level47 = levels.find((l) => l.id === 47);
  const level50 = levels.find((l) => l.id === 50);

  // Correct canonical linear search algorithm for Level 47
  const validLinearSearch = [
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
    }
  ];

  // Correct canonical binary search algorithm for Level 50
  const validBinarySearch = [
    { type: 'var_set', variable: 'low', value: 0 },
    {
      type: 'var_set',
      variable: 'high',
      value: { type: 'binary_op', op: '-', left: { type: 'array_length', name: 'coreKeys' }, right: 1 }
    },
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
    }
  ];

  test('private assessment fixtures are absent from shared game.js levels', () => {
    assert.equal(level47.searchCases, undefined, 'Level 47 must not contain public searchCases');
    assert.equal(level50.searchCases, undefined, 'Level 50 must not contain public searchCases');
  });

  test('valid linear search program passes all Level 47 private assessment cases', () => {
    const outcome = runLevelAssessment(47, validLinearSearch);
    assert.equal(outcome.passed, true, `Assessment should pass: ${outcome.message}`);
  });

  test('valid binary search program passes all Level 50 private assessment cases', () => {
    const outcome = runLevelAssessment(50, validBinarySearch);
    assert.equal(outcome.passed, true, `Assessment should pass: ${outcome.message}`);
  });

  test('regression: program that sets expected found index and then crashes fails assessment', () => {
    const crashAfterFound = [
      ...validLinearSearch,
      // Deliberate out-of-bounds crash after finding target
      { type: 'array_get', name: 'codes', index: 999 }
    ];
    const outcome = runLevelAssessment(47, crashAfterFound);
    assert.equal(outcome.passed, false, 'Program that crashes after setting found must fail assessment');
    assert.match(outcome.message, /Runtime error|Program halted or crashed/i);
  });

  test('regression: program that sets expected found index and exceeds loop limits fails assessment', () => {
    const runawayAfterFound = [
      ...validLinearSearch,
      // Deliberate runaway while loop
      {
        type: 'while',
        condition: { type: 'compare', left: 1, op: '==', right: 1 },
        body: [{ type: 'var_change', variable: 'i', amount: 0 }]
      }
    ];
    const outcome = runLevelAssessment(47, runawayAfterFound);
    assert.equal(outcome.passed, false, 'Program that exceeds loop limit must fail assessment');
    assert.match(outcome.message, /Program halted or crashed/i);
  });

  test('hardcoded solution for Level 47 (found = 2) fails assessment on absent and varied targets', () => {
    const hardcodedLinear = [
      { type: 'var_set', variable: 'found', value: 2 }
    ];
    const outcome = runLevelAssessment(47, hardcodedLinear);
    assert.equal(outcome.passed, false, 'Hardcoded found = 2 must fail on other test cases');
    assert.match(outcome.message, /Linear search evaluation failed|Program halted or crashed/i);
  });

  test('hardcoded solution for Level 50 (found = 3) fails assessment on other test cases', () => {
    const hardcodedBinary = [
      { type: 'var_set', variable: 'found', value: 3 }
    ];
    const outcome = runLevelAssessment(50, hardcodedBinary);
    assert.equal(outcome.passed, false, 'Hardcoded found = 3 must fail on other test cases');
    assert.match(outcome.message, /Binary search evaluation failed|Program halted or crashed/i);
  });

  test('learner program attempting to overwrite mission target variable is rejected', () => {
    const overwriteTarget = [
      { type: 'var_set', variable: 'target', value: 27 },
      ...validLinearSearch
    ];
    const outcome = runLevelAssessment(47, overwriteTarget);
    assert.equal(outcome.passed, false, 'Overwriting mission input variable target must fail');
    assert.match(outcome.message, /Cannot modify input variable "target"/i);
  });

  test('learner program attempting to re-initialize mission array is rejected', () => {
    const overwriteArray = [
      { type: 'array_init', name: 'codes', values: [14, 9, 27, 42, 6] },
      ...validLinearSearch
    ];
    const outcome = runLevelAssessment(47, overwriteArray);
    assert.equal(outcome.passed, false, 'Re-initializing mission input array must fail');
    assert.match(outcome.message, /Cannot re-initialize input array "codes"/i);
  });

  test('linear search without break fails early termination requirement', () => {
    const noBreakLinear = [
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
              { type: 'var_set', variable: 'found', value: 'i' }
              // Missing break!
            ]
          },
          { type: 'var_change', variable: 'i', amount: 1 }
        ]
      }
    ];
    const outcome = runLevelAssessment(47, noBreakLinear);
    assert.equal(outcome.passed, false, 'Linear search without break must fail early termination check');
    assert.match(outcome.message, /Did not break out of loop early|requires breaking out of the loop early/i);
  });

  test('binary search exceeding logarithmic comparison budget fails assessment', () => {
    // Deliberate non-halving search that does linear comparisons
    const inefficientSearch = [
      { type: 'var_set', variable: 'low', value: 0 },
      {
        type: 'var_set',
        variable: 'high',
        value: { type: 'binary_op', op: '-', left: { type: 'array_length', name: 'coreKeys' }, right: 1 }
      },
      { type: 'var_set', variable: 'found', value: -1 },
      {
        type: 'while',
        condition: { type: 'compare', left: 'low', op: '<=', right: 'high' },
        body: [
          {
            type: 'if',
            condition: { type: 'compare', left: { type: 'array_get', name: 'coreKeys', index: 'low' }, op: '==', right: 'target' },
            body: [
              { type: 'var_set', variable: 'found', value: 'low' },
              { type: 'break' }
            ]
          },
          // Inefficiently incrementing low by 1 instead of halving
          { type: 'var_set', variable: 'low', value: { type: 'binary_op', op: '+', left: 'low', right: 1 } }
        ]
      }
    ];
    const outcome = runLevelAssessment(50, inefficientSearch);
    assert.equal(outcome.passed, false, 'Linear comparisons in binary search must fail efficiency budget');
    assert.match(outcome.message, /comparison budget exceeded/i);
  });

  test('binary search hardcoding high = 7 for displayed example fails varied-length private fixtures', () => {
    const hardcodedHigh = validBinarySearch.map((node) => {
      if (node.type === 'var_set' && node.variable === 'high') {
        return { type: 'var_set', variable: 'high', value: 7 };
      }
      return node;
    });
    const outcome = runLevelAssessment(50, hardcodedHigh);
    assert.equal(outcome.passed, false, 'Hardcoding array upper bound high = 7 must fail on varied array sizes');
  });

  test('linear search returning last matching index instead of first fails on duplicate arrays', () => {
    const reverseLinearSearch = [
      { type: 'var_set', variable: 'i', value: { type: 'binary_op', op: '-', left: { type: 'array_length', name: 'codes' }, right: 1 } },
      { type: 'var_set', variable: 'found', value: -1 },
      {
        type: 'while',
        condition: { type: 'compare', left: 'i', op: '>=', right: 0 },
        body: [
          {
            type: 'if',
            condition: { type: 'compare', left: { type: 'array_get', name: 'codes', index: 'i' }, op: '==', right: 'target' },
            body: [
              { type: 'var_set', variable: 'found', value: 'i' },
              { type: 'break' }
            ]
          },
          { type: 'var_change', variable: 'i', amount: -1 }
        ]
      }
    ];
    const outcome = runLevelAssessment(47, reverseLinearSearch);
    assert.equal(outcome.passed, false, 'Linear search must return first matching index on duplicates');
    assert.match(outcome.message, /Expected first matching index 0, but received 3/i);
  });
});

describe('Sorting Assessment Service & Mastery (Stage E5)', () => {
  const buildBubbleSort = (arrName, { earlyExit = false } = {}) => [
    { type: 'var_set', variable: 'passNum', value: 0 },
    {
      type: 'while',
      condition: {
        type: 'compare',
        left: 'passNum',
        op: '<',
        right: { type: 'binary_op', op: '-', left: { type: 'array_length', name: arrName }, right: 1 }
      },
      body: [
        ...(earlyExit ? [{ type: 'var_set', variable: 'swapped', value: 0 }] : []),
        { type: 'var_set', variable: 'j', value: 0 },
        {
          type: 'var_set',
          variable: 'limit',
          value: {
            type: 'binary_op',
            op: '-',
            left: { type: 'binary_op', op: '-', left: { type: 'array_length', name: arrName }, right: 1 },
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
                left: { type: 'array_get', name: arrName, index: 'j' },
                op: '>',
                right: { type: 'array_get', name: arrName, index: { type: 'binary_op', op: '+', left: 'j', right: 1 } }
              },
              body: [
                {
                  type: 'array_swap',
                  name: arrName,
                  indexA: 'j',
                  indexB: { type: 'binary_op', op: '+', left: 'j', right: 1 }
                },
                ...(earlyExit ? [{ type: 'var_set', variable: 'swapped', value: 1 }] : [])
              ]
            },
            { type: 'var_change', variable: 'j', amount: 1 }
          ]
        },
        ...(earlyExit
          ? [{
              type: 'if',
              condition: { type: 'compare', left: 'swapped', op: '==', right: 0 },
              body: [{ type: 'break' }]
            }]
          : []),
        { type: 'var_change', variable: 'passNum', amount: 1 }
      ]
    }
  ];

  const buildSelectionSort = (arrName) => [
    { type: 'var_set', variable: 'i', value: 0 },
    {
      type: 'while',
      condition: {
        type: 'compare',
        left: 'i',
        op: '<',
        right: { type: 'binary_op', op: '-', left: { type: 'array_length', name: arrName }, right: 1 }
      },
      body: [
        { type: 'var_set', variable: 'minIdx', value: 'i' },
        { type: 'var_set', variable: 'j', value: { type: 'binary_op', op: '+', left: 'i', right: 1 } },
        {
          type: 'while',
          condition: { type: 'compare', left: 'j', op: '<', right: { type: 'array_length', name: arrName } },
          body: [
            {
              type: 'if',
              condition: {
                type: 'compare',
                left: { type: 'array_get', name: arrName, index: 'j' },
                op: '<',
                right: { type: 'array_get', name: arrName, index: 'minIdx' }
              },
              body: [{ type: 'var_set', variable: 'minIdx', value: 'j' }]
            },
            { type: 'var_change', variable: 'j', amount: 1 }
          ]
        },
        {
          type: 'if',
          condition: { type: 'compare', left: 'minIdx', op: '!=', right: 'i' },
          body: [{ type: 'array_swap', name: arrName, indexA: 'i', indexB: 'minIdx' }]
        },
        { type: 'var_change', variable: 'i', amount: 1 }
      ]
    }
  ];

  test('valid general sorting algorithms pass all private Stage E5 sorting fixtures', () => {
    assert.equal(runLevelAssessment(53, buildBubbleSort('data')).passed, true);
    assert.equal(runLevelAssessment(54, buildBubbleSort('packets', { earlyExit: true })).passed, true);
    assert.equal(runLevelAssessment(55, buildSelectionSort('cores')).passed, true);
    assert.equal(runLevelAssessment(56, buildBubbleSort('keys', { earlyExit: true })).passed, true);
  });

  test('Level 54 rejects bubble sort that fails to exit early on already-sorted input', () => {
    // Sets swapped = 1 trivially so break condition is never taken even when array is already sorted
    const nonBreakingBubble = [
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
          { type: 'var_set', variable: 'swapped', value: 1 },
          { type: 'var_set', variable: 'j', value: 0 },
          {
            type: 'while',
            condition: {
              type: 'compare',
              left: 'j',
              op: '<',
              right: { type: 'binary_op', op: '-', left: { type: 'array_length', name: 'packets' }, right: 1 }
            },
            body: [
              {
                type: 'if',
                condition: {
                  type: 'compare',
                  left: { type: 'array_get', name: 'packets', index: 'j' },
                  op: '>',
                  right: { type: 'array_get', name: 'packets', index: { type: 'binary_op', op: '+', left: 'j', right: 1 } }
                },
                body: [{ type: 'array_swap', name: 'packets', indexA: 'j', indexB: { type: 'binary_op', op: '+', left: 'j', right: 1 } }]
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
      }
    ];
    const outcome = runLevelAssessment(54, nonBreakingBubble);
    assert.equal(outcome.passed, false);
    assert.match(outcome.message, /early[- ]exit|swap-free pass|breaking out of the outer loop/i);
  });

  test('Level 55 rejects bubble sort exceeding selection-sort swap bound (N - 1)', () => {
    const bubbleOn55 = buildBubbleSort('cores');
    const outcome = runLevelAssessment(55, bubbleOn55);
    assert.equal(outcome.passed, false);
    assert.match(outcome.message, /Selection sort (check failed|should perform at most)/i);
  });

  test('sorting assessment rejects overwriting input array or altering original multiset', () => {
    const overwriteWithInit = [
      { type: 'array_init', name: 'keys', values: [-5, -5, 0, 3, 7, 9, 12] },
      ...buildBubbleSort('keys', { earlyExit: true })
    ];
    const initRes = runLevelAssessment(56, overwriteWithInit);
    assert.equal(initRes.passed, false);
    assert.match(initRes.message, /Cannot re-initialize input array "keys"/i);

    const mutateToFakeSorted = [
      ...buildBubbleSort('keys', { earlyExit: true }),
      {
        type: 'if',
        condition: { type: 'compare', left: { type: 'array_length', name: 'keys' }, op: '>', right: 0 },
        body: [{ type: 'array_set', name: 'keys', index: 0, value: -999 }]
      }
    ];
    const fakeRes = runLevelAssessment(56, mutateToFakeSorted);
    assert.equal(fakeRes.passed, false);
    assert.match(fakeRes.message, /original elements|no longer contains/i);
  });

  test('sorting assessment rejects program that sorts correctly and then crashes', () => {
    const sortThenCrash = [
      ...buildBubbleSort('keys', { earlyExit: true }),
      { type: 'var_set', variable: 'bad', value: { type: 'array_get', name: 'keys', index: 9 } }
    ];
    const outcome = runLevelAssessment(56, sortThenCrash);
    assert.equal(outcome.passed, false);
    assert.match(outcome.message, /Sorting evaluation failed|out of bounds/i);
  });
});

describe('Stage E6 Recursion Assessment Engine (Backend-Only Fixtures)', () => {
  const buildSumToProgram = () => [
    {
      type: 'fn_def',
      name: 'sum_to',
      params: ['n'],
      returnsValue: true,
      returnType: 'int',
      body: [
        { type: 'if', condition: { type: 'compare', left: 'n', op: '<=', right: 0 }, body: [{ type: 'return', value: 0 }] },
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
    { type: 'var_set', variable: 'answer', value: { type: 'fn_call', name: 'sum_to', args: ['targetN'] } }
  ];

  const buildScanProgram = () => [
    {
      type: 'fn_def',
      name: 'scan',
      params: ['i'],
      returnsValue: true,
      returnType: 'int',
      body: [
        { type: 'if', condition: { type: 'compare', left: 'i', op: '>=', right: { type: 'array_length', name: 'beacons' } }, body: [{ type: 'return', value: -1 }] },
        { type: 'if', condition: { type: 'compare', left: { type: 'array_get', name: 'beacons', index: 'i' }, op: '==', right: 'target' }, body: [{ type: 'return', value: 'i' }] },
        { type: 'return', value: { type: 'fn_call', name: 'scan', args: [{ type: 'binary_op', op: '+', left: 'i', right: 1 }] } }
      ]
    },
    { type: 'var_set', variable: 'found', value: { type: 'fn_call', name: 'scan', args: [0] } }
  ];

  const buildCountMatchesProgram = () => [
    {
      type: 'fn_def',
      name: 'count_matches',
      params: ['i'],
      returnsValue: true,
      returnType: 'int',
      body: [
        { type: 'if', condition: { type: 'compare', left: 'i', op: '>=', right: { type: 'array_length', name: 'signals' } }, body: [{ type: 'return', value: 0 }] },
        {
          type: 'if',
          condition: { type: 'compare', left: { type: 'array_get', name: 'signals', index: 'i' }, op: '==', right: 'target' },
          body: [{
            type: 'return',
            value: {
              type: 'binary_op',
              op: '+',
              left: 1,
              right: { type: 'fn_call', name: 'count_matches', args: [{ type: 'binary_op', op: '+', left: 'i', right: 1 }] }
            }
          }]
        },
        { type: 'return', value: { type: 'fn_call', name: 'count_matches', args: [{ type: 'binary_op', op: '+', left: 'i', right: 1 }] } }
      ]
    },
    { type: 'var_set', variable: 'count', value: { type: 'fn_call', name: 'count_matches', args: [0] } }
  ];

  test('Levels 60, 61, and 62 pass all hidden backend recursion cases including base/empty/negative cases', () => {
    assert.equal(runLevelAssessment(60, buildSumToProgram()).passed, true);
    assert.equal(runLevelAssessment(61, buildScanProgram()).passed, true);
    assert.equal(runLevelAssessment(62, buildCountMatchesProgram()).passed, true);
  });

  test('Level 60 rejects iterative loop or hardcoded answer instead of recursive return function', () => {
    const iterativeSum = [
      {
        type: 'fn_def',
        name: 'sum_to',
        params: ['n'],
        returnsValue: true,
        returnType: 'int',
        body: [{ type: 'return', value: 6 }]
      },
      { type: 'var_set', variable: 'answer', value: { type: 'fn_call', name: 'sum_to', args: ['targetN'] } }
    ];
    const outcome = runLevelAssessment(60, iterativeSum);
    assert.equal(outcome.passed, false);
  });

  test('Level 61 rejects missing base case crash and post-answer crash', () => {
    const infiniteScan = [
      {
        type: 'fn_def',
        name: 'scan',
        params: ['i'],
        returnsValue: true,
        returnType: 'int',
        body: [
          { type: 'if', condition: { type: 'compare', left: { type: 'array_get', name: 'beacons', index: 'i' }, op: '==', right: 'target' }, body: [{ type: 'return', value: 'i' }] },
          { type: 'return', value: { type: 'fn_call', name: 'scan', args: [{ type: 'binary_op', op: '+', left: 'i', right: 1 }] } }
        ]
      },
      { type: 'var_set', variable: 'found', value: { type: 'fn_call', name: 'scan', args: [0] } }
    ];
    const infiniteOutcome = runLevelAssessment(61, infiniteScan);
    assert.equal(infiniteOutcome.passed, false);

    const answerThenCrash = [
      ...buildScanProgram(),
      { type: 'var_set', variable: 'boom', value: { type: 'array_get', name: 'beacons', index: 9 } }
    ];
    const crashOutcome = runLevelAssessment(61, answerThenCrash);
    assert.equal(crashOutcome.passed, false);
    assert.match(crashOutcome.message, /Recursion evaluation failed|out of bounds/i);
  });

  test('Level 62 rejects mutating signals array and rejects iterative workaround without recursive calls', () => {
    const mutatingCount = [
      {
        type: 'fn_def',
        name: 'count_matches',
        params: ['i'],
        returnsValue: true,
        returnType: 'int',
        body: [
          { type: 'if', condition: { type: 'compare', left: 'i', op: '>=', right: { type: 'array_length', name: 'signals' } }, body: [{ type: 'return', value: 0 }] },
          { type: 'array_set', name: 'signals', index: 'i', value: 0 },
          { type: 'return', value: { type: 'fn_call', name: 'count_matches', args: [{ type: 'binary_op', op: '+', left: 'i', right: 1 }] } }
        ]
      },
      { type: 'var_set', variable: 'count', value: { type: 'fn_call', name: 'count_matches', args: [0] } }
    ];
    const mutRes = runLevelAssessment(62, mutatingCount);
    assert.equal(mutRes.passed, false);

    const loopOnly = [
      {
        type: 'fn_def',
        name: 'count_matches',
        params: ['i'],
        returnsValue: true,
        returnType: 'int',
        body: [
          { type: 'var_set', variable: 'acc', value: 0 },
          { type: 'var_set', variable: 'idx', value: 'i' },
          {
            type: 'while',
            condition: { type: 'compare', left: 'idx', op: '<', right: { type: 'array_length', name: 'signals' } },
            body: [
              {
                type: 'if',
                condition: { type: 'compare', left: { type: 'array_get', name: 'signals', index: 'idx' }, op: '==', right: 'target' },
                body: [{ type: 'var_change', variable: 'acc', amount: 1 }]
              },
              { type: 'var_change', variable: 'idx', amount: 1 }
            ]
          },
          { type: 'return', value: 'acc' }
        ]
      },
      { type: 'var_set', variable: 'count', value: { type: 'fn_call', name: 'count_matches', args: [0] } }
    ];
    const loopRes = runLevelAssessment(62, loopOnly);
    assert.equal(loopRes.passed, false);
    assert.match(loopRes.message, /did not make any recursive calls|calls itself recursively/i);
  });
});

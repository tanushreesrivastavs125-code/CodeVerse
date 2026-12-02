import { CodeBuilder } from '../codeBuilder.js';
import {
  ACTION_DESCRIPTIONS,
  getLoopVar,
  formatOperand,
  formatCondition,
  collectGlobalVariables,
  collectFunctionLocals,
  collectProgramArrays,
  partitionAst,
  endsWithUnconditionalReturn,
  hasAstRecursion
} from '../helpers.js';

/**
 * Generates idiomatic JavaScript from a CodeVerse AST.
 *
 * @param {Array<object>} ast
 * @param {object} [options={}]
 * @returns {{ code: string, lines: string[], nodeLineMap: object, explanations: Array<object> }}
 */
export function generateJavaScript(ast, options = {}) {
  const builder = new CodeBuilder('  ');
  const explanations = [
    {
      id: 'helpers',
      title: 'Helper APIs',
      text: 'Functions like drone.move() and drone.sensor() are CodeVerse helper APIs designed to control the drone on the sector grid, not built-in JavaScript keywords.'
    }
  ];

  if (!Array.isArray(ast) || ast.length === 0) {
    builder.addLine(0, '// CodeVerse Mission Program (JavaScript)');
    builder.addLine(0, '// No blocks assembled yet.');
    builder.addLine(0, '// Drag and snap blocks together in the Blocks tab to build your program.');
    return {
      ...builder.getResult(),
      language: 'javascript',
      explanations
    };
  }

  if (options.includeHeader !== false) {
    builder.addLine(0, '// CodeVerse Mission Program (JavaScript)');
    builder.addLine(0, '// Program executes sequentially from top to bottom.');
    builder.addBlank();
  }

  let hasLoop = false;
  let hasSensor = false;
  let hasWhile = false;
  let hasVariables = false;
  let hasArrays = false;
  let hasSwap = false;
  let hasFunctions = false;
  let hasReturn = false;
  const hasRecursion = hasAstRecursion(ast);
  let loopGuardCounter = 0;

  const { functions, body } = partitionAst(ast);
  if (functions.length > 0) hasFunctions = true;

  const globalVars = collectGlobalVariables(ast);
  if (globalVars.length > 0) hasVariables = true;
  const globalArrays = collectProgramArrays(ast);
  if (globalArrays.length > 0) hasArrays = true;
  const isRunnable = Boolean(options.isRunnable || options.boundedLoops);

  if (globalVars.length > 0) {
    if (isRunnable) {
      for (const v of globalVars) {
        if (options.initialVariables && options.initialVariables[v] !== undefined) {
          builder.addLine(0, `let ${v} = _cv_set(drone, '${v}', ${Math.trunc(Number(options.initialVariables[v]))});`);
        } else {
          builder.addLine(0, `let ${v} = _cv_uninit('${v}', drone);`);
        }
      }
    } else {
      builder.addLine(0, `let ${globalVars.join(', ')};`);
      builder.addBlank();
    }
  }

  if (globalArrays.length > 0) {
    if (isRunnable) {
      for (const a of globalArrays) {
        if (options.initialArrays && Array.isArray(options.initialArrays[a])) {
          builder.addLine(0, `let ${a} = _cv_arr_init(drone, '${a}', [${options.initialArrays[a].join(', ')}]);`);
        } else {
          builder.addLine(0, `let ${a} = [];`);
        }
      }
    } else {
      builder.addLine(0, `let ${globalArrays.join(', ')};`);
      builder.addBlank();
    }
  }

  // Compile function definitions first
  for (const fn of functions) {
    const fnLocals = collectFunctionLocals(fn);
    builder.addLine(0, `function ${fn.name}(${(fn.params || []).join(', ')}) {`, fn.nodeId, {
      blockId: fn.blockId,
      type: 'fn_def',
      name: fn.name
    });

    if (isRunnable) {
      builder.addLine(1, `_cv_enter_fn('${fn.name}');`);
    }

    if (fnLocals.length > 0) {
      hasVariables = true;
      if (isRunnable) {
        for (const v of fnLocals) {
          builder.addLine(1, `let ${v} = _cv_uninit('${v}', drone);`);
        }
      } else {
        builder.addLine(1, `let ${fnLocals.join(', ')};`);
      }
    }

    if (isRunnable) {
      builder.addLine(1, 'try {');
      compileNodes(fn.body || [], 2, 0);
      if (fn.returnsValue && !endsWithUnconditionalReturn(fn.body)) {
        builder.addLine(2, `throw _cv_missing_return('${fn.name}');`);
      }
      builder.addLine(1, '} finally {');
      builder.addLine(2, '_cv_exit_fn();');
      builder.addLine(1, '}');
    } else {
      compileNodes(fn.body || [], 1, 0);
    }

    builder.addLine(0, '}', fn.nodeId, {
      blockId: fn.blockId,
      type: 'fn_def'
    });
    builder.addBlank();
  }

  function compileNodes(nodes, depth = 0, loopDepth = 0) {
    for (const node of nodes) {
      if (!node || typeof node !== 'object') {
        throw new Error('Invalid command node in program sequence.');
      }

      if (node.type === 'fn_def') {
        continue;
      }

      if (node.type === 'fn_call') {
        hasFunctions = true;
        const argsStr = (node.args || []).map(a => formatOperand(a, 'javascript', options)).join(', ');
        builder.addLine(depth, `${node.name}(${argsStr});`, node.nodeId, {
          blockId: node.blockId,
          type: 'fn_call',
          name: node.name
        });
      } else if (node.type === 'repeat') {
        hasLoop = true;
        const count = node.count;
        const loopVar = getLoopVar(loopDepth, globalVars);
        const headerText = `for (let ${loopVar} = 0; ${loopVar} < ${count}; ${loopVar}++) {`;
        builder.addLine(depth, headerText, node.nodeId, {
          blockId: node.blockId,
          type: 'repeat',
          count,
          loopVar
        });

        if (Array.isArray(node.body) && node.body.length > 0) {
          compileNodes(node.body, depth + 1, loopDepth + 1);
        }

        builder.addLine(depth, '}', node.nodeId, {
          blockId: node.blockId,
          type: 'repeat'
        });
      } else if (node.type === 'while') {
        hasWhile = true;
        const condStr = formatCondition(node.condition, null, 'javascript', options);
        let guardVar = null;
        if (options.boundedLoops) {
          guardVar = `_cv_loop_guard_${++loopGuardCounter}`;
          builder.addLine(depth, `let ${guardVar} = 0;`);
        }
        builder.addLine(depth, `while (${condStr}) {`, node.nodeId, {
          blockId: node.blockId,
          type: 'while',
          isCondition: true
        });

        if (options.boundedLoops && guardVar) {
          builder.addLine(depth + 1, `if (++${guardVar} > 200) { drone.fail("This loop kept repeating because its condition never became false. Try updating the counter inside it."); break; }`);
        }

        if (Array.isArray(node.body) && node.body.length > 0) {
          compileNodes(node.body, depth + 1, loopDepth);
        }

        builder.addLine(depth, '}', node.nodeId, {
          blockId: node.blockId,
          type: 'while'
        });
      } else if (node.type === 'var_set') {
        hasVariables = true;
        const varName = node.variable || node.var;
        const valStr = formatOperand(node.value, 'javascript', options);
        if (isRunnable) {
          builder.addLine(depth, `${varName} = _cv_set(drone, '${varName}', ${valStr});`, node.nodeId, {
            blockId: node.blockId,
            type: 'var_set',
            variable: varName,
            value: valStr
          });
        } else {
          builder.addLine(depth, `${varName} = ${valStr};`, node.nodeId, {
            blockId: node.blockId,
            type: 'var_set',
            variable: varName,
            value: valStr
          });
        }
      } else if (node.type === 'var_change') {
        hasVariables = true;
        const varName = node.variable || node.var;
        const amt = typeof node.amount === 'number' ? node.amount : Number(formatOperand(node.amount, 'javascript', options));
        if (isRunnable) {
          builder.addLine(depth, `${varName} = _cv_change(drone, '${varName}', ${varName}, ${amt});`, node.nodeId, {
            blockId: node.blockId,
            type: 'var_change',
            variable: varName,
            amount: amt
          });
        } else {
          const opStr = amt < 0 ? `-= ${Math.abs(amt)}` : `+= ${amt}`;
          builder.addLine(depth, `${varName} ${opStr};`, node.nodeId, {
            blockId: node.blockId,
            type: 'var_change',
            variable: varName,
            amount: amt
          });
        }
      } else if (node.type === 'array_init') {
        hasArrays = true;
        const arrName = node.name || node.array;
        const rawVals = Array.isArray(node.values) ? node.values : (Array.isArray(node.elements) ? node.elements : []);
        const elemsStr = rawVals.map(e => formatOperand(e, 'javascript', options)).join(', ');
        if (isRunnable) {
          builder.addLine(depth, `${arrName} = _cv_arr_init(drone, '${arrName}', [${elemsStr}]);`, node.nodeId, {
            blockId: node.blockId,
            type: 'array_init',
            array: arrName
          });
        } else {
          builder.addLine(depth, `${arrName} = [${elemsStr}];`, node.nodeId, {
            blockId: node.blockId,
            type: 'array_init',
            array: arrName
          });
        }
      } else if (node.type === 'array_set') {
        hasArrays = true;
        const arrName = node.name || node.array;
        const idxStr = formatOperand(node.index !== undefined ? node.index : 0, 'javascript', options);
        const valStr = formatOperand(node.value !== undefined ? node.value : 0, 'javascript', options);
        if (isRunnable) {
          builder.addLine(depth, `_cv_arr_set(drone, '${arrName}', ${arrName}, ${idxStr}, ${valStr});`, node.nodeId, {
            blockId: node.blockId,
            type: 'array_set',
            array: arrName,
            index: idxStr,
            value: valStr
          });
        } else {
          builder.addLine(depth, `${arrName}[${idxStr}] = ${valStr};`, node.nodeId, {
            blockId: node.blockId,
            type: 'array_set',
            array: arrName,
            index: idxStr,
            value: valStr
          });
        }
      } else if (node.type === 'array_swap') {
        hasArrays = true;
        hasSwap = true;
        const arrName = node.name || node.array;
        const idxAStr = formatOperand(node.indexA !== undefined ? node.indexA : 0, 'javascript', options);
        const idxBStr = formatOperand(node.indexB !== undefined ? node.indexB : 0, 'javascript', options);
        const meta = {
          blockId: node.blockId,
          type: 'array_swap',
          array: arrName,
          indexA: idxAStr,
          indexB: idxBStr
        };
        if (isRunnable) {
          builder.addLine(depth, `_cv_arr_swap(drone, '${arrName}', ${arrName}, ${idxAStr}, ${idxBStr});`, node.nodeId, meta);
        } else {
          builder.addLine(depth, '{', node.nodeId, meta);
          builder.addLine(depth + 1, `const temp = ${arrName}[${idxAStr}];`, node.nodeId, meta);
          builder.addLine(depth + 1, `${arrName}[${idxAStr}] = ${arrName}[${idxBStr}];`, node.nodeId, meta);
          builder.addLine(depth + 1, `${arrName}[${idxBStr}] = temp;`, node.nodeId, meta);
          builder.addLine(depth, '}', node.nodeId, meta);
        }
      } else if (node.type === 'if') {
        hasSensor = true;
        const condStr = formatCondition(node.condition, node.sensor, 'javascript', options);
        const headerText = `if (${condStr}) {`;
        builder.addLine(depth, headerText, node.nodeId, {
          blockId: node.blockId,
          type: 'if',
          sensor: node.sensor,
          isCondition: true
        });

        if (Array.isArray(node.body) && node.body.length > 0) {
          compileNodes(node.body, depth + 1, loopDepth);
        }

        if (Array.isArray(node.elseBody) && node.elseBody.length > 0) {
          builder.addLine(depth, '} else {', node.nodeId, {
            blockId: node.blockId,
            type: 'if',
            isElse: true
          });
          compileNodes(node.elseBody, depth + 1, loopDepth);
        }

        builder.addLine(depth, '}', node.nodeId, {
          blockId: node.blockId,
          type: 'if'
        });
      } else if (node.type === 'return') {
        hasReturn = true;
        const hasValue = node.value !== undefined && node.value !== null;
        if (hasValue) {
          const valStr = formatOperand(node.value, 'javascript', options);
          const expr = isRunnable ? `_cv_check_return(drone, ${valStr})` : valStr;
          builder.addLine(depth, `return ${expr};`, node.nodeId, {
            blockId: node.blockId,
            type: 'return'
          });
        } else {
          builder.addLine(depth, 'return;', node.nodeId, {
            blockId: node.blockId,
            type: 'return'
          });
        }
      } else if (node.type === 'break') {
        builder.addLine(depth, 'break;', node.nodeId, {
          blockId: node.blockId,
          type: 'break'
        });
      } else {
        const actionInfo = ACTION_DESCRIPTIONS[node.type];
        if (!actionInfo) {
          throw new Error(`Unsupported command node: "${node.type}".`);
        }
        builder.addLine(depth, `drone.${node.type}();`, node.nodeId, {
          blockId: node.blockId,
          type: node.type
        });
      }
    }
  }

  compileNodes(body, 0, 0);

  if (hasFunctions) {
    explanations.push({
      id: 'functions',
      title: 'Routines and Functions',
      text: 'Functions bundle instructions into reusable procedures with separate local frames. Parameters receive arguments when the function is called.'
    });
  }

  if (hasRecursion) {
    explanations.push({
      id: 'recursion',
      title: 'Recursion and the Call Stack',
      text: 'A recursive function calls itself on a smaller step while the caller frame waits on the stack until the base case returns and unwinds.'
    });
  }

  if (hasReturn) {
    explanations.push({
      id: 'returns',
      title: 'Return Statements',
      text: 'In JavaScript, "return" ends the active call frame immediately and passes a computed integer back to the caller expression.'
    });
  }

  if (hasLoop) {
    explanations.push({
      id: 'loop',
      title: 'Counting For-Loops',
      text: 'A "for" loop creates a loop counter and repeats the code enclosed inside curly braces { } exactly count times.'
    });
  }

  if (hasWhile) {
    explanations.push({
      id: 'while',
      title: 'While Loops',
      text: 'A "while (condition)" loop repeats its body continuously as long as the condition evaluates to true. Updating a variable inside the loop ensures it terminates safely.'
    });
  }

  if (hasVariables) {
    explanations.push({
      id: 'variables',
      title: 'Variables and Counters',
      text: 'Variables store data values in memory. In JavaScript, "let" declares a new variable, which can be modified using operators like += or -=.'
    });
  }

  if (hasArrays) {
    explanations.push({
      id: 'arrays',
      title: 'Arrays and Indexing',
      text: 'Arrays store a fixed list of numbers accessed by zero-based index (0 to length - 1). Access elements with array[i] and update them with array[i] = value.'
    });
  }

  if (hasSwap) {
    explanations.push({
      id: 'swaps',
      title: 'Temporary-Variable Swaps',
      text: 'Swapping two array elements uses a temporary variable (const temp = arr[a]; arr[a] = arr[b]; arr[b] = temp;) after verifying both indexes are in bounds.'
    });
  }

  if (hasSensor) {
    explanations.push({
      id: 'sensor',
      title: 'Conditional Branching',
      text: 'The "if (condition)" statement checks sector conditions or comparisons. The body runs only if the condition returns true; otherwise the else-branch executes.'
    });
  }

  return {
    ...builder.getResult(),
    language: 'javascript',
    explanations
  };
}

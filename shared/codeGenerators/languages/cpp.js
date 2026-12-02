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
 * Generates standard C++ from a CodeVerse AST.
 *
 * @param {Array<object>} ast
 * @param {object} [options={}]
 * @returns {{ code: string, lines: string[], nodeLineMap: object, explanations: Array<object> }}
 */
export function generateCpp(ast, options = {}) {
  const builder = new CodeBuilder('    ');
  const explanations = [
    {
      id: 'helpers',
      title: 'Helper APIs in C++',
      text: 'Methods on the drone reference (such as drone.move() and drone.sensor()) are CodeVerse helper routines controlling the drone on the sector grid.'
    }
  ];

  if (!Array.isArray(ast) || ast.length === 0) {
    builder.addLine(0, '// CodeVerse Mission Program (C++)');
    builder.addLine(0, '// No blocks assembled yet.');
    builder.addLine(0, '// Drag and snap blocks together in the Blocks tab to build your program.');
    return {
      ...builder.getResult(),
      language: 'cpp',
      explanations
    };
  }

  if (options.includeHeader !== false) {
    builder.addLine(0, '// CodeVerse Mission Program (C++)');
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

  const prototypesBuilder = new CodeBuilder('    ');
  const functionsBuilder = new CodeBuilder('    ');
  const bodyBuilder = new CodeBuilder('    ');

  if (globalVars.length > 0) {
    if (isRunnable) {
      for (const v of globalVars) {
        builder.addLine(0, `CvVar ${v}("${v}", &drone);`);
      }
    } else {
      for (const v of globalVars) {
        builder.addLine(0, `int ${v};`);
      }
      builder.addBlank();
    }
  }

  if (globalArrays.length > 0) {
    if (isRunnable) {
      for (const a of globalArrays) {
        builder.addLine(0, `static CvArray ${a}("${a}");`);
      }
    } else {
      for (const a of globalArrays) {
        builder.addLine(0, `std::vector<int> ${a};`);
      }
      builder.addBlank();
    }
  }

  // Forward declarations (prototypes) for functions
  for (const fn of functions) {
    const paramDecls = (fn.params || []).map(p => `int ${p}`).join(', ');
    const retType = fn.returnsValue ? 'int' : 'void';
    builder.addLine(0, `${retType} ${fn.name}(${paramDecls});`);
    prototypesBuilder.addLine(0, `${retType} ${fn.name}(${paramDecls});`);
  }
  if (functions.length > 0) {
    builder.addBlank();
    prototypesBuilder.addBlank();
  }

  // Compile function definitions first
  for (const fn of functions) {
    const fnLocals = collectFunctionLocals(fn);
    const paramDecls = (fn.params || []).map(p => `int ${p}`).join(', ');
    const retType = fn.returnsValue ? 'int' : 'void';
    builder.addLine(0, `${retType} ${fn.name}(${paramDecls}) {`, fn.nodeId, {
      blockId: fn.blockId,
      type: 'fn_def',
      name: fn.name
    });
    functionsBuilder.addLine(0, `${retType} ${fn.name}(${paramDecls}) {`);

    if (isRunnable) {
      builder.addLine(1, `_CvCallGuard _cv_guard("${fn.name}");`);
      functionsBuilder.addLine(1, `_CvCallGuard _cv_guard("${fn.name}");`);
    }

    if (fnLocals.length > 0) {
      hasVariables = true;
      for (const v of fnLocals) {
        if (isRunnable) {
          builder.addLine(1, `CvVar ${v}("${v}", &drone);`);
          functionsBuilder.addLine(1, `CvVar ${v}("${v}", &drone);`);
        } else {
          builder.addLine(1, `int ${v} = 0;`);
          functionsBuilder.addLine(1, `int ${v} = 0;`);
        }
      }
    }

    compileNodes(builder, fn.body || [], 1, 0);
    compileNodes(functionsBuilder, fn.body || [], 1, 0);

    if (isRunnable && fn.returnsValue && !endsWithUnconditionalReturn(fn.body)) {
      builder.addLine(1, `return _cv_missing_return("${fn.name}");`);
      functionsBuilder.addLine(1, `return _cv_missing_return("${fn.name}");`);
    }

    builder.addLine(0, '}', fn.nodeId, {
      blockId: fn.blockId,
      type: 'fn_def'
    });
    functionsBuilder.addLine(0, '}');
    builder.addBlank();
    functionsBuilder.addBlank();
  }

  function compileNodes(targetBuilder, nodes, depth = 0, loopDepth = 0) {
    for (const node of nodes) {
      if (!node || typeof node !== 'object') {
        throw new Error('Invalid command node in program sequence.');
      }

      if (node.type === 'fn_def') {
        continue;
      }

      if (node.type === 'fn_call') {
        hasFunctions = true;
        const argsStr = (node.args || []).map(a => formatOperand(a, 'cpp', options)).join(', ');
        targetBuilder.addLine(depth, `${node.name}(${argsStr});`, node.nodeId, {
          blockId: node.blockId,
          type: 'fn_call',
          name: node.name
        });
      } else if (node.type === 'repeat') {
        hasLoop = true;
        const count = node.count;
        const loopVar = getLoopVar(loopDepth, globalVars);
        const headerText = `for (int ${loopVar} = 0; ${loopVar} < ${count}; ++${loopVar}) {`;
        targetBuilder.addLine(depth, headerText, node.nodeId, {
          blockId: node.blockId,
          type: 'repeat',
          count,
          loopVar
        });

        if (Array.isArray(node.body) && node.body.length > 0) {
          compileNodes(targetBuilder, node.body, depth + 1, loopDepth + 1);
        }

        targetBuilder.addLine(depth, '}', node.nodeId, {
          blockId: node.blockId,
          type: 'repeat'
        });
      } else if (node.type === 'while') {
        hasWhile = true;
        const condStr = formatCondition(node.condition, null, 'cpp', options);
        let guardVar = null;
        if (options.boundedLoops) {
          guardVar = `_cv_loop_guard_${++loopGuardCounter}`;
          targetBuilder.addLine(depth, `int ${guardVar} = 0;`);
        }
        targetBuilder.addLine(depth, `while (${condStr}) {`, node.nodeId, {
          blockId: node.blockId,
          type: 'while',
          isCondition: true
        });

        if (options.boundedLoops && guardVar) {
          targetBuilder.addLine(depth + 1, `if (++${guardVar} > 200) { drone.fail("This loop kept repeating because its condition never became false. Try updating the counter inside it."); break; }`);
        }

        if (Array.isArray(node.body) && node.body.length > 0) {
          compileNodes(targetBuilder, node.body, depth + 1, loopDepth);
        }

        targetBuilder.addLine(depth, '}', node.nodeId, {
          blockId: node.blockId,
          type: 'while'
        });
      } else if (node.type === 'var_set') {
        hasVariables = true;
        const varName = node.variable || node.var;
        const valStr = formatOperand(node.value, 'cpp', options);
        targetBuilder.addLine(depth, `${varName} = ${valStr};`, node.nodeId, {
          blockId: node.blockId,
          type: 'var_set',
          variable: varName,
          value: valStr
        });
      } else if (node.type === 'var_change') {
        hasVariables = true;
        const varName = node.variable || node.var;
        const amt = typeof node.amount === 'number' ? node.amount : Number(formatOperand(node.amount, 'cpp', options));
        const opStr = amt < 0 ? `-= ${Math.abs(amt)}` : `+= ${amt}`;
        targetBuilder.addLine(depth, `${varName} ${opStr};`, node.nodeId, {
          blockId: node.blockId,
          type: 'var_change',
          variable: varName,
          amount: amt
        });
      } else if (node.type === 'array_init') {
        hasArrays = true;
        const arrName = node.name || node.array;
        const rawVals = Array.isArray(node.values) ? node.values : (Array.isArray(node.elements) ? node.elements : []);
        const elemsStr = rawVals.map(e => formatOperand(e, 'cpp', options)).join(', ');
        if (isRunnable) {
          targetBuilder.addLine(depth, `${arrName}.init({ ${elemsStr} });`, node.nodeId, {
            blockId: node.blockId,
            type: 'array_init',
            array: arrName
          });
        } else {
          targetBuilder.addLine(depth, `${arrName} = { ${elemsStr} };`, node.nodeId, {
            blockId: node.blockId,
            type: 'array_init',
            array: arrName
          });
        }
      } else if (node.type === 'array_set') {
        hasArrays = true;
        const arrName = node.name || node.array;
        const idxStr = formatOperand(node.index !== undefined ? node.index : 0, 'cpp', options);
        const valStr = formatOperand(node.value !== undefined ? node.value : 0, 'cpp', options);
        if (isRunnable) {
          targetBuilder.addLine(depth, `${arrName}.set(${idxStr}, ${valStr});`, node.nodeId, {
            blockId: node.blockId,
            type: 'array_set',
            array: arrName,
            index: idxStr,
            value: valStr
          });
        } else {
          targetBuilder.addLine(depth, `${arrName}[${idxStr}] = ${valStr};`, node.nodeId, {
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
        const idxAStr = formatOperand(node.indexA !== undefined ? node.indexA : 0, 'cpp', options);
        const idxBStr = formatOperand(node.indexB !== undefined ? node.indexB : 0, 'cpp', options);
        const meta = {
          blockId: node.blockId,
          type: 'array_swap',
          array: arrName,
          indexA: idxAStr,
          indexB: idxBStr
        };
        if (isRunnable) {
          targetBuilder.addLine(depth, `${arrName}.swap(${idxAStr}, ${idxBStr});`, node.nodeId, meta);
        } else {
          targetBuilder.addLine(depth, '{', node.nodeId, meta);
          targetBuilder.addLine(depth + 1, `int temp = ${arrName}[${idxAStr}];`, node.nodeId, meta);
          targetBuilder.addLine(depth + 1, `${arrName}[${idxAStr}] = ${arrName}[${idxBStr}];`, node.nodeId, meta);
          targetBuilder.addLine(depth + 1, `${arrName}[${idxBStr}] = temp;`, node.nodeId, meta);
          targetBuilder.addLine(depth, '}', node.nodeId, meta);
        }
      } else if (node.type === 'if') {
        hasSensor = true;
        const condStr = formatCondition(node.condition, node.sensor, 'cpp', options);
        const headerText = `if (${condStr}) {`;
        targetBuilder.addLine(depth, headerText, node.nodeId, {
          blockId: node.blockId,
          type: 'if',
          sensor: node.sensor,
          isCondition: true
        });

        if (Array.isArray(node.body) && node.body.length > 0) {
          compileNodes(targetBuilder, node.body, depth + 1, loopDepth);
        }

        if (Array.isArray(node.elseBody) && node.elseBody.length > 0) {
          targetBuilder.addLine(depth, '} else {', node.nodeId, {
            blockId: node.blockId,
            type: 'if',
            isElse: true
          });
          compileNodes(targetBuilder, node.elseBody, depth + 1, loopDepth);
        }

        targetBuilder.addLine(depth, '}', node.nodeId, {
          blockId: node.blockId,
          type: 'if'
        });
      } else if (node.type === 'return') {
        hasReturn = true;
        const hasValue = node.value !== undefined && node.value !== null;
        if (hasValue) {
          const valStr = formatOperand(node.value, 'cpp', options);
          const expr = isRunnable ? `_cv_check_return(${valStr})` : valStr;
          targetBuilder.addLine(depth, `return ${expr};`, node.nodeId, {
            blockId: node.blockId,
            type: 'return'
          });
        } else {
          targetBuilder.addLine(depth, 'return;', node.nodeId, {
            blockId: node.blockId,
            type: 'return'
          });
        }
      } else if (node.type === 'break') {
        targetBuilder.addLine(depth, 'break;', node.nodeId, {
          blockId: node.blockId,
          type: 'break'
        });
      } else {
        const actionInfo = ACTION_DESCRIPTIONS[node.type];
        if (!actionInfo) {
          throw new Error(`Unsupported command node: "${node.type}".`);
        }
        targetBuilder.addLine(depth, `drone.${node.type}();`, node.nodeId, {
          blockId: node.blockId,
          type: node.type
        });
      }
    }
  }

  compileNodes(builder, body, 0, 0);
  compileNodes(bodyBuilder, body, 0, 0);

  if (hasFunctions) {
    explanations.push({
      id: 'functions',
      title: 'Routines and Functions in C++',
      text: 'In C++, "void name(...)" defines a procedure and "int name(...)" defines a function returning an integer value.'
    });
  }

  if (hasRecursion) {
    explanations.push({
      id: 'recursion',
      title: 'C++ Recursion and Stack Frames',
      text: 'Each recursive C++ call receives fresh pass-by-value parameters and stack locals, unwinding back in LIFO order as base cases return.'
    });
  }

  if (hasReturn) {
    explanations.push({
      id: 'returns',
      title: 'C++ Return Statements',
      text: 'The "return" statement exits the current C++ function frame cleanly and delivers any returned integer to the caller expression.'
    });
  }

  if (hasLoop) {
    explanations.push({
      id: 'loop',
      title: 'C++ For-Loops',
      text: 'The "for (int i = 0; i < count; ++i)" loop uses pre-increment (++i) to iterate through count repetitions.'
    });
  }

  if (hasWhile) {
    explanations.push({
      id: 'while',
      title: 'C++ While Loops',
      text: 'The "while (condition)" loop checks the boolean expression prior to each repetition. Ensure a loop counter is incremented or decremented so the loop terminates.'
    });
  }

  if (hasVariables) {
    explanations.push({
      id: 'variables',
      title: 'C++ Variables',
      text: 'In C++, variables are statically typed. Integer counters are declared with "int counter = 0;" and modified with arithmetic assignment operators like "+=".'
    });
  }

  if (hasArrays) {
    explanations.push({
      id: 'arrays',
      title: 'C++ Arrays and Indexing',
      text: 'In C++, std::vector or indexed arrays store elements consecutively with zero-based indexing (0 to size - 1). Read elements with arr[i] and write with arr[i] = value.'
    });
  }

  if (hasSwap) {
    explanations.push({
      id: 'swaps',
      title: 'Temporary-Variable Swaps in C++',
      text: 'Swapping two elements stores one value in a temporary integer (int temp = arr[a]; arr[a] = arr[b]; arr[b] = temp;) after bounds checks succeed.'
    });
  }

  if (hasSensor) {
    explanations.push({
      id: 'sensor',
      title: 'C++ Branching',
      text: 'If-else statements test conditions returning bool. Scopes delimited by { } ensure structured execution.'
    });
  }

  return {
    ...builder.getResult(),
    language: 'cpp',
    explanations,
    prototypesCode: prototypesBuilder.getCode(),
    functionsCode: functionsBuilder.getCode(),
    bodyCode: bodyBuilder.getCode(),
    globalVars,
    globalArrays
  };
}

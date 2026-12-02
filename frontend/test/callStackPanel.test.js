import { test, describe, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { setupJsdom } from './helpers/setupJsdom.js';
import { CallStackPanel } from '../src/components/game/controls/CallStackPanel.jsx';

describe('CallStackPanel Recursion & Unwinding UI Tests', () => {
  let container;
  let root;

  beforeEach(() => {
    setupJsdom();
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    if (root) {
      act(() => {
        root.unmount();
      });
    }
    if (container && container.parentNode) {
      container.parentNode.removeChild(container);
    }
  });

  test('renders multiple distinct invocation frames with ACTIVE vs WAITING state and isolated locals', async () => {
    const activeFrame = {
      event: 'fn_call',
      callStack: [
        {
          id: 1,
          name: 'sum_to',
          depth: 1,
          status: 'waiting',
          params: { n: 3 },
          locals: { keep: 3 },
          caller: 'main',
          waitMessage: 'This call waits here while the smaller problem is solved.'
        },
        {
          id: 2,
          name: 'sum_to',
          depth: 2,
          status: 'active',
          params: { n: 2 },
          locals: { keep: 2 },
          caller: 'sum_to',
          callerId: 1,
          baseCaseCheck: { text: 'n <= 0', evaluated: '2 <= 0', outcome: false }
        }
      ],
      fnCall: { name: 'sum_to', isRecursive: true, explanation: 'Calling function sum_to(2).' }
    };

    await act(async () => {
      root.render(
        React.createElement(CallStackPanel, {
          activeFrame,
          level: { id: 60, allowRecursion: true, allowFunctionReturns: true },
          program: []
        })
      );
    });

    const panel = container.querySelector('[data-testid="call-stack-panel"]');
    assert.ok(panel);
    const text = panel.textContent;
    assert.ok(text.includes('#1'));
    assert.ok(text.includes('#2'));
    assert.ok(text.includes('ACTIVE'));
    assert.ok(text.includes('WAITING'));
    assert.ok(text.includes('This call waits here while the smaller problem is solved.'));
    assert.ok(text.includes('2 <= 0'));
    assert.ok(text.includes('FALSE'));
    assert.ok(text.includes('keep = 3'));
    assert.ok(text.includes('keep = 2'));
  });

  test('renders unwinding return banner and stack_limit overflow diagnostic safely', async () => {
    await act(async () => {
      root.render(
        React.createElement(CallStackPanel, {
          activeFrame: {
            event: 'fn_return',
            callStack: [
              {
                id: 1,
                name: 'sum_to',
                depth: 1,
                status: 'active',
                params: { n: 1 },
                locals: {}
              }
            ],
            fnReturn: {
              id: 2,
              name: 'sum_to',
              hasValue: true,
              value: 0,
              caller: 'sum_to',
              callerId: 1,
              explanation: 'sum_to(0) returned 0 — unwinding frame #2 back to sum_to.'
            }
          },
          level: { id: 60, allowRecursion: true, allowFunctionReturns: true },
          program: []
        })
      );
    });

    const unwindBanner = container.querySelector('[data-testid="call-stack-unwind-banner"]');
    assert.ok(unwindBanner);
    assert.ok(unwindBanner.textContent.includes('Returned: 0'));
    assert.ok(unwindBanner.textContent.includes('sum_to'));

    await act(async () => {
      root.render(
        React.createElement(CallStackPanel, {
          activeFrame: {
            event: 'stack_limit',
            message: 'Missing or unreachable base case: Maximum call stack depth (8) exceeded.',
            callStack: [
              { id: 8, name: 'forever', depth: 8, status: 'active', params: { n: 8 }, locals: {} }
            ]
          },
          level: { id: 57, allowRecursion: true },
          program: []
        })
      );
    });

    const limitBanner = container.querySelector('[data-testid="call-stack-limit-banner"]');
    assert.ok(limitBanner);
    assert.ok(limitBanner.textContent.includes('Missing or unreachable base case'));
  });
});

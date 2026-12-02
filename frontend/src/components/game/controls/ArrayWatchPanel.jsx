import { useEffect, useState } from 'react';

/**
 * ArrayWatchPanel Component
 * Displays live array state, zero-based indexed cells, read/write highlights,
 * and traversal pointer indicators during program playback.
 */
export function ArrayWatchPanel({
  arrays = {},
  activeFrame = null,
  level = null,
  variables = {}
}) {
  const isLevelEligible = level && level.id >= 39;
  const currentArrays = activeFrame?.arrays || arrays || {};
  const currentVariables = activeFrame?.variables || variables || {};
  const arrayEntries = Object.entries(currentArrays);
  const hasArrays = arrayEntries.length > 0;

  const mutation = activeFrame?.arrayMutation || null;
  const read = activeFrame?.arrayRead || null;
  const swapInfo = activeFrame?.arraySwap || null;

  const targetVal = currentVariables.target !== undefined
    ? currentVariables.target
    : (level?.initialVariables?.target ?? level?.targetValue);
  const hasTarget = targetVal !== undefined;
  const comparisons = activeFrame?.comparisons ?? currentVariables.comparisons ?? 0;
  const swaps = activeFrame?.swaps ?? currentVariables.swaps ?? 0;
  const foundVal = currentVariables.found;
  const lastComparison = activeFrame?.lastComparison || null;
  const sortingMode = level?.sortingMode || null;
  const isSortingMode = Boolean(
    sortingMode ||
    swapInfo ||
    swaps > 0 ||
    (level && level.id >= 51 && level.id <= 56)
  );
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);

  const searchBounds = activeFrame?.searchBounds || (
    typeof currentVariables.low === 'number' && typeof currentVariables.high === 'number'
      ? { low: currentVariables.low, high: currentVariables.high, mid: currentVariables.mid }
      : null
  );

  // Pulse animation states
  const [pulsingMutation, setPulsingMutation] = useState(null);
  const [pulsingRead, setPulsingRead] = useState(null);
  const [pulsingSwap, setPulsingSwap] = useState(null);

  useEffect(() => {
    if (mutation?.name) {
      setPulsingMutation({ name: mutation.name, index: mutation.index });
      const timer = setTimeout(() => setPulsingMutation(null), 800);
      return () => clearTimeout(timer);
    }
  }, [mutation]);

  useEffect(() => {
    if (read?.name && read?.index !== undefined) {
      setPulsingRead({ name: read.name, index: read.index });
      const timer = setTimeout(() => setPulsingRead(null), 800);
      return () => clearTimeout(timer);
    }
  }, [read]);

  useEffect(() => {
    if (swapInfo?.name && swapInfo?.swapped) {
      setPulsingSwap({
        name: swapInfo.name,
        indexA: swapInfo.indexA,
        indexB: swapInfo.indexB
      });
      const timer = setTimeout(() => setPulsingSwap(null), 800);
      return () => clearTimeout(timer);
    }
  }, [swapInfo]);

  // Don't clutter earlier levels if arrays/search aren't part of the level concepts
  if (!isLevelEligible && !hasArrays && !hasTarget) {
    return null;
  }

  // Find variables pointing to an array index for traversal pointer display
  const getPointersForIndex = (arrLength, index) => {
    const pointers = [];
    for (const [varName, varVal] of Object.entries(currentVariables)) {
      if (typeof varVal === 'number' && varVal === index && index >= 0 && index < arrLength) {
        pointers.push(varName);
      }
    }
    return pointers;
  };

  const activePassVar =
    typeof currentVariables.passNum === 'number'
      ? currentVariables.passNum
      : typeof currentVariables.pass === 'number'
      ? currentVariables.pass
      : undefined;

  // Compute confirmed sorted indices truthfully without claiming premature completion
  const getConfirmedSortedIndices = (arrLen) => {
    if (Array.isArray(activeFrame?.sortedIndices)) {
      return new Set(activeFrame.sortedIndices);
    }
    const confirmed = new Set();
    if (!isSortingMode || arrLen <= 0) return confirmed;

    if (sortingMode === 'bubble_pass') {
      if (activeFrame?.passed || (typeof activePassVar === 'number' && activePassVar >= 1)) {
        confirmed.add(arrLen - 1);
      }
      return confirmed;
    }

    if (sortingMode === 'selection') {
      if (activeFrame?.passed) {
        for (let k = 0; k < arrLen; k++) confirmed.add(k);
        return confirmed;
      }
      const placed = typeof currentVariables.i === 'number' ? Math.max(0, Math.min(arrLen, currentVariables.i)) : 0;
      for (let k = 0; k < placed; k++) confirmed.add(k);
      return confirmed;
    }

    if (sortingMode === 'bubble' || sortingMode === 'bubble_early' || sortingMode === 'mastery') {
      if (activeFrame?.passed) {
        for (let k = 0; k < arrLen; k++) confirmed.add(k);
        return confirmed;
      }
      const completedPasses = typeof activePassVar === 'number'
        ? Math.max(0, Math.min(arrLen, activePassVar))
        : 0;
      for (let k = arrLen - completedPasses; k < arrLen; k++) {
        if (k >= 0) confirmed.add(k);
      }
      return confirmed;
    }

    if (activeFrame?.passed && sortingMode === 'swap') {
      for (let k = 0; k < arrLen; k++) confirmed.add(k);
    }
    return confirmed;
  };

  // Primary active sorting array metadata for pass/boundary banner
  const primarySortArrayLen = arrayEntries[0]?.[1]?.length || 0;
  const minCandidateIndex =
    isSortingMode && (sortingMode === 'selection' || typeof currentVariables.minIdx === 'number')
      ? (typeof currentVariables.minIdx === 'number' ? currentVariables.minIdx : currentVariables.min_idx)
      : undefined;
  const passNumber = isSortingMode
    ? sortingMode === 'selection'
      ? Math.max(1, (typeof currentVariables.i === 'number' ? currentVariables.i : 0) + 1)
      : Math.max(1, (typeof activePassVar === 'number' ? activePassVar : 0) + 1)
    : null;
  const activeBoundaryLabel = (() => {
    if (!isSortingMode || primarySortArrayLen === 0) return null;
    if (sortingMode === 'swap') return 'Comparing pair [0] & [1]';
    if (sortingMode === 'selection') {
      const start = Math.max(0, Math.min(primarySortArrayLen - 1, currentVariables.i ?? 0));
      return `Unsorted slice [${start} .. ${primarySortArrayLen - 1}]`;
    }
    const rightBound =
      typeof currentVariables.limit === 'number'
        ? Math.max(0, Math.min(primarySortArrayLen - 1, currentVariables.limit))
        : Math.max(0, primarySortArrayLen - 1 - (typeof activePassVar === 'number' ? activePassVar : 0));
    return `Active boundary [0 .. ${rightBound}]`;
  })();
  const primaryConfirmedSorted = getConfirmedSortedIndices(primarySortArrayLen);

  return (
    <div
      className="calm-card array-watch-panel"
      role="region"
      aria-label={isSortingMode ? 'Array and Sorting Watch Panel' : 'Array and Search Watch Panel'}
      data-testid="array-watch-panel"
      style={{
        padding: '0.85rem 1.15rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.65rem',
        borderLeft: '3px solid var(--accent-emerald, #10b981)'
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.5rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.95rem' }}>{isSortingMode ? '📊' : '🔢'}</span>
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.78rem',
              fontWeight: 700,
              letterSpacing: '0.06em',
              color: 'var(--text-secondary)',
              textTransform: 'uppercase'
            }}
          >
            {isSortingMode ? 'Sorting & Array Watch' : 'Array & Search Watch'}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
          {hasTarget && (
            <span
              data-testid="search-target-badge"
              style={{
                fontSize: '0.72rem',
                color: 'var(--accent-purple, #a855f7)',
                backgroundColor: 'rgba(168, 85, 247, 0.15)',
                border: '1px solid rgba(168, 85, 247, 0.3)',
                padding: '0.12rem 0.45rem',
                borderRadius: 'var(--radius-sm)',
                fontFamily: 'var(--font-mono)',
                fontWeight: 700
              }}
            >
              🎯 Target: {targetVal}
            </span>
          )}
          {(comparisons > 0 || hasTarget || isSortingMode) && (
            <span
              data-testid="search-comparisons-count"
              style={{
                fontSize: '0.72rem',
                color: 'var(--accent-cyan, #06b6d4)',
                backgroundColor: 'rgba(6, 182, 212, 0.15)',
                border: '1px solid rgba(6, 182, 212, 0.3)',
                padding: '0.12rem 0.45rem',
                borderRadius: 'var(--radius-sm)',
                fontFamily: 'var(--font-mono)',
                fontWeight: 600
              }}
            >
              {isSortingMode ? '⚖️' : '🔍'} Comparisons: {comparisons}
            </span>
          )}
          {isSortingMode && (
            <span
              data-testid="sorting-swaps-count"
              style={{
                fontSize: '0.72rem',
                color: 'var(--accent-purple, #a855f7)',
                backgroundColor: 'rgba(168, 85, 247, 0.15)',
                border: '1px solid rgba(168, 85, 247, 0.3)',
                padding: '0.12rem 0.45rem',
                borderRadius: 'var(--radius-sm)',
                fontFamily: 'var(--font-mono)',
                fontWeight: 700
              }}
            >
              🔁 Swaps: {swaps}
            </span>
          )}
          {hasArrays && (
            <span
              data-testid="array-watch-count"
              style={{
                fontSize: '0.72rem',
                color: 'var(--text-muted)',
                fontFamily: 'var(--font-mono)'
              }}
            >
              {arrayEntries.length} {arrayEntries.length === 1 ? 'array' : 'arrays'} active
            </span>
          )}
        </div>
      </div>

      {/* Sorting Pass, Boundary, and Confirmed Region Bar */}
      {isSortingMode && primarySortArrayLen > 0 && (
        <div
          data-testid="sorting-status-bar"
          style={{
            fontSize: '0.74rem',
            padding: '0.35rem 0.6rem',
            borderRadius: 'var(--radius-sm)',
            backgroundColor: 'rgba(16, 185, 129, 0.08)',
            border: '1px solid rgba(16, 185, 129, 0.25)',
            color: 'var(--text-secondary)',
            fontFamily: 'var(--font-mono)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.45rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span><strong>Pass {passNumber}</strong></span>
            {activeBoundaryLabel && <span>| {activeBoundaryLabel}</span>}
            {typeof minCandidateIndex === 'number' && minCandidateIndex >= 0 && minCandidateIndex < primarySortArrayLen && (
              <span data-testid="sorting-min-candidate" style={{ color: 'var(--accent-amber, #f59e0b)', fontWeight: 700 }}>
                | Min Candidate: [{minCandidateIndex}]
              </span>
            )}
          </div>
          <span data-testid="sorting-confirmed-region" style={{ color: primaryConfirmedSorted.size > 0 ? '#10b981' : 'var(--text-muted)', fontWeight: 600 }}>
            {primaryConfirmedSorted.size === primarySortArrayLen && primarySortArrayLen > 0
              ? `Confirmed sorted: all [0 .. ${primarySortArrayLen - 1}]`
              : primaryConfirmedSorted.size > 0
              ? `Confirmed sorted: [${Array.from(primaryConfirmedSorted).sort((a, b) => a - b).join(', ')}]`
              : 'Confirmed sorted: none yet'}
          </span>
        </div>
      )}

      {/* Search Found / Not Found Banner */}
      {foundVal !== undefined && (
        <div
          data-testid="search-status-banner"
          role="status"
          aria-live="polite"
          style={{
            fontSize: '0.78rem',
            padding: '0.35rem 0.65rem',
            borderRadius: 'var(--radius-sm)',
            backgroundColor: foundVal >= 0 ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
            border: `1px solid ${foundVal >= 0 ? '#10b981' : '#ef4444'}`,
            color: foundVal >= 0 ? '#10b981' : '#ef4444',
            fontFamily: 'var(--font-mono)',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem'
          }}
        >
          <span>{foundVal >= 0 ? '🎯' : '❌'}</span>
          <span>
            {foundVal >= 0
              ? `Target found at index [${foundVal}]`
              : 'Target not found (-1)'}
          </span>
        </div>
      )}

      {/* Binary Search Window Indicator */}
      {searchBounds && (
        <div
          data-testid="binary-search-window-indicator"
          style={{
            fontSize: '0.75rem',
            padding: '0.3rem 0.6rem',
            borderRadius: 'var(--radius-sm)',
            backgroundColor: 'rgba(99, 102, 241, 0.12)',
            border: '1px solid rgba(99, 102, 241, 0.25)',
            color: 'var(--text-secondary)',
            fontFamily: 'var(--font-mono)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.4rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <span>📏</span>
            <span>
              Search Window: <strong>[{searchBounds.low} .. {searchBounds.high}]</strong>
            </span>
            {searchBounds.mid !== undefined && (
              <span style={{ color: 'var(--accent-amber, #f59e0b)' }}>
                | Midpoint: <strong>[{searchBounds.mid}]</strong>
              </span>
            )}
          </div>
          {searchBounds.low > searchBounds.high && (
            <span style={{ color: '#ef4444', fontWeight: 600 }}>
              (Search window exhausted: low &gt; high)
            </span>
          )}
        </div>
      )}

      {/* Live Comparison Notice */}
      {lastComparison && (
        <div
          data-testid="search-comparison-notice"
          role="status"
          aria-live="polite"
          style={{
            fontSize: '0.78rem',
            padding: '0.35rem 0.65rem',
            borderRadius: 'var(--radius-sm)',
            backgroundColor: 'rgba(59, 130, 246, 0.12)',
            border: '1px solid rgba(59, 130, 246, 0.3)',
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-mono)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem'
          }}
        >
          <span>⚖️</span>
          <span>
            Comparing: <code>{typeof lastComparison.left === 'object' ? JSON.stringify(lastComparison.left) : String(lastComparison.left ?? '')}</code> ({lastComparison.leftVal}) {lastComparison.op} <code>{typeof lastComparison.right === 'object' ? JSON.stringify(lastComparison.right) : String(lastComparison.right ?? '')}</code> ({lastComparison.rightVal}) ➔ <strong>{lastComparison.outcome ? 'TRUE' : 'FALSE'}</strong>
            {isSortingMode && lastComparison.leftCell && lastComparison.rightCell && (
              <span style={{ marginLeft: '0.45rem', color: 'var(--text-secondary)' }}>
                {sortingMode === 'selection'
                  ? lastComparison.outcome
                    ? '— Smaller value found, update minIdx!'
                    : '— Keep current minIdx.'
                  : lastComparison.op === '>'
                  ? lastComparison.outcome
                    ? '— Out of order, swap!'
                    : '— Already in order, no swap.'
                  : lastComparison.op === '<'
                  ? lastComparison.outcome
                    ? '— Needs swap.'
                    : '— Already in order, no swap.'
                  : ''}
              </span>
            )}
          </span>
        </div>
      )}

      {/* Active Swap Explanation Banner */}
      {swapInfo && (
        <div
          data-testid="sorting-swap-notice"
          role="status"
          aria-live="polite"
          style={{
            fontSize: '0.78rem',
            padding: '0.35rem 0.65rem',
            borderRadius: 'var(--radius-sm)',
            backgroundColor: 'rgba(168, 85, 247, 0.14)',
            border: '1px solid rgba(168, 85, 247, 0.35)',
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-mono)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem'
          }}
        >
          <span>⇄</span>
          <span>{swapInfo.explanation}</span>
        </div>
      )}

      {/* Arrays Content */}
      {!hasArrays ? (
        <div
          data-testid="array-watch-empty"
          style={{
            fontSize: '0.82rem',
            color: 'var(--text-muted)',
            fontStyle: 'italic',
            padding: '0.25rem 0'
          }}
        >
          No arrays created yet. Use the <code>create array [name] with [values]</code> block to store items.
        </div>
      ) : (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '0.85rem'
          }}
        >
          {arrayEntries.map(([name, elements]) => {
            const arrLen = elements.length;
            return (
              <div
                key={name}
                data-testid={`array-container-${name}`}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.4rem',
                  padding: '0.55rem 0.75rem',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--bg-secondary, rgba(255, 255, 255, 0.04))',
                  border: '1px solid var(--border-subtle)'
                }}
              >
                {/* Array Info Header */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.82rem'
                  }}
                >
                  <span
                    style={{
                      fontWeight: 700,
                      color: 'var(--accent-emerald, #10b981)'
                    }}
                  >
                    {name}
                  </span>
                  <span
                    style={{
                      fontSize: '0.72rem',
                      color: 'var(--text-muted)',
                      backgroundColor: 'rgba(0, 0, 0, 0.2)',
                      padding: '0.1rem 0.4rem',
                      borderRadius: '3px'
                    }}
                  >
                    length: {arrLen}
                  </span>
                </div>

                {/* Array Cells Row */}
                {arrLen === 0 ? (
                  <div
                    style={{
                      fontSize: '0.78rem',
                      color: 'var(--text-muted)',
                      fontStyle: 'italic'
                    }}
                  >
                    Empty array (length 0)
                  </div>
                ) : (
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '0.4rem',
                      alignItems: 'flex-end'
                    }}
                  >
                    {(() => {
                      const confirmedSet = getConfirmedSortedIndices(arrLen);
                      const minBarVal = Math.min(...elements, 0);
                      const maxBarVal = Math.max(...elements, 0);
                      const barSpan = Math.max(1, maxBarVal - minBarVal);

                      return elements.map((val, idx) => {
                        const isMutated =
                          pulsingMutation?.name === name && pulsingMutation?.index === idx;
                        const isRead =
                          pulsingRead?.name === name && pulsingRead?.index === idx;
                        const isSwapping =
                          (swapInfo?.name === name && (swapInfo.indexA === idx || swapInfo.indexB === idx)) ||
                          (pulsingSwap?.name === name && (pulsingSwap.indexA === idx || pulsingSwap.indexB === idx));
                        const isComparing =
                          isSortingMode &&
                          lastComparison &&
                          ((lastComparison.leftCell?.name === name && lastComparison.leftCell?.index === idx) ||
                            (lastComparison.rightCell?.name === name && lastComparison.rightCell?.index === idx));
                        const isSortedCell = confirmedSet.has(idx);
                        const isMinCandidate = typeof minCandidateIndex === 'number' && minCandidateIndex === idx;
                        const pointers = getPointersForIndex(arrLen, idx);

                        // Check if eliminated in binary search window
                        let isEliminated = false;
                        let eliminationReason = '';
                        if (searchBounds && typeof searchBounds.low === 'number' && typeof searchBounds.high === 'number') {
                          if (idx < searchBounds.low) {
                            isEliminated = true;
                            eliminationReason = `Discarded: index ${idx} < low (${searchBounds.low}). In sorted array, all values here are smaller than target.`;
                          } else if (idx > searchBounds.high) {
                            isEliminated = true;
                            eliminationReason = `Discarded: index ${idx} > high (${searchBounds.high}). In sorted array, all values here are larger than target.`;
                          }
                        }

                        // Check binary search bounds markers
                        const isLow = searchBounds && searchBounds.low === idx;
                        const isMid = searchBounds && searchBounds.mid === idx;
                        const isHigh = searchBounds && searchBounds.high === idx;

                        const barHeightPct = Math.round(18 + ((val - minBarVal) / barSpan) * 82);
                        const swapTransform =
                          isSwapping && swapInfo?.swapped && !prefersReducedMotion
                            ? idx === swapInfo.indexA
                              ? 'translateY(-3px)'
                              : 'translateY(-3px)'
                            : 'none';

                        return (
                          <div
                            key={idx}
                            data-testid={`array-cell-${name}-${idx}`}
                            title={isEliminated ? eliminationReason : `Index ${idx}: ${val}`}
                            style={{
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              gap: '0.2rem',
                              opacity: isEliminated ? 0.38 : 1,
                              filter: isEliminated ? 'grayscale(70%)' : 'none',
                              transform: swapTransform,
                              transition: prefersReducedMotion ? 'none' : 'opacity 0.25s ease, filter 0.25s ease, transform 0.2s ease'
                            }}
                          >
                            {/* Magnitude Bar for Sorting Mode (supports negatives & duplicates) */}
                            {isSortingMode && (
                              <div
                                style={{
                                  width: '2.2rem',
                                  height: '42px',
                                  display: 'flex',
                                  alignItems: 'flex-end',
                                  justifyContent: 'center',
                                  padding: '2px',
                                  backgroundColor: 'rgba(0, 0, 0, 0.16)',
                                  borderRadius: '3px'
                                }}
                              >
                                <div
                                  data-testid={`sort-bar-${name}-${idx}`}
                                  style={{
                                    width: '72%',
                                    height: `${barHeightPct}%`,
                                    borderRadius: '2px',
                                    backgroundColor: isSwapping
                                      ? '#a855f7'
                                      : isComparing
                                      ? '#38bdf8'
                                      : isSortedCell
                                      ? '#10b981'
                                      : val < 0
                                      ? '#f43f5e'
                                      : '#06b6d4',
                                    transition: prefersReducedMotion ? 'none' : 'height 0.2s ease, background-color 0.2s ease'
                                  }}
                                />
                              </div>
                            )}

                            {/* Zero-based Index Header */}
                            <span
                              style={{
                                fontSize: '0.68rem',
                                fontFamily: 'var(--font-mono)',
                                color: 'var(--text-muted)',
                                fontWeight: 600
                              }}
                            >
                              [{idx}]
                            </span>

                            {/* Cell Value Box */}
                            <div
                              style={{
                                minWidth: '2.2rem',
                                height: '2rem',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                padding: '0.2rem 0.45rem',
                                borderRadius: 'var(--radius-sm)',
                                backgroundColor: isSwapping
                                  ? 'rgba(168, 85, 247, 0.3)'
                                  : isMutated
                                  ? 'rgba(16, 185, 129, 0.3)'
                                  : isComparing
                                  ? 'rgba(56, 189, 248, 0.28)'
                                  : isRead
                                  ? 'rgba(245, 158, 11, 0.3)'
                                  : isSortedCell
                                  ? 'rgba(16, 185, 129, 0.16)'
                                  : 'rgba(0, 0, 0, 0.25)',
                                border: isSwapping
                                  ? '2px solid #a855f7'
                                  : isMutated
                                  ? '2px solid var(--accent-emerald, #10b981)'
                                  : isComparing
                                  ? '2px solid #38bdf8'
                                  : isRead
                                  ? '2px solid #f59e0b'
                                  : isSortedCell
                                  ? '1px solid #10b981'
                                  : isEliminated
                                  ? '1px dashed rgba(255, 255, 255, 0.15)'
                                  : '1px solid var(--border-subtle)',
                                boxShadow: isSwapping
                                  ? '0 0 10px rgba(168, 85, 247, 0.4)'
                                  : isMutated
                                  ? '0 0 10px rgba(16, 185, 129, 0.4)'
                                  : isComparing
                                  ? '0 0 8px rgba(56, 189, 248, 0.35)'
                                  : isRead
                                  ? '0 0 10px rgba(245, 158, 11, 0.4)'
                                  : 'none',
                                color: 'var(--text-primary)',
                                fontFamily: 'var(--font-mono)',
                                fontSize: '0.88rem',
                                fontWeight: 700,
                                textDecoration: isEliminated ? 'line-through' : 'none',
                                transition: prefersReducedMotion ? 'none' : 'all 0.2s ease'
                              }}
                            >
                              {val}
                            </div>

                            {/* Sorting State Badges */}
                            {(isSwapping || isComparing || isMinCandidate || isSortedCell) && (
                              <div
                                style={{
                                  display: 'flex',
                                  gap: '0.15rem',
                                  fontSize: '0.58rem',
                                  fontFamily: 'var(--font-mono)',
                                  fontWeight: 800,
                                  flexWrap: 'wrap',
                                  justifyContent: 'center'
                                }}
                              >
                                {isSwapping && (
                                  <span data-testid={`cell-swapped-${name}-${idx}`} style={{ color: '#e9d5ff', backgroundColor: 'rgba(168, 85, 247, 0.35)', padding: '0.04rem 0.22rem', borderRadius: '2px' }}>
                                    ⇄ SWAP
                                  </span>
                                )}
                                {isComparing && !isSwapping && (
                                  <span data-testid={`cell-comparing-${name}-${idx}`} style={{ color: '#bae6fd', backgroundColor: 'rgba(56, 189, 248, 0.25)', padding: '0.04rem 0.22rem', borderRadius: '2px' }}>
                                    CMP
                                  </span>
                                )}
                                {isMinCandidate && (
                                  <span data-testid={`cell-min-${name}-${idx}`} style={{ color: '#fde68a', backgroundColor: 'rgba(245, 158, 11, 0.28)', padding: '0.04rem 0.22rem', borderRadius: '2px' }}>
                                    MIN
                                  </span>
                                )}
                                {isSortedCell && (
                                  <span data-testid={`cell-sorted-${name}-${idx}`} style={{ color: '#6ee7b7', backgroundColor: 'rgba(16, 185, 129, 0.25)', padding: '0.04rem 0.22rem', borderRadius: '2px' }}>
                                    ✓
                                  </span>
                                )}
                              </div>
                            )}

                            {/* Search Boundary Badges */}
                            {(isLow || isMid || isHigh) && (
                              <div
                                data-testid={`search-bound-${name}-${idx}`}
                                style={{
                                  display: 'flex',
                                  gap: '0.15rem',
                                  fontSize: '0.6rem',
                                  fontFamily: 'var(--font-mono)',
                                  fontWeight: 800
                                }}
                              >
                                {isLow && (
                                  <span style={{ color: 'var(--accent-cyan, #06b6d4)', backgroundColor: 'rgba(6, 182, 212, 0.2)', padding: '0.05rem 0.25rem', borderRadius: '2px' }}>
                                    LOW
                                  </span>
                                )}
                                {isMid && (
                                  <span style={{ color: 'var(--accent-amber, #f59e0b)', backgroundColor: 'rgba(245, 158, 11, 0.2)', padding: '0.05rem 0.25rem', borderRadius: '2px' }}>
                                    MID
                                  </span>
                                )}
                                {isHigh && (
                                  <span style={{ color: 'var(--accent-purple, #a855f7)', backgroundColor: 'rgba(168, 85, 247, 0.2)', padding: '0.05rem 0.25rem', borderRadius: '2px' }}>
                                    HIGH
                                  </span>
                                )}
                              </div>
                            )}

                            {/* Traversal Pointer Indicator (e.g. ▲ i) */}
                            {pointers.length > 0 && (
                              <div
                                data-testid={`array-pointer-${name}-${idx}`}
                                style={{
                                  fontSize: '0.68rem',
                                  fontFamily: 'var(--font-mono)',
                                  color: 'var(--accent-cyan, #06b6d4)',
                                  fontWeight: 700,
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '0.15rem'
                                }}
                              >
                                <span>▲</span>
                                <span>{pointers.join(', ')}</span>
                              </div>
                            )}

                            {/* Discarded label for eliminated cells */}
                            {isEliminated && (
                              <span
                                data-testid={`cell-eliminated-${name}-${idx}`}
                                style={{
                                  fontSize: '0.55rem',
                                  fontFamily: 'var(--font-mono)',
                                  color: 'var(--text-muted)'
                                }}
                              >
                                discarded
                              </span>
                            )}
                          </div>
                        );
                      });
                    })()}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Live Array Mutation Notice */}
      {mutation && (
        <div
          data-testid="array-mutation-notice"
          style={{
            fontSize: '0.78rem',
            padding: '0.35rem 0.65rem',
            borderRadius: 'var(--radius-sm)',
            backgroundColor: 'rgba(16, 185, 129, 0.12)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-mono)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem'
          }}
        >
          <span>⚡</span>
          <span>{mutation.explanation || `Updated ${mutation.name}[${mutation.index}] to ${mutation.val}`}</span>
        </div>
      )}

      {/* Live Array Read Notice */}
      {read && (
        <div
          data-testid="array-read-notice"
          style={{
            fontSize: '0.78rem',
            padding: '0.35rem 0.65rem',
            borderRadius: 'var(--radius-sm)',
            backgroundColor: 'rgba(245, 158, 11, 0.12)',
            border: '1px solid rgba(245, 158, 11, 0.3)',
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-mono)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem'
          }}
        >
          <span>👁️</span>
          <span>Read {read.name}[{read.index}] = {read.value}</span>
        </div>
      )}

      {/* Educational Footnote */}
      <div
        data-testid="array-watch-footnote"
        style={{
          fontSize: '0.72rem',
          color: 'var(--text-muted)',
          borderTop: '1px dashed var(--border-subtle)',
          paddingTop: '0.45rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.35rem'
        }}
      >
        <span>💡</span>
        <span>
          <strong>{searchBounds ? 'Binary Search: ' : isSortingMode ? 'Sorting Logic: ' : 'Zero-Based Indexing: '}</strong>
          {searchBounds
            ? 'Compare middle element (mid); discard the half where target cannot exist in sorted order.'
            : isSortingMode
            ? sortingMode === 'selection'
              ? 'Scan unsorted cells to find the smallest value (minIdx), then swap it into position i once per pass.'
              : 'Compare adjacent cells left-to-right and swap any out-of-order pair so the largest unsorted value moves into its sorted boundary.'
            : <>First cell is <code>[0]</code>, second is <code>[1]</code>, up to <code>[length - 1]</code>.</>}
        </span>
      </div>
    </div>
  );
}

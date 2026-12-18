/**
 * Evaluate one trial. V and T are overlapping subsets of C, not a partition.
 * @param {string[]} counts Whole-number strings in the order N, C, V, T.
 * @param {string} blocker 'yes' or 'no', anything else is unresolved.
 */
export function checkPilot(counts, blocker) {
  if (blocker === 'yes') return 'Pause. Resolve the problem privately before another trial.';
  if (
    counts.length !== 4 ||
    counts.some((s) => !/^\d+$/.test(s.trim()) || !Number.isSafeInteger(Number(s)))
  ) {
    return 'Enter four whole numbers, using zero only for a known count of none.';
  }
  const [n, c, v, t] = counts.map(Number);
  if (c > n || v > c || t > c)
    return 'Check the counts. C cannot exceed N. V and T cannot exceed C.';
  if (!n) return 'Unassessed. Nobody opted in and started.';
  if (blocker !== 'no') return 'Unassessed. Check for a serious problem first.';
  // Equivalent to ceil(4N / 5), without a floating-point rounding boundary.
  const target = n - Math.floor(n / 5);
  const summary = `Checked ${c}/${n} · Verified ${v}/${n} · In time ${t}/${n}. Each target needs ${target}.`;
  if (v >= target && t >= target) return `Both targets met for this trial only. ${summary}`;
  const missed = [v < target && 'verification', t < target && 'timing']
    .filter(Boolean)
    .join(' and ');
  return `Review ${missed} before repeating. ${summary}`;
}

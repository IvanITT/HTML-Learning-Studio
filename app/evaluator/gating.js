/**
 * Solution gating.
 *
 * The reference solution is not a substitute for the first attempt. It is
 * unlocked after the learner submits at least one attempt, or after they have
 * revealed every progressive hint. Revealing the solution remains an explicit
 * action and is recorded honestly in progress.
 */

export const SOLUTION_GATE_ATTEMPTS = 1;

export function canRevealSolution(record, hintsShown = 0, hintsTotal = 0) {
  if (record?.solutionRevealed) return true;
  if ((record?.attempts ?? 0) >= SOLUTION_GATE_ATTEMPTS) return true;
  return hintsTotal > 0 && hintsShown >= hintsTotal;
}

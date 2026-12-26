// Collect positions without coercing or normalizing a specimen identifier.
function indexPositions(values, source, invalid) {
  const positions = new Map();
  for (let index = 0; index < values.length; index++) {
    const id = Object.hasOwn(values, index) ? values[index] : undefined;
    const position = index + 1;
    const code = typeof id !== "string" ? "NON_STRING_ID"
      : id.trim().length === 0 ? "BLANK_ID" : null;
    if (code !== null) {
      invalid.push({ source, position, code });
      continue;
    }
    const prior = positions.get(id);
    if (prior) prior.push(position);
    else positions.set(id, [position]);
  }
  return positions;
}

/** Compare exact string IDs without marking anything as returned. */
export function reconcile(expected, scans) {
  if (!Array.isArray(expected)) throw new TypeError("expected must be an array");
  if (!Array.isArray(scans)) throw new TypeError("scans must be an array");
  const matched = [], missing = [], duplicates = [], unexpected = [], invalid = [];
  const plan = indexPositions(expected, "expected", invalid);
  const read = indexPositions(scans, "scans", invalid);
  for (const [id, positions] of plan) {
    const hits = read.get(id) ?? [];
    const firstPosition = positions[0];
    if (positions.length > 1) {
      // No way to distinguish repeated paperwork from two genuinely different specimens.
      duplicates.push({ kind: "duplicate-expected", id, firstPosition,
        repeatPositions: positions.slice(1), scanPositions: hits.slice(), status: "review" });
    } else if (hits.length === 0) {
      missing.push({ id, expectedPosition: firstPosition });
    } else {
      matched.push({ id, expectedPosition: firstPosition, scanPosition: hits[0] });
    }
  }
  // Walk the original sequence so interleaved re-scans stay in reader order.
  for (let i = 0; i < scans.length; i++) {
    if (!Object.hasOwn(scans, i)) continue;
    const id = scans[i];
    const hits = read.get(id);
    if (!hits) continue;
    const position = i + 1;
    const firstPosition = hits[0];
    const plannedCount = plan.get(id)?.length ?? 0;
    if (position === firstPosition) {
      if (plannedCount === 0) unexpected.push({ id, scanPosition: position });
    } else {
      const classification = plannedCount === 0 ? "unexpected"
        : plannedCount === 1 ? "matched" : "ambiguous";
      duplicates.push({ kind: "duplicate-scan", id, firstPosition, repeatPosition: position, classification });
    }
  }
  return { matched, missing, duplicates, unexpected, invalid };
}

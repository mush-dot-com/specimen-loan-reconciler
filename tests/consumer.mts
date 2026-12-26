import { reconcile, type Reconciliation, type DuplicateExpected, type DuplicateScan } from "specimen-loan-reconciler";
const expected: readonly string[] = ["01", "1"];
const scanned: readonly unknown[] = ["01", {invalid: true}];
const r: Reconciliation = reconcile(expected, scanned);
for (const item of r.duplicates) {
  if (item.kind === "duplicate-expected") {
    const checked: DuplicateExpected = item; checked.scanPositions.map(n => n.toFixed());
  } else {
    const checked: DuplicateScan = item; checked.repeatPosition.toFixed();
  }
}
for (const item of r.invalid) { const at: number = item.position; void at; }
// @ts-expect-error A string is not a scan list.
reconcile(expected, "01");

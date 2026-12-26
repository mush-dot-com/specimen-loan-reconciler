import assert from "node:assert/strict";
import { reconcile } from "specimen-loan-reconciler";

const planned = ["DEMO-001", "DEMO-002"];
const scanned = ["DEMO-001", "DEMO-001", "DEMO-003", "DEMO-003"];
const preview = reconcile(planned, scanned);
assert.equal(preview.matched[0].id, "DEMO-001");
assert.equal(preview.missing[0].id, "DEMO-002");
assert.equal(preview.unexpected[0].scanPosition, 3);
assert.deepEqual(preview.duplicates.map(row => row.repeatPosition), [2, 4]);
console.log(JSON.stringify(preview, null, 2));

export interface Matched { id: string; expectedPosition: number; scanPosition: number }
export interface Missing { id: string; expectedPosition: number }
export interface Unexpected { id: string; scanPosition: number }
export interface DuplicateExpected {
  kind: "duplicate-expected"; id: string; firstPosition: number;
  repeatPositions: number[]; scanPositions: number[]; status: "review";
}
export interface DuplicateScan {
  kind: "duplicate-scan"; id: string; firstPosition: number; repeatPosition: number;
  classification: "matched" | "unexpected" | "ambiguous";
}
export interface Invalid {
  source: "expected" | "scans"; position: number; code: "NON_STRING_ID" | "BLANK_ID";
}
export interface Reconciliation {
  matched: Matched[]; missing: Missing[]; duplicates: (DuplicateExpected | DuplicateScan)[];
  unexpected: Unexpected[]; invalid: Invalid[];
}
/** Inputs may be untrusted. Non-string or blank entries are reported, not coerced. Positions start at 1. */
export function reconcile(expected: readonly unknown[], scans: readonly unknown[]): Reconciliation;

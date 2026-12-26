import test from "node:test";
import assert from "node:assert/strict";
import { reconcile } from "specimen-loan-reconciler";

const empty = () => ({matched:[], missing:[], duplicates:[], unexpected:[], invalid:[]});

test("A,B versus A,A,C: four independent findings", () => {
  assert.deepEqual(reconcile(["A","B"],["A","A","C"]), {
    matched:[{id:"A",expectedPosition:1,scanPosition:1}], missing:[{id:"B",expectedPosition:2}],
    duplicates:[{kind:"duplicate-scan",id:"A",firstPosition:1,repeatPosition:2,classification:"matched"}],
    unexpected:[{id:"C",scanPosition:3}], invalid:[] });
});
test("repeat of an unexpected ID does not erase its first sighting", () => {
  const r = reconcile([],["C","C","C"]);
  assert.deepEqual(r.unexpected,[{id:"C",scanPosition:1}]);
  assert.deepEqual(r.duplicates,[2,3].map(repeatPosition =>
    ({kind:"duplicate-scan",id:"C",firstPosition:1,repeatPosition,classification:"unexpected"})));
});
test("duplicate plan is held for review, with all expected and scan positions", () => {
  const r = reconcile(["X","Y","X","X"],["X","X","Y"]);
  assert.deepEqual(r.duplicates, [
    {kind:"duplicate-expected",id:"X",firstPosition:1,repeatPositions:[3,4],scanPositions:[1,2],status:"review"},
    {kind:"duplicate-scan",id:"X",firstPosition:1,repeatPosition:2,classification:"ambiguous"}]);
  assert.deepEqual(r.matched,[{id:"Y",expectedPosition:2,scanPosition:3}]);
  assert.deepEqual(r.unexpected,[]); assert.deepEqual(r.missing,[]);
});
test("unscanned duplicate plan still exposes all expected positions", () => {
  const r=reconcile(["X","X"],[]);
  assert.deepEqual(r.duplicates,[{kind:"duplicate-expected",id:"X",firstPosition:1,
    repeatPositions:[2],scanPositions:[],status:"review"}]);
  assert.deepEqual(r.missing,[]);
});
test("leading zeros are not erased", () => {
  const r = reconcile(["01","1"],["1"]);
  assert.deepEqual(r.missing,[{id:"01",expectedPosition:1}]);
  assert.deepEqual(r.matched,[{id:"1",expectedPosition:2,scanPosition:1}]);
});
test("both lists empty", () => assert.deepEqual(reconcile([],[]),empty()));
test("all planned items missing", () => assert.deepEqual(reconcile(["A","B"],[]),{
  ...empty(),missing:[{id:"A",expectedPosition:1},{id:"B",expectedPosition:2}]}));
test("all matched, output in expected order", () => assert.deepEqual(reconcile(["B","A"],["A","B"]),{
  ...empty(),matched:[{id:"B",expectedPosition:1,scanPosition:2},{id:"A",expectedPosition:2,scanPosition:1}]}));
test("blank, non-string, sparse rows retain position; valid data survives", () => {
  const r = reconcile([""," \t　",7,,"X"],[null,"X",{},false]);
  assert.deepEqual(r.invalid,[
    {source:"expected",position:1,code:"BLANK_ID"},{source:"expected",position:2,code:"BLANK_ID"},
    {source:"expected",position:3,code:"NON_STRING_ID"},{source:"expected",position:4,code:"NON_STRING_ID"},
    {source:"scans",position:1,code:"NON_STRING_ID"},{source:"scans",position:3,code:"NON_STRING_ID"},
    {source:"scans",position:4,code:"NON_STRING_ID"}]);
  assert.deepEqual(r.matched,[{id:"X",expectedPosition:5,scanPosition:2}]);
});
test("nonblank IDs keep their original spaces and case", () => {
  const r=reconcile([" A ","a"],["A"," A "]);
  assert.deepEqual(r.matched,[{id:" A ",expectedPosition:1,scanPosition:2}]);
  assert.equal(r.unexpected[0].id,"A"); assert.equal(r.missing[0].id,"a");
});
test("Unicode spelling is not normalized; supplementary characters are valid", () => {
  const r=reconcile(["é","標本🪲"],["e\u0301","標本🪲"]);
  assert.equal(r.missing[0].id,"é"); assert.equal(r.unexpected[0].id,"e\u0301");
  assert.equal(r.matched[0].id,"標本🪲");
});
test("prototype-like string IDs are ordinary values", () => {
  const ids=["__proto__","constructor","toString"];
  assert.deepEqual(reconcile(ids,ids).matched.map(row=>row.id),ids);
});
test("interleaved repeats follow scan order, not grouping order", () => {
  assert.deepEqual(reconcile([],["A","B","B","A"]).duplicates.map(row=>[row.id,row.firstPosition,row.repeatPosition]),
    [["B",2,3],["A",1,4]]);
});
test("non-array arguments throw TypeError", () => {
  for(const v of [null, "A", {}, new Set(["A"]), undefined]) {
    assert.throws(()=>reconcile(v,[]),TypeError); assert.throws(()=>reconcile([],v),TypeError);
  }
});
test("immutable inputs, deterministic independent outputs", () => {
  const e=Object.freeze(["A","A","B"]); const s=Object.freeze(["A","B"]);
  const first=reconcile(e,s), second=reconcile(e,s);
  assert.deepEqual(first,second); first.duplicates[0].scanPositions.push(99);
  assert.deepEqual(reconcile(e,s),second); assert.deepEqual(e,["A","A","B"]); assert.deepEqual(s,["A","B"]);
});
test("multi-box returns reconciled independently preserve cross-box misplacements and rescans", () => {
  const boxA = reconcile(["DEMO-001","DEMO-003"],["DEMO-002","DEMO-003","DEMO-002"]);
  const boxB = reconcile(["DEMO-002","DEMO-004"],["DEMO-001","DEMO-004"]);
  assert.deepEqual(boxA.matched,[{id:"DEMO-003",expectedPosition:2,scanPosition:2}]);
  assert.deepEqual(boxA.missing,[{id:"DEMO-001",expectedPosition:1}]);
  assert.deepEqual(boxA.unexpected,[{id:"DEMO-002",scanPosition:1}]);
  assert.deepEqual(boxA.duplicates,[{kind:"duplicate-scan",id:"DEMO-002",firstPosition:1,repeatPosition:3,classification:"unexpected"}]);
  assert.deepEqual(boxB.matched,[{id:"DEMO-004",expectedPosition:2,scanPosition:2}]);
  assert.deepEqual(boxB.missing,[{id:"DEMO-002",expectedPosition:1}]);
  assert.deepEqual(boxB.unexpected,[{id:"DEMO-001",scanPosition:1}]);
  assert.deepEqual(boxB.duplicates,[]);
});
test("repeated unexpected ID and repeated duplicate-expected ID classify all repeats accurately", () => {
  const r = reconcile(["D1","D1"],["D1","D1","D1","U1","U1","U1"]);
  assert.deepEqual(r.unexpected,[{id:"U1",scanPosition:4}]);
  assert.deepEqual(r.duplicates,[
    {kind:"duplicate-expected",id:"D1",firstPosition:1,repeatPositions:[2],scanPositions:[1,2,3],status:"review"},
    {kind:"duplicate-scan",id:"D1",firstPosition:1,repeatPosition:2,classification:"ambiguous"},
    {kind:"duplicate-scan",id:"D1",firstPosition:1,repeatPosition:3,classification:"ambiguous"},
    {kind:"duplicate-scan",id:"U1",firstPosition:4,repeatPosition:5,classification:"unexpected"},
    {kind:"duplicate-scan",id:"U1",firstPosition:4,repeatPosition:6,classification:"unexpected"},
  ]);
});
test("scale sanity: 10,000 expected and 10,000 scans reconcile deterministically", () => {
  const expected = Array.from({length:10000},(_,i)=>`SPEC-${String(i).padStart(5,"0")}`);
  const scans = [...expected].reverse();
  const r = reconcile(expected, scans);
  assert.equal(r.matched.length,10000);
  assert.equal(r.missing.length,0);
  assert.equal(r.duplicates.length,0);
  assert.equal(r.unexpected.length,0);
  assert.equal(r.invalid.length,0);
  assert.equal(r.matched[0].id,"SPEC-00000");
  assert.equal(r.matched[0].scanPosition,10000);
});

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const catalogue = () => JSON.parse(read('data.json'));
const ac = 'applied-computing';

function planner(data = catalogue()) {
  const context = {};
  context.window = context;
  vm.createContext(context);
  vm.runInContext(read('planner.js'), context);
  context.CSMPlanner.setData(data);
  return context.CSMPlanner;
}

function grant(P, plan, trimester, id, units = P.courseUnits(P.courseById(id))) {
  P.setRplSelections(plan, trimester, [{ courseId: id, unitIds: units.map((u) => u.id) }]);
}

test('all current catalogues pass validation and embedded data matches JSON', () => {
  const data = catalogue();
  const P = planner(data);
  const window = {};
  vm.runInNewContext(read('data-embed.js'), { window });
  assert.deepEqual(JSON.parse(JSON.stringify(window.__CSM_PROGRAMME_DATA__)), data);
  for (const id of Object.keys(data.programs)) {
    P.applyProgram(id);
    assert.equal(P.getData().totalCredits, data.programs[id].totalCredits);
  }
  assert.throws(() => P.applyProgram('constructor'), /Unknown programme/);
});

test('malformed credit values, inconsistent unit totals and non-local banners are rejected', () => {
  for (const change of [
    (p) => { p.totalCredits = '180'; },
    (p) => { p.courses[0].modules[0].credits += 1; },
    (p) => { p.bannerImage = '../banner.jpg'; },
  ]) {
    const data = catalogue();
    change(data.programs[ac]);
    assert.throws(() => planner(data), /Invalid programme catalogue/);
  }
});

test('duplicate structured awards are canonicalized at the earliest trimester', () => {
  const P = planner();
  const plan = P.emptyPlan();
  const course = P.courseById('dlc');
  const [unit] = P.courseUnits(course);
  plan.rplSelections[0] = [
    { courseId: course.id, unitIds: [unit.id, unit.id, 'unknown-unit'] },
    { courseId: course.id, unitIds: [unit.id] },
  ];
  plan.rplSelections[2] = [{ courseId: course.id, unitIds: [unit.id] }];
  assert.equal(P.totalRplCredits(plan), unit.credits);
  assert.equal(P.courseRplCredits(plan, course.id), unit.credits);
  assert.equal(P.creditBreakdown(plan).total, unit.credits);
  assert.equal(P.cumulativeCredits(plan, 'sep', 3), unit.credits);
  assert.equal(P.rplCreditsAt(plan, 3), 0);
  assert.equal(P.rplUnitAwardTrimesters(plan, 3).get(course.id).get(unit.id), 1);
});

test('picker saves do not move an existing award; removing it frees it for reassignment', () => {
  const P = planner();
  const plan = P.emptyPlan();
  const [unit] = P.courseUnits(P.courseById('dlc'));
  grant(P, plan, 3, 'dlc', [unit]);
  grant(P, plan, 1, 'dlc', [unit]);
  assert.equal(P.rplCreditsAt(plan, 1), 0);
  assert.equal(P.rplCreditsAt(plan, 3), unit.credits);
  P.setRplSelections(plan, 3, []);
  grant(P, plan, 1, 'dlc', [unit]);
  assert.equal(P.rplCreditsAt(plan, 1), unit.credits);
  assert.equal(P.rplCreditsAt(plan, 3), 0);
});

test('distinct awards across terms count toward prerequisites only after completion', () => {
  const P = planner();
  const plan = P.emptyPlan();
  const [unit, ...rest] = P.courseUnits(P.courseById('dlc'));
  P.setRplSelections(plan, 1, ['ethical', 'isma'].map((id) => ({
    courseId: id,
    unitIds: P.courseUnits(P.courseById(id)).map((item) => item.id),
  })));
  grant(P, plan, 2, 'dlc', [unit]);
  grant(P, plan, 3, 'dlc', [unit]);
  assert.equal(P.riweStartTrimesters(plan, 'sep').length, 0);
  grant(P, plan, 4, 'dlc', rest);
  assert.equal(P.riweStartTrimesters(plan, 'sep')[0], 5);
  assert.equal(P.uniqueMcIds(plan).size, 3);
  assert.equal(P.creditBreakdown(plan).mc, 54);
  assert.equal(P.cumulativeCredits(plan, 'sep', 4), 54);
});

test('legacy named credits retain their course and do not duplicate a passed attempt', () => {
  const P = planner();
  const plan = P.emptyPlan();
  plan.rplMc[0] = 'dlc';
  plan.rplCredits[0] = 18;
  plan.mc[3] = 'dlc';
  assert.equal(P.creditBreakdown(plan).total, 18);
  assert.equal(P.cumulativeCredits(plan, 'sep', 4), 18);
  assert.equal(P.uniqueMcIds(plan).size, 1);
});

test('CSP uses external scripts only and exported plans disable scripting', () => {
  const html = read('index.html');
  assert.match(html, /http-equiv="Content-Security-Policy"[^>]+script-src 'self'/);
  assert.doesNotMatch(html, /<script(?:\s[^>]*?)?>\s*[^<\s]/i);
  const scripts = [...html.matchAll(/<script src="([^"?]+)[^"]*"[^>]*><\/script>/g)];
  assert.deepEqual(scripts.map(([, file]) => file), ['boot.js', 'data-embed.js', 'planner.js', 'app.js']);
  for (const [, file] of scripts) new vm.Script(read(file), { filename: file });
  assert.match(read('app.js'), /http-equiv="Content-Security-Policy" content="default-src 'none';/);
});

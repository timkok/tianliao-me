import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('Homicide denominators and group totals, 2021–2025', () => {
  const raw = readFileSync('public/research/homicide/data.js', 'utf8');
  const data = JSON.parse(raw.trim().slice('const DATA='.length, -1));
  const total = (rows, column = 4) => rows.reduce((n, r) => n + r[column], 0);
  const strangers = rows => rows.filter(row => row[3] === 1);
  assert.equal(total(data.us), 26152);
  assert.equal(total(strangers(data.us)), 3295);
  assert.equal(total(data.ny), 2008);
  assert.equal(total(data.ny.filter(row => row[1] < 5)), 1506);
  assert.equal(total(data.inc, 0), 1940);
  assert.equal(total(data.inc, 1), 1446);
  assert.equal(total(strangers(data.ny)), 206);
  data.byyear.forEach((row, i) => assert.equal(row.reduce((x, y) => x + y), data.inc[i][1]));
  assert.deepEqual(data.checks, [[1607,32,37.16,0.9501],[119,13,12.86,0.5755]]);
});

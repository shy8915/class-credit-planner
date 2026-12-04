import fs from 'node:fs';import ts from 'typescript';import assert from 'node:assert/strict';
let src=fs.readFileSync('app/calendar-view.tsx','utf8').split('export default function')[0].replace(/^import .*$/gm,'').replaceAll('export ','');
const js=ts.transpile(src,{target:ts.ScriptTarget.ES2022});const {weekDates}=new Function(js+';return {weekDates}')();
assert.deepEqual(weekDates('2026-11-01'),['2026-10-26','2026-10-27','2026-10-28','2026-10-29','2026-10-30','2026-10-31','2026-11-01']);
assert.equal(weekDates('2027-01-01')[0],'2026-12-28');
console.log('PASS: cross-month and cross-year week dates');

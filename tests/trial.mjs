import fs from 'node:fs';
import ts from 'typescript';
import assert from 'node:assert/strict';

function compile(file, names) {
 const source=fs.readFileSync(file,'utf8').replaceAll('export ','');
 return new Function(ts.transpile(source,{target:ts.ScriptTarget.ES2022})+';return {'+names+'}')();
}
const source=fs.readFileSync('app/family-app.tsx','utf8').split('const dayNames=')[1].split('export default function')[0];
const {occurrences}=new Function(ts.transpile('const dayNames='+source,{target:ts.ScriptTarget.ES2022})+';return {occurrences}')();
const {paymentMarks}=compile('app/payment-marks.ts','paymentMarks');
const {applyDefaultAttendance}=compile('app/auto-attendance.ts','applyDefaultAttendance');
const course={id:'test-trial',child:'하준',name:'체험교실',kind:'trial',start:'2026-11-17',end:'',days:[2],time:'',mode:'일정만'};
const data={classes:[course],payments:[],records:{},history:[],attendanceDefaultsApplied:true};
const sessions=occurrences(data,'2026-11');
assert.equal(sessions.length,1);
assert.equal(sessions[0].date,'2026-11-17');
assert.equal(occurrences(data,'2026-12').length,0);
assert.equal(paymentMarks({...data,payments:[{classId:course.id,count:12}]},course).size,0);
assert.equal(applyDefaultAttendance(data,new Date('2026-11-30T13:00:00Z')),data);
console.log('PASS: once-only trial, optional time, no prepaid allocation and manual attendance');

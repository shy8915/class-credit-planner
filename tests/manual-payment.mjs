import fs from 'node:fs';import ts from 'typescript';import assert from 'node:assert/strict';
const src=fs.readFileSync('app/payment-marks.ts','utf8').replaceAll('export ','');const {paymentMarks}=new Function(ts.transpile(src,{target:ts.ScriptTarget.ES2022})+';return {paymentMarks}')();
const c={id:'c',child:'하준',name:'영어 회화',start:'2026-09-30',days:[3],time:'16:30',paidUntilDate:'2026-11-30'};
const d={classes:[c],payments:[{classId:'c',count:12,coverageStart:'2026-09-30'}],records:{'c@2026-10-14':{status:'결석·이월'}}};let k=paymentMarks(d,c);
assert(k.has('c@2026-11-25'));assert(!k.has('c@2026-12-02'));assert(!k.has('c@2026-10-14'));
d.records['c@2026-12-02']={paymentMark:'결제됨 (직접 체크)'};d.records['c@2026-11-25']={paymentMark:'미결제 (체크 해제)'};k=paymentMarks(d,c);assert(k.has('c@2026-12-02'));assert(!k.has('c@2026-11-25'));
d.records['c@2026-10-14'].paymentMark='결제됨 (직접 체크)';assert(!paymentMarks(d,c).has('c@2026-10-14'),'rollover remains gray');
delete c.paidUntilDate;d.records={};k=paymentMarks(d,c);assert(k.has('c@2026-12-16'));assert.equal(k.size,12);
console.log('PASS: manual cutoff, individual paid/unpaid override, carryover gray precedence, clearing cutoff restores automatic allocation');

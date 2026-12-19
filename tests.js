/* CaseBrief core tests — run: node tests.js
   Extracts the pure core script from index.html and asserts behaviour,
   including the two false-flag cases from external review. */
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const coreMatch = html.match(/<script>\n\/\* =+ CORE ANALYSIS[\s\S]*?<\/script>/);
assert(coreMatch, 'core script block found');
const coreSrc = coreMatch[0].replace(/^<script>\n/, '').replace(/<\/script>$/, '');
const mod = { exports: {} };
new Function('module', 'exports', coreSrc)(mod, mod.exports);
const { analyse, evidenceGaps, clarificationQueue, checklist, registerSource, getSource, resetSources, sha256 } = mod.exports;

const STATEMENT =
`My name is Anita Desai. On 1 December 2026, Mr. Rohan Sharma took a friendly loan from me and signed an agreement at my home. `+
`I gave him ₹50,000 in cash. He promised to return it within one month. `+
`On 5 December 2026, I met him for the repayment meeting near MG Road, Bengaluru to ask for the money back. At that meeting he arrived in his car, number KA-05-MN-4321, and refused to pay. `+
`He also threatened me and drove away. I want to file a money recovery case against Mr. Rohan Sharma.`;

const DOCS = [
 {title:'Loan Agreement (signed copy)',
  text:`Friendly Loan Agreement dated 1 December 2026 between Anita Desai and Mr. Rohan. The borrower acknowledges receiving the loan amount in cash and agrees to repay within one month. Signed by both parties.`},
 {title:'Cash Receipt',
  text:`Received with thanks from Anita Desai the sum of ₹35,000 towards friendly loan. Signed: Rohan. Date of receipt: 1 December 2026.`},
 {title:'FIR Copy — Police Station',
  text:`FIR registered on 7 December 2026. Complainant Anita Desai states that the same repayment meeting took place on 7 December 2026 near Brigade Road, Bengaluru, where the accused arrived in vehicle KA-05-MN-4321, refused to repay the loan and threatened the complainant before leaving.`},
 {title:'WhatsApp Chat Export',
  text:`Chat between Anita and Rohan. Anita: Please return my money this week. Rohan: I need more time, please wait. Anita: You promised one month.`}
];

let passed = 0;
function check(name, fn) { fn(); passed++; console.log('PASS', name); }

/* 1. Sample: exactly 3 possible mismatches, right severity, softened wording */
check('sample has 3 possible mismatches (amount High, location High, date Medium)', () => {
  const rows = analyse(STATEMENT, DOCS);
  const mm = rows.filter(r => r.status === 'Possible mismatch');
  assert.strictEqual(mm.length, 3, JSON.stringify(rows.map(r=>[r.type,r.raw,r.status])));
  const by = Object.fromEntries(mm.map(r => [r.type, r]));
  assert.strictEqual(by.Amount.severity, 'High');
  assert.strictEqual(by.Location.severity, 'High');
  assert.strictEqual(by.Date.severity, 'Medium');
  assert.ok(!rows.some(r => r.status === 'Contradicted'), 'no verdict wording');
  assert.ok(rows.some(r => r.status === 'Supported by document' && r.type === 'Vehicle'));
  assert.ok(rows.some(r => r.status === 'Not Assessable'));
});

/* 2. Reviewer example A: unrelated court fees must not create HIGH flags */
check('court-fees sentence creates no false HIGH mismatch', () => {
  const rows = analyse(STATEMENT + ' I also paid ₹2,000 court fees on Residency Road.', DOCS);
  const extra = rows.filter(r => (r.raw.includes('2,000') || r.raw.includes('Residency')));
  assert.ok(extra.length >= 2, 'extra facts extracted');
  extra.forEach(r => assert.notStrictEqual(r.status, 'Possible mismatch',
    `${r.type} ${r.raw} wrongly flagged: ${r.reason}`));
  assert.strictEqual(rows.filter(r => r.status === 'Possible mismatch').length, 3);
});

/* 3. Reviewer example B: unrelated rent receipt must not flag incident date */
check('rent receipt dated 15 Nov creates no false date flag', () => {
  const docs = [...DOCS, {title:'Rent Receipt',
    text:'Rent receipt dated 15 November 2026. Received rent of ₹12,000 from tenant for November. Landlord signature.'}];
  const rows = analyse(STATEMENT, docs);
  const dateRow = rows.find(r => r.type === 'Date' && r.raw.includes('5 December'));
  assert.strictEqual(dateRow.status, 'Possible mismatch');
  assert.strictEqual(dateRow.evidence.raw, '7 December 2026', 'still sourced to FIR, not rent receipt');
  assert.strictEqual(dateRow.severity, 'Medium');
  assert.strictEqual(rows.filter(r => r.status === 'Possible mismatch').length, 3);
});

/* 4. Gap detector: word "bank" alone does not clear the bank-trail gap */
check('bank-trail gap survives the word "bank", clears on real transfer proof', () => {
  const rows = analyse(STATEMENT, DOCS);
  const checks = checklist('Money Recovery', DOCS);
  const docsBankWord = [...DOCS, {title:'Note', text:'Client said: I will check with the bank tomorrow.'}];
  const gaps1 = evidenceGaps(rows, docsBankWord, checks);
  assert.ok(gaps1.some(g => /bank\/transfer trail/.test(g.gap)), 'gap remains with mere word bank');
  const docsTrail = [...DOCS, {title:'Bank Statement',
    text:'Bank statement showing UPI transfer record of ₹35,000 to Rohan Sharma.'}];
  const gaps2 = evidenceGaps(rows, docsTrail, checks);
  assert.ok(!gaps2.some(g => /no bank\/transfer trail/.test(g.gap)), 'gap clears with transfer proof');
});

/* 5. Source registry: handlers carry numeric ids only, excerpts with quotes safe */
check('source registry round-trips quoted excerpts; no inline-quoted onclick in HTML', () => {
  resetSources();
  const id = registerSource('FIR Copy', '§2', `He said "pay ₹50,000" — it's due`, '₹50,000');
  const s = getSource(id);
  assert.strictEqual(s.doc, 'FIR Copy');
  assert.ok(s.excerpt.includes('"pay'));
  assert.ok(!html.includes('onclick="showSource(${'), 'no JSON-in-onclick handlers');
  assert.ok(html.includes('data-source-id'), 'delegation buttons present');
  assert.ok(html.includes('view document source'), 'source button on mismatch cards');
});

/* 6. Auto re-run + persistence + brief preservation wiring present */
check('auto re-run, localStorage persistence, brief-edit preservation wired', () => {
  assert.ok(html.includes("addEventListener('input',()=>{scheduleAnalysis();saveState();})"));
  assert.ok(html.includes("localStorage.setItem(LS_KEY"));
  assert.ok(html.includes('resetToSample'));
  assert.ok(html.includes('if(briefEdited&&!force)'), 'brief edits preserved');
  assert.ok(html.includes('summaryStrip'), 'summary strip present');
  assert.ok(html.includes('originalText'), 'original document text preserved');
});

/* 7. Honest claims */
check('no AI-powered / Contradicted / measured-confidence claims', () => {
  assert.ok(!/AI-powered/.test(html));
  assert.ok(!/Contradicted/.test(html));
  assert.ok(/rule-based/i.test(html));
  assert.ok(/not measured accuracy/.test(html));
  assert.ok(/not independent proof/.test(html));
});

/* 8. Clarification queue + gaps generated */
check('gaps and clarification queue generated', () => {
  const rows = analyse(STATEMENT, DOCS);
  const checks = checklist('Money Recovery', DOCS);
  const gaps = evidenceGaps(rows, DOCS, checks);
  const queue = clarificationQueue(rows, gaps, checks);
  assert.ok(gaps.length >= 5, 'gaps: ' + gaps.length);
  assert.ok(queue.length >= 5, 'queue: ' + queue.length);
  console.log('  gaps:', gaps.length, 'queue:', queue.length);
});

/* 9. SHA-256 known vector */
(async () => {
  const h = await sha256('abc');
  assert.strictEqual(h, 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  passed++; console.log('PASS SHA-256 known vector');
  console.log(`\nALL ${passed} TESTS PASS`);
})().catch(e => { console.error('FAIL', e); process.exit(1); });

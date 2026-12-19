# CaseBrief — AI Legal Evidence Investigation & Case Preparation
## HACKDAY 2.0 · FOR07 Contradiction Hunter

**Problem statement:** FOR07 — Contradiction Hunter: Cross-Statement Fact Checker.
Reports may contain inconsistent dates, locations, quantities or sequences that require careful comparison. Extract facts from fictional statements, flag potential inconsistencies, show original excerpts side by side. Do not treat a model flag as proof of wrongdoing.

**Our solution:** CaseBrief is not a document summariser. A lawyer enters the client's narration and evidence documents; CaseBrief connects every claim to available evidence, identifies discrepancies, exposes missing information, and prepares a traceable case brief — so contradictions are found before court, not in court.

## Three signature innovations
1. **Claim–Evidence Matrix** — *What does the evidence support?* Every claim classified 5 ways: Verified / Partially supported / Contradicted / No evidence / Not Assessable, with severity levels.
2. **Evidence Gap Detector** — *What is still missing?* Per claim, exactly what information is needed to establish it (e.g. a cash receipt confirms a sum, but recipient identity has no bank trail).
3. **Source Traceability** — *Where is the proof?* Every finding links to source document + section/line reference + original excerpt; click any finding to see the exact words.

## Full feature list
- Client statement intake → structured claims (dates, amounts, locations, vehicle numbers, references, persons, timeframes)
- Evidence locker: SHA-256 fingerprint per document (Web Crypto API), originals preserved, edits create versions
- Mismatch flags with High/Medium/Low severity and side-by-side excerpts
- Client Clarification Queue: auto-generated questions from mismatches, gaps and missing documents
- Cross-Document Entity Matching: exact / possible / inconsistency — similar names never assumed to be the same person
- Missing-document checklist by case type (Money Recovery, Cheque Bounce, Property Dispute, Consumer Complaint), each item explaining why it matters
- Timeline with separate client-reported vs document-supported lanes, conflicts marked
- Evidence audit trail: uploads, edits, versions, analysis runs, approvals, lock/unlock — timestamped
- AI reliability & human review: extraction confidence shown separately from evidence support; lawyer approves/corrects findings; brief marks approved findings ✓
- Editable, evidence-linked lawyer brief with inline source refs; copy or print/Save PDF
- Confidential case workspace with demo PIN lock (stored only as SHA-256 hash; demo-level, not production security)

## How to run
Open `index.html` in any browser. No internet, no install, no dependencies — single self-contained file (vanilla JS + Web Crypto API). Sample case is preloaded and analysed automatically.

## 60-second demo script
1. Sample case preloaded: client claims ₹50,000, 5 Dec, MG Road.
2. Matrix: 2 verified, 1 partial, **3 contradicted** (amount High severity, location High, date Medium), 1 Not Assessable ("within one month").
3. Click a source link — traceability viewer shows the exact excerpt (FIR §1/§2, receipt).
4. Evidence Gap Detector: 9 gaps, incl. "no bank trail — recipient identity not established".
5. Clarification Queue: 8 ready questions for the client, severity-ordered.
6. Approve a finding → brief marks it ✓ lawyer-approved; edit a document → new version, original fingerprint preserved, audit trail logs it.

## Honesty limits
- Flags are **review prompts**, never proof of wrongdoing or lying. Every flag shows original excerpts so a human decides.
- All sample data is **fictional**; no real credentials, cases or personal data.
- Extraction is deterministic pattern matching — reliable and explainable, scoped to clean text for this prototype. OCR/PDF ingestion and semantic matching are future scope.
- PIN lock is demo-level only, clearly labelled; production needs real auth + encryption.

## Tech
Single HTML file · vanilla JavaScript · Web Crypto API (SHA-256) · works offline / file:// · responsive. Core logic unit-tested in Node (3/3 mismatches with severity, gaps/questions/entities generated, SHA-256 verified).

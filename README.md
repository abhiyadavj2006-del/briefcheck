# BriefCheck — BuildX / CodeWarriors India 2026, Round 2

Team: **abhiyadavj2006** (solo) · Abhi Yadav · abhiyadavj2006@gmail.com

**Problem:** Build a system that turns vague project requests into clear briefs,
highlighting confirmed requirements, missing details, and client questions.

**What it does:** Paste a client request (English, Hinglish, or Hindi/Devanagari).
BriefCheck separates it into **Confirmed** (with the client's exact words quoted),
**Not wanted** (negated items), **Unclear** (vague wording), **Missing** decisions,
and **Contradictions** — then generates an editable draft brief, a deliverables
checklist, prioritised client questions, and a readiness score. Nothing the client
never said is invented: a point is Confirmed only when the client's words match it.

## Features built in Round 2
- Three-bucket review with evidence quotes + Not-wanted group (negation-aware:
  "blog nahi chahiye, gallery mat dalna" never enters Confirmed or the checklist)
- Hinglish + Devanagari Hindi input (transliteration map + Hindi digits)
- Vague-word detection (modern / jaldi / sasta / sab kuch…) with plain explanations
- Contradiction detection (ASAP vs no-rush, kam budget vs premium, order vs no-payment)
- Budget/deadline/pages extraction (₹, lakh, hazar, din/hafte/mahine)
- Project-type checklists: website / app / design / content ask different questions
- Assumption log with Confirm/Reject — suggestions never silently become facts
- Readiness score with a quote / don't-quote-yet decision line
- Editable brief + tickable checklist, copy buttons, one-page print/PDF
- Shareable client-answer link (no backend): questions encoded in the URL hash,
  client answers on their phone, answers return as a code/link that imports back
  into the brief
- 5 one-tap sample requests; draft auto-saved in localStorage

## Tech
Single-file HTML/CSS/vanilla JavaScript. Deterministic rule-based engine (no AI
guessing), runs entirely in the browser — no backend, no login, no data leaves
the device. Hostable anywhere static (GitHub Pages planned).

## Disclosure (per problem-statement rules)
A prior prototype in the same problem area exists (BriefReady — CodeAstra Top 50
of 1,000+). **Its code was not used here.** BriefCheck was written fresh inside
the Round 2 build window (20–23 Dec 2026); only research and learnings from
Round 1 were reused. AI assistance was used during development and is disclosed
here, as the rules require.

## Testing
21 engine assertions (bakery Hinglish, negation exclusion from Confirmed AND
checklist, Devanagari, contradictions, clear request, design/app types, lakh
budget, empty input, positive+negative conflict) — 21 pass / 0 fail.
Served locally: home 200, broken route 404; headless-Chrome checks at desktop
1280px and mobile 500px (no horizontal overflow), sample click-through,
assumption confirm, share-link generation, and client-answer mode verified.

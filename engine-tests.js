/* BriefCheck engine tests — run: node engine-tests.js
   Extracts the engine from index.html so tests always match the shipped file.
   33 assertions, re-audited 21 Dec 2026. */
const fs = require("fs");
const path = require("path");
const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const m = html.match(/<script id="engine">([\s\S]*?)<\/script>/);
if (!m) { console.error("engine script not found"); process.exit(1); }
const BriefCheck = eval(m[1] + "; BriefCheck");

let pass = 0, fail = 0;
function t(name, cond) {
  if (cond) { pass++; } else { fail++; console.log("FAIL", name); }
}
const labels = r => r.confirmed.map(c => c.label);
const nw = r => r.notWanted.map(c => c.label);
let r;

// Bakery (Hinglish) sample
r = BriefCheck.analyse("Bhaiya ek website chahiye bakery ke liye, modern si, online order bhi ho jaye, jaldi chahiye, budget kam hai.");
t("bakery website confirmed", labels(r).includes("Website"));
t("bakery online ordering", labels(r).includes("Online ordering"));
t("bakery unclear modern/jaldi/sasta", r.unclear.length >= 3);
t("bakery missing objective+audience+budget+deadline",
  ["objective", "audience", "budget", "deadline"].every(k => r.missing.some(x => x.key === k)));
t("bakery questions capped at 6", r.questions.length <= 6 && r.questions.length > 0);

// Negation
r = BriefCheck.analyse("Ek website banana hai coaching ke liye. Blog nahi chahiye, gallery mat dalna. Contact form chahiye. Budget ₹15,000 hai, 2 hafte me chahiye.");
t("negated blog in Not-wanted", nw(r).includes("Blog section"));
t("negated gallery in Not-wanted", nw(r).includes("Photo gallery"));
t("negated items excluded from Confirmed",
  !labels(r).includes("Blog section") && !labels(r).includes("Photo gallery"));
t("negated items excluded from checklist source",
  !r.confirmed.filter(c => c.kind !== "constraint").map(c => c.label)
    .some(x => /Blog|gallery/i.test(x)));
t("budget ₹15,000 parsed", r.budget === 15000);
t("deadline 2 hafte parsed", r.deadline && r.deadline.days === 14);

// Devanagari Hindi
r = BriefCheck.analyse("मुझे दुकान के लिए वेबसाइट चाहिए। ऑनलाइन ऑर्डर भी हो जाए। बजट कम है, जल्दी चाहिए। ब्लॉग नहीं चाहिए।");
t("Devanagari website confirmed", labels(r).includes("Website"));
t("Devanagari blog not wanted", nw(r).includes("Blog section"));

// Contradictions
r = BriefCheck.analyse("Premium website chahiye, sab kuch ho, unlimited pages, lekin budget kam hai sasta wala. ASAP chahiye par koi jaldi nahi, aaram se karna. Online order hoga lekin online payment nahi chahiye.");
t("contradiction sample flags >=3 clashes", r.conflicts.length >= 3);

// Clear request
r = BriefCheck.analyse("5 page ki website chahiye clinic ke liye, patients ke liye hai, enquiry badhana hai: home, about, services, gallery, contact form. Budget ₹25,000, deadline 10 din. Content aur photos main dunga. Final approve main hi karunga. Domain hosting bhi setup karna hai.");
t("clear sample scores 100%", r.score === 100);
t("clear sample objective+audience confirmed",
  labels(r).some(x => /Objective/.test(x)) && labels(r).some(x => /Audience/.test(x)));

// Project types
t("app type detected", BriefCheck.analyse("Mobile app chahiye android app banana hai").type === "app");
t("design type detected", BriefCheck.analyse("Logo chahiye branding design").type === "design");
t("content type detected", BriefCheck.analyse("Content writing chahiye article likhna hai").type === "content");

// Money parsing
t("1 lakh budget parsed", BriefCheck.analyse("Website chahiye budget 1 lakh hai").budget === 100000);
t("15 hazar budget parsed", BriefCheck.analyse("Website chahiye budget 15 hazar").budget === 15000);

// Empty input
r = BriefCheck.analyse("");
t("empty input flags missing deliverable", r.missing.some(x => x.key === "deliverable"));

// Positive + negative conflict
r = BriefCheck.analyse("Website chahiye blog chahiye. Blog nahi chahiye.");
t("positive+negative blog is a conflict", r.conflicts.some(c => /Blog/.test(c.label)));

// Pseudo-negation
r = BriefCheck.analyse("Not only website, app bhi chahiye");
t("'not only website, app bhi' confirms both",
  labels(r).includes("Website") && labels(r).some(x => /app/i.test(x)));
r = BriefCheck.analyse("Website chahiye online order hoga. Payment gateway nahi, sirf UPI QR chahiye.");
t("'payment gateway nahi, sirf UPI QR' splits correctly",
  nw(r).includes("Online payment") && labels(r).includes("UPI QR payment"));

// Hinglish spelling variants
r = BriefCheck.analyse("Website chaiye blog nhi chaiye gallery nahin chahiye");
t("nhi/nahin/chaiye variants still negate", nw(r).includes("Blog section"));

// Vague phrases claimed in the submission
for (const phrase of ["same to same copy chahiye", "payment baad me karenge",
                      "flexible budget hai", "ongoing support chahiye",
                      "like Amazon banana hai", "bas chhota sa kaam hai"]) {
  r = BriefCheck.analyse("Website chahiye " + phrase);
  t("vague flagged: " + phrase, r.unclear.length > 0);
}

// Brief text keeps unresolved fields visible
r = BriefCheck.analyse("Website chahiye");
t("brief has TO BE CONFIRMED section", /TO BE CONFIRMED/.test(BriefCheck.briefText(r, [], [], [])));

console.log(pass + " pass / " + fail + " fail");
process.exit(fail ? 1 : 0);

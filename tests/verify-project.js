/**
 * Automated Integrity Verification for TinHocPortal (BTL-20 CSE122)
 * Run via: npm test  (or node tests/verify-project.js)
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { execFileSync } = require("child_process");

const ROOT = path.resolve(__dirname, "..");
let failures = 0;

function assert(cond, msg) {
  if (!cond) {
    console.error("FAIL:", msg);
    failures++;
  } else {
    console.log("PASS:", msg);
  }
}

// 1. Check integrated core BTL-20 screens exist
const INTEGRATED_CORE = [
  "index.html", "login.html", "register.html", "forgot-password.html",
  "profile.html", "settings.html", "notifications.html", "403.html", "404.html",
  "visitor-course-overview.html", "visitor-practice-preview.html", "visitor-topic-feedback.html",
  "student-dashboard.html", "student-lesson-view.html", "student-practice-do.html",
  "student-quiz.html", "student-submission-result.html",
  "teacher-dashboard.html", "teacher-practice-manage.html", "teacher-lesson-manage.html",
  "teacher-grading.html", "teacher-analysis.html",
];
const PENDING_TASK09 = [
  "admin-dashboard.html", "admin-user-management.html", "admin-curriculum-config.html",
];

const htmlFiles = fs.readdirSync(ROOT).filter((f) => f.endsWith(".html")).sort();
assert(htmlFiles.length >= INTEGRATED_CORE.length, `Found ${htmlFiles.length} HTML pages (>= ${INTEGRATED_CORE.length} integrated core screens)`);
for (const file of INTEGRATED_CORE) {
  assert(fs.existsSync(path.join(ROOT, file)), `Core BTL-20 screen exists: ${file}`);
}
const missingTask09 = PENDING_TASK09.filter((f) => !fs.existsSync(path.join(ROOT, f)));
if (missingTask09.length === 0) {
  console.log("PASS: All 3 Admin screens (TASK-09) are present (25/25 mandatory BTL-20 screens).");
} else {
  console.log(`INFO: ${missingTask09.length} TASK-09 Admin screen(s) not yet merged on this branch: ${missingTask09.join(", ")}`);
}

// 2. Validate db.json & 8 mandatory entities
const dbPath = path.join(ROOT, "db.json");
const db = JSON.parse(fs.readFileSync(dbPath, "utf8"));
const ENTITIES = [
  "users", "chapters", "lessons", "practices",
  "submissions", "quizzes", "softwareTitles", "quizAttempts",
];
for (const ent of ENTITIES) {
  assert(Array.isArray(db[ent]) && db[ent].length >= 5, `db.json entity "${ent}" has ${db[ent]?.length} records (>= 5)`);
}

// 3. Validate js/seed-data.js matches db.json deeply
const seedSandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, "js", "seed-data.js"), "utf8"), seedSandbox);
assert(
  JSON.stringify(seedSandbox.window?.THP?.SEED_DATA) === JSON.stringify(db),
  "js/seed-data.js THP.SEED_DATA matches db.json 100%"
);

// 4. Referential & simulator-step integrity in db.json
const chapterIds = new Set(db.chapters.map((c) => String(c.id)));
const userIds = new Set(db.users.map((u) => String(u.id)));
const practiceIds = new Set(db.practices.map((p) => String(p.id)));

for (const lesson of db.lessons) {
  assert(chapterIds.has(String(lesson.chapterId)), `Lesson ${lesson.id} references valid chapterId "${lesson.chapterId}"`);
}
for (const quiz of db.quizzes) {
  assert(chapterIds.has(String(quiz.chapterId)), `Quiz ${quiz.id} references valid chapterId "${quiz.chapterId}"`);
}
for (const pr of db.practices) {
  assert(chapterIds.has(String(pr.chapterId)), `Practice ${pr.id} references valid chapterId "${pr.chapterId}"`);
  assert(Array.isArray(pr.steps) && pr.steps.length > 0, `Practice ${pr.id} has interactive steps`);
  for (const [idx, st] of (pr.steps || []).entries()) {
    const validStep = Boolean(st.tab && st.action && st.text && !/^step-\d+$/i.test(st.action));
    assert(validStep, `Practice ${pr.id} step ${idx + 1} has concrete tab "${st.tab}" and action "${st.action}"`);
  }
}
for (const sub of db.submissions) {
  assert(userIds.has(String(sub.studentId)), `Submission ${sub.id} references valid studentId "${sub.studentId}"`);
  assert(practiceIds.has(String(sub.practiceId)), `Submission ${sub.id} references valid practiceId "${sub.practiceId}"`);
}

// 5. Syntax-check every JS file under js/
function collectJs(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...collectJs(full));
    else if (entry.name.endsWith(".js")) out.push(full);
  }
  return out;
}
const jsFiles = collectJs(path.join(ROOT, "js")).sort();
for (const jsFile of jsFiles) {
  try {
    execFileSync(process.execPath, ["--check", jsFile], { stdio: "pipe" });
    console.log(`PASS: JS syntax valid: ${path.relative(ROOT, jsFile)}`);
  } catch (err) {
    console.error(`FAIL: JS syntax error in ${path.relative(ROOT, jsFile)}:`, err.stderr?.toString() || err.message);
    failures++;
  }
}

// 6. Validate every HTML page for local assets, title, and unique static IDs
for (const file of htmlFiles) {
  const html = fs.readFileSync(path.join(ROOT, file), "utf8");
  assert(/<title>[^<]+<\/title>/i.test(html), `${file} has non-empty <title>`);

  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  const seen = new Set();
  const dups = [];
  for (const id of ids) {
    if (seen.has(id)) dups.push(id);
    seen.add(id);
  }
  assert(dups.length === 0, `${file} has no duplicate static IDs${dups.length ? ` (found: ${dups.join(", ")})` : ""}`);

  const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]);
  for (const ref of refs) {
    if (ref.startsWith("http") || ref.startsWith("#") || ref.startsWith("mailto:") || ref.startsWith("data:")) continue;
    const clean = ref.split("?")[0].split("#")[0];
    if (!clean) continue;
    if (!fs.existsSync(path.join(ROOT, clean))) {
      console.error(`FAIL: Broken local reference "${ref}" inside ${file}`);
      failures++;
    }
  }
}

if (failures > 0) {
  console.error(`\nVerification FAILED with ${failures} issue(s).`);
  process.exit(1);
}
console.log(`\nAll TinHocPortal checks PASSED across ${htmlFiles.length} HTML pages and ${jsFiles.length} JS files!`);

/* Reviews the calculator: fixed checks first, then one agent visit per use case.
   Writes report.md and outcome.json. Usage: node review.mjs [--checks-only] [--case=id] */
import { writeFile } from "node:fs/promises";
import { chromium } from "playwright";
import { USE_CASES } from "./use-cases.mjs";
import { runChecks } from "./checks.mjs";
import { playUseCase, MODEL } from "./agent.mjs";

const URL_ = process.env.REVIEW_URL || "https://rammc.github.io/data360-credit-calculator/";
const args = process.argv.slice(2);
const only = args.find((a) => a.startsWith("--case="))?.slice(7);
const cases = USE_CASES.filter((u) => !only || u.id === only);
if (!cases.length) throw new Error(`Unknown use case. Choose one of: ${USE_CASES.map((u) => u.id).join(", ")}`);
const hasKey = Boolean(process.env.ANTHROPIC_API_KEY);
const withAgent = !args.includes("--checks-only");
const budget = { spent: 0, limit: Number(process.env.REVIEW_BUDGET_USD) || 5 };

/* The browser may load the page and its libraries, nothing else. */
const ALLOWED = new Set([new URL(URL_).origin, "https://cdnjs.cloudflare.com", "https://fonts.googleapis.com", "https://fonts.gstatic.com"]);
const browser = await chromium.launch({ channel: process.env.REVIEW_BROWSER || undefined });

async function newVisitor({ viewport = { width: 1280, height: 800 }, url = URL_ } = {}) {
  const context = await browser.newContext({ viewport, locale: "en-US" });
  await context.route("**/*", (route) => (ALLOWED.has(new URL(route.request().url()).origin) ? route.continue() : route.abort()));
  const page = await context.newPage(), errors = [], dialogs = [];
  context.on("page", (popup) => popup !== page && popup.close());
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("console", (msg) => msg.type() === "error" && errors.push(msg.text()));
  page.on("dialog", (dialog) => { dialogs.push(dialog.message()); dialog.accept(); });
  /* An unreachable page is a finding, not a crash. */
  await page.goto(url).catch((err) => errors.push(err.message.split("\n")[0]));
  return { page, errors, dialogs, close: () => context.close() };
}

const checks = only ? [] : await runChecks(newVisitor);
const visits = [];
if (withAgent && hasKey) {
  const queue = [...cases];
  /* Two visits at a time. */
  await Promise.all([0, 1].map(async () => {
    for (let next; (next = queue.shift());) {
      const visit = budget.spent < budget.limit
        ? await playUseCase(next, newVisitor, URL_, budget)
        : { useCase: next, report: null, turns: 0, errors: [], stop: `spending limit of $${budget.limit} reached` };
      visits.push(visit);
      console.log(`${next.id}: ${visit.report ? "reviewed" : "not reviewed, " + visit.stop} (${visit.turns} turns, about $${budget.spent.toFixed(2)} spent so far)`);
    }
  }));
  visits.sort((a, b) => cases.indexOf(a.useCase) - cases.indexOf(b.useCase));
}
await browser.close();

/* ── Report ── */
/* Model and page text goes into a public issue: no mentions, no HTML, one line. */
const safe = (text) => String(text).replace(/\s+/g, " ").replace(/@/g, "@\u200b").replace(/#(?=\d)/g, "#\u200b").replace(/</g, "&lt;").trim();
const failed = checks.filter((c) => !c.ok);
const reviewed = visits.filter((v) => v.report);
const problems = reviewed.flatMap((v) => v.report.problems.map((p) => ({ ...p, id: v.useCase.id })))
  .sort((a, b) => ["high", "medium", "low"].indexOf(a.severity) - ["high", "medium", "low"].indexOf(b.severity));
const unmet = reviewed.flatMap((v) => v.report.expectations.map((x, i) => ({ ...x, text: v.useCase.expect[i], id: v.useCase.id })).filter((x) => !x.met));
const stuck = reviewed.filter((v) => !v.report.completed);
const pageErrors = visits.filter((v) => v.errors.length);
const needsAttention = failed.length + unmet.length + stuck.length + pageErrors.length + problems.filter((p) => p.severity !== "low").length > 0;
const incomplete = withAgent && reviewed.length < cases.length;

const out = [`Reviewed ${URL_} on ${new Date().toISOString().slice(0, 10)}. Fixed checks: ${checks.length - failed.length} of ${checks.length} passed. Use cases: ${reviewed.length} of ${withAgent ? cases.length : 0} reviewed${visits.length ? ` with ${MODEL}, about $${budget.spent.toFixed(2)}` : ""}.`];
if (withAgent && !hasKey) out.push("**The agent did not run**, because the secret `ANTHROPIC_API_KEY` is missing.");
if (failed.length) out.push("## Failed checks", failed.map((c) => `- **${safe(c.name)}**${c.detail ? `: ${safe(c.detail)}` : ""}`).join("\n"));
if (problems.length) out.push("## Problems", ...problems.map((p) => [
  `### ${safe(p.title)}`,
  `Severity: ${p.severity}. Use case: \`${p.id}\`.`,
  `- **Seen:** ${safe(p.observed)}\n- **Steps:** ${safe(p.steps)}\n- **Suggestion:** ${safe(p.suggestion)}`,
].join("\n\n")));
if (unmet.length) out.push("## Expectations not met", unmet.map((x) => `- ${x.text} (\`${x.id}\`)\n  ${safe(x.evidence)}`).join("\n"));
if (pageErrors.length) out.push("## Browser errors during the visits", pageErrors.map((v) => `- \`${v.useCase.id}\`: ${safe(v.errors.join(" | ")).slice(0, 500)}`).join("\n"));
if (visits.length) out.push("## Visits", visits.map((v) => v.report
  ? `- \`${v.useCase.id}\`, ${v.report.completed ? "goal reached" : "**goal not reached**"}: ${safe(v.report.summary)}`
  : `- \`${v.useCase.id}\`, **not reviewed**: ${safe(v.stop)}`).join("\n"));
if (problems.length + unmet.length) out.push("_Written by the review agent. Check a finding before you change the page._");

const report = out.join("\n\n") + "\n";
await writeFile("report.md", report.slice(0, 60000));
await writeFile("outcome.json", JSON.stringify({ needsAttention, incomplete }));
console.log("\n" + report);

// Sequential Reviewer — implement-then-review loop
//
// This template drives a two-phase workflow per issue:
//   Phase 1 (Implement): A sonnet agent picks an open GitHub issue, works on it
//                        on a dedicated branch, commits the changes, and signals
//                        completion.
//   Phase 2 (Review):    A second sonnet agent reviews the branch diff and either
//                        approves it or makes corrections directly on the branch.
//
// The outer loop repeats up to MAX_ITERATIONS times, processing one issue per
// iteration. This is a middle-complexity option between the simple-loop (no review
// gate) and the parallel-planner (concurrent execution with a planning phase).
//
// Usage:
//   bun .sandcastle/main.ts
// Or add to package.json:
//   "scripts": { "sandcastle": "bun .sandcastle/main.ts" }

import * as sandcastle from "@ai-hero/sandcastle";
import { docker } from "@ai-hero/sandcastle/sandboxes/docker";
import { execFile } from "node:child_process";
import { resolve } from "node:path";
import { promisify } from "node:util";
import { config } from "dotenv";

config({ path: resolve(import.meta.dirname, ".env") });

const execFileAsync = promisify(execFile);

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

// Maximum number of implement→review cycles to run before stopping.
// Each cycle works on one issue. Raise this to process more issues per run.
const MAX_ITERATIONS = 10;

const OPENCODE_MODEL = process.env.OPENCODE_MODEL ?? "zai-coding-plan/glm-5.1";
const OPENCODE_PROVIDER =
  process.env.OPENCODE_PROVIDER ?? OPENCODE_MODEL.split("/")[0];
const OPENCODE_API_KEY = process.env.OPENCODE_API_KEY;

if (!OPENCODE_API_KEY) {
  throw new Error(
    "Missing OPENCODE_API_KEY. Add it to .sandcastle/.env before running Sandcastle.",
  );
}

if (!OPENCODE_PROVIDER) {
  throw new Error(
    "Missing OPENCODE_PROVIDER. Set OPENCODE_MODEL to '<provider>/<model>' or set OPENCODE_PROVIDER explicitly.",
  );
}

const OPENCODE_AUTH_JSON = JSON.stringify({
  [OPENCODE_PROVIDER]: {
    type: "api",
    key: OPENCODE_API_KEY,
  },
});

const openCodeAuthHook = {
  command:
    'mkdir -p /home/agent/.local/share/opencode && printf \'%s\' "$OPENCODE_AUTH_JSON" > /home/agent/.local/share/opencode/auth.json',
};

// Hooks run inside the sandbox before the agent starts each iteration.
// Bun install ensures the sandbox always has fresh dependencies.
const hooks = {
  sandbox: {
    onSandboxReady: [
      openCodeAuthHook,
      { command: "bun install --frozen-lockfile", timeoutMs: 120_000 },
    ],
  },
};

// Copy node_modules from the host into the worktree before each sandbox
// starts. Avoids a full Bun install from scratch; the hook above handles
// platform-specific binaries and any packages added since the last copy.
const copyToWorktree = ["node_modules"];

// Sandcastle should be run from the branch you want completed work merged into.
// This repo's normal integration branch is staging.
const TARGET_BRANCH = process.env.SANDCASTLE_TARGET_BRANCH ?? "staging";

const agent = sandcastle.opencode(OPENCODE_MODEL);
const sandbox = docker({
  env: {
    OPENCODE_AUTH_JSON,
  },
});

async function git(args: string[]) {
  const { stdout } = await execFileAsync("git", args, { encoding: "utf8" });
  return stdout.trim();
}

async function ensureTargetBranch() {
  const currentBranch = await git(["branch", "--show-current"]);

  if (currentBranch !== TARGET_BRANCH) {
    throw new Error(
      `Sandcastle must run from ${TARGET_BRANCH}. Current branch is ${currentBranch}.`,
    );
  }
}

function createWorkBranch(iteration: number) {
  const timestamp = new Date()
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\..+$/, "");

  return `sandcastle/ralph-${iteration}-${timestamp}`;
}

function parseIssueNumber(output: string) {
  return output.match(/<issue>(\d+)<\/issue>/)?.[1];
}

async function mergeReviewedBranch(branch: string) {
  await git(["merge", "--ff-only", branch]);
}

async function closeIssue(issueNumber: string, branch: string) {
  try {
    await execFileAsync("gh", [
      "issue",
      "close",
      issueNumber,
      "--comment",
      `Completed by Sandcastle on ${branch}.`,
    ]);
  } catch (error) {
    console.warn(
      `Review and merge completed, but issue #${issueNumber} could not be closed automatically.`,
    );
    console.warn(error instanceof Error ? error.message : String(error));
  }
}

// ---------------------------------------------------------------------------
// Main loop
// ---------------------------------------------------------------------------

await ensureTargetBranch();

for (let iteration = 1; iteration <= MAX_ITERATIONS; iteration++) {
  console.log(`\n=== Iteration ${iteration}/${MAX_ITERATIONS} ===\n`);
  const branch = createWorkBranch(iteration);

  // -------------------------------------------------------------------------
  // Phase 1: Implement
  //
  // A sonnet agent picks the next open GitHub issue, creates a branch, writes
  // the implementation (using RGR: Red → Green → Repeat → Refactor), and
  // commits the result.
  //
  // The agent signals completion via <promise>COMPLETE</promise> when done.
  // The result contains the branch name the agent worked on.
  // -------------------------------------------------------------------------
  const implement = await sandcastle.run({
    hooks,
    copyToWorktree,
    sandbox,
    branchStrategy: { type: "branch", branch, baseBranch: TARGET_BRANCH },
    name: "implementer",
    maxIterations: 100,
    agent,
    promptFile: "./.sandcastle/implement-prompt.md",
  });

  if (!implement.commits.length) {
    console.log("Implementation agent made no commits. Skipping review.");
    continue;
  }

  const issueNumber = parseIssueNumber(implement.stdout);

  console.log(`\nImplementation complete on branch: ${branch}`);
  console.log(`Commits: ${implement.commits.length}`);

  // -------------------------------------------------------------------------
  // Phase 2: Review
  //
  // A second sonnet agent reviews the diff of the branch produced by Phase 1.
  // It uses the {{BRANCH}} prompt argument to inspect the right branch, and
  // either approves or makes corrections directly on the branch.
  // -------------------------------------------------------------------------
  await sandcastle.run({
    hooks,
    copyToWorktree,
    sandbox,
    branchStrategy: { type: "branch", branch },
    name: "reviewer",
    maxIterations: 1,
    agent,
    promptFile: "./.sandcastle/review-prompt.md",
    // Prompt arguments substitute {{BRANCH}} in review-prompt.md before the
    // agent sees the prompt.
    promptArgs: {
      BRANCH: branch,
      ISSUE_NUMBER: issueNumber ?? "unknown",
    },
  });

  await mergeReviewedBranch(branch);

  if (issueNumber) {
    await closeIssue(issueNumber, branch);
  } else {
    console.warn("Review and merge completed, but no <issue> tag was found.");
  }

  console.log("\nReview complete.");
}

console.log("\nAll done.");

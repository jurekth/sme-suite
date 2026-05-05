// Sequential Reviewer — implement-then-review loop
//
// This template drives a two-phase workflow per issue:
//   Phase 1 (Implement): An OpenCode agent picks an open GitHub issue, commits
//                        the changes, and signals completion.
//   Phase 2 (Review):    A second OpenCode agent reviews the branch diff and
//                        either approves it or makes corrections directly on the
//                        branch.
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

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

// Maximum number of implement→review cycles to run before stopping.
// Each cycle works on one issue. Raise this to process more issues per run.
const MAX_ITERATIONS = 10;

const OLLAMA_MODEL = "kimi-k2.6:cloud";
const OPENCODE_MODEL = `ollama/${OLLAMA_MODEL}`;
const OLLAMA_BASE_URL =
  process.env.OPENCODE_OLLAMA_BASE_URL ?? "http://localhost:11434/v1";

const opencodeConfig = {
  $schema: "https://opencode.ai/config.json",
  model: OPENCODE_MODEL,
  provider: {
    ollama: {
      npm: "@ai-sdk/openai-compatible",
      name: "Ollama",
      options: {
        baseURL: OLLAMA_BASE_URL,
      },
      models: {
        [OLLAMA_MODEL]: {
          name: "Kimi K2.6",
        },
      },
    },
  },
};

const agent = sandcastle.opencode(OPENCODE_MODEL, {
  env: {
    OPENCODE_CONFIG_CONTENT: JSON.stringify(opencodeConfig),
  },
});

const sandbox = docker({
  // Host networking lets OpenCode inside the container reach the host Ollama API
  // at http://localhost:11434. Override OPENCODE_OLLAMA_BASE_URL if needed.
  network: process.env.SANDCASTLE_DOCKER_NETWORK ?? "host",
});

// Hooks run inside the sandbox before the agent starts each iteration.
// Bun install ensures the sandbox always has fresh dependencies.
const hooks = {
  sandbox: {
    onSandboxReady: [{ command: "bun install --frozen-lockfile" }],
  },
};

// Copy node_modules from the host into the worktree before each sandbox
// starts. Avoids a full Bun install from scratch; the hook above handles
// platform-specific binaries and any packages added since the last copy.
const copyToWorktree = ["node_modules"];

// ---------------------------------------------------------------------------
// Main loop
// ---------------------------------------------------------------------------

for (let iteration = 1; iteration <= MAX_ITERATIONS; iteration++) {
  console.log(`\n=== Iteration ${iteration}/${MAX_ITERATIONS} ===\n`);

  // -------------------------------------------------------------------------
  // Phase 1: Implement
  //
  // An OpenCode agent backed by Ollama Kimi K2.6 picks the next open GitHub
  // issue, writes the implementation (using RGR: Red → Green → Repeat →
  // Refactor), and commits the result.
  //
  // The agent signals completion via <promise>COMPLETE</promise> when done.
  // The result contains the branch name the agent worked on.
  // -------------------------------------------------------------------------
  const implement = await sandcastle.run({
    hooks,
    copyToWorktree,
    sandbox,
    branchStrategy: { type: "merge-to-head" },
    name: "implementer",
    maxIterations: 100,
    agent,
    promptFile: "./.sandcastle/implement-prompt.md",
  });

  // Extract the branch the agent worked on so the reviewer can target it.
  const branch = implement.branch;

  if (!implement.commits.length) {
    console.log("Implementation agent made no commits. Skipping review.");
    continue;
  }

  console.log(`\nImplementation complete on branch: ${branch}`);
  console.log(`Commits: ${implement.commits.length}`);

  // -------------------------------------------------------------------------
  // Phase 2: Review
  //
  // A second OpenCode agent reviews the diff of the branch produced by Phase 1.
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
    },
  });

  console.log("\nReview complete.");
}

console.log("\nAll done.");

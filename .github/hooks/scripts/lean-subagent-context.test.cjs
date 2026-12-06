"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { ADDITIONAL_CONTEXT, buildOutput } = require("./lean-subagent-context.cjs");

test("injects one compact Lean policy into subagent context", () => {
  const output = buildOutput({
    sessionId: "test-session",
    agentName: "frontend-engineer",
    transcriptPath: "/tmp/transcript"
  });

  assert.deepEqual(Object.keys(output), ["additionalContext"]);
  assert.equal(output.additionalContext, ADDITIONAL_CONTEXT);
  assert.match(output.additionalContext, /smallest complete change/);
  assert.match(output.additionalContext, /Correctness, security/);
});

test("does not expose or copy prompt and transcript data", () => {
  const output = buildOutput({
    prompt: "DO NOT COPY THIS PROMPT",
    transcriptPath: "/private/transcript",
    agentName: "worker"
  });

  assert.equal(output.additionalContext.includes("DO NOT COPY"), false);
  assert.equal(output.additionalContext.includes("/private/transcript"), false);
});

test("fails open for malformed event shapes without blocking the subagent", () => {
  assert.deepEqual(buildOutput(null), {});
  assert.deepEqual(buildOutput("invalid"), {});
  assert.deepEqual(buildOutput([]), {});
});

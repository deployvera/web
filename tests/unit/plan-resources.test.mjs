import assert from "node:assert/strict";
import test from "node:test";
import { formatPlanCpu, formatPlanMemory } from "../../app/i18n/config.ts";

test("shows RAM below 1 GB in megabytes instead of a fractional gigabyte", () => {
  assert.equal(formatPlanMemory(512, "en"), "512 MB");
  assert.equal(formatPlanMemory(512, "tr"), "512 MB");
});

test("shows whole and fractional gigabytes with the reader's decimal separator", () => {
  assert.equal(formatPlanMemory(1024, "en"), "1 GB");
  assert.equal(formatPlanMemory(4096, "tr"), "4 GB");
  assert.equal(formatPlanMemory(1536, "en"), "1.5 GB");
  assert.equal(formatPlanMemory(1536, "tr"), "1,5 GB");
});

test("drops the API's fixed decimal scale from vCPU counts", () => {
  assert.equal(formatPlanCpu("0.50", "en"), "0.5");
  assert.equal(formatPlanCpu("0.50", "tr"), "0,5");
  assert.equal(formatPlanCpu("2.00", "en"), "2");
  assert.equal(formatPlanCpu(4, "de"), "4");
});

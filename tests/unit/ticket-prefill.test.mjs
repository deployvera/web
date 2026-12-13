import assert from "node:assert/strict";
import test from "node:test";
import { parseTicketPrefill, ticketPrefillPath } from "../../app/clientarea/support/ticket-prefill.ts";

test("ticketPrefillPath builds a new-ticket link with department, subject and deployment", () => {
  const path = ticketPrefillPath({ department: "TECHNICAL", subject: "Derleme dizini / Dockerfile yolu etkinleştirme", deploymentId: "dep-1" });
  const url = new URL(path, "https://x.test");
  assert.equal(url.pathname, "/clientarea/support");
  assert.equal(url.searchParams.get("new"), "1");
  assert.equal(url.searchParams.get("department"), "TECHNICAL");
  assert.equal(url.searchParams.get("subject"), "Derleme dizini / Dockerfile yolu etkinleştirme");
  assert.equal(url.searchParams.get("deployment"), "dep-1");
  assert.equal(ticketPrefillPath({}), "/clientarea/support?new=1");
});

test("parseTicketPrefill round-trips and ignores everything unless new=1", () => {
  const url = new URL(ticketPrefillPath({ department: "BILLING", subject: "Konu", deploymentId: "d9" }), "https://x.test");
  assert.deepEqual(parseTicketPrefill(url.searchParams), { department: "BILLING", subject: "Konu", deploymentId: "d9" });
  assert.deepEqual(parseTicketPrefill(new URLSearchParams("subject=x&deployment=d9")), { department: "TECHNICAL", subject: "", deploymentId: null });
  assert.equal(parseTicketPrefill(new URLSearchParams("new=1&department=ADMIN")).department, "TECHNICAL");
  assert.equal(parseTicketPrefill(new URLSearchParams(`new=1&subject=${"a".repeat(400)}`)).subject.length, 160);
});

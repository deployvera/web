import test from "node:test";
import assert from "node:assert/strict";
import { COMPANY } from "../../app/legal/documents.ts";

test("company phone is the US number and the tel: href keeps only a leading + and digits", () => {
  assert.equal(COMPANY.phone, "+1 (218) 702-1069");
  assert.equal(COMPANY.phone.replace(/(?!^\+)\D/g, ""), "+12187021069");
});

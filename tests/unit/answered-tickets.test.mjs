import assert from "node:assert/strict";
import test from "node:test";
import { addDismissed, answeredTickets, bannerTarget, bannerTickets, dismissKey, parseDismissed } from "../../app/clientarea/support/answered-tickets.ts";

const t = (id, status, updated_at = "2026-12-21T10:00:00Z") => ({ id, status, updated_at, subject: `s${id}` });
const list = [t("1", "WAITING_CUSTOMER"), t("2", "WAITING_SUPPORT"), t("3", "CLOSED"), t("4", "WAITING_CUSTOMER")];

test("yalnız WAITING_CUSTOMER talepler sayılır", () => {
  assert.deepEqual(answeredTickets(list).map((x) => x.id), ["1", "4"]);
});

test("kapatılan talep yeni yanıt gelene kadar gizli kalır", () => {
  const dismissed = new Set([dismissKey(list[0])]);
  assert.deepEqual(bannerTickets(list, dismissed).map((x) => x.id), ["4"]);
  const replied = [t("1", "WAITING_CUSTOMER", "2026-12-22T09:00:00Z"), list[3]];
  assert.deepEqual(bannerTickets(replied, dismissed).map((x) => x.id), ["1", "4"]);
});

test("açık olan talebin kendi sayfasında banner çıkmaz", () => {
  assert.deepEqual(bannerTickets(list, new Set(), "1").map((x) => x.id), ["4"]);
});

test("hedef: tek talepte talep sayfası, çoklu talepte liste", () => {
  assert.equal(bannerTarget([list[0]]), "/clientarea/support/1");
  assert.equal(bannerTarget([list[0], list[3]]), "/clientarea/support");
});

test("bozuk localStorage verisi boş liste verir, kayıt sınırlıdır", () => {
  assert.deepEqual(parseDismissed("{x"), []);
  assert.deepEqual(parseDismissed('{"a":1}'), []);
  assert.deepEqual(parseDismissed(null), []);
  let l = [];
  for (let i = 0; i < 80; i++) l = addDismissed(l, `k${i}`);
  assert.equal(l.length, 50);
  assert.equal(l.at(-1), "k79");
});

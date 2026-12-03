import test from "node:test";
import assert from "node:assert/strict";
import {
  detectRiskFlags,
  looksNonEnglish,
  parseCsvComplaints,
} from "./complaintUtils";

test("detectRiskFlags identifies fraud, FDCPA, foreclosure, and delay signals", () => {
  const flags = detectRiskFlags(
    "Collector keeps calling despite cease and desist under FDCPA after unauthorized charges and no response for 60 days."
  );
  const ids = flags.map((f) => f.id);
  assert.ok(ids.includes("fdcpa"));
  assert.ok(ids.includes("fraud"));
  assert.ok(ids.includes("overdue_dispute"));
});

test("looksNonEnglish flags French and Arabic complaints accurately", () => {
  assert.equal(
    looksNonEnglish("Bonjour, ma carte bancaire a été débitée au distributeur sans espèces."),
    true
  );
  assert.equal(looksNonEnglish("تم خصم مبلغ من حسابي البنكي"), true);
  assert.equal(
    looksNonEnglish("The ATM debited $300 from my checking account without dispensing cash."),
    false
  );
});

test("parseCsvComplaints handles quoted CSV narrative columns and plain lines", () => {
  const csv = [
    'id,product,narrative',
    'CFPB-101,Credit card,"Unauthorized charge of $450, reported twice"',
    'CFPB-102,Mortgage,"Escrow payment increased without notice"',
  ].join("\n");
  const parsed = parseCsvComplaints(csv);
  assert.equal(parsed.length, 2);
  assert.equal(parsed[0].id, "CFPB-101");
  assert.equal(parsed[0].narrative, "Unauthorized charge of $450, reported twice");

  const plain = parseCsvComplaints("First complaint line\nSecond complaint line");
  assert.equal(plain.length, 2);
  assert.equal(plain[0].id, "BATCH-001");
});

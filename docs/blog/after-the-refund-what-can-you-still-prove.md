# After the Refund, What Can You Still Prove?

**Published:** 2 January 2027
**Author:** Geoffrey Madu, Founder & CEO, Halogate
**Category:** Signed receipts
**Keywords:** signed receipt, AI agent audit trail, Ed25519 receipt, verify refund decision

---

The refund either happened or it did not. Later, someone will ask a harder question: what did the control decide, on which amount, and can that record still be checked?

A screenshot of a dashboard answers none of that. A log line can be edited. A signed receipt is a different kind of record.

## The hook

The earlier Halogate whitepaper [Why Screenshots Are Not Evidence](/insights/why-screenshots-are-not-evidence) makes the general case: a picture of a screen is not bound to the system state that produced it.

This note is narrower. After an agent money call, the useful proof is the decision receipt: tool, amount, `ALLOW` or `DENY`, and a signature that fails if the record is altered.

## What a Halogate receipt is

Every guarded decision writes a receipt. Receipts are hash-chained from a genesis hash and signed with Ed25519. Ed25519 is specified in [RFC 8032](https://www.rfc-editor.org/rfc/rfc8032.html). Personal data in receipt fields is masked at write time.

RFC 3161 is the active timestamp anchor. [RFC 3161](https://www.rfc-editor.org/rfc/rfc3161/) defines a Time-Stamp Protocol in which a Time Stamping Authority timestamps a hash of the datum. Bitcoin OP_RETURN remains Opt-In Interest / Beta (Queued). A receipt waiting on the 15-minute timestamp job is marked pending. Pending does not mean the signature check failed.

## What verification actually checks

Offline verification checks receipt signatures, the hash chain, the issued mandate, and Merkle inclusion for anchored receipts.

It confirms the receipts in the bundle. It does not prove that every tool call in the stack passed through Halogate. That limit is published on [/docs/verify](/docs/verify). A public hash lookup is at [/verify](/verify). The lookup shows the stored tool, decision, and timestamp. A full signature check still needs the workspace public key and `halogate-verify`.

## The composite pair, kept

After the $25 `ALLOW` and the $400 `DENY`, keep both receipts. The deny is the one finance usually wants to see. The allow is the one that shows the same control also let a legitimate refund through.

This pair is the published proof path. It is not a customer case study, and it is not a SOC 2 report.

## What you can say, and what you cannot

You can say: this workspace issued a mandate, this call was decided, and this receipt still verifies.

You cannot say: Halogate proved the whole company is compliant, or that a screenshot of the console is the evidence. The console is a view. The signed bundle is the check.

Paid checkout is not enabled today. Scale audit export is optional for the first intercept. Free is enough to produce and verify the first receipts.

## Start here

Run the two-call check on [/docs/partner](/docs/partner). Then verify on [/docs/verify](/docs/verify). Receipt fields and anchors are described on [/docs/receipts](/docs/receipts).

---

## Sources

| Claim | Source |
| --- | --- |
| Screenshots are a weak evidence artifact | [Why Screenshots Are Not Evidence](https://halogate.io/insights/why-screenshots-are-not-evidence) |
| Ed25519 signature algorithm | [RFC 8032](https://www.rfc-editor.org/rfc/rfc8032.html) |
| Time-Stamp Protocol | [RFC 3161](https://www.rfc-editor.org/rfc/rfc3161/) |
| Receipt chain, masking, and RFC 3161 as the active anchor | [Halogate receipt docs](https://halogate.io/docs/receipts) |
| What offline verification does and does not prove | [Halogate verify docs](https://halogate.io/docs/verify) |

import { createHash, randomBytes } from "node:crypto";

const SHA256_OID = Buffer.from("0609608648016503040201", "hex"); // 2.16.840.1.101.3.4.2.1

function derLength(length: number): Buffer {
  if (length < 0x80) return Buffer.from([length]);
  if (length < 0x100) return Buffer.from([0x81, length]);
  return Buffer.from([0x82, (length >> 8) & 0xff, length & 0xff]);
}

function derTlv(tag: number, value: Buffer): Buffer {
  return Buffer.concat([Buffer.from([tag]), derLength(value.length), value]);
}

function derSequence(parts: Buffer[]): Buffer {
  return derTlv(0x30, Buffer.concat(parts));
}

function derInteger(value: Buffer | number): Buffer {
  if (typeof value === "number") {
    return derTlv(0x02, Buffer.from([value]));
  }
  let bytes = value;
  if (bytes.length === 0) bytes = Buffer.from([0]);
  if (bytes[0] & 0x80) bytes = Buffer.concat([Buffer.from([0]), bytes]);
  return derTlv(0x02, bytes);
}

function derOctetString(value: Buffer): Buffer {
  return derTlv(0x04, value);
}

function derBoolean(value: boolean): Buffer {
  return derTlv(0x01, Buffer.from([value ? 0xff : 0x00]));
}

function derNull(): Buffer {
  return Buffer.from([0x05, 0x00]);
}

/**
 * Build a minimal RFC 3161 TimeStampReq for a SHA-256 digest.
 */
export function buildTimestampRequest(digest: Buffer, certReq = true): Buffer {
  if (digest.length !== 32) {
    throw new Error("RFC 3161 helper expects a 32-byte SHA-256 digest");
  }

  const algorithm = derSequence([SHA256_OID, derNull()]);
  const messageImprint = derSequence([algorithm, derOctetString(digest)]);
  const nonce = derInteger(randomBytes(8));

  return derSequence([
    derInteger(1),
    messageImprint,
    nonce,
    derBoolean(certReq),
  ]);
}

export function sha256Hex(input: Buffer | string): string {
  return createHash("sha256").update(input).digest("hex");
}

export function merkleRoot(leaves: string[]): string {
  if (leaves.length === 0) {
    return sha256Hex("empty");
  }
  let level: Buffer[] = leaves.map((leaf) => Buffer.from(leaf, "hex"));
  while (level.length > 1) {
    const next: Buffer[] = [];
    for (let i = 0; i < level.length; i += 2) {
      const left = level[i];
      const right = level[i + 1] ?? left;
      next.push(createHash("sha256").update(Buffer.concat([left, right])).digest());
    }
    level = next;
  }
  return level[0].toString("hex");
}

export interface MerkleProofStep {
  hash: string;
  position: "left" | "right";
}

function hashPair(left: Buffer, right: Buffer): Buffer {
  return createHash("sha256").update(Buffer.concat([left, right])).digest();
}

export function merkleProof(leaves: string[], index: number): MerkleProofStep[] {
  if (leaves.length === 0 || index < 0 || index >= leaves.length) return [];
  const proof: MerkleProofStep[] = [];
  let level = leaves.map((leaf) => Buffer.from(leaf, "hex"));
  let cursor = index;
  while (level.length > 1) {
    const isLeft = cursor % 2 === 0;
    const siblingIndex = isLeft ? cursor + 1 : cursor - 1;
    const sibling = level[siblingIndex] ?? level[cursor];
    proof.push({
      hash: sibling.toString("hex"),
      position: isLeft ? "right" : "left",
    });
    const next = [];
    for (let i = 0; i < level.length; i += 2) {
      next.push(hashPair(level[i], level[i + 1] ?? level[i]));
    }
    level = next as typeof level;
    cursor = Math.floor(cursor / 2);
  }
  return proof;
}

export function verifyMerkleProof(leaf: string, proof: MerkleProofStep[], root: string): boolean {
  let current: Buffer = Buffer.from(leaf, "hex");
  for (const step of proof) {
    const sibling: Buffer = Buffer.from(step.hash, "hex");
    current = step.position === "right" ? hashPair(current, sibling) : hashPair(sibling, current);
  }
  return current.toString("hex") === root;
}

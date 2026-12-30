import { createHash } from "node:crypto";
import { logger } from "../logger";

export async function signAnchorDigest(digestHex: string): Promise<{
  algorithm: string;
  signatureB64: string | null;
  kmsKeyId: string | null;
  simulated: boolean;
}> {
  const digest = Buffer.from(digestHex, "hex");
  const kmsKeyId = process.env.BTC_KMS_KEY_ID || process.env.AWS_KMS_KEY_ID || "";
  if (!kmsKeyId) {
    return { algorithm: "SHA256", signatureB64: null, kmsKeyId: null, simulated: true };
  }

  try {
    const { KMSClient, SignCommand } = await import("@aws-sdk/client-kms");
    const client = new KMSClient({ region: process.env.AWS_REGION || "us-east-1" });
    const signed = await client.send(
      new SignCommand({
        KeyId: kmsKeyId,
        Message: digest,
        MessageType: "DIGEST",
        SigningAlgorithm: "ECDSA_SHA_256",
      }),
    );
    return {
      algorithm: "ECDSA_SHA_256",
      signatureB64: signed.Signature ? Buffer.from(signed.Signature).toString("base64") : null,
      kmsKeyId,
      simulated: false,
    };
  } catch (err) {
    logger.warn("[kms] anchor sign fell back to unsigned digest", err instanceof Error ? err.message : err);
    return {
      algorithm: "SHA256",
      signatureB64: createHash("sha256").update(digest).digest("base64"),
      kmsKeyId,
      simulated: true,
    };
  }
}

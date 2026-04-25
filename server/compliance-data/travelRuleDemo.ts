import crypto from "crypto";
import type { Express, Request, Response } from "express";
import { logger } from "../logger";

const SAMPLE_VASPS = [
  {
    id: "vasp-1",
    name: "Coinbase Custody",
    lei: "549300TXWQZ6Y4MKSP55",
    country: "US",
    protocols: ["TRISA", "Notabene"],
    status: "verified",
    jurisdiction: "FinCEN",
    trustScore: 98,
  },
  {
    id: "vasp-2",
    name: "Kraken Financial",
    lei: "549300QQWH6YGPHFWM81",
    country: "US",
    protocols: ["Notabene", "Sygna"],
    status: "verified",
    jurisdiction: "FinCEN",
    trustScore: 96,
  },
  {
    id: "vasp-3",
    name: "Gemini Trust",
    lei: "549300YQDE3WVTLXGM22",
    country: "US",
    protocols: ["TRISA", "OpenVASP"],
    status: "verified",
    jurisdiction: "NYDFS",
    trustScore: 97,
  },
  {
    id: "vasp-4",
    name: "BitGo Trust",
    lei: "549300ZPFR8KTQEEGW44",
    country: "US",
    protocols: ["OpenVASP", "TRISA"],
    status: "verified",
    jurisdiction: "SDNY",
    trustScore: 95,
  },
  {
    id: "vasp-5",
    name: "Bitstamp EU",
    lei: "549300EUSTAMP12345",
    country: "LU",
    protocols: ["TRISA", "Sygna"],
    status: "verified",
    jurisdiction: "CSSF",
    trustScore: 94,
  },
];

const PROTOCOL_DETAILS: Record<string, any> = {
  TRISA: {
    name: "TRISA",
    version: "1.0.0",
    endpoint: "trisa.io",
    encryption: "AES-256-GCM",
    signatureAlgorithm: "ECDSA-secp256k1",
    certificateAuthority: "TRISA Directory Service",
    keyExchange: "ECDH-P256",
  },
  Notabene: {
    name: "Notabene",
    version: "2.1.0",
    endpoint: "notabene.id",
    encryption: "AES-256-CBC",
    signatureAlgorithm: "RSA-SHA256",
    network: "Notabene Network",
    keyExchange: "RSA-OAEP",
  },
  Sygna: {
    name: "Sygna Bridge",
    version: "3.0.0",
    endpoint: "sygna.io",
    encryption: "ChaCha20-Poly1305",
    signatureAlgorithm: "EdDSA",
    network: "Sygna Bridge Network",
    keyExchange: "X25519",
  },
  OpenVASP: {
    name: "OpenVASP",
    version: "2.0.0",
    endpoint: "openvasp.org",
    encryption: "AES-256-GCM",
    signatureAlgorithm: "ECDSA-secp256k1",
    registry: "OpenVASP Index",
    keyExchange: "ECDH-secp256k1",
  },
};

function generateHash(length: number = 64): string {
  return crypto
    .randomBytes(Math.ceil(length / 2))
    .toString("hex")
    .slice(0, length);
}

function generateSignature(): string {
  return `0x${generateHash(128)}`;
}

export function registerTravelRuleDemoRoutes(app: Express) {
  app.post("/api/travel-rule-demo/configure-transfer", async (req: Request, res: Response) => {
    try {
      const {
        amount,
        assetType,
        originatorName,
        originatorWallet,
        originatorCountry,
        beneficiaryName,
        beneficiaryWallet,
        beneficiaryCountry,
        counterpartyVasp,
      } = req.body;
      const sessionId = `tr-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`;
      const vasp = SAMPLE_VASPS.find((v) => v.id === counterpartyVasp);

      res.json({
        success: true,
        sessionId,
        transferConfig: {
          transferId: `TXN-${crypto.randomBytes(4).toString("hex").toUpperCase()}`,
          amount: parseFloat(amount) || 15000,
          assetType: assetType || "USDT",
          originator: {
            name: originatorName || "Alice Johnson",
            wallet: originatorWallet || "0x742d35Cc6634C0532925a3b844Bc9e7595f3a8Bc",
            country: originatorCountry || "US",
          },
          beneficiary: {
            name: beneficiaryName || "Bob Smith",
            wallet: beneficiaryWallet || "0x8ba1f109551bD432803012645Ac136ddd64DBA72",
            country: beneficiaryCountry || "US",
          },
          counterpartyVasp: vasp,
          travelRuleRequired: (parseFloat(amount) || 15000) >= 1000,
          timestamp: new Date().toISOString(),
        },
      });
    } catch (error) {
      logger.error("Error configuring transfer:", error);
      res.status(500).json({ error: "Failed to configure transfer" });
    }
  });

  app.post("/api/travel-rule-demo/select-protocol", async (req: Request, res: Response) => {
    try {
      const { sessionId, protocol } = req.body;
      const protocolInfo = PROTOCOL_DETAILS[protocol] || PROTOCOL_DETAILS.TRISA;

      res.json({
        success: true,
        sessionId,
        protocol,
        protocolDetails: {
          ...protocolInfo,
          selectedAt: new Date().toISOString(),
          connectionStatus: "ready",
          secureChannelCapabilities: {
            encryption: protocolInfo.encryption,
            keyExchange: protocolInfo.keyExchange,
            messageFormat: "IVMS101",
            maxPayloadSize: "1MB",
          },
        },
      });
    } catch (error) {
      logger.error("Error selecting protocol:", error);
      res.status(500).json({ error: "Failed to select protocol" });
    }
  });

  app.post("/api/travel-rule-demo/counterparty-lookup", async (req: Request, res: Response) => {
    try {
      const { sessionId, counterpartyVaspId, protocol } = req.body;
      await new Promise((resolve) => setTimeout(resolve, 1200));

      const vasp = SAMPLE_VASPS.find((v) => v.id === counterpartyVaspId);
      const directoryLookup = {
        queryId: `DIR-${Date.now()}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`,
        directoryService:
          protocol === "TRISA" ? "TRISA Global Directory Service" : `${protocol} Registry`,
        queryTimestamp: new Date().toISOString(),
        responseLatency: "145ms",
        vaspRecord: {
          vaspId: vasp?.id || counterpartyVaspId,
          legalName: vasp?.name || "Unknown VASP",
          lei: vasp?.lei || "N/A",
          registrationCountry: vasp?.country || "US",
          jurisdiction: vasp?.jurisdiction || "Unknown",
          supportedProtocols: vasp?.protocols || [protocol],
          verificationStatus: vasp?.status || "unverified",
          trustScore: vasp?.trustScore || 0,
          complianceRating: vasp ? "A+" : "N/A",
          lastAuditDate: "2025-11-15",
          certificateFingerprint: generateHash(40),
          publicKey: `0x04${generateHash(128)}`,
          endpoint: `https://api.${vasp?.name?.toLowerCase().replace(/\s+/g, "-") || "unknown"}.io/travel-rule`,
        },
        verification: {
          identityVerified: true,
          certificateValid: true,
          jurisdictionConfirmed: true,
          sanctionsScreened: true,
          lastVerification: new Date().toISOString(),
        },
      };

      res.json({ success: true, sessionId, directoryLookup, verifiedAt: new Date().toISOString() });
    } catch (error) {
      logger.error("Error in counterparty lookup:", error);
      res.status(500).json({ error: "Failed to lookup counterparty" });
    }
  });

  app.post("/api/travel-rule-demo/generate-message", async (req: Request, res: Response) => {
    try {
      const { sessionId, transferConfig, protocol } = req.body;
      await new Promise((resolve) => setTimeout(resolve, 800));

      const messageId = `IVMS-${Date.now()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
      const ivms101Message = {
        messageId,
        messageType: "transfer",
        messageVersion: "IVMS101.2023.1",
        createdAt: new Date().toISOString(),
        originator: {
          originatorPersons: [
            {
              naturalPerson: {
                name: {
                  nameIdentifier: [
                    {
                      primaryIdentifier:
                        transferConfig?.originator?.name?.split(" ")[1] || "Johnson",
                      secondaryIdentifier:
                        transferConfig?.originator?.name?.split(" ")[0] || "Alice",
                      nameIdentifierType: "LEGL",
                    },
                  ],
                },
                geographicAddress: [
                  {
                    addressType: "HOME",
                    streetName: "123 Blockchain Avenue",
                    buildingNumber: "Suite 100",
                    townName: "San Francisco",
                    countrySubDivision: "CA",
                    postCode: "94102",
                    country: transferConfig?.originator?.country || "US",
                  },
                ],
                nationalIdentification: {
                  nationalIdentifier: "DEMO-ID-1234",
                  nationalIdentifierType: "TXID",
                  countryOfIssue: transferConfig?.originator?.country || "US",
                  registrationAuthority: "IRS",
                },
                dateAndPlaceOfBirth: {
                  dateOfBirth: "1985-03-15",
                  placeOfBirth: "New York, US",
                },
                customerIdentification: `CID-${crypto.randomBytes(4).toString("hex").toUpperCase()}`,
              },
            },
          ],
          accountNumber: [
            transferConfig?.originator?.wallet || "0x742d35Cc6634C0532925a3b844Bc9e7595f3a8Bc",
          ],
        },
        beneficiary: {
          beneficiaryPersons: [
            {
              naturalPerson: {
                name: {
                  nameIdentifier: [
                    {
                      primaryIdentifier:
                        transferConfig?.beneficiary?.name?.split(" ")[1] || "Smith",
                      secondaryIdentifier:
                        transferConfig?.beneficiary?.name?.split(" ")[0] || "Bob",
                      nameIdentifierType: "LEGL",
                    },
                  ],
                },
                geographicAddress: [
                  {
                    addressType: "BIZZ",
                    streetName: "456 Crypto Lane",
                    buildingNumber: "Floor 5",
                    townName: "New York",
                    countrySubDivision: "NY",
                    postCode: "10001",
                    country: transferConfig?.beneficiary?.country || "US",
                  },
                ],
                customerIdentification: `CID-${crypto.randomBytes(4).toString("hex").toUpperCase()}`,
              },
            },
          ],
          accountNumber: [
            transferConfig?.beneficiary?.wallet || "0x8ba1f109551bD432803012645Ac136ddd64DBA72",
          ],
        },
        originatingVASP: {
          originatingVASP: {
            legalPerson: {
              name: {
                nameIdentifier: [
                  { legalPersonName: "Halogate Demo VASP", legalPersonNameIdentifierType: "LEGL" },
                ],
              },
              nationalIdentification: {
                nationalIdentifier: "549300HALOGATE12345",
                nationalIdentifierType: "LEIX",
              },
            },
          },
        },
        beneficiaryVASP: {
          beneficiaryVASP: {
            legalPerson: {
              name: {
                nameIdentifier: [
                  {
                    legalPersonName: transferConfig?.counterpartyVasp?.name || "Counterparty VASP",
                    legalPersonNameIdentifierType: "LEGL",
                  },
                ],
              },
              nationalIdentification: {
                nationalIdentifier: transferConfig?.counterpartyVasp?.lei || "549300UNKNOWN12345",
                nationalIdentifierType: "LEIX",
              },
            },
          },
        },
        transferPath: {
          transferPathType: "DIRECT",
          transactionAmount: transferConfig?.amount || 15000,
          transactionAsset: transferConfig?.assetType || "USDT",
          transactionBlockchain: "Ethereum",
          transactionNetwork: "mainnet",
        },
        payloadHash: generateHash(64),
      };

      res.json({
        success: true,
        sessionId,
        ivms101Message,
        messageStats: {
          fieldCount: 47,
          requiredFieldsComplete: true,
          optionalFieldsIncluded: 12,
          complianceLevel: "FULL",
          validationStatus: "PASSED",
        },
        generatedAt: new Date().toISOString(),
      });
    } catch (error) {
      logger.error("Error generating message:", error);
      res.status(500).json({ error: "Failed to generate IVMS101 message" });
    }
  });

  app.post("/api/travel-rule-demo/secure-transmission", async (req: Request, res: Response) => {
    try {
      const { sessionId, protocol, ivms101Message, counterpartyPublicKey } = req.body;
      await new Promise((resolve) => setTimeout(resolve, 1500));

      const protocolInfo = PROTOCOL_DETAILS[protocol] || PROTOCOL_DETAILS.TRISA;
      const transmissionId = `TX-${Date.now()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

      const secureTransmission = {
        transmissionId,
        protocol,
        channelEstablishment: {
          handshakeInitiated: new Date(Date.now() - 1200).toISOString(),
          handshakeCompleted: new Date(Date.now() - 800).toISOString(),
          sessionKeyDerived: true,
          keyExchangeMethod: protocolInfo.keyExchange,
          ephemeralPublicKey: `0x04${generateHash(128)}`,
          sharedSecretHash: generateHash(32),
        },
        encryption: {
          algorithm: protocolInfo.encryption,
          keySize: 256,
          iv: generateHash(32),
          encryptedPayloadSize: "2.4 KB",
          encryptedPayloadHash: generateHash(64),
          integrityTag: generateHash(32),
        },
        signature: {
          algorithm: protocolInfo.signatureAlgorithm,
          signer: "Halogate Demo VASP",
          signatureValue: generateSignature(),
          signedAt: new Date().toISOString(),
          certificateChain: ["Root CA", "Intermediate CA", "VASP Certificate"],
        },
        transmission: {
          sentAt: new Date().toISOString(),
          endpoint: `https://api.${protocol.toLowerCase()}.io/v1/transfer`,
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-TRISA-Version": "1.0",
            "X-Message-ID": ivms101Message?.messageId || transmissionId,
          },
          tlsVersion: "TLS 1.3",
          httpStatus: 202,
          responseTime: "245ms",
        },
        networkTrace: [
          { hop: 1, node: "Origin VASP Gateway", latency: "12ms", status: "passed" },
          { hop: 2, node: `${protocol} Network Router`, latency: "45ms", status: "passed" },
          { hop: 3, node: "Counterparty Gateway", latency: "188ms", status: "delivered" },
        ],
      };

      res.json({
        success: true,
        sessionId,
        secureTransmission,
        transmittedAt: new Date().toISOString(),
      });
    } catch (error) {
      logger.error("Error in secure transmission:", error);
      res.status(500).json({ error: "Failed to transmit message securely" });
    }
  });

  app.post("/api/travel-rule-demo/receive-confirmation", async (req: Request, res: Response) => {
    try {
      const { sessionId, transmissionId, protocol, counterpartyVasp } = req.body;
      await new Promise((resolve) => setTimeout(resolve, 1800));

      const confirmationId = `ACK-${Date.now()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

      const confirmation = {
        confirmationId,
        transmissionId,
        status: "ACCEPTED",
        counterpartyResponse: {
          respondingVasp: counterpartyVasp?.name || "Counterparty VASP",
          vaspLei: counterpartyVasp?.lei || "549300UNKNOWN12345",
          responseType: "TRAVEL_RULE_RESPONSE",
          responseTimestamp: new Date().toISOString(),
          responseLatency: "1.2s",
        },
        dataValidation: {
          originatorDataReceived: true,
          originatorDataValid: true,
          beneficiaryMatched: true,
          amountConfirmed: true,
          assetTypeVerified: true,
          sanctionsScreeningPassed: true,
          policyCompliance: "FULL",
          validationScore: 100,
        },
        acknowledgement: {
          messageReceived: true,
          integrityVerified: true,
          signatureValid: true,
          decryptionSuccessful: true,
          ivms101Compliant: true,
          beneficiaryConfirmed: true,
          transferApproved: true,
        },
        counterpartySignature: {
          algorithm: "ECDSA-secp256k1",
          value: generateSignature(),
          publicKeyFingerprint: generateHash(40),
          signedFields: ["confirmationId", "status", "acknowledgement", "timestamp"],
        },
        complianceFlags: {
          fatfCompliant: true,
          euMicaCompliant: true,
          usFinCENCompliant: true,
          sanctionsCleared: true,
          pepCheckPassed: true,
          adverseMediaClear: true,
        },
        nextSteps: {
          transferCleared: true,
          canProceed: true,
          holdPeriod: null,
          additionalInfoRequired: false,
        },
      };

      res.json({ success: true, sessionId, confirmation, confirmedAt: new Date().toISOString() });
    } catch (error) {
      logger.error("Error receiving confirmation:", error);
      res.status(500).json({ error: "Failed to receive confirmation" });
    }
  });

  app.post("/api/travel-rule-demo/compliance-proof", async (req: Request, res: Response) => {
    try {
      const {
        sessionId,
        transferConfig,
        protocol,
        ivms101Message,
        secureTransmission,
        confirmation,
      } = req.body;
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const proofId = `PROOF-${Date.now()}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;

      const complianceProof = {
        proofId,
        sessionId,
        generatedAt: new Date().toISOString(),
        transfer: {
          transferId:
            transferConfig?.transferId ||
            `TXN-${crypto.randomBytes(4).toString("hex").toUpperCase()}`,
          amount: transferConfig?.amount || 15000,
          assetType: transferConfig?.assetType || "USDT",
          originatorWallet: transferConfig?.originator?.wallet,
          beneficiaryWallet: transferConfig?.beneficiary?.wallet,
        },
        protocol: {
          name: protocol,
          version: PROTOCOL_DETAILS[protocol]?.version || "1.0.0",
          messageFormat: "IVMS101",
        },
        messageHashes: {
          outboundMessageHash: generateHash(64),
          inboundResponseHash: generateHash(64),
          combinedProofHash: generateHash(64),
          merkleRoot: generateHash(64),
        },
        timestamps: {
          transferInitiated: new Date(Date.now() - 30000).toISOString(),
          protocolSelected: new Date(Date.now() - 28000).toISOString(),
          counterpartyVerified: new Date(Date.now() - 25000).toISOString(),
          messageGenerated: new Date(Date.now() - 22000).toISOString(),
          messageTransmitted: new Date(Date.now() - 18000).toISOString(),
          confirmationReceived: new Date(Date.now() - 5000).toISOString(),
          proofGenerated: new Date().toISOString(),
        },
        signatures: {
          originatorVaspSignature: generateSignature(),
          beneficiaryVaspSignature:
            confirmation?.counterpartySignature?.value || generateSignature(),
          timestampAuthority: generateSignature(),
        },
        auditTrail: [
          {
            timestamp: new Date(Date.now() - 30000).toISOString(),
            action: "TRANSFER_CONFIGURED",
            actor: "originator_vasp",
            hash: generateHash(32),
          },
          {
            timestamp: new Date(Date.now() - 28000).toISOString(),
            action: "PROTOCOL_SELECTED",
            actor: "system",
            details: protocol,
            hash: generateHash(32),
          },
          {
            timestamp: new Date(Date.now() - 25000).toISOString(),
            action: "COUNTERPARTY_VERIFIED",
            actor: "directory_service",
            hash: generateHash(32),
          },
          {
            timestamp: new Date(Date.now() - 22000).toISOString(),
            action: "IVMS101_MESSAGE_GENERATED",
            actor: "message_service",
            hash: generateHash(32),
          },
          {
            timestamp: new Date(Date.now() - 18000).toISOString(),
            action: "SECURE_CHANNEL_ESTABLISHED",
            actor: "encryption_service",
            hash: generateHash(32),
          },
          {
            timestamp: new Date(Date.now() - 15000).toISOString(),
            action: "MESSAGE_TRANSMITTED",
            actor: "network_gateway",
            hash: generateHash(32),
          },
          {
            timestamp: new Date(Date.now() - 5000).toISOString(),
            action: "CONFIRMATION_RECEIVED",
            actor: "beneficiary_vasp",
            hash: generateHash(32),
          },
          {
            timestamp: new Date().toISOString(),
            action: "COMPLIANCE_PROOF_GENERATED",
            actor: "audit_service",
            hash: generateHash(32),
          },
        ],
        complianceStatus: {
          overallStatus: "COMPLIANT",
          fatfRecommendation16: "SATISFIED",
          dataSharing: "COMPLETE",
          recordKeeping: "5_YEARS",
          jurisdiction: "MULTI",
        },
        certificate: {
          type: "TRAVEL_RULE_COMPLIANCE_CERTIFICATE",
          issuedBy: "Halogate Compliance Engine",
          issuedAt: new Date().toISOString(),
          validUntil: new Date(Date.now() + 5 * 365 * 24 * 60 * 60 * 1000).toISOString(),
          certificateHash: generateHash(64),
          verificationUrl: `https://verify.halogate.io/proof/${proofId}`,
        },
        retention: {
          requiredYears: 5,
          storageLocation: "Halogate Secure Vault",
          encryptionStatus: "AES-256-GCM",
          backupStatus: "REPLICATED",
          expiresAt: new Date(Date.now() + 5 * 365 * 24 * 60 * 60 * 1000).toISOString(),
        },
      };

      res.json({ success: true, complianceProof });
    } catch (error) {
      logger.error("Error generating compliance proof:", error);
      res.status(500).json({ error: "Failed to generate compliance proof" });
    }
  });
}
